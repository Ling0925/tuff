import { say } from '../data/words.js'

/** The body being written: its blocks, its bars and the files in it — `ui/Editor.tsx`. */
export const EDITOR = say({
  /* A file in the body. */
  uploading: [
    (percent: number) => `Uploading · ${percent}%`,
    (percent: number) => `Importation · ${percent} %`,
    (percent: number) => `Enviando · ${percent}%`,
  ],
  downloadName: [(name: string) => `Download ${name}`, (name: string) => `Télécharger ${name}`, (name: string) => `Baixar ${name}`],
  download: ['Download', 'Télécharger', 'Baixar'],
  removeName: [(name: string) => `Remove ${name}`, (name: string) => `Retirer ${name}`, (name: string) => `Remover ${name}`],
  remove: ['Remove', 'Retirer', 'Remover'],
  openName: [(name: string) => `Open ${name}`, (name: string) => `Ouvrir ${name}`, (name: string) => `Abrir ${name}`],
  open: ['Open', 'Ouvrir', 'Abrir'],

  /* Files held over the screen a body is on — `docs/specs/drop-files.md`. */
  dropIntoPost: ['Drop to add to the announcement', 'Déposez pour ajouter à l’annonce', 'Solte para adicionar ao comunicado'],
  dropIntoDescription: ['Drop to add to the description', 'Déposez pour ajouter à la description', 'Solte para adicionar à descrição'],
  dropIntoDocument: ['Drop to add to the document', 'Déposez pour ajouter au document', 'Solte para adicionar ao documento'],

  /* The blocks `/` and `+` offer. What is typed after the slash narrows
     them by these words. */
  heading: ['Heading', 'Titre', 'Título'],
  subheading: ['Subheading', 'Sous-titre', 'Subtítulo'],
  bulletedList: ['Bulleted list', 'Liste à puces', 'Lista com marcadores'],
  numberedList: ['Numbered list', 'Liste numérotée', 'Lista numerada'],
  quote: ['Quote', 'Citation', 'Citação'],
  codeBlock: ['Code block', 'Bloc de code', 'Bloco de código'],
  /* A formula in LaTeX, drawn. The a word;
     `formulaFind` is what else typed after the slash finds it. */
  formula: ['Formula', 'Formule', 'Fórmula'],
  formulaFind: ['math equation LaTeX', 'maths équation LaTeX', 'matemática equação fórmula LaTeX math'],
  divider: ['Divider', 'Séparateur', 'Divisor'],
  table: ['Table', 'Tableau', 'Tabela'],
  link: ['Link', 'Lien', 'Link'],
  pictureOrFile: ['Picture or file', 'Image ou fichier', 'Imagem ou arquivo'],
  /* A chip for a doc or a task of the project.
     Notion's "Link to page", with the chat's "doc"; the French a button's
     infinitive, as "Mentionner un document" is. `linkToFind` is what else
     typed after the slash finds it. */
  linkTo: ['Link to a doc or task', 'Lier un document ou une tâche', 'Link para um documento ou tarefa'],
  linkToFind: ['page document mention', 'page lien mentionner', 'página documento link menção'],
  /* Under # when nothing in the project matches what was typed. */
  noLinkable: ['No matching docs or tasks', 'Aucun document ni aucune tâche correspondant', 'Nenhum documento ou tarefa correspondente'],
  /* Two blocks that stand out and fold away. The
     words Notion uses for them in each language. */
  callout: ['Callout', 'Encadré', 'Destaque'],
  toggle: ['Toggle', 'Bloc dépliant', 'Bloco recolhível'],
  /* On the bar over chosen words.
     Google Docs' and Asana's French. */
  comment: ['Comment', 'Commenter', 'Comentar'],
  makeTask: ['Make a task', 'Créer une tâche', 'Criar uma tarefa'],
  /* A link to one paragraph or heading of a document.
     Notion's "Copy link to block" said with the
     block's own name; the bar's button says only what it does. */
  copyLink: ['Copy link', 'Copier le lien', 'Copiar link'],
  copyLineLink: ['Copy link to this line', 'Copier le lien vers cette ligne', 'Copiar link para esta linha'],
  copyParagraphLink: ['Copy link to this paragraph', 'Copier le lien vers ce paragraphe', 'Copiar link para este parágrafo'],
  copyHeadingLink: ['Copy link to this heading', 'Copier le lien vers ce titre', 'Copiar link para este título'],
  lineLinkCopied: ['Link copied', 'Lien copié', 'Link copiado'],
  lineLinkNotCopied: ['Couldn’t copy link', 'Impossible de copier le lien', 'Não foi possível copiar o link'],
  /* The chip a line became. */
  makingTask: ['Making…', 'Création…', 'Criando…'],
  completeTask: ['Mark complete', 'Marquer comme terminée', 'Marcar como concluída'],
  reopenTask: ['Mark incomplete', 'Marquer comme non terminée', 'Marcar como não concluída'],
  /* The first words of a task made from a document's line, before the document. */
  fromDocument: ['From', 'Depuis', 'De'],
  /* A callout's emoji, pressed: its look. */
  calloutLook: ['Change the icon and colour', 'Changer l’icône et la couleur', 'Alterar o ícone e a cor'],
  tones: ['Colour', 'Couleur', 'Cor'],
  toneGrey: ['Grey', 'Gris', 'Cinza'],
  toneBlue: ['Blue', 'Bleu', 'Azul'],
  toneGreen: ['Green', 'Vert', 'Verde'],
  toneYellow: ['Yellow', 'Jaune', 'Amarelo'],
  toneRed: ['Red', 'Rouge', 'Vermelho'],
  /* A toggle's own arrow, and what its empty first line says. */
  openToggle: ['Show what’s inside', 'Afficher le contenu', 'Mostrar o conteúdo'],
  foldToggle: ['Hide what’s inside', 'Masquer le contenu', 'Ocultar o conteúdo'],
  toggleTitle: ['Toggle', 'Bloc dépliant', 'Bloco recolhível'],
  toggleEmpty: [
    'Empty toggle. Write inside it.',
    'Bloc dépliant vide. Écrivez à l’intérieur.',
    'Bloco recolhível vazio. Escreva dentro dele.',
  ],
  /* The headings beside a long document. */
  outline: ['On this page', 'Sur cette page', 'Nesta página'],

  /* A table's own tools, on the bar over it and on a phone's dock. */
  addRow: ['Add a row', 'Ajouter une ligne', 'Adicionar uma linha'],
  addColumn: ['Add a column', 'Ajouter une colonne', 'Adicionar uma coluna'],
  removeRow: ['Remove the row', 'Supprimer la ligne', 'Remover a linha'],
  removeColumn: ['Remove the column', 'Supprimer la colonne', 'Remover a coluna'],
  deleteTable: ['Delete the table', 'Supprimer le tableau', 'Excluir a tabela'],
  headerRow: ['Header row', 'Ligne d’en-tête', 'Linha de cabeçalho'],
  header: ['Header', 'En-tête', 'Cabeçalho'],
  plusRow: ['+ Row', '+ Ligne', '+ Linha'],
  plusColumn: ['+ Column', '+ Colonne', '+ Coluna'],
  minusRow: ['− Row', '− Ligne', '− Linha'],
  minusColumn: ['− Column', '− Colonne', '− Coluna'],
  /* The same on the phone's dock, where there is less room. */
  plusRowShort: ['+Row', '+Ligne', '+Linha'],
  plusColShort: ['+Col', '+Col', '+Col'],
  minusRowShort: ['−Row', '−Ligne', '−Linha'],
  minusColShort: ['−Col', '−Col', '−Col'],

  /* The phone's dock. */
  back: ['Back', 'Retour', 'Voltar'],
  text: ['Text', 'Texte', 'Texto'],
  styles: ['Styles', 'Styles', 'Estilos'],

  /* A link written over the words it goes on. */
  pasteLink: ['Paste or type a link', 'Collez ou saisissez un lien', 'Cole ou digite um link'],
  removeLink: ['Remove link', 'Retirer le lien', 'Remover link'],
  applyLink: ['Apply link', 'Appliquer le lien', 'Aplicar link'],
  apply: ['Apply', 'Appliquer', 'Aplicar'],
})
