import { say, todoPt } from '../data/words.js'

/** A document shared to the web — `ui/PublicDoc.tsx`. */
export const PUBLIC_DOC = say({
  theme: ['Theme', 'Thème', todoPt('Theme')],
  system: ['System', 'Système', todoPt('System')],
  light: ['Light', 'Clair', todoPt('Light')],
  dark: ['Dark', 'Sombre', todoPt('Dark')],
  notSharedTitle: ['Not shared — Tuff', 'Non partagé — Tuff', todoPt('Not shared — Tuff')],
  notShared: ['This document isn’t shared.', 'Ce document n’est pas partagé.', todoPt('This document isn’t shared.')],
  notSharedBody: [
    'The link may have been turned off, or the document deleted.',
    'Le lien a peut-être été désactivé, ou le document supprimé.',
    todoPt('The link may have been turned off, or the document deleted.'),
  ],
  updated: [(date: string) => `Updated ${date}`, (date: string) => `Mis à jour le ${date}`, todoPt((date: string) => `Updated ${date}`)],
  madeWith: ['Made with Tuff', 'Fait avec Tuff', todoPt('Made with Tuff')],
})
