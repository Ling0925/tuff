import { say } from '../data/words.js'

/** The body being written: its blocks, its bars and the files in it — `ui/Editor.tsx`. */
export const EDITOR = say({
  /* A file in the body. */
  uploading: [
    (percent: number) => `Uploading · ${percent}%`,
    (percent: number) => `Importation · ${percent} %`,
    (percent: number) => `Enviando · ${percent}%`,
    (percent: number) => `上传中 · ${percent}%`,
  ],
  downloadName: [
    (name: string) => `Download ${name}`,
    (name: string) => `Télécharger ${name}`,
    (name: string) => `Baixar ${name}`,
    (name: string) => `下载 ${name}`,
  ],
  download: ['Download', 'Télécharger', 'Baixar', '下载'],
  removeName: [
    (name: string) => `Remove ${name}`,
    (name: string) => `Retirer ${name}`,
    (name: string) => `Remover ${name}`,
    (name: string) => `移除 ${name}`,
  ],
  remove: ['Remove', 'Retirer', 'Remover', '移除'],
  openName: [
    (name: string) => `Open ${name}`,
    (name: string) => `Ouvrir ${name}`,
    (name: string) => `Abrir ${name}`,
    (name: string) => `打开 ${name}`,
  ],
  open: ['Open', 'Ouvrir', 'Abrir', '打开'],

  /* Files held over the screen a body is on — `docs/specs/drop-files.md`. */
  dropIntoPost: [
    'Drop to add to the announcement',
    'Déposez pour ajouter à l’annonce',
    'Solte para adicionar ao comunicado',
    '拖放以添加到公告',
  ],
  dropIntoDescription: [
    'Drop to add to the description',
    'Déposez pour ajouter à la description',
    'Solte para adicionar à descrição',
    '拖放以添加到描述',
  ],
  dropIntoDocument: [
    'Drop to add to the document',
    'Déposez pour ajouter au document',
    'Solte para adicionar ao documento',
    '拖放以添加到文档',
  ],

  /* The blocks `/` and `+` offer. What is typed after the slash narrows
     them by these words. */
  heading: ['Heading', 'Titre', 'Título', '标题'],
  subheading: ['Subheading', 'Sous-titre', 'Subtítulo', '副标题'],
  bulletedList: ['Bulleted list', 'Liste à puces', 'Lista com marcadores', '项目符号列表'],
  numberedList: ['Numbered list', 'Liste numérotée', 'Lista numerada', '编号列表'],
  quote: ['Quote', 'Citation', 'Citação', '引用'],
  codeBlock: ['Code block', 'Bloc de code', 'Bloco de código', '代码块'],
  /* A formula in LaTeX, drawn. The a word;
     `formulaFind` is what else typed after the slash finds it. */
  formula: ['Formula', 'Formule', 'Fórmula', 'Fórmula'],
  formulaFind: [
    'math equation LaTeX',
    'maths équation LaTeX',
    'matemática equação fórmula LaTeX math',
    'matemática equação fórmula LaTeX math',
  ],
  divider: ['Divider', 'Séparateur', 'Divisor', '分隔线'],
  table: ['Table', 'Tableau', 'Tabela', '表格'],
  link: ['Link', 'Lien', 'Link', '链接'],
  pictureOrFile: ['Picture or file', 'Image ou fichier', 'Imagem ou arquivo', '图片或文件'],
  /* A chip for a doc or a task of the project.
     Notion's "Link to page", with the chat's "doc"; the French a button's
     infinitive, as "Mentionner un document" is. `linkToFind` is what else
     typed after the slash finds it. */
  linkTo: ['Link to a doc or task', 'Lier un document ou une tâche', 'Link para um documento ou tarefa', '链接到文档或任务'],
  linkToFind: ['page document mention', 'page lien mentionner', 'página documento link menção', '页面 文档 任务 提及 链接'],
  /* Under # when nothing in the project matches what was typed. */
  noLinkable: [
    'No matching docs or tasks',
    'Aucun document ni aucune tâche correspondant',
    'Nenhum documento ou tarefa correspondente',
    '没有匹配的文档或任务',
  ],
  /* Two blocks that stand out and fold away. The
     words Notion uses for them in each language. */
  callout: ['Callout', 'Encadré', 'Destaque', '提示框'],
  toggle: ['Toggle', 'Bloc dépliant', 'Bloco recolhível', '折叠块'],
  /* On the bar over chosen words.
     Google Docs' and Asana's French. */
  comment: ['Comment', 'Commenter', 'Comentar', '评论'],
  makeTask: ['Make a task', 'Créer une tâche', 'Criar uma tarefa', '创建任务'],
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
  makingTask: ['Making…', 'Création…', 'Criando…', '创建中…'],
  completeTask: ['Mark complete', 'Marquer comme terminée', 'Marcar como concluída', '标记为完成'],
  reopenTask: ['Mark incomplete', 'Marquer comme non terminée', 'Marcar como não concluída', '标记为未完成'],
  /* The first words of a task made from a document's line, before the document. */
  fromDocument: ['From', 'Depuis', 'De', '来源'],
  /* A callout's emoji, pressed: its look. */
  calloutLook: ['Change the icon and colour', 'Changer l’icône et la couleur', 'Alterar o ícone e a cor', '更改图标和颜色'],
  tones: ['Colour', 'Couleur', 'Cor', '颜色'],
  toneGrey: ['Grey', 'Gris', 'Cinza', '灰色'],
  toneBlue: ['Blue', 'Bleu', 'Azul', '蓝色'],
  toneGreen: ['Green', 'Vert', 'Verde', '绿色'],
  toneYellow: ['Yellow', 'Jaune', 'Amarelo', '黄色'],
  toneRed: ['Red', 'Rouge', 'Vermelho', '红色'],
  /* A toggle's own arrow, and what its empty first line says. */
  openToggle: ['Show what’s inside', 'Afficher le contenu', 'Mostrar o conteúdo', '显示内容'],
  foldToggle: ['Hide what’s inside', 'Masquer le contenu', 'Ocultar o conteúdo', '隐藏内容'],
  toggleTitle: ['Toggle', 'Bloc dépliant', 'Bloco recolhível', '折叠块'],
  toggleEmpty: [
    'Empty toggle. Write inside it.',
    'Bloc dépliant vide. Écrivez à l’intérieur.',
    'Bloco recolhível vazio. Escreva dentro dele.',
    '空折叠块。在里面书写。',
  ],
  /* The headings beside a long document. */
  outline: ['On this page', 'Sur cette page', 'Nesta página', '本页内容'],

  /* A table's own tools, on the bar over it and on a phone's dock. */
  addRow: ['Add a row', 'Ajouter une ligne', 'Adicionar uma linha', '添加行'],
  addColumn: ['Add a column', 'Ajouter une colonne', 'Adicionar uma coluna', '添加列'],
  removeRow: ['Remove the row', 'Supprimer la ligne', 'Remover a linha', '删除行'],
  removeColumn: ['Remove the column', 'Supprimer la colonne', 'Remover a coluna', '删除列'],
  deleteTable: ['Delete the table', 'Supprimer le tableau', 'Excluir a tabela', '删除表格'],
  headerRow: ['Header row', 'Ligne d’en-tête', 'Linha de cabeçalho', '表头行'],
  header: ['Header', 'En-tête', 'Cabeçalho', '表头'],
  plusRow: ['+ Row', '+ Ligne', '+ Linha', '+ 行'],
  plusColumn: ['+ Column', '+ Colonne', '+ Coluna', '+ 列'],
  minusRow: ['− Row', '− Ligne', '− Linha', '− 行'],
  minusColumn: ['− Column', '− Colonne', '− Coluna', '− 列'],
  /* The same on the phone's dock, where there is less room. */
  plusRowShort: ['+Row', '+Ligne', '+Linha', '+行'],
  plusColShort: ['+Col', '+Col', '+Col', '+列'],
  minusRowShort: ['−Row', '−Ligne', '−Linha', '−行'],
  minusColShort: ['−Col', '−Col', '−Col', '−列'],

  /* The phone's dock. */
  back: ['Back', 'Retour', 'Voltar', '返回'],
  text: ['Text', 'Texte', 'Texto', '文本'],
  styles: ['Styles', 'Styles', 'Estilos', '样式'],

  /* A link written over the words it goes on. */
  pasteLink: ['Paste or type a link', 'Collez ou saisissez un lien', 'Cole ou digite um link', '粘贴或输入链接'],
  removeLink: ['Remove link', 'Retirer le lien', 'Remover link', '移除链接'],
  applyLink: ['Apply link', 'Appliquer le lien', 'Aplicar link', '应用链接'],
  apply: ['Apply', 'Appliquer', 'Aplicar', '应用'],
})
