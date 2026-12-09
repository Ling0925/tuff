import { LOCALE, one, say } from '../data/words.js'

/** A run's window over its task — `ui/taskDetail/runWindow.tsx`. */
export const RUN_WINDOW = say({
  /* The block's head, which opens it. */
  open: [
    (name: string) => `Open ${name}’s run`,
    (name: string) => `Ouvrir l’exécution de ${name}`,
    (name: string) => `Abrir a execução de ${name}`,
  ],
  title: [(name: string) => `${name}’s run`, (name: string) => `Exécution de ${name}`, (name: string) => `Execução de ${name}`],
  close: ['Close', 'Fermer', 'Fechar'],
  /* Why it started, beyond what the block already says. */
  passedBy: [
    (name: string) => `Moved into its list by ${name}`,
    (name: string) => `Déplacée dans sa liste par ${name}`,
    (name: string) => `Movida para a lista por ${name}`,
  ],
  unblockedBy: [
    (name: string) => `Unblocked by ${name}`,
    (name: string) => `Débloquée par ${name}`,
    (name: string) => `Desbloqueada por ${name}`,
  ],
  messageFrom: [(name: string) => `Message from ${name}`, (name: string) => `Message de ${name}`, (name: string) => `Mensagem de ${name}`],
  /* When, and how long. */
  startedAt: [(when: string) => `Started ${when}`, (when: string) => `Commencée ${when}`, (when: string) => `Iniciada ${when}`],
  took: [(time: string) => `Took ${time}`, (time: string) => `Durée ${time}`, (time: string) => `Duração: ${time}`],
  going: [(time: string) => `Working for ${time}`, (time: string) => `En cours depuis ${time}`, (time: string) => `Em execução há ${time}`],
  on: [(machine: string) => `on ${machine}`, (machine: string) => `sur ${machine}`, (machine: string) => `em ${machine}`],
  /* What it produced. */
  files: [
    (n: number) => (one(n) ? `${n} file changed` : `${n} files changed`),
    (n: number) => (one(n) ? `${n} fichier modifié` : `${n} fichiers modifiés`),
    (n: number) => (one(n) ? `${n} arquivo alterado` : `${n} arquivos alterados`),
  ],
  commands: [
    (n: number) => (one(n) ? `${n} command` : `${n} commands`),
    (n: number) => (one(n) ? `${n} commande` : `${n} commandes`),
    (n: number) => (one(n) ? `${n} comando` : `${n} comandos`),
  ],
  showFiles: ['Show the files it changed', 'Afficher les fichiers modifiés', 'Mostrar os arquivos alterados'],
  showCommands: ['Show the commands it ran', 'Afficher les commandes lancées', 'Mostrar os comandos executados'],
  /* The strip's lanes. */
  model: ['Model', 'Modèle', 'Modelo'],
  tools: ['Tools', 'Outils', 'Ferramentas'],
  /* The filter. */
  show: ['Show', 'Afficher', 'Mostrar'],
  all: ['All', 'Tout', 'Tudo'],
  messages: ['Messages', 'Messages', 'Mensagens'],
  toolsFilter: ['Tools', 'Outils', 'Ferramentas'],
  filesFilter: ['Files', 'Fichiers', 'Arquivos'],
  commandsFilter: ['Commands', 'Commandes', 'Comandos'],
  errors: ['Errors', 'Erreurs', 'Erros'],
  find: ['Find in this run', 'Rechercher dans cette exécution', 'Pesquisar nesta execução'],
  someOf: [
    (n: number, of: number) => `${n} of ${of} steps`,
    (n: number, of: number) => `${n} étapes sur ${of}`,
    (n: number, of: number) => `${n} de ${of} etapas`,
  ],
  noMatch: ['No steps match.', 'Aucune étape ne correspond.', 'Nenhuma etapa corresponde.'],
  /* A long detail, folded. */
  showAll: [(n: number) => `Show all ${n} lines`, (n: number) => `Afficher les ${n} lignes`, (n: number) => `Mostrar todas as ${n} linhas`],
  showLess: ['Show less', 'Afficher moins', 'Mostrar menos'],
})

const tenths = new Intl.NumberFormat(LOCALE, { minimumFractionDigits: 1, maximumFractionDigits: 1 })

/** How long a step took, short: `<0.1 s`, `2.6 s`, `14 s`, `3 min 05 s`. */
export function stepTook(ms: number): string {
  if (ms < 100) return `<${tenths.format(0.1)} s`
  if (ms < 10_000) return `${tenths.format(Math.floor(ms / 100) / 10)} s`
  return spanSaid(ms)
}

/** How long something took, to the second: `41 s`, `4 min 06 s`, `1 h 12 min`. */
export function spanSaid(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000))
  if (s < 60) return `${s} s`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m} min ${String(s % 60).padStart(2, '0')} s`
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`
}
