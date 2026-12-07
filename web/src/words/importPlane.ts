import { one, say, todoPt } from '../data/words.js'

/** Bringing work across from Plane — `ui/import/Plane.tsx`. */
export const IMPORT_PLANE = say({
  hint: [
    'Each project comes with its work items and their numbers, states, labels, cycles, modules, comments and attachments.',
    'Chaque projet arrive avec ses éléments de travail et leurs numéros, états, étiquettes, cycles, modules, commentaires et pièces jointes.',
    todoPt('Each project comes with its work items and their numbers, states, labels, cycles, modules, comments and attachments.'),
  ],
  key: ['Plane workspace and API key', 'Espace de travail Plane et clé d’API', todoPt('Plane workspace and API key')],
  where: [
    'Make a key in Plane → Profile settings → Personal access tokens. It’s used for this import only and deleted when it ends.',
    'Créez une clé dans Plane → Profile settings → Personal access tokens. Elle ne sert qu’à cette importation et est supprimée à la fin.',
    todoPt('Make a key in Plane → Profile settings → Personal access tokens. It’s used for this import only and deleted when it ends.'),
  ],
  workspace: ['Plane workspace', 'Espace de travail Plane', todoPt('Plane workspace')],
  apiKey: ['API key', 'Clé d’API', todoPt('API key')],
  next: ['Next', 'Suivant', todoPt('Next')],
  items: [
    (n: number) => `${n} ${n === 1 ? 'work item' : 'work items'}`,
    (n: number) => `${n} ${one(n) ? 'élément de travail' : 'éléments de travail'}`,
    todoPt((n: number) => `${n} ${n === 1 ? 'work item' : 'work items'}`),
  ],
})
