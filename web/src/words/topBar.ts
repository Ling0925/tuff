import { one, say } from '../data/words.js'

/* A role by the name a person reads. The English is the role as the server
   says it; the French is the glossary's, in the same lower case. */
const ROLES: Record<string, string> = {
  owner: 'propriétaire',
  admin: 'administrateur',
  member: 'membre',
  guest: 'invité',
  client: 'client',
}
const ROLES_PT: Record<string, string> = {
  owner: 'proprietário',
  admin: 'administrador',
  member: 'membro',
  guest: 'convidado',
  client: 'cliente',
}

/** The bar across the top, and the workspace menu — `ui/TopBar.tsx`. */
export const TOP_BAR = say({
  themeSystem: ['Theme: follows the system', 'Thème : selon le système', 'Tema: segue o sistema', '主题：跟随系统'],
  themeLight: ['Theme: light', 'Thème : clair', 'Tema: claro', '主题：浅色'],
  themeDark: ['Theme: dark', 'Thème : sombre', 'Tema: escuro', '主题：深色'],
  back: ['Back', 'Retour', 'Voltar', '返回'],
  notifications: ['Notifications', 'Notifications', 'Notificações', '通知'],
  unread: [
    (n: number) => `Notifications, ${n} unread`,
    (n: number) => `Notifications, ${n} ${one(n) ? 'non lue' : 'non lues'}`,
    (n: number) => `Notificações, ${n} ${one(n) ? 'não lida' : 'não lidas'}`,
    (n: number) => `通知，${n} 条未读`,
  ],
  /* The dot on a workspace's mark. */
  newElsewhere: [
    'New notifications in another workspace',
    'Nouvelles notifications dans un autre espace de travail',
    'Novas notificações em outro espaço de trabalho',
    '其他工作区有新通知',
  ],
  newThere: ['New notifications', 'Nouvelles notifications', 'Novas notificações', '新通知'],
  /* The red dot of a workspace's own domain that stopped. */
  domainStopped: ['Your domain stopped working', 'Votre domaine ne fonctionne plus', 'Seu domínio parou de funcionar'],
  yourAccount: ['Your account', 'Votre compte', 'Sua conta', '你的账户'],
  active: ['Active', 'Actif', 'Ativo', '活跃'],
  away: ['Away', 'Absent', 'Ausente', '离开'],
  busy: ['Do not disturb', 'Ne pas déranger', 'Não perturbe', '请勿打扰'],
  accountSettings: ['Account settings', 'Paramètres du compte', 'Configurações da conta', '账户设置'],
  help: ['Help', 'Aide', 'Ajuda', '帮助'],
  workspaceSettings: ['Workspace settings', 'Paramètres de l’espace de travail', 'Configurações do espaço de trabalho', '工作区设置'],
  /* A door the workspace's own domain keeps shut, opened at usetuff.com. */
  opensAt: [
    (where: string) => `Opens ${where} in a new tab`,
    (where: string) => `Ouvre ${where} dans un nouvel onglet`,
    (where: string) => `Abre ${where} em uma nova aba`,
  ],
  role: [
    (r: string | null | undefined) => r,
    (r: string | null | undefined) => (r ? (ROLES[r] ?? r) : r),
    (r: string | null | undefined) => (r ? (ROLES_PT[r] ?? r) : r),
    (r: string | null | undefined) => (r ? (ROLES[r] ?? r) : r),
  ],
})
