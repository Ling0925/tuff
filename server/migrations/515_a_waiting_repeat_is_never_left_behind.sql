/*
 * A repeating task finished before its date and waiting for it is never
 * left holding a rule nobody acts on,
 * after its review.
 *
 * Migration 514 let a finished task wait for its date. The review found
 * the ways a waiting one could stop the series for good, or open too much:
 *
 * - `task_opening_waits` — whether a task just finished waits: the switch
 *   on, a day to wait for, that day not come where whoever turned it on
 *   is, and that person still able to make it — joined to the workspace
 *   and, as `in_project` asks, its owner or admin or on the project.
 *   Somebody who has left cannot make it on the date, so a finish then
 *   makes the next one at once, as it did before 514. A definer, because
 *   another person's zone and membership are not the finisher's to read;
 *   it answers for a task in the caller's own workspace only.
 * - `task_opening_makers` — the worker's: who may make the next one of a
 *   finished task when whoever turned the switch on no longer can, in
 *   order — that person, whoever finished it last (the feed's line that
 *   says so), the series' author. The worker tries each as itself
 *   (`contextOf`, their policies); only when none can does the day go.
 * - `task_openings_due` — finished tasks deleted while they wait still
 *   open on their date: a deleted one holds the rule, and deleting it is
 *   not stopping the series. One whose opener's account was deleted (the
 *   key's `on delete set null`) is given too, to be made by the next
 *   maker. It also says whether the task is finished, which the worker
 *   needs: a finished one makes one next one, due on the rule's next date
 *   that is today or later, and never walks the missed days one a pass.
 *   Its return type changes, so it is dropped and made again.
 * - `task_openings_cleared` — the worker's, before the clear-out: the
 *   deleted ones still waiting whose days in Recently Deleted are up, so
 *   their next one is made before the row goes, and a monthly or yearly
 *   series is not lost with it.
 * - `task_opens_on_its_date`, the trigger: a finished task whose opener's
 *   account is deleted keeps its day, for the makers above; an open one
 *   loses it as before, and does when it is reopened (the trigger now
 *   also fires on `completed_at`).
 * - `task_opens_on` loses `deleted_at is null`, so the worker's range
 *   still comes by the index when it reads deleted ones.
 *
 * Existing rows: finished tasks that already hold an opening rule — those
 * in a list switched to one that finishes since 502 — make one next one
 * each, due today or later, not one for every day they missed.
 *
 * Rows: none changed. Locks: ACCESS EXCLUSIVE on `task` for the trigger's
 * add and the index's rebuild (a partial index of the few rows with a day,
 * built by a scan of the table); functions otherwise.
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
     or (new.repeat_opens_by is null and new.completed_at is null) then
    new.repeat_opens_on := null;
  end if;
  return new;
end $$;
drop trigger task_opens_on_its_date on task;
create trigger task_opens_on_its_date
  before insert or update of repeat, repeat_at, repeat_on_date, repeat_opens_on, repeat_opens_by, due_on, parent_id,
    completed_at on task
  for each row execute function task_opens_on_its_date();

drop index task_opens_on;
create index task_opens_on on task (repeat_opens_on) where repeat_opens_on is not null;

/* Whether whoever turned the switch on can still make it, and the day has not come where they are. */
create function task_opening_waits(p_task uuid) returns boolean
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
      and (m.role in ('owner', 'admin') or exists (
        select 1 from project_member pm
        where pm.project_id = t.project_id and pm.actor_id = t.repeat_opens_by and pm.deleted_at is null))
  ), false)
$$;
revoke all on function task_opening_waits(uuid) from public;
grant execute on function task_opening_waits(uuid) to tracker_app;

/* Who may make the next one of a finished task, in order. */
create function task_opening_makers(p_task uuid) returns table (actor_id uuid, nth int)
language sql stable security definer set search_path = public, pg_temp as $$
  select x.actor_id, x.nth from (
    select t.repeat_opens_by as actor_id, 1 as nth from task t where t.id = p_task
    union all
    select f.actor_id, 2 from (
      select e.actor_id from activity_event e join task t on t.id = p_task
      where e.workspace_id = t.workspace_id and e.object_id = p_task and e.action = 'task.update'
        and e.meta->>'finished' = 'true'
      order by e.at desc, e.id desc limit 1
    ) f
    union all
    select t.author_id, 3 from task t where t.id = p_task
  ) x
  where x.actor_id is not null
  order by x.nth
$$;
revoke all on function task_opening_makers(uuid) from public;
grant execute on function task_opening_makers(uuid) to tracker_worker;

drop function task_openings_due(int);
create function task_openings_due(p_limit int)
returns table (id uuid, workspace_id uuid, project_id uuid, opens_by uuid, opens_on date, finished boolean)
language sql stable security definer set search_path = public, pg_temp as $$
  with due as (
    select t.id, t.workspace_id, t.project_id, t.repeat_opens_by, t.repeat_opens_on,
           t.completed_at is not null as finished,
           row_number() over (partition by t.workspace_id order by t.repeat_opens_on, t.id) as nth
    from task t
    join project p on p.id = t.project_id
    left join app_user u on u.actor_id = t.repeat_opens_by
    /* The index's range first — no zone is more than a day ahead of
       Greenwich — then the day of whoever it is made as. Open, or
       finished before its day and waiting for it, deleted or not. */
    where t.repeat_opens_on <= (now() at time zone 'UTC')::date + 1
      and t.repeat_opens_on <= (now() at time zone coalesce(u.timezone, 'UTC'))::date
      and t.parent_id is null
      and (t.deleted_at is null or t.completed_at is not null)
      and (t.repeat_opens_by is not null or t.completed_at is not null)
      and t.repeat_on_date and t.repeat is not null and t.repeat_at is null
      and p.deleted_at is null and p.archived_at is null
  )
  select due.id, due.workspace_id, due.project_id, due.repeat_opens_by, due.repeat_opens_on, due.finished
  from due
  where due.nth <= 10
  order by due.nth, due.repeat_opens_on, due.id
  limit least(greatest(p_limit, 1), 200)
$$;
revoke all on function task_openings_due(int) from public;
grant execute on function task_openings_due(int) to tracker_worker;

/* The deleted ones still waiting whose days in Recently Deleted are up. */
create function task_openings_cleared(p_days int, p_limit int)
returns table (id uuid, workspace_id uuid, project_id uuid, opens_by uuid, opens_on date, finished boolean)
language sql stable security definer set search_path = public, pg_temp as $$
  select t.id, t.workspace_id, t.project_id, t.repeat_opens_by, t.repeat_opens_on, true
  from task t
  join project p on p.id = t.project_id
  where t.deleted_at is not null and t.deleted_at < now() - (p_days || ' days')::interval
    and t.completed_at is not null and t.parent_id is null
    and t.repeat_on_date and t.repeat is not null and t.repeat_at is null
    and p.deleted_at is null
  order by t.deleted_at, t.id
  limit least(greatest(p_limit, 1), 200)
$$;
revoke all on function task_openings_cleared(int, int) from public;
grant execute on function task_openings_cleared(int, int) to tracker_worker;
