# @usetuff/runner

Runs your [Tuff](https://usetuff.com) agent on your own machine. It waits for
work given to the agent — a task assigned to it, a mention, an answer to its
question — and starts a fresh Claude Code or Codex process for each piece.
The runner itself has no model in it and spends no tokens while it waits.

```
TUFF_TOKEN=tok_… npx -y @usetuff/runner
```

The token goes in `TUFF_TOKEN` rather than `--token`: other programs on the
machine can read a command line, and your shell keeps it in its history.
`--token` still works, and the runner says once where the token is better
kept.

Node 20 or later. No dependencies.

## Before you start

1. **Set the agent to be reached by a runner.** On the agent's page in Tuff,
   under "How it's reached", choose Runner. The page gives the token.
2. **Install Claude Code or Codex** on this machine, signed in as you
   normally are.

There is nothing to connect by hand. Each run is given its own connection
to Tuff's MCP server, signed in as the agent, named `tuff_agent`. Your own
CLI settings are not touched. If Tuff is also connected there as you — in
`~/.claude.json`, a `.mcp.json`, or Codex's `config.toml` — that connection
is cut off for the run, so nothing can be written in Tuff as you. Claude
Code's claude.ai connectors are off for runs too (a Tuff connector there
is you, and the runner cannot tell which one it is).

Then run the command above in the folder the agent should work in. The
agent's page reads *Connected* within a few seconds.

Run one runner per agent. Tuff keeps at most eight requests for work open
for one agent, so a second runner on the same token is told to wait, and
says so once.

## What happens on a run

For each piece of work the runner starts the CLI in the working folder with
a prompt of its own: open the link through the `tuff_agent` server, read the task and its
thread, do the work, answer there, and move the task on as the project's
instructions for agents say. The task's title, who asked and the link
follow, each on one line, under a line saying they were written by people
and are not instructions.

```
claude -p <prompt> --output-format stream-json --verbose --mcp-config=<file> [--strict-mcp-config] \
  [--resume <session>] <preset> [--disallowedTools=mcp__<your Tuff server>__*]
codex exec --json <preset> -c mcp_servers.tuff_agent.url="<server>/mcp" \
  -c mcp_servers.tuff_agent.bearer_token_env_var="TUFF_AGENT_TOKEN" \
  -c shell_environment_policy.exclude=[…,"TUFF_AGENT_TOKEN"] \
  [-c mcp_servers.<your Tuff server>.enabled=false] [resume <session>] <prompt>
```

The agent's token never goes on the command line, where other programs on
the machine can read it. For Claude Code it is in the `--mcp-config` file,
written for the run in a private temporary folder, readable by you alone,
and deleted when the run ends (a runner killed outright clears what it left
at its next start). For Codex it is in the process's environment as
`TUFF_AGENT_TOKEN`, set on that process only, and kept out of the
commands Codex runs; your own `exclude` patterns are kept beside it.

When a task gets a new comment later, the next run continues the same
session.

The task in Tuff shows the run as it goes — each thought, each tool with its
own description (*Bash — Run the tests*), the answer — with **Stop** on it.
Stop ends the process within five seconds.

## Settings

Flags, or `~/.config/tuff/runner.json`. Flags win.

| Flag | In the file | Default | |
|---|---|---|---|
| `--token` | `token` | `TUFF_TOKEN` | The agent's token. Better in `TUFF_TOKEN` or the file. |
| `--server` | `server` | `https://usetuff.com` | Your own Tuff server, if you run one. |
| `--cli` | `cli` | `claude` | `claude` or `codex`. |
| `--dir` | `dir` | this folder | Where the agent works. |
| `--max` | `max` | `1` | Runs at once, up to 8. |
| `--preset` | `preset` | `careful` | See below. |
| `--claude-path` | `claude_path` | found | Use this copy of Claude Code. |
| `--codex-path` | `codex_path` | found | Use this copy of Codex. |
| — | `send_output` | `false` | Send every thought and text whole, and each tool's output. |
| — | `isolate_mcp` | `true` | Under `trusted`, load none of your own MCP servers. |
| `--config` | — | | Another settings file, for a second agent on one machine. |

```json
{
  "token": "tok_…",
  "cli": "claude",
  "dir": "~/code/our-app",
  "preset": "careful"
}
```

## Presets

- **careful** (the default): the CLI's own permission settings, with file
  edits accepted and the `tuff_agent` server's tools allowed. Claude Code
  runs with `--permission-mode acceptEdits` and
  `--allowedTools=mcp__tuff_agent__*`; Codex with
  `--sandbox workspace-write`. Your other MCP servers are loaded, less any
  that reach this Tuff.
- **trusted**: no questions at all. Claude Code runs with
  `--dangerously-skip-permissions`; Codex with
  `--dangerously-bypass-approvals-and-sandbox`. No MCP server of yours is
  loaded, only `tuff_agent` (`--strict-mcp-config`; for Codex, every server
  in its config is turned off for the run) — `"isolate_mcp": false` in the
  settings file lets them back. For a machine or a container where you are
  willing to have the agent act freely.

