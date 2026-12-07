import { one, say, todoPt } from '../data/words.js'

/** What an agent did this week — `ui/AgentWeek.tsx`. Tasks are feminine. */
export const AGENT_WEEK = say({
  thisWeek: ['This week', 'Cette semaine', todoPt('This week')],
  thisMonth: ['This month', 'Ce mois-ci', todoPt('This month')],
  week: ['Week', 'Semaine', todoPt('Week')],
  month: ['Month', 'Mois', todoPt('Month')],
  /* Given to it in the period — "Assign" is "Attribuer" in the glossary. */
  took: ['Took', 'Attribuées', todoPt('Took')],
  finished: ['Finished', 'Terminées', todoPt('Finished')],
  open: ['Open now', 'Ouvertes', todoPt('Open now')],
  questions: ['Questions', 'Questions', todoPt('Questions')],
  nAnswered: [(n: number) => `${n} answered`, (n: number) => `${n} avec réponse`, todoPt((n: number) => `${n} answered`)],
  tokens: ['Tokens', 'Jetons', todoPt('Tokens')],
  noPrice: ['No price', 'Sans prix', todoPt('No price')],
  latest: ['Latest', 'Dernières actions', todoPt('Latest')],
  nothingThisWeek: ['Nothing this week.', 'Rien cette semaine.', todoPt('Nothing this week.')],
  nothingThisMonth: ['Nothing this month.', 'Rien ce mois-ci.', todoPt('Nothing this month.')],
  noTasks: ['No tasks.', 'Aucune tâche.', todoPt('No tasks.')],
  showMore: ['Show more', 'Afficher plus', todoPt('Show more')],
  /* On a question's row: how many it asked there. */
  nQuestions: [
    (n: number) => `${n} question${n === 1 ? '' : 's'}`,
    (n: number) => `${n} ${one(n) ? 'question' : 'questions'}`,
    todoPt((n: number) => `${n} question${n === 1 ? '' : 's'}`),
  ],
  /* What a tile opens, for a screen reader: "Took: 4". */
  tile: [
    (label: string, n: string) => `${label}: ${n}`,
    (label: string, n: string) => `${label} : ${n}`,
    todoPt((label: string, n: string) => `${label}: ${n}`),
  ],
})
