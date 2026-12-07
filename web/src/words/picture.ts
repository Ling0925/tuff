import { say } from '../data/words.js'

/** A picture made fit to be a mark, and why one is refused — `data/picture.ts`. */
export const PICTURE = say({
  cantShow: [
    'Browsers can’t show this type of image. Use a PNG, JPEG, GIF or WebP.',
    'Les navigateurs ne peuvent pas afficher ce type d’image. Utilisez un PNG, JPEG, GIF ou WebP.',
    'Os navegadores não exibem este tipo de imagem. Use PNG, JPEG, GIF ou WebP.',
  ],
  gifTooBig: ['An animated GIF can be up to 2 MB.', 'Un GIF animé peut faire jusqu’à 2 Mo.', 'Um GIF animado pode ter até 2 MB.'],
  cantRead: [
    'Couldn’t read this image. Try a different file.',
    'Impossible de lire cette image. Essayez un autre fichier.',
    'Não foi possível ler esta imagem. Tente outro arquivo.',
  ],
})
