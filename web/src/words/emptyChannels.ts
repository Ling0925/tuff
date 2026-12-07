import { say, todoPt } from '../data/words.js'

/** A project's channels nobody is in any more — `ui/projectSettings/emptyChannels.tsx`. */
export const EMPTY_CHANNELS = say({
  head: ['Empty channels', 'Canaux vides', todoPt('Empty channels')],
  nobody: ['Nobody is in this channel', 'Personne n’est dans ce canal', todoPt('Nobody is in this channel')],
  open: ['Open to the project', 'Ouvrir au projet', todoPt('Open to the project')],
  remove: ['Delete', 'Supprimer', todoPt('Delete')],
  reveals: [
    (project: string) => `Everyone on ${project} will see this channel’s messages and files.`,
    (project: string) => `Tout le monde dans ${project} verra les messages et les fichiers de ce canal.`,
    todoPt((project: string) => `Everyone on ${project} will see this channel’s messages and files.`),
  ],
  cancel: ['Cancel', 'Annuler', todoPt('Cancel')],
  failed: [
    'Couldn’t change the channel. Try again.',
    'Impossible de modifier le canal. Réessayez.',
    todoPt('Couldn’t change the channel. Try again.'),
  ],
})
