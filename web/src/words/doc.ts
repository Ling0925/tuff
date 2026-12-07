import { one, say } from '../data/words.js'

/** A body, drawn and not edited, and the lightbox over it — `ui/Doc.tsx`. */
export const DOC = say({
  previous: ['Previous', 'Précédent', 'Anterior'],
  next: ['Next', 'Suivant', 'Próximo'],
  gone: [
    (name: string) => `${name} — no longer available`,
    (name: string) => `${name} n’est plus disponible`,
    (name: string) => `${name} não está mais disponível`,
  ],
  /* A picture the reader may not open — put into a document they cannot
     see, or deleted: the server says the same of both, and must. */
  privatePicture: ['Picture unavailable', 'Image indisponible', 'Imagem indisponível'],
  offline: [
    (name: string) => `${name} — not available offline`,
    (name: string) => `${name} n’est pas disponible hors ligne`,
    (name: string) => `${name} não está disponível offline`,
  ],
  downloadName: [(name: string) => `Download ${name}`, (name: string) => `Télécharger ${name}`, (name: string) => `Baixar ${name}`],
  download: ['Download', 'Télécharger', 'Baixar'],
  /* A file's name when the body did not keep one. */
  file: ['File', 'Fichier', 'Arquivo'],
  couldNotShow: ['This couldn’t be shown.', 'Impossible d’afficher ce contenu.', 'Não foi possível exibir este conteúdo.'],
  attachments: [
    (n: number) => (n === 1 ? `${n} attachment` : `${n} attachments`),
    (n: number) => (one(n) ? `${n} pièce jointe` : `${n} pièces jointes`),
    (n: number) => (one(n) ? `${n} anexo` : `${n} anexos`),
  ],
  downloadAll: ['Download all', 'Tout télécharger', 'Baixar tudo'],
  open: ['Open', 'Ouvrir', 'Abrir'],
})
