import type { Repeat, RepeatAt } from '@tracker/shared-schema'
import { now, say } from '../data/words.js'
import { repeatSaid } from './repeat.js'

/**
 * A task that runs its agent at a time.
 * As the scheduled messages say it (*Programmer*, *Programmée*), and the
 * rule in the repeat's own words with the time after it: *Every weekday
 * at 09:00*, *Tous les jours ouvrés à 09:00*.
 */
export const SCHEDULE = say({
  /* The fact's label, under the due date. */
  fact: ['Schedule', 'Programmation'],
  none: ['Not scheduled', 'Non programmée'],
  scheduleOf: [(what: string) => `Schedule for ${what}`, (what: string) => `Programmation de ${what}`],
  /* The menu: what the task suggests, then the time laid out to change. */
  at: ['At', 'À'],
  time: ['Time', 'Heure'],
  hourly: ['Every hour after it', 'Toutes les heures ensuite'],
  takeOff: ['Don’t run at a time', 'Ne pas exécuter à heure fixe'],
  /* The block above the runs. */
  next: [(when: string) => `Next run: ${when}`, (when: string) => `Prochaine exécution : ${when}`],
  setBy: [(name: string) => `Set by ${name}`, (name: string) => `Programmée par ${name}`],
  paused: ['Paused. Set the time again to restart it.', 'En pause. Définissez à nouveau l’heure pour la relancer.'],
  runNow: ['Run now', 'Exécuter maintenant'],
  runNowOf: [(what: string) => `Run ${what} now`, (what: string) => `Exécuter ${what} maintenant`],
  ran: ['Started. Its agent will pick it up soon.', 'Lancée. Son agent va bientôt s’y mettre.'],
  tooSoon: ['It ran less than 15 minutes ago. Try again later.', 'Elle s’est exécutée il y a moins de 15 minutes. Réessayez plus tard.'],
  couldntRun: ['Couldn’t run it. Try again.', 'Impossible de l’exécuter. Réessayez.'],
  /* Run now on a task its agent is paused on. */
  agentPaused: [
    'Its agent is paused on this task. Press Continue to let it go on.',
    'Son agent est en pause sur cette tâche. Appuyez sur Reprendre pour qu’il continue.',
  ],
  /* Why a run began, in the task's runs. */
  scheduledBy: [(name: string) => `On schedule · set by ${name}`, (name: string) => `Programmée · par ${name}`],
  runNowBy: [(name: string) => `Run now by ${name}`, (name: string) => `Exécutée maintenant par ${name}`],
  missed: ['Skipped: its runner wasn’t connected', 'Ignorée : son runner n’était pas connecté'],
  skipped: ['Skipped', 'Ignorée'],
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
export function scheduleSaid(rule: Repeat, at: Pick<RepeatAt, 'time' | 'zone' | 'hours'>): string {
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
