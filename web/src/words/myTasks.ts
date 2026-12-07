import { say, todoPt } from '../data/words.js'

/** My tasks — `ui/MyTasks.tsx`. */
export const MY_TASKS = say({
  assigned: ['Assigned', 'Attribuées', todoPt('Assigned')],
  created: ['Created', 'Créées', todoPt('Created')],
  subscribed: ['Subscribed', 'Suivies', todoPt('Subscribed')],
  noneAssigned: ['No tasks assigned to you', 'Aucune tâche ne vous est attribuée', todoPt('No tasks assigned to you')],
  noneAssignedBody: [
    'Tasks assigned to you in any project appear here.',
    'Les tâches qui vous sont attribuées, dans tous les projets, apparaissent ici.',
    todoPt('Tasks assigned to you in any project appear here.'),
  ],
  noneCreated: ['No tasks created by you', 'Vous n’avez créé aucune tâche', todoPt('No tasks created by you')],
  noneCreatedBody: [
    'Tasks you create in any project appear here.',
    'Les tâches que vous créez, dans tous les projets, apparaissent ici.',
    todoPt('Tasks you create in any project appear here.'),
  ],
  noneSubscribed: ['No subscribed tasks', 'Aucune tâche suivie', todoPt('No subscribed tasks')],
  noneSubscribedBody: [
    'You’re subscribed to tasks you create or comment on, and they appear here.',
    'Vous suivez les tâches que vous créez ou commentez, et elles apparaissent ici.',
    todoPt('You’re subscribed to tasks you create or comment on, and they appear here.'),
  ],
  noActivity: ['No activity yet', 'Aucune activité pour l’instant', todoPt('No activity yet')],
  noActivityBody: [
    'Tasks you create, change, finish or comment on appear here, newest first.',
    'Les tâches que vous créez, modifiez, terminez ou commentez apparaissent ici, des plus récentes aux plus anciennes.',
    todoPt('Tasks you create, change, finish or comment on appear here, newest first.'),
  ],
})
