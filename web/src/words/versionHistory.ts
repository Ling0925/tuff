import { say } from '../data/words.js'

/** A document's versions — `ui/VersionHistory.tsx`. As Google Docs says them. */
export const VERSION_HISTORY = say({
  title: ['Version history', 'Historique des versions', 'Histórico de versões'],
  current: ['Current version', 'Version actuelle', 'Versão atual'],
  /* The body a document had before it kept versions: nobody to name. */
  earliest: ['Earliest saved version', 'Plus ancienne version enregistrée', 'Versão salva mais antiga'],
  restoredFrom: [
    (n: number) => `Restored from version ${n}`,
    (n: number) => `Restaurée depuis la version ${n}`,
    (n: number) => `Restaurada da versão ${n}`,
  ],
  restore: ['Restore this version', 'Restaurer cette version', 'Restaurar esta versão'],
  restoring: ['Restoring…', 'Restauration…', 'Restaurando…'],
  restored: ['Version restored', 'Version restaurée', 'Versão restaurada'],
  couldNotRestore: [
    'Couldn’t restore this version. Try again.',
    'Impossible de restaurer cette version. Réessayez.',
    'Não foi possível restaurar esta versão. Tente novamente.',
  ],
  couldNotLoad: [
    'Couldn’t load version history. Try again.',
    'Impossible de charger l’historique des versions. Réessayez.',
    'Não foi possível carregar o histórico de versões. Tente novamente.',
  ],
  empty: [
    'No earlier versions yet. Versions are saved as the document is edited.',
    'Aucune version antérieure pour l’instant. Les versions sont enregistrées au fil des modifications.',
    'Nenhuma versão anterior ainda. As versões são salvas conforme o documento é editado.',
  ],
  emptyBody: ['This version is empty.', 'Cette version est vide.', 'Esta versão está vazia.'],
})
