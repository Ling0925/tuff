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
  fact: ['Schedule', 'Programmation', 'Agendamento'],
  none: ['Not scheduled', 'Non programmée', 'Não agendada'],
  scheduleOf: [
    (what: string) => `Schedule for ${what}`,
    (what: string) => `Programmation de ${what}`,
    (what: string) => `Agendamento de ${what}`,
  ],
  /* The menu: what the task suggests, then the time laid out to change. */
  at: ['At', 'À', 'Às'],
  time: ['Time', 'Heure', 'Hora'],
  hourly: ['Every hour after it', 'Toutes les heures ensuite', 'A cada hora depois disso'],
  takeOff: ['Don’t run at a time', 'Ne pas exécuter à heure fixe', 'Não executar em horário fixo'],
  /* The block above the runs. */
  next: [
    (when: string) => `Next run: ${when}`,
    (when: string) => `Prochaine exécution : ${when}`,
    (when: string) => `Próxima execução: ${when}`,
  ],
  setBy: [(name: string) => `Set by ${name}`, (name: string) => `Programmée par ${name}`, (name: string) => `Agendada por ${name}`],
  paused: [
    'Paused. Set the time again to restart it.',
    'En pause. Définissez à nouveau l’heure pour la relancer.',
    'Pausada. Defina o horário de novo para reativar.',
  ],
  /* Under the next run, for an agent reached through MCP alone, which
     nothing starts. */
  checksIn: [
    (name: string) => `${name} does this the next time it checks its tasks.`,
    (name: string) => `${name} s’en chargera la prochaine fois qu’il consultera ses tâches.`,
    (name: string) => `${name} faz isso na próxima vez que verificar as tarefas.`,
  ],
  setUpRunner: ['Set up a runner', 'Configurer un runner', 'Configurar um runner'],
  /* At the foot of the due date's Repeat panel, on a task whose repeat has
     a time: these days are the Schedule row's. */
  inRepeat: [(said: string) => `Schedule: ${said}`, (said: string) => `Programmation : ${said}`, (said: string) => `Agendamento: ${said}`],
  runNow: ['Run now', 'Exécuter maintenant', 'Executar agora'],
  runNowOf: [
    (what: string) => `Run ${what} now`,
    (what: string) => `Exécuter ${what} maintenant`,
    (what: string) => `Executar ${what} agora`,
  ],
  ran: ['Started. Its agent will pick it up soon.', 'Lancée. Son agent va bientôt s’y mettre.', 'Iniciada. O agente vai assumir em breve.'],
  tooSoon: [
    'It ran less than 15 minutes ago. Try again later.',
    'Elle s’est exécutée il y a moins de 15 minutes. Réessayez plus tard.',
    'Ela foi executada há menos de 15 minutos. Tente novamente mais tarde.',
  ],
  couldntRun: ['Couldn’t run it. Try again.', 'Impossible de l’exécuter. Réessayez.', 'Não foi possível executar. Tente novamente.'],
  /* Run now on a task its agent is paused on. */
  agentPaused: [
    'Its agent is paused on this task. Press Continue to let it go on.',
    'Son agent est en pause sur cette tâche. Appuyez sur Reprendre pour qu’il continue.',
    'O agente está pausado nesta tarefa. Clique em Continuar para ele seguir.',
  ],
  /* Try run, beside Run now: the agent reads and says what it would do,
     and changes nothing. */
  tryRun: ['Try run', 'Essai', 'Teste'],
  tryRunOf: [
    (what: string) => `Try a run of ${what}: the agent changes nothing and says what it would do`,
    (what: string) => `Essayer ${what} : l’agent ne modifie rien et dit ce qu’il ferait`,
    (what: string) => `Testar ${what}: o agente não altera nada e diz o que faria`,
  ],
  tried: [
    'Trial started. Its agent will say what it would do, and change nothing.',
    'Essai lancé. Son agent dira ce qu’il ferait, sans rien modifier.',
    'Teste iniciado. O agente vai dizer o que faria, sem alterar nada.',
  ],
  cantTry: [
    'No agent here can do a trial now. One may already be working on this task.',
    'Aucun agent ne peut faire d’essai maintenant. Un agent travaille peut-être déjà sur cette tâche.',
    'Nenhum agente pode fazer um teste agora. Talvez um já esteja trabalhando nesta tarefa.',
  ],
  couldntTry: [
    'Couldn’t start the trial. Try again.',
    'Impossible de lancer l’essai. Réessayez.',
    'Não foi possível iniciar o teste. Tente novamente.',
  ],
  /* Why a run began, in the task's runs. */
  scheduledBy: [
    (name: string) => `On schedule · set by ${name}`,
    (name: string) => `Programmée · par ${name}`,
    (name: string) => `Agendada · por ${name}`,
  ],
  runNowBy: [
    (name: string) => `Run now by ${name}`,
    (name: string) => `Exécutée maintenant par ${name}`,
    (name: string) => `Executada agora por ${name}`,
  ],
  tryRunBy: [(name: string) => `Try run by ${name}`, (name: string) => `Essai par ${name}`, (name: string) => `Teste por ${name}`],
  /* A trial's last message, under its steps. */
  wouldDo: ['What it would do', 'Ce qu’il ferait', 'O que faria'],
  /* Under it: the answer is no more private than a comment. */
  wouldDoSeen: [
    'Everyone who can see this task can read this.',
    'Toute personne qui voit cette tâche peut lire ceci.',
    'Todos que podem ver esta tarefa podem ler isto.',
  ],
  /* How a trial ended, when it did not answer. */
  trialGaveWay: [
    'Stopped: a real run took its place',
    'Arrêté : une vraie exécution a pris sa place',
    'Interrompido: uma execução real tomou o lugar',
  ],
  trialUnsupported: ['Its CLI can’t do a trial run', 'Son CLI ne peut pas faire d’essai', 'O CLI dele não faz testes'],
  trialNoToken: [
    'The trial couldn’t get its read-only access',
    'L’essai n’a pas pu obtenir son accès en lecture seule',
    'O teste não conseguiu o acesso somente leitura',
  ],
  missed: ['Skipped: its runner wasn’t connected', 'Ignorée : son runner n’était pas connecté', 'Ignorada: o runner não estava conectado'],
  skipped: ['Skipped', 'Ignorée', 'Ignorada'],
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
  now === 'pt' ? saidInPortuguese(rule, at) : saidInEnglishOrFrench(rule, at)

/* The Portuguese: *Todos os dias úteis às 09:00*, *à 01:00* — the article is the hour's, one o'clock singular. */
function saidInPortuguese(rule: Repeat, at: Pick<RepeatAt, 'time' | 'zone' | 'hours'>): string {
  const time = zoned(at.time, at.zone)
  const days = repeatSaid(rule)
  const one = at.time.startsWith('01:')
  const daily = rule.every === 'day' && (rule.interval ?? 1) === 1
  if (at.hours) {
    if (daily && at.hours === 1 && at.time === '00:00') return 'A cada hora'
    const every = at.hours === 1 ? 'a cada hora' : `a cada ${at.hours} horas`
    return `${days}, ${every} a partir ${one ? 'da' : 'das'} ${time}`
  }
  return `${days} ${one ? 'à' : 'às'} ${time}`
}

/* The English and the French. */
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
