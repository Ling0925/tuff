/*
 * After the merge.
 *
 * - A pull request merged on github.com folds the agent's `github.merge`
 *   approvals as a merge pressed on the task does (migration 381's rule),
 *   with nobody in `closed_by` and GitHub's login in `closed_login`. Only
 *   the worker's connection may write such a close, through
 *   `fold_merge_approvals_github`, granted to it alone.
 * - The merge commit of a pull request merged into the default branch
 *   (`github_pull.merge_sha`), and the deploys GitHub reports for it
 *   (`github_deploy`, and which pull requests each carries,
 *   `github_deploy_pull`), and when the people on its tasks were last told
 *   that one failed (`deploy_told_at`).
 * - A note's reason `deploy_failed`.
 *
 * Rows: none rewritten. New columns are null; the constraint on `comment`
 * is added unchecked and validated after, as 381's was.
 */

alter type notify_reason add value if not exists 'deploy_failed';

/* ------------------------------------------------------------ the columns */

alter table github_pull
  add column merge_sha text check (merge_sha is null or merge_sha ~ '^[0-9a-f]{40}([0-9a-f]{24})?$'),
  add column deploy_told_at timestamptz;
create index github_pull_by_merge on github_pull (link_id, merge_sha) where merge_sha is not null;

/* Who merged it on GitHub, for an approval folded by that merge. */
alter table comment add column closed_login text check (closed_login is null or char_length(closed_login) between 1 and 100);
alter table comment add constraint comment_closed_login_shape check (
  closed_login is null or (closed_why = 'merged' and closed_by is null)
) not valid;
alter table comment validate constraint comment_closed_login_shape;

/* -------------------------------------------- an approval folded on GitHub */

/*
 * As migration 381 has it, with one more way to close: an approval folded
 * as `merged` with nobody in `closed_by`, which only the worker's own
 * connection may write — after GitHub's signed event said a pull request
 * of that number, which names the approval's task under the task's
 * project's live link, was merged. Everything else as it was.
 */
create or replace function approval_stays_as_asked() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if old.approval_kind is not null and (
       new.body is distinct from old.body
       or new.approval_kind is distinct from old.approval_kind
       or new.approval_what is distinct from old.approval_what
       or new.approval_ref is distinct from old.approval_ref
       or (new.approval_allow is distinct from old.approval_allow and new.approval_allow is not null)) then
    raise exception 'an approval keeps what it asked'
      using errcode = 'check_violation';
  end if;
  if old.approval_kind is null and new.approval_kind is not null then
    raise exception 'a comment does not become an approval'
      using errcode = 'check_violation';
  end if;
  /* The run it was used by, deleted: the use stays, said by its time. */
  if new.approval_used_by is null and old.approval_used_by is not null
     and new.approval_used_at is not distinct from old.approval_used_at then
    null;
  elsif new.approval_used_by is distinct from old.approval_used_by
     or new.approval_used_at is distinct from old.approval_used_at then
    if old.approval_used_at is not null
       or new.approval_used_by is null or new.approval_used_at is null
       or current_actor() is distinct from old.author_id
       or approval_meaning(old.choices, old.answer) not in ('approve', 'always')
       or old.closed_at is not null
       or not exists (
         select 1 from agent_run r
         where r.id = new.approval_used_by and r.agent_id = old.author_id
           and r.object_type = 'task' and r.object_id = old.object_id and r.state = 'running') then
      raise exception 'an approval is used once, by a run of the agent that asked, on its task'
        using errcode = 'check_violation';
    end if;
  end if;
  /* Who closed it, gone: it stays closed. */
  if new.closed_by is null and old.closed_by is not null
     and new.closed_at is not distinct from old.closed_at and new.closed_why is not distinct from old.closed_why
     and new.closed_pull is not distinct from old.closed_pull
     and new.closed_login is not distinct from old.closed_login then
    null;
  elsif new.closed_at is distinct from old.closed_at
     or new.closed_by is distinct from old.closed_by
     or new.closed_why is distinct from old.closed_why
     or new.closed_pull is distinct from old.closed_pull
     or new.closed_login is distinct from old.closed_login then
    if new.closed_why = 'merged' and new.closed_by is null then
      /* Merged on GitHub: the worker's alone, on a pull request GitHub said
         is merged, of the approval's task, under its project's live link. */
      if session_user <> 'tracker_worker'
         or old.closed_at is not null
         or (old.answered_at is not null and old.approval_used_at is not null)
         or old.approval_kind is distinct from 'github.merge'
         or old.object_type <> 'task'
         or new.closed_at is null
         or new.closed_pull is null
         or not exists (
           select 1 from github_pull_task pt
           join github_pull p on p.id = pt.pull_id
           join task t on t.id = pt.task_id
           join github_link l on l.id = p.link_id
           where pt.task_id = old.object_id and p.state = 'merged' and p.number = new.closed_pull
             and l.project_id = t.project_id and l.workspace_id = t.workspace_id
             and l.deleted_at is null and l.stopped_at is null) then
        raise exception 'a merge approval is folded by GitHub only by the worker, after GitHub said that pull request of its task merged'
          using errcode = 'check_violation';
      end if;
    elsif new.closed_why = 'merged' then
      if old.closed_at is not null
         or (old.answered_at is not null and old.approval_used_at is not null)
         or old.approval_kind is distinct from 'github.merge'
         or old.object_type <> 'task'
         or new.closed_at is null
         or new.closed_pull is null
         or new.closed_login is not null
         or current_actor() is null
         or new.closed_by is distinct from current_actor()
         or via_tool()
         or exists (select 1 from agent g where g.actor_id = current_actor())
         or not exists (
           select 1 from github_pull_task pt join github_pull p on p.id = pt.pull_id
           where pt.task_id = old.object_id and p.state = 'merged' and p.merged_by = current_actor()
             and p.number = new.closed_pull) then
        raise exception 'a merge approval is folded only by the person who merged a pull request of its task here'
          using errcode = 'check_violation';
      end if;
    elsif old.closed_at is not null or old.answered_at is not null
       or new.closed_pull is not null
       or new.closed_login is not null
       or current_actor() is distinct from old.author_id
       or new.closed_by is distinct from old.author_id then
      raise exception 'a question is closed once, by whoever asked it, before it is answered'
        using errcode = 'check_violation';
    end if;
  end if;
  return new;
