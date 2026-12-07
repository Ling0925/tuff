import { one, say, todoPt } from '../data/words.js'

/** A room, its thread and its people — `ui/Chat.tsx`. */
export const CHAT = say({
  today: ['Today', 'Aujourd’hui', todoPt('Today')],
  yesterday: ['Yesterday', 'Hier', todoPt('Yesterday')],
  back: ['Back', 'Retour', todoPt('Back')],
  /** A conversation beside the work. */
  openInChat: ['Open in Chat', 'Ouvrir dans Discussions', todoPt('Open in Chat')],
  close: ['Close', 'Fermer', todoPt('Close')],
  openBeside: ['Open beside', 'Ouvrir à côté', todoPt('Open beside')],
  messageWho: [
    (name: string) => `Message ${name}`,
    (name: string) => `Envoyer un message à ${name}`,
    todoPt((name: string) => `Message ${name}`),
  ],
  findInConversation: ['Find in this conversation', 'Rechercher dans cette conversation', todoPt('Find in this conversation')],
  findInChannel: ['Find in this channel', 'Rechercher dans ce canal', todoPt('Find in this channel')],
  /** What the row of faces says: the names, or how many. */
  peopleCount: [
    (n: number) => `${n} people`,
    (n: number) => (one(n) ? `${n} personne` : `${n} personnes`),
    todoPt((n: number) => `${n} people`),
  ],
  wholeProject: [' · everyone on the project', ' · toutes les personnes du projet', todoPt(' · everyone on the project')],
  /** After the first name, on a phone: how many more are in the room. */
  moreNames: [(n: number) => `+${n}`, (n: number) => `+${n}`, todoPt((n: number) => `+${n}`)],
  noMessagesYet: ['No messages yet', 'Aucun message pour l’instant', todoPt('No messages yet')],
  projectCanSee: [
    'Everyone on this project can see this chat.',
    'Toutes les personnes du projet peuvent voir cette discussion.',
    todoPt('Everyone on this project can see this chat.'),
  ],
  channelCanSee: [
    'Only people in this channel can see it.',
    'Seules les personnes de ce canal peuvent le voir.',
    todoPt('Only people in this channel can see it.'),
  ],
  conversationCanSee: [
    'Only people in this conversation can see it.',
    'Seules les personnes de cette conversation peuvent la voir.',
    todoPt('Only people in this conversation can see it.'),
  ],
  newMessages: [
    (n: number) => (n === 1 ? '1 new message' : `${n} new messages`),
    (n: number) => (one(n) ? `${n} nouveau message` : `${n} nouveaux messages`),
    todoPt((n: number) => (n === 1 ? '1 new message' : `${n} new messages`)),
  ],
  noMatch: [
    (q: string) => `No messages match “${q}”.`,
    (q: string) => `Aucun message ne correspond à « ${q} ».`,
    todoPt((q: string) => `No messages match “${q}”.`),
  ],
  hitCount: [
    (n: number, more: boolean) => `${n}${more ? '+' : ''} ${n === 1 ? 'message' : 'messages'}`,
    (n: number, more: boolean) => `${n}${more ? '+' : ''} ${one(n) && !more ? 'message' : 'messages'}`,
    todoPt((n: number, more: boolean) => `${n}${more ? '+' : ''} ${n === 1 ? 'message' : 'messages'}`),
  ],
  hitWhen: [
    (day: string, time: string, inThread: boolean) => `${day}, ${time}${inThread ? ' · in a thread' : ''}`,
    (day: string, time: string, inThread: boolean) => `${day}, ${time}${inThread ? ' · dans un fil de discussion' : ''}`,
    todoPt((day: string, time: string, inThread: boolean) => `${day}, ${time}${inThread ? ' · in a thread' : ''}`),
  ],
  showMore: ['Show more', 'Afficher plus', todoPt('Show more')],
  /** What was shared in a room. */
  shared: ['Media, files and links', 'Médias, fichiers et liens', todoPt('Media, files and links')],
  closeShared: ['Close media, files and links', 'Fermer les médias, fichiers et liens', todoPt('Close media, files and links')],
  sharedMedia: ['Media', 'Médias', todoPt('Media')],
  sharedFiles: ['Files', 'Fichiers', todoPt('Files')],
  sharedLinks: ['Links', 'Liens', todoPt('Links')],
  noMedia: ['No photos or videos yet', 'Aucune photo ni vidéo pour l’instant', todoPt('No photos or videos yet')],
  noFiles: ['No files yet', 'Aucun fichier pour l’instant', todoPt('No files yet')],
  noLinks: ['No links yet', 'Aucun lien pour l’instant', todoPt('No links yet')],
  /** Under the empty tab: where they come from. */
  sharedHint: [
    'What people send here shows up in this list.',
    'Ce que les personnes envoient ici apparaît dans cette liste.',
    todoPt('What people send here shows up in this list.'),
  ],
  /** On a row: who sent it and when. */
  sharedBy: [
    (name: string, when: string) => `${name} · ${when}`,
    (name: string, when: string) => `${name} · ${when}`,
    todoPt((name: string, when: string) => `${name} · ${when}`),
  ],
  showInChat: ['Show in chat', 'Afficher dans la discussion', todoPt('Show in chat')],
  openLink: ['Open link', 'Ouvrir le lien', todoPt('Open link')],
  placeholder: [
    (name: string) => `Message ${name}`.trim(),
    (name: string) => (name ? `Envoyer un message à ${name}` : 'Envoyer un message'),
    todoPt((name: string) => `Message ${name}`.trim()),
  ],
  /** A task made from a message with no words in it. */
  messageFrom: [
    (name: string) => `Message from ${name}`,
    (name: string) => `Message de ${name}`,
    todoPt((name: string) => `Message from ${name}`),
  ],
  everyoneOnProject: ['Everyone on the project', 'Toutes les personnes du projet', todoPt('Everyone on the project')],
  onlyYou: ['Only you', 'Vous uniquement', todoPt('Only you')],
  selected: [
    (n: number) => `${n} selected`,
    (n: number) => (one(n) ? `${n} sélectionnée` : `${n} sélectionnées`),
    todoPt((n: number) => `${n} selected`),
  ],
  clear: ['Clear', 'Tout désélectionner', todoPt('Clear')],
  selectAll: ['Select all', 'Tout sélectionner', todoPt('Select all')],
  wasDeleted: ['This message was deleted.', 'Ce message a été supprimé.', todoPt('This message was deleted.')],
  /** Who reacted: "You", "Sam and You" — "Vous", "Sam et vous" mid-list. */
  you: ['You', 'Vous', todoPt('You')],
  youAfter: ['You', 'vous', todoPt('You')],
  someone: ['Someone', 'Quelqu’un', todoPt('Someone')],
  andLast: [
    (first: string, last: string) => `${first} and ${last}`,
    (first: string, last: string) => `${first} et ${last}`,
    todoPt((first: string, last: string) => `${first} and ${last}`),
  ],
  andOthers: [
    (first: string, n: number) => `${first} and ${n} others`,
    (first: string, n: number) => `${first} et ${n} ${one(n) ? 'autre' : 'autres'}`,
    todoPt((first: string, n: number) => `${first} and ${n} others`),
  ],
  /** After the names in bold, under the pill. The French verb agrees with
      who: *vous avez*, *Sam a*, *Sam et Robin ont*. */
  reacted: [
    (_you: boolean, _many: boolean) => ' reacted',
    (you: boolean, many: boolean) => (you ? ' avez réagi' : many ? ' ont réagi' : ' a réagi'),
    todoPt((_you: boolean, _many: boolean) => ' reacted'),
  ],
  reactedWith: [
    (who: string, emoji: string, _you: boolean, _many: boolean) => `${who} reacted with ${emoji}`,
    (who: string, emoji: string, you: boolean, many: boolean) => `${who} ${you ? 'avez' : many ? 'ont' : 'a'} réagi avec ${emoji}`,
    todoPt((who: string, emoji: string, _you: boolean, _many: boolean) => `${who} reacted with ${emoji}`),
  ],
  addReaction: ['Add a reaction', 'Ajouter une réaction', todoPt('Add a reaction')],
  fromSlack: ['from Slack', 'depuis Slack', todoPt('from Slack')],
  edited: ['(edited)', '(modifié)', todoPt('(edited)')],
  uploading: ['Uploading the file…', 'Ajout du fichier…', todoPt('Uploading the file…')],
  madeIntoTask: ['Made into a task', 'Transformé en tâche', todoPt('Made into a task')],
  reactWith: [
    (emoji: string) => `React with ${emoji}`,
    (emoji: string) => `Réagir avec ${emoji}`,
    todoPt((emoji: string) => `React with ${emoji}`),
  ],
  replyInThread: ['Reply in thread', 'Répondre dans le fil de discussion', todoPt('Reply in thread')],
  moreActions: ['More actions', 'Plus d’actions', todoPt('More actions')],
  copyMessageLink: ['Copy link', 'Copier le lien', todoPt('Copy link')],
  /** A phone's sheet over a held message. */
  messageActions: ['Message actions', 'Actions du message', todoPt('Message actions')],
  copyText: ['Copy text', 'Copier le texte', todoPt('Copy text')],
  selectText: ['Select text', 'Sélectionner le texte', todoPt('Select text')],
  textCopied: ['Text copied', 'Texte copié', todoPt('Text copied')],
  couldNotCopyText: ['Couldn’t copy the text', 'Impossible de copier le texte', todoPt('Couldn’t copy the text')],
  noLongerHere: [
    (who: string) =>
      `${!who ? 'They are' : who.includes(',') ? `${who} are` : `${who} is`} no longer in this workspace. You can still read what was said here.`,
    (who: string) =>
      `${!who ? 'Ces personnes ne font' : who.includes(',') ? `${who} ne font` : `${who} ne fait`} plus partie de cet espace de travail. Vous pouvez toujours lire ce qui a été dit ici.`,
    todoPt(
      (who: string) =>
        `${!who ? 'They are' : who.includes(',') ? `${who} are` : `${who} is`} no longer in this workspace. You can still read what was said here.`,
    ),
  ],
  linkCopied: ['Link copied', 'Lien copié', todoPt('Link copied')],
  couldNotCopy: ['Couldn’t copy the link', 'Impossible de copier le lien', todoPt('Couldn’t copy the link')],
  /** How long since a thread last moved. */
  justNow: ['just now', 'à l’instant', todoPt('just now')],
  minutesAgo: [(n: number) => `${n}m ago`, (n: number) => `il y a ${n} min`, todoPt((n: number) => `${n}m ago`)],
  hoursAgo: [(n: number) => `${n}h ago`, (n: number) => `il y a ${n} h`, todoPt((n: number) => `${n}h ago`)],
  daysAgo: [(n: number) => `${n}d ago`, (n: number) => `il y a ${n} j`, todoPt((n: number) => `${n}d ago`)],
  onDay: [(d: string) => d, (d: string) => `le ${d}`, todoPt((d: string) => d)],
  replies: [
    (n: number) => (n === 1 ? '1 reply' : `${n} replies`),
    (n: number) => (one(n) ? `${n} réponse` : `${n} réponses`),
    todoPt((n: number) => (n === 1 ? '1 reply' : `${n} replies`)),
  ],
  lastReply: [
    (when: string) => `Last reply ${when}`,
    (when: string) => `Dernière réponse ${when}`,
    todoPt((when: string) => `Last reply ${when}`),
  ],
  deleteForEveryone: [
    'Delete this message for everyone?',
    'Supprimer ce message pour tout le monde ?',
    todoPt('Delete this message for everyone?'),
  ],
  editMessage: ['Edit message', 'Modifier le message', todoPt('Edit message')],
  deleteMessage: ['Delete message', 'Supprimer le message', todoPt('Delete message')],
  thread: ['Thread', 'Fil de discussion', todoPt('Thread')],
  closeThread: ['Close thread', 'Fermer le fil de discussion', todoPt('Close thread')],
  reply: ['Reply…', 'Répondre…', todoPt('Reply…')],
  peopleInChat: [
    (said: string) => `People in this chat: ${said}`,
    (said: string) => `Personnes dans cette discussion : ${said}`,
    todoPt((said: string) => `People in this chat: ${said}`),
  ],
  people: [
    (n: number) => (n === 1 ? '1 person' : `${n} people`),
    (n: number) => (one(n) ? `${n} personne` : `${n} personnes`),
    todoPt((n: number) => (n === 1 ? '1 person' : `${n} people`)),
  ],
  youMark: [' · you', ' · vous', todoPt(' · you')],
  owner: ['Owner', 'Propriétaire', todoPt('Owner')],
  messageTo: [
    (name: string) => `Message ${name}`,
    (name: string) => `Envoyer un message à ${name}`,
    todoPt((name: string) => `Message ${name}`),
  ],
  /** Under the line, who is writing. */
  typing: [
    (names: string[]) =>
      names.length > 3
        ? 'Several people are typing…'
        : names.length === 1
          ? `${names[0]} is typing…`
          : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]} are typing…`,
    (names: string[]) =>
      names.length > 3
        ? 'Plusieurs personnes sont en train d’écrire…'
        : names.length === 1
          ? `${names[0]} est en train d’écrire…`
          : `${names.slice(0, -1).join(', ')} et ${names[names.length - 1]} sont en train d’écrire…`,
    todoPt((names: string[]) =>
      names.length > 3
        ? 'Several people are typing…'
        : names.length === 1
          ? `${names[0]} is typing…`
          : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]} are typing…`,
    ),
  ],
  /** Under the line, an agent at work there. */
  working: [
    (names: string[]) =>
      names.length > 3
        ? 'Several agents are working…'
        : names.length === 1
          ? `${names[0]} is working…`
          : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]} are working…`,
    (names: string[]) =>
      names.length > 3
        ? 'Plusieurs agents travaillent…'
        : names.length === 1
          ? `${names[0]} travaille…`
          : `${names.slice(0, -1).join(', ')} et ${names[names.length - 1]} travaillent…`,
    todoPt((names: string[]) =>
      names.length > 3
        ? 'Several agents are working…'
        : names.length === 1
          ? `${names[0]} is working…`
          : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]} are working…`,
    ),
  ],
  /** And what it says it is doing, in its own words. */
  agentDoing: [
    (name: string, doing: string) => `${name} · ${/[….!?]$/.test(doing) ? doing : `${doing}…`}`,
    (name: string, doing: string) => `${name} · ${/[….!?]$/.test(doing) ? doing : `${doing}…`}`,
    todoPt((name: string, doing: string) => `${name} · ${/[….!?]$/.test(doing) ? doing : `${doing}…`}`),
  ],
  /** A reply sent to the room as well — `docs/specs/chat-threads.md`. */
  alsoSendTo: [
    (room: string) => `Also send to ${room}`,
    (room: string) => `Envoyer également à ${room}`,
    todoPt((room: string) => `Also send to ${room}`),
  ],
  repliedToThread: ['replied to a thread:', 'a répondu à un fil de discussion :', todoPt('replied to a thread:')],
  alsoSentToRoom: ['Also sent to the channel', 'Également envoyé dans le canal', todoPt('Also sent to the channel')],
  /** A message quoted into the line — `docs/specs/chat-composer.md`. */
  quote: ['Quote', 'Citer', todoPt('Quote')],
  viewMessage: ['View message', 'Voir le message', todoPt('View message')],
  /** A message posted by an incoming webhook. */
  app: ['App', 'App', todoPt('App')],
})
