/*
 * An incoming webhook that makes tasks.
 *
 * A room's hook gets a second mode: instead of a message in its room, a
 * task in one list of the room's project, read from what Sentry, Vercel,
 * GitHub Actions or any JSON sends. The same error makes one task: a row
 * per hook and fingerprint names the task it made and counts the repeats.
 *
 * Adds columns and a table, rewrites no row: every hook there is stays a
 * room hook (`source` 'slack', no list).
 *
 * Locks: ACCESS EXCLUSIVE on `room_hook` for the `alter table`, a moment —
 * the columns are nullable or carry a constant default, so nothing is
 * rewritten.
 */

/*
 * The mode is the source: 'slack' posts in the room, as every hook did;
 * the others make tasks in `list_id`. `signing_enc` is the secret the tool
 * signs with (Sentry's client secret, Vercel's webhook secret, or the one
 * we made for GitHub), sealed (`auth/seal.ts`, kind 'hook') and never
 * selectable by the application role; `signed` says whether it is in.
 */
alter table room_hook
  add column list_id uuid references task_list(id),
  add column source text not null default 'slack'
    check (source in ('slack', 'sentry', 'vercel', 'github', 'generic')),
  add column signing_enc text,
  add column signed boolean generated always as (signing_enc is not null) stored,
  add constraint room_hook_mode_is_its_source check ((source = 'slack') = (list_id is null));
comment on column room_hook.list_id is
  'A task hook''s list, in the room''s project; null for a hook that posts in its room.';
comment on column room_hook.signing_enc is
  'The secret its tool signs with, sealed (kind hook). Read only through room_hook_take_task.';
grant select (list_id, source, signed) on room_hook to tracker_app;

/*
 * Whether somebody may make tasks on a project — `task.create` in `can()`,
 * said again for a request with nobody signed in: the owner, or a member
 * on the project holding `task.create` or `manage` there. Keep the two
 * together.
 */
