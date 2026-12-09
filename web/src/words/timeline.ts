import { say } from '../data/words.js'

/** A project's tasks on a scale of days — `ui/tasks/timelineView.tsx`, */
export const TIMELINE = say({
  /* The third drawing, beside List and Board. */
  timeline: ['Timeline', 'Chronologie', 'Linha do tempo'],

  /* In the View panel: the scale, and the way back to today. */
  scale: ['Scale', 'Échelle', 'Escala'],
  weeks: ['Weeks', 'Semaines', 'Semanas'],
  months: ['Months', 'Mois', 'Meses'],
  today: ['Today', 'Aujourd’hui', 'Hoje'],

  /* The names column's edge. */
  namesWidth: ['Width of the task names', 'Largeur des noms de tâches', 'Largura dos nomes das tarefas'],

  /* A band, which is a list. */
  fold: [(list: string) => `Collapse ${list}`, (list: string) => `Réduire ${list}`, (list: string) => `Recolher ${list}`],
  unfold: [(list: string) => `Expand ${list}`, (list: string) => `Développer ${list}`, (list: string) => `Expandir ${list}`],

  /* What a bar is, for whoever cannot see it. */
  span: [
    (title: string, from: string, to: string) => `${title}, ${from} to ${to}`,
    (title: string, from: string, to: string) => `${title}, du ${from} au ${to}`,
    (title: string, from: string, to: string) => `${title}, de ${from} a ${to}`,
  ],
  /* A bar's right-click: its dates taken off. */
  clearDates: ['Remove dates', 'Supprimer les dates', 'Remover datas'],
  /* A bar off the window's edge, pressed to bring it into view. */
  showDates: [
    (day: string) => `Show dates · ${day}`,
    (day: string) => `Afficher les dates · ${day}`,
    (day: string) => `Mostrar datas · ${day}`,
  ],
  dueOnly: [
    (title: string, day: string) => `${title}, due ${day}`,
    (title: string, day: string) => `${title}, échéance le ${day}`,
    (title: string, day: string) => `${title}, prazo em ${day}`,
  ],
  startOnly: [
    (title: string, day: string) => `${title}, starts ${day}`,
    (title: string, day: string) => `${title}, début le ${day}`,
    (title: string, day: string) => `${title}, início em ${day}`,
  ],
})
