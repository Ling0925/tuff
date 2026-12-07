import { say, todoPt } from '../data/words.js'

/** A document's versions — `ui/VersionHistory.tsx`. As Google Docs says them. */
export const VERSION_HISTORY = say({
  title: ['Version history', 'Historique des versions', todoPt('Version history')],
  current: ['Current version', 'Version actuelle', todoPt('Current version')],
  /* The body a document had before it kept versions: nobody to name. */
  earliest: ['Earliest saved version', 'Plus ancienne version enregistrée', todoPt('Earliest saved version')],
  restoredFrom: [
    (n: number) => `Restored from version ${n}`,
    (n: number) => `Restaurée depuis la version ${n}`,
    todoPt((n: number) => `Restored from version ${n}`),
  ],
  restore: ['Restore this version', 'Restaurer cette version', todoPt('Restore this version')],
  restoring: ['Restoring…', 'Restauration…', todoPt('Restoring…')],
  restored: ['Version restored', 'Version restaurée', todoPt('Version restored')],
  couldNotRestore: [
    'Couldn’t restore this version. Try again.',
    'Impossible de restaurer cette version. Réessayez.',
    todoPt('Couldn’t restore this version. Try again.'),
  ],
  couldNotLoad: [
    'Couldn’t load version history. Try again.',
    'Impossible de charger l’historique des versions. Réessayez.',
    todoPt('Couldn’t load version history. Try again.'),
  ],
  empty: [
    'No earlier versions yet. Versions are saved as the document is edited.',
    'Aucune version antérieure pour l’instant. Les versions sont enregistrées au fil des modifications.',
    todoPt('No earlier versions yet. Versions are saved as the document is edited.'),
  ],
  emptyBody: ['This version is empty.', 'Cette version est vide.', todoPt('This version is empty.')],
})
