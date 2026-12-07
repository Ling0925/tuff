import { one, say } from '../data/words.js'

/** Every project, the archive and the bin — `ui/Projects.tsx`. */
export const PROJECTS_SAID = say({
  noProjectsYet: ['No projects yet.', 'Aucun projet pour l’instant.', 'Nenhum projeto ainda.'],
  whatAProjectIs: [
    'A project keeps its tasks, chat, docs and announcements in one place.',
    'Un projet réunit ses tâches, sa discussion, ses documents et ses annonces au même endroit.',
    'Um projeto reúne tarefas, chat, documentos e comunicados em um só lugar.',
  ],
  archive: ['Archive', 'Archiver', 'Arquivar'],
  /* A project row's own menu, by its ⋯ — `ui/Projects.tsx`. */
  more: ['More', 'Plus', 'Mais'],
  moveToBin: ['Move to bin', 'Mettre à la corbeille', 'Mover para a lixeira'],
  unarchive: ['Unarchive', 'Désarchiver', 'Desarquivar'],
  restore: ['Restore', 'Restaurer', 'Restaurar'],
  deletePermanently: ['Delete permanently', 'Supprimer définitivement', 'Excluir permanentemente'],
  pressAgain: ['Press again', 'Appuyez à nouveau', 'Pressione de novo'],
  archivedOn: [(day: string) => `archived ${day}`, (day: string) => `archivé le ${day}`, (day: string) => `arquivado em ${day}`],
  deletedOn: [
    (day: string, left: string) => `deleted ${day} · ${left}`,
    (day: string, left: string) => `supprimé le ${day} · ${left}`,
    (day: string, left: string) => `excluído em ${day} · ${left}`,
  ],
  lessThanADay: ['less than a day left', 'moins d’un jour restant', 'falta menos de um dia'],
  daysLeft: [
    (n: number) => (n === 1 ? '1 day left' : `${n} days left`),
    (n: number) => (one(n) ? `${n} jour restant` : `${n} jours restants`),
    (n: number) => (one(n) ? `falta ${n} dia` : `faltam ${n} dias`),
  ],
})
