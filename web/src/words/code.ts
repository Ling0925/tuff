import { say } from '../data/words.js'

/** A code block's bar: its language, how it is drawn, and Copy. */
export const CODE = say({
  /* The language list's first answer: the highlighter guesses. */
  autoDetect: ['Auto detect', 'Détection automatique'],
  /* What the language button is, for a screen reader. */
  language: ['Language', 'Langage'],
  /* The sliders: how the block is drawn. VS Code's French for both. */
  options: ['Display options', 'Options d’affichage'],
  wrapLines: ['Wrap lines', 'Retour à la ligne automatique'],
  lineNumbers: ['Show line numbers', 'Afficher les numéros de ligne'],
  copy: ['Copy', 'Copier'],
  copied: ['Copied', 'Copié'],
  remove: ['Remove code block', 'Retirer le bloc de code'],
  /* A Mermaid block: drawn as its diagram, or shown as the code it is
     written in. GitHub's and Notion's words for the two. */
  show: ['Show as', 'Afficher en tant que'],
  diagram: ['Diagram', 'Diagramme'],
  source: ['Code', 'Code'],
  /* Under a diagram that can't be drawn, before what Mermaid said. */
  broken: ["Couldn't draw this diagram.", 'Impossible d’afficher ce diagramme.'],
  /* A diagram's bar, as icons: each one's tooltip and what a screen
     reader hears. Show code is one button that stays down while the code
     is shown. */
  showCode: ['Show code', 'Afficher le code'],
  expand: ['Expand', 'Agrandir'],
  comment: ['Comment', 'Commenter'],
  removeDiagram: ['Remove diagram', 'Retirer le diagramme'],
  /* The preview over the window: zoom, the code beside it, and how it is. */
  zoomIn: ['Zoom in', 'Zoom avant'],
  zoomOut: ['Zoom out', 'Zoom arrière'],
  fit: ['Fit to window', 'Ajuster à la fenêtre'],
  zoom: ['Zoom', 'Zoom'],
  close: ['Close', 'Fermer'],
  diagramCode: ['Diagram code', 'Code du diagramme'],
  noErrors: ['No errors', 'Aucune erreur'],
  /* A formula block: its bar, and the line under
     one KaTeX can't read, before what KaTeX said. */
  formula: ['Formula', 'Formule'],
  removeFormula: ['Remove formula', 'Retirer la formule'],
  formulaBroken: ["Couldn't show this formula.", 'Impossible d’afficher cette formule.'],
})

/*
 * The languages by the names their own projects give them — the same in
 * French, but for the one that is not a language.
 */
export const LANGUAGE_NAMES = say({
  bash: ['Bash', 'Bash'],
  c: ['C', 'C'],
  cpp: ['C++', 'C++'],
  csharp: ['C#', 'C#'],
  css: ['CSS', 'CSS'],
  diff: ['Diff', 'Diff'],
  go: ['Go', 'Go'],
  graphql: ['GraphQL', 'GraphQL'],
  html: ['HTML', 'HTML'],
  ini: ['INI', 'INI'],
  java: ['Java', 'Java'],
  javascript: ['JavaScript', 'JavaScript'],
  json: ['JSON', 'JSON'],
  kotlin: ['Kotlin', 'Kotlin'],
  less: ['Less', 'Less'],
  lua: ['Lua', 'Lua'],
  makefile: ['Makefile', 'Makefile'],
  markdown: ['Markdown', 'Markdown'],
  mermaid: ['Mermaid', 'Mermaid'],
  math: ['Formula', 'Formule'],
  objectivec: ['Objective-C', 'Objective-C'],
  perl: ['Perl', 'Perl'],
  php: ['PHP', 'PHP'],
  plaintext: ['Plain text', 'Texte brut'],
  python: ['Python', 'Python'],
  r: ['R', 'R'],
  ruby: ['Ruby', 'Ruby'],
  rust: ['Rust', 'Rust'],
  scss: ['SCSS', 'SCSS'],
  sh: ['Shell', 'Shell'],
  sql: ['SQL', 'SQL'],
  swift: ['Swift', 'Swift'],
  toml: ['TOML', 'TOML'],
  typescript: ['TypeScript', 'TypeScript'],
  vbnet: ['Visual Basic .NET', 'Visual Basic .NET'],
  xml: ['XML', 'XML'],
  yaml: ['YAML', 'YAML'],
})
