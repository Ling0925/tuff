import { say, todoPt } from '../data/words.js'

/** A code block's bar: its language, how it is drawn, and Copy. */
export const CODE = say({
  /* The language list's first answer: the highlighter guesses. */
  autoDetect: ['Auto detect', 'Détection automatique', todoPt('Auto detect')],
  /* What the language button is, for a screen reader. */
  language: ['Language', 'Langage', todoPt('Language')],
  /* The sliders: how the block is drawn. VS Code's French for both. */
  options: ['Display options', 'Options d’affichage', todoPt('Display options')],
  wrapLines: ['Wrap lines', 'Retour à la ligne automatique', todoPt('Wrap lines')],
  lineNumbers: ['Show line numbers', 'Afficher les numéros de ligne', todoPt('Show line numbers')],
  copy: ['Copy', 'Copier', todoPt('Copy')],
  copied: ['Copied', 'Copié', todoPt('Copied')],
  remove: ['Remove code block', 'Retirer le bloc de code', todoPt('Remove code block')],
  /* A Mermaid block: drawn as its diagram, or shown as the code it is
     written in. GitHub's and Notion's words for the two. */
  show: ['Show as', 'Afficher en tant que', todoPt('Show as')],
  diagram: ['Diagram', 'Diagramme', todoPt('Diagram')],
  source: ['Code', 'Code', todoPt('Code')],
  /* Under a diagram that can't be drawn, before what Mermaid said. */
  broken: ["Couldn't draw this diagram.", 'Impossible d’afficher ce diagramme.', todoPt("Couldn't draw this diagram.")],
  /* A diagram's bar, as icons: each one's tooltip and what a screen
     reader hears. Show code is one button that stays down while the code
     is shown. */
  showCode: ['Show code', 'Afficher le code', todoPt('Show code')],
  expand: ['Expand', 'Agrandir', todoPt('Expand')],
  comment: ['Comment', 'Commenter', todoPt('Comment')],
  removeDiagram: ['Remove diagram', 'Retirer le diagramme', todoPt('Remove diagram')],
  /* The preview over the window: zoom, the code beside it, and how it is. */
  zoomIn: ['Zoom in', 'Zoom avant', todoPt('Zoom in')],
  zoomOut: ['Zoom out', 'Zoom arrière', todoPt('Zoom out')],
  fit: ['Fit to window', 'Ajuster à la fenêtre', todoPt('Fit to window')],
  zoom: ['Zoom', 'Zoom', todoPt('Zoom')],
  close: ['Close', 'Fermer', todoPt('Close')],
  diagramCode: ['Diagram code', 'Code du diagramme', todoPt('Diagram code')],
  noErrors: ['No errors', 'Aucune erreur', todoPt('No errors')],
  /* A formula block: its bar, and the line under
     one KaTeX can't read, before what KaTeX said. */
  formula: ['Formula', 'Formule', todoPt('Formula')],
  removeFormula: ['Remove formula', 'Retirer la formule', todoPt('Remove formula')],
  formulaBroken: ["Couldn't show this formula.", 'Impossible d’afficher cette formule.', todoPt("Couldn't show this formula.")],
})

/*
 * The languages by the names their own projects give them — the same in
 * French, but for the one that is not a language.
 */
export const LANGUAGE_NAMES = say({
  bash: ['Bash', 'Bash', todoPt('Bash')],
  c: ['C', 'C', todoPt('C')],
  cpp: ['C++', 'C++', todoPt('C++')],
  csharp: ['C#', 'C#', todoPt('C#')],
  css: ['CSS', 'CSS', todoPt('CSS')],
  diff: ['Diff', 'Diff', todoPt('Diff')],
  go: ['Go', 'Go', todoPt('Go')],
  graphql: ['GraphQL', 'GraphQL', todoPt('GraphQL')],
  html: ['HTML', 'HTML', todoPt('HTML')],
  ini: ['INI', 'INI', todoPt('INI')],
  java: ['Java', 'Java', todoPt('Java')],
  javascript: ['JavaScript', 'JavaScript', todoPt('JavaScript')],
  json: ['JSON', 'JSON', todoPt('JSON')],
  kotlin: ['Kotlin', 'Kotlin', todoPt('Kotlin')],
  less: ['Less', 'Less', todoPt('Less')],
  lua: ['Lua', 'Lua', todoPt('Lua')],
  makefile: ['Makefile', 'Makefile', todoPt('Makefile')],
  markdown: ['Markdown', 'Markdown', todoPt('Markdown')],
  mermaid: ['Mermaid', 'Mermaid', todoPt('Mermaid')],
  math: ['Formula', 'Formule', todoPt('Formula')],
  objectivec: ['Objective-C', 'Objective-C', todoPt('Objective-C')],
  perl: ['Perl', 'Perl', todoPt('Perl')],
  php: ['PHP', 'PHP', todoPt('PHP')],
  plaintext: ['Plain text', 'Texte brut', todoPt('Plain text')],
  python: ['Python', 'Python', todoPt('Python')],
  r: ['R', 'R', todoPt('R')],
  ruby: ['Ruby', 'Ruby', todoPt('Ruby')],
  rust: ['Rust', 'Rust', todoPt('Rust')],
  scss: ['SCSS', 'SCSS', todoPt('SCSS')],
  sh: ['Shell', 'Shell', todoPt('Shell')],
  sql: ['SQL', 'SQL', todoPt('SQL')],
  swift: ['Swift', 'Swift', todoPt('Swift')],
  toml: ['TOML', 'TOML', todoPt('TOML')],
  typescript: ['TypeScript', 'TypeScript', todoPt('TypeScript')],
  vbnet: ['Visual Basic .NET', 'Visual Basic .NET', todoPt('Visual Basic .NET')],
  xml: ['XML', 'XML', todoPt('XML')],
  yaml: ['YAML', 'YAML', todoPt('YAML')],
})
