import { say } from '../data/words.js'

/** The workspace's settings — `ui/WorkspaceSettings.tsx`: its name and look, the switches, the handover. */
export const WORKSPACE_SETTINGS = say({
  couldNotSave: ['Couldn’t save. Try again.', 'Impossible d’enregistrer. Réessayez.', 'Não foi possível salvar. Tente novamente.'],
  couldNotUpload: ['Couldn’t upload. Try again.', 'Impossible d’importer. Réessayez.', 'Não foi possível fazer o upload. Tente novamente.'],
  workspace: ['Workspace', 'Espace de travail', 'Espaço de trabalho'],
  changeIcon: ['Change icon', 'Changer l’icône', 'Alterar ícone'],
  workspaceName: ['Workspace name', 'Nom de l’espace de travail', 'Nome do espaço de trabalho'],
  uploading: ['Uploading…', 'Importation…', 'Enviando…'],
  changePicture: ['Change picture', 'Changer l’image', 'Alterar imagem'],
  uploadPicture: ['Upload picture', 'Importer une image', 'Fazer upload de imagem'],
  removePicture: ['Remove picture', 'Retirer l’image', 'Remover imagem'],
  symbol: ['Symbol', 'Symbole', 'Símbolo'],
  firstLetter: ['First letter', 'Première lettre', 'Primeira letra'],
  colour: ['Colour', 'Couleur', 'Cor'],
  /* On a plan that wears the workspace's own name and mark. */
  branded: [
    'Shared documents, feedback pages and emails show this name and picture instead of Tuff.',
    'Les documents partagés, les pages de retours et les e-mails affichent ce nom et cette image à la place de Tuff.',
    'Documentos compartilhados, páginas de feedback e e-mails mostram este nome e esta imagem no lugar do Tuff.',
  ],

  creatingProjects: ['Creating projects', 'Création de projets', 'Criação de projetos'],
  creatingProjectsHint: [
    'Who can create projects. The owner always can, and you can allow specific people in People & Agents.',
    'Qui peut créer des projets. Le propriétaire le peut toujours, et vous pouvez l’autoriser à certaines personnes dans Personnes et agents.',
    'Quem pode criar projetos. O proprietário sempre pode, e você pode permitir pessoas específicas em Pessoas e agentes.',
  ],
  invitingPeople: ['Inviting people', 'Invitation de personnes', 'Convite de pessoas'],
  invitingPeopleHint: [
    'Who can invite people to the workspace.',
    'Qui peut inviter des personnes dans l’espace de travail.',
    'Quem pode convidar pessoas para o espaço de trabalho.',
  ],
  editingOthers: ['Editing what others wrote', 'Modification du contenu des autres', 'Edição do que outros escreveram'],
  editingOthersHint: [
    'Whether members can edit documents and task descriptions written by someone else. Messages and comments can only be edited by their author.',
    'Si les membres peuvent modifier les documents et les descriptions de tâches écrits par quelqu’un d’autre. Les messages et les commentaires ne peuvent être modifiés que par leur auteur.',
    'Se os membros podem editar documentos e descrições de tarefas escritos por outra pessoa. Mensagens e comentários só podem ser editados por quem os escreveu.',
  ],
  membersPage: ['People & Agents page', 'Page Personnes et agents', 'Página Pessoas e agentes'],
  membersPageHint: [
    'Who can open People & Agents, with everyone’s work, weeks and hours. Everyone can still assign tasks to anyone and add them to projects.',
    'Qui peut ouvrir Personnes et agents, avec le travail, les semaines et les heures de chacun. Tout le monde peut toujours attribuer des tâches à n’importe qui et ajouter des personnes aux projets.',
    'Quem pode abrir Pessoas e agentes, com o trabalho, as semanas e as horas de todos. Todos continuam podendo atribuir tarefas a qualquer pessoa e adicioná-las a projetos.',
  ],
  everyone: ['Everyone', 'Tout le monde', 'Todos'],
  onlyTheOwner: ['Only the owner', 'Le propriétaire seulement', 'Só o proprietário'],
  allowed: ['Allowed', 'Autorisé', 'Permitido'],
  notAllowed: ['Not allowed', 'Non autorisé', 'Não permitido'],
  permissions: ['Permissions', 'Autorisations', 'Permissões'],

  owner: ['Owner', 'Propriétaire', 'Proprietário'],
  deleteWorkspace: ['Delete workspace', 'Supprimer l’espace de travail', 'Excluir espaço de trabalho'],
  deleteWorkspaceEllipsis: ['Delete workspace…', 'Supprimer l’espace de travail…', 'Excluir espaço de trabalho…'],
  /* Your own server's last owner who can sign in. */
  deleteLastOwner: [
    'This is the last workspace of this server’s only owner. Add another owner in Server settings first.',
    'C’est le dernier espace de travail du seul propriétaire de ce serveur. Ajoutez d’abord un autre propriétaire dans les paramètres du serveur.',
    'Este é o último espaço de trabalho do único proprietário deste servidor. Adicione outro proprietário nas configurações do servidor primeiro.',
  ],
  deleteHint: [
    'For everybody in it, at once. We keep it for 30 days in case you change your mind.',
    'Pour tous ses membres, immédiatement. Nous le gardons 30 jours au cas où vous changeriez d’avis.',
    'Para todos que estão nele, de uma vez. Nós o guardamos por 30 dias caso você mude de ideia.',
  ],
  deleteName: [(name: string) => `Delete “${name}”?`, (name: string) => `Supprimer « ${name} » ?`, (name: string) => `Excluir “${name}”?`],
  deleteWhat: [
    (projects: number, people: number, agents: number) =>
      `${projects} ${projects === 1 ? 'project' : 'projects'} with their tasks, chats and files, for ${people} ${people === 1 ? 'person' : 'people'}${agents ? ` and ${agents} ${agents === 1 ? 'agent' : 'agents'}` : ''}. Everybody loses it at once and is told by email.`,
    (projects: number, people: number, agents: number) =>
      `${projects} ${projects <= 1 ? 'projet' : 'projets'} avec leurs tâches, discussions et fichiers, pour ${people} ${people <= 1 ? 'personne' : 'personnes'}${agents ? ` et ${agents} ${agents <= 1 ? 'agent' : 'agents'}` : ''}. Tout le monde le perd immédiatement et en est prévenu par e-mail.`,
    (projects: number, people: number, agents: number) =>
      `${projects} ${projects <= 1 ? 'projeto' : 'projetos'} com suas tarefas, conversas e arquivos, de ${people} ${people <= 1 ? 'pessoa' : 'pessoas'}${agents ? ` e ${agents} ${agents <= 1 ? 'agente' : 'agentes'}` : ''}. Todos perdem o acesso de uma vez e são avisados por e-mail.`,
  ],
  deleteBack: [
    (support: string) => `We keep it for 30 days: to bring it back, write to ${support}. After that it’s gone for good.`,
    (support: string) => `Nous le gardons 30 jours : pour le récupérer, écrivez à ${support}. Ensuite, il disparaît définitivement.`,
    (support: string) =>
      `Nós o guardamos por 30 dias: para recuperá-lo, escreva para ${support}. Depois disso, ele é excluído permanentemente.`,
  ],
  /* Your own server, whose owner sets how long it is kept (`PURGE_AFTER_DAYS`). */
  deleteBackOwn: [
    'It isn’t gone for good straight away: to bring it back, ask the owner of this server.',
    'Il n’est pas supprimé définitivement tout de suite : pour le récupérer, demandez au propriétaire de ce serveur.',
    'Ele não é excluído permanentemente na hora: para recuperá-lo, fale com o proprietário deste servidor.',
  ],
  typeName: [
    (name: string) => `Type “${name}” to confirm`,
    (name: string) => `Saisissez « ${name} » pour confirmer`,
    (name: string) => `Digite “${name}” para confirmar`,
  ],
  deleting: ['Deleting…', 'Suppression…', 'Excluindo…'],
  deleteGo: ['Delete workspace', 'Supprimer l’espace de travail', 'Excluir espaço de trabalho'],
  couldNotDelete: [
    'Couldn’t delete the workspace. Try again.',
    'Impossible de supprimer l’espace de travail. Réessayez.',
    'Não foi possível excluir o espaço de trabalho. Tente novamente.',
  ],
  handOver: ['Hand over the workspace', 'Transférer l’espace de travail', 'Transferir o espaço de trabalho'],
  handOverHint: [
    'Make someone else the owner. You’ll stay as a member, on every project you can open now.',
    'Transférez la propriété à quelqu’un d’autre. Vous resterez membre, sur chaque projet que vous pouvez ouvrir aujourd’hui.',
    'Torne outra pessoa proprietária. Você continua como membro, em todos os projetos que pode abrir agora.',
  ],
  inviteFirst: [
    'Invite someone first. A workspace can only be handed to someone in it.',
    'Invitez d’abord quelqu’un. Un espace de travail ne peut être transféré qu’à l’un de ses membres.',
    'Convide alguém primeiro. Um espaço de trabalho só pode ser transferido para alguém que está nele.',
  ],
  handOverEllipsis: ['Hand over…', 'Transférer…', 'Transferir…'],
  wrongPasswordOrCode: [
    'Incorrect password or code. Try again.',
    'Mot de passe ou code incorrect. Réessayez.',
    'Senha ou código incorretos. Tente novamente.',
  ],
  codeDidNotMatch: [
    'That code didn’t match. Try again, or email yourself a new one.',
    'Ce code ne correspond pas. Réessayez, ou recevez-en un nouveau par e-mail.',
    'Esse código não confere. Tente novamente ou receba um novo por e-mail.',
  ],
  wrongPassword: ['Incorrect password. Try again.', 'Mot de passe incorrect. Réessayez.', 'Senha incorreta. Tente novamente.'],
  tooManyAttempts: [
    'Too many attempts. Wait a few minutes and try again.',
    'Trop de tentatives. Patientez quelques minutes, puis réessayez.',
    'Muitas tentativas. Aguarde alguns minutos e tente novamente.',
  ],
  couldNotHandOver: [
    'Couldn’t hand it over. Try again.',
    'Impossible de le transférer. Réessayez.',
    'Não foi possível transferir. Tente novamente.',
  ],
  handingOver: ['Handing over…', 'Transfert…', 'Transferindo…'],
  makeTheOwner: [
    (name: string | null) => `Make ${name ?? 'them'} the owner`,
    (name: string | null) => (name ? `Transférer à ${name}` : 'Transférer'),
    (name: string | null) => (name ? `Transferir para ${name}` : 'Transferir'),
  ],
  whatTheyWillDo: [
    'They’ll manage the people and every project. You’ll become a member, and only they can make you the owner again.',
    'Cette personne gérera les personnes et tous les projets. Vous deviendrez membre, et seule elle pourra vous rendre la propriété.',
    'Essa pessoa vai gerenciar as pessoas e todos os projetos. Você passa a ser membro, e só ela pode devolver a propriedade a você.',
  ],
  newOwner: ['New owner', 'Nouveau propriétaire', 'Novo proprietário'],
  yourPassword: ['Your password', 'Votre mot de passe', 'Sua senha'],
  password: ['Password', 'Mot de passe', 'Senha'],
  codeFromAuthenticator: [
    'Code from your authenticator, or a recovery code',
    'Code de votre application d’authentification, ou code de secours',
    'Código do seu autenticador ou um código de backup',
  ],
  codeFromEmail: ['Code from your email', 'Code reçu par e-mail', 'Código do seu e-mail'],
})
