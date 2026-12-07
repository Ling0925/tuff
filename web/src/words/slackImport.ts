import { one, say } from '../data/words.js'

/**
 * Bringing a room's history from Slack — `ui/SlackImport.tsx`. The help
 * names Slack's own buttons, so its French is what Slack says in French.
 */
export const SLACK_IMPORT = say({
  noChannels: ['There are no channels in that export.', 'Cette exportation ne contient aucun canal.', 'Não há canais nessa exportação.'],
  notAnExport: [
    'Couldn’t read this file as a Slack export. Use the .zip from Import & export data in Slack.',
    'Impossible de lire ce fichier comme une exportation Slack. Utilisez le .zip obtenu depuis Importer/Exporter des données dans Slack.',
    'Não foi possível ler este arquivo como uma exportação do Slack. Use o .zip de Importar/exportar dados no Slack.',
  ],
  stopped: [
    'The import stopped partway. Messages that arrived are kept, but the rest can’t be added here.',
    'L’importation s’est arrêtée en cours de route. Les messages arrivés sont conservés, mais le reste ne peut pas être ajouté ici.',
    'A importação parou no meio. As mensagens que chegaram foram mantidas, mas o restante não pode ser adicionado aqui.',
  ],
  /** Written into a message whose file Slack would not give. */
  attachedInSlack: [
    (name: string) => `Attached in Slack: ${name}`,
    (name: string) => `Joint dans Slack : ${name}`,
    (name: string) => `Anexado no Slack: ${name}`,
  ],
  importFromSlack: ['Import from Slack', 'Importer depuis Slack', 'Importar do Slack'],
  howTo: ['How to export from Slack', 'Comment exporter depuis Slack', 'Como exportar do Slack'],
  progress: [
    (done: number, of: number, what: 'files' | 'messages') => `${done} of ${of} ${what}`,
    (done: number, of: number, what: 'files' | 'messages') =>
      `${done} sur ${of} ${what === 'files' ? (one(of) ? 'fichier' : 'fichiers') : one(of) ? 'message' : 'messages'}`,
    (done: number, of: number, what: 'files' | 'messages') =>
      `${done} de ${of} ${what === 'files' ? (one(of) ? 'arquivo' : 'arquivos') : one(of) ? 'mensagem' : 'mensagens'}`,
  ],
  brings: [
    'Imports threads, names, times and files.',
    'Importe les fils de discussion, les noms, les heures et les fichiers.',
    'Importa tópicos, nomes, horários e arquivos.',
  ],
  import: ['Import', 'Importer', 'Importar'],
  days: [
    (n: number) => (n === 1 ? '1 day' : `${n} days`),
    (n: number) => (one(n) ? `${n} jour` : `${n} jours`),
    (n: number) => (one(n) ? `${n} dia` : `${n} dias`),
  ],
  gotIt: ['Got it', 'Compris', 'Entendi'],
  freePlan: [
    'A standard export includes public channels only. Private channels and direct messages need a paid Slack plan and Slack’s approval to export all conversations. On Slack’s free plan, the export covers the last 90 days of messages and files.',
    'Une exportation standard ne comprend que les canaux publics. Les canaux privés et les messages directs nécessitent un forfait Slack payant et l’accord de Slack pour exporter toutes les conversations. Avec le forfait gratuit de Slack, l’exportation couvre les 90 derniers jours de messages et de fichiers.',
    'Uma exportação padrão inclui só os canais públicos. Canais privados e mensagens diretas exigem um plano pago do Slack e a aprovação do Slack para exportar todas as conversas. No plano gratuito do Slack, a exportação cobre os últimos 90 dias de mensagens e arquivos.',
  ],

  /* The steps, and Slack's screens as they are drawn in them. */
  step1: ['Open workspace settings', 'Ouvrez les paramètres de l’espace de travail', 'Abra as configurações do espaço de trabalho'],
  step1Said: [
    'In Slack on a computer, click Admin in the sidebar, then Workspace settings. Only owners and admins of the Slack workspace can do this.',
    'Dans Slack sur un ordinateur, cliquez sur Admin dans la barre latérale, puis sur Paramètres de l’espace de travail. Seuls les propriétaires et les administrateurs de l’espace de travail Slack peuvent le faire.',
    'No Slack, em um computador, clique em Admin na barra lateral e depois em Configurações do espaço de trabalho. Só proprietários e administradores do espaço de trabalho do Slack podem fazer isso.',
  ],
  home: ['Home', 'Accueil', 'Início'],
  dms: ['DMs', 'Messages', 'DMs'],
  admin: ['Admin', 'Admin', 'Admin'],
  manageMembers: ['Manage members', 'Gérer les membres', 'Gerenciar membros'],
  workspaceSettings: ['Workspace settings', 'Paramètres de l’espace de travail', 'Configurações do espaço de trabalho'],
  billing: ['Billing', 'Facturation', 'Faturamento'],
  step2: ['Security → Import & export data', 'Sécurité → Importer/Exporter des données', 'Segurança → Importar/exportar dados'],
  step2Said: [
    'Workspace settings opens in your browser. Open the Security tab and click Import & export data.',
    'Les paramètres de l’espace de travail s’ouvrent dans votre navigateur. Ouvrez l’onglet Sécurité et cliquez sur Importer/Exporter des données.',
    'As configurações do espaço de trabalho abrem no navegador. Abra a aba Segurança e clique em Importar/exportar dados.',
  ],
  settings: ['Settings', 'Paramètres', 'Configurações'],
  security: ['Security', 'Sécurité', 'Segurança'],
  permissions: ['Permissions', 'Autorisations', 'Permissões'],
  authentication: ['Authentication', 'Authentification', 'Autenticação'],
  importExport: ['Import & export data', 'Importer/Exporter des données', 'Importar/exportar dados'],
  step3: [
    'Choose dates and click Start Export',
    'Choisissez les dates et cliquez sur Démarrer l’exportation',
    'Escolha as datas e clique em Iniciar exportação',
  ],
  step3Said: [
    'On the Export tab, choose a date range or keep Entire history, then click Start Export. Slack creates the file in the background.',
    'Dans l’onglet Exporter, choisissez une plage de dates ou gardez Tout l’historique, puis cliquez sur Démarrer l’exportation. Slack crée le fichier en arrière-plan.',
    'Na aba Exportar, escolha um período ou mantenha Todo o histórico e clique em Iniciar exportação. O Slack cria o arquivo em segundo plano.',
  ],
  export: ['Export', 'Exporter', 'Exportar'],
  dateRange: [
    'Export date range: Entire history ▾',
    'Plage de dates d’exportation : Tout l’historique ▾',
    'Período da exportação: Todo o histórico ▾',
  ],
  startExport: ['Start Export', 'Démarrer l’exportation', 'Iniciar exportação'],
  step4: ['Download the .zip', 'Téléchargez le .zip', 'Baixe o .zip'],
  step4Said: [
    'Slack emails you when it’s ready. Open the link in the email and click Ready for download to save the .zip.',
    'Slack vous envoie un e-mail quand il est prêt. Ouvrez le lien de l’e-mail et cliquez sur Prêt pour le téléchargement pour enregistrer le .zip.',
    'O Slack envia um e-mail quando estiver pronto. Abra o link do e-mail e clique em Pronto para download para salvar o .zip.',
  ],
  exportReady: ['✉ Your Slack export is ready', '✉ Votre exportation Slack est prête', '✉ Sua exportação do Slack está pronta'],
  workspaceExport: ['Workspace export · .zip', 'Exportation de l’espace de travail · .zip', 'Exportação do espaço de trabalho · .zip'],
  readyForDownload: ['Ready for download', 'Prêt pour le téléchargement', 'Pronto para download'],
  step5: ['Import it here', 'Importez-le ici', 'Importe aqui'],
  step5Said: [
    'Back here, click Import from Slack, choose the .zip, select the channel and click Import.',
    'De retour ici, cliquez sur Importer depuis Slack, choisissez le .zip, sélectionnez le canal et cliquez sur Importer.',
    'De volta aqui, clique em Importar do Slack, escolha o .zip, selecione o canal e clique em Importar.',
  ],
  exampleChannel: ['◉ #general · 120 days', '◉ #general · 120 jours', '◉ #general · 120 dias'],
})
