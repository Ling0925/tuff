import { say } from '../data/words.js'

/** The emoji picker — `ui/EmojiPicker.tsx`, `docs/specs/emoji.md`. */
export const EMOJI = say({
  search: ['Search emoji', 'Rechercher un emoji', 'Pesquisar emoji'],
  recent: ['Recently used', 'Utilisés récemment', 'Usados recentemente'],
  people: ['Smileys & people', 'Smileys et personnes', 'Smileys e pessoas'],
  nature: ['Animals & nature', 'Animaux et nature', 'Animais e natureza'],
  food: ['Food & drink', 'Nourriture et boissons', 'Comidas e bebidas'],
  activities: ['Activities', 'Activités', 'Atividades'],
  travel: ['Travel & places', 'Voyages et lieux', 'Viagens e lugares'],
  objects: ['Objects', 'Objets', 'Objetos'],
  symbols: ['Symbols', 'Symboles', 'Símbolos'],
  flags: ['Flags', 'Drapeaux', 'Bandeiras'],
  skinTone: ['Skin tone', 'Teint', 'Tom de pele'],
  tones: [
    ['Default', 'Light', 'Medium-light', 'Medium', 'Medium-dark', 'Dark'],
    ['Par défaut', 'Clair', 'Moyennement clair', 'Moyen', 'Moyennement foncé', 'Foncé'],
    ['Padrão', 'Claro', 'Médio-claro', 'Médio', 'Médio-escuro', 'Escuro'],
  ],
  noneFound: [(q: string) => `No emoji for “${q}”`, (q: string) => `Aucun emoji pour « ${q} »`, (q: string) => `Nenhum emoji para “${q}”`],
  pickOne: ['Pick an emoji', 'Choisissez un emoji', 'Escolha um emoji'],
})
