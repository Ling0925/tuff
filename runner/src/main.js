/** The command: run, install, uninstall, --help, --version. */
import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { createRunner } from './runner.js'
import { install, uninstall } from './service.js'
import { configPath, load, parseFlags, SettingsError } from './settings.js'

export const VERSION = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version

export const HELP = `Tuff runner ${VERSION} — waits for work given to your Tuff agent and starts
a fresh Claude Code or Codex process on this machine for each piece.

  npx -y @usetuff/runner --token tuff_…

  tuff-runner [settings]            run in this terminal
  tuff-runner install [settings]    run at every sign-in (macOS, Linux)
  tuff-runner uninstall             stop running at sign-in

Settings (flags win over ${configPath('~').replace(homedir(), '~')}):
  --token <token>       the agent's token, from its page in Tuff (or TUFF_TOKEN)
  --server <address>    default https://usetuff.com
  --cli claude|codex    default claude
  --dir <folder>        where the agent works; default this folder
  --max <n>             runs at once; default 1
  --preset careful      edits accepted, everything else asks (the default)
  --claude-path <path>  this copy of Claude Code, not the one found
  --codex-path <path>   this copy of Codex, not the one found
  --config <file>       another settings file

Only in the settings file:
  "preset": "trusted"   no questions at all — for a machine you are willing
                        to have the agent act freely on
  "send_output": true   also send each tool's output to Tuff, cut to 4 KB
`

/**
 * Run the command. Answers the exit code; the runner itself resolves it
 * when it is stopped with Ctrl-C or refused by Tuff.
 */
export async function main(args, { env = process.env, log = (l) => console.log(l), cwd = process.cwd(), deps = {}, onRunner } = {}) {
  let parsed
  try {
    parsed = parseFlags(args)
  } catch (e) {
    log(e.message)
    return 2
  }
  const { values, positionals } = parsed
  if (values.version) {
    log(VERSION)
    return 0
  }
  if (values.help) {
    log(HELP)
    return 0
  }
  const home = env.HOME || homedir()
  const cmd = positionals[0] ?? 'run'
  if (positionals.length > 1 || !['run', 'install', 'uninstall'].includes(cmd)) {
    log(`Unknown command: ${positionals.join(' ')}. See tuff-runner --help.`)
    return 2
  }
  if (cmd === 'uninstall') return uninstall({ home, log, ...deps.service })

  let settings
  try {
    settings = load({ values, env, home, cwd })
  } catch (e) {
    if (e instanceof SettingsError) {
      log(e.message)
      return 78
    }
    throw e
  }
  if (cmd === 'install') return install({ settings, home, version: VERSION, log, ...deps.service })

  const runner = createRunner(settings, { version: VERSION, log, env, ...deps })
  onRunner?.(runner)
  return runner.start()
}