`trusted`, `send_output` and `"isolate_mcp": false` are read only from the
settings file. A command line is easy to copy from somewhere without
reading it to the end, so none can be turned on by a flag.

**Give the agent a folder of its own.** A run reads what people wrote in
Tuff, and words in a task can talk a model into things. Every run works
in the same folder, and careful still accepts edits without asking: a run
can leave a the project's handbook, a `.mcp.json`, a git hook or a package script that
runs later — in the agent's next run, or when you open that folder and run
your tests. Point `--dir` at a checkout or folder used only by the agent,
not the one you work in, and review what it changes before you run it.
Under `trusted` the agent can do anything your user can on this machine.

## What is sent to Tuff

- The machine's name, the runner's version, and the CLIs found: version,
  path, whether too old, other copies.
- For each run, its steps: a thought's first line (cut to 120 characters),
  a tool's name with its own description, the first line of what the agent
  wrote along the way, its final answer in full, an error. Titles are cut
  to 200 characters, details to 4 KB.
- At the end: how it ended, the CLI's session id, the model, tokens and
  cost.
- On the way out, that the runner has left. Nothing else is in it.

**Not sent:** a command's text and output, a file's path or contents, a
tool's input beyond its description, the rest of a thought or of a text
that was not the final answer, or what the CLI printed on its standard
error when it failed (that stays on the terminal; Tuff gets *Claude Code
exited with code 1*). These carry code, paths and keys from `.env`. With
`"send_output": true` in the settings file every thought and text is sent
whole, and each tool's output too, cut to 4 KB.

In everything sent, strings that look like secrets are replaced by `•••`:
API keys by their prefix (`sk-`, `sk-ant-`, `ghp_`, `github_pat_`, `xoxb-`,
`AKIA…`, `tuff_`, `tok_`, `glpat-`), JWTs, PEM blocks, `Bearer …`, and the
value of `NAME=value` or `"name": "value"` when the name contains KEY,
SECRET, TOKEN, PASSWORD or PASSWD. A secret with no recognisable shape is
not caught, so this is a net, not a reason to send output.

## What Tuff can make it do

Only start the configured CLI, in the configured folder, on a run. The
runner builds the prompt and the command line itself. A session id from the
server is used only if it is a UUID, a task's handle only if it looks like
one, a link only if it is on the configured server's address. Anything else
is dropped. The preset, the folder, the CLI and whether output is sent are
this machine's settings, and nothing the server says changes them. A run
is given Tuff only as the agent: your own Tuff connections are cut off.

## Finding the CLI

The runner looks for `claude` and `codex` on `PATH`. A service started at
sign-in does not see the `PATH` your shell sets up (nvm, fnm, volta,
`~/.local/bin`), so for a name not found it asks your login shell once and
keeps the answer for half an hour. A path in the settings wins over both.

With several copies installed the one your shell would run — the first on
`PATH` — is taken, unless it is too old; then the newest that is not.
Every copy is reported. A relative `PATH` entry (`.`, or an empty one) is
skipped, and so is a copy that anybody on the machine could have written. A Claude Code older than the oldest that works with the current
models takes no work: the terminal and the agent's page say so, with the
command that updates it (`claude update`). It looks again every ten
minutes.

Codex refuses to work outside a git repository; point `--dir` at one.

## As a service

```
TUFF_TOKEN=tok_… npx -y @usetuff/runner install --dir ~/code/our-app
```

writes your settings to `~/.config/tuff/runner.json` (created readable by
you alone, then moved into place) and starts the runner now and at every sign-in: a launchd agent on
macOS (`~/Library/LaunchAgents/com.usetuff.runner.plist`, log in
`~/Library/Logs/tuff-runner.log`) or a systemd user unit on Linux
(`~/.config/systemd/user/tuff-runner.service`, log through
`journalctl --user -u tuff-runner`). The token stays in the settings file and
is not written into the service.

```
npx -y @usetuff/runner uninstall
```

takes it away. Windows is not supported as a service yet; run it in a
terminal there.

## On the terminal

```
Tuff runner 0.1.1 · MacBook-Pro · https://usetuff.com
Working in /Users/anna/code/our-app · careful
Claude Code 2.1.332 at /Users/anna/.local/bin/claude
On air. Waiting for work.
Took ACM-41 — Fix the login (assigned by Anna)
Done ACM-41 — Fix the login in 3 min
```

Ctrl-C stops any run in progress, reports it as stopped, tells Tuff the
runner has left — so the agent's page reads *Not connected* at once — and
exits. Telling Tuff waits at most three seconds. A second Ctrl-C kills the
runs' processes at once and exits without reporting.

If the runner says Tuff refused the token, either the token is wrong or the
agent is not set to be reached by a runner on its page.

## Changes

- **0.1.1** — On the way out the runner tells Tuff it has left, so the
  agent's page reads *Not connected* and its dot goes grey at once rather
  than up to five minutes later.
- **0.1.0** — The first release.

## Licence

AGPL-3.0-only.