end $$;

/*
 * The fold for a pull request merged on GitHub, by the rule of
 * `fold_merge_approvals` (migration 381): on the task, every Approve on a
 * `github.merge` approval no run has used is spent, and every open one
 * that names this pull request is folded; one that names another, or
 * nothing, stays open. The worker's alone — granted to nobody else, and
 * asking its connection again — and only for a task that a merged pull
 * request of that number names under the task's project's live link.
 * Answers which it closed, who was asked each, whether it was an Approve
 * spent, and whether the task has a `github.merge` approval naming this
 * pull request at all, answered or not, closed or not — the agent's word
 * that the pull request is the task's work.
 */
create function fold_merge_approvals_github(p_task uuid, p_number int, p_sha text, p_login text)
returns table (id uuid, asked uuid[], spent boolean)
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if session_user <> 'tracker_worker' then
    return;
  end if;
  if not exists (
    select 1 from task t
    join github_pull_task pt on pt.task_id = t.id
    join github_pull p on p.id = pt.pull_id and p.number = p_number and p.state = 'merged'
    join github_link l on l.id = p.link_id and l.project_id = t.project_id and l.workspace_id = t.workspace_id
                      and l.deleted_at is null and l.stopped_at is null
    where t.id = p_task and t.deleted_at is null) then
    return;
  end if;
  return query
    update comment c set closed_at = now(), closed_by = null, closed_why = 'merged', closed_pull = p_number,
                         closed_login = nullif(left(coalesce(p_login, ''), 100), '')
    where c.object_type = 'task' and c.object_id = p_task and c.approval_kind = 'github.merge'
      and c.closed_at is null and c.deleted_at is null
      and (
        (c.answered_at is not null and c.approval_used_at is null
         and approval_meaning(c.choices, c.answer) in ('approve', 'always'))
        or (c.answered_at is null and approval_names_pull(c.approval_ref, c.approval_what, p_number, p_sha)))
    returning c.id, c.asked, (c.answered_at is not null);
end $$;
revoke all on function fold_merge_approvals_github(uuid, int, text, text) from public;
grant execute on function fold_merge_approvals_github(uuid, int, text, text) to tracker_worker;

/* ------------------------------------------------------------- the deploys */

/*
 * A deploy GitHub reported for the linked repository's default branch:
 * the deployment by GitHub's id, its commit, its environment, and how it
 * stands — `deploying`, `deployed`, `failed` — with the address it is at
 * (or its log, failed), and the id of the status that said so, so a status
 * that arrives late does not overwrite a newer one. Written by the worker
 * as the person who linked the repository; read as anything of the
 * project is.
 */
create table github_deploy (
  id uuid primary key,
  workspace_id uuid not null references workspace(id),
  project_id uuid not null references project(id) on delete cascade,
  link_id uuid not null references github_link(id) on delete cascade,
  deployment_id bigint not null check (deployment_id > 0),
  sha text not null check (sha ~ '^[0-9a-f]{40}([0-9a-f]{24})?$'),
  environment text not null check (char_length(environment) between 1 and 100),
  state text not null check (state in ('deploying', 'deployed', 'failed')),
  url text check (url is null or (char_length(url) <= 2000 and url ~* '^https?://')),
  status_id bigint not null default 0 check (status_id >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index github_deploy_once on github_deploy (link_id, deployment_id);
create index github_deploy_by_sha on github_deploy (link_id, sha);
alter table github_deploy enable row level security;
create policy gd_in_project on github_deploy for all to tracker_app
  using (workspace_id in (select staff_workspaces())
         and (current_workspace() is null or workspace_id = current_workspace())
         and project_id in (select visible_projects()))
  with check (workspace_id in (select staff_workspaces())
              and (current_workspace() is null or workspace_id = current_workspace())
              and project_id in (select visible_projects()));
grant select, insert, update, delete on github_deploy to tracker_app;

/* Which merged pull requests a deploy carries: its own merge commit, or a
   later one that GitHub says contains it. */
create table github_deploy_pull (
  workspace_id uuid not null references workspace(id),
  project_id uuid not null references project(id) on delete cascade,
  deploy_id uuid not null references github_deploy(id) on delete cascade,
  pull_id uuid not null references github_pull(id) on delete cascade,
  primary key (deploy_id, pull_id)
);
create index github_deploy_pull_by_pull on github_deploy_pull (pull_id);
alter table github_deploy_pull enable row level security;
create policy gdp_in_project on github_deploy_pull for all to tracker_app
  using (workspace_id in (select staff_workspaces())
         and (current_workspace() is null or workspace_id = current_workspace())
         and project_id in (select visible_projects()))
  with check (workspace_id in (select staff_workspaces())
              and (current_workspace() is null or workspace_id = current_workspace())
              and project_id in (select visible_projects()));
grant select, insert, update, delete on github_deploy_pull to tracker_app;
