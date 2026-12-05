/*
 * A project marks several documents For agents: the first is its
 * instructions, every agent reads it before it works there; the others are
 * skills, read by name when a task needs one.
 *
 * 1. The one-per-project index goes, and a plain one on the same rows takes
 *    its place, so the marked documents of a project are still found by
 *    the index.
 *
 * 2. `file.for_agents_at`: when it was marked. The first is the one marked
 *    longest ago; a document marked before this has none, and none sorts
 *    first, so a project's one document stays its instructions without a
 *    row being written.
 *
 * 3. `agent_doc_main(project)`: which one is first. `agent_docs(project)`:
 *    the marked documents in order, each with its opening words — what an
 *    agent is told. Invoker's rights: asked by the application, each reads
 *    what the asker's own policies return (every marked document is one
 *    the whole project reads); asked inside a definer, the definer's.
 *
 * The check, the trigger that takes the mark off a document trashed,
 * narrowed or moved, and the one that says who may change it (migration
 * 310) stand as they are: they were about one document, and hold for each.
 *
 * Rows: none rewritten — the new column has no default. Locks: ACCESS
 * EXCLUSIVE on `file` for the column, and SHARE for the index build, until
 * this file commits; the index covers the few marked rows only.
 */

set local lock_timeout = '3s';

drop index file_for_agents_one_per_project;
create index file_for_agents_of_project on file (project_id) where for_agents;

alter table file add column for_agents_at timestamptz;

/* The first of a project's documents for agents — its instructions. */
create function agent_doc_main(p_project uuid) returns uuid
language sql stable set search_path = public, pg_temp as $$
  select f.id from file f
  where f.project_id = p_project and f.for_agents and f.deleted_at is null
  order by coalesce(f.for_agents_at, '-infinity'::timestamptz), f.id
  limit 1
$$;
grant execute on function agent_doc_main(uuid) to tracker_app;

/* Every document of the project marked for agents, the first first, each
   with what it says it is for: its opening words, as a card says a task's
   (`excerpt_of`, migration 332). Twenty at most, which is what a project
   may mark. */
create function agent_docs(p_project uuid)
returns table (id uuid, number int, name text, about text, main boolean)
language sql stable set search_path = public, pg_temp as $$
  select f.id, f.number, f.name, public.excerpt_of(f.body),
         row_number() over (order by coalesce(f.for_agents_at, '-infinity'::timestamptz), f.id) = 1
  from file f
  where f.project_id = p_project and f.for_agents and f.deleted_at is null
  order by coalesce(f.for_agents_at, '-infinity'::timestamptz), f.id
  limit 20
$$;
grant execute on function agent_docs(uuid) to tracker_app;
