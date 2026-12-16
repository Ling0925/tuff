/*
 * A task copied to a project can take its comments
 * (a decision of 16 December 2026).
 *
 * The first rows this product writes under somebody else's name, so the
 * power is one function and the rows say they were copied:
 *
 * - `comment.copied_from` — the comment it is a copy of. Not a key: the
 *   original may be cleared out for good, and the copy still says it was
 *   copied. Set only by `copy_task_comments`, never changed after.
 * - `comment.copied_by` — who carried it. Let go only to null, when that
 *   actor is deleted.
 * - `comment_copied_is_words` — a copy is words: never a question, an
 *   approval, or a thread on a document's words.
 * - `comment_copy_holds` — `copied_from` written only inside
 *   `copy_task_comments`, neither column changed after, and a copy's words
 *   never changed by anybody, its author included: "Copied from ACM-41"
 *   vouches they are the words said there.
 * - `copy_task_comments(from, to, files)` — copies the comments the caller
 *   can read from one task onto a task the caller made in this same
 *   transaction, with nothing said on it yet, under their authors' names
 *   and at the moments they were said. It takes ids, never words. A body's
 *   file is swapped only for a twin of the same bytes made in this
 *   transaction by the caller in the copy's project, from a file of the
 *   original's own project. Nothing is notified: a row is written, and
 *   nothing else.
 *
 * Rows: none changed. Locks: ACCESS EXCLUSIVE on `comment` for the columns
 * (nullable, no default — no rewrite), the check (`not valid`, validated
 * after under a lighter lock) and the trigger.
 */

set local lock_timeout = '3s';

alter table comment
  add column copied_from uuid,
  add column copied_by uuid references actor(id) on delete set null;

alter table comment add constraint comment_copied_is_words check (
  copied_from is null or (choices is null and approval_kind is null and quote is null)) not valid;
alter table comment validate constraint comment_copied_is_words;

create function comment_copy_holds() returns trigger
language plpgsql set search_path = public, pg_temp as $$
begin
  if tg_op = 'INSERT' then
    if new.copied_from is not null or new.copied_by is not null then
      if current_setting('app.copying_comments', true) is distinct from '1' or new.copied_from is null then
        raise exception 'a comment is copied only with its task' using errcode = 'insufficient_privilege';
      end if;
      new.copied_by := current_actor();
    end if;
    return new;
  end if;
  if new.copied_from is distinct from old.copied_from
     or (new.copied_by is distinct from old.copied_by and new.copied_by is not null) then
    raise exception 'a copied comment stays copied' using errcode = 'insufficient_privilege';
  end if;
  if old.copied_from is not null and new.body is distinct from old.body then
    raise exception 'a copied comment keeps the words it was copied with' using errcode = 'check_violation';
  end if;
  return new;
end $$;
revoke all on function comment_copy_holds() from public;
create trigger comment_copy_holds
  before insert or update of body, copied_from, copied_by on comment
  for each row execute function comment_copy_holds();

create function copy_task_comments(p_from uuid, p_to uuid, p_files jsonb)
returns integer
language plpgsql volatile security definer set search_path = public, pg_temp as $$
declare
  me uuid := current_actor();
  ws uuid := current_workspace();
  src_project uuid;
  dst_project uuid;
  pair record;
  swaps text[][] := '{}';
  c record;
  parents jsonb := '{}'::jsonb;
  words text;
  made uuid;
  n integer := 0;
