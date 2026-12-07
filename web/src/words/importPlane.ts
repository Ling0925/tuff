import { one, say } from '../data/words.js'

/** Bringing work across from Plane — `ui/import/Plane.tsx`. */
export const IMPORT_PLANE = say({
  hint: [
    'Each project comes with its work items and their numbers, states, labels, cycles, modules, comments and attachments.',
    'Chaque projet arrive avec ses éléments de travail et leurs numéros, états, étiquettes, cycles, modules, commentaires et pièces jointes.',
    'Cada projeto vem com seus itens de trabalho e respectivos números, estados, etiquetas, ciclos, módulos, comentários e anexos.',
  ],
  key: ['Plane workspace and API key', 'Espace de travail Plane et clé d’API', 'Espaço de trabalho do Plane e chave de API'],
  where: [
    'Make a key in Plane → Profile settings → Personal access tokens. It’s used for this import only and deleted when it ends.',
    'Créez une clé dans Plane → Profile settings → Personal access tokens. Elle ne sert qu’à cette importation et est supprimée à la fin.',
    'Crie uma chave no Plane → Profile settings → Personal access tokens. Ela é usada só nesta importação e excluída quando ela termina.',
  ],
  workspace: ['Plane workspace', 'Espace de travail Plane', 'Espaço de trabalho do Plane'],
  apiKey: ['API key', 'Clé d’API', 'Chave de API'],
  next: ['Next', 'Suivant', 'Avançar'],
  items: [
    (n: number) => `${n} ${n === 1 ? 'work item' : 'work items'}`,
    (n: number) => `${n} ${one(n) ? 'élément de travail' : 'éléments de travail'}`,
    (n: number) => `${n} ${one(n) ? 'item de trabalho' : 'itens de trabalho'}`,
  ],
})
