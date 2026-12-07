import { say, todoPt } from '../data/words.js'

/** Bringing work across from ClickUp — `ui/import/ClickUp.tsx`. */
export const IMPORT_CLICKUP = say({
  hint: [
    'Each list becomes a project, with its tasks, statuses, tags, subtasks, checklists and comments.',
    'Chaque liste devient un projet, avec ses tâches, statuts, tags, sous-tâches, checklists et commentaires.',
    todoPt('Each list becomes a project, with its tasks, statuses, tags, subtasks, checklists and comments.'),
  ],
  key: ['ClickUp API token', 'Jeton d’API ClickUp', todoPt('ClickUp API token')],
  where: [
    'Make one in ClickUp → Settings → Apps → API Token. It’s used for this import only and deleted when it ends.',
    'Créez-en un dans ClickUp → Settings → Apps → API Token. Il ne sert qu’à cette importation et est supprimé à la fin.',
    todoPt('Make one in ClickUp → Settings → Apps → API Token. It’s used for this import only and deleted when it ends.'),
  ],
  token: ['API token', 'Jeton d’API', todoPt('API token')],
  findLists: ['Find lists', 'Trouver les listes', todoPt('Find lists')],
  next: ['Next', 'Suivant', todoPt('Next')],
  chooseAll: [
    (name: string) => `Choose every list in ${name}`,
    (name: string) => `Choisir toutes les listes de ${name}`,
    todoPt((name: string) => `Choose every list in ${name}`),
  ],
  tooMany: ['Choose fifty lists at most.', 'Choisissez cinquante listes au plus.', todoPt('Choose fifty lists at most.')],
  pace: [
    'ClickUp’s smaller plans allow about 2,000 tasks an hour.',
    'Les petites offres de ClickUp permettent environ 2 000 tâches par heure.',
    todoPt('ClickUp’s smaller plans allow about 2,000 tasks an hour.'),
  ],
})
