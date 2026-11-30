/**
 * What a runner's CLI is called on the screen.
 * Products' own names, the same in every
 * tongue. One the product does not know yet is said by its word.
 */
const CLI_NAME: Record<string, string> = {
  claude: 'Claude Code',
  codex: 'Codex',
  agy: 'Antigravity',
  gemini: 'Gemini CLI',
  grok: 'Grok Build',
  cursor: 'Cursor',
}
export const cliName = (name: string) => CLI_NAME[name] ?? name
