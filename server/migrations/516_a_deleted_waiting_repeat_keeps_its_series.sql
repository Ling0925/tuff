/*
 * A repeating task deleted while it waits for its date keeps its series,
 * whatever moved it since,
 * After its second review.
 *
 * - A deleted one waits whether it is finished or not. Deleting a list
 *   moves every task in it, deleted ones too, and moving out of a list
 *   that finishes empties `completed_at` (`task_finished_follows_list`,
 *   migration 038): a waiting task in Recently Deleted came out of it
 *   open, both `task_openings_due` and `task_openings_cleared` passed it
 *   by for not being finished, and the clear-out took the series with it.
 *   Deleting an open task takes its rule off (it makes the next one), so
 *   a deleted row that still holds the rule and the switch is one that was
 *   waiting. `finished` in both answers now means "not an open task
 *   standing": finished, or deleted.
 * - Both answer `opens_today` too, today where the day was decided — the
 *   zone of whoever turned the switch on, UTC without one — so a next one
 *   made by somebody else (`task_opening_makers`) is due by the same day.
 * - `task_openings_cleared` passes by a task in an archived project, as
 *   `task_openings_due` does: a series in an archived project is not
 *   carried past the clear-out.
 * - `task_opening_waits` no longer counts a workspace admin as able to make
 *   the next one: the task's policies (`visible_projects`) let its owner
 *   and the project's members read it, and the two now agree.
 * - The trigger keeps the day of a deleted task whose opener's account is
 *   deleted, as it does a finished one's.
 * - A copy taken back — by Undo after a skip, or by reopening the task
 *   whose finish made it — is not waiting, though it is deleted and may
 *   still hold the rule: `takeNextBack` soft-deleted it as it was, rule,
 *   switch and day included, and the rule went back to the task it came
 *   from. Read as waiting it would open a second series beside that one.
 *   The application now takes the rule off it as it takes it back; the
 *   copies taken back before that are told by the feed's line every take
 *   back writes, `task.delete` with `withdrawn: true`, at the very moment
 *   of the deletion (`task_withdrawn`: the line's `at` is the row's
 *   `deleted_at`, both `now()` of the transaction that took it back), and
 *   both functions pass them by. Tied to the deletion it is, not to the
 *   task: a copy taken back, put back, and later finished early and
 *   deleted is waiting again, and is read so. Rows from 502 on, in production, are
 *   left as they are: no row is rewritten here.
 * - The clear-out keeps a task that still waits, and its parts, until its
 *   next one is made (`task_waits_to_open` in `purge_deleted`): the
 *   worker makes those before each clear-out, two hundred at a time, and
 *   one it has not reached — past that, or a failure, or crossing its
 *   thirty days between the two — is not cleared without its next one. It
 *   keeps more, never less. One nobody can make is let go
 *   (`task_opening_let_go`: its rule taken off) and cleared on the next
 *   pass; one in an archived project is not kept. The keep is bounded:
 *   seven days past its days in Recently Deleted a row that still waits
 *   — one whose opening keeps failing — is cleared as before, with a
 *   warning in the worker's log, so it cannot be kept for ever, nor hold
 *   what it names. And the worker reads them in no fixed order, so two
 *   hundred that keep failing cannot take every place in each pass.
 *
 * Rows: none changed. Locks: functions only.
 */

set local lock_timeout = '3s';

create or replace function task_opens_on_its_date() returns trigger
language plpgsql as $$
begin
  if new.repeat is null or new.parent_id is not null or new.repeat_at is not null
     or new.repeat->>'from' = 'done' then
    new.repeat_on_date := false;
  end if;
  if not new.repeat_on_date then
    new.repeat_opens_by := null;
  end if;
  if not new.repeat_on_date or new.due_on is null
     or (new.repeat_opens_by is null and new.completed_at is null and new.deleted_at is null) then
    new.repeat_opens_on := null;
  end if;
  return new;
end $$;

/* Deleted by being taken back: the line every take back writes, at the moment of this deletion. */
drop function if exists task_withdrawn(uuid, uuid);
create or replace function task_withdrawn(p_task uuid, p_workspace uuid, p_deleted_at timestamptz) returns boolean
language sql stable set search_path = public, pg_temp as $$
  select p_deleted_at is not null and exists (
    select 1 from activity_event e
    where e.workspace_id = p_workspace and e.object_id = p_task and e.at = p_deleted_at
      and e.action = 'task.delete' and e.meta->>'withdrawn' = 'true')
