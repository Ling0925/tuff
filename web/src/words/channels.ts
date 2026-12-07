import { say, todoPt } from '../data/words.js'

/** Making a conversation, a channel's settings and how loud it is — `ui/Channels.tsx`. */
export const CHANNELS = say({
  pickAtLeastOne: ['Select at least one person', 'Sélectionnez au moins une personne', todoPt('Select at least one person')],
  pickedOf: [
    (n: number, of: number) => `${n} of ${of}`,
    (n: number, of: number) => `${n} sur ${of}`,
    todoPt((n: number, of: number) => `${n} of ${of}`),
  ],
  clear: ['Clear', 'Tout désélectionner', todoPt('Clear')],
  selectAll: ['Select all', 'Tout sélectionner', todoPt('Select all')],
  notYourself: ['You can’t remove yourself', 'Vous ne pouvez pas vous retirer', todoPt('You can’t remove yourself')],
  newConversation: ['New conversation', 'Nouvelle conversation', todoPt('New conversation')],
  channel: ['Channel', 'Canal', todoPt('Channel')],
  directMessage: ['Direct message', 'Message direct', todoPt('Direct message')],
  nameExample: ['e.g. general', 'p. ex. general', todoPt('e.g. general')],
  everyoneInWorkspace: ['Everyone in the workspace', 'Toutes les personnes de l’espace de travail', todoPt('Everyone in the workspace')],
  everyoneOnProject: ['Everyone on the project', 'Toutes les personnes du projet', todoPt('Everyone on the project')],
  whoToMessage: ['Who to message', 'À qui écrire', todoPt('Who to message')],
  settingsFor: [
    (room: string) => `Channel settings for ${room}`,
    (room: string) => `Paramètres du canal ${room}`,
    todoPt((room: string) => `Channel settings for ${room}`),
  ],
  channelName: ['Channel name', 'Nom du canal', todoPt('Channel name')],
  deleteChannel: ['Delete channel', 'Supprimer le canal', todoPt('Delete channel')],
  /* Asked first, then offered back. */
  deleteChannelAsk: [
    (room: string) => `Delete #${room} for everyone? Its messages go with it. You can undo this right after.`,
    (room: string) => `Supprimer #${room} pour tout le monde ? Ses messages seront supprimés avec lui. Vous pourrez annuler juste après.`,
    todoPt((room: string) => `Delete #${room} for everyone? Its messages go with it. You can undo this right after.`),
  ],
  keep: ['Cancel', 'Annuler', todoPt('Cancel')],
  channelDeleted: [
    (room: string) => `Deleted #${room}`,
    (room: string) => `Canal supprimé : #${room}`,
    todoPt((room: string) => `Deleted #${room}`),
  ],
  allNew: ['All new messages', 'Tous les nouveaux messages', todoPt('All new messages')],
  allNewSaid: [
    'Every new message adds to the unread count.',
    'Chaque nouveau message s’ajoute au nombre de non-lus.',
    todoPt('Every new message adds to the unread count.'),
  ],
  mentionsOnly: ['Mentions only', 'Mentions uniquement', todoPt('Mentions only')],
  mentionsOnlySaid: [
    'Notified only when someone mentions you. Other messages show a grey count.',
    'Notification uniquement quand quelqu’un vous mentionne. Les autres messages affichent un nombre en gris.',
    todoPt('Notified only when someone mentions you. Other messages show a grey count.'),
  ],
  /* Muted for a while. As
     Slack says it: *Mute*, *For 1 hour*, *Until tomorrow*; in French
     *Mettre en sourdine*, *Pendant 1 heure*, *Jusqu’à demain*. */
  mute: ['Mute', 'Mettre en sourdine', todoPt('Mute')],
  muteSaid: ['A grey count, no notifications.', 'Un nombre en gris, aucune notification.', todoPt('A grey count, no notifications.')],
  forAnHour: ['For 1 hour', 'Pendant 1 heure', todoPt('For 1 hour')],
  untilTomorrow: ['Until tomorrow', 'Jusqu’à demain', todoPt('Until tomorrow')],
  untilMonday: ['Until Monday', 'Jusqu’à lundi', todoPt('Until Monday')],
  untilBackOn: ['Until I turn it back on', 'Jusqu’à ce que je la réactive', todoPt('Until I turn it back on')],
  muted: ['Muted', 'En sourdine', todoPt('Muted')],
  /* "Muted until 9:00", "Muted until tomorrow at 9:00", "Muted until Mon at 9:00". */
  mutedUntil: [
    (when: string) => `Muted until ${when}`,
    (when: string) => `En sourdine jusqu’à ${when}`,
    todoPt((when: string) => `Muted until ${when}`),
  ],
  tomorrowAt: [
    (time: string) => `tomorrow at ${time}`,
    (time: string) => `demain, ${time}`,
    todoPt((time: string) => `tomorrow at ${time}`),
  ],
  dayAt: [
    (day: string, time: string) => `${day} at ${time}`,
    (day: string, time: string) => `${day}, ${time}`,
    todoPt((day: string, time: string) => `${day} at ${time}`),
  ],
  turnBackOn: ['Turn back on', 'Réactiver', todoPt('Turn back on')],
  notificationsFor: [
    (room: string) => `Notifications for ${room}`,
    (room: string) => `Notifications pour ${room}`,
    todoPt((room: string) => `Notifications for ${room}`),
  ],
  notifyMeAbout: ['Notify me about', 'Me notifier pour', todoPt('Notify me about')],
  /** A room's incoming webhooks. */
  hooks: ['Incoming webhooks', 'Webhooks entrants', todoPt('Incoming webhooks')],
  hooksSaid: [
    (room: string) => `Other tools can post to ${room} with the same JSON as a Slack incoming webhook.`,
    (room: string) => `D’autres outils peuvent publier dans ${room} avec le même JSON qu’un webhook entrant Slack.`,
    todoPt((room: string) => `Other tools can post to ${room} with the same JSON as a Slack incoming webhook.`),
  ],
  noHooks: ['No webhooks yet.', 'Aucun webhook pour l’instant.', todoPt('No webhooks yet.')],
  hookName: ['Name, e.g. Deploys', 'Nom, p. ex. Déploiements', todoPt('Name, e.g. Deploys')],
  addHook: ['Add webhook', 'Ajouter un webhook', todoPt('Add webhook')],
  copyNow: [
    'Copy this URL now. You won’t see it again.',
    'Copiez cette URL maintenant. Vous ne la reverrez plus.',
    todoPt('Copy this URL now. You won’t see it again.'),
  ],
  copy: ['Copy', 'Copier', todoPt('Copy')],
  copied: ['Copied', 'Copié', todoPt('Copied')],
  /** Who answers for it — whoever added it, or last gave it a new URL. */
  hookBy: [
    (who: string, turned: boolean, last: string | null) =>
      `${turned ? 'New URL by' : 'Added by'} ${who} · ${last ? `Last posted ${last}` : 'Never posted'}`,
    (who: string, turned: boolean, last: string | null) =>
      `${turned ? 'Nouvelle URL par' : 'Ajouté par'} ${who} · ${last ? `Dernière publication ${last}` : 'Jamais utilisé'}`,
    todoPt(
      (who: string, turned: boolean, last: string | null) =>
        `${turned ? 'New URL by' : 'Added by'} ${who} · ${last ? `Last posted ${last}` : 'Never posted'}`,
    ),
  ],
  /** Its maker's account changed hands. */
  hookStopped: [
    'Stopped. Get a new URL to start it again.',
    'Arrêté. Créez une nouvelle URL pour le relancer.',
    todoPt('Stopped. Get a new URL to start it again.'),
  ],
  newUrl: ['New URL', 'Nouvelle URL', todoPt('New URL')],
  newUrlSure: [
    'The old URL stops working. New URL?',
    'L’ancienne URL ne fonctionnera plus. Nouvelle URL ?',
    todoPt('The old URL stops working. New URL?'),
  ],
  remove: ['Remove', 'Supprimer', todoPt('Remove')],
  removeSure: ['Remove this webhook?', 'Supprimer ce webhook ?', todoPt('Remove this webhook?')],
  done: ['Done', 'Terminé', todoPt('Done')],
  /* A webhook that creates tasks. */
  hooksTasksSaid: [
    'Or create tasks from Sentry, Vercel, GitHub Actions or any JSON.',
    'Ou créer des tâches depuis Sentry, Vercel, GitHub Actions ou n’importe quel JSON.',
    todoPt('Or create tasks from Sentry, Vercel, GitHub Actions or any JSON.'),
  ],
  hookDoes: ['What it does', 'Action', todoPt('What it does')],
  hookPosts: ['Post in this room', 'Publier dans ce canal', todoPt('Post in this room')],
  hookTasks: ['Create tasks', 'Créer des tâches', todoPt('Create tasks')],
  hookSource: ['Sent by', 'Envoyé par', todoPt('Sent by')],
  sourceOther: ['Other (JSON)', 'Autre (JSON)', todoPt('Other (JSON)')],
  hookList: ['List', 'Liste', todoPt('List')],
  /** A list and the agent that takes its new tasks. */
  listTakenBy: [
    (list: string, agent: string) => `${list} · ${agent}`,
    (list: string, agent: string) => `${list} · ${agent}`,
    todoPt((list: string, agent: string) => `${list} · ${agent}`),
  ],
  createsIn: [
    (list: string) => `Creates tasks in ${list}`,
    (list: string) => `Crée des tâches dans ${list}`,
    todoPt((list: string) => `Creates tasks in ${list}`),
  ],
  listGone: ['Its list was removed', 'Sa liste a été supprimée', todoPt('Its list was removed')],
  listFinishes: [
    (list: string) => `${list} now completes tasks, so nothing is created`,
    (list: string) => `${list} termine désormais les tâches, rien n’est donc créé`,
    todoPt((list: string) => `${list} now completes tasks, so nothing is created`),
  ],
  waitingSentry: [
    'Waiting for Sentry’s client secret',
    'En attente du client secret de Sentry',
    todoPt('Waiting for Sentry’s client secret'),
  ],
  waitingVercel: ['Waiting for Vercel’s secret', 'En attente du secret de Vercel', todoPt('Waiting for Vercel’s secret')],
  secretSentry: ['Client secret from Sentry', 'Client secret de Sentry', todoPt('Client secret from Sentry')],
  secretVercel: ['Secret from Vercel', 'Secret de Vercel', todoPt('Secret from Vercel')],
  secretOther: [
    'Signing secret, 16 characters or more',
    'Secret de signature, 16 caractères ou plus',
    todoPt('Signing secret, 16 characters or more'),
  ],
  addSecret: ['Add secret', 'Ajouter le secret', todoPt('Add secret')],
  replaceSecret: ['Replace secret', 'Remplacer le secret', todoPt('Replace secret')],
  signOther: ['Add signing secret', 'Ajouter un secret de signature', todoPt('Add signing secret')],
  saveSecret: ['Save', 'Enregistrer', todoPt('Save')],
  secretRefused: [
    'Couldn’t save. Paste the whole secret and try again.',
    'Échec de l’enregistrement. Collez le secret en entier et réessayez.',
    todoPt('Couldn’t save. Paste the whole secret and try again.'),
  ],
  githubSecret: [
    'Secret for GitHub. Copy it now. You won’t see it again.',
    'Secret pour GitHub. Copiez-le maintenant. Vous ne le reverrez plus.',
    todoPt('Secret for GitHub. Copy it now. You won’t see it again.'),
  ],
  /** Where to paste the URL in the tool that sends to it. */
  stepsSentry: [
    'In Sentry, go to Settings → Developer Settings → Custom Integrations and create an internal integration. Paste the URL as the Webhook URL, turn on Alert Rule Action, check issue under Webhooks, and save. Then paste its client secret here.',
    'Dans Sentry, ouvrez Settings → Developer Settings → Custom Integrations et créez une intégration interne. Collez l’URL dans Webhook URL, activez Alert Rule Action, cochez issue sous Webhooks, puis enregistrez. Collez ensuite son client secret ici.',
    todoPt(
      'In Sentry, go to Settings → Developer Settings → Custom Integrations and create an internal integration. Paste the URL as the Webhook URL, turn on Alert Rule Action, check issue under Webhooks, and save. Then paste its client secret here.',
    ),
  ],
  stepsVercel: [
    'In Vercel, go to your team’s Settings → Webhooks and create a webhook. Choose the Deployment Error event and your projects, paste the URL as the endpoint, and create it. Then paste the secret Vercel shows here.',
    'Dans Vercel, ouvrez Settings → Webhooks de votre équipe et créez un webhook. Choisissez l’événement Deployment Error et vos projets, collez l’URL comme endpoint, puis créez-le. Collez ensuite ici le secret affiché par Vercel.',
    todoPt(
      'In Vercel, go to your team’s Settings → Webhooks and create a webhook. Choose the Deployment Error event and your projects, paste the URL as the endpoint, and create it. Then paste the secret Vercel shows here.',
    ),
  ],
  stepsGithub: [
    'In GitHub, go to the repository’s Settings → Webhooks → Add webhook. Paste the URL as the Payload URL, choose application/json, paste the secret above, select Workflow runs under individual events, and add it.',
    'Dans GitHub, ouvrez Settings → Webhooks → Add webhook du dépôt. Collez l’URL dans Payload URL, choisissez application/json, collez le secret ci-dessus, sélectionnez Workflow runs parmi les événements, puis ajoutez-le.',
    todoPt(
      'In GitHub, go to the repository’s Settings → Webhooks → Add webhook. Paste the URL as the Payload URL, choose application/json, paste the secret above, select Workflow runs under individual events, and add it.',
    ),
  ],
  stepsOther: [
    'Send a POST with JSON: title, and if you like text, url, log, fingerprint and id. Posts with the same fingerprint add to one task instead of creating new ones, and a post with an id already sent is ignored. To sign posts, add a signing secret and send X-Tuff-Signature: sha256= followed by the HMAC-SHA256 of the body in hex. Once a secret is added, unsigned posts are refused.',
    'Envoyez un POST avec du JSON : title et, si vous le souhaitez, text, url, log, fingerprint et id. Les envois avec le même fingerprint s’ajoutent à une seule tâche au lieu d’en créer de nouvelles, et un envoi avec un id déjà reçu est ignoré. Pour signer les envois, ajoutez un secret de signature et envoyez X-Tuff-Signature: sha256= suivi du HMAC-SHA256 du corps en hexadécimal. Une fois le secret ajouté, les envois non signés sont refusés.',
    todoPt(
      'Send a POST with JSON: title, and if you like text, url, log, fingerprint and id. Posts with the same fingerprint add to one task instead of creating new ones, and a post with an id already sent is ignored. To sign posts, add a signing secret and send X-Tuff-Signature: sha256= followed by the HMAC-SHA256 of the body in hex. Once a secret is added, unsigned posts are refused.',
    ),
  ],
})
