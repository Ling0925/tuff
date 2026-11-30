/**
 * A written document downloaded.
 *
 * Markdown and HTML are the server's (`GET /api/files/:id/export`), made by
 * the converter an agent's Markdown comes from, and saved here under the
 * name the server gives. A PDF is the browser's printing (`print.ts`): from
 * the document's page, the body as it is drawn; from a row, where nothing
 * is drawn, the server's page, printed in a window opened on the press.
 */
import { apiFile } from './api.js'
import { printAsPdf } from './print.js'

export type DocFormat = 'md' | 'pdf' | 'html'

/** Handed to the browser to save, as a link with `download` is. */
function save(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  /* Long enough for the browser to have taken it. */
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

const exported = (id: string, format: 'md' | 'html') => apiFile(`/files/${id}/export?format=${format}`)

/**
 * Saved as Markdown or HTML, or printed from the server's page. Called on
 * the press: the PDF's window is opened before anything is asked, or a
 * browser takes it for a popup nobody asked for.
 */
export async function downloadDoc(doc: { id: string; name: string }, format: DocFormat): Promise<void> {
  if (format === 'pdf') {
    const w = window.open('', '_blank')
    if (!w) return
    try {
      const { blob } = await exported(doc.id, 'html')
      /* Parsed, never run: a parsed document runs no script, and the page
         holds none — its words are escaped where it is made. */
      const page = new DOMParser().parseFromString(await blob.text(), 'text/html')
      const facts = (page.querySelector('p.facts')?.textContent ?? '').split(' · ').filter(Boolean)
      printAsPdf({ title: doc.name, facts, body: page.querySelector('article') }, w)
    } catch (e) {
      w.close()
      throw e
    }
    return
  }
  const { blob, name } = await exported(doc.id, format)
  save(blob, name ?? `${doc.name}.${format}`)
}
