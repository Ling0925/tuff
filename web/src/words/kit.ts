import { say, todoPt } from '../data/words.js'

/** The shared pieces — `ui/kit.tsx`: the pickers, the calendar, the marks. */
export const KIT = say({
  /* A list's mark, said as the stage it is — a task's, so feminine. */
  backlog: ['Backlog', 'Backlog', todoPt('Backlog')],
  notStarted: ['Not started', 'Non commencée', todoPt('Not started')],
  started: ['Started', 'Commencée', todoPt('Started')],
  inProgress: ['In progress', 'En cours', todoPt('In progress')],
  almostDone: ['Almost done', 'Presque terminée', todoPt('Almost done')],
  finished: ['Finished', 'Terminée', todoPt('Finished')],
  stopped: ['Stopped', 'Arrêtée', todoPt('Stopped')],

  /* What a project's mark is about. */
  website: ['Website', 'Site web', todoPt('Website')],
  launch: ['Launch', 'Lancement', todoPt('Launch')],
  client: ['Client', 'Client', todoPt('Client')],
  code: ['Code', 'Code', todoPt('Code')],
  design: ['Design', 'Design', todoPt('Design')],
  photo: ['Photo', 'Photo', todoPt('Photo')],
  writing: ['Writing', 'Rédaction', todoPt('Writing')],
  growth: ['Growth', 'Croissance', todoPt('Growth')],
  goal: ['Goal', 'Objectif', todoPt('Goal')],
  sprint: ['Sprint', 'Sprint', todoPt('Sprint')],
  favourite: ['Favourite', 'Favori', todoPt('Favourite')],
  care: ['Care', 'Soin', todoPt('Care')],
  home: ['Home', 'Maison', todoPt('Home')],
  shop: ['Shop', 'Boutique', todoPt('Shop')],
  nature: ['Nature', 'Nature', todoPt('Nature')],
  music: ['Music', 'Musique', todoPt('Music')],

  /* The ten colours, by the name a label stores. */
  red: ['red', 'rouge', todoPt('red')],
  orange: ['orange', 'orange', todoPt('orange')],
  yellow: ['yellow', 'jaune', todoPt('yellow')],
  green: ['green', 'vert', todoPt('green')],
  teal: ['teal', 'turquoise', todoPt('teal')],
  blue: ['blue', 'bleu', todoPt('blue')],
  indigo: ['indigo', 'indigo', todoPt('indigo')],
  purple: ['purple', 'violet', todoPt('purple')],
  pink: ['pink', 'rose', todoPt('pink')],
  grey: ['grey', 'gris', todoPt('grey')],

  active: ['Active', 'Actif', todoPt('Active')],
  doNotDisturb: ['Do not disturb', 'Ne pas déranger', todoPt('Do not disturb')],
  away: ['Away', 'Absent', todoPt('Away')],

  clear: ['Clear', 'Effacer', todoPt('Clear')],
  sortBy: ['Sort by', 'Trier par', todoPt('Sort by')],
  makeNamed: [(name: string) => `Create “${name}”`, (name: string) => `Créer « ${name} »`, todoPt((name: string) => `Create “${name}”`)],
  labelsOn: [
    (what: string) => `Labels on ${what}`,
    (what: string) => `Étiquettes de ${what}`,
    todoPt((what: string) => `Labels on ${what}`),
  ],
  assigneeOf: [
    (what: string) => `Assignee of ${what}`,
    (what: string) => `Responsable de ${what}`,
    todoPt((what: string) => `Assignee of ${what}`),
  ],
  agentWorking: [
    (who: string) => `${who} is working on it`,
    (who: string) => `${who} y travaille`,
    todoPt((who: string) => `${who} is working on it`),
  ],
  /* What an agent says it is doing now. */
  workingFor: [
    (time: string) => `Working · ${time}`,
    (time: string) => `Au travail · ${time}`,
    todoPt((time: string) => `Working · ${time}`),
  ],
  minutes: [(n: number) => `${n} min`, (n: number) => `${n} min`, todoPt((n: number) => `${n} min`)],
  hours: [
    (h: number, m: number) => (m ? `${h} h ${m} min` : `${h} h`),
    (h: number, m: number) => (m ? `${h} h ${m} min` : `${h} h`),
    todoPt((h: number, m: number) => (m ? `${h} h ${m} min` : `${h} h`)),
  ],
  noOne: ['No one', 'Personne', todoPt('No one')],
  agent: ['Agent', 'Agent', todoPt('Agent')],
  agentAwaySince: [
    (when: string) => `Agent · away since ${when}`,
    (when: string) => `Agent · absent depuis ${when}`,
    todoPt((when: string) => `Agent · away since ${when}`),
  ],
  agentNotYet: ['Agent · not connected yet', 'Agent · pas encore connecté', todoPt('Agent · not connected yet')],
  /* An agent that takes work from its connector alone, or from chosen
     people besides — *Yuri and 2 others*, as the server's refusal says it —
     to anybody else. */
  takesOnlyFrom: [
    (name: string, others = 0) =>
      others > 0 ? `Takes work only from ${name} and ${others} ${others === 1 ? 'other' : 'others'}` : `Takes work only from ${name}`,
    (name: string, others = 0) =>
      others > 0
        ? `N’accepte du travail que de ${name} et ${others === 1 ? 'd’une autre personne' : `de ${others} autres personnes`}`
        : `N’accepte du travail que de ${name}`,
    todoPt((name: string, others = 0) =>
      others > 0 ? `Takes work only from ${name} and ${others} ${others === 1 ? 'other' : 'others'}` : `Takes work only from ${name}`,
    ),
  ],
  notTold: ['Won’t be told', 'Ne sera pas prévenu', todoPt('Won’t be told')],
  /* Under an agent in the assignee menu while another agent has the task:
     both work at once, each on its own. */
  alsoOnIt: [
    (names: string[]) => (names.length === 1 ? `${names[0]} is on it too` : `${names.length} other agents are on it`),
    (names: string[]) => (names.length === 1 ? `${names[0]} y est aussi` : `${names.length} autres agents y travaillent`),
    todoPt((names: string[]) => (names.length === 1 ? `${names[0]} is on it too` : `${names.length} other agents are on it`)),
  ],
  alsoOnItWhy: [
    'They work at the same time, each on its own, and don’t see each other’s work.',
    'Ils travaillent en même temps, chacun de son côté, sans voir le travail de l’autre.',
    todoPt('They work at the same time, each on its own, and don’t see each other’s work.'),
  ],
  projectIs: [(name: string) => `Project: ${name}`, (name: string) => `Projet : ${name}`, todoPt((name: string) => `Project: ${name}`)],
  chooseAProject: ['Choose a project', 'Choisir un projet', todoPt('Choose a project')],
  findAProject: ['Find a project', 'Trouver un projet', todoPt('Find a project')],
  noMatchingProjects: ['No matching projects.', 'Aucun projet correspondant.', todoPt('No matching projects.')],

  urgent: ['Urgent', 'Urgente', todoPt('Urgent')],
  high: ['High', 'Haute', todoPt('High')],
  medium: ['Medium', 'Moyenne', todoPt('Medium')],
  low: ['Low', 'Basse', todoPt('Low')],
  noPriority: ['No priority', 'Sans priorité', todoPt('No priority')],
  priorityOf: [
    (what: string) => `Priority of ${what}`,
    (what: string) => `Priorité de ${what}`,
    todoPt((what: string) => `Priority of ${what}`),
  ],

  previousMonth: ['Previous month', 'Mois précédent', todoPt('Previous month')],
  nextMonth: ['Next month', 'Mois suivant', todoPt('Next month')],
  today: ['Today', 'Aujourd’hui', todoPt('Today')],
  dueDateOf: [
    (what: string) => `Due date of ${what}`,
    (what: string) => `Date d’échéance de ${what}`,
    todoPt((what: string) => `Due date of ${what}`),
  ],

  sprintOf: [(what: string) => `Sprint of ${what}`, (what: string) => `Sprint de ${what}`, todoPt((what: string) => `Sprint of ${what}`)],
  noMatchingSprints: ['No matching sprints.', 'Aucun sprint correspondant.', todoPt('No matching sprints.')],
  /* A sprint's dates from `2026-10-29`: month first in English, the day
     first in French. */
  sprintDates: [
    (from: string, to: string) => `${from.slice(5).replace('-', '.')}–${to.slice(5).replace('-', '.')}`,
    (from: string, to: string) => `${from.slice(8)}.${from.slice(5, 7)}–${to.slice(8)}.${to.slice(5, 7)}`,
    todoPt((from: string, to: string) => `${from.slice(5).replace('-', '.')}–${to.slice(5).replace('-', '.')}`),
  ],

  uploading: [
    (name: string) => `Uploading ${name}`,
    (name: string) => `Importation de ${name}`,
    todoPt((name: string) => `Uploading ${name}`),
  ],
  removeNamed: [(name: string) => `Remove ${name}`, (name: string) => `Retirer ${name}`, todoPt((name: string) => `Remove ${name}`)],

  couldNotSendCode: [
    'Couldn’t send the code. Try again.',
    'Impossible d’envoyer le code. Réessayez.',
    todoPt('Couldn’t send the code. Try again.'),
  ],
  sixDigitCode: ['6-digit code', 'Code à 6 chiffres', todoPt('6-digit code')],
  sendAgain: ['Send again', 'Renvoyer', todoPt('Send again')],
  emailMeACode: ['Email me a code', 'M’envoyer un code par e-mail', todoPt('Email me a code')],
  sentTo: [
    (to: string) => `Sent to ${to}. It works for ten minutes.`,
    (to: string) => `Envoyé à ${to}. Il est valable dix minutes.`,
    todoPt((to: string) => `Sent to ${to}. It works for ten minutes.`),
  ],
  wellEmailYou: [
    'We’ll email you a code to confirm it’s you.',
    'Nous vous enverrons un code par e-mail pour confirmer votre identité.',
    todoPt('We’ll email you a code to confirm it’s you.'),
  ],
})
