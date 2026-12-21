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
  order by t.deleted_at, t.id
  limit least(greatest(p_limit, 1), 200)
$$;
revoke all on function task_openings_cleared(int, int) from public;
grant execute on function task_openings_cleared(int, int) to tracker_worker;
