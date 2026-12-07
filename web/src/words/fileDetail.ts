import { say } from '../data/words.js'

/** A document, opened — `ui/FileDetail.tsx`. */
export const FILE_DETAIL = say({
  back: ['Back to Files', 'Retour aux fichiers', 'Voltar para Arquivos'],
  /* What a document wears — `docs/specs/docs.md`, "A document's mark". */
  changeLook: ['Change icon and colour', 'Changer l’icône et la couleur', 'Alterar ícone e cor'],
  itsIcon: ['Icon', 'Icône', 'Ícone'],
  itsColour: ['Colour', 'Couleur', 'Cor'],
  ownLook: ['Default', 'Par défaut', 'Padrão'],
  /* Following it. As a task's pill says it. */
  subscribe: ['Subscribe', 'Suivre', 'Seguir'],
  subscribed: ['Subscribed', 'Suivi', 'Seguindo'],
  gone: [
    'This document isn’t available. It may have been deleted, or it’s in a project you’re not on.',
    'Ce document n’est pas disponible. Il a peut-être été supprimé, ou il se trouve dans un projet dont vous ne faites pas partie.',
    'Este documento não está disponível. Talvez tenha sido excluído ou esteja em um projeto do qual você não participa.',
  ],
  version: [(n: number) => `Version ${n}`, (n: number) => `Version ${n}`, (n: number) => `Versão ${n}`],
  /* In the PDF's line of facts, after the author. */
  versionFact: [(n: number) => `version ${n}`, (n: number) => `version ${n}`, (n: number) => `versão ${n}`],
  unsaved: [
    'Couldn’t save. Try again — your changes are still here.',
    'Impossible d’enregistrer. Réessayez — vos modifications sont toujours là.',
    'Não foi possível salvar. Tente novamente — suas alterações continuam aqui.',
  ],
  /* Written together, with the connection down. */
  offline: [
    'Offline. Your changes will save when you reconnect.',
    'Hors ligne. Vos modifications seront enregistrées à la reconnexion.',
    'Offline. Suas alterações serão salvas quando você se reconectar.',
  ],
  full: [
    'This document is too large to add more. Remove something to keep writing.',
    'Ce document est trop volumineux pour en ajouter davantage. Supprimez du contenu pour continuer.',
    'Este documento está grande demais para receber mais conteúdo. Remova algo para continuar escrevendo.',
  ],
  outOfDate: [
    'This page is out of date. Reload to keep editing.',
    'Cette page n’est plus à jour. Rechargez-la pour continuer à modifier.',
    'Esta página está desatualizada. Recarregue para continuar editando.',
  ],
  more: ['More', 'Plus d’options', 'Mais opções'],
  linkCopied: ['Link copied', 'Lien copié', 'Link copiado'],
  publicLinkCopied: ['Public link copied', 'Lien public copié', 'Link público copiado'],
  couldNotCopy: ['Couldn’t copy link', 'Impossible de copier le lien', 'Não foi possível copiar o link'],
  noLongerShared: ['No longer shared', 'Partage désactivé', 'Não está mais compartilhado'],
  couldNotShare: ['Couldn’t change sharing', 'Impossible de modifier le partage', 'Não foi possível alterar o compartilhamento'],
  copyLink: ['Copy link', 'Copier le lien', 'Copiar link'],
  /* A link's address, changed on its screen — `docs/specs/docs.md`. */
  changeLink: ['Change', 'Modifier', 'Alterar'],
  linkAddress: ['Link address', 'Adresse du lien', 'Endereço do link'],
  linkNeedsHttp: [
    'Use an address that starts with http:// or https://.',
    'Utilisez une adresse qui commence par http:// ou https://.',
    'Use um endereço que comece com http:// ou https://.',
  ],
  couldntChangeLink: [
    'Couldn’t change the address. Try again.',
    'Impossible de modifier l’adresse. Réessayez.',
    'Não foi possível alterar o endereço. Tente novamente.',
  ],
  shareToWeb: ['Share to web', 'Partager sur le web', 'Compartilhar na web'],
  copyPublicLink: ['Copy public link', 'Copier le lien public', 'Copiar link público'],
  /* Who a document is for. As Notion and
     Google Docs say it: Publish, Share, Only you. */
  publish: ['Publish', 'Publier', 'Publicar'],
  draftOnlyYou: ['Only you can see this draft', 'Vous seul pouvez voir ce brouillon', 'Só você pode ver este rascunho'],
  /* Pictures it shows that were put in before it was private. */
  loosePictures: [
    'Pictures added before it was private are still visible to the project.',
    'Les images ajoutées avant qu’il soit privé restent visibles par le projet.',
    'As imagens adicionadas antes de ele ficar privado continuam visíveis para o projeto.',
  ],
  whoCanSee: ['Who can see it', 'Qui peut le voir', 'Quem pode ver'],
  everyoneOnProject: ['Everyone on the project', 'Toutes les personnes du projet', 'Todos no projeto'],
  /* The two halves of the panel's choice, short enough for one line each. */
  wholeProject: ['Whole project', 'Tout le projet', 'Todo o projeto'],
  chosenPeople: ['Chosen people', 'Personnes choisies', 'Pessoas escolhidas'],
  /* Under an agent in the list of who can see it: whose agent it is. */
  agentOf: [(name: string) => `${name}’s agent`, (name: string) => `Agent de ${name}`, (name: string) => `Agente de ${name}`],
  onlyYou: ['Only you', 'Vous seul', 'Só você'],
  sharedWith: [
    (n: number) => (n === 1 ? 'Shared with 1 person' : `Shared with ${n} people`),
    (n: number) => (n === 1 ? 'Partagé avec 1 personne' : `Partagé avec ${n} personnes`),
    (n: number) => (n === 1 ? 'Compartilhado com 1 pessoa' : `Compartilhado com ${n} pessoas`),
  ],
  draft: ['Draft', 'Brouillon', 'Rascunho'],
  /* A document named somewhere it is not seen: its chip, with no name. */
  privateDocument: ['Private document', 'Document privé', 'Documento privado'],
  published: ['Published', 'Publié', 'Publicado'],
  accessSaved: ['Saved', 'Enregistré', 'Salvo'],
  couldNotPublish: ['Couldn’t publish. Try again.', 'Impossible de publier. Réessayez.', 'Não foi possível publicar. Tente novamente.'],
  /* Who may change it. As Notion says it:
     Can edit. Its author reads Only me; anybody else reads whose it is. */
  whoCanEdit: ['Who can edit', 'Qui peut modifier', 'Quem pode editar'],
  editorsAll: ['Everyone who can see it', 'Toutes les personnes qui peuvent le voir', 'Todos que podem ver'],
  editorsOnlyMe: ['Only me', 'Moi uniquement', 'Só eu'],
  editorsOnly: [(name: string) => `Only ${name}`, (name: string) => `Uniquement ${name}`, (name: string) => `Só ${name}`],
  canEdit: ['Can edit', 'Peut modifier', 'Pode editar'],
  /* The one line under the choice: what each answer leaves in place. */
  alwaysEdit: [
    'The owner and the project’s managers can always edit.',
    'Le propriétaire et les responsables du projet peuvent toujours modifier.',
    'O proprietário e os gestores do projeto sempre podem editar.',
  ],
  anyoneCanEdit: [
    'Anyone who can see it can edit it.',
    'Toute personne qui peut le voir peut le modifier.',
    'Qualquer pessoa que pode ver também pode editar.',
  ],
  forAgentsOnlyAuthor: [
    'Marked for agents, so it starts with only its author able to edit.',
    'Marqué pour les agents : au départ, seul son auteur peut le modifier.',
    'Marcado para agentes, então de início só o autor pode editar.',
  ],
  agentsCanEdit: [
    'Agents on the project can edit it too.',
    'Les agents du projet peuvent aussi le modifier.',
    'Os agentes do projeto também podem editar.',
  ],
  /* Written by an agent and marked for agents: it is not counted as its
     author. */
  agentAuthorPicked: [
    'Written by an agent, which can edit it only if you pick it.',
    'Écrit par un agent, qui ne peut le modifier que si vous le choisissez.',
    'Escrito por um agente, que só pode editar se você o escolher.',
  ],
  couldNotSaveEditors: [
    'Couldn’t save who can edit. Try again.',
    'Impossible d’enregistrer qui peut modifier. Réessayez.',
    'Não foi possível salvar quem pode editar. Tente novamente.',
  ],
  /* To a reader who may not change it, in the bar over it. */
  onlyCanEdit: [
    (name: string) => `Only ${name} can edit`,
    (name: string) => `Modifiable uniquement par ${name}`,
    (name: string) => `Só ${name} pode editar`,
  ],
  othersCanEdit: [
    (name: string, n: number) => (n === 1 ? `${name} and 1 other can edit` : `${name} and ${n} others can edit`),
    (name: string, n: number) =>
      n === 1 ? `Modifiable par ${name} et 1 autre personne` : `Modifiable par ${name} et ${n} autres personnes`,
    (name: string, n: number) => (n === 1 ? `${name} e mais 1 pessoa podem editar` : `${name} e mais ${n} pessoas podem editar`),
  ],
  /* The project's instructions for agents.
     The switch on the ⋯ menu, the label by the title and in Docs, and
     what is said beside the menu after a press. */
  forAgents: ['For agents', 'Pour les agents', 'Para agentes'],
  agentsReadThis: [
    'Agents on this project read this first',
    'Les agents du projet lisent ceci en premier',
    'Os agentes deste projeto leem isto primeiro',
  ],
  /* A second document marked is a skill. */
  agentSkill: ['Agent skill', 'Compétence d’agent', 'Habilidade de agente'],
  agentsReadWhenNeeded: [
    'Agents read this when a task needs it',
    'Les agents le lisent quand une tâche en a besoin',
    'Os agentes leem isto quando uma tarefa precisa',
  ],
  noLongerForAgents: ['No longer for agents', 'Ne sert plus aux agents', 'Não é mais para agentes'],
  couldNotForAgents: [
    'Couldn’t change it. Try again.',
    'Impossible de le modifier. Réessayez.',
    'Não foi possível alterar. Tente novamente.',
  ],
})
