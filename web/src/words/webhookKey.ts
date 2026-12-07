import { say } from '../data/words.js'

/**
 * The receiver's own key on a webhook, and a Claude Code routine —
 * `ui/WebhookKey.tsx`, the connect window and the webhooks list.
 */
export const WEBHOOK_KEY = say({
  head: ['Authorization header', 'En-tête Authorization', 'Cabeçalho Authorization'],
  hint: [
    'For a receiver that asks for its own key. Sent with every delivery and never shown again.',
    'Pour un destinataire qui demande sa propre clé. Envoyé avec chaque envoi et jamais réaffiché.',
    'Para um destinatário que pede a própria chave. Enviado em cada entrega e nunca mais exibido.',
  ],
  set: ['Set', 'Défini', 'Definido'],
  notSet: ['Not set', 'Non défini', 'Não definido'],
  add: ['Add', 'Ajouter', 'Adicionar'],
  replace: ['Replace', 'Remplacer', 'Substituir'],
  remove: ['Remove', 'Retirer', 'Remover'],
  save: ['Save', 'Enregistrer', 'Salvar'],
  cancel: ['Cancel', 'Annuler', 'Cancelar'],
  placeholder: ['Bearer …', 'Bearer …', 'Bearer …'],
  bad: [
    'Use one line of plain text, up to 1 KB.',
    'Utilisez une ligne de texte simple, 1 Ko au plus.',
    'Use uma linha de texto simples, de até 1 KB.',
  ],
  couldnt: [
    'Couldn’t save the header. Try again.',
    'Impossible d’enregistrer l’en-tête. Réessayez.',
    'Não foi possível salvar o cabeçalho. Tente novamente.',
  ],
  /* A Claude Code routine. */
  routine: ['Claude Code routine', 'Routine Claude Code', 'Rotina do Claude Code'],
  routineUrl: ['Routine URL', 'URL de la routine', 'URL da rotina'],
  routineUrlHint: [
    'From the routine’s API trigger at claude.ai/code/routines.',
    'Depuis le déclencheur API de la routine sur claude.ai/code/routines.',
    'Do gatilho de API da rotina em claude.ai/code/routines.',
  ],
  routineRights: [
    'When you connect Tuff’s MCP connector for the routine, sign in as this agent. Then it works with this agent’s rights and projects. Signed in as you, it has all of yours.',
    'Quand vous connectez le connecteur MCP de Tuff pour la routine, connectez-vous en tant que cet agent. Elle travaille alors avec les droits et les projets de cet agent. Connectée en votre nom, elle a tous les vôtres.',
    'Ao conectar o conector MCP do Tuff para a rotina, entre como este agente. Assim ela trabalha com os direitos e projetos deste agente. Conectada como você, ela tem todos os seus.',
  ],
  routineToken: ['Routine token', 'Jeton de la routine', 'Token da rotina'],
  routineTokenHint: [
    'Sent as Authorization. Up to 30 runs an hour; Tuff sends no more.',
    'Envoyé comme Authorization. 30 lancements par heure au plus ; Tuff n’en envoie pas davantage.',
    'Enviado como Authorization. Até 30 execuções por hora; o Tuff não envia mais que isso.',
  ],
  routineBadUrl: [
    'Use the routine’s URL: https://api.anthropic.com/v1/claude_code/routines/…/fire',
    'Utilisez l’URL de la routine : https://api.anthropic.com/v1/claude_code/routines/…/fire',
    'Use a URL da rotina: https://api.anthropic.com/v1/claude_code/routines/…/fire',
  ],
  routineLimit: ['Up to 30 runs an hour.', '30 lancements par heure au plus.', 'Até 30 execuções por hora.'],
  routineMade: [
    'Copy the token now — it won’t be shown again. The routine reads and answers through Tuff’s MCP connector, or with this token.',
    'Copiez le jeton maintenant : il ne sera plus affiché. La routine lit et répond via le connecteur MCP de Tuff, ou avec ce jeton.',
    'Copie o token agora — ele não será exibido de novo. A rotina lê e responde pelo conector MCP do Tuff ou com este token.',
  ],
})
