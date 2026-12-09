import { LOCALE, say } from '../data/words.js'

const n = (v: number) => v.toLocaleString(LOCALE)

/** A file opened over the page — `ui/FileView.tsx`. */
export const PREVIEW = say({
  tooBig: [
    'Too big to preview. Download it to open it.',
    'Trop volumineux pour l’aperçu. Téléchargez-le pour l’ouvrir.',
    'Grande demais para a prévia. Baixe para abrir.',
  ],
  failed: [
    'This file can’t be previewed. Download it to open it.',
    'Impossible d’afficher l’aperçu. Téléchargez le fichier pour l’ouvrir.',
    'Não é possível mostrar a prévia deste arquivo. Baixe para abrir.',
  ],
  /* Under a table cut to its first rows; the total when it is known. */
  firstRows: [
    (shown: number, total: number | null) => (total === null ? `First ${n(shown)} rows` : `First ${n(shown)} of ${n(total)} rows`),
    (shown: number, total: number | null) =>
      total === null ? `${n(shown)} premières lignes` : `${n(shown)} premières lignes sur ${n(total)}`,
    (shown: number, total: number | null) =>
      total === null ? `Primeiras ${n(shown)} linhas` : `Primeiras ${n(shown)} de ${n(total)} linhas`,
  ],
  firstColumns: [
    (shown: number, total: number) => `first ${n(shown)} of ${n(total)} columns`,
    (shown: number, total: number) => `${n(shown)} premières colonnes sur ${n(total)}`,
    (shown: number, total: number) => `primeiras ${n(shown)} de ${n(total)} colunas`,
  ],
  rows: [
    (total: number) => (total === 1 ? '1 row' : `${n(total)} rows`),
    (total: number) => (total < 2 ? `${total} ligne` : `${n(total)} lignes`),
    (total: number) => (total < 2 ? `${total} linha` : `${n(total)} linhas`),
  ],
  emptySheet: ['This sheet is empty.', 'Cette feuille est vide.', 'Esta planilha está vazia.'],
  sheets: ['Sheets', 'Feuilles', 'Planilhas'],
  /* A picture inside a Word file that the preview does not draw. */
  picturesLeftOut: [
    'Some pictures aren’t shown here. Download the file to see them.',
    'Certaines images ne s’affichent pas ici. Téléchargez le fichier pour les voir.',
    'Algumas imagens não aparecem aqui. Baixe o arquivo para vê-las.',
  ],
  emptyFile: ['This file is empty.', 'Ce fichier est vide.', 'Este arquivo está vazio.'],
})
