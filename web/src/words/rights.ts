import { say } from '../data/words.js'

/** What each permission on a project is called — `data/rights.ts`. */
export const RIGHTS_SAID = say({
  createTasks: ['Create tasks', 'Créer des tâches', 'Criar tarefas', '创建任务'],
  deleteTasks: ['Delete tasks', 'Supprimer des tâches', 'Excluir tarefas', '删除任务'],
  createChannels: ['Create channels', 'Créer des canaux', 'Criar canais', '创建频道'],
  deleteChannels: ['Delete channels', 'Supprimer des canaux', 'Excluir canais', '删除频道'],
  editOthers: ['Edit others’ tasks', 'Modifier les tâches des autres', 'Editar tarefas dos outros', '编辑他人的任务'],
  changeSettings: ['Change settings', 'Modifier les paramètres', 'Alterar configurações', '更改设置'],
  editOthersHint: [
    'Also their announcements, documents and comments',
    'Ainsi que leurs annonces, documents et commentaires',
    'Também os comunicados, documentos e comentários deles',
    '也包括其公告、文档和评论',
  ],
  /* The same right deletes others' rows in Docs. */
  deleteTasksHint: [
    'Also others’ documents, files and links',
    'Ainsi que les documents, fichiers et liens des autres',
    'Também documentos, arquivos e links dos outros',
    '也包括他人的文档、文件和链接',
  ],
})
