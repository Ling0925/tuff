import { one, say, todoPt } from '../data/words.js'

/* A role by the name a person reads. The English is the role as the server
   says it; the French is the glossary's, in the same lower case. */
const ROLES: Record<string, string> = {
  owner: 'propriétaire',
  admin: 'administrateur',
  member: 'membre',
  guest: 'invité',
  client: 'client',
}

/** The bar across the top, and the workspace menu — `ui/TopBar.tsx`. */
export const TOP_BAR = say({
  themeSystem: ['Theme: follows the system', 'Thème : selon le système', todoPt('Theme: follows the system')],
  themeLight: ['Theme: light', 'Thème : clair', todoPt('Theme: light')],
  themeDark: ['Theme: dark', 'Thème : sombre', todoPt('Theme: dark')],
  back: ['Back', 'Retour', todoPt('Back')],
  notifications: ['Notifications', 'Notifications', todoPt('Notifications')],
  unread: [
    (n: number) => `Notifications, ${n} unread`,
    (n: number) => `Notifications, ${n} ${one(n) ? 'non lue' : 'non lues'}`,
    todoPt((n: number) => `Notifications, ${n} unread`),
  ],
  /* The dot on a workspace's mark. */
  newElsewhere: [
    'New notifications in another workspace',
    'Nouvelles notifications dans un autre espace de travail',
    todoPt('New notifications in another workspace'),
  ],
  newThere: ['New notifications', 'Nouvelles notifications', todoPt('New notifications')],
  /* The red dot of a workspace's own domain that stopped. */
  domainStopped: ['Your domain stopped working', 'Votre domaine ne fonctionne plus', todoPt('Your domain stopped working')],
  yourAccount: ['Your account', 'Votre compte', todoPt('Your account')],
  active: ['Active', 'Actif', todoPt('Active')],
  away: ['Away', 'Absent', todoPt('Away')],
  busy: ['Do not disturb', 'Ne pas déranger', todoPt('Do not disturb')],
  accountSettings: ['Account settings', 'Paramètres du compte', todoPt('Account settings')],
  help: ['Help', 'Aide', todoPt('Help')],
  workspaceSettings: ['Workspace settings', 'Paramètres de l’espace de travail', todoPt('Workspace settings')],
  /* A door the workspace's own domain keeps shut, opened at usetuff.com. */
  opensAt: [
    (where: string) => `Opens ${where} in a new tab`,
    (where: string) => `Ouvre ${where} dans un nouvel onglet`,
    todoPt((where: string) => `Opens ${where} in a new tab`),
  ],
  role: [
    (r: string | null | undefined) => r,
    (r: string | null | undefined) => (r ? (ROLES[r] ?? r) : r),
    todoPt((r: string | null | undefined) => r),
  ],
})
