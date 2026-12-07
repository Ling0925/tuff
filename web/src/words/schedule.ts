import type { Repeat, RepeatAt } from '@tracker/shared-schema'
import { now, say, todoPt } from '../data/words.js'
import { repeatSaid } from './repeat.js'

/**
 * A task that runs its agent at a time.
 * As the scheduled messages say it (*Programmer*, *Programmée*), and the
 * rule in the repeat's own words with the time after it: *Every weekday
 * at 09:00*, *Tous les jours ouvrés à 09:00*.
 */
export const SCHEDULE = say({
  /* The fact's label, under the due date. */
  fact: ['Schedule', 'Programmation', todoPt('Schedule')],
  none: ['Not scheduled', 'Non programmée', todoPt('Not scheduled')],
  scheduleOf: [
    (what: string) => `Schedule for ${what}`,
    (what: string) => `Programmation de ${what}`,
    todoPt((what: string) => `Schedule for ${what}`),
  ],
  /* The menu: what the task suggests, then the time laid out to change. */
  at: ['At', 'À', todoPt('At')],
  time: ['Time', 'Heure', todoPt('Time')],
  hourly: ['Every hour after it', 'Toutes les heures ensuite', todoPt('Every hour after it')],
  takeOff: ['Don’t run at a time', 'Ne pas exécuter à heure fixe', todoPt('Don’t run at a time')],
  /* The block above the runs. */
  next: [
    (when: string) => `Next run: ${when}`,
    (when: string) => `Prochaine exécution : ${when}`,
    todoPt((when: string) => `Next run: ${when}`),
  ],
  setBy: [(name: string) => `Set by ${name}`, (name: string) => `Programmée par ${name}`, todoPt((name: string) => `Set by ${name}`)],
  paused: [
    'Paused. Set the time again to restart it.',
    'En pause. Définissez à nouveau l’heure pour la relancer.',
    todoPt('Paused. Set the time again to restart it.'),
  ],
  runNow: ['Run now', 'Exécuter maintenant', todoPt('Run now')],
  runNowOf: [
    (what: string) => `Run ${what} now`,
    (what: string) => `Exécuter ${what} maintenant`,
    todoPt((what: string) => `Run ${what} now`),
  ],
  ran: [
    'Started. Its agent will pick it up soon.',
    'Lancée. Son agent va bientôt s’y mettre.',
    todoPt('Started. Its agent will pick it up soon.'),
  ],
  tooSoon: [
    'It ran less than 15 minutes ago. Try again later.',
    'Elle s’est exécutée il y a moins de 15 minutes. Réessayez plus tard.',
    todoPt('It ran less than 15 minutes ago. Try again later.'),
  ],
  couldntRun: ['Couldn’t run it. Try again.', 'Impossible de l’exécuter. Réessayez.', todoPt('Couldn’t run it. Try again.')],
  /* Run now on a task its agent is paused on. */
  agentPaused: [
    'Its agent is paused on this task. Press Continue to let it go on.',
    'Son agent est en pause sur cette tâche. Appuyez sur Reprendre pour qu’il continue.',
    todoPt('Its agent is paused on this task. Press Continue to let it go on.'),
  ],
  /* Why a run began, in the task's runs. */
  scheduledBy: [
    (name: string) => `On schedule · set by ${name}`,
    (name: string) => `Programmée · par ${name}`,
    todoPt((name: string) => `On schedule · set by ${name}`),
  ],
  runNowBy: [
    (name: string) => `Run now by ${name}`,
    (name: string) => `Exécutée maintenant par ${name}`,
    todoPt((name: string) => `Run now by ${name}`),
  ],
  missed: [
    'Skipped: its runner wasn’t connected',
    'Ignorée : son runner n’était pas connecté',
    todoPt('Skipped: its runner wasn’t connected'),
  ],
  skipped: ['Skipped', 'Ignorée', todoPt('Skipped')],
})

/** `09:00` — a time as the schedule keeps it, the same in both languages. */
const clock = (time: string) => time

/** The zone said after a time, when it is not the reader's own: `09:00 (Europe/Paris)`. */
function zoned(time: string, zone: string): string {
  let mine = 'UTC'
  try {
    mine = Intl.DateTimeFormat().resolvedOptions().timeZone
  } catch {}
  return zone === mine ? clock(time) : `${clock(time)} (${zone})`
}

/**
 * The rule and its time in words: *Every weekday at 09:00*, *Every hour*,
 * *Every day, every 2 hours from 08:00*. The rule is the repeat's own
 * words (`repeatSaid`).
 */
export const scheduleSaid = (rule: Repeat, at: Pick<RepeatAt, 'time' | 'zone' | 'hours'>): string =>
  now === 'pt' ? todoPt(saidInEnglishOrFrench(rule, at)) : saidInEnglishOrFrench(rule, at)

/* The English and the French; the Portuguese is written beside them, and replaces the `todoPt` above. */
function saidInEnglishOrFrench(rule: Repeat, at: Pick<RepeatAt, 'time' | 'zone' | 'hours'>): string {
  const fr = now === 'fr'
  const time = zoned(at.time, at.zone)
  const days = repeatSaid(rule)
  const daily = rule.every === 'day' && (rule.interval ?? 1) === 1
  if (at.hours) {
    if (daily && at.hours === 1 && at.time === '00:00') return fr ? 'Toutes les heures' : 'Every hour'
    const every =
      at.hours === 1 ? (fr ? 'toutes les heures' : 'every hour') : fr ? `toutes les ${at.hours} heures` : `every ${at.hours} hours`
    return fr ? `${days}, ${every} à partir de ${time}` : `${days}, ${every} from ${time}`
  }
  return fr ? `${days} à ${time}` : `${days} at ${time}`
}