begin
  if me is null or ws is null then
    raise exception 'copy_task_comments: nobody is asking' using errcode = 'insufficient_privilege';
  end if;
  if p_from is null or p_to is null or p_from = p_to
     or (p_files is not null and jsonb_typeof(p_files) <> 'object') then
    raise exception 'copy_task_comments: two tasks and a map of files' using errcode = 'invalid_parameter_value';
  end if;

  /* The copy: made by the caller in this transaction (a row's `created_at`
     is the transaction's start, and no other transaction began at the same
     microsecond), in this workspace, in a project they are in, a task and
     not a template, with nothing said on it yet. */
  select t.project_id into dst_project from task t
  where t.id = p_to and t.workspace_id = ws and t.author_id = me and t.created_at = now()
    and t.deleted_at is null and t.template_at is null
    and t.project_id in (select visible_projects());
  if dst_project is null then
    raise exception 'copy_task_comments: not a task you have just made' using errcode = 'insufficient_privilege';
  end if;
  if exists (select 1 from comment x where x.object_type = 'task' and x.object_id = p_to) then
    raise exception 'copy_task_comments: the copy has comments already' using errcode = 'insufficient_privilege';
  end if;

  /* The original: a task the caller may read, by the policies' own rule. */
  select t.project_id into src_project from task t
  where t.id = p_from and t.workspace_id = ws and t.deleted_at is null and t.template_at is null
    and t.project_id in (select visible_projects());
  if src_project is null then
    raise exception 'copy_task_comments: not a task you can read' using errcode = 'insufficient_privilege';
  end if;

  /* Each file swapped only for its twin: the same bytes, a row the caller
     made just now in the copy's project, standing in for a file of the
     original's own project that the whole project reads — the rule the
     description's files are re-homed by. Anything else is a fault. */
  for pair in select key, value from jsonb_each_text(coalesce(p_files, '{}'::jsonb)) loop
    if not exists (
      select 1 from file o join file f on f.id = pair.value::uuid
      where o.id = pair.key::uuid and o.workspace_id = ws and o.project_id = src_project
        and o.conversation_id is null and o.audience = 'project' and o.held_by is null and o.deleted_at is null
        and f.workspace_id = ws and f.project_id = dst_project and f.author_id = me and f.created_at = now()
        and f.origin_type = 'task' and f.deleted_at is null
        and f.storage_key is not distinct from o.storage_key and f.url is not distinct from o.url
        and f.checksum is not distinct from o.checksum) then
      raise exception 'copy_task_comments: a file that is not a copy' using errcode = 'insufficient_privilege';
    end if;
    swaps := swaps || array[[format('"fileId": "%s"', pair.key), format('"fileId": "%s"', pair.value)]];
  end loop;

  perform set_config('app.copying_comments', '1', true);
  /* What the caller reads of it (`cmt_read`: the project in their sight),
     in the order said, each thread before its replies; never a question or
     an approval, nor a reply under one, nor anything deleted. */
  for c in
    select x.id, x.author_id, x.body, x.origin, x.parent_id, x.said_as, x.created_at, x.updated_at, x.note
    from comment x
    where x.object_type = 'task' and x.object_id = p_from and x.workspace_id = ws and x.deleted_at is null
      and x.project_id in (select visible_projects())
      and x.choices is null and x.approval_kind is null
      and (x.parent_id is null or exists (
        select 1 from comment p
        where p.id = x.parent_id and p.deleted_at is null and p.choices is null and p.approval_kind is null))
    order by (x.parent_id is not null), x.created_at, x.id
  loop
    n := n + 1;
    if n > 1000 then
      raise exception 'copy_task_comments: more than a thousand' using errcode = 'program_limit_exceeded';
    end if;
    words := c.body::text;
    for i in 1 .. coalesce(array_length(swaps, 1), 0) loop
      words := replace(words, swaps[i][1], swaps[i][2]);
    end loop;
    made := gen_random_uuid();
    insert into comment (id, workspace_id, project_id, object_type, object_id, author_id, body, origin,
                         parent_id, said_as, created_at, updated_at, note, copied_from, copied_by)
    values (made, ws, dst_project, 'task', p_to, c.author_id, words::jsonb, c.origin,
            case when c.parent_id is not null then (parents ->> c.parent_id::text)::uuid end,
            c.said_as, c.created_at, c.updated_at, c.note, c.id, me);
    if c.parent_id is null then
      parents := parents || jsonb_build_object(c.id::text, made);
    end if;
  end loop;
  perform set_config('app.copying_comments', '', true);
  return n;
end $$;
revoke all on function copy_task_comments(uuid, uuid, jsonb) from public;
grant execute on function copy_task_comments(uuid, uuid, jsonb) to tracker_app;
