import { say } from '../data/words.js'

/** A code block's bar: its language, how it is drawn, and Copy. */
export const CODE = say({
  /* The language list's first answer: the highlighter guesses. */
  autoDetect: ['Auto detect', 'Détection automatique', 'Detectar automaticamente', '自动检测'],
  /* What the language button is, for a screen reader. */
  language: ['Language', 'Langage', 'Linguagem', '语言'],
  /* The sliders: how the block is drawn. VS Code's French for both. */
  options: ['Display options', 'Options d’affichage', 'Opções de exibição', '显示选项'],
  wrapLines: ['Wrap lines', 'Retour à la ligne automatique', 'Quebrar linhas', '自动换行'],
  lineNumbers: ['Show line numbers', 'Afficher les numéros de ligne', 'Mostrar números de linha', '显示行号'],
  copy: ['Copy', 'Copier', 'Copiar', '复制'],
  copied: ['Copied', 'Copié', 'Copiado', '已复制'],
  remove: ['Remove code block', 'Retirer le bloc de code', 'Remover bloco de código', '移除代码块'],
  /* A Mermaid block: drawn as its diagram, or shown as the code it is
     written in. GitHub's and Notion's words for the two. */
  show: ['Show as', 'Afficher en tant que', 'Mostrar como'],
  diagram: ['Diagram', 'Diagramme', 'Diagrama'],
  source: ['Code', 'Code', 'Código'],
  /* Under a diagram that can't be drawn, before what Mermaid said. */
  broken: ['Couldn’t draw this diagram.', 'Impossible d’afficher ce diagramme.', 'Não foi possível desenhar este diagrama.'],
  /* A diagram's bar, as icons: each one's tooltip and what a screen
     reader hears. Show code is one button that stays down while the code
     is shown. */
  showCode: ['Show code', 'Afficher le code', 'Mostrar código'],
  expand: ['Expand', 'Agrandir', 'Expandir'],
  comment: ['Comment', 'Commenter', 'Comentar'],
  removeDiagram: ['Remove diagram', 'Retirer le diagramme', 'Remover diagrama'],
  /* The preview over the window: zoom, the code beside it, and how it is. */
  zoomIn: ['Zoom in', 'Zoom avant', 'Ampliar'],
  zoomOut: ['Zoom out', 'Zoom arrière', 'Reduzir'],
  fit: ['Fit to window', 'Ajuster à la fenêtre', 'Ajustar à janela'],
  zoom: ['Zoom', 'Zoom', 'Zoom'],
  close: ['Close', 'Fermer', 'Fechar'],
  diagramCode: ['Diagram code', 'Code du diagramme', 'Código do diagrama'],
  noErrors: ['No errors', 'Aucune erreur', 'Nenhum erro'],
  /* A formula block: its bar, and the line under
     one KaTeX can't read, before what KaTeX said. */
  formula: ['Formula', 'Formule', 'Fórmula'],
  removeFormula: ['Remove formula', 'Retirer la formule', 'Remover fórmula'],
  formulaBroken: ['Couldn’t show this formula.', 'Impossible d’afficher cette formule.', 'Não foi possível mostrar esta fórmula.'],
})

/*
 * The languages by the names their own projects give them — the same in
 * French, but for the one that is not a language.
 */
export const LANGUAGE_NAMES = say({
  bash: ['Bash', 'Bash', 'Bash'],
  c: ['C', 'C', 'C'],
  cpp: ['C++', 'C++', 'C++'],
  csharp: ['C#', 'C#', 'C#'],
  css: ['CSS', 'CSS', 'CSS'],
  diff: ['Diff', 'Diff', 'Diff'],
  go: ['Go', 'Go', 'Go'],
  graphql: ['GraphQL', 'GraphQL', 'GraphQL'],
  html: ['HTML', 'HTML', 'HTML'],
  ini: ['INI', 'INI', 'INI'],
  java: ['Java', 'Java', 'Java'],
  javascript: ['JavaScript', 'JavaScript', 'JavaScript'],
  json: ['JSON', 'JSON', 'JSON'],
  kotlin: ['Kotlin', 'Kotlin', 'Kotlin'],
  less: ['Less', 'Less', 'Less'],
  lua: ['Lua', 'Lua', 'Lua'],
  makefile: ['Makefile', 'Makefile', 'Makefile'],
  markdown: ['Markdown', 'Markdown', 'Markdown'],
  mermaid: ['Mermaid', 'Mermaid', 'Mermaid'],
  math: ['Formula', 'Formule', 'Fórmula'],
  objectivec: ['Objective-C', 'Objective-C', 'Objective-C'],
  perl: ['Perl', 'Perl', 'Perl'],
  php: ['PHP', 'PHP', 'PHP'],
  plaintext: ['Plain text', 'Texte brut', 'Texto simples', '纯文本'],
  python: ['Python', 'Python', 'Python'],
  r: ['R', 'R', 'R'],
  ruby: ['Ruby', 'Ruby', 'Ruby'],
  rust: ['Rust', 'Rust', 'Rust'],
  scss: ['SCSS', 'SCSS', 'SCSS'],
  sh: ['Shell', 'Shell', 'Shell'],
  sql: ['SQL', 'SQL', 'SQL'],
  swift: ['Swift', 'Swift', 'Swift'],
  toml: ['TOML', 'TOML', 'TOML'],
  typescript: ['TypeScript', 'TypeScript', 'TypeScript'],
  vbnet: ['Visual Basic .NET', 'Visual Basic .NET', 'Visual Basic .NET'],
  xml: ['XML', 'XML', 'XML'],
  yaml: ['YAML', 'YAML', 'YAML'],
})
