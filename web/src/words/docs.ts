import { say } from '../data/words.js'

/** A project's Files, the list — `ui/Docs.tsx`. */
export const DOCS = say({
  /* Where a file was first put, when the task has no handle. */
  task: ['Task', 'Tâche', 'Tarefa', '任务'],

  /* The kinds the list narrows to — `docs/specs/docs.md`, "Four kinds and
     whose". Uploads, not Files: the tool itself is Files now. */
  docs: ['Docs', 'Documents', 'Documentos', '文档'],
  images: ['Images', 'Images', 'Imagens', '图片'],
  uploads: ['Uploads', 'Importations', 'Uploads', '上传'],
  links: ['Links', 'Liens', 'Links', '链接'],

  /* Whose — Google Drive's words, and its French. */
  recent: ['Recent', 'Récents', 'Recentes', '最近'],
  mine: ['My documents', 'Mes documents', 'Meus documentos', '我的文档'],
  sharedWithMe: ['Shared with me', 'Partagés avec moi', 'Compartilhados comigo', '共享给我'],
  whose: ['Whose', 'Propriétaire', 'De quem', '所有者'],
  kinds: ['Kind', 'Type', 'Tipo', '类型'],

  /* The filters over one list. Drive's
     Type chip and its "All types", and the phone's one Filter button. */
  type: ['Type', 'Type', 'Tipo'],
  allTypes: ['All types', 'Tous les types', 'Todos os tipos'],
  filter: ['Filter', 'Filtrer', 'Filtrar'],
  filters: ['Filters', 'Filtres', 'Filtros'],
  clearType: ['Clear type', 'Effacer le type', 'Limpar tipo'],
  clearWhose: ['Show everyone’s', 'Afficher ceux de tout le monde', 'Mostrar de todos'],

  /* Dragging a row into a folder, and the toast after — Drive's words. */
  moveToName: [(name: string) => `Move to ${name}`, (name: string) => `Déplacer vers ${name}`, (name: string) => `Mover para ${name}`],
  uploadToName: [
    (name: string) => `Upload to ${name}`,
    (name: string) => `Importer dans ${name}`,
    (name: string) => `Fazer upload em ${name}`,
  ],
  movedTo: [(name: string) => `Moved to ${name}`, (name: string) => `Déplacé vers ${name}`, (name: string) => `Movido para ${name}`],
  dragToMove: ['Drag to move', 'Faites glisser pour déplacer', 'Arraste para mover'],

  /* The bin. Apple's
     words for it (Files, Photos, Notes), and its French. */
  recentlyDeleted: ['Recently Deleted', 'Suppressions récentes', 'Apagados recentemente', '最近删除'],
  binEmpty: [
    (n: number) => `Nothing deleted in the last ${n} days.`,
    (n: number) => `Aucun élément supprimé ces ${n} derniers jours.`,
    (n: number) => `Nada excluído nos últimos ${n} dias.`,
    (n: number) => `${n} 天内没有删除任何内容。`,
  ],
  binHint: [
    (n: number) => `Deleted files stay here for ${n} days, then go for good.`,
    (n: number) => `Les fichiers supprimés restent ici ${n} jours, puis sont supprimés définitivement.`,
    (n: number) => `Os arquivos excluídos ficam aqui por ${n} dias e depois são apagados permanentemente.`,
    (n: number) => `删除的文件会在这里保留 ${n} 天，然后永久删除。`,
  ],
  deletedBy: [
    (name: string) => `Deleted by ${name}`,
    (name: string) => `Supprimé par ${name}`,
    (name: string) => `Excluído por ${name}`,
    (name: string) => `由 ${name} 删除`,
  ],
  deletedByYou: ['Deleted by you', 'Supprimé par vous', 'Excluído por você', '由你删除'],
  daysLeft: [
    (n: number) => (n === 1 ? '1 day left' : `${n} days left`),
    (n: number) => (n === 1 ? 'Il reste 1 jour' : `Il reste ${n} jours`),
    (n: number) => (n === 1 ? 'Falta 1 dia' : `Faltam ${n} dias`),
    (n: number) => `剩余 ${n} 天`,
  ],
  restore: ['Restore', 'Restaurer', 'Restaurar', '恢复'],
  restoreName: [
    (name: string) => `Restore ${name}`,
    (name: string) => `Restaurer ${name}`,
    (name: string) => `Restaurar ${name}`,
    (name: string) => `恢复 ${name}`,
  ],
  deleteForever: ['Delete forever', 'Supprimer définitivement', 'Excluir permanentemente', '永久删除'],
  deleteForeverName: [
    (name: string) => `Delete ${name} forever`,
    (name: string) => `Supprimer ${name} définitivement`,
    (name: string) => `Excluir ${name} permanentemente`,
    (name: string) => `永久删除 ${name}`,
  ],
  deleteForeverAsk: [
    (name: string) => `Delete “${name}” forever?`,
    (name: string) => `Supprimer « ${name} » définitivement ?`,
    (name: string) => `Excluir “${name}” permanentemente?`,
    (name: string) => `永久删除「${name}」？`,
  ],
  cannotBeUndone: [
    'It goes now, with its comments, and this can’t be undone.',
    'Il sera supprimé maintenant, avec ses commentaires. Cette action est irréversible.',
    'Ele é excluído agora, com os comentários, e isso não pode ser desfeito.',
    '它将连同评论立即删除，且无法撤销。',
  ],
  /* A private document goes with the files it holds. */
  andItsPictures: [
    (n: number) => (n === 1 ? 'The file in it goes too.' : `The ${n} files in it go too.`),
    (n: number) =>
      n === 1 ? 'Le fichier qu’il contient sera aussi supprimé.' : `Les ${n} fichiers qu’il contient seront aussi supprimés.`,
    (n: number) => (n === 1 ? 'O arquivo que está nele também é excluído.' : `Os ${n} arquivos que estão nele também são excluídos.`),
    (n: number) => `其中的 ${n} 个文件也会一并删除。`,
  ],

  /* A pinned row's card — `docs/specs/docs.md`, "A pinned document is a page". */
  updated: [
    (when: string) => `Updated ${when}`,
    (when: string) => `Modifié ${when}`,
    (when: string) => `Atualizado ${when}`,
    (when: string) => `更新于 ${when}`,
  ],

  /* What a link is, read from its address, when the place has no name of its own. */
  link: ['Link', 'Lien', 'Link', '链接'],
  figmaFile: ['Figma file', 'Fichier Figma', 'Arquivo do Figma', 'Figma 文件'],
  notionPage: ['Notion page', 'Page Notion', 'Página do Notion', 'Notion 页面'],
  loomVideo: ['Loom video', 'Vidéo Loom', 'Vídeo do Loom', 'Loom 视频'],
  youtubeVideo: ['YouTube video', 'Vidéo YouTube', 'Vídeo do YouTube', 'YouTube 视频'],
  miroBoard: ['Miro board', 'Tableau Miro', 'Quadro do Miro', 'Miro 白板'],

  /* What a row is, under its name. */
  folder: ['Folder', 'Dossier', 'Pasta', '文件夹'],
  document: ['Document', 'Document', 'Documento', '文档'],
  image: ['Image', 'Image', 'Imagem', '图片'],
  file: ['File', 'Fichier', 'Arquivo', '文件'],

  /* A row. */
  open: [
    (name: string) => `Open ${name}`,
    (name: string) => `Ouvrir ${name}`,
    (name: string) => `Abrir ${name}`,
    (name: string) => `打开 ${name}`,
  ],
  shared: ['Shared to the web', 'Partagé sur le web', 'Compartilhado na web', '已共享到网络'],
  in: ['· in', '· dans', '· em', '· 位于'],
  unpinName: [
    (name: string) => `Unpin ${name}`,
    (name: string) => `Désépingler ${name}`,
    (name: string) => `Desafixar ${name}`,
    (name: string) => `取消置顶 ${name}`,
  ],
  pinName: [
    (name: string) => `Pin ${name}`,
    (name: string) => `Épingler ${name}`,
    (name: string) => `Fixar ${name}`,
    (name: string) => `置顶 ${name}`,
  ],
  unpin: ['Unpin', 'Désépingler', 'Desafixar', '取消置顶'],
  pinToTop: ['Pin to the top', 'Épingler en haut', 'Fixar no topo', '置顶'],
  downloadName: [
    (name: string) => `Download ${name}`,
    (name: string) => `Télécharger ${name}`,
    (name: string) => `Baixar ${name}`,
    (name: string) => `下载 ${name}`,
  ],
  download: ['Download', 'Télécharger', 'Baixar', '下载'],
  /* A written document downloaded. Formats
     by name and extension, as Google Docs' File › Download lists them. */
  downloadAs: ['Download as', 'Télécharger au format', 'Baixar como', '下载为'],
  asMarkdown: ['Markdown (.md)', 'Markdown (.md)', 'Markdown (.md)', 'Markdown (.md)'],
  asPdf: ['PDF (.pdf)', 'PDF (.pdf)', 'PDF (.pdf)', 'PDF (.pdf)'],
  asHtml: ['HTML (.html)', 'HTML (.html)', 'HTML (.html)', 'HTML (.html)'],
  couldNotDownload: [
    'Couldn’t download it. Try again.',
    'Impossible de le télécharger. Réessayez.',
    'Não foi possível baixar. Tente novamente.',
    '无法下载，请重试。',
  ],
  moreFor: [
    (name: string) => `More for ${name}`,
    (name: string) => `Plus d’options pour ${name}`,
    (name: string) => `Mais opções para ${name}`,
    (name: string) => `${name} 的更多操作`,
  ],

  /* Deleting one, and Undo. */
  deleteDocument: ['Delete document', 'Supprimer le document', 'Excluir documento', '删除文档'],
  deleteFile: ['Delete file', 'Supprimer le fichier', 'Excluir arquivo', '删除文件'],
  deleteLink: ['Delete link', 'Supprimer le lien', 'Excluir link', '删除链接'],
  editLink: ['Edit link', 'Modifier le lien', 'Editar link', '编辑链接'],
  deleted: [
    (name: string) => `Deleted ${name}`,
    (name: string) => `Supprimé : ${name}`,
    (name: string) => `Excluído: ${name}`,
    (name: string) => `已删除 ${name}`,
  ],

  /* Adding a link. */
  addALink: ['Add a link', 'Ajouter un lien', 'Adicionar um link', '添加链接'],
  cancel: ['Cancel', 'Annuler', 'Cancelar', '取消'],
  add: ['Add', 'Ajouter', 'Adicionar', '添加'],
  name: ['Name', 'Nom', 'Nome', '名称'],
  optional: ['Optional', 'Facultatif', 'Opcional', '可选'],

  /* Folders. Drive's and Finder's words. */
  newFolder: ['New folder', 'Nouveau dossier', 'Nova pasta'],
  folderName: ['Folder name', 'Nom du dossier', 'Nome da pasta'],
  untitledFolder: ['Untitled folder', 'Dossier sans titre', 'Pasta sem título'],
  create: ['Create', 'Créer', 'Criar'],
  save: ['Save', 'Enregistrer', 'Salvar'],
  rename: ['Rename', 'Renommer', 'Renomear'],
  renameFolder: ['Rename folder', 'Renommer le dossier', 'Renomear pasta'],
  deleteFolder: ['Delete folder', 'Supprimer le dossier', 'Excluir pasta'],
  moveTo: ['Move to…', 'Déplacer vers…', 'Mover para…'],
  moveName: [(name: string) => `Move “${name}”`, (name: string) => `Déplacer « ${name} »`, (name: string) => `Mover “${name}”`],
  topLevel: ['Top level', 'Niveau supérieur', 'Nível superior'],
  findFolder: ['Find a folder', 'Rechercher un dossier', 'Encontrar uma pasta'],
  noFolderMatches: ['No folders match.', 'Aucun dossier ne correspond.', 'Nenhuma pasta corresponde.'],
  emptyFolder: ['This folder is empty.', 'Ce dossier est vide.', 'Esta pasta está vazia.'],
  folderGone: ['This folder isn’t available.', 'Ce dossier n’est pas disponible.', 'Esta pasta não está disponível.'],
  folders: ['Folders', 'Dossiers', 'Pastas'],
  whereItIs: ['Where it is', 'Emplacement', 'Local'],
  items: [
    (n: number) => (n === 1 ? '1 item' : `${n} items`),
    (n: number) => (n === 1 ? '1 élément' : `${n} éléments`),
    (n: number) => (n === 1 ? '1 item' : `${n} itens`),
  ],
  andWhatIsInIt: [
    (n: number) => (n === 1 ? 'The item in it goes too.' : `The ${n} items in it go too.`),
    (n: number) => (n === 1 ? 'L’élément qu’il contient sera aussi supprimé.' : `Les ${n} éléments qu’il contient seront aussi supprimés.`),
    (n: number) => (n === 1 ? 'O item que está nela também é excluído.' : `Os ${n} itens que estão nela também são excluídos.`),
  ],
  couldNotMove: ['Couldn’t move it there.', 'Impossible de le déplacer à cet endroit.', 'Não foi possível mover para lá.'],
  /* A folder's colour and its pin. Drive's words. */
  colour: ['Colour', 'Couleur', 'Cor'],
  folderColour: ['Folder colour', 'Couleur du dossier', 'Cor da pasta'],
  colourFor: [(name: string) => `Colour of ${name}`, (name: string) => `Couleur de ${name}`, (name: string) => `Cor de ${name}`],
  defaultColour: ['Default', 'Par défaut', 'Padrão'],

  /* A file on its way up. */
  tryAgain: ['Try again', 'Réessayer', 'Tentar novamente', '重试'],
  finishing: ['Finishing…', 'Finalisation…', 'Finalizando…', '正在完成…'],
  sentOf: [
    (percent: number, size: string) => `${percent}% of ${size}`,
    (percent: number, size: string) => `${percent} % de ${size}`,
    (percent: number, size: string) => `${percent}% de ${size}`,
    (percent: number, size: string) => `${size} 的 ${percent}%`,
  ],
  dismiss: ['Dismiss', 'Fermer', 'Dispensar', '忽略'],
  stopUploading: ['Stop uploading', 'Arrêter l’importation', 'Interromper o upload', '停止上传'],
})
