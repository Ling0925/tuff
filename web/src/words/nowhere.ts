import { say } from '../data/words.js'

/** A session in no workspace — `ui/Nowhere.tsx`. */
export const NOWHERE = say({
  title: ['No workspaces', 'Aucun espace de travail', 'Nenhum espaço de trabalho'],
  body: [
    'You’re not in any workspace yet.',
    'Vous ne faites encore partie d’aucun espace de travail.',
    'Você ainda não está em nenhum espaço de trabalho.',
  ],
  create: ['Create workspace', 'Créer un espace de travail', 'Criar espaço de trabalho'],
  cantCreate: [
    'Ask someone to invite you to their workspace.',
    'Demandez à quelqu’un de vous inviter dans son espace de travail.',
    'Peça a alguém para convidar você para o espaço de trabalho dele.',
  ],
  invited: ['Invitations', 'Invitations', 'Convites'],
  join: ['Join', 'Rejoindre', 'Entrar'],
  /* One mailed to a workspace's own domain, taken there from its email. */
  fromEmail: [
    (host: string) => `Use the email’s link · ${host}`,
    (host: string) => `Utilisez le lien de l’e-mail · ${host}`,
    (host: string) => `Use o link do e-mail · ${host}`,
  ],
  joining: ['Joining…', 'Connexion…', 'Entrando…'],
  couldntJoin: ['Couldn’t join. Try again.', 'Impossible de rejoindre. Réessayez.', 'Não foi possível entrar. Tente novamente.'],
  signedInAs: [
    (email: string) => `Signed in as ${email}`,
    (email: string) => `Connecté en tant que ${email}`,
    (email: string) => `Conectado como ${email}`,
  ],
  signOut: ['Sign out', 'Se déconnecter', 'Sair'],
  deleteAccount: ['Delete account', 'Supprimer le compte', 'Excluir conta'],
})
