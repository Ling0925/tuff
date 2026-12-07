import { say } from '../data/words.js'

/** A document shared to the web — `ui/PublicDoc.tsx`. */
export const PUBLIC_DOC = say({
  theme: ['Theme', 'Thème', 'Tema'],
  system: ['System', 'Système', 'Sistema'],
  light: ['Light', 'Clair', 'Claro'],
  dark: ['Dark', 'Sombre', 'Escuro'],
  notSharedTitle: ['Not shared — Tuff', 'Non partagé — Tuff', 'Não compartilhado — Tuff'],
  notShared: ['This document isn’t shared.', 'Ce document n’est pas partagé.', 'Este documento não está compartilhado.'],
  notSharedBody: [
    'The link may have been turned off, or the document deleted.',
    'Le lien a peut-être été désactivé, ou le document supprimé.',
    'O link pode ter sido desativado ou o documento, excluído.',
  ],
  updated: [(date: string) => `Updated ${date}`, (date: string) => `Mis à jour le ${date}`, (date: string) => `Atualizado em ${date}`],
  madeWith: ['Made with Tuff', 'Fait avec Tuff', 'Feito com Tuff'],
})
