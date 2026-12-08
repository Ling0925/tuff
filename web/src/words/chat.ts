import { one, say } from '../data/words.js'

/** A room, its thread and its people — `ui/Chat.tsx`. */
export const CHAT = say({
  today: ['Today', 'Aujourd’hui', 'Hoje'],
  yesterday: ['Yesterday', 'Hier', 'Ontem'],
  back: ['Back', 'Retour', 'Voltar'],
  /** A conversation beside the work. */
  openInChat: ['Open in Chat', 'Ouvrir dans Discussions', 'Abrir em Conversas'],
  close: ['Close', 'Fermer', 'Fechar'],
  openBeside: ['Open beside', 'Ouvrir à côté', 'Abrir ao lado'],
  messageWho: [
    (name: string) => `Message ${name}`,
    (name: string) => `Envoyer un message à ${name}`,
    (name: string) => `Enviar mensagem para ${name}`,
  ],
  findInConversation: ['Find in this conversation', 'Rechercher dans cette conversation', 'Pesquisar nesta conversa'],
  findInChannel: ['Find in this channel', 'Rechercher dans ce canal', 'Pesquisar neste canal'],
  /** What the row of faces says: the names, or how many. */
  peopleCount: [
    (n: number) => `${n} people`,
    (n: number) => (one(n) ? `${n} personne` : `${n} personnes`),
    (n: number) => (one(n) ? `${n} pessoa` : `${n} pessoas`),
  ],
  wholeProject: [' · everyone on the project', ' · toutes les personnes du projet', ' · todos no projeto'],
  /** After the first name, on a phone: how many more are in the room. */
  moreNames: [(n: number) => `+${n}`, (n: number) => `+${n}`, (n: number) => `+${n}`],
  noMessagesYet: ['No messages yet', 'Aucun message pour l’instant', 'Nenhuma mensagem ainda'],
  projectCanSee: [
    'Everyone on this project can see this chat.',
    'Toutes les personnes du projet peuvent voir cette discussion.',
    'Todos neste projeto podem ver este chat.',
  ],
  channelCanSee: [
    'Only people in this channel can see it.',
    'Seules les personnes de ce canal peuvent le voir.',
    'Só as pessoas deste canal podem vê-lo.',
  ],
  conversationCanSee: [
    'Only people in this conversation can see it.',
    'Seules les personnes de cette conversation peuvent la voir.',
    'Só as pessoas desta conversa podem vê-la.',
  ],
  newMessages: [
    (n: number) => (n === 1 ? '1 new message' : `${n} new messages`),
    (n: number) => (one(n) ? `${n} nouveau message` : `${n} nouveaux messages`),
    (n: number) => (one(n) ? `${n} mensagem nova` : `${n} mensagens novas`),
  ],
  noMatch: [
    (q: string) => `No messages match “${q}”.`,
    (q: string) => `Aucun message ne correspond à « ${q} ».`,
    (q: string) => `Nenhuma mensagem corresponde a “${q}”.`,
  ],
  hitCount: [
    (n: number, more: boolean) => `${n}${more ? '+' : ''} ${n === 1 ? 'message' : 'messages'}`,
    (n: number, more: boolean) => `${n}${more ? '+' : ''} ${one(n) && !more ? 'message' : 'messages'}`,
    (n: number, more: boolean) => `${n}${more ? '+' : ''} ${one(n) && !more ? 'mensagem' : 'mensagens'}`,
  ],
  hitWhen: [
    (day: string, time: string, inThread: boolean) => `${day}, ${time}${inThread ? ' · in a thread' : ''}`,
    (day: string, time: string, inThread: boolean) => `${day}, ${time}${inThread ? ' · dans un fil de discussion' : ''}`,
    (day: string, time: string, inThread: boolean) => `${day}, ${time}${inThread ? ' · em um tópico' : ''}`,
  ],
  showMore: ['Show more', 'Afficher plus', 'Mostrar mais'],
  /** What was shared in a room. */
  shared: ['Media, files and links', 'Médias, fichiers et liens', 'Mídia, arquivos e links'],
  closeShared: ['Close media, files and links', 'Fermer les médias, fichiers et liens', 'Fechar mídia, arquivos e links'],
  sharedMedia: ['Media', 'Médias', 'Mídia'],
  sharedFiles: ['Files', 'Fichiers', 'Arquivos'],
  sharedLinks: ['Links', 'Liens', 'Links'],
  noMedia: ['No photos or videos yet', 'Aucune photo ni vidéo pour l’instant', 'Nenhuma foto ou vídeo ainda'],
  noFiles: ['No files yet', 'Aucun fichier pour l’instant', 'Nenhum arquivo ainda'],
  noLinks: ['No links yet', 'Aucun lien pour l’instant', 'Nenhum link ainda'],
  /** Under the empty tab: where they come from. */
  sharedHint: [
    'What people send here shows up in this list.',
    'Ce que les personnes envoient ici apparaît dans cette liste.',
    'O que as pessoas enviam aqui aparece nesta lista.',
  ],
  /** On a row: who sent it and when. */
  sharedBy: [
    (name: string, when: string) => `${name} · ${when}`,
    (name: string, when: string) => `${name} · ${when}`,
    (name: string, when: string) => `${name} · ${when}`,
  ],
  showInChat: ['Show in chat', 'Afficher dans la discussion', 'Mostrar no chat'],
  openLink: ['Open link', 'Ouvrir le lien', 'Abrir link'],
  placeholder: [
    (name: string) => `Message ${name}`.trim(),
    (name: string) => (name ? `Envoyer un message à ${name}` : 'Envoyer un message'),
    (name: string) => (name ? `Enviar mensagem para ${name}` : 'Enviar mensagem'),
  ],
  /** A task made from a message with no words in it. */
  messageFrom: [(name: string) => `Message from ${name}`, (name: string) => `Message de ${name}`, (name: string) => `Mensagem de ${name}`],
  everyoneOnProject: ['Everyone on the project', 'Toutes les personnes du projet', 'Todos no projeto'],
  onlyYou: ['Only you', 'Vous uniquement', 'Só você'],
  selected: [
    (n: number) => `${n} selected`,
    (n: number) => (one(n) ? `${n} sélectionnée` : `${n} sélectionnées`),
    (n: number) => (one(n) ? `${n} selecionada` : `${n} selecionadas`),
  ],
  clear: ['Clear', 'Tout désélectionner', 'Limpar seleção'],
  selectAll: ['Select all', 'Tout sélectionner', 'Selecionar tudo'],
  wasDeleted: ['This message was deleted.', 'Ce message a été supprimé.', 'Esta mensagem foi excluída.'],
  /** Who reacted: "You", "Sam and You" — "Vous", "Sam et vous" mid-list. */
  you: ['You', 'Vous', 'Você'],
  youAfter: ['You', 'vous', 'você'],
  someone: ['Someone', 'Quelqu’un', 'Alguém'],
  andLast: [
    (first: string, last: string) => `${first} and ${last}`,
    (first: string, last: string) => `${first} et ${last}`,
    (first: string, last: string) => `${first} e ${last}`,
  ],
  andOthers: [
    (first: string, n: number) => `${first} and ${n} others`,
    (first: string, n: number) => `${first} et ${n} ${one(n) ? 'autre' : 'autres'}`,
    (first: string, n: number) => `${first} e mais ${n} ${one(n) ? 'pessoa' : 'pessoas'}`,
  ],
  /** After the names in bold, under the pill. The French verb agrees with
      who: *vous avez*, *Sam a*, *Sam et Robin ont*. */
  reacted: [
    (_you: boolean, _many: boolean) => ' reacted',
    (you: boolean, many: boolean) => (you ? ' avez réagi' : many ? ' ont réagi' : ' a réagi'),
    (_you: boolean, many: boolean) => (many ? ' reagiram' : ' reagiu'),
  ],
  reactedWith: [
    (who: string, emoji: string, _you: boolean, _many: boolean) => `${who} reacted with ${emoji}`,
    (who: string, emoji: string, you: boolean, many: boolean) => `${who} ${you ? 'avez' : many ? 'ont' : 'a'} réagi avec ${emoji}`,
    (who: string, emoji: string, _you: boolean, many: boolean) => `${who} ${many ? 'reagiram' : 'reagiu'} com ${emoji}`,
  ],
  addReaction: ['Add a reaction', 'Ajouter une réaction', 'Adicionar uma reação'],
  /* The ⋯ menu's row: the room unread again from this message.
     Slack's words. */
  markUnread: ['Mark unread', 'Marquer comme non lu', 'Marcar como não lida'],
  /* A day's line, pressed. Slack's menu on
     the same line says "Jump to…"; its French and Portuguese "Accéder à" and
     "Ir para". */
  jumpToDate: ['Jump to a date', 'Accéder à une date', 'Ir para uma data'],
  weekAgo: ['A week ago', 'Il y a une semaine', 'Uma semana atrás'],
  monthAgo: ['A month ago', 'Il y a un mois', 'Um mês atrás'],
  pickDate: ['Pick a date…', 'Choisir une date…', 'Escolher uma data…'],
  /* Somewhere in the past, back to the newest. */
  toRecent: ['Jump to recent', 'Accéder aux plus récents', 'Ir para as mais recentes'],
  fromSlack: ['from Slack', 'depuis Slack', 'do Slack'],
  edited: ['(edited)', '(modifié)', '(editada)'],
  uploading: ['Uploading the file…', 'Ajout du fichier…', 'Enviando o arquivo…'],
  madeIntoTask: ['Made into a task', 'Transformé en tâche', 'Transformada em tarefa'],
  reactWith: [
    (emoji: string) => `React with ${emoji}`,
    (emoji: string) => `Réagir avec ${emoji}`,
    (emoji: string) => `Reagir com ${emoji}`,
  ],
  replyInThread: ['Reply in thread', 'Répondre dans le fil de discussion', 'Responder no tópico'],
  moreActions: ['More actions', 'Plus d’actions', 'Mais ações'],
  copyMessageLink: ['Copy link', 'Copier le lien', 'Copiar link'],
  /** A phone's sheet over a held message. */
  messageActions: ['Message actions', 'Actions du message', 'Ações da mensagem'],
  copyText: ['Copy text', 'Copier le texte', 'Copiar texto'],
  selectText: ['Select text', 'Sélectionner le texte', 'Selecionar texto'],
  textCopied: ['Text copied', 'Texte copié', 'Texto copiado'],
  couldNotCopyText: ['Couldn’t copy the text', 'Impossible de copier le texte', 'Não foi possível copiar o texto'],
  noLongerHere: [
    (who: string) =>
      `${!who ? 'They are' : who.includes(',') ? `${who} are` : `${who} is`} no longer in this workspace. You can still read what was said here.`,
    (who: string) =>
      `${!who ? 'Ces personnes ne font' : who.includes(',') ? `${who} ne font` : `${who} ne fait`} plus partie de cet espace de travail. Vous pouvez toujours lire ce qui a été dit ici.`,
    (who: string) =>
      `${!who ? 'Essas pessoas não fazem' : who.includes(',') ? `${who} não fazem` : `${who} não faz`} mais parte deste espaço de trabalho. Você ainda pode ler o que foi dito aqui.`,
  ],
  linkCopied: ['Link copied', 'Lien copié', 'Link copiado'],
  couldNotCopy: ['Couldn’t copy the link', 'Impossible de copier le lien', 'Não foi possível copiar o link'],
  /** How long since a thread last moved. */
  justNow: ['just now', 'à l’instant', 'agora mesmo'],
  minutesAgo: [(n: number) => `${n}m ago`, (n: number) => `il y a ${n} min`, (n: number) => `há ${n} min`],
  hoursAgo: [(n: number) => `${n}h ago`, (n: number) => `il y a ${n} h`, (n: number) => `há ${n} h`],
  daysAgo: [(n: number) => `${n}d ago`, (n: number) => `il y a ${n} j`, (n: number) => `há ${n} d`],
  onDay: [(d: string) => d, (d: string) => `le ${d}`, (d: string) => `em ${d}`],
  replies: [
    (n: number) => (n === 1 ? '1 reply' : `${n} replies`),
    (n: number) => (one(n) ? `${n} réponse` : `${n} réponses`),
    (n: number) => (one(n) ? `${n} resposta` : `${n} respostas`),
  ],
  lastReply: [
    (when: string) => `Last reply ${when}`,
    (when: string) => `Dernière réponse ${when}`,
    (when: string) => `Última resposta ${when}`,
  ],
  deleteForEveryone: [
    'Delete this message for everyone?',
    'Supprimer ce message pour tout le monde ?',
    'Excluir esta mensagem para todos?',
  ],
  editMessage: ['Edit message', 'Modifier le message', 'Editar mensagem'],
  deleteMessage: ['Delete message', 'Supprimer le message', 'Excluir mensagem'],
  thread: ['Thread', 'Fil de discussion', 'Tópico'],
  closeThread: ['Close thread', 'Fermer le fil de discussion', 'Fechar tópico'],
  reply: ['Reply…', 'Répondre…', 'Responder…'],
  peopleInChat: [
    (said: string) => `People in this chat: ${said}`,
    (said: string) => `Personnes dans cette discussion : ${said}`,
    (said: string) => `Pessoas neste chat: ${said}`,
  ],
  people: [
    (n: number) => (n === 1 ? '1 person' : `${n} people`),
    (n: number) => (one(n) ? `${n} personne` : `${n} personnes`),
    (n: number) => (one(n) ? `${n} pessoa` : `${n} pessoas`),
  ],
  youMark: [' · you', ' · vous', ' · você'],
  owner: ['Owner', 'Propriétaire', 'Proprietário'],
  messageTo: [
    (name: string) => `Message ${name}`,
    (name: string) => `Envoyer un message à ${name}`,
    (name: string) => `Enviar mensagem para ${name}`,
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
    (names: string[]) =>
      names.length > 3
        ? 'Várias pessoas estão digitando…'
        : names.length === 1
          ? `${names[0]} está digitando…`
          : `${names.slice(0, -1).join(', ')} e ${names[names.length - 1]} estão digitando…`,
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
    (names: string[]) =>
      names.length > 3
        ? 'Vários agentes estão trabalhando…'
        : names.length === 1
          ? `${names[0]} está trabalhando…`
          : `${names.slice(0, -1).join(', ')} e ${names[names.length - 1]} estão trabalhando…`,
  ],
  /** And what it says it is doing, in its own words. */
  agentDoing: [
    (name: string, doing: string) => `${name} · ${/[….!?]$/.test(doing) ? doing : `${doing}…`}`,
    (name: string, doing: string) => `${name} · ${/[….!?]$/.test(doing) ? doing : `${doing}…`}`,
    (name: string, doing: string) => `${name} · ${/[….!?]$/.test(doing) ? doing : `${doing}…`}`,
  ],
  /** A reply sent to the room as well — `docs/specs/chat-threads.md`. */
  alsoSendTo: [
    (room: string) => `Also send to ${room}`,
    (room: string) => `Envoyer également à ${room}`,
    (room: string) => `Enviar também para ${room}`,
  ],
  repliedToThread: ['replied to a thread:', 'a répondu à un fil de discussion :', 'respondeu em um tópico:'],
  alsoSentToRoom: ['Also sent to the channel', 'Également envoyé dans le canal', 'Também enviada ao canal'],
  /** A message quoted into the line — `docs/specs/chat-composer.md`. */
  quote: ['Quote', 'Citer', 'Citar'],
  viewMessage: ['View message', 'Voir le message', 'Ver mensagem'],
  /** A message posted by an incoming webhook. */
  app: ['App', 'App', 'App'],
})
