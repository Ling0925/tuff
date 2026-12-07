import { say } from '../data/words.js'

/** A project's Files, the list — `ui/Docs.tsx`. */
export const DOCS = say({
  /* Where a file was first put, when the task has no handle. */
  task: ['Task', 'Tâche', 'Tarefa'],

  /* The kinds the list narrows to — `docs/specs/docs.md`, "Four kinds and
     whose". Uploads, not Files: the tool itself is Files now. */
  docs: ['Docs', 'Documents', 'Documentos'],
  images: ['Images', 'Images', 'Imagens'],
  uploads: ['Uploads', 'Importations', 'Uploads'],
  links: ['Links', 'Liens', 'Links'],

  /* Whose — Google Drive's words, and its French. */
  recent: ['Recent', 'Récents', 'Recentes'],
  mine: ['My documents', 'Mes documents', 'Meus documentos'],
  sharedWithMe: ['Shared with me', 'Partagés avec moi', 'Compartilhados comigo'],
  whose: ['Whose', 'Propriétaire', 'De quem'],
  kinds: ['Kind', 'Type', 'Tipo'],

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
  recentlyDeleted: ['Recently Deleted', 'Suppressions récentes', 'Apagados recentemente'],
  binEmpty: [
    (n: number) => `Nothing deleted in the last ${n} days.`,
    (n: number) => `Aucun élément supprimé ces ${n} derniers jours.`,
    (n: number) => `Nada excluído nos últimos ${n} dias.`,
  ],
  binHint: [
    (n: number) => `Deleted files stay here for ${n} days, then go for good.`,
    (n: number) => `Les fichiers supprimés restent ici ${n} jours, puis sont supprimés définitivement.`,
    (n: number) => `Os arquivos excluídos ficam aqui por ${n} dias e depois são apagados permanentemente.`,
  ],
  deletedBy: [(name: string) => `Deleted by ${name}`, (name: string) => `Supprimé par ${name}`, (name: string) => `Excluído por ${name}`],
  deletedByYou: ['Deleted by you', 'Supprimé par vous', 'Excluído por você'],
  daysLeft: [
    (n: number) => (n === 1 ? '1 day left' : `${n} days left`),
    (n: number) => (n === 1 ? 'Il reste 1 jour' : `Il reste ${n} jours`),
    (n: number) => (n === 1 ? 'Falta 1 dia' : `Faltam ${n} dias`),
  ],
  restore: ['Restore', 'Restaurer', 'Restaurar'],
  restoreName: [(name: string) => `Restore ${name}`, (name: string) => `Restaurer ${name}`, (name: string) => `Restaurar ${name}`],
  deleteForever: ['Delete forever', 'Supprimer définitivement', 'Excluir permanentemente'],
  deleteForeverName: [
    (name: string) => `Delete ${name} forever`,
    (name: string) => `Supprimer ${name} définitivement`,
    (name: string) => `Excluir ${name} permanentemente`,
  ],
  deleteForeverAsk: [
    (name: string) => `Delete “${name}” forever?`,
    (name: string) => `Supprimer « ${name} » définitivement ?`,
    (name: string) => `Excluir “${name}” permanentemente?`,
  ],
  cannotBeUndone: [
    'It goes now, with its comments, and this can’t be undone.',
    'Il sera supprimé maintenant, avec ses commentaires. Cette action est irréversible.',
    'Ele é excluído agora, com os comentários, e isso não pode ser desfeito.',
  ],
  /* A private document goes with the files it holds. */
  andItsPictures: [
    (n: number) => (n === 1 ? 'The file in it goes too.' : `The ${n} files in it go too.`),
    (n: number) =>
      n === 1 ? 'Le fichier qu’il contient sera aussi supprimé.' : `Les ${n} fichiers qu’il contient seront aussi supprimés.`,
    (n: number) => (n === 1 ? 'O arquivo que está nele também é excluído.' : `Os ${n} arquivos que estão nele também são excluídos.`),
  ],

  /* A pinned row's card — `docs/specs/docs.md`, "A pinned document is a page". */
  updated: [(when: string) => `Updated ${when}`, (when: string) => `Modifié ${when}`, (when: string) => `Atualizado ${when}`],

  /* What a link is, read from its address, when the place has no name of its own. */
  link: ['Link', 'Lien', 'Link'],
  figmaFile: ['Figma file', 'Fichier Figma', 'Arquivo do Figma'],
  notionPage: ['Notion page', 'Page Notion', 'Página do Notion'],
  loomVideo: ['Loom video', 'Vidéo Loom', 'Vídeo do Loom'],
  youtubeVideo: ['YouTube video', 'Vidéo YouTube', 'Vídeo do YouTube'],
  miroBoard: ['Miro board', 'Tableau Miro', 'Quadro do Miro'],

  /* What a row is, under its name. */
  folder: ['Folder', 'Dossier', 'Pasta'],
  document: ['Document', 'Document', 'Documento'],
  image: ['Image', 'Image', 'Imagem'],
  file: ['File', 'Fichier', 'Arquivo'],

  /* A row. */
  open: [(name: string) => `Open ${name}`, (name: string) => `Ouvrir ${name}`, (name: string) => `Abrir ${name}`],
  shared: ['Shared to the web', 'Partagé sur le web', 'Compartilhado na web'],
  in: ['· in', '· dans', '· em'],
  unpinName: [(name: string) => `Unpin ${name}`, (name: string) => `Désépingler ${name}`, (name: string) => `Desafixar ${name}`],
  pinName: [(name: string) => `Pin ${name}`, (name: string) => `Épingler ${name}`, (name: string) => `Fixar ${name}`],
  unpin: ['Unpin', 'Désépingler', 'Desafixar'],
  pinToTop: ['Pin to the top', 'Épingler en haut', 'Fixar no topo'],
  downloadName: [(name: string) => `Download ${name}`, (name: string) => `Télécharger ${name}`, (name: string) => `Baixar ${name}`],
  download: ['Download', 'Télécharger', 'Baixar'],
  /* A written document downloaded. Formats
     by name and extension, as Google Docs' File › Download lists them. */
  downloadAs: ['Download as', 'Télécharger au format', 'Baixar como'],
  asMarkdown: ['Markdown (.md)', 'Markdown (.md)', 'Markdown (.md)'],
  asPdf: ['PDF (.pdf)', 'PDF (.pdf)', 'PDF (.pdf)'],
  asHtml: ['HTML (.html)', 'HTML (.html)', 'HTML (.html)'],
  couldNotDownload: [
    'Couldn’t download it. Try again.',
    'Impossible de le télécharger. Réessayez.',
    'Não foi possível baixar. Tente novamente.',
  ],
  moreFor: [
    (name: string) => `More for ${name}`,
    (name: string) => `Plus d’options pour ${name}`,
    (name: string) => `Mais opções para ${name}`,
  ],

  /* Deleting one, and Undo. */
  deleteDocument: ['Delete document', 'Supprimer le document', 'Excluir documento'],
  deleteFile: ['Delete file', 'Supprimer le fichier', 'Excluir arquivo'],
  deleteLink: ['Delete link', 'Supprimer le lien', 'Excluir link'],
  editLink: ['Edit link', 'Modifier le lien', 'Editar link'],
  deleted: [(name: string) => `Deleted ${name}`, (name: string) => `Supprimé : ${name}`, (name: string) => `Excluído: ${name}`],

  /* Adding a link. */
  addALink: ['Add a link', 'Ajouter un lien', 'Adicionar um link'],
  cancel: ['Cancel', 'Annuler', 'Cancelar'],
  add: ['Add', 'Ajouter', 'Adicionar'],
  name: ['Name', 'Nom', 'Nome'],
  optional: ['Optional', 'Facultatif', 'Opcional'],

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
  tryAgain: ['Try again', 'Réessayer', 'Tentar novamente'],
  finishing: ['Finishing…', 'Finalisation…', 'Finalizando…'],
  sentOf: [
    (percent: number, size: string) => `${percent}% of ${size}`,
    (percent: number, size: string) => `${percent} % de ${size}`,
    (percent: number, size: string) => `${percent}% de ${size}`,
  ],
  dismiss: ['Dismiss', 'Fermer', 'Dispensar'],
  stopUploading: ['Stop uploading', 'Arrêter l’importation', 'Interromper o upload'],
})
