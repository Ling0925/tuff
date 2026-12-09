import { one, say } from '../data/words.js'

/** What is seen: the French agrees with it — *une annonce vue*, *un document vu*. */
export type SeenThing = 'post' | 'file'
const fem = (k: SeenThing) => (k === 'post' ? 'e' : '')

/**
 * Seen by, under an announcement and in a document's head —
 * `ui/SeenBy.tsx`. Basecamp's two words, and
 * Slack's "Vu par" in French.
 */
export const SEEN = say({
  seenBy: [(_k: SeenThing) => 'Seen by', (k: SeenThing) => `Vu${fem(k)} par`, (_k: SeenThing) => 'Visto por'],
  notYet: [(_k: SeenThing) => 'Not seen yet', (k: SeenThing) => `Pas encore vu${fem(k)}`, (_k: SeenThing) => 'Ainda não visto'],
  /* The line under an announcement: "Seen by Ann, Bruno and 3 others". */
  seenByNames: [
    (_k: SeenThing, names: string) => `Seen by ${names}`,
    (k: SeenThing, names: string) => `Vu${fem(k)} par ${names}`,
    (_k: SeenThing, names: string) => `Visto por ${names}`,
  ],
  notYetNames: [
    (_k: SeenThing, names: string) => `Not seen yet: ${names}`,
    (k: SeenThing, names: string) => `Pas encore vu${fem(k)} par ${names}`,
    (_k: SeenThing, names: string) => `Ainda não visto por ${names}`,
  ],
  everyone: [
    (_k: SeenThing) => 'Seen by everyone',
    (k: SeenThing) => `Vu${fem(k)} par tout le monde`,
    (_k: SeenThing) => 'Visto por todos',
  ],
  /* A document's ⋯ row: "Seen by 3 of 5". */
  seenOf: [
    (_k: SeenThing, n: number, of: number) => `Seen by ${n} of ${of}`,
    (k: SeenThing, n: number, of: number) => `Vu${fem(k)} par ${n} sur ${of}`,
    (_k: SeenThing, n: number, of: number) => `Visto por ${n} de ${of}`,
  ],
  /* Names, joined as a person says them. */
  two: [(a: string, b: string) => `${a} and ${b}`, (a: string, b: string) => `${a} et ${b}`, (a: string, b: string) => `${a} e ${b}`],
  andMore: [
    (names: string, n: number) => `${names} and ${n} ${n === 1 ? 'other' : 'others'}`,
    (names: string, n: number) => `${names} et ${n} ${one(n) ? 'autre' : 'autres'}`,
    (names: string, n: number) => `${names} e mais ${n} ${one(n) ? 'pessoa' : 'pessoas'}`,
  ],
  you: [' · you', ' · vous', ' · você'],
})

/**
 * Seen by on a chat message, behind its ⋯.
 * A message is *un message*: "Vu par", as Slack and WhatsApp say it.
 */
export const MESSAGE_SEEN = say({
  /* The menu's row before its answer is in hand: one height, the words fill in. */
  seenBy: ['Seen by', 'Vu par', 'Visto por'],
  /* "Seen by 3 of 5". */
  seenOf: [
    (n: number, of: number) => `Seen by ${n} of ${of}`,
    (n: number, of: number) => `Vu par ${n} sur ${of}`,
    (n: number, of: number) => `Visto por ${n} de ${of}`,
  ],
  everyone: ['Seen by everyone', 'Vu par tout le monde', 'Visto por todos'],
  notYet: ['Not seen yet', 'Pas encore vu', 'Ainda não visto'],
  /* The list's two parts. */
  seen: ['Seen', 'Vu', 'Visto'],
  notYetPart: ['Not yet', 'Pas encore', 'Ainda não'],
  /* Under a part the answer does not hold whole. */
  more: [(n: number) => `and ${n} more`, (n: number) => `et ${n} de plus`, (n: number) => `e mais ${n}`],
  agent: [' · agent', ' · agent', ' · agente'],
})
