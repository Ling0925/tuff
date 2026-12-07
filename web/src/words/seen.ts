import { one, say, todoPt } from '../data/words.js'

/** What is seen: the French agrees with it — *une annonce vue*, *un document vu*. */
export type SeenThing = 'post' | 'file'
const fem = (k: SeenThing) => (k === 'post' ? 'e' : '')

/**
 * Seen by, under an announcement and in a document's head —
 * `ui/SeenBy.tsx`. Basecamp's two words, and
 * Slack's "Vu par" in French.
 */
export const SEEN = say({
  seenBy: [(_k: SeenThing) => 'Seen by', (k: SeenThing) => `Vu${fem(k)} par`, todoPt((_k: SeenThing) => 'Seen by')],
  notYet: [(_k: SeenThing) => 'Not seen yet', (k: SeenThing) => `Pas encore vu${fem(k)}`, todoPt((_k: SeenThing) => 'Not seen yet')],
  /* The line under an announcement: "Seen by Ann, Bruno and 3 others". */
  seenByNames: [
    (_k: SeenThing, names: string) => `Seen by ${names}`,
    (k: SeenThing, names: string) => `Vu${fem(k)} par ${names}`,
    todoPt((_k: SeenThing, names: string) => `Seen by ${names}`),
  ],
  notYetNames: [
    (_k: SeenThing, names: string) => `Not seen yet: ${names}`,
    (k: SeenThing, names: string) => `Pas encore vu${fem(k)} par ${names}`,
    todoPt((_k: SeenThing, names: string) => `Not seen yet: ${names}`),
  ],
  everyone: [
    (_k: SeenThing) => 'Seen by everyone',
    (k: SeenThing) => `Vu${fem(k)} par tout le monde`,
    todoPt((_k: SeenThing) => 'Seen by everyone'),
  ],
  /* A document's ⋯ row: "Seen by 3 of 5". */
  seenOf: [
    (_k: SeenThing, n: number, of: number) => `Seen by ${n} of ${of}`,
    (k: SeenThing, n: number, of: number) => `Vu${fem(k)} par ${n} sur ${of}`,
    todoPt((_k: SeenThing, n: number, of: number) => `Seen by ${n} of ${of}`),
  ],
  /* Names, joined as a person says them. */
  two: [
    (a: string, b: string) => `${a} and ${b}`,
    (a: string, b: string) => `${a} et ${b}`,
    todoPt((a: string, b: string) => `${a} and ${b}`),
  ],
  andMore: [
    (names: string, n: number) => `${names} and ${n} ${n === 1 ? 'other' : 'others'}`,
    (names: string, n: number) => `${names} et ${n} ${one(n) ? 'autre' : 'autres'}`,
    todoPt((names: string, n: number) => `${names} and ${n} ${n === 1 ? 'other' : 'others'}`),
  ],
  you: [' · you', ' · vous', todoPt(' · you')],
})

/**
 * Seen by on a chat message, behind its ⋯.
 * A message is *un message*: "Vu par", as Slack and WhatsApp say it.
 */
export const MESSAGE_SEEN = say({
  /* The menu's row before its answer is in hand: one height, the words fill in. */
  seenBy: ['Seen by', 'Vu par', todoPt('Seen by')],
  /* "Seen by 3 of 5". */
  seenOf: [
    (n: number, of: number) => `Seen by ${n} of ${of}`,
    (n: number, of: number) => `Vu par ${n} sur ${of}`,
    todoPt((n: number, of: number) => `Seen by ${n} of ${of}`),
  ],
  everyone: ['Seen by everyone', 'Vu par tout le monde', todoPt('Seen by everyone')],
  notYet: ['Not seen yet', 'Pas encore vu', todoPt('Not seen yet')],
  /* The list's two parts. */
  seen: ['Seen', 'Vu', todoPt('Seen')],
  notYetPart: ['Not yet', 'Pas encore', todoPt('Not yet')],
  /* Under a part the answer does not hold whole. */
  more: [(n: number) => `and ${n} more`, (n: number) => `et ${n} de plus`, todoPt((n: number) => `and ${n} more`)],
  agent: [' · agent', ' · agent', todoPt(' · agent')],
})
