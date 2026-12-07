import { say, todoPt } from '../data/words.js'

/** Slack, in the workspace's settings and a project's — `ui/Slack.tsx`. */
export const SLACK_POSTS = say({
  head: ['Slack', 'Slack', todoPt('Slack')],
  notSetUp: [
    'Slack isn’t set up on this server.',
    'Slack n’est pas configuré sur ce serveur.',
    todoPt('Slack isn’t set up on this server.'),
  ],
  connect: ['Connect Slack', 'Connecter Slack', todoPt('Connect Slack')],
  connectAgain: ['Connect again', 'Reconnecter', todoPt('Connect again')],
  connecting: ['Connecting…', 'Connexion…', todoPt('Connecting…')],
  disconnect: ['Disconnect', 'Déconnecter', todoPt('Disconnect')],
  connectedTo: [
    (team: string) => `Connected to ${team}`,
    (team: string) => `Connecté à ${team}`,
    todoPt((team: string) => `Connected to ${team}`),
  ],
  connectHint: [
    'Each project can post its news to a Slack channel.',
    'Chaque projet peut publier ses nouvelles dans un canal Slack.',
    todoPt('Each project can post its news to a Slack channel.'),
  ],
  disconnectHint: [
    'Projects stop posting to Slack, and Tuff is removed from it.',
    'Les projets ne publient plus dans Slack, et Tuff en est retiré.',
    todoPt('Projects stop posting to Slack, and Tuff is removed from it.'),
  ],
  broken: [
    'Slack stopped accepting Tuff. Connect it again to carry on.',
    'Slack n’accepte plus Tuff. Reconnectez-le pour continuer.',
    todoPt('Slack stopped accepting Tuff. Connect it again to carry on.'),
  ],
  previewsNeedAgain: [
    'Connect again so links to Tuff pasted in a project’s channel show a preview.',
    'Reconnectez Slack pour que les liens Tuff collés dans le canal d’un projet affichent un aperçu.',
    todoPt('Connect again so links to Tuff pasted in a project’s channel show a preview.'),
  ],
  ownerConnects: [
    'The workspace owner connects Slack in Settings.',
    'Le propriétaire de l’espace de travail connecte Slack dans les paramètres.',
    todoPt('The workspace owner connects Slack in Settings.'),
  ],

  channel: ['Slack channel', 'Canal Slack', todoPt('Slack channel')],
  noChannel: ['No channel', 'Aucun canal', todoPt('No channel')],
  privateMark: ['private', 'privé', todoPt('private')],
  pickHint: [
    'Private channels show here once you add Tuff to them: /invite @Tuff.',
    'Les canaux privés s’affichent ici une fois Tuff ajouté : /invite @Tuff.',
    todoPt('Private channels show here once you add Tuff to them: /invite @Tuff.'),
  ],
  willPost: [
    (channel: string) =>
      `New tasks, finished tasks, comments and announcements in this project will be posted in ${channel}. Links to this project pasted there show a preview. Anyone in that channel can read them, even if they aren’t in Tuff.`,
    (channel: string) =>
      `Les nouvelles tâches, les tâches terminées, les commentaires et les annonces de ce projet seront publiés dans ${channel}. Les liens vers ce projet collés dans ce canal afficheront un aperçu. Tous les membres de ce canal pourront les lire, même s’ils ne sont pas dans Tuff.`,
    todoPt(
      (channel: string) =>
        `New tasks, finished tasks, comments and announcements in this project will be posted in ${channel}. Links to this project pasted there show a preview. Anyone in that channel can read them, even if they aren’t in Tuff.`,
    ),
  ],
  postHere: [
    (channel: string) => `Post to ${channel}`,
    (channel: string) => `Publier dans ${channel}`,
    todoPt((channel: string) => `Post to ${channel}`),
  ],
  posting: [
    (channel: string, who: string) => `Posting to ${channel}, set by ${who}.`,
    (channel: string, who: string) => `Publication dans ${channel}, choisi par ${who}.`,
    todoPt((channel: string, who: string) => `Posting to ${channel}, set by ${who}.`),
  ],
  stopped: [
    (channel: string) => `Stopped: Tuff can’t post in ${channel} any more. Choose a channel again.`,
    (channel: string) => `Arrêté : Tuff ne peut plus publier dans ${channel}. Choisissez à nouveau un canal.`,
    todoPt((channel: string) => `Stopped: Tuff can’t post in ${channel} any more. Choose a channel again.`),
  ],
  stop: ['Stop posting', 'Arrêter la publication', todoPt('Stop posting')],
  aPrivateChannel: ['a private channel', 'un canal privé', todoPt('a private channel')],
})
