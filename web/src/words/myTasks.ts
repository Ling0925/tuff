import { say } from '../data/words.js'

/** My tasks — `ui/MyTasks.tsx`. */
export const MY_TASKS = say({
  assigned: ['Assigned', 'Attribuées', 'Atribuídas'],
  created: ['Created', 'Créées', 'Criadas'],
  subscribed: ['Subscribed', 'Suivies', 'Seguindo'],
  noneAssigned: ['No tasks assigned to you', 'Aucune tâche ne vous est attribuée', 'Nenhuma tarefa atribuída a você'],
  noneAssignedBody: [
    'Tasks assigned to you in any project appear here.',
    'Les tâches qui vous sont attribuées, dans tous les projets, apparaissent ici.',
    'As tarefas atribuídas a você em qualquer projeto aparecem aqui.',
  ],
  noneCreated: ['No tasks created by you', 'Vous n’avez créé aucune tâche', 'Nenhuma tarefa criada por você'],
  noneCreatedBody: [
    'Tasks you create in any project appear here.',
    'Les tâches que vous créez, dans tous les projets, apparaissent ici.',
    'As tarefas que você cria em qualquer projeto aparecem aqui.',
  ],
  noneSubscribed: ['No subscribed tasks', 'Aucune tâche suivie', 'Nenhuma tarefa seguida'],
  noneSubscribedBody: [
    'You’re subscribed to tasks you create or comment on, and they appear here.',
    'Vous suivez les tâches que vous créez ou commentez, et elles apparaissent ici.',
    'Você segue as tarefas que cria ou comenta, e elas aparecem aqui.',
  ],
  noActivity: ['No activity yet', 'Aucune activité pour l’instant', 'Nenhuma atividade ainda'],
  noActivityBody: [
    'Tasks you create, change, finish or comment on appear here, newest first.',
    'Les tâches que vous créez, modifiez, terminez ou commentez apparaissent ici, des plus récentes aux plus anciennes.',
    'As tarefas que você cria, altera, conclui ou comenta aparecem aqui, das mais recentes para as mais antigas.',
  ],
})
