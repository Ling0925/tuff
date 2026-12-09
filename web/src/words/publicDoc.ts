import { say } from '../data/words.js'

/** A document shared to the web — `ui/PublicDoc.tsx`. */
export const PUBLIC_DOC = say({
  theme: ['Theme', 'Thème', 'Tema', '主题'],
  system: ['System', 'Système', 'Sistema', '跟随系统'],
  light: ['Light', 'Clair', 'Claro', '浅色'],
  dark: ['Dark', 'Sombre', 'Escuro', '深色'],
  notSharedTitle: ['Not shared — Tuff', 'Non partagé — Tuff', 'Não compartilhado — Tuff', '未共享 — Tuff'],
  notShared: ['This document isn’t shared.', 'Ce document n’est pas partagé.', 'Este documento não está compartilhado.', '此文档未共享。'],
  notSharedBody: [
    'The link may have been turned off, or the document deleted.',
    'Le lien a peut-être été désactivé, ou le document supprimé.',
    'O link pode ter sido desativado ou o documento, excluído.',
    '链接可能已被关闭，或文档已被删除。',
  ],
  updated: [
    (date: string) => `Updated ${date}`,
    (date: string) => `Mis à jour le ${date}`,
    (date: string) => `Atualizado em ${date}`,
    (date: string) => `更新于 ${date}`,
  ],
  madeWith: ['Made with Tuff', 'Fait avec Tuff', 'Feito com Tuff', '由 Tuff 制作'],
})
