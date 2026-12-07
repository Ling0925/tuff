import { say } from '../data/words.js'

/** Your own server's owner screen — `ui/Instance.tsx`. */
export const INSTANCE = say({
  title: ['Server settings', 'Paramètres du serveur', 'Configurações do servidor'],

  signUp: ['Sign-up', 'Inscriptions', 'Cadastro'],
  anyone: ['Anyone can create an account', 'Tout le monde peut créer un compte', 'Qualquer pessoa pode criar uma conta'],
  anyoneHint: [
    'Off: people join when someone invites them.',
    'Désactivé : on rejoint le serveur sur invitation.',
    'Desativado: as pessoas entram quando alguém as convida.',
  ],

  owners: ['Owners', 'Propriétaires', 'Proprietários'],
  ownersHint: [
    'Owners see this page. The server always keeps at least one.',
    'Les propriétaires voient cette page. Le serveur en garde toujours au moins un.',
    'Os proprietários veem esta página. O servidor sempre mantém pelo menos um.',
  ],
  you: ['You', 'Vous', 'Você'],
  remove: ['Remove', 'Retirer', 'Remover'],
  addPlaceholder: ['Email of an existing account', 'E-mail d’un compte existant', 'E-mail de uma conta existente'],
  add: ['Add owner', 'Ajouter', 'Adicionar proprietário'],
  noAccount: ['No account has that email.', 'Aucun compte n’utilise cette adresse e-mail.', 'Nenhuma conta tem esse e-mail.'],
  unconfirmed: [
    'That account hasn’t confirmed its email yet.',
    'Ce compte n’a pas encore confirmé son adresse e-mail.',
    'Essa conta ainda não confirmou o e-mail.',
  ],
  lastOwner: [
    'The server needs at least one owner.',
    'Le serveur doit avoir au moins un propriétaire.',
    'O servidor precisa de pelo menos um proprietário.',
  ],

  email: ['Email', 'E-mail', 'E-mail'],
  mailOn: ['Email is set up.', 'L’envoi d’e-mails est configuré.', 'O envio de e-mails está configurado.'],
  mailOff: [
    'Email isn’t set up, so no emails are sent.',
    'L’envoi d’e-mails n’est pas configuré : aucun e-mail n’est envoyé.',
    'O envio de e-mails não está configurado, então nenhum e-mail é enviado.',
  ],
  testLetter: ['Send a test email', 'Envoyer un e-mail de test', 'Enviar um e-mail de teste'],
  testHint: ['It goes to your own email.', 'Il est envoyé à votre propre adresse e-mail.', 'Ele vai para o seu próprio e-mail.'],
  sent: ['Sent. Check your inbox.', 'Envoyé. Consultez votre boîte de réception.', 'Enviado. Confira sua caixa de entrada.'],
  sentToLog: ['Written to the server’s log.', 'Écrit dans le journal du serveur.', 'Gravado no log do servidor.'],
  notSent: [
    'Couldn’t send it. Check the server’s log.',
    'Impossible de l’envoyer. Consultez le journal du serveur.',
    'Não foi possível enviar. Confira o log do servidor.',
  ],
  /* Setting mail up here. */
  connect: ['Connect', 'Connecter', 'Conectar'],
  save: ['Save', 'Enregistrer', 'Salvar'],
  saving: ['Saving…', 'Enregistrement…', 'Salvando…'],
  savedSaid: ['Saved.', 'Enregistré.', 'Salvo.'],
  disconnect: ['Disconnect', 'Déconnecter', 'Desconectar'],
  /* Proving it is them before mail changes. */
  proveIt: [
    'To save or disconnect, confirm it’s you.',
    'Pour enregistrer ou déconnecter, confirmez votre identité.',
    'Para salvar ou desconectar, confirme que é você.',
  ],
  yourPassword: ['Your password', 'Votre mot de passe', 'Sua senha'],
  codeFromAuthenticator: [
    'Code from your authenticator app',
    'Code de votre application d’authentification',
    'Código do seu app autenticador',
  ],
  codeFromEmail: ['Code from your email', 'Code reçu par e-mail', 'Código do seu e-mail'],
  notThem: ['That didn’t match. Try again.', 'Cela ne correspond pas. Réessayez.', 'Não confere. Tente novamente.'],

  version: ['Version', 'Version', 'Versão'],
  running: [(v: string) => `Version ${v}`, (v: string) => `Version ${v}`, (v: string) => `Versão ${v}`],
  checkOn: [
    'Tuff checks for new versions once a day.',
    'Tuff recherche une nouvelle version une fois par jour.',
    'O Tuff verifica se há novas versões uma vez por dia.',
  ],
  checkOff: [
    'Checking for new versions is off.',
    'La recherche de nouvelles versions est désactivée.',
    'A verificação de novas versões está desativada.',
  ],
  unreleased: [
    'A development build. It doesn’t check for new versions.',
    'Une version de développement. Elle ne recherche pas de nouvelles versions.',
    'Uma versão de desenvolvimento. Ela não verifica novas versões.',
  ],
  isOut: [
    (v: string) => `Version ${v} is out`,
    (v: string) => `La version ${v} est disponible`,
    (v: string) => `A versão ${v} está disponível`,
  ],
  securityUpdate: ['Security update', 'Mise à jour de sécurité', 'Atualização de segurança'],
  howToUpdate: [
    'To update, run this on the server:',
    'Pour mettre à jour, exécutez cette commande sur le serveur :',
    'Para atualizar, execute isto no servidor:',
  ],
  releaseNotes: ['Release notes', 'Notes de version', 'Notas da versão'],
  updateAvailable: [
    'A security update is available',
    'Une mise à jour de sécurité est disponible',
    'Há uma atualização de segurança disponível',
  ],
  /* After an update. */
  updatedFromTo: [
    (from: string, to: string) => `Updated from version ${from} to ${to}`,
    (from: string, to: string) => `Mis à jour de la version ${from} vers la version ${to}`,
    (from: string, to: string) => `Atualizado da versão ${from} para a ${to}`,
  ],
  updatedTo: [
    (to: string) => `Updated to version ${to}`,
    (to: string) => `Mis à jour vers la version ${to}`,
    (to: string) => `Atualizado para a versão ${to}`,
  ],
  backupAt: ['Backup from before the update:', 'Sauvegarde d’avant la mise à jour :', 'Backup de antes da atualização:'],
  noChanges: [
    'No database changes, so no backup was needed.',
    'Aucune modification de la base de données, donc aucune sauvegarde.',
    'Nenhuma alteração no banco de dados, então não foi preciso fazer backup.',
  ],
  backupSkipped: [
    'No backup was taken: SKIP_PRE_MIGRATION_BACKUP is set.',
    'Aucune sauvegarde n’a été faite : SKIP_PRE_MIGRATION_BACKUP est défini.',
    'Nenhum backup foi feito: SKIP_PRE_MIGRATION_BACKUP está definido.',
  ],
  noBackup: [
    'No backup was taken: no backup folder is set (BACKUP_DIR).',
    'Aucune sauvegarde n’a été faite : aucun dossier de sauvegarde n’est défini (BACKUP_DIR).',
    'Nenhum backup foi feito: nenhuma pasta de backup está definida (BACKUP_DIR).',
  ],
  backupNotAVolume: [
    'No backup was taken: the backup folder isn’t a volume, so a backup there would be lost with the container.',
    'Aucune sauvegarde n’a été faite : le dossier des sauvegardes n’est pas un volume, elle aurait été perdue avec le conteneur.',
    'Nenhum backup foi feito: a pasta de backup não é um volume, então um backup nela se perderia com o contêiner.',
  ],
  backupPostgresNewer: [
    'No backup was taken: the database runs a newer Postgres than this version can back up.',
    'Aucune sauvegarde n’a été faite : la base de données utilise une version de Postgres plus récente que celle que cette version sait sauvegarder.',
    'Nenhum backup foi feito: o banco de dados usa um Postgres mais novo do que esta versão consegue copiar.',
  ],
  changes: [
    (n: number) => (n === 1 ? '1 database change' : `${n} database changes`),
    (n: number) => (n === 1 ? '1 modification de la base de données' : `${n} modifications de la base de données`),
    (n: number) => (n === 1 ? '1 alteração no banco de dados' : `${n} alterações no banco de dados`),
  ],
  dismiss: ['Dismiss', 'Ignorer', 'Dispensar'],

  tooMany: [
    'Too many attempts. Try again in a few minutes.',
    'Trop de tentatives. Réessayez dans quelques minutes.',
    'Muitas tentativas. Tente novamente em alguns minutos.',
  ],
  failed: ['Couldn’t save that. Try again.', 'Impossible d’enregistrer. Réessayez.', 'Não foi possível salvar. Tente novamente.'],
})
