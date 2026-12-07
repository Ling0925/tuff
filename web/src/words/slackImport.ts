import { one, say, todoPt } from '../data/words.js'

/**
 * Bringing a room's history from Slack — `ui/SlackImport.tsx`. The help
 * names Slack's own buttons, so its French is what Slack says in French.
 */
export const SLACK_IMPORT = say({
  noChannels: [
    'There are no channels in that export.',
    'Cette exportation ne contient aucun canal.',
    todoPt('There are no channels in that export.'),
  ],
  notAnExport: [
    'Couldn’t read this file as a Slack export. Use the .zip from Import & export data in Slack.',
    'Impossible de lire ce fichier comme une exportation Slack. Utilisez le .zip obtenu depuis Importer/Exporter des données dans Slack.',
    todoPt('Couldn’t read this file as a Slack export. Use the .zip from Import & export data in Slack.'),
  ],
  stopped: [
    'The import stopped partway. Messages that arrived are kept, but the rest can’t be added here.',
    'L’importation s’est arrêtée en cours de route. Les messages arrivés sont conservés, mais le reste ne peut pas être ajouté ici.',
    todoPt('The import stopped partway. Messages that arrived are kept, but the rest can’t be added here.'),
  ],
  /** Written into a message whose file Slack would not give. */
  attachedInSlack: [
    (name: string) => `Attached in Slack: ${name}`,
    (name: string) => `Joint dans Slack : ${name}`,
    todoPt((name: string) => `Attached in Slack: ${name}`),
  ],
  importFromSlack: ['Import from Slack', 'Importer depuis Slack', todoPt('Import from Slack')],
  howTo: ['How to export from Slack', 'Comment exporter depuis Slack', todoPt('How to export from Slack')],
  progress: [
    (done: number, of: number, what: 'files' | 'messages') => `${done} of ${of} ${what}`,
    (done: number, of: number, what: 'files' | 'messages') =>
      `${done} sur ${of} ${what === 'files' ? (one(of) ? 'fichier' : 'fichiers') : one(of) ? 'message' : 'messages'}`,
    todoPt((done: number, of: number, what: 'files' | 'messages') => `${done} of ${of} ${what}`),
  ],
  brings: [
    'Imports threads, names, times and files.',
    'Importe les fils de discussion, les noms, les heures et les fichiers.',
    todoPt('Imports threads, names, times and files.'),
  ],
  import: ['Import', 'Importer', todoPt('Import')],
  days: [
    (n: number) => (n === 1 ? '1 day' : `${n} days`),
    (n: number) => (one(n) ? `${n} jour` : `${n} jours`),
    todoPt((n: number) => (n === 1 ? '1 day' : `${n} days`)),
  ],
  gotIt: ['Got it', 'Compris', todoPt('Got it')],
  freePlan: [
    'A standard export includes public channels only. Private channels and direct messages need a paid Slack plan and Slack’s approval to export all conversations. On Slack’s free plan, the export covers the last 90 days of messages and files.',
    'Une exportation standard ne comprend que les canaux publics. Les canaux privés et les messages directs nécessitent un forfait Slack payant et l’accord de Slack pour exporter toutes les conversations. Avec le forfait gratuit de Slack, l’exportation couvre les 90 derniers jours de messages et de fichiers.',
    todoPt(
      'A standard export includes public channels only. Private channels and direct messages need a paid Slack plan and Slack’s approval to export all conversations. On Slack’s free plan, the export covers the last 90 days of messages and files.',
    ),
  ],

  /* The steps, and Slack's screens as they are drawn in them. */
  step1: ['Open workspace settings', 'Ouvrez les paramètres de l’espace de travail', todoPt('Open workspace settings')],
  step1Said: [
    'In Slack on a computer, click Admin in the sidebar, then Workspace settings. Only owners and admins of the Slack workspace can do this.',
    'Dans Slack sur un ordinateur, cliquez sur Admin dans la barre latérale, puis sur Paramètres de l’espace de travail. Seuls les propriétaires et les administrateurs de l’espace de travail Slack peuvent le faire.',
    todoPt(
      'In Slack on a computer, click Admin in the sidebar, then Workspace settings. Only owners and admins of the Slack workspace can do this.',
    ),
  ],
  home: ['Home', 'Accueil', todoPt('Home')],
  dms: ['DMs', 'Messages', todoPt('DMs')],
  admin: ['Admin', 'Admin', todoPt('Admin')],
  manageMembers: ['Manage members', 'Gérer les membres', todoPt('Manage members')],
  workspaceSettings: ['Workspace settings', 'Paramètres de l’espace de travail', todoPt('Workspace settings')],
  billing: ['Billing', 'Facturation', todoPt('Billing')],
  step2: ['Security → Import & export data', 'Sécurité → Importer/Exporter des données', todoPt('Security → Import & export data')],
  step2Said: [
    'Workspace settings opens in your browser. Open the Security tab and click Import & export data.',
    'Les paramètres de l’espace de travail s’ouvrent dans votre navigateur. Ouvrez l’onglet Sécurité et cliquez sur Importer/Exporter des données.',
    todoPt('Workspace settings opens in your browser. Open the Security tab and click Import & export data.'),
  ],
  settings: ['Settings', 'Paramètres', todoPt('Settings')],
  security: ['Security', 'Sécurité', todoPt('Security')],
  permissions: ['Permissions', 'Autorisations', todoPt('Permissions')],
  authentication: ['Authentication', 'Authentification', todoPt('Authentication')],
  importExport: ['Import & export data', 'Importer/Exporter des données', todoPt('Import & export data')],
  step3: [
    'Choose dates and click Start Export',
    'Choisissez les dates et cliquez sur Démarrer l’exportation',
    todoPt('Choose dates and click Start Export'),
  ],
  step3Said: [
    'On the Export tab, choose a date range or keep Entire history, then click Start Export. Slack creates the file in the background.',
    'Dans l’onglet Exporter, choisissez une plage de dates ou gardez Tout l’historique, puis cliquez sur Démarrer l’exportation. Slack crée le fichier en arrière-plan.',
    todoPt(
      'On the Export tab, choose a date range or keep Entire history, then click Start Export. Slack creates the file in the background.',
    ),
  ],
  export: ['Export', 'Exporter', todoPt('Export')],
  dateRange: [
    'Export date range: Entire history ▾',
    'Plage de dates d’exportation : Tout l’historique ▾',
    todoPt('Export date range: Entire history ▾'),
  ],
  startExport: ['Start Export', 'Démarrer l’exportation', todoPt('Start Export')],
  step4: ['Download the .zip', 'Téléchargez le .zip', todoPt('Download the .zip')],
  step4Said: [
    'Slack emails you when it’s ready. Open the link in the email and click Ready for download to save the .zip.',
    'Slack vous envoie un e-mail quand il est prêt. Ouvrez le lien de l’e-mail et cliquez sur Prêt pour le téléchargement pour enregistrer le .zip.',
    todoPt('Slack emails you when it’s ready. Open the link in the email and click Ready for download to save the .zip.'),
  ],
  exportReady: ['✉ Your Slack export is ready', '✉ Votre exportation Slack est prête', todoPt('✉ Your Slack export is ready')],
  workspaceExport: ['Workspace export · .zip', 'Exportation de l’espace de travail · .zip', todoPt('Workspace export · .zip')],
  readyForDownload: ['Ready for download', 'Prêt pour le téléchargement', todoPt('Ready for download')],
  step5: ['Import it here', 'Importez-le ici', todoPt('Import it here')],
  step5Said: [
    'Back here, click Import from Slack, choose the .zip, select the channel and click Import.',
    'De retour ici, cliquez sur Importer depuis Slack, choisissez le .zip, sélectionnez le canal et cliquez sur Importer.',
    todoPt('Back here, click Import from Slack, choose the .zip, select the channel and click Import.'),
  ],
  exampleChannel: ['◉ #general · 120 days', '◉ #general · 120 jours', todoPt('◉ #general · 120 days')],
})
