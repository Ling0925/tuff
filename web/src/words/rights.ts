import { say } from '../data/words.js'

/** What each permission on a project is called — `data/rights.ts`. */
export const RIGHTS_SAID = say({
  createTasks: ['Create tasks', 'Créer des tâches', 'Criar tarefas'],
  deleteTasks: ['Delete tasks', 'Supprimer des tâches', 'Excluir tarefas'],
  createChannels: ['Create channels', 'Créer des canaux', 'Criar canais'],
  deleteChannels: ['Delete channels', 'Supprimer des canaux', 'Excluir canais'],
  editOthers: ['Edit others’ tasks', 'Modifier les tâches des autres', 'Editar tarefas dos outros'],
  changeSettings: ['Change settings', 'Modifier les paramètres', 'Alterar configurações'],
  editOthersHint: [
    'Also their announcements, documents and comments',
    'Ainsi que leurs annonces, documents et commentaires',
    'Também os comunicados, documentos e comentários deles',
  ],
  /* The same right deletes others' rows in Docs. */
  deleteTasksHint: [
    'Also others’ documents, files and links',
    'Ainsi que les documents, fichiers et liens des autres',
    'Também documentos, arquivos e links dos outros',
  ],
})
