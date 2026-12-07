import { say } from '../data/words.js'

/** A task's card in a message — `ui/TaskCard.tsx`. */
export const TASK_CARD = say({
  gone: [
    'This task was deleted or you don’t have access to it.',
    'Cette tâche a été supprimée, ou vous n’y avez pas accès.',
    'Esta tarefa foi excluída ou você não tem acesso a ela.',
  ],
  age: [(n: number) => `${n}d`, (n: number) => `${n} j`, (n: number) => `${n} d`],
  created: [(date: string) => `Created ${date}`, (date: string) => `Créée le ${date}`, (date: string) => `Criada em ${date}`],
  updated: [(date: string) => `Updated ${date}`, (date: string) => `Modifiée le ${date}`, (date: string) => `Atualizada em ${date}`],
})
