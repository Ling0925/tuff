/**
 * Strings that look like secrets, masked in everything a run sends to Tuff:
 * a step's title and its detail. A model narrates what it reads — a `.env`
 * it opened, a key it found in a config — and whatever reaches a step is
 * read by everybody who can see the task. This is a net under the rule
 * that a tool's output stays on the machine, not a replacement for it: a
 * secret with no recognisable shape goes through.
 */

export const MASK = '•••'

/* A private key, a certificate — anything PEM-armoured, to its end line or
   to the end of the text when the end line was cut off. */
const PEM = /-----BEGIN [A-Z0-9 ]+-----[\s\S]*?(?:-----END [A-Z0-9 ]+-----|$)/g

/* Keys by their prefix: Anthropic and OpenAI, GitHub's tokens, Slack's,
   AWS's access key ids, Tuff's own, GitLab's, and anything JWT-shaped. Each
   with enough after the prefix that a word like `sk-learn` or `tuff_agent`
   is left alone. */
const PREFIXED = new RegExp(
  [
    'sk-ant-[A-Za-z0-9_-]{8,}',
    'sk-[A-Za-z0-9_-]{16,}',
    'gh[opsur]_[A-Za-z0-9]{16,}',
    'github_pat_[A-Za-z0-9_]{16,}',
    'xox[abposr]-[A-Za-z0-9-]{8,}',
    'AKIA[0-9A-Z]{16}',
    'tuff_[A-Za-z0-9_-]{16,}',
    'tok_[A-Za-z0-9_-]{16,}',
    'glpat-[A-Za-z0-9_-]{16,}',
    'eyJ[A-Za-z0-9_-]{6,}\\.[A-Za-z0-9_-]{6,}\\.[A-Za-z0-9_-]{6,}',
  ]
    .map((p) => `(?<![A-Za-z0-9_-])${p}`)
    .join('|'),
  'g',
)

const NAMED = 'KEY|SECRET|TOKEN|PASSWORD|PASSWD'

/* `NAME=value`, `export NAME=value`, `?api_key=value`: a name with one of
   the words in it, an equals sign, and the value up to a space, a quote or
   a separator. */
const ASSIGNED = new RegExp(`(\\b[A-Za-z0-9_.-]{0,64}(?:${NAMED})[A-Za-z0-9_.-]{0,64}[ \\t]*=[ \\t]*)(["']?)([^\\s"'&,;]+)`, 'gi')

/* `"name": "value"`, as JSON and most config files write it. */
const QUOTED = new RegExp(`("[^"\\n]{0,64}(?:${NAMED})[^"\\n]{0,64}"[ \\t]*:[ \\t]*")([^"\\n]*)(")`, 'gi')

/* `Authorization: Bearer …`, wherever a header was printed. */
const BEARER = /\b(Bearer\s+)[A-Za-z0-9._~+/-]{8,}=*/g

/* The names are bounded so that a long line with no `=` in it costs little
   to search, and the stream reader cuts a text to a few kilobytes before
   it is searched at all. */

/* A secret the runner knows by its value — the agent's own token — is
   masked wherever it appears whole, whatever its shape; and in a text cut
   short, so is the start of one left at its very end. Shorter than this a
   value is no secret worth the search, and masking it would eat words. */
const EXACT_MIN = 8
const TAIL_MIN = 4

function exactly(s, secrets, cut) {
  let out = s
  for (const x of secrets) {
    if (typeof x !== 'string' || x.length < EXACT_MIN) continue
    out = out.split(x).join(MASK)
    if (!cut) continue
    for (let k = Math.min(x.length - 1, out.length); k >= TAIL_MIN; k--) {
      if (out.endsWith(x.slice(0, k))) {
        out = out.slice(0, -k) + MASK
        break
      }
    }
  }
  return out
}

/**
 * The text with every secret-looking string in it replaced by `•••`, and
 * each of `secrets` — exact values, such as the agent's own token — too.
 * `cut` says the text was cut short of where it ended.
 */
export function mask(s, secrets = [], { cut = false } = {}) {
  if (typeof s !== 'string' || !s) return s
  return exactly(s, Array.isArray(secrets) ? secrets : [], cut)
    .replace(PEM, MASK)
    .replace(QUOTED, (_, a, v, z) => (v ? `${a}${MASK}${z}` : `${a}${z}`))
    .replace(ASSIGNED, (_, a, q) => `${a}${q}${MASK}`)
    .replace(BEARER, (_, a) => `${a}${MASK}`)
    .replace(PREFIXED, MASK)
}
