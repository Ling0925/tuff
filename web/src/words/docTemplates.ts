import { say, todoPt } from '../data/words.js'

/**
 * Starting a document from a shape, and saving one as a shape.
 * The words inside the four built in are
 * the shared schema's (`DOC_TEMPLATES`), in both languages; these are what
 * the screen calls them. "Template" and "modèle", as Notion and Google Docs
 * say it in each language.
 */
export const DOC_TEMPLATE = say({
  templates: ['Templates', 'Modèles', todoPt('Templates')],
  template: ['Template', 'Modèle', todoPt('Template')],
  /* The four built in, as the menu names them. */
  brief: ['Brief', 'Brief', todoPt('Brief')],
  meeting: ['Meeting notes', 'Compte rendu', todoPt('Meeting notes')],
  spec: ['Spec', 'Spécification', todoPt('Spec')],
  report: ['Client report', 'Rapport client', todoPt('Client report')],
  /* One saved by somebody here, and the project it lives in. */
  inProject: [(name: string) => `In ${name}`, (name: string) => `Dans ${name}`, todoPt((name: string) => `In ${name}`)],
  /* On a document's ⋯. */
  saveAsTemplate: ['Save as template', 'Enregistrer comme modèle', todoPt('Save as template')],
  savedAsTemplate: ['Saved as a template', 'Enregistré comme modèle', todoPt('Saved as a template')],
  noLongerTemplate: ['No longer a template', 'Ne sert plus de modèle', todoPt('No longer a template')],
  couldNotSave: ['Couldn’t save it as a template', 'Impossible de l’enregistrer comme modèle', todoPt('Couldn’t save it as a template')],
})
