import { say, todoPt } from '../data/words.js'

/** A project's Files, the list — `ui/Docs.tsx`. */
export const DOCS = say({
  /* Where a file was first put, when the task has no handle. */
  task: ['Task', 'Tâche', todoPt('Task')],

  /* The kinds the list narrows to — `docs/specs/docs.md`, "Four kinds and
     whose". Uploads, not Files: the tool itself is Files now. */
  docs: ['Docs', 'Documents', todoPt('Docs')],
  images: ['Images', 'Images', todoPt('Images')],
  uploads: ['Uploads', 'Importations', todoPt('Uploads')],
  links: ['Links', 'Liens', todoPt('Links')],

  /* Whose — Google Drive's words, and its French. */
  recent: ['Recent', 'Récents', todoPt('Recent')],
  mine: ['My documents', 'Mes documents', todoPt('My documents')],
  sharedWithMe: ['Shared with me', 'Partagés avec moi', todoPt('Shared with me')],
  whose: ['Whose', 'Propriétaire', todoPt('Whose')],
  kinds: ['Kind', 'Type', todoPt('Kind')],

  /* The filters over one list. Drive's
     Type chip and its "All types", and the phone's one Filter button. */
  type: ['Type', 'Type', todoPt('Type')],
  allTypes: ['All types', 'Tous les types', todoPt('All types')],
  filter: ['Filter', 'Filtrer', todoPt('Filter')],
  filters: ['Filters', 'Filtres', todoPt('Filters')],
  clearType: ['Clear type', 'Effacer le type', todoPt('Clear type')],
  clearWhose: ['Show everyone’s', 'Afficher ceux de tout le monde', todoPt('Show everyone’s')],

  /* Dragging a row into a folder, and the toast after — Drive's words. */
  moveToName: [(name: string) => `Move to ${name}`, (name: string) => `Déplacer vers ${name}`, todoPt((name: string) => `Move to ${name}`)],
  uploadToName: [
    (name: string) => `Upload to ${name}`,
    (name: string) => `Importer dans ${name}`,
    todoPt((name: string) => `Upload to ${name}`),
  ],
  movedTo: [(name: string) => `Moved to ${name}`, (name: string) => `Déplacé vers ${name}`, todoPt((name: string) => `Moved to ${name}`)],
  dragToMove: ['Drag to move', 'Faites glisser pour déplacer', todoPt('Drag to move')],

  /* The bin. Apple's
     words for it (Files, Photos, Notes), and its French. */
  recentlyDeleted: ['Recently Deleted', 'Suppressions récentes', todoPt('Recently Deleted')],
  binEmpty: [
    (n: number) => `Nothing deleted in the last ${n} days.`,
    (n: number) => `Aucun élément supprimé ces ${n} derniers jours.`,
    todoPt((n: number) => `Nothing deleted in the last ${n} days.`),
  ],
  binHint: [
    (n: number) => `Deleted files stay here for ${n} days, then go for good.`,
    (n: number) => `Les fichiers supprimés restent ici ${n} jours, puis sont supprimés définitivement.`,
    todoPt((n: number) => `Deleted files stay here for ${n} days, then go for good.`),
  ],
  deletedBy: [
    (name: string) => `Deleted by ${name}`,
    (name: string) => `Supprimé par ${name}`,
    todoPt((name: string) => `Deleted by ${name}`),
  ],
  deletedByYou: ['Deleted by you', 'Supprimé par vous', todoPt('Deleted by you')],
  daysLeft: [
    (n: number) => (n === 1 ? '1 day left' : `${n} days left`),
    (n: number) => (n === 1 ? 'Il reste 1 jour' : `Il reste ${n} jours`),
    todoPt((n: number) => (n === 1 ? '1 day left' : `${n} days left`)),
  ],
  restore: ['Restore', 'Restaurer', todoPt('Restore')],
  restoreName: [(name: string) => `Restore ${name}`, (name: string) => `Restaurer ${name}`, todoPt((name: string) => `Restore ${name}`)],
  deleteForever: ['Delete forever', 'Supprimer définitivement', todoPt('Delete forever')],
  deleteForeverName: [
    (name: string) => `Delete ${name} forever`,
    (name: string) => `Supprimer ${name} définitivement`,
    todoPt((name: string) => `Delete ${name} forever`),
  ],
  deleteForeverAsk: [
    (name: string) => `Delete “${name}” forever?`,
    (name: string) => `Supprimer « ${name} » définitivement ?`,
    todoPt((name: string) => `Delete “${name}” forever?`),
  ],
  cannotBeUndone: [
    'It goes now, with its comments, and this can’t be undone.',
    'Il sera supprimé maintenant, avec ses commentaires. Cette action est irréversible.',
    todoPt('It goes now, with its comments, and this can’t be undone.'),
  ],
  /* A private document goes with the files it holds. */
  andItsPictures: [
    (n: number) => (n === 1 ? 'The file in it goes too.' : `The ${n} files in it go too.`),
    (n: number) =>
      n === 1 ? 'Le fichier qu’il contient sera aussi supprimé.' : `Les ${n} fichiers qu’il contient seront aussi supprimés.`,
    todoPt((n: number) => (n === 1 ? 'The file in it goes too.' : `The ${n} files in it go too.`)),
  ],

  /* A pinned row's card — `docs/specs/docs.md`, "A pinned document is a page". */
  updated: [(when: string) => `Updated ${when}`, (when: string) => `Modifié ${when}`, todoPt((when: string) => `Updated ${when}`)],

  /* What a link is, read from its address, when the place has no name of its own. */
  link: ['Link', 'Lien', todoPt('Link')],
  figmaFile: ['Figma file', 'Fichier Figma', todoPt('Figma file')],
  notionPage: ['Notion page', 'Page Notion', todoPt('Notion page')],
  loomVideo: ['Loom video', 'Vidéo Loom', todoPt('Loom video')],
  youtubeVideo: ['YouTube video', 'Vidéo YouTube', todoPt('YouTube video')],
  miroBoard: ['Miro board', 'Tableau Miro', todoPt('Miro board')],

  /* What a row is, under its name. */
  folder: ['Folder', 'Dossier', todoPt('Folder')],
  document: ['Document', 'Document', todoPt('Document')],
  image: ['Image', 'Image', todoPt('Image')],
  file: ['File', 'Fichier', todoPt('File')],

  /* A row. */
  open: [(name: string) => `Open ${name}`, (name: string) => `Ouvrir ${name}`, todoPt((name: string) => `Open ${name}`)],
  shared: ['Shared to the web', 'Partagé sur le web', todoPt('Shared to the web')],
  in: ['· in', '· dans', todoPt('· in')],
  unpinName: [(name: string) => `Unpin ${name}`, (name: string) => `Désépingler ${name}`, todoPt((name: string) => `Unpin ${name}`)],
  pinName: [(name: string) => `Pin ${name}`, (name: string) => `Épingler ${name}`, todoPt((name: string) => `Pin ${name}`)],
  unpin: ['Unpin', 'Désépingler', todoPt('Unpin')],
  pinToTop: ['Pin to the top', 'Épingler en haut', todoPt('Pin to the top')],
  downloadName: [
    (name: string) => `Download ${name}`,
    (name: string) => `Télécharger ${name}`,
    todoPt((name: string) => `Download ${name}`),
  ],
  download: ['Download', 'Télécharger', todoPt('Download')],
  /* A written document downloaded. Formats
     by name and extension, as Google Docs' File › Download lists them. */
  downloadAs: ['Download as', 'Télécharger au format', todoPt('Download as')],
  asMarkdown: ['Markdown (.md)', 'Markdown (.md)', todoPt('Markdown (.md)')],
  asPdf: ['PDF (.pdf)', 'PDF (.pdf)', todoPt('PDF (.pdf)')],
  asHtml: ['HTML (.html)', 'HTML (.html)', todoPt('HTML (.html)')],
  couldNotDownload: [
    'Couldn’t download it. Try again.',
    'Impossible de le télécharger. Réessayez.',
    todoPt('Couldn’t download it. Try again.'),
  ],
  moreFor: [
    (name: string) => `More for ${name}`,
    (name: string) => `Plus d’options pour ${name}`,
    todoPt((name: string) => `More for ${name}`),
  ],

  /* Deleting one, and Undo. */
  deleteDocument: ['Delete document', 'Supprimer le document', todoPt('Delete document')],
  deleteFile: ['Delete file', 'Supprimer le fichier', todoPt('Delete file')],
  deleteLink: ['Delete link', 'Supprimer le lien', todoPt('Delete link')],
  editLink: ['Edit link', 'Modifier le lien', todoPt('Edit link')],
  deleted: [(name: string) => `Deleted ${name}`, (name: string) => `Supprimé : ${name}`, todoPt((name: string) => `Deleted ${name}`)],

  /* Adding a link. */
  addALink: ['Add a link', 'Ajouter un lien', todoPt('Add a link')],
  cancel: ['Cancel', 'Annuler', todoPt('Cancel')],
  add: ['Add', 'Ajouter', todoPt('Add')],
  name: ['Name', 'Nom', todoPt('Name')],
  optional: ['Optional', 'Facultatif', todoPt('Optional')],

  /* Folders. Drive's and Finder's words. */
  newFolder: ['New folder', 'Nouveau dossier', todoPt('New folder')],
  folderName: ['Folder name', 'Nom du dossier', todoPt('Folder name')],
  untitledFolder: ['Untitled folder', 'Dossier sans titre', todoPt('Untitled folder')],
  create: ['Create', 'Créer', todoPt('Create')],
  save: ['Save', 'Enregistrer', todoPt('Save')],
  rename: ['Rename', 'Renommer', todoPt('Rename')],
  renameFolder: ['Rename folder', 'Renommer le dossier', todoPt('Rename folder')],
  deleteFolder: ['Delete folder', 'Supprimer le dossier', todoPt('Delete folder')],
  moveTo: ['Move to…', 'Déplacer vers…', todoPt('Move to…')],
  moveName: [(name: string) => `Move “${name}”`, (name: string) => `Déplacer « ${name} »`, todoPt((name: string) => `Move “${name}”`)],
  topLevel: ['Top level', 'Niveau supérieur', todoPt('Top level')],
  findFolder: ['Find a folder', 'Rechercher un dossier', todoPt('Find a folder')],
  noFolderMatches: ['No folders match.', 'Aucun dossier ne correspond.', todoPt('No folders match.')],
  emptyFolder: ['This folder is empty.', 'Ce dossier est vide.', todoPt('This folder is empty.')],
  folderGone: ['This folder isn’t available.', 'Ce dossier n’est pas disponible.', todoPt('This folder isn’t available.')],
  folders: ['Folders', 'Dossiers', todoPt('Folders')],
  whereItIs: ['Where it is', 'Emplacement', todoPt('Where it is')],
  items: [
    (n: number) => (n === 1 ? '1 item' : `${n} items`),
    (n: number) => (n === 1 ? '1 élément' : `${n} éléments`),
    todoPt((n: number) => (n === 1 ? '1 item' : `${n} items`)),
  ],
  andWhatIsInIt: [
    (n: number) => (n === 1 ? 'The item in it goes too.' : `The ${n} items in it go too.`),
    (n: number) => (n === 1 ? 'L’élément qu’il contient sera aussi supprimé.' : `Les ${n} éléments qu’il contient seront aussi supprimés.`),
    todoPt((n: number) => (n === 1 ? 'The item in it goes too.' : `The ${n} items in it go too.`)),
  ],
  couldNotMove: ['Couldn’t move it there.', 'Impossible de le déplacer à cet endroit.', todoPt('Couldn’t move it there.')],
  /* A folder's colour and its pin. Drive's words. */
  colour: ['Colour', 'Couleur', todoPt('Colour')],
  folderColour: ['Folder colour', 'Couleur du dossier', todoPt('Folder colour')],
  colourFor: [(name: string) => `Colour of ${name}`, (name: string) => `Couleur de ${name}`, todoPt((name: string) => `Colour of ${name}`)],
  defaultColour: ['Default', 'Par défaut', todoPt('Default')],

  /* A file on its way up. */
  tryAgain: ['Try again', 'Réessayer', todoPt('Try again')],
  finishing: ['Finishing…', 'Finalisation…', todoPt('Finishing…')],
  sentOf: [
    (percent: number, size: string) => `${percent}% of ${size}`,
    (percent: number, size: string) => `${percent} % de ${size}`,
    todoPt((percent: number, size: string) => `${percent}% of ${size}`),
  ],
  dismiss: ['Dismiss', 'Fermer', todoPt('Dismiss')],
  stopUploading: ['Stop uploading', 'Arrêter l’importation', todoPt('Stop uploading')],
})
