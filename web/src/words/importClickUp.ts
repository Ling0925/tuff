import { say } from '../data/words.js'

/** Bringing work across from ClickUp — `ui/import/ClickUp.tsx`. */
export const IMPORT_CLICKUP = say({
  hint: [
    'Each list becomes a project, with its tasks, statuses, tags, subtasks, checklists and comments.',
    'Chaque liste devient un projet, avec ses tâches, statuts, tags, sous-tâches, checklists et commentaires.',
    'Cada lista vira um projeto, com suas tarefas, status, tags, subtarefas, checklists e comentários.',
  ],
  key: ['ClickUp API token', 'Jeton d’API ClickUp', 'Token de API do ClickUp'],
  where: [
    'Make one in ClickUp → Settings → Apps → API Token. It’s used for this import only and deleted when it ends.',
    'Créez-en un dans ClickUp → Settings → Apps → API Token. Il ne sert qu’à cette importation et est supprimé à la fin.',
    'Crie um no ClickUp → Settings → Apps → API Token. Ele é usado só nesta importação e excluído quando ela termina.',
  ],
  token: ['API token', 'Jeton d’API', 'Token de API'],
  findLists: ['Find lists', 'Trouver les listes', 'Encontrar listas'],
  next: ['Next', 'Suivant', 'Avançar'],
  chooseAll: [
    (name: string) => `Choose every list in ${name}`,
    (name: string) => `Choisir toutes les listes de ${name}`,
    (name: string) => `Escolher todas as listas de ${name}`,
  ],
  tooMany: ['Choose fifty lists at most.', 'Choisissez cinquante listes au plus.', 'Escolha no máximo cinquenta listas.'],
  pace: [
    'ClickUp’s smaller plans allow about 2,000 tasks an hour.',
    'Les petites offres de ClickUp permettent environ 2 000 tâches par heure.',
    'Os planos menores do ClickUp permitem cerca de 2.000 tarefas por hora.',
  ],
})
