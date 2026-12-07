import { say, todoPt } from '../data/words.js'

/** What each permission on a project is called — `data/rights.ts`. */
export const RIGHTS_SAID = say({
  createTasks: ['Create tasks', 'Créer des tâches', todoPt('Create tasks')],
  deleteTasks: ['Delete tasks', 'Supprimer des tâches', todoPt('Delete tasks')],
  createChannels: ['Create channels', 'Créer des canaux', todoPt('Create channels')],
  deleteChannels: ['Delete channels', 'Supprimer des canaux', todoPt('Delete channels')],
  editOthers: ['Edit others’ tasks', 'Modifier les tâches des autres', todoPt('Edit others’ tasks')],
  changeSettings: ['Change settings', 'Modifier les paramètres', todoPt('Change settings')],
  editOthersHint: [
    'Also their announcements, documents and comments',
    'Ainsi que leurs annonces, documents et commentaires',
    todoPt('Also their announcements, documents and comments'),
  ],
  /* The same right deletes others' rows in Docs. */
  deleteTasksHint: [
    'Also others’ documents, files and links',
    'Ainsi que les documents, fichiers et liens des autres',
    todoPt('Also others’ documents, files and links'),
  ],
})
