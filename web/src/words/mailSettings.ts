import { say } from '../data/words.js'

/** Setting up email — `ui/MailSettings.tsx`, on the setup screen and in Server settings. */
export const MAIL_SETTINGS = say({
  smtp: ['SMTP', 'SMTP', 'SMTP'],
  resend: ['Resend', 'Resend', 'Resend'],
  host: ['Server', 'Serveur', 'Servidor'],
  hostPlaceholder: ['smtp.example.com', 'smtp.exemple.com', 'smtp.exemplo.com'],
  port: ['Port', 'Port', 'Porta'],
  security: ['Security', 'Sécurité', 'Segurança'],
  tls: ['TLS', 'TLS', 'TLS'],
  starttls: ['STARTTLS', 'STARTTLS', 'STARTTLS'],
  none: ['None', 'Aucune', 'Nenhuma'],
  user: ['Username', 'Nom d’utilisateur', 'Nome de usuário'],
  userPlaceholder: ['Usually your email address', 'Souvent votre adresse e-mail', 'Normalmente, seu endereço de e-mail'],
  password: ['Password', 'Mot de passe', 'Senha'],
  key: ['API key', 'Clé API', 'Chave de API'],
  keyPlaceholder: ['re_…', 're_…', 're_…'],
  saved: ['Saved', 'Enregistré', 'Salvo'],
  sender: ['Send from', 'Expéditeur', 'Remetente'],
  senderPlaceholder: ['Tuff <tuff@example.com>', 'Tuff <tuff@exemple.com>', 'Tuff <tuff@exemplo.com>'],
  fromEnv: ['Set by the server’s environment', 'Défini par l’environnement du serveur', 'Definido pelo ambiente do servidor'],
  fromEnvHint: [
    'To change it, edit SMTP_URL or RESEND_API_KEY in .env and restart Tuff.',
    'Pour le modifier, changez SMTP_URL ou RESEND_API_KEY dans .env et redémarrez Tuff.',
    'Para alterar, edite SMTP_URL ou RESEND_API_KEY no .env e reinicie o Tuff.',
  ],
  via: [
    (how: string, sender: string) => `${how}, from ${sender}`,
    (how: string, sender: string) => `${how}, expéditeur ${sender}`,
    (how: string, sender: string) => `${how}, remetente ${sender}`,
  ],
  couldntSave: [
    'Couldn’t save. Check the fields and try again.',
    'Impossible d’enregistrer. Vérifiez les champs et réessayez.',
    'Não foi possível salvar. Confira os campos e tente novamente.',
  ],
})