$$;
revoke all on function task_withdrawn(uuid, uuid, timestamptz) from public;

create or replace function task_opening_waits(p_task uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce((
    select t.repeat_opens_on > (now() at time zone coalesce(u.timezone, 'UTC'))::date
    from task t
    join membership m on m.workspace_id = t.workspace_id and m.actor_id = t.repeat_opens_by
      and m.deleted_at is null and m.joined_at is not null
    left join app_user u on u.actor_id = t.repeat_opens_by
    where t.id = p_task and t.workspace_id = current_workspace()
      and t.repeat_on_date and t.repeat is not null and t.repeat_at is null and t.parent_id is null
      and t.repeat_opens_on is not null
      and (m.role = 'owner' or exists (
        select 1 from project_member pm
        where pm.project_id = t.project_id and pm.actor_id = t.repeat_opens_by and pm.deleted_at is null))
  ), false)
$$;

drop function task_openings_due(int);
create function task_openings_due(p_limit int)
returns table (id uuid, workspace_id uuid, project_id uuid, opens_by uuid, opens_on date, finished boolean, opens_today date)
language sql stable security definer set search_path = public, pg_temp as $$
  with due as (
    select t.id, t.workspace_id, t.project_id, t.repeat_opens_by, t.repeat_opens_on,
           (t.completed_at is not null or t.deleted_at is not null) as finished,
           (now() at time zone coalesce(u.timezone, 'UTC'))::date as opens_today,
           row_number() over (partition by t.workspace_id order by t.repeat_opens_on, t.id) as nth
    from task t
    join project p on p.id = t.project_id
    left join app_user u on u.actor_id = t.repeat_opens_by
    /* The index's range first — no zone is more than a day ahead of
       Greenwich — then the day of whoever it is made as. Open and
       standing with somebody to make it as; or finished before its day,
       or deleted, waiting for it. */
    where t.repeat_opens_on <= (now() at time zone 'UTC')::date + 1
      and t.repeat_opens_on <= (now() at time zone coalesce(u.timezone, 'UTC'))::date
      and t.parent_id is null
      and (t.completed_at is not null or t.deleted_at is not null or t.repeat_opens_by is not null)
      and t.repeat_on_date and t.repeat is not null and t.repeat_at is null
      and p.deleted_at is null and p.archived_at is null
      and (t.deleted_at is null or not task_withdrawn(t.id, t.workspace_id, t.deleted_at))
  )
  select due.id, due.workspace_id, due.project_id, due.repeat_opens_by, due.repeat_opens_on, due.finished, due.opens_today
  from due
  where due.nth <= 10
  order by due.nth, due.repeat_opens_on, due.id
  limit least(greatest(p_limit, 1), 200)
$$;
revoke all on function task_openings_due(int) from public;
grant execute on function task_openings_due(int) to tracker_worker;

drop function task_openings_cleared(int, int);
create function task_openings_cleared(p_days int, p_limit int)
returns table (id uuid, workspace_id uuid, project_id uuid, opens_by uuid, opens_on date, finished boolean, opens_today date)
language sql stable security definer set search_path = public, pg_temp as $$
  select t.id, t.workspace_id, t.project_id, t.repeat_opens_by, t.repeat_opens_on, true,
         (now() at time zone coalesce(u.timezone, 'UTC'))::date
  from task t
  join project p on p.id = t.project_id
  left join app_user u on u.actor_id = t.repeat_opens_by
  where t.deleted_at is not null and t.deleted_at < now() - (p_days || ' days')::interval
    and t.parent_id is null
    and t.repeat_on_date and t.repeat is not null and t.repeat_at is null
    and p.deleted_at is null and p.archived_at is null
    and not task_withdrawn(t.id, t.workspace_id, t.deleted_at)
  /* In no fixed order: ones that keep failing do not hold every place. */
  order by random()
  limit least(greatest(p_limit, 1), 200)
$$;
revoke all on function task_openings_cleared(int, int) from public;
grant execute on function task_openings_cleared(int, int) to tracker_worker;

/* Nobody can make its next one: the rule off, so the clear-out takes it. */
create or replace function task_opening_let_go(p_task uuid) returns boolean
language plpgsql volatile security definer set search_path = public, pg_temp as $$
begin
  update task set repeat = null where id = p_task and deleted_at is not null and repeat is not null;
  return found;
end $$;
revoke all on function task_opening_let_go(uuid) from public;
grant execute on function task_opening_let_go(uuid) to tracker_worker;

/* A deleted task the clear-out keeps: one still waiting for its date, or a
   part of one — for its days in Recently Deleted and seven more at most. */
drop function if exists task_waits_to_open(uuid);
create or replace function task_waits_to_open(p_task uuid, p_days int) returns boolean
language sql stable set search_path = public, pg_temp as $$
  select exists (
    select 1 from task r
    join task w on w.id = coalesce(r.parent_id, r.id)
    join project p on p.id = w.project_id
    where r.id = p_task and w.deleted_at is not null and w.parent_id is null
      and w.deleted_at >= now() - ((p_days + 7) || ' days')::interval
      and w.repeat is not null and w.repeat_on_date and w.repeat_at is null
      and p.deleted_at is null and p.archived_at is null
      and not task_withdrawn(w.id, w.workspace_id, w.deleted_at))
$$;
revoke all on function task_waits_to_open(uuid, int) from public;

/* Migration 318's, with the tasks that still wait kept — `task_waits_to_open`. */
create or replace function purge_deleted(p_days int default 30)
returns integer language plpgsql security definer set search_path = public, pg_temp as $$
declare
  t text;
  todo text[];
  left_over text[];
  moved boolean;
  n integer;
  total integer := 0;
  kept integer := 0;
  gone uuid;
  r record;
  waits text;
begin
  for gone in
    select id from project
    where deleted_at is not null and deleted_at < now() - (p_days || ' days')::interval
  loop
    begin
      perform purge_project_rows(gone);
      total := total + 1;
    exception when others then
      raise warning 'purge: project % could not go: %', gone, sqlerrm;
    end;
  end loop;

  /* Still waiting, past their days and seven more: cleared, and said. */
  select count(*) into n
  from task w join project p on p.id = w.project_id
  where w.deleted_at is not null and w.deleted_at < now() - ((p_days + 7) || ' days')::interval
    and w.parent_id is null and w.repeat is not null and w.repeat_on_date and w.repeat_at is null
    and p.deleted_at is null and p.archived_at is null
    and not task_withdrawn(w.id, w.workspace_id, w.deleted_at);
  if n > 0 then
    raise warning 'purge: % repeating tasks still waiting for their date are cleared without their next one, seven days past their own', n;
  end if;

  select array_agg(c.table_name::text) into todo
  from information_schema.columns c
  join information_schema.tables tb
    on tb.table_schema = c.table_schema and tb.table_name = c.table_name and tb.table_type = 'BASE TABLE'
  where c.table_schema = 'public' and c.column_name = 'deleted_at';

  loop
    moved := false;
    left_over := '{}';
    foreach t in array todo loop
      waits := case when t = 'task' then format(' and not task_waits_to_open(id, %s)', p_days) else '' end;
      begin
        execute format(
          'delete from %I where deleted_at is not null and deleted_at < now() - $1', t) || waits
          using (p_days || ' days')::interval;
        get diagnostics n = row_count;
        total := total + n;
        moved := true;
      exception when foreign_key_violation then
        left_over := left_over || t;
      end;
    end loop;
    todo := left_over;
    exit when cardinality(todo) = 0;
    if not moved then
      -- Row by row, keeping what something live still names.
      foreach t in array todo loop
        waits := case when t = 'task' then format(' and not task_waits_to_open(id, %s)', p_days) else '' end;
        for r in execute format(
          'select ctid from %I where deleted_at is not null and deleted_at < now() - $1', t) || waits
          using (p_days || ' days')::interval
        loop
          begin
            execute format('delete from %I where ctid = $1', t) using r.ctid;
            total := total + 1;
          exception when foreign_key_violation then
            kept := kept + 1;
          end;
        end loop;
      end loop;
      exit;
    end if;
  end loop;
  if kept > 0 then
    raise notice 'purge: % rows past their days are still named by something live, and stay', kept;
  end if;
  return total;
end $$;