create function may_make_tasks(p_actor uuid, p_workspace uuid, p_project uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (
    select 1 from membership m
    where m.workspace_id = p_workspace and m.actor_id = p_actor
      and m.joined_at is not null and m.deleted_at is null
      and (m.role = 'owner'
           or (m.role = 'member'
               and exists (select 1 from project_member pm
                           where pm.project_id = p_project and pm.actor_id = p_actor
                             and pm.deleted_at is null
                             and pm.rights && array['task.create', 'manage']::text[]))))
$$;
revoke execute on function may_make_tasks(uuid, uuid, uuid) from public;

/*
 * A new hook, of either mode: 217's, with the list, the source and the
 * sealed signing secret. A task hook only in a project's channel, its list
 * one of that project's that stands and does not finish work. Who may is
 * `can()`'s to say (`hook.manage`, and `task.create` for a task hook) and
 * the handler asks it first. Answers `made`, `full`, `list` or `no`.
 */
create function room_hook_make(p_id uuid, p_room uuid, p_name text, p_hash text,
                               p_list uuid, p_source text, p_signing text) returns text
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  v_project uuid;
begin
  if current_actor() is null or current_workspace() is null then
    return 'no';
  end if;
  if not can_see_conversation(p_room) then
    return 'no';
  end if;
  select c.project_id into v_project from conversation c
  where c.id = p_room and c.workspace_id = current_workspace()
    and c.deleted_at is null and c.channel for update;
  if not found then
    return 'no';
  end if;
  if p_list is not null then
    if v_project is null or not exists (
      select 1 from task_list l
      where l.id = p_list and l.project_id = v_project and l.deleted_at is null and not l.finishes) then
      return 'list';
    end if;
    if not may_make_tasks(current_actor(), current_workspace(), v_project) then
      return 'no';
    end if;
  end if;
  if (select count(*) from room_hook h where h.conversation_id = p_room and h.deleted_at is null) >= 20 then
    return 'full';
  end if;
  insert into room_hook (id, workspace_id, conversation_id, name, secret_hash, created_by, list_id, source, signing_enc)
  values (p_id, current_workspace(), p_room, p_name, p_hash, current_actor(), p_list,
          coalesce(p_source, 'slack'), p_signing);
  return 'made';
end $$;
revoke execute on function room_hook_make(uuid, uuid, text, text, uuid, text, text) from public;
grant execute on function room_hook_make(uuid, uuid, text, text, uuid, text, text) to tracker_app;

/*
 * The signing secret of a task hook on a room the caller can see — pasted
 * from Sentry or Vercel, or made by us for GitHub on a new URL. Sealed by
 * the server; the column stays unreadable to the application role.
 */
create function room_hook_sign(p_id uuid, p_sealed text) returns boolean
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  n int;
begin
  if current_actor() is null or p_sealed is null or length(p_sealed) > 1000 then
    return false;
  end if;
  update room_hook h set signing_enc = p_sealed
  where h.id = p_id and h.deleted_at is null and h.source <> 'slack'
    and h.workspace_id = current_workspace()
    and can_see_conversation(h.conversation_id);
  get diagnostics n = row_count;
  return n = 1;
end $$;
revoke execute on function room_hook_sign(uuid, text) from public;
grant execute on function room_hook_sign(uuid, text) to tracker_app;

/* A room hook's post takes only a room hook (317's, and `list_id is null`). */
create or replace function room_hook_take(p_id uuid, p_hash text)
returns table (workspace_id uuid, conversation_id uuid, created_by uuid, name text)
language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  return query
    select h.workspace_id, h.conversation_id, h.created_by, h.name
    from room_hook h
    join conversation c on c.id = h.conversation_id
    where h.id = p_id and h.secret_hash = p_hash and h.deleted_at is null and h.stopped_at is null
      and h.list_id is null
      and c.deleted_at is null and c.channel
      and may_manage_hooks(h.created_by, h.workspace_id, c.project_id);
end $$;

/*
 * A task hook's post, with nobody signed in: the hook, when the hash is its
 * own, it is a task hook neither removed nor stopped, its room stands and
 * is a project's channel, and whoever answers for it may still manage the
 * room's hooks and make tasks on the project. Nothing otherwise — an
 * unknown id and a wrong secret are the same answer. `list_ok` says
 * whether its list still stands in that project and finishes nothing; the
 * sealed signing secret comes back for the server to check the tool's
 * signature with. The task is then written as the maker, under their own
 * policies.
 */
create function room_hook_take_task(p_id uuid, p_hash text)
returns table (workspace_id uuid, conversation_id uuid, project_id uuid, list_id uuid, list_ok boolean,
               created_by uuid, name text, source text, signing_enc text)
language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  return query
    select h.workspace_id, h.conversation_id, c.project_id, h.list_id,
           exists (select 1 from task_list l
                   where l.id = h.list_id and l.project_id = c.project_id
                     and l.deleted_at is null and not l.finishes),
           h.created_by, h.name, h.source, h.signing_enc
    from room_hook h
    join conversation c on c.id = h.conversation_id
    where h.id = p_id and h.secret_hash = p_hash and h.deleted_at is null and h.stopped_at is null
      and h.list_id is not null
      and c.deleted_at is null and c.channel and c.project_id is not null
      and may_manage_hooks(h.created_by, h.workspace_id, c.project_id)
      and may_make_tasks(h.created_by, h.workspace_id, c.project_id);
end $$;
revoke execute on function room_hook_take_task(uuid, text) from public;
grant execute on function room_hook_take_task(uuid, text) to tracker_app;

/*
 * The same error makes one task.
 * One row per hook and fingerprint (the SHA-256 of
 * the source and its key): the task it made, the comment it keeps up to
 * date on repeats, how many times it was seen and when last. Written only
 * by the hook's own post, as its maker; goes with the hook, the task and
 * the workspace.
 */
create table hook_task (
  hook_id uuid not null references room_hook(id) on delete cascade,
  fingerprint text not null check (fingerprint ~ '^[0-9a-f]{64}$'),
  workspace_id uuid not null references workspace(id) on delete cascade,
  task_id uuid not null references task(id) on delete cascade,
  comment_id uuid references comment(id) on delete set null,
  seen int not null default 1 check (seen >= 1),
  last_seen_at timestamptz not null default now(),
  primary key (hook_id, fingerprint)
);
create index hook_task_by_task on hook_task (task_id);

alter table hook_task enable row level security;
/* The hook's own rows, for whoever can see its room — the hook's maker,
   whom its post is written as. Nothing else reads them. */
create policy ht_rows on hook_task for all to tracker_app
  using (workspace_id = current_workspace()
         and exists (select 1 from room_hook h where h.id = hook_id))
  with check (workspace_id = current_workspace()
              and exists (select 1 from room_hook h where h.id = hook_id and h.created_by = current_actor()));
grant select, insert, update on hook_task to tracker_app;
