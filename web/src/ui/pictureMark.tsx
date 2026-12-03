import { Icon } from './glyphs.jsx'

/**
 * A picture that will not load, said as its mark and its name on the
 * ground kept for it.
 *
 * A phone's HEIC this browser does not read, or bytes a rebuilt disk lost:
 * the browser drew its broken frame there, or a grey box with nothing in
 * it. It lies over the picture's own place, which keeps its size, so
 * nothing around it moves when the picture gives up. The same in a room's
 * message, its gallery, what was shared in it, and a document.
 */
export function PictureMark({ name, video = false }: { name: string; video?: boolean }) {
  return (
    <span
      data-picture-mark
      className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 px-2 text-center text-ink-2"
    >
      <Icon name={video ? 'camera' : 'image'} size={20} />
      <span className="w-full truncate text-xs">{name}</span>
    </span>
  )
}

/**
 * A picture already given up on before anybody listened: the same address
 * failed a moment earlier elsewhere on the screen — the room's Media tile
 * and the message hold one — and the browser answered the second from
 * what it knew, its `error` gone by before the element was on the page.
 * Asked after drawing: complete, no size, and a decode that fails. The
 * decode is the answer, so an SVG with no size of its own is not taken for
 * a lost one.
 */
export function whenLost(img: HTMLImageElement | null | undefined, then: () => void): void {
  if (!img?.getAttribute('src') || !img.complete || img.naturalWidth > 0) return
  img.decode().catch(then)
}
