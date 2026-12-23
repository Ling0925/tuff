/*
 * A repeating task that opens on its date, finished before that date,
 * makes nothing then: it keeps its rule, and the worker opens the next one
 * when the date comes,
 *
 * A team with a task every weekday finished today's and found tomorrow's
 * at once, with the same title in the same list; they took it for the same
 * task, finished it again, and a week later two series stood days ahead.
 *
 * - `task_openings_due` gives the finished tasks too: a finished one that
 *   still carries the rule, the switch and a day is one finished before
 *   that day, waiting for it. Only the condition `completed_at is null`
 *   goes; the rest is migration 502's, word for word. Holding "one date,
 *   one task" is unchanged: the worker takes the row `for update` as
 *   whoever turned the switch on and makes from it only while it still
 *   carries the rule, and whichever makes the next one takes the rule off.
 *
 * Rows: none changed. A finished task that still carries an opening rule
 * was finished by its list being turned into one that finishes — the one
 * path that finishes without making the next — and it now opens on its
 * date like one finished early; the development database had none.
 * Locks: a function replaced, with the same signature.
 */

set local lock_timeout = '3s';

create or replace function task_openings_due(p_limit int)
returns table (id uuid, workspace_id uuid, project_id uuid, opens_by uuid, opens_on date)
language sql stable security definer set search_path = public, pg_temp as $$
  with due as (
    select t.id, t.workspace_id, t.project_id, t.repeat_opens_by, t.repeat_opens_on,
           row_number() over (partition by t.workspace_id order by t.repeat_opens_on, t.id) as nth
    from task t
    join project p on p.id = t.project_id
    left join app_user u on u.actor_id = t.repeat_opens_by
    /* The index's range first — no zone is more than a day ahead of
       Greenwich — then the day of whoever it is made as. Finished or not:
       one finished before its day waits for it. */
    where t.repeat_opens_on <= (now() at time zone 'UTC')::date + 1
      and t.repeat_opens_on <= (now() at time zone coalesce(u.timezone, 'UTC'))::date
      and t.deleted_at is null and t.parent_id is null
      and t.repeat_on_date and t.repeat_opens_by is not null and t.repeat is not null and t.repeat_at is null
      and p.deleted_at is null and p.archived_at is null
  )
  select due.id, due.workspace_id, due.project_id, due.repeat_opens_by, due.repeat_opens_on
  from due
  where due.nth <= 10
  order by due.nth, due.repeat_opens_on, due.id
  limit least(greatest(p_limit, 1), 200)
$$;
revoke all on function task_openings_due(int) from public;
grant execute on function task_openings_due(int) to tracker_worker;
