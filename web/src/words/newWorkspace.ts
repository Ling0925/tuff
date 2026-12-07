import { say } from '../data/words.js'

/** A new workspace — `ui/NewWorkspace.tsx`. */
export const NEW_WORKSPACE = say({
  addressTaken: ['That address was just taken.', 'Cette adresse vient d’être prise.', 'Esse endereço acabou de ser usado.'],
  couldntCreate: [
    'Couldn’t create the workspace. Try again.',
    'Impossible de créer l’espace de travail. Réessayez.',
    'Não foi possível criar o espaço de trabalho. Tente novamente.',
  ],
  /* Refused on a server of one's own with sign-up closed. */
  onlyOwners: [
    'Only this server’s owners can create workspaces.',
    'Seuls les propriétaires de ce serveur peuvent créer des espaces de travail.',
    'Só os proprietários deste servidor podem criar espaços de trabalho.',
  ],
  newWorkspace: ['New workspace', 'Nouvel espace de travail', 'Novo espaço de trabalho'],
  creating: ['Creating…', 'Création…', 'Criando…'],
  create: ['Create workspace', 'Créer l’espace de travail', 'Criar espaço de trabalho'],
  name: ['Name', 'Nom', 'Nome'],
  address: ['Address', 'Adresse', 'Endereço'],
  icon: ['Icon', 'Icône', 'Ícone'],
  removePicture: ['Remove picture', 'Retirer l’image', 'Remover imagem'],
  symbol: ['Symbol', 'Symbole', 'Símbolo'],
  firstLetter: ['First letter', 'Première lettre', 'Primeira letra'],
  colour: ['Colour', 'Couleur', 'Cor'],
  uploadPicture: ['Upload picture', 'Importer une image', 'Fazer upload de imagem'],
  available: ['Available', 'Disponible', 'Disponível'],
  shape: [
    'Use 3 to 40 letters, numbers and hyphens.',
    'Utilisez de 3 à 40 lettres, chiffres et tirets.',
    'Use de 3 a 40 letras, números e hifens.',
  ],
  taken: ['Taken.', 'Déjà prise.', 'Já está em uso.'],
  isAvailable: [
    (slug: string) => `${slug} is available`,
    (slug: string) => `${slug} est disponible`,
    (slug: string) => `${slug} está disponível`,
  ],
  goToWorkspace: ['Go to the workspace', 'Aller à l’espace de travail', 'Ir para o espaço de trabalho'],
  skip: ['Skip', 'Passer', 'Pular'],
  sending: ['Sending…', 'Envoi…', 'Enviando…'],
  sendMany: [(n: number) => `Send ${n} invitations`, (n: number) => `Envoyer ${n} invitations`, (n: number) => `Enviar ${n} convites`],
  sendOne: ['Send invitation', 'Envoyer l’invitation', 'Enviar convite'],
  isReady: [
    (name: string) => `${name} is ready. Who do you want to invite?`,
    (name: string) => `${name} est prêt. Qui voulez-vous inviter ?`,
    (name: string) => `${name} está pronto. Quem você quer convidar?`,
  ],
  peopleHint: [
    'Each address gets an email invitation, valid for 7 days.',
    'Chaque adresse reçoit une invitation par e-mail, valable 7 jours.',
    'Cada endereço recebe um convite por e-mail, válido por 7 dias.',
  ],
  notSentOne: ['This invitation wasn’t sent.', 'Cette invitation n’a pas été envoyée.', 'Este convite não foi enviado.'],
  notSentMany: [
    (n: number) => `${n} invitations weren’t sent.`,
    (n: number) => `${n} invitations n’ont pas été envoyées.`,
    (n: number) => `${n} convites não foram enviados.`,
  ],
})
