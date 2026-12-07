import { one, say, todoPt } from '../data/words.js'

/** A body, drawn and not edited, and the lightbox over it — `ui/Doc.tsx`. */
export const DOC = say({
  previous: ['Previous', 'Précédent', todoPt('Previous')],
  next: ['Next', 'Suivant', todoPt('Next')],
  gone: [
    (name: string) => `${name} — no longer available`,
    (name: string) => `${name} n’est plus disponible`,
    todoPt((name: string) => `${name} — no longer available`),
  ],
  /* A picture the reader may not open — put into a document they cannot
     see, or deleted: the server says the same of both, and must. */
  privatePicture: ['Picture unavailable', 'Image indisponible', todoPt('Picture unavailable')],
  offline: [
    (name: string) => `${name} — not available offline`,
    (name: string) => `${name} n’est pas disponible hors ligne`,
    todoPt((name: string) => `${name} — not available offline`),
  ],
  downloadName: [
    (name: string) => `Download ${name}`,
    (name: string) => `Télécharger ${name}`,
    todoPt((name: string) => `Download ${name}`),
  ],
  download: ['Download', 'Télécharger', todoPt('Download')],
  /* A file's name when the body did not keep one. */
  file: ['File', 'Fichier', todoPt('File')],
  couldNotShow: ['This couldn’t be shown.', 'Impossible d’afficher ce contenu.', todoPt('This couldn’t be shown.')],
  attachments: [
    (n: number) => (n === 1 ? `${n} attachment` : `${n} attachments`),
    (n: number) => (one(n) ? `${n} pièce jointe` : `${n} pièces jointes`),
    todoPt((n: number) => (n === 1 ? `${n} attachment` : `${n} attachments`)),
  ],
  downloadAll: ['Download all', 'Tout télécharger', todoPt('Download all')],
  open: ['Open', 'Ouvrir', todoPt('Open')],
})
