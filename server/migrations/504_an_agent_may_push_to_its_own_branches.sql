/*
 * An agent's switch to push to its own branches without asking
 * (issue #33, a decision of 16 December 2026).
 *
 * - `agent.push_own_branches` — the switch, off by default, so every agent
 *   connected before this asks for each push as it did. Read from the
 *   agent's own row as its run is taken, and handed to its runner in the
 *   claim; the runner lets by only pushes to branches other than the
 *   repository's default one, never forced.
 * - `agent.push_own_by`, `agent.push_own_at` — who turned it on last, and
 *   when; kept when it is turned off, as what was last said. Let go only
 *   to null, when that actor is deleted.
 * - `agent_push_own(agent, on)` — the one way to change it. `can()` asked
 *   first (`agent.push_own`, `agent.push_own.off`); this asks again on the
 *   row: never an agent, never a tool's request (`via_tool()`: a token of
 *   any kind, GitHub, an import), and the agent's connector or the
 *   workspace's owner, the agent live in this workspace. Turning it on
 *   asks besides that the agent is reached by a runner, the only one Tuff
 *   holds. Answers the agent's name, for the audit line; null when it may
 *   not.
 *
 * - `audit_page` — 370's, reading `agent.push_own` too: each change of the
 *   switch, with who and which way, is in the audit log under
 *   Integrations, beside an agent's reach.
 *
 * Rows: none changed. Locks: ACCESS EXCLUSIVE on `agent` for the columns —
 * a default that is a constant and two nullable columns, so no rewrite.
 */

set local lock_timeout = '3s';

alter table agent
  add column push_own_branches boolean not null default false,
  add column push_own_by uuid references actor(id) on delete set null,
  add column push_own_at timestamptz;
comment on column agent.push_own_branches is
  'Pushes to branches other than the default one go through without an approval.';

create function agent_push_own(p_agent uuid, p_on boolean) returns text
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  named text;
begin
  if p_on is null or current_workspace() is null or current_actor() is null or via_tool() then
    return null;
  end if;
  if exists (select 1 from agent d where d.actor_id = current_actor()) then
    return null;
  end if;
  if not exists (
    select 1 from agent g
    where g.actor_id = p_agent and g.workspace_id = current_workspace() and g.deleted_at is null
      and (not p_on or g.reach = 'runner')
      and (g.created_by = current_actor() or exists (
        select 1 from membership m
        where m.workspace_id = current_workspace() and m.actor_id = current_actor()
          and m.role = 'owner' and m.deleted_at is null))
  ) then
    return null;
  end if;
  update agent
  set push_own_branches = p_on,
      push_own_by = case when p_on then current_actor() else push_own_by end,
      push_own_at = case when p_on then now() else push_own_at end
  where actor_id = p_agent and workspace_id = current_workspace() and deleted_at is null;
  select a.name into named from actor a where a.id = p_agent;
  return named;
end $$;
revoke all on function agent_push_own(uuid, boolean) from public;
grant execute on function agent_push_own(uuid, boolean) to tracker_app;

/* 370's, with `agent.push_own` among the lines of the feed it reads. */
create or replace function audit_page(p_kinds text[], p_who uuid, p_at timestamptz, p_id uuid, p_limit int)
returns table (
  id uuid, kind text, at timestamptz, ip text, user_agent text, meta jsonb, origin text,
  actor_id uuid, actor_name text, subject_id uuid, subject_name text,
  project_id uuid, project_name text
)
language sql stable security definer set search_path = public, pg_temp as $$
  with here as (
    select current_workspace() as ws where role_in(current_workspace()) = 'owner'
  ),
  lines as (
    (select s.id, s.kind, s.at, s.ip, s.user_agent, s.meta, null::text as origin, s.actor_id,
            null::uuid as project_id
     from security_event s, here
     where s.workspace_id = here.ws
       and (p_kinds is null or s.kind = any(p_kinds))
       and (p_who is null or s.actor_id = p_who
            or s.meta->>'actor_id' = p_who::text or s.meta->>'to' = p_who::text)
       and (p_at is null or s.at <= p_at)
       and (p_at is null or (s.at, s.id) < (p_at, p_id))
     order by s.at desc, s.id desc
     limit p_limit)
    union all
    (select a.id, a.action, a.at, null, null, a.meta, a.origin::text, a.actor_id, a.project_id
     from activity_event a, here
     where a.workspace_id = here.ws
       and a.action in (
         'people.remove', 'people.leave', 'people.rights',
         'project.member.add', 'project.member.remove', 'project.member.rights', 'project.leave',
         'workspace.settings',
         'project.delete', 'project.restore',
         'slack.connect', 'slack.disconnect', 'github.install', 'github.remove',
         'agent.connect', 'agent.disconnect', 'webhook.create', 'webhook.remove',
         'webhook.update', 'agent.reach', 'agent.push_own',
         'import.start', 'import.stop', 'import.end'
       )
       and (p_kinds is null or a.action = any(p_kinds))
       and (p_who is null or a.actor_id = p_who or a.meta->>'actor_id' = p_who::text)
       and (p_at is null or a.at <= p_at)
       and (p_at is null or (a.at, a.id) < (p_at, p_id))
     order by a.at desc, a.id desc
     limit p_limit)
  )
  select l.id, l.kind, l.at, l.ip, l.user_agent, l.meta, l.origin,
         l.actor_id, who.name,
         them.id, them.name,
         l.project_id, pr.name
  from (select * from lines order by at desc, id desc limit p_limit) l
  left join actor who on who.id = l.actor_id
  left join actor them on them.id = case
      when coalesce(l.meta->>'actor_id', l.meta->>'to') ~ '^[0-9a-f-]{36}$'
      then coalesce(l.meta->>'actor_id', l.meta->>'to')::uuid end
  left join project pr on pr.id = l.project_id
  order by l.at desc, l.id desc
$$;
revoke all on function audit_page(text[], uuid, timestamptz, uuid, int) from public;
grant execute on function audit_page(text[], uuid, timestamptz, uuid, int) to tracker_app;
