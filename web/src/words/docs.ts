import { say } from '../data/words.js'

/** A project's Files, the list — `ui/Docs.tsx`. */
export const DOCS = say({
  /* Where a file was first put, when the task has no handle. */
  task: ['Task', 'Tâche'],

  /* The kinds the list narrows to — `docs/specs/docs.md`, "Four kinds and
     whose". Uploads, not Files: the tool itself is Files now. */
  docs: ['Docs', 'Documents'],
  images: ['Images', 'Images'],
  uploads: ['Uploads', 'Importations'],
  links: ['Links', 'Liens'],

  /* Whose — Google Drive's words, and its French. */
  recent: ['Recent', 'Récents'],
  mine: ['My documents', 'Mes documents'],
  sharedWithMe: ['Shared with me', 'Partagés avec moi'],
  whose: ['Whose', 'Propriétaire'],
  kinds: ['Kind', 'Type'],

  /* The filters over one list. Drive's
     Type chip and its "All types", and the phone's one Filter button. */
  type: ['Type', 'Type'],
  allTypes: ['All types', 'Tous les types'],
  filter: ['Filter', 'Filtrer'],
  filters: ['Filters', 'Filtres'],
  clearType: ['Clear type', 'Effacer le type'],
  clearWhose: ['Show everyone’s', 'Afficher ceux de tout le monde'],

  /* Dragging a row into a folder, and the toast after — Drive's words. */
  moveToName: [(name: string) => `Move to ${name}`, (name: string) => `Déplacer vers ${name}`],
  uploadToName: [(name: string) => `Upload to ${name}`, (name: string) => `Importer dans ${name}`],
  movedTo: [(name: string) => `Moved to ${name}`, (name: string) => `Déplacé vers ${name}`],
  dragToMove: ['Drag to move', 'Faites glisser pour déplacer'],

  /* The bin. Apple's
     words for it (Files, Photos, Notes), and its French. */
  recentlyDeleted: ['Recently Deleted', 'Suppressions récentes'],
  binEmpty: [(n: number) => `Nothing deleted in the last ${n} days.`, (n: number) => `Aucun élément supprimé ces ${n} derniers jours.`],
  binHint: [
    (n: number) => `Deleted files stay here for ${n} days, then go for good.`,
    (n: number) => `Les fichiers supprimés restent ici ${n} jours, puis sont supprimés définitivement.`,
  ],
  deletedBy: [(name: string) => `Deleted by ${name}`, (name: string) => `Supprimé par ${name}`],
  deletedByYou: ['Deleted by you', 'Supprimé par vous'],
  daysLeft: [
    (n: number) => (n === 1 ? '1 day left' : `${n} days left`),
    (n: number) => (n === 1 ? 'Il reste 1 jour' : `Il reste ${n} jours`),
  ],
  restore: ['Restore', 'Restaurer'],
  restoreName: [(name: string) => `Restore ${name}`, (name: string) => `Restaurer ${name}`],
  deleteForever: ['Delete forever', 'Supprimer définitivement'],
  deleteForeverName: [(name: string) => `Delete ${name} forever`, (name: string) => `Supprimer ${name} définitivement`],
  deleteForeverAsk: [(name: string) => `Delete “${name}” forever?`, (name: string) => `Supprimer « ${name} » définitivement ?`],
  cannotBeUndone: [
    'It goes now, with its comments, and this can’t be undone.',
    'Il sera supprimé maintenant, avec ses commentaires. Cette action est irréversible.',
  ],
  /* A private document goes with the files it holds. */
  andItsPictures: [
    (n: number) => (n === 1 ? 'The file in it goes too.' : `The ${n} files in it go too.`),
    (n: number) =>
      n === 1 ? 'Le fichier qu’il contient sera aussi supprimé.' : `Les ${n} fichiers qu’il contient seront aussi supprimés.`,
  ],

  /* A pinned row's card — `docs/specs/docs.md`, "A pinned document is a page". */
  updated: [(when: string) => `Updated ${when}`, (when: string) => `Modifié ${when}`],

  /* What a link is, read from its address, when the place has no name of its own. */
  link: ['Link', 'Lien'],
  figmaFile: ['Figma file', 'Fichier Figma'],
  notionPage: ['Notion page', 'Page Notion'],
  loomVideo: ['Loom video', 'Vidéo Loom'],
  youtubeVideo: ['YouTube video', 'Vidéo YouTube'],
  miroBoard: ['Miro board', 'Tableau Miro'],

  /* What a row is, under its name. */
  folder: ['Folder', 'Dossier'],
  document: ['Document', 'Document'],
  image: ['Image', 'Image'],
  file: ['File', 'Fichier'],

  /* A row. */
  open: [(name: string) => `Open ${name}`, (name: string) => `Ouvrir ${name}`],
  shared: ['Shared to the web', 'Partagé sur le web'],
  in: ['· in', '· dans'],
  unpinName: [(name: string) => `Unpin ${name}`, (name: string) => `Désépingler ${name}`],
  pinName: [(name: string) => `Pin ${name}`, (name: string) => `Épingler ${name}`],
  unpin: ['Unpin', 'Désépingler'],
  pinToTop: ['Pin to the top', 'Épingler en haut'],
  downloadName: [(name: string) => `Download ${name}`, (name: string) => `Télécharger ${name}`],
  download: ['Download', 'Télécharger'],
  /* A written document downloaded. Formats
     by name and extension, as Google Docs' File › Download lists them. */
  downloadAs: ['Download as', 'Télécharger au format'],
  asMarkdown: ['Markdown (.md)', 'Markdown (.md)'],
  asPdf: ['PDF (.pdf)', 'PDF (.pdf)'],
  asHtml: ['HTML (.html)', 'HTML (.html)'],
  couldNotDownload: ['Couldn’t download it. Try again.', 'Impossible de le télécharger. Réessayez.'],
  moreFor: [(name: string) => `More for ${name}`, (name: string) => `Plus d’options pour ${name}`],

  /* Deleting one, and Undo. */
  deleteDocument: ['Delete document', 'Supprimer le document'],
  deleteFile: ['Delete file', 'Supprimer le fichier'],
  deleteLink: ['Delete link', 'Supprimer le lien'],
  editLink: ['Edit link', 'Modifier le lien'],
  deleted: [(name: string) => `Deleted ${name}`, (name: string) => `Supprimé : ${name}`],

  /* Adding a link. */
  addALink: ['Add a link', 'Ajouter un lien'],
  cancel: ['Cancel', 'Annuler'],
  add: ['Add', 'Ajouter'],
  name: ['Name', 'Nom'],
  optional: ['Optional', 'Facultatif'],

  /* Folders. Drive's and Finder's words. */
  newFolder: ['New folder', 'Nouveau dossier'],
  folderName: ['Folder name', 'Nom du dossier'],
  untitledFolder: ['Untitled folder', 'Dossier sans titre'],
  create: ['Create', 'Créer'],
  save: ['Save', 'Enregistrer'],
  rename: ['Rename', 'Renommer'],
  renameFolder: ['Rename folder', 'Renommer le dossier'],
  deleteFolder: ['Delete folder', 'Supprimer le dossier'],
  moveTo: ['Move to…', 'Déplacer vers…'],
  moveName: [(name: string) => `Move “${name}”`, (name: string) => `Déplacer « ${name} »`],
  topLevel: ['Top level', 'Niveau supérieur'],
  findFolder: ['Find a folder', 'Rechercher un dossier'],
  noFolderMatches: ['No folders match.', 'Aucun dossier ne correspond.'],
  emptyFolder: ['This folder is empty.', 'Ce dossier est vide.'],
  folderGone: ['This folder isn’t available.', 'Ce dossier n’est pas disponible.'],
  folders: ['Folders', 'Dossiers'],
  whereItIs: ['Where it is', 'Emplacement'],
  items: [(n: number) => (n === 1 ? '1 item' : `${n} items`), (n: number) => (n === 1 ? '1 élément' : `${n} éléments`)],
  andWhatIsInIt: [
    (n: number) => (n === 1 ? 'The item in it goes too.' : `The ${n} items in it go too.`),
    (n: number) => (n === 1 ? 'L’élément qu’il contient sera aussi supprimé.' : `Les ${n} éléments qu’il contient seront aussi supprimés.`),
  ],
  couldNotMove: ['Couldn’t move it there.', 'Impossible de le déplacer à cet endroit.'],
  /* A folder's colour and its pin. Drive's words. */
  colour: ['Colour', 'Couleur'],
  folderColour: ['Folder colour', 'Couleur du dossier'],
  colourFor: [(name: string) => `Colour of ${name}`, (name: string) => `Couleur de ${name}`],
  defaultColour: ['Default', 'Par défaut'],

  /* A file on its way up. */
  tryAgain: ['Try again', 'Réessayer'],
  finishing: ['Finishing…', 'Finalisation…'],
  sentOf: [(percent: number, size: string) => `${percent}% of ${size}`, (percent: number, size: string) => `${percent} % de ${size}`],
  dismiss: ['Dismiss', 'Fermer'],
  stopUploading: ['Stop uploading', 'Arrêter l’importation'],
})
