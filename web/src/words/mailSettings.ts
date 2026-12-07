import { say, todoPt } from '../data/words.js'

/** Setting up email — `ui/MailSettings.tsx`, on the setup screen and in Server settings. */
export const MAIL_SETTINGS = say({
  smtp: ['SMTP', 'SMTP', todoPt('SMTP')],
  resend: ['Resend', 'Resend', todoPt('Resend')],
  host: ['Server', 'Serveur', todoPt('Server')],
  hostPlaceholder: ['smtp.example.com', 'smtp.exemple.com', todoPt('smtp.example.com')],
  port: ['Port', 'Port', todoPt('Port')],
  security: ['Security', 'Sécurité', todoPt('Security')],
  tls: ['TLS', 'TLS', todoPt('TLS')],
  starttls: ['STARTTLS', 'STARTTLS', todoPt('STARTTLS')],
  none: ['None', 'Aucune', todoPt('None')],
  user: ['Username', 'Nom d’utilisateur', todoPt('Username')],
  userPlaceholder: ['Usually your email address', 'Souvent votre adresse e-mail', todoPt('Usually your email address')],
  password: ['Password', 'Mot de passe', todoPt('Password')],
  key: ['API key', 'Clé API', todoPt('API key')],
  keyPlaceholder: ['re_…', 're_…', todoPt('re_…')],
  saved: ['Saved', 'Enregistré', todoPt('Saved')],
  sender: ['Send from', 'Expéditeur', todoPt('Send from')],
  senderPlaceholder: ['Tuff <tuff@example.com>', 'Tuff <tuff@exemple.com>', todoPt('Tuff <tuff@example.com>')],
  fromEnv: ['Set by the server’s environment', 'Défini par l’environnement du serveur', todoPt('Set by the server’s environment')],
  fromEnvHint: [
    'To change it, edit SMTP_URL or RESEND_API_KEY in .env and restart Tuff.',
    'Pour le modifier, changez SMTP_URL ou RESEND_API_KEY dans .env et redémarrez Tuff.',
    todoPt('To change it, edit SMTP_URL or RESEND_API_KEY in .env and restart Tuff.'),
  ],
  via: [
    (how: string, sender: string) => `${how}, from ${sender}`,
    (how: string, sender: string) => `${how}, expéditeur ${sender}`,
    todoPt((how: string, sender: string) => `${how}, from ${sender}`),
  ],
  couldntSave: [
    'Couldn’t save. Check the fields and try again.',
    'Impossible d’enregistrer. Vérifiez les champs et réessayez.',
    todoPt('Couldn’t save. Check the fields and try again.'),
  ],
})
