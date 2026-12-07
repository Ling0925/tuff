import { say, todoPt } from '../data/words.js'

/** The emoji picker — `ui/EmojiPicker.tsx`, `docs/specs/emoji.md`. */
export const EMOJI = say({
  search: ['Search emoji', 'Rechercher un emoji', todoPt('Search emoji')],
  recent: ['Recently used', 'Utilisés récemment', todoPt('Recently used')],
  people: ['Smileys & people', 'Smileys et personnes', todoPt('Smileys & people')],
  nature: ['Animals & nature', 'Animaux et nature', todoPt('Animals & nature')],
  food: ['Food & drink', 'Nourriture et boissons', todoPt('Food & drink')],
  activities: ['Activities', 'Activités', todoPt('Activities')],
  travel: ['Travel & places', 'Voyages et lieux', todoPt('Travel & places')],
  objects: ['Objects', 'Objets', todoPt('Objects')],
  symbols: ['Symbols', 'Symboles', todoPt('Symbols')],
  flags: ['Flags', 'Drapeaux', todoPt('Flags')],
  skinTone: ['Skin tone', 'Teint', todoPt('Skin tone')],
  tones: [
    ['Default', 'Light', 'Medium-light', 'Medium', 'Medium-dark', 'Dark'],
    ['Par défaut', 'Clair', 'Moyennement clair', 'Moyen', 'Moyennement foncé', 'Foncé'],
    todoPt(['Default', 'Light', 'Medium-light', 'Medium', 'Medium-dark', 'Dark']),
  ],
  noneFound: [
    (q: string) => `No emoji for “${q}”`,
    (q: string) => `Aucun emoji pour « ${q} »`,
    todoPt((q: string) => `No emoji for “${q}”`),
  ],
  pickOne: ['Pick an emoji', 'Choisissez un emoji', todoPt('Pick an emoji')],
})
