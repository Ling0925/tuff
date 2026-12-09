import { one, say } from '../data/words.js'

/** A room, its thread and its people — `ui/Chat.tsx`. */
export const CHAT = say({
  today: ['Today', 'Aujourd’hui', 'Hoje', '今天'],
  yesterday: ['Yesterday', 'Hier', 'Ontem', '昨天'],
  back: ['Back', 'Retour', 'Voltar', '返回'],
  /** A conversation beside the work. */
  openInChat: ['Open in Chat', 'Ouvrir dans Discussions', 'Abrir em Conversas', '在聊天中打开'],
  close: ['Close', 'Fermer', 'Fechar', '关闭'],
  openBeside: ['Open beside', 'Ouvrir à côté', 'Abrir ao lado', '在侧边打开'],
  messageWho: [
    (name: string) => `Message ${name}`,
    (name: string) => `Envoyer un message à ${name}`,
    (name: string) => `Enviar mensagem para ${name}`,
    (name: string) => `给 ${name} 发消息`,
  ],
  findInConversation: ['Find in this conversation', 'Rechercher dans cette conversation', 'Pesquisar nesta conversa', '在此对话中查找'],
  findInChannel: ['Find in this channel', 'Rechercher dans ce canal', 'Pesquisar neste canal', '在此频道中查找'],
  /** What the row of faces says: the names, or how many. */
  peopleCount: [
    (n: number) => `${n} people`,
    (n: number) => (one(n) ? `${n} personne` : `${n} personnes`),
    (n: number) => (one(n) ? `${n} pessoa` : `${n} pessoas`),
    (n: number) => `${n} 人`,
  ],
  wholeProject: [' · everyone on the project', ' · toutes les personnes du projet', ' · todos no projeto', ' · 项目中的所有成员'],
  /** After the first name, on a phone: how many more are in the room. */
  moreNames: [(n: number) => `+${n}`, (n: number) => `+${n}`, (n: number) => `+${n}`, (n: number) => `+${n}`],
  noMessagesYet: ['No messages yet', 'Aucun message pour l’instant', 'Nenhuma mensagem ainda', '还没有消息'],
  projectCanSee: [
    'Everyone on this project can see this chat.',
    'Toutes les personnes du projet peuvent voir cette discussion.',
    'Todos neste projeto podem ver este chat.',
    '此项目的所有成员都能看到此聊天。',
  ],
  channelCanSee: [
    'Only people in this channel can see it.',
    'Seules les personnes de ce canal peuvent le voir.',
    'Só as pessoas deste canal podem vê-lo.',
    '只有此频道中的人能看到。',
  ],
  conversationCanSee: [
    'Only people in this conversation can see it.',
    'Seules les personnes de cette conversation peuvent la voir.',
    'Só as pessoas desta conversa podem vê-la.',
    '只有此对话中的人能看到。',
  ],
  newMessages: [
    (n: number) => (n === 1 ? '1 new message' : `${n} new messages`),
    (n: number) => (one(n) ? `${n} nouveau message` : `${n} nouveaux messages`),
    (n: number) => (one(n) ? `${n} mensagem nova` : `${n} mensagens novas`),
    (n: number) => `${n} 条新消息`,
  ],
  noMatch: [
    (q: string) => `No messages match “${q}”.`,
    (q: string) => `Aucun message ne correspond à « ${q} ».`,
    (q: string) => `Nenhuma mensagem corresponde a “${q}”.`,
    (q: string) => `没有消息匹配「${q}」。`,
  ],
  hitCount: [
    (n: number, more: boolean) => `${n}${more ? '+' : ''} ${n === 1 ? 'message' : 'messages'}`,
    (n: number, more: boolean) => `${n}${more ? '+' : ''} ${one(n) && !more ? 'message' : 'messages'}`,
    (n: number, more: boolean) => `${n}${more ? '+' : ''} ${one(n) && !more ? 'mensagem' : 'mensagens'}`,
    (n: number, more: boolean) => `${n}${more ? '+' : ''} 条消息`,
  ],
  hitWhen: [
    (day: string, time: string, inThread: boolean) => `${day}, ${time}${inThread ? ' · in a thread' : ''}`,
    (day: string, time: string, inThread: boolean) => `${day}, ${time}${inThread ? ' · dans un fil de discussion' : ''}`,
    (day: string, time: string, inThread: boolean) => `${day}, ${time}${inThread ? ' · em um tópico' : ''}`,
    (day: string, time: string, inThread: boolean) => `${day} ${time}${inThread ? ' · 在话题中' : ''}`,
  ],
  showMore: ['Show more', 'Afficher plus', 'Mostrar mais', '显示更多'],
  /** What was shared in a room. */
  shared: ['Media, files and links', 'Médias, fichiers et liens', 'Mídia, arquivos e links', '媒体、文件和链接'],
  closeShared: [
    'Close media, files and links',
    'Fermer les médias, fichiers et liens',
    'Fechar mídia, arquivos e links',
    '关闭媒体、文件和链接',
  ],
  sharedMedia: ['Media', 'Médias', 'Mídia', '媒体'],
  sharedFiles: ['Files', 'Fichiers', 'Arquivos', '文件'],
  sharedLinks: ['Links', 'Liens', 'Links', '链接'],
  noMedia: ['No photos or videos yet', 'Aucune photo ni vidéo pour l’instant', 'Nenhuma foto ou vídeo ainda', '还没有照片或视频'],
  noFiles: ['No files yet', 'Aucun fichier pour l’instant', 'Nenhum arquivo ainda', '还没有文件'],
  noLinks: ['No links yet', 'Aucun lien pour l’instant', 'Nenhum link ainda', '还没有链接'],
  /** Under the empty tab: where they come from. */
  sharedHint: [
    'What people send here shows up in this list.',
    'Ce que les personnes envoient ici apparaît dans cette liste.',
    'O que as pessoas enviam aqui aparece nesta lista.',
    '人们在这里发送的内容会显示在此列表中。',
  ],
  /** On a row: who sent it and when. */
  sharedBy: [
    (name: string, when: string) => `${name} · ${when}`,
    (name: string, when: string) => `${name} · ${when}`,
    (name: string, when: string) => `${name} · ${when}`,
    (name: string, when: string) => `${name} · ${when}`,
  ],
  showInChat: ['Show in chat', 'Afficher dans la discussion', 'Mostrar no chat', '在聊天中显示'],
  openLink: ['Open link', 'Ouvrir le lien', 'Abrir link', '打开链接'],
  placeholder: [
    (name: string) => `Message ${name}`.trim(),
    (name: string) => (name ? `Envoyer un message à ${name}` : 'Envoyer un message'),
    (name: string) => (name ? `Enviar mensagem para ${name}` : 'Enviar mensagem'),
    (name: string) => `给 ${name} 发消息`.trim(),
  ],
  /** A task made from a message with no words in it. */
  messageFrom: [
    (name: string) => `Message from ${name}`,
    (name: string) => `Message de ${name}`,
    (name: string) => `Mensagem de ${name}`,
    (name: string) => `来自 ${name} 的消息`,
  ],
  everyoneOnProject: ['Everyone on the project', 'Toutes les personnes du projet', 'Todos no projeto', '项目中的所有成员'],
  onlyYou: ['Only you', 'Vous uniquement', 'Só você', '仅你'],
  selected: [
    (n: number) => `${n} selected`,
    (n: number) => (one(n) ? `${n} sélectionnée` : `${n} sélectionnées`),
    (n: number) => (one(n) ? `${n} selecionada` : `${n} selecionadas`),
    (n: number) => `已选择 ${n} 项`,
  ],
  clear: ['Clear', 'Tout désélectionner', 'Limpar seleção', '清除'],
  selectAll: ['Select all', 'Tout sélectionner', 'Selecionar tudo', '全选'],
  wasDeleted: ['This message was deleted.', 'Ce message a été supprimé.', 'Esta mensagem foi excluída.', '此消息已删除。'],
  /** Who reacted: "You", "Sam and You" — "Vous", "Sam et vous" mid-list. */
  you: ['You', 'Vous', 'Você', '你'],
  youAfter: ['You', 'vous', 'você', '你'],
  someone: ['Someone', 'Quelqu’un', 'Alguém', '某人'],
  andLast: [
    (first: string, last: string) => `${first} and ${last}`,
    (first: string, last: string) => `${first} et ${last}`,
    (first: string, last: string) => `${first} e ${last}`,
    (first: string, last: string) => `${first} 和 ${last}`,
  ],
  andOthers: [
    (first: string, n: number) => `${first} and ${n} others`,
    (first: string, n: number) => `${first} et ${n} ${one(n) ? 'autre' : 'autres'}`,
    (first: string, n: number) => `${first} e mais ${n} ${one(n) ? 'pessoa' : 'pessoas'}`,
    (first: string, n: number) => `${first} 和另外 ${n} 人`,
  ],
  /** After the names in bold, under the pill. The French verb agrees with
      who: *vous avez*, *Sam a*, *Sam et Robin ont*. */
  reacted: [
    (_you: boolean, _many: boolean) => ' reacted',
    (you: boolean, many: boolean) => (you ? ' avez réagi' : many ? ' ont réagi' : ' a réagi'),
    (_you: boolean, many: boolean) => (many ? ' reagiram' : ' reagiu'),
    (_you: boolean, _many: boolean) => ' 做出了回应',
  ],
  reactedWith: [
    (who: string, emoji: string, _you: boolean, _many: boolean) => `${who} reacted with ${emoji}`,
    (who: string, emoji: string, you: boolean, many: boolean) => `${who} ${you ? 'avez' : many ? 'ont' : 'a'} réagi avec ${emoji}`,
    (who: string, emoji: string, _you: boolean, many: boolean) => `${who} ${many ? 'reagiram' : 'reagiu'} com ${emoji}`,
    (who: string, emoji: string, _you: boolean, _many: boolean) => `${who} 用 ${emoji} 做出了回应`,
  ],
  addReaction: ['Add a reaction', 'Ajouter une réaction', 'Adicionar uma reação', '添加回应'],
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
  fromSlack: ['from Slack', 'depuis Slack', 'do Slack', '来自 Slack'],
  edited: ['(edited)', '(modifié)', '(editada)', '（已编辑）'],
  uploading: ['Uploading the file…', 'Ajout du fichier…', 'Enviando o arquivo…', '正在上传文件…'],
  madeIntoTask: ['Made into a task', 'Transformé en tâche', 'Transformada em tarefa', '已转为任务'],
  reactWith: [
    (emoji: string) => `React with ${emoji}`,
    (emoji: string) => `Réagir avec ${emoji}`,
    (emoji: string) => `Reagir com ${emoji}`,
    (emoji: string) => `用 ${emoji} 回应`,
  ],
  replyInThread: ['Reply in thread', 'Répondre dans le fil de discussion', 'Responder no tópico', '在话题中回复'],
  moreActions: ['More actions', 'Plus d’actions', 'Mais ações', '更多操作'],
  copyMessageLink: ['Copy link', 'Copier le lien', 'Copiar link', '复制链接'],
  /** A phone's sheet over a held message. */
  messageActions: ['Message actions', 'Actions du message', 'Ações da mensagem', '消息操作'],
  copyText: ['Copy text', 'Copier le texte', 'Copiar texto', '复制文本'],
  selectText: ['Select text', 'Sélectionner le texte', 'Selecionar texto', '选择文本'],
  textCopied: ['Text copied', 'Texte copié', 'Texto copiado', '已复制文本'],
  couldNotCopyText: ['Couldn’t copy the text', 'Impossible de copier le texte', 'Não foi possível copiar o texto', '无法复制文本'],
  noLongerHere: [
    (who: string) =>
      `${!who ? 'They are' : who.includes(',') ? `${who} are` : `${who} is`} no longer in this workspace. You can still read what was said here.`,
    (who: string) =>
      `${!who ? 'Ces personnes ne font' : who.includes(',') ? `${who} ne font` : `${who} ne fait`} plus partie de cet espace de travail. Vous pouvez toujours lire ce qui a été dit ici.`,
    (who: string) =>
      `${!who ? 'Essas pessoas não fazem' : who.includes(',') ? `${who} não fazem` : `${who} não faz`} mais parte deste espaço de trabalho. Você ainda pode ler o que foi dito aqui.`,
    (who: string) => `${!who ? '他们' : who} 已不在此工作区。你仍可阅读这里说过的话。`,
  ],
  linkCopied: ['Link copied', 'Lien copié', 'Link copiado', '已复制链接'],
  couldNotCopy: ['Couldn’t copy the link', 'Impossible de copier le lien', 'Não foi possível copiar o link', '无法复制链接'],
  /** How long since a thread last moved. */
  justNow: ['just now', 'à l’instant', 'agora mesmo', '刚刚'],
  minutesAgo: [(n: number) => `${n}m ago`, (n: number) => `il y a ${n} min`, (n: number) => `há ${n} min`, (n: number) => `${n} 分钟前`],
  hoursAgo: [(n: number) => `${n}h ago`, (n: number) => `il y a ${n} h`, (n: number) => `há ${n} h`, (n: number) => `${n} 小时前`],
  daysAgo: [(n: number) => `${n}d ago`, (n: number) => `il y a ${n} j`, (n: number) => `há ${n} d`, (n: number) => `${n} 天前`],
  onDay: [(d: string) => d, (d: string) => `le ${d}`, (d: string) => `em ${d}`, (d: string) => d],
  replies: [
    (n: number) => (n === 1 ? '1 reply' : `${n} replies`),
    (n: number) => (one(n) ? `${n} réponse` : `${n} réponses`),
    (n: number) => (one(n) ? `${n} resposta` : `${n} respostas`),
    (n: number) => `${n} 条回复`,
  ],
  lastReply: [
    (when: string) => `Last reply ${when}`,
    (when: string) => `Dernière réponse ${when}`,
    (when: string) => `Última resposta ${when}`,
    (when: string) => `最后回复 ${when}`,
  ],
  deleteForEveryone: [
    'Delete this message for everyone?',
    'Supprimer ce message pour tout le monde ?',
    'Excluir esta mensagem para todos?',
    '为所有人删除此消息？',
  ],
  editMessage: ['Edit message', 'Modifier le message', 'Editar mensagem', '编辑消息'],
  deleteMessage: ['Delete message', 'Supprimer le message', 'Excluir mensagem', '删除消息'],
  thread: ['Thread', 'Fil de discussion', 'Tópico', '话题'],
  closeThread: ['Close thread', 'Fermer le fil de discussion', 'Fechar tópico', '关闭话题'],
  reply: ['Reply…', 'Répondre…', 'Responder…', '回复…'],
  peopleInChat: [
    (said: string) => `People in this chat: ${said}`,
    (said: string) => `Personnes dans cette discussion : ${said}`,
    (said: string) => `Pessoas neste chat: ${said}`,
    (said: string) => `此聊天中的人：${said}`,
  ],
  people: [
    (n: number) => (n === 1 ? '1 person' : `${n} people`),
    (n: number) => (one(n) ? `${n} personne` : `${n} personnes`),
    (n: number) => (one(n) ? `${n} pessoa` : `${n} pessoas`),
    (n: number) => `${n} 人`,
  ],
  youMark: [' · you', ' · vous', ' · você', ' · 你'],
  owner: ['Owner', 'Propriétaire', 'Proprietário', '所有者'],
  messageTo: [
    (name: string) => `Message ${name}`,
    (name: string) => `Envoyer un message à ${name}`,
    (name: string) => `Enviar mensagem para ${name}`,
    (name: string) => `给 ${name} 发消息`,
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
    (names: string[]) =>
      names.length > 3
        ? '多人在输入…'
        : names.length === 1
          ? `${names[0]} 正在输入…`
          : `${names.slice(0, -1).join('、')} 和 ${names[names.length - 1]} 正在输入…`,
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
    (names: string[]) =>
      names.length > 3
        ? '多个代理正在工作…'
        : names.length === 1
          ? `${names[0]} 正在工作…`
          : `${names.slice(0, -1).join('、')} 和 ${names[names.length - 1]} 正在工作…`,
  ],
  /** And what it says it is doing, in its own words. */
  agentDoing: [
    (name: string, doing: string) => `${name} · ${/[….!?]$/.test(doing) ? doing : `${doing}…`}`,
    (name: string, doing: string) => `${name} · ${/[….!?]$/.test(doing) ? doing : `${doing}…`}`,
    (name: string, doing: string) => `${name} · ${/[….!?]$/.test(doing) ? doing : `${doing}…`}`,
    (name: string, doing: string) => `${name} · ${/[….!?]$/.test(doing) ? doing : `${doing}…`}`,
  ],
  /** A reply sent to the room as well — `docs/specs/chat-threads.md`. */
  alsoSendTo: [
    (room: string) => `Also send to ${room}`,
    (room: string) => `Envoyer également à ${room}`,
    (room: string) => `Enviar também para ${room}`,
    (room: string) => `同时发送到 ${room}`,
  ],
  repliedToThread: ['replied to a thread:', 'a répondu à un fil de discussion :', 'respondeu em um tópico:', '回复了话题：'],
  alsoSentToRoom: ['Also sent to the channel', 'Également envoyé dans le canal', 'Também enviada ao canal', '同时发送到了频道'],
  /** A message quoted into the line — `docs/specs/chat-composer.md`. */
  quote: ['Quote', 'Citer', 'Citar', '引用'],
  viewMessage: ['View message', 'Voir le message', 'Ver mensagem', '查看消息'],
  /** A message posted by an incoming webhook. */
  app: ['App', 'App', 'App', '应用'],
})
