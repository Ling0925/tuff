import { say } from '../data/words.js'

/** A session in no workspace — `ui/Nowhere.tsx`. */
export const NOWHERE = say({
  title: ['No workspaces', 'Aucun espace de travail', 'Nenhum espaço de trabalho', '没有工作区'],
  body: [
    'You’re not in any workspace yet.',
    'Vous ne faites encore partie d’aucun espace de travail.',
    'Você ainda não está em nenhum espaço de trabalho.',
    '你还没有加入任何工作区。',
  ],
  create: ['Create workspace', 'Créer un espace de travail', 'Criar espaço de trabalho', '创建工作区'],
  cantCreate: [
    'Ask someone to invite you to their workspace.',
    'Demandez à quelqu’un de vous inviter dans son espace de travail.',
    'Peça a alguém para convidar você para o espaço de trabalho dele.',
    '请让某人邀请你加入其工作区。',
  ],
  invited: ['Invitations', 'Invitations', 'Convites', '邀请'],
  join: ['Join', 'Rejoindre', 'Entrar', '加入'],
  /* One mailed to a workspace's own domain, taken there from its email. */
  fromEmail: [
    (host: string) => `Use the email’s link · ${host}`,
    (host: string) => `Utilisez le lien de l’e-mail · ${host}`,
    (host: string) => `Use o link do e-mail · ${host}`,
  ],
  joining: ['Joining…', 'Connexion…', 'Entrando…', '正在加入…'],
  couldntJoin: [
    'Couldn’t join. Try again.',
    'Impossible de rejoindre. Réessayez.',
    'Não foi possível entrar. Tente novamente.',
    '无法加入，请重试。',
  ],
  signedInAs: [
    (email: string) => `Signed in as ${email}`,
    (email: string) => `Connecté en tant que ${email}`,
    (email: string) => `Conectado como ${email}`,
    (email: string) => `已登录为 ${email}`,
  ],
  signOut: ['Sign out', 'Se déconnecter', 'Sair', '退出登录'],
  deleteAccount: ['Delete account', 'Supprimer le compte', 'Excluir conta', '删除账户'],
})
