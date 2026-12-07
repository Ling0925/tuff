import { say, todoPt } from '../data/words.js'

/** A new workspace — `ui/NewWorkspace.tsx`. */
export const NEW_WORKSPACE = say({
  addressTaken: ['That address was just taken.', 'Cette adresse vient d’être prise.', todoPt('That address was just taken.')],
  couldntCreate: [
    'Couldn’t create the workspace. Try again.',
    'Impossible de créer l’espace de travail. Réessayez.',
    todoPt('Couldn’t create the workspace. Try again.'),
  ],
  /* Refused on a server of one's own with sign-up closed. */
  onlyOwners: [
    'Only this server’s owners can create workspaces.',
    'Seuls les propriétaires de ce serveur peuvent créer des espaces de travail.',
    todoPt('Only this server’s owners can create workspaces.'),
  ],
  newWorkspace: ['New workspace', 'Nouvel espace de travail', todoPt('New workspace')],
  creating: ['Creating…', 'Création…', todoPt('Creating…')],
  create: ['Create workspace', 'Créer l’espace de travail', todoPt('Create workspace')],
  name: ['Name', 'Nom', todoPt('Name')],
  address: ['Address', 'Adresse', todoPt('Address')],
  icon: ['Icon', 'Icône', todoPt('Icon')],
  removePicture: ['Remove picture', 'Retirer l’image', todoPt('Remove picture')],
  symbol: ['Symbol', 'Symbole', todoPt('Symbol')],
  firstLetter: ['First letter', 'Première lettre', todoPt('First letter')],
  colour: ['Colour', 'Couleur', todoPt('Colour')],
  uploadPicture: ['Upload picture', 'Importer une image', todoPt('Upload picture')],
  available: ['Available', 'Disponible', todoPt('Available')],
  shape: [
    'Use 3 to 40 letters, numbers and hyphens.',
    'Utilisez de 3 à 40 lettres, chiffres et tirets.',
    todoPt('Use 3 to 40 letters, numbers and hyphens.'),
  ],
  taken: ['Taken.', 'Déjà prise.', todoPt('Taken.')],
  isAvailable: [
    (slug: string) => `${slug} is available`,
    (slug: string) => `${slug} est disponible`,
    todoPt((slug: string) => `${slug} is available`),
  ],
  goToWorkspace: ['Go to the workspace', 'Aller à l’espace de travail', todoPt('Go to the workspace')],
  skip: ['Skip', 'Passer', todoPt('Skip')],
  sending: ['Sending…', 'Envoi…', todoPt('Sending…')],
  sendMany: [
    (n: number) => `Send ${n} invitations`,
    (n: number) => `Envoyer ${n} invitations`,
    todoPt((n: number) => `Send ${n} invitations`),
  ],
  sendOne: ['Send invitation', 'Envoyer l’invitation', todoPt('Send invitation')],
  isReady: [
    (name: string) => `${name} is ready. Who do you want to invite?`,
    (name: string) => `${name} est prêt. Qui voulez-vous inviter ?`,
    todoPt((name: string) => `${name} is ready. Who do you want to invite?`),
  ],
  peopleHint: [
    'Each address gets an email invitation, valid for 7 days.',
    'Chaque adresse reçoit une invitation par e-mail, valable 7 jours.',
    todoPt('Each address gets an email invitation, valid for 7 days.'),
  ],
  notSentOne: ['This invitation wasn’t sent.', 'Cette invitation n’a pas été envoyée.', todoPt('This invitation wasn’t sent.')],
  notSentMany: [
    (n: number) => `${n} invitations weren’t sent.`,
    (n: number) => `${n} invitations n’ont pas été envoyées.`,
    todoPt((n: number) => `${n} invitations weren’t sent.`),
  ],
})
