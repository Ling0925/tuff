import { one, say, todoPt } from '../data/words.js'

/** Inviting people — `ui/InviteDialog.tsx`, and its address chips. */
export const INVITE_DIALOG = say({
  removeEmail: [(email: string) => `Remove ${email}`, (email: string) => `Retirer ${email}`, todoPt((email: string) => `Remove ${email}`)],
  emailAddresses: ['Email addresses', 'Adresses e-mail', todoPt('Email addresses')],
  emailsExample: [
    'name@company.com, another@company.com',
    'nom@entreprise.com, autre@entreprise.com',
    todoPt('name@company.com, another@company.com'),
  ],
  notMailed: [
    'the invitation was created, but the email wasn’t sent. Create a link for them instead.',
    'l’invitation a été créée, mais l’e-mail n’a pas été envoyé. Créez plutôt un lien pour cette personne.',
    todoPt('the invitation was created, but the email wasn’t sent. Create a link for them instead.'),
  ],
  notSent: ['not sent', 'non envoyée', todoPt('not sent')],
  theLink: ['The link', 'Le lien', todoPt('The link')],
  linkNotMade: ['couldn’t be created. Try again.', 'impossible de le créer. Réessayez.', todoPt('couldn’t be created. Try again.')],
  refusedLine: [
    (email: string, why: string) => `${email}: ${why}`,
    (email: string, why: string) => `${email} : ${why}`,
    todoPt((email: string, why: string) => `${email}: ${why}`),
  ],
  invitePeople: ['Invite people', 'Inviter des personnes', todoPt('Invite people')],
  inviteMore: ['Invite more', 'Inviter d’autres personnes', todoPt('Invite more')],
  done: ['Done', 'Terminé', todoPt('Done')],
  linkInstead: ['Create a link instead', 'Créer plutôt un lien', todoPt('Create a link instead')],
  sending: ['Sending…', 'Envoi…', todoPt('Sending…')],
  sendMany: [
    (n: number) => `Send ${n} invitations`,
    (n: number) => `Envoyer ${n} invitations`,
    todoPt((n: number) => `Send ${n} invitations`),
  ],
  sendOne: ['Send invitation', 'Envoyer l’invitation', todoPt('Send invitation')],
  sentTo: [
    (email: string) => `Sent to ${email}.`,
    (email: string) => `Envoyée à ${email}.`,
    todoPt((email: string) => `Sent to ${email}.`),
  ],
  sentToMany: [
    (n: number) => `Sent to ${n} people.`,
    (n: number) => (one(n) ? `Envoyée à ${n} personne.` : `Envoyées à ${n} personnes.`),
    todoPt((n: number) => `Sent to ${n} people.`),
  ],
  expires: [
    'Each invitation expires after 7 days. You can cancel it in People & Agents until it’s accepted.',
    'Chaque invitation expire au bout de 7 jours. Vous pouvez l’annuler dans Personnes et agents tant qu’elle n’est pas acceptée.',
    todoPt('Each invitation expires after 7 days. You can cancel it in People & Agents until it’s accepted.'),
  ],
  people: ['People', 'Personnes', todoPt('People')],
  peopleHint: [
    'Each address gets its own email invitation, valid for 7 days.',
    'Chaque adresse reçoit sa propre invitation par e-mail, valable 7 jours.',
    todoPt('Each address gets its own email invitation, valid for 7 days.'),
  ],
  projects: ['Projects', 'Projets', todoPt('Projects')],
  projectsHint: [
    'If you don’t choose any, they join the workspace and can be added to projects later.',
    'Si vous n’en choisissez aucun, ces personnes rejoignent l’espace de travail et pourront être ajoutées à des projets plus tard.',
    todoPt('If you don’t choose any, they join the workspace and can be added to projects later.'),
  ],
  findProject: ['Find a project', 'Trouver un projet', todoPt('Find a project')],
  noProjects: ['No projects yet.', 'Aucun projet pour l’instant.', todoPt('No projects yet.')],
  permissions: ['Permissions', 'Autorisations', todoPt('Permissions')],
  permissionsHint: [
    'Only someone who manages these projects can give more than new tasks and channels.',
    'Seule une personne qui gère ces projets peut accorder plus que la création de tâches et de canaux.',
    todoPt('Only someone who manages these projects can give more than new tasks and channels.'),
  ],
  copy: ['Copy', 'Copier', todoPt('Copy')],
  /* A server of one's own with no mail set up: the invitation's link is
     shown to pass on by hand. */
  byHandTitle: ['This server can’t send email', 'Ce serveur ne peut pas envoyer d’e-mails', todoPt('This server can’t send email')],
  byHandHint: [
    'Copy each link and send it to that person yourself. A link works once, only with that email address, and expires in 7 days.',
    'Copiez chaque lien et envoyez-le vous-même à la personne concernée. Un lien ne fonctionne qu’une fois, uniquement avec cette adresse e-mail, et expire au bout de 7 jours.',
    todoPt('Copy each link and send it to that person yourself. A link works once, only with that email address, and expires in 7 days.'),
  ],
  copyLinkFor: [
    (email: string) => `Copy the link for ${email}`,
    (email: string) => `Copier le lien pour ${email}`,
    todoPt((email: string) => `Copy the link for ${email}`),
  ],
})
