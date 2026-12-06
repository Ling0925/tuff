/*
 * A run counts its steps once.
 *
 * A run's `steps_count` was `count(*)` over its steps as the reader, and a
 * step is seen as its run is (`ars_read`, migration 343): every one of them
 * asked the run's own policy again, which for a room's run is
 * `can_see_conversation` — 0.8 ms a step. A run under way in a room with two
 * hundred steps cost 160 ms of the room's runs on every open, and a run keeps
 * two thousand.
 *
 * Asked once now: a definer that answers only about a run the caller can
 * see, as `agent_run_place` does (migration 399, mirroring `ar_read`: the
 * agent itself, the room for a room's run, the project for the rest), and
 * then counts its steps by their key. Null for a run the caller cannot see.
 * A function and nothing else: no row is written or moved.
 */
create function agent_run_steps_count(p_run uuid) returns int
language sql stable security definer set search_path = public, pg_temp as $$
  select (select count(*)::int from agent_run_step s where s.run_id = r.id)
  from agent_run r
  where r.id = p_run and r.workspace_id = current_workspace() and is_member(r.workspace_id)
    and (r.agent_id = current_actor()
         or case r.object_type::text
              when 'conversation' then can_see_conversation(r.object_id)
              else r.project_id is not null and r.project_id in (select visible_projects())
            end)
$$;
revoke all on function agent_run_steps_count(uuid) from public;
grant execute on function agent_run_steps_count(uuid) to tracker_app;
