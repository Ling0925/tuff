import { say, todoPt } from '../data/words.js'

/** A session in no workspace — `ui/Nowhere.tsx`. */
export const NOWHERE = say({
  title: ['No workspaces', 'Aucun espace de travail', todoPt('No workspaces')],
  body: [
    'You’re not in any workspace yet.',
    'Vous ne faites encore partie d’aucun espace de travail.',
    todoPt('You’re not in any workspace yet.'),
  ],
  create: ['Create workspace', 'Créer un espace de travail', todoPt('Create workspace')],
  cantCreate: [
    'Ask someone to invite you to their workspace.',
    'Demandez à quelqu’un de vous inviter dans son espace de travail.',
    todoPt('Ask someone to invite you to their workspace.'),
  ],
  invited: ['Invitations', 'Invitations', todoPt('Invitations')],
  join: ['Join', 'Rejoindre', todoPt('Join')],
  /* One mailed to a workspace's own domain, taken there from its email. */
  fromEmail: [
    (host: string) => `Use the email’s link · ${host}`,
    (host: string) => `Utilisez le lien de l’e-mail · ${host}`,
    todoPt((host: string) => `Use the email’s link · ${host}`),
  ],
  joining: ['Joining…', 'Connexion…', todoPt('Joining…')],
  couldntJoin: ['Couldn’t join. Try again.', 'Impossible de rejoindre. Réessayez.', todoPt('Couldn’t join. Try again.')],
  signedInAs: [
    (email: string) => `Signed in as ${email}`,
    (email: string) => `Connecté en tant que ${email}`,
    todoPt((email: string) => `Signed in as ${email}`),
  ],
  signOut: ['Sign out', 'Se déconnecter', todoPt('Sign out')],
  deleteAccount: ['Delete account', 'Supprimer le compte', todoPt('Delete account')],
})
