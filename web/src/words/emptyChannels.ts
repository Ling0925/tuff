import { say } from '../data/words.js'

/** A project's channels nobody is in any more — `ui/projectSettings/emptyChannels.tsx`. */
export const EMPTY_CHANNELS = say({
  head: ['Empty channels', 'Canaux vides', 'Canais vazios'],
  nobody: ['Nobody is in this channel', 'Personne n’est dans ce canal', 'Ninguém está neste canal'],
  open: ['Open to the project', 'Ouvrir au projet', 'Abrir para o projeto'],
  remove: ['Delete', 'Supprimer', 'Excluir'],
  reveals: [
    (project: string) => `Everyone on ${project} will see this channel’s messages and files.`,
    (project: string) => `Tout le monde dans ${project} verra les messages et les fichiers de ce canal.`,
    (project: string) => `Todos em ${project} vão ver as mensagens e os arquivos deste canal.`,
  ],
  cancel: ['Cancel', 'Annuler', 'Cancelar'],
  failed: [
    'Couldn’t change the channel. Try again.',
    'Impossible de modifier le canal. Réessayez.',
    'Não foi possível alterar o canal. Tente novamente.',
  ],
})
