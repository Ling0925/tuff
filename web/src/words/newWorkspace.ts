import { say } from '../data/words.js'

/** A new workspace — `ui/NewWorkspace.tsx`. */
export const NEW_WORKSPACE = say({
  addressTaken: [
    'That address was just taken.',
    'Cette adresse vient d’être prise.',
    'Esse endereço acabou de ser usado.',
    '该地址刚被占用。',
  ],
  couldntCreate: [
    'Couldn’t create the workspace. Try again.',
    'Impossible de créer l’espace de travail. Réessayez.',
    'Não foi possível criar o espaço de trabalho. Tente novamente.',
    '无法创建工作区，请重试。',
  ],
  /* Refused on a server of one's own with sign-up closed. */
  onlyOwners: [
    'Only this server’s owners can create workspaces.',
    'Seuls les propriétaires de ce serveur peuvent créer des espaces de travail.',
    'Só os proprietários deste servidor podem criar espaços de trabalho.',
    '只有此服务器的所有者可以创建工作区。',
  ],
  newWorkspace: ['New workspace', 'Nouvel espace de travail', 'Novo espaço de trabalho', '新建工作区'],
  creating: ['Creating…', 'Création…', 'Criando…', '创建中…'],
  create: ['Create workspace', 'Créer l’espace de travail', 'Criar espaço de trabalho', '创建工作区'],
  name: ['Name', 'Nom', 'Nome', '名称'],
  address: ['Address', 'Adresse', 'Endereço', '地址'],
  icon: ['Icon', 'Icône', 'Ícone', '图标'],
  removePicture: ['Remove picture', 'Retirer l’image', 'Remover imagem', '移除图片'],
  symbol: ['Symbol', 'Symbole', 'Símbolo', '符号'],
  firstLetter: ['First letter', 'Première lettre', 'Primeira letra', '首字母'],
  colour: ['Colour', 'Couleur', 'Cor', '颜色'],
  uploadPicture: ['Upload picture', 'Importer une image', 'Fazer upload de imagem', '上传图片'],
  available: ['Available', 'Disponible', 'Disponível', '可用'],
  shape: [
    'Use 3 to 40 letters, numbers and hyphens.',
    'Utilisez de 3 à 40 lettres, chiffres et tirets.',
    'Use de 3 a 40 letras, números e hifens.',
    '请使用 3–40 个字母、数字和连字符。',
  ],
  taken: ['Taken.', 'Déjà prise.', 'Já está em uso.', '已被占用。'],
  isAvailable: [
    (slug: string) => `${slug} is available`,
    (slug: string) => `${slug} est disponible`,
    (slug: string) => `${slug} está disponível`,
    (slug: string) => `${slug} 可用`,
  ],
  goToWorkspace: ['Go to the workspace', 'Aller à l’espace de travail', 'Ir para o espaço de trabalho', '前往工作区'],
  skip: ['Skip', 'Passer', 'Pular', '跳过'],
  sending: ['Sending…', 'Envoi…', 'Enviando…', '发送中…'],
  sendMany: [
    (n: number) => `Send ${n} invitations`,
    (n: number) => `Envoyer ${n} invitations`,
    (n: number) => `Enviar ${n} convites`,
    (n: number) => `发送 ${n} 个邀请`,
  ],
  sendOne: ['Send invitation', 'Envoyer l’invitation', 'Enviar convite', '发送邀请'],
  isReady: [
    (name: string) => `${name} is ready. Who do you want to invite?`,
    (name: string) => `${name} est prêt. Qui voulez-vous inviter ?`,
    (name: string) => `${name} está pronto. Quem você quer convidar?`,
    (name: string) => `${name} 已就绪。你想邀请谁？`,
  ],
  peopleHint: [
    'Each address gets an email invitation, valid for 7 days.',
    'Chaque adresse reçoit une invitation par e-mail, valable 7 jours.',
    'Cada endereço recebe um convite por e-mail, válido por 7 dias.',
    '每个地址会收到邮件邀请，有效期 7 天。',
  ],
  notSentOne: ['This invitation wasn’t sent.', 'Cette invitation n’a pas été envoyée.', 'Este convite não foi enviado.', '此邀请未发送。'],
  notSentMany: [
    (n: number) => `${n} invitations weren’t sent.`,
    (n: number) => `${n} invitations n’ont pas été envoyées.`,
    (n: number) => `${n} convites não foram enviados.`,
    (n: number) => `${n} 个邀请未发送。`,
  ],
})
