import { say } from '../data/words.js'

/* Names said as one list: "A", "A and B", "A, B and C". */
const list = (names: readonly string[], and: string) =>
  names.length === 1 ? names[0]! : `${names.slice(0, -1).join(', ')} ${and} ${names[names.length - 1]}`

/** Under a line to write on, who sending it wakes. */
export const WAKES = say({
  wakes: [
    (names: readonly string[]) => (names.length > 3 ? `Wakes ${names.length} agents` : `Wakes ${list(names, 'and')}`),
    (names: readonly string[]) => (names.length > 3 ? `Réveille ${names.length} agents` : `Réveille ${list(names, 'et')}`),
    (names: readonly string[]) => (names.length > 3 ? `Acorda ${names.length} agentes` : `Acorda ${list(names, 'e')}`),
  ],
  /* As the @ menu says it: "Won’t be told". */
  untold: [
    (names: readonly string[]) => (names.length > 3 ? `${names.length} agents won’t be told` : `${list(names, 'and')} won’t be told`),
    (names: readonly string[]) =>
      names.length > 3
        ? `${names.length} agents ne seront pas prévenus`
        : names.length === 1
          ? `${names[0]} ne sera pas prévenu`
          : `${list(names, 'et')} ne seront pas prévenus`,
    (names: readonly string[]) =>
      names.length > 3
        ? `${names.length} agentes não serão avisados`
        : names.length === 1
          ? `${names[0]} não será avisado`
          : `${list(names, 'e')} não serão avisados`,
  ],
})
