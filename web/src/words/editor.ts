import { say, todoPt } from '../data/words.js'

/** The body being written: its blocks, its bars and the files in it — `ui/Editor.tsx`. */
export const EDITOR = say({
  /* A file in the body. */
  uploading: [
    (percent: number) => `Uploading · ${percent}%`,
    (percent: number) => `Importation · ${percent} %`,
    todoPt((percent: number) => `Uploading · ${percent}%`),
  ],
  downloadName: [
    (name: string) => `Download ${name}`,
    (name: string) => `Télécharger ${name}`,
    todoPt((name: string) => `Download ${name}`),
  ],
  download: ['Download', 'Télécharger', todoPt('Download')],
  removeName: [(name: string) => `Remove ${name}`, (name: string) => `Retirer ${name}`, todoPt((name: string) => `Remove ${name}`)],
  remove: ['Remove', 'Retirer', todoPt('Remove')],
  openName: [(name: string) => `Open ${name}`, (name: string) => `Ouvrir ${name}`, todoPt((name: string) => `Open ${name}`)],
  open: ['Open', 'Ouvrir', todoPt('Open')],

  /* Files held over the screen a body is on — `docs/specs/drop-files.md`. */
  dropIntoPost: ['Drop to add to the announcement', 'Déposez pour ajouter à l’annonce', todoPt('Drop to add to the announcement')],
  dropIntoDescription: [
    'Drop to add to the description',
    'Déposez pour ajouter à la description',
    todoPt('Drop to add to the description'),
  ],
  dropIntoDocument: ['Drop to add to the document', 'Déposez pour ajouter au document', todoPt('Drop to add to the document')],

  /* The blocks `/` and `+` offer. What is typed after the slash narrows
     them by these words. */
  heading: ['Heading', 'Titre', todoPt('Heading')],
  subheading: ['Subheading', 'Sous-titre', todoPt('Subheading')],
  bulletedList: ['Bulleted list', 'Liste à puces', todoPt('Bulleted list')],
  numberedList: ['Numbered list', 'Liste numérotée', todoPt('Numbered list')],
  quote: ['Quote', 'Citation', todoPt('Quote')],
  codeBlock: ['Code block', 'Bloc de code', todoPt('Code block')],
  /* A formula in LaTeX, drawn. The a word;
     `formulaFind` is what else typed after the slash finds it. */
  formula: ['Formula', 'Formule', todoPt('Formula')],
  formulaFind: ['math equation LaTeX', 'maths équation LaTeX', todoPt('math equation LaTeX')],
  divider: ['Divider', 'Séparateur', todoPt('Divider')],
  table: ['Table', 'Tableau', todoPt('Table')],
  link: ['Link', 'Lien', todoPt('Link')],
  pictureOrFile: ['Picture or file', 'Image ou fichier', todoPt('Picture or file')],
  /* A chip for a doc or a task of the project.
     Notion's "Link to page", with the chat's "doc"; the French a button's
     infinitive, as "Mentionner un document" is. `linkToFind` is what else
     typed after the slash finds it. */
  linkTo: ['Link to a doc or task', 'Lier un document ou une tâche', todoPt('Link to a doc or task')],
  linkToFind: ['page document mention', 'page lien mentionner', todoPt('page document mention')],
  /* Under # when nothing in the project matches what was typed. */
  noLinkable: ['No matching docs or tasks', 'Aucun document ni aucune tâche correspondant', todoPt('No matching docs or tasks')],
  /* Two blocks that stand out and fold away. The
     words Notion uses for them in each language. */
  callout: ['Callout', 'Encadré', todoPt('Callout')],
  toggle: ['Toggle', 'Bloc dépliant', todoPt('Toggle')],
  /* On the bar over chosen words.
     Google Docs' and Asana's French. */
  comment: ['Comment', 'Commenter', todoPt('Comment')],
  makeTask: ['Make a task', 'Créer une tâche', todoPt('Make a task')],
  /* The chip a line became. */
  makingTask: ['Making…', 'Création…', todoPt('Making…')],
  completeTask: ['Mark complete', 'Marquer comme terminée', todoPt('Mark complete')],
  reopenTask: ['Mark incomplete', 'Marquer comme non terminée', todoPt('Mark incomplete')],
  /* The first words of a task made from a document's line, before the document. */
  fromDocument: ['From', 'Depuis', todoPt('From')],
  /* A callout's emoji, pressed: its look. */
  calloutLook: ['Change the icon and colour', 'Changer l’icône et la couleur', todoPt('Change the icon and colour')],
  tones: ['Colour', 'Couleur', todoPt('Colour')],
  toneGrey: ['Grey', 'Gris', todoPt('Grey')],
  toneBlue: ['Blue', 'Bleu', todoPt('Blue')],
  toneGreen: ['Green', 'Vert', todoPt('Green')],
  toneYellow: ['Yellow', 'Jaune', todoPt('Yellow')],
  toneRed: ['Red', 'Rouge', todoPt('Red')],
  /* A toggle's own arrow, and what its empty first line says. */
  openToggle: ['Show what’s inside', 'Afficher le contenu', todoPt('Show what’s inside')],
  foldToggle: ['Hide what’s inside', 'Masquer le contenu', todoPt('Hide what’s inside')],
  toggleTitle: ['Toggle', 'Bloc dépliant', todoPt('Toggle')],
  toggleEmpty: ['Empty toggle. Write inside it.', 'Bloc dépliant vide. Écrivez à l’intérieur.', todoPt('Empty toggle. Write inside it.')],
  /* The headings beside a long document. */
  outline: ['On this page', 'Sur cette page', todoPt('On this page')],

  /* A table's own tools, on the bar over it and on a phone's dock. */
  addRow: ['Add a row', 'Ajouter une ligne', todoPt('Add a row')],
  addColumn: ['Add a column', 'Ajouter une colonne', todoPt('Add a column')],
  removeRow: ['Remove the row', 'Supprimer la ligne', todoPt('Remove the row')],
  removeColumn: ['Remove the column', 'Supprimer la colonne', todoPt('Remove the column')],
  deleteTable: ['Delete the table', 'Supprimer le tableau', todoPt('Delete the table')],
  headerRow: ['Header row', 'Ligne d’en-tête', todoPt('Header row')],
  header: ['Header', 'En-tête', todoPt('Header')],
  plusRow: ['+ Row', '+ Ligne', todoPt('+ Row')],
  plusColumn: ['+ Column', '+ Colonne', todoPt('+ Column')],
  minusRow: ['− Row', '− Ligne', todoPt('− Row')],
  minusColumn: ['− Column', '− Colonne', todoPt('− Column')],
  /* The same on the phone's dock, where there is less room. */
  plusRowShort: ['+Row', '+Ligne', todoPt('+Row')],
  plusColShort: ['+Col', '+Col', todoPt('+Col')],
  minusRowShort: ['−Row', '−Ligne', todoPt('−Row')],
  minusColShort: ['−Col', '−Col', todoPt('−Col')],

  /* The phone's dock. */
  back: ['Back', 'Retour', todoPt('Back')],
  text: ['Text', 'Texte', todoPt('Text')],
  styles: ['Styles', 'Styles', todoPt('Styles')],

  /* A link written over the words it goes on. */
  pasteLink: ['Paste or type a link', 'Collez ou saisissez un lien', todoPt('Paste or type a link')],
  removeLink: ['Remove link', 'Retirer le lien', todoPt('Remove link')],
  applyLink: ['Apply link', 'Appliquer le lien', todoPt('Apply link')],
  apply: ['Apply', 'Appliquer', todoPt('Apply')],
})
