import { one, say } from '../data/words.js'

/** What an agent did this week — `ui/AgentWeek.tsx`. Tasks are feminine. */
export const AGENT_WEEK = say({
  thisWeek: ['This week', 'Cette semaine', 'Esta semana', '本周'],
  thisMonth: ['This month', 'Ce mois-ci', 'Este mês', '本月'],
  week: ['Week', 'Semaine', 'Semana', '周'],
  month: ['Month', 'Mois', 'Mês', '月'],
  /* Given to it in the period — "Assign" is "Attribuer" in the glossary. */
  took: ['Took', 'Attribuées', 'Assumidas', '领取'],
  finished: ['Finished', 'Terminées', 'Concluídas', '已完成'],
  open: ['Open now', 'Ouvertes', 'Abertas agora', '当前未完成'],
  questions: ['Questions', 'Questions', 'Perguntas', '提问'],
  nAnswered: [
    (n: number) => `${n} answered`,
    (n: number) => `${n} avec réponse`,
    (n: number) => `${n} ${one(n) ? 'respondida' : 'respondidas'}`,
    (n: number) => `${n} 条已回答`,
  ],
  tokens: ['Tokens', 'Jetons', 'Tokens', '令牌'],
  noPrice: ['No price', 'Sans prix', 'Sem preço', '无价格'],
  latest: ['Latest', 'Dernières actions', 'Mais recentes', '最近动态'],
  nothingThisWeek: ['Nothing this week.', 'Rien cette semaine.', 'Nada esta semana.', '本周没有动态。'],
  nothingThisMonth: ['Nothing this month.', 'Rien ce mois-ci.', 'Nada este mês.', '本月没有动态。'],
  noTasks: ['No tasks.', 'Aucune tâche.', 'Nenhuma tarefa.', '没有任务。'],
  showMore: ['Show more', 'Afficher plus', 'Mostrar mais', '显示更多'],
  /* On a question's row: how many it asked there. */
  nQuestions: [
    (n: number) => `${n} question${n === 1 ? '' : 's'}`,
    (n: number) => `${n} ${one(n) ? 'question' : 'questions'}`,
    (n: number) => `${n} ${one(n) ? 'pergunta' : 'perguntas'}`,
    (n: number) => `${n} 个问题`,
  ],
  /* What a tile opens, for a screen reader: "Took: 4". */
  tile: [
    (label: string, n: string) => `${label}: ${n}`,
    (label: string, n: string) => `${label} : ${n}`,
    (label: string, n: string) => `${label}: ${n}`,
    (label: string, n: string) => `${label}：${n}`,
  ],
})
