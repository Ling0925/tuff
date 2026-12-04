import { say } from '../data/words.js'

/** Bringing work across from ClickUp — `ui/import/ClickUp.tsx`. */
export const IMPORT_CLICKUP = say({
  hint: [
    'Each list becomes a project, with its tasks, statuses, tags, subtasks, checklists, comments and attachments.',
    'Chaque liste devient un projet, avec ses tâches, statuts, tags, sous-tâches, checklists, commentaires et pièces jointes.',
  ],
  key: ['ClickUp API token', 'Jeton d’API ClickUp'],
  where: [
    'Make one in ClickUp → Settings → Apps → API Token. It’s used for this import only and deleted when it ends.',
    'Créez-en un dans ClickUp → Settings → Apps → API Token. Il ne sert qu’à cette importation et est supprimé à la fin.',
  ],
  token: ['API token', 'Jeton d’API'],
  findLists: ['Find lists', 'Trouver les listes'],
  next: ['Next', 'Suivant'],
  chooseAll: [(name: string) => `Choose every list in ${name}`, (name: string) => `Choisir toutes les listes de ${name}`],
  tooMany: ['Choose fifty lists at most.', 'Choisissez cinquante listes au plus.'],
  pace: [
    'ClickUp’s smaller plans allow about 2,000 tasks an hour.',
    'Les petites offres de ClickUp permettent environ 2 000 tâches par heure.',
  ],
})
