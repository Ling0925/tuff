import { say } from '../data/words.js'

/** Setting up email — `ui/MailSettings.tsx`, on the setup screen and in Server settings. */
export const MAIL_SETTINGS = say({
  smtp: ['SMTP', 'SMTP', 'SMTP', 'SMTP'],
  resend: ['Resend', 'Resend', 'Resend', 'Resend'],
  host: ['Server', 'Serveur', 'Servidor', '服务器'],
  hostPlaceholder: ['smtp.example.com', 'smtp.exemple.com', 'smtp.exemplo.com', 'smtp.example.com'],
  port: ['Port', 'Port', 'Porta', '端口'],
  security: ['Security', 'Sécurité', 'Segurança', '安全'],
  tls: ['TLS', 'TLS', 'TLS', 'TLS'],
  starttls: ['STARTTLS', 'STARTTLS', 'STARTTLS', 'STARTTLS'],
  none: ['None', 'Aucune', 'Nenhuma', '无'],
  user: ['Username', 'Nom d’utilisateur', 'Nome de usuário', '用户名'],
  userPlaceholder: [
    'Usually your email address',
    'Souvent votre adresse e-mail',
    'Normalmente, seu endereço de e-mail',
    '通常是你的邮箱地址',
  ],
  password: ['Password', 'Mot de passe', 'Senha', '密码'],
  key: ['API key', 'Clé API', 'Chave de API', 'API 密钥'],
  keyPlaceholder: ['re_…', 're_…', 're_…', 're_…'],
  saved: ['Saved', 'Enregistré', 'Salvo', '已保存'],
  sender: ['Send from', 'Expéditeur', 'Remetente', '发件人'],
  senderPlaceholder: ['Tuff <tuff@example.com>', 'Tuff <tuff@exemple.com>', 'Tuff <tuff@exemplo.com>', 'Tuff <tuff@example.com>'],
  fromEnv: [
    'Set by the server’s environment',
    'Défini par l’environnement du serveur',
    'Definido pelo ambiente do servidor',
    '由服务器环境变量设置',
  ],
  fromEnvHint: [
    'To change it, edit SMTP_URL or RESEND_API_KEY in .env and restart Tuff.',
    'Pour le modifier, changez SMTP_URL ou RESEND_API_KEY dans .env et redémarrez Tuff.',
    'Para alterar, edite SMTP_URL ou RESEND_API_KEY no .env e reinicie o Tuff.',
    '要更改，请编辑 .env 中的 SMTP_URL 或 RESEND_API_KEY 并重启 Tuff。',
  ],
  via: [
    (how: string, sender: string) => `${how}, from ${sender}`,
    (how: string, sender: string) => `${how}, expéditeur ${sender}`,
    (how: string, sender: string) => `${how}, remetente ${sender}`,
    (how: string, sender: string) => `${how}，发件人 ${sender}`,
  ],
  couldntSave: [
    'Couldn’t save. Check the fields and try again.',
    'Impossible d’enregistrer. Vérifiez les champs et réessayez.',
    'Não foi possível salvar. Confira os campos e tente novamente.',
    '保存失败。请检查填写内容后重试。',
  ],
})
