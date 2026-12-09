import { say } from '../data/words.js'

/** The emoji picker — `ui/EmojiPicker.tsx`, `docs/specs/emoji.md`. */
export const EMOJI = say({
  search: ['Search emoji', 'Rechercher un emoji', 'Pesquisar emoji', '搜索 Emoji'],
  recent: ['Recently used', 'Utilisés récemment', 'Usados recentemente', '最近使用'],
  people: ['Smileys & people', 'Smileys et personnes', 'Smileys e pessoas', '表情与人物'],
  nature: ['Animals & nature', 'Animaux et nature', 'Animais e natureza', '动物与自然'],
  food: ['Food & drink', 'Nourriture et boissons', 'Comidas e bebidas', '食物与饮品'],
  activities: ['Activities', 'Activités', 'Atividades', '活动'],
  travel: ['Travel & places', 'Voyages et lieux', 'Viagens e lugares', '旅行与地点'],
  objects: ['Objects', 'Objets', 'Objetos', '物品'],
  symbols: ['Symbols', 'Symboles', 'Símbolos', '符号'],
  flags: ['Flags', 'Drapeaux', 'Bandeiras', '旗帜'],
  skinTone: ['Skin tone', 'Teint', 'Tom de pele', '肤色'],
  tones: [
    ['Default', 'Light', 'Medium-light', 'Medium', 'Medium-dark', 'Dark'],
    ['Par défaut', 'Clair', 'Moyennement clair', 'Moyen', 'Moyennement foncé', 'Foncé'],
    ['Padrão', 'Claro', 'Médio-claro', 'Médio', 'Médio-escuro', 'Escuro'],
    ['默认', '浅色', '中浅', '中等', '中深', '深色'],
  ],
  noneFound: [
    (q: string) => `No emoji for “${q}”`,
    (q: string) => `Aucun emoji pour « ${q} »`,
    (q: string) => `Nenhum emoji para “${q}”`,
    (q: string) => `没有「${q}」的 Emoji`,
  ],
  pickOne: ['Pick an emoji', 'Choisissez un emoji', 'Escolha um emoji', '选择一个 Emoji'],
})
