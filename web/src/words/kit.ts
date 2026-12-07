import { say } from '../data/words.js'

/** The shared pieces — `ui/kit.tsx`: the pickers, the calendar, the marks. */
export const KIT = say({
  /* A list's mark, said as the stage it is — a task's, so feminine. */
  backlog: ['Backlog', 'Backlog', 'Backlog'],
  notStarted: ['Not started', 'Non commencée', 'Não iniciada'],
  started: ['Started', 'Commencée', 'Iniciada'],
  inProgress: ['In progress', 'En cours', 'Em andamento'],
  almostDone: ['Almost done', 'Presque terminée', 'Quase concluída'],
  finished: ['Finished', 'Terminée', 'Concluída'],
  stopped: ['Stopped', 'Arrêtée', 'Interrompida'],

  /* What a project's mark is about. */
  website: ['Website', 'Site web', 'Site'],
  launch: ['Launch', 'Lancement', 'Lançamento'],
  client: ['Client', 'Client', 'Cliente'],
  code: ['Code', 'Code', 'Código'],
  design: ['Design', 'Design', 'Design'],
  photo: ['Photo', 'Photo', 'Foto'],
  writing: ['Writing', 'Rédaction', 'Redação'],
  growth: ['Growth', 'Croissance', 'Crescimento'],
  goal: ['Goal', 'Objectif', 'Meta'],
  sprint: ['Sprint', 'Sprint', 'Sprint'],
  favourite: ['Favourite', 'Favori', 'Favorito'],
  care: ['Care', 'Soin', 'Cuidado'],
  home: ['Home', 'Maison', 'Casa'],
  shop: ['Shop', 'Boutique', 'Loja'],
  nature: ['Nature', 'Nature', 'Natureza'],
  music: ['Music', 'Musique', 'Música'],

  /* The ten colours, by the name a label stores. */
  red: ['red', 'rouge', 'vermelho'],
  orange: ['orange', 'orange', 'laranja'],
  yellow: ['yellow', 'jaune', 'amarelo'],
  green: ['green', 'vert', 'verde'],
  teal: ['teal', 'turquoise', 'turquesa'],
  blue: ['blue', 'bleu', 'azul'],
  indigo: ['indigo', 'indigo', 'índigo'],
  purple: ['purple', 'violet', 'roxo'],
  pink: ['pink', 'rose', 'rosa'],
  grey: ['grey', 'gris', 'cinza'],

  active: ['Active', 'Actif', 'Ativo'],
  doNotDisturb: ['Do not disturb', 'Ne pas déranger', 'Não perturbe'],
  away: ['Away', 'Absent', 'Ausente'],

  clear: ['Clear', 'Effacer', 'Limpar'],
  sortBy: ['Sort by', 'Trier par', 'Ordenar por'],
  makeNamed: [(name: string) => `Create “${name}”`, (name: string) => `Créer « ${name} »`, (name: string) => `Criar “${name}”`],
  labelsOn: [(what: string) => `Labels on ${what}`, (what: string) => `Étiquettes de ${what}`, (what: string) => `Etiquetas de ${what}`],
  assigneeOf: [
    (what: string) => `Assignee of ${what}`,
    (what: string) => `Responsable de ${what}`,
    (what: string) => `Responsável por ${what}`,
  ],
  agentWorking: [
    (who: string) => `${who} is working on it`,
    (who: string) => `${who} y travaille`,
    (who: string) => `${who} está trabalhando nisso`,
  ],
  /* What an agent says it is doing now. */
  workingFor: [(time: string) => `Working · ${time}`, (time: string) => `Au travail · ${time}`, (time: string) => `Trabalhando · ${time}`],
  minutes: [(n: number) => `${n} min`, (n: number) => `${n} min`, (n: number) => `${n} min`],
  hours: [
    (h: number, m: number) => (m ? `${h} h ${m} min` : `${h} h`),
    (h: number, m: number) => (m ? `${h} h ${m} min` : `${h} h`),
    (h: number, m: number) => (m ? `${h} h ${m} min` : `${h} h`),
  ],
  noOne: ['No one', 'Personne', 'Ninguém'],
  agent: ['Agent', 'Agent', 'Agente'],
  agentAwaySince: [
    (when: string) => `Agent · away since ${when}`,
    (when: string) => `Agent · absent depuis ${when}`,
    (when: string) => `Agente · ausente desde ${when}`,
  ],
  agentNotYet: ['Agent · not connected yet', 'Agent · pas encore connecté', 'Agente · ainda não conectado'],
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
    (name: string, others = 0) =>
      others > 0
        ? `Só aceita trabalho de ${name} e de mais ${others} ${others === 1 ? 'pessoa' : 'pessoas'}`
        : `Só aceita trabalho de ${name}`,
  ],
  notTold: ['Won’t be told', 'Ne sera pas prévenu', 'Não será avisado'],
  /* Under an agent in the assignee menu while another agent has the task:
     both work at once, each on its own. */
  alsoOnIt: [
    (names: string[]) => (names.length === 1 ? `${names[0]} is on it too` : `${names.length} other agents are on it`),
    (names: string[]) => (names.length === 1 ? `${names[0]} y est aussi` : `${names.length} autres agents y travaillent`),
    (names: string[]) => (names.length === 1 ? `${names[0]} também está nela` : `Outros ${names.length} agentes estão nela`),
  ],
  alsoOnItWhy: [
    'They work at the same time, each on its own, and don’t see each other’s work.',
    'Ils travaillent en même temps, chacun de son côté, sans voir le travail de l’autre.',
    'Eles trabalham ao mesmo tempo, cada um por conta própria, e não veem o trabalho um do outro.',
  ],
  projectIs: [(name: string) => `Project: ${name}`, (name: string) => `Projet : ${name}`, (name: string) => `Projeto: ${name}`],
  chooseAProject: ['Choose a project', 'Choisir un projet', 'Escolher um projeto'],
  findAProject: ['Find a project', 'Trouver un projet', 'Encontrar um projeto'],
  noMatchingProjects: ['No matching projects.', 'Aucun projet correspondant.', 'Nenhum projeto correspondente.'],

  urgent: ['Urgent', 'Urgente', 'Urgente'],
  high: ['High', 'Haute', 'Alta'],
  medium: ['Medium', 'Moyenne', 'Média'],
  low: ['Low', 'Basse', 'Baixa'],
  noPriority: ['No priority', 'Sans priorité', 'Sem prioridade'],
  priorityOf: [(what: string) => `Priority of ${what}`, (what: string) => `Priorité de ${what}`, (what: string) => `Prioridade de ${what}`],

  previousMonth: ['Previous month', 'Mois précédent', 'Mês anterior'],
  nextMonth: ['Next month', 'Mois suivant', 'Próximo mês'],
  today: ['Today', 'Aujourd’hui', 'Hoje'],
  dueDateOf: [
    (what: string) => `Due date of ${what}`,
    (what: string) => `Date d’échéance de ${what}`,
    (what: string) => `Prazo de ${what}`,
  ],

  sprintOf: [(what: string) => `Sprint of ${what}`, (what: string) => `Sprint de ${what}`, (what: string) => `Sprint de ${what}`],
  noMatchingSprints: ['No matching sprints.', 'Aucun sprint correspondant.', 'Nenhum sprint correspondente.'],
  /* A sprint's dates from `2026-10-29`: month first in English, the day
     first in French. */
  sprintDates: [
    (from: string, to: string) => `${from.slice(5).replace('-', '.')}–${to.slice(5).replace('-', '.')}`,
    (from: string, to: string) => `${from.slice(8)}.${from.slice(5, 7)}–${to.slice(8)}.${to.slice(5, 7)}`,
    (from: string, to: string) => `${from.slice(8)}/${from.slice(5, 7)}–${to.slice(8)}/${to.slice(5, 7)}`,
  ],

  uploading: [(name: string) => `Uploading ${name}`, (name: string) => `Importation de ${name}`, (name: string) => `Enviando ${name}`],
  removeNamed: [(name: string) => `Remove ${name}`, (name: string) => `Retirer ${name}`, (name: string) => `Remover ${name}`],

  couldNotSendCode: [
    'Couldn’t send the code. Try again.',
    'Impossible d’envoyer le code. Réessayez.',
    'Não foi possível enviar o código. Tente novamente.',
  ],
  sixDigitCode: ['6-digit code', 'Code à 6 chiffres', 'Código de 6 dígitos'],
  sendAgain: ['Send again', 'Renvoyer', 'Reenviar'],
  emailMeACode: ['Email me a code', 'M’envoyer un code par e-mail', 'Enviar um código por e-mail'],
  sentTo: [
    (to: string) => `Sent to ${to}. It works for ten minutes.`,
    (to: string) => `Envoyé à ${to}. Il est valable dix minutes.`,
    (to: string) => `Enviado para ${to}. Ele vale por dez minutos.`,
  ],
  wellEmailYou: [
    'We’ll email you a code to confirm it’s you.',
    'Nous vous enverrons un code par e-mail pour confirmer votre identité.',
    'Vamos enviar um código por e-mail para confirmar que é você.',
  ],
})
