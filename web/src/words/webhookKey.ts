import { say, todoPt } from '../data/words.js'

/**
 * The receiver's own key on a webhook, and a Claude Code routine —
 * `ui/WebhookKey.tsx`, the connect window and the webhooks list.
 */
export const WEBHOOK_KEY = say({
  head: ['Authorization header', 'En-tête Authorization', todoPt('Authorization header')],
  hint: [
    'For a receiver that asks for its own key. Sent with every delivery and never shown again.',
    'Pour un destinataire qui demande sa propre clé. Envoyé avec chaque envoi et jamais réaffiché.',
    todoPt('For a receiver that asks for its own key. Sent with every delivery and never shown again.'),
  ],
  set: ['Set', 'Défini', todoPt('Set')],
  notSet: ['Not set', 'Non défini', todoPt('Not set')],
  add: ['Add', 'Ajouter', todoPt('Add')],
  replace: ['Replace', 'Remplacer', todoPt('Replace')],
  remove: ['Remove', 'Retirer', todoPt('Remove')],
  save: ['Save', 'Enregistrer', todoPt('Save')],
  cancel: ['Cancel', 'Annuler', todoPt('Cancel')],
  placeholder: ['Bearer …', 'Bearer …', todoPt('Bearer …')],
  bad: [
    'Use one line of plain text, up to 1 KB.',
    'Utilisez une ligne de texte simple, 1 Ko au plus.',
    todoPt('Use one line of plain text, up to 1 KB.'),
  ],
  couldnt: [
    'Couldn’t save the header. Try again.',
    'Impossible d’enregistrer l’en-tête. Réessayez.',
    todoPt('Couldn’t save the header. Try again.'),
  ],
  /* A Claude Code routine. */
  routine: ['Claude Code routine', 'Routine Claude Code', todoPt('Claude Code routine')],
  routineUrl: ['Routine URL', 'URL de la routine', todoPt('Routine URL')],
  routineUrlHint: [
    'From the routine’s API trigger at claude.ai/code/routines.',
    'Depuis le déclencheur API de la routine sur claude.ai/code/routines.',
    todoPt('From the routine’s API trigger at claude.ai/code/routines.'),
  ],
  routineRights: [
    'When you connect Tuff’s MCP connector for the routine, sign in as this agent. Then it works with this agent’s rights and projects. Signed in as you, it has all of yours.',
    'Quand vous connectez le connecteur MCP de Tuff pour la routine, connectez-vous en tant que cet agent. Elle travaille alors avec les droits et les projets de cet agent. Connectée en votre nom, elle a tous les vôtres.',
    todoPt(
      'When you connect Tuff’s MCP connector for the routine, sign in as this agent. Then it works with this agent’s rights and projects. Signed in as you, it has all of yours.',
    ),
  ],
  routineToken: ['Routine token', 'Jeton de la routine', todoPt('Routine token')],
  routineTokenHint: [
    'Sent as Authorization. Up to 30 runs an hour; Tuff sends no more.',
    'Envoyé comme Authorization. 30 lancements par heure au plus ; Tuff n’en envoie pas davantage.',
    todoPt('Sent as Authorization. Up to 30 runs an hour; Tuff sends no more.'),
  ],
  routineBadUrl: [
    'Use the routine’s URL: https://api.anthropic.com/v1/claude_code/routines/…/fire',
    'Utilisez l’URL de la routine : https://api.anthropic.com/v1/claude_code/routines/…/fire',
    todoPt('Use the routine’s URL: https://api.anthropic.com/v1/claude_code/routines/…/fire'),
  ],
  routineLimit: ['Up to 30 runs an hour.', '30 lancements par heure au plus.', todoPt('Up to 30 runs an hour.')],
  routineMade: [
    'Copy the token now — it won’t be shown again. The routine reads and answers through Tuff’s MCP connector, or with this token.',
    'Copiez le jeton maintenant : il ne sera plus affiché. La routine lit et répond via le connecteur MCP de Tuff, ou avec ce jeton.',
    todoPt('Copy the token now — it won’t be shown again. The routine reads and answers through Tuff’s MCP connector, or with this token.'),
  ],
})
