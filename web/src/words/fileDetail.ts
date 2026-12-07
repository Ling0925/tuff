import { say, todoPt } from '../data/words.js'

/** A document, opened — `ui/FileDetail.tsx`. */
export const FILE_DETAIL = say({
  back: ['Back to Files', 'Retour aux fichiers', todoPt('Back to Files')],
  /* What a document wears — `docs/specs/docs.md`, "A document's mark". */
  changeLook: ['Change icon and colour', 'Changer l’icône et la couleur', todoPt('Change icon and colour')],
  itsIcon: ['Icon', 'Icône', todoPt('Icon')],
  itsColour: ['Colour', 'Couleur', todoPt('Colour')],
  ownLook: ['Default', 'Par défaut', todoPt('Default')],
  /* Following it. As a task's pill says it. */
  subscribe: ['Subscribe', 'Suivre', todoPt('Subscribe')],
  subscribed: ['Subscribed', 'Suivi', todoPt('Subscribed')],
  gone: [
    'This document isn’t available. It may have been deleted, or it’s in a project you’re not on.',
    'Ce document n’est pas disponible. Il a peut-être été supprimé, ou il se trouve dans un projet dont vous ne faites pas partie.',
    todoPt('This document isn’t available. It may have been deleted, or it’s in a project you’re not on.'),
  ],
  version: [(n: number) => `Version ${n}`, (n: number) => `Version ${n}`, todoPt((n: number) => `Version ${n}`)],
  /* In the PDF's line of facts, after the author. */
  versionFact: [(n: number) => `version ${n}`, (n: number) => `version ${n}`, todoPt((n: number) => `version ${n}`)],
  unsaved: [
    'Couldn’t save. Try again — your changes are still here.',
    'Impossible d’enregistrer. Réessayez — vos modifications sont toujours là.',
    todoPt('Couldn’t save. Try again — your changes are still here.'),
  ],
  /* Written together, with the connection down. */
  offline: [
    'Offline. Your changes will save when you reconnect.',
    'Hors ligne. Vos modifications seront enregistrées à la reconnexion.',
    todoPt('Offline. Your changes will save when you reconnect.'),
  ],
  full: [
    'This document is too large to add more. Remove something to keep writing.',
    'Ce document est trop volumineux pour en ajouter davantage. Supprimez du contenu pour continuer.',
    todoPt('This document is too large to add more. Remove something to keep writing.'),
  ],
  outOfDate: [
    'This page is out of date. Reload to keep editing.',
    'Cette page n’est plus à jour. Rechargez-la pour continuer à modifier.',
    todoPt('This page is out of date. Reload to keep editing.'),
  ],
  more: ['More', 'Plus d’options', todoPt('More')],
  linkCopied: ['Link copied', 'Lien copié', todoPt('Link copied')],
  publicLinkCopied: ['Public link copied', 'Lien public copié', todoPt('Public link copied')],
  couldNotCopy: ['Couldn’t copy link', 'Impossible de copier le lien', todoPt('Couldn’t copy link')],
  noLongerShared: ['No longer shared', 'Partage désactivé', todoPt('No longer shared')],
  couldNotShare: ['Couldn’t change sharing', 'Impossible de modifier le partage', todoPt('Couldn’t change sharing')],
  copyLink: ['Copy link', 'Copier le lien', todoPt('Copy link')],
  /* A link's address, changed on its screen — `docs/specs/docs.md`. */
  changeLink: ['Change', 'Modifier', todoPt('Change')],
  linkAddress: ['Link address', 'Adresse du lien', todoPt('Link address')],
  linkNeedsHttp: [
    'Use an address that starts with http:// or https://.',
    'Utilisez une adresse qui commence par http:// ou https://.',
    todoPt('Use an address that starts with http:// or https://.'),
  ],
  couldntChangeLink: [
    'Couldn’t change the address. Try again.',
    'Impossible de modifier l’adresse. Réessayez.',
    todoPt('Couldn’t change the address. Try again.'),
  ],
  shareToWeb: ['Share to web', 'Partager sur le web', todoPt('Share to web')],
  copyPublicLink: ['Copy public link', 'Copier le lien public', todoPt('Copy public link')],
  /* Who a document is for. As Notion and
     Google Docs say it: Publish, Share, Only you. */
  publish: ['Publish', 'Publier', todoPt('Publish')],
  draftOnlyYou: ['Only you can see this draft', 'Vous seul pouvez voir ce brouillon', todoPt('Only you can see this draft')],
  /* Pictures it shows that were put in before it was private. */
  loosePictures: [
    'Pictures added before it was private are still visible to the project.',
    'Les images ajoutées avant qu’il soit privé restent visibles par le projet.',
    todoPt('Pictures added before it was private are still visible to the project.'),
  ],
  whoCanSee: ['Who can see it', 'Qui peut le voir', todoPt('Who can see it')],
  everyoneOnProject: ['Everyone on the project', 'Toutes les personnes du projet', todoPt('Everyone on the project')],
  /* The two halves of the panel's choice, short enough for one line each. */
  wholeProject: ['Whole project', 'Tout le projet', todoPt('Whole project')],
  chosenPeople: ['Chosen people', 'Personnes choisies', todoPt('Chosen people')],
  /* Under an agent in the list of who can see it: whose agent it is. */
  agentOf: [(name: string) => `${name}’s agent`, (name: string) => `Agent de ${name}`, todoPt((name: string) => `${name}’s agent`)],
  onlyYou: ['Only you', 'Vous seul', todoPt('Only you')],
  sharedWith: [
    (n: number) => (n === 1 ? 'Shared with 1 person' : `Shared with ${n} people`),
    (n: number) => (n === 1 ? 'Partagé avec 1 personne' : `Partagé avec ${n} personnes`),
    todoPt((n: number) => (n === 1 ? 'Shared with 1 person' : `Shared with ${n} people`)),
  ],
  draft: ['Draft', 'Brouillon', todoPt('Draft')],
  /* A document named somewhere it is not seen: its chip, with no name. */
  privateDocument: ['Private document', 'Document privé', todoPt('Private document')],
  published: ['Published', 'Publié', todoPt('Published')],
  accessSaved: ['Saved', 'Enregistré', todoPt('Saved')],
  couldNotPublish: ['Couldn’t publish. Try again.', 'Impossible de publier. Réessayez.', todoPt('Couldn’t publish. Try again.')],
  /* Who may change it. As Notion says it:
     Can edit. Its author reads Only me; anybody else reads whose it is. */
  whoCanEdit: ['Who can edit', 'Qui peut modifier', todoPt('Who can edit')],
  editorsAll: ['Everyone who can see it', 'Toutes les personnes qui peuvent le voir', todoPt('Everyone who can see it')],
  editorsOnlyMe: ['Only me', 'Moi uniquement', todoPt('Only me')],
  editorsOnly: [(name: string) => `Only ${name}`, (name: string) => `Uniquement ${name}`, todoPt((name: string) => `Only ${name}`)],
  canEdit: ['Can edit', 'Peut modifier', todoPt('Can edit')],
  /* The one line under the choice: what each answer leaves in place. */
  alwaysEdit: [
    'The owner and the project’s managers can always edit.',
    'Le propriétaire et les responsables du projet peuvent toujours modifier.',
    todoPt('The owner and the project’s managers can always edit.'),
  ],
  anyoneCanEdit: [
    'Anyone who can see it can edit it.',
    'Toute personne qui peut le voir peut le modifier.',
    todoPt('Anyone who can see it can edit it.'),
  ],
  forAgentsOnlyAuthor: [
    'Marked for agents, so it starts with only its author able to edit.',
    'Marqué pour les agents : au départ, seul son auteur peut le modifier.',
    todoPt('Marked for agents, so it starts with only its author able to edit.'),
  ],
  agentsCanEdit: [
    'Agents on the project can edit it too.',
    'Les agents du projet peuvent aussi le modifier.',
    todoPt('Agents on the project can edit it too.'),
  ],
  /* Written by an agent and marked for agents: it is not counted as its
     author. */
  agentAuthorPicked: [
    'Written by an agent, which can edit it only if you pick it.',
    'Écrit par un agent, qui ne peut le modifier que si vous le choisissez.',
    todoPt('Written by an agent, which can edit it only if you pick it.'),
  ],
  couldNotSaveEditors: [
    'Couldn’t save who can edit. Try again.',
    'Impossible d’enregistrer qui peut modifier. Réessayez.',
    todoPt('Couldn’t save who can edit. Try again.'),
  ],
  /* To a reader who may not change it, in the bar over it. */
  onlyCanEdit: [
    (name: string) => `Only ${name} can edit`,
    (name: string) => `Modifiable uniquement par ${name}`,
    todoPt((name: string) => `Only ${name} can edit`),
  ],
  othersCanEdit: [
    (name: string, n: number) => (n === 1 ? `${name} and 1 other can edit` : `${name} and ${n} others can edit`),
    (name: string, n: number) =>
      n === 1 ? `Modifiable par ${name} et 1 autre personne` : `Modifiable par ${name} et ${n} autres personnes`,
    todoPt((name: string, n: number) => (n === 1 ? `${name} and 1 other can edit` : `${name} and ${n} others can edit`)),
  ],
  /* The project's instructions for agents.
     The switch on the ⋯ menu, the label by the title and in Docs, and
     what is said beside the menu after a press. */
  forAgents: ['For agents', 'Pour les agents', todoPt('For agents')],
  agentsReadThis: [
    'Agents on this project read this first',
    'Les agents du projet lisent ceci en premier',
    todoPt('Agents on this project read this first'),
  ],
  /* A second document marked is a skill. */
  agentSkill: ['Agent skill', 'Compétence d’agent', todoPt('Agent skill')],
  agentsReadWhenNeeded: [
    'Agents read this when a task needs it',
    'Les agents le lisent quand une tâche en a besoin',
    todoPt('Agents read this when a task needs it'),
  ],
  noLongerForAgents: ['No longer for agents', 'Ne sert plus aux agents', todoPt('No longer for agents')],
  couldNotForAgents: ['Couldn’t change it. Try again.', 'Impossible de le modifier. Réessayez.', todoPt('Couldn’t change it. Try again.')],
})
