import { LOCALE, say } from '../data/words.js'

const n = (v: number) => v.toLocaleString(LOCALE)

/** A file opened over the page — `ui/FileView.tsx`. */
export const PREVIEW = say({
  tooBig: ['Too big to preview. Download it to open it.', 'Trop volumineux pour l’aperçu. Téléchargez-le pour l’ouvrir.'],
  failed: [
    'This file can’t be previewed. Download it to open it.',
    'Impossible d’afficher l’aperçu. Téléchargez le fichier pour l’ouvrir.',
  ],
  /* Under a table cut to its first rows; the total when it is known. */
  firstRows: [
    (shown: number, total: number | null) => (total === null ? `First ${n(shown)} rows` : `First ${n(shown)} of ${n(total)} rows`),
    (shown: number, total: number | null) =>
      total === null ? `${n(shown)} premières lignes` : `${n(shown)} premières lignes sur ${n(total)}`,
  ],
  firstColumns: [
    (shown: number, total: number) => `first ${n(shown)} of ${n(total)} columns`,
    (shown: number, total: number) => `${n(shown)} premières colonnes sur ${n(total)}`,
  ],
  rows: [
    (total: number) => (total === 1 ? '1 row' : `${n(total)} rows`),
    (total: number) => (total < 2 ? `${total} ligne` : `${n(total)} lignes`),
  ],
  emptySheet: ['This sheet is empty.', 'Cette feuille est vide.'],
  sheets: ['Sheets', 'Feuilles'],
  /* A picture inside a Word file that the preview does not draw. */
  picturesLeftOut: [
    'Some pictures aren’t shown here. Download the file to see them.',
    'Certaines images ne s’affichent pas ici. Téléchargez le fichier pour les voir.',
  ],
  emptyFile: ['This file is empty.', 'Ce fichier est vide.'],
})
