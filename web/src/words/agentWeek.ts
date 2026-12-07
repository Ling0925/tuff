import { one, say } from '../data/words.js'

/** What an agent did this week — `ui/AgentWeek.tsx`. Tasks are feminine. */
export const AGENT_WEEK = say({
  thisWeek: ['This week', 'Cette semaine', 'Esta semana'],
  thisMonth: ['This month', 'Ce mois-ci', 'Este mês'],
  week: ['Week', 'Semaine', 'Semana'],
  month: ['Month', 'Mois', 'Mês'],
  /* Given to it in the period — "Assign" is "Attribuer" in the glossary. */
  took: ['Took', 'Attribuées', 'Assumidas'],
  finished: ['Finished', 'Terminées', 'Concluídas'],
  open: ['Open now', 'Ouvertes', 'Abertas agora'],
  questions: ['Questions', 'Questions', 'Perguntas'],
  nAnswered: [
    (n: number) => `${n} answered`,
    (n: number) => `${n} avec réponse`,
    (n: number) => `${n} ${one(n) ? 'respondida' : 'respondidas'}`,
  ],
  tokens: ['Tokens', 'Jetons', 'Tokens'],
  noPrice: ['No price', 'Sans prix', 'Sem preço'],
  latest: ['Latest', 'Dernières actions', 'Mais recentes'],
  nothingThisWeek: ['Nothing this week.', 'Rien cette semaine.', 'Nada esta semana.'],
  nothingThisMonth: ['Nothing this month.', 'Rien ce mois-ci.', 'Nada este mês.'],
  noTasks: ['No tasks.', 'Aucune tâche.', 'Nenhuma tarefa.'],
  showMore: ['Show more', 'Afficher plus', 'Mostrar mais'],
  /* On a question's row: how many it asked there. */
  nQuestions: [
    (n: number) => `${n} question${n === 1 ? '' : 's'}`,
    (n: number) => `${n} ${one(n) ? 'question' : 'questions'}`,
    (n: number) => `${n} ${one(n) ? 'pergunta' : 'perguntas'}`,
  ],
  /* What a tile opens, for a screen reader: "Took: 4". */
  tile: [
    (label: string, n: string) => `${label}: ${n}`,
    (label: string, n: string) => `${label} : ${n}`,
    (label: string, n: string) => `${label}: ${n}`,
  ],
})
