import type { Context } from 'hono'
import { withoutActor, type Tx } from './db.js'
import { edition } from './edition.js'

/**
 * What the server says in a person's language.
 *
 * Three kinds of thing: the message an error carries, which a screen shows
 * as it is; what is sent to somebody who is not looking — a mail, a push;
 * and what a template puts in a new project. Each is in the language of
 * whoever reads it, which is not always whoever is asking: a push is
 * composed while somebody else acts, and an invitation is read by somebody
 * with no account yet.
 *
 * What is not here: the MCP layer's tool descriptions and answers, which
 * an agent reads and which stay English whatever its person reads, and the
 * error codes, which are the contract.
 */
export type Language = 'en' | 'fr' | 'pt' | 'zh'

/**
 * A language as it is said — a column, a header — or English. By its first
 * two letters, as the web reads a browser: `pt-BR` and `pt-PT` are the one
 * Portuguese the product writes, Brazil's.
 */
export const asLanguage = (v: unknown): Language => {
  const said = typeof v === 'string' ? v.slice(0, 2).toLowerCase() : ''
  return said === 'fr' || said === 'pt' || said === 'zh' ? said : 'en'
}

/**
 * The language a request asks to be answered in. The web sends `x-tongue`
 * with every request; the native apps and agents send nothing and are
 * answered in English, which is what their own screens are written in.
 */
export const heard = (c: Context): Language => asLanguage(c.req.header('x-tongue'))

/** Somebody's own language, for what is sent to them — `language_of`. */
export async function languageOf(tx: Tx, actorId: string): Promise<Language> {
  const [row] = await tx<{ language: string }[]>`select language_of(${actorId}) as language`
  return asLanguage(row?.language)
}

/**
 * Somebody's language for a mail, read outside any transaction — the
 * routes that send mail mostly have none.
 *
 * What the account said wins; an account that never said is `fallback`,
 * which is English for somebody who is not the one asking and the screen's
 * own language (`heard(c)`) for the person who pressed the button — a
 * reset, a confirmation, a code. `language_said`, migration 143.
 */
export async function languageFor(actorId: string, fallback: Language = 'en'): Promise<Language> {
  const [row] = await withoutActor((tx) => tx<{ language: string | null }[]>`select language_said(${actorId}) as language`)
  return row?.language ? asLanguage(row.language) : fallback
}

/** The locale a language writes dates and numbers in, as the web's `LOCALE`. */
export const LOCALES: Record<Language, string> = { en: 'en-GB', fr: 'fr-FR', pt: 'pt-BR', zh: 'zh-CN' }

/** A language as an HTML `lang` names it: the Portuguese is Brazil's. */
export const HTML_LANG: Record<Language, string> = { en: 'en', fr: 'fr', pt: 'pt-BR', zh: 'zh-CN' }

/** Which of a tuple `[en, fr, pt, zh]` a language reads. */
export const atOf = (language: Language): 0 | 1 | 2 | 3 => (language === 'fr' ? 1 : language === 'pt' ? 2 : language === 'zh' ? 3 : 0)

/**
 * Words with their French, Portuguese and Chinese beside them, the web's
 * `say` — `data/words.ts`. Each takes the same arguments as the English,
 * and a key missing from one of them fails the build. The Chinese is
 * optional: a line without it reads its English.
 */
export function say<T extends Record<string, unknown>>(
  words: { [K in keyof T]: readonly [T[K], NoInfer<T[K]>, NoInfer<T[K]>, NoInfer<T[K]>?] },
  language: Language,
): T {
  const out = {} as T
  const i = atOf(language)
  for (const k in words) out[k] = words[k][i] ?? words[k][0]
  return out
}

/**
 * Portuguese not written yet: the English, in the third place of a triple
 * until a translator replaces the whole call.
 * `web/test/portuguese.test.ts` fails while one is left in the repository.
 */
export function todoPt<T>(en: T): T {
  return en
}

/**
 * One or many: French counts nothing and one as one, and so does Brazilian
 * Portuguese (CLDR's pt `one` is i = 0..1); English only one.
 */
export const one = (n: number, language: Language): boolean => (language === 'fr' || language === 'pt' ? Math.abs(n) < 2 : n === 1)

/**
 * The French for each message an error carries, keyed by its English.
 *
 * By the English rather than by a key at every call site: a hundred and
 * more `c.json({ error: { code, message } })` stay as they are, readable
 * where they are, and the one place that knows a second language is the
 * middleware that answers in it. A message missing here goes out in
 * English — a screen half in one language is worse than none, and
 * `server/test/words.test.ts` lists every message the code can send and
 * fails on one this table has not heard of.
 */
export const ERRORS_FR: Record<string, string> = {
  /* Mark all as read. */
  'One to five hundred room ids': 'Indiquez de 1 à 500 identifiants de conversation.',
  'A schedule’s time is set by a person, in Tuff.': 'L’heure d’une planification est réglée par une personne, dans Tuff.',
  /* A workspace's own domain, and a session made on it. */
  'Passwords aren’t used here. Sign in with a code sent to your email.':
    'Les mots de passe ne sont pas utilisés ici. Connectez-vous avec un code envoyé par e-mail.',
  'Open Tuff at usetuff.com to change this.': 'Ouvrez Tuff sur usetuff.com pour modifier ceci.',
  /* A project's feedback page. */
  'This page doesn’t exist.': 'Cette page n’existe pas.',
  'This page is paused. Try again later.': 'Cette page est en pause. Réessayez plus tard.',
  'Send your request from the page.': 'Envoyez votre demande depuis la page.',
  'This page has had a lot of requests today. Try again tomorrow.': 'Cette page a reçu beaucoup de demandes aujourd’hui. Réessayez demain.',
  'Couldn’t check that you’re a person. Try again.': 'Impossible de vérifier que vous êtes une personne. Réessayez.',
  'Enter your email address.': 'Saisissez votre adresse e-mail.',
  'Too many requests. Try again later.': 'Trop de demandes. Réessayez plus tard.',
  'Add a title for your request.': 'Ajoutez un titre à votre demande.',
  'Enter your email address to send this.': 'Saisissez votre adresse e-mail pour l’envoyer.',
  'This link has expired or was already used.': 'Ce lien a expiré ou a déjà été utilisé.',
  'Couldn’t send your request. Try again.': 'Impossible d’envoyer votre demande. Réessayez.',
  'That address is taken.': 'Cette adresse est déjà prise.',
  'A page’s name and intro can’t contain web or email addresses.':
    'Le nom et l’introduction d’une page ne peuvent pas contenir d’adresse web ou e-mail.',
  'This page’s previous address still points here for 30 days. You can change it again after that.':
    'L’ancienne adresse de cette page y renvoie encore pendant 30 jours. Vous pourrez la modifier ensuite.',
  'Use 3 to 40 lowercase letters, numbers and dashes.': 'Utilisez de 3 à 40 lettres minuscules, chiffres et tirets.',
  /* Signing in, signing up and the links mail sends. */
  'Enter a code from your authenticator app.': 'Saisissez un code de votre application d’authentification.',
  'That didn’t send. Write to hello@usetuff.com.': 'L’envoi a échoué. Écrivez à hello@usetuff.com.',
  'Connected tools can’t import.': 'Les outils connectés ne peuvent pas importer.',
  'That doesn’t look like a Linear API key.': 'Cela ne ressemble pas à une clé d’API Linear.',
  'Linear didn’t accept that key.': 'Linear n’a pas accepté cette clé.',
  'Linear asked us to wait. Try again in a minute.': 'Linear nous demande de patienter. Réessayez dans une minute.',
  'Couldn’t reach Linear. Try again.': 'Impossible de joindre Linear. Réessayez.',
  /* An agent's run. */
  'This run is not running.': 'Cette exécution n’est pas en cours.',
  'This run has finished.': 'Cette exécution est terminée.',
  /* Pausing a run. */
  'Only a run working through a runner on a task can be paused.':
    'Seule une exécution en cours sur une tâche via un runner peut être mise en pause.',
  'This run is not paused.': 'Cette exécution n’est pas en pause.',
  'This agent can’t work on this task now.': 'Cet agent ne peut pas travailler sur cette tâche pour l’instant.',
  'This agent has too much work waiting. Try again later; it stays paused.':
    'Cet agent a trop de travail en attente. Réessayez plus tard ; il reste en pause.',
  'The agent is paused on this task. Press Continue to let it go on.':
    'L’agent est en pause sur cette tâche. Appuyez sur Reprendre pour qu’il continue.',
  'This agent’s runner is already waiting for work. Try again in a moment.':
    'Le runner de cet agent attend déjà du travail. Réessayez dans un instant.',
  /* Stopping an agent without a runner. */
  'Say the task_id or the conversation_id.': 'Indiquez le task_id ou le conversation_id.',
  'This agent is reached by a runner: stop its run instead.': 'Cet agent passe par un runner : arrêtez plutôt son exécution.',
  'Enter your Jira site, like acme.atlassian.net.': 'Indiquez votre site Jira, par exemple acme.atlassian.net.',
  'Enter the email and API token you use for Jira.': 'Indiquez l’e-mail et le jeton d’API que vous utilisez pour Jira.',
  'Jira didn’t accept that email and token.': 'Jira n’a pas accepté cet e-mail et ce jeton.',
  'Jira couldn’t find that.': 'Jira ne trouve pas cela.',
  'Jira asked us to wait. Try again in a minute.': 'Jira nous demande de patienter. Réessayez dans une minute.',
  'Couldn’t reach Jira. Try again.': 'Impossible de joindre Jira. Réessayez.',
  'That doesn’t look like an Asana token.': 'Cela ne ressemble pas à un jeton Asana.',
  'Asana didn’t accept that token.': 'Asana n’a pas accepté ce jeton.',
  'Asana couldn’t find that.': 'Asana ne trouve pas cela.',
  'Asana asked us to wait. Try again in a minute.': 'Asana nous demande de patienter. Réessayez dans une minute.',
  'Couldn’t reach Asana. Try again.': 'Impossible de joindre Asana. Réessayez.',
  'That doesn’t look like a Plane API key.': 'Cela ne ressemble pas à une clé d’API Plane.',
  'Enter your Plane workspace, as in app.plane.so/your-workspace.':
    'Indiquez votre espace de travail Plane, comme dans app.plane.so/votre-espace.',
  'Plane didn’t accept that key.': 'Plane n’a pas accepté cette clé.',
  'Plane couldn’t find that workspace.': 'Plane ne trouve pas cet espace de travail.',
  'Plane asked us to wait. Try again in a minute.': 'Plane nous demande de patienter. Réessayez dans une minute.',
  'Couldn’t reach Plane. Try again.': 'Impossible de joindre Plane. Réessayez.',
  'That doesn’t look like a ClickUp API token.': 'Cela ne ressemble pas à un jeton d’API ClickUp.',
  'ClickUp didn’t accept that token.': 'ClickUp n’a pas accepté ce jeton.',
  'ClickUp couldn’t find those lists.': 'ClickUp ne trouve pas ces listes.',
  'ClickUp asked us to wait. Try again in a minute.': 'ClickUp nous demande de patienter. Réessayez dans une minute.',
  'Couldn’t reach ClickUp. Try again.': 'Impossible de joindre ClickUp. Réessayez.',
  'Choose between one and fifty lists.': 'Choisissez entre une et cinquante listes.',
  'Choose at least one project.': 'Choisissez au moins un projet.',
  'Choose at least one team.': 'Choisissez au moins une équipe.',
  'An import is already running.': 'Une importation est déjà en cours.',
  /* What every import shares. */
  'Choose people who are in this workspace.': 'Choisissez des personnes de cet espace de travail.',
  'That isn’t the file this import started with.': 'Ce n’est pas le fichier avec lequel cette importation a commencé.',
  'Imports from a file are started from the web app.': 'Une importation depuis un fichier se lance depuis l’application web.',
  'You don’t have permission to create projects.': 'Vous n’avez pas l’autorisation de créer des projets.',
  'Only the workspace owner can import.': 'Seul le propriétaire de l’espace de travail peut importer.',
  'Choose a time for the reminder.': 'Choisissez une heure pour le rappel.',
  'That isn’t a valid time.': 'Cette heure n’est pas valide.',
  'That time has passed.': 'Cette heure est déjà passée.',
  'Only a muted room can come back on by itself.': 'Seule une conversation en sourdine peut se réactiver toute seule.',
  'You have too many reminders set. Remove some first.': 'Vous avez trop de rappels. Supprimez-en d’abord quelques-uns.',
  /* Scheduled messages. */
  'Choose a time to send it.': 'Choisissez quand l’envoyer.',
  'You have too many scheduled messages. Send or delete some first.':
    'Vous avez trop de messages programmés. Envoyez-en ou supprimez-en d’abord quelques-uns.',
  'You can’t send messages in that room.': 'Vous ne pouvez pas envoyer de messages dans cette discussion.',
  'The message it replies to was deleted.': 'Le message auquel il répond a été supprimé.',
  'This project is still being imported. Try again when it’s done.':
    'Ce projet est encore en cours d’importation. Réessayez quand ce sera fini.',
  'Some rows could not be read.': 'Certaines lignes n’ont pas pu être lues.',
  /* An import's page, and a body too tangled to read — `mcp/markdown.ts`. */
  'This is too much to import at once. Import fewer at a time.': 'C’est trop à importer en une fois. Importez-en moins à la fois.',
  'This text is too complex to read. Simplify it and try again.': 'Ce texte est trop complexe à lire. Simplifiez-le et réessayez.',
  'Too much is being read right now. Try again in a moment.': 'Trop de textes sont en cours de lecture. Réessayez dans un instant.',
  'Too many requests. Try again tomorrow.': 'Trop de demandes. Réessayez demain.',
  'Too many attempts. Try again in a few minutes.': 'Trop de tentatives. Réessayez dans quelques minutes.',
  'Too many attempts. Try again in a minute.': 'Trop de tentatives. Réessayez dans une minute.',
  'Too many requests. Try again in a minute.': 'Trop de requêtes. Réessayez dans une minute.',
  /* Link previews with every place taken — `http/preview.ts`. */
  'Too many links being read. Try again in a moment.': 'Trop de liens sont en cours de lecture. Réessayez dans un instant.',
  'Couldn’t create that workspace. Try again.': 'Impossible de créer cet espace de travail. Réessayez.',
  'Enter the code from your authenticator app.': 'Saisissez le code de votre application d’authentification.',
  'That code didn’t match. Try again.': 'Ce code est incorrect. Réessayez.',
  'Confirm your email first. Check your inbox for the link.':
    'Confirmez d’abord votre adresse e-mail. Le lien se trouve dans votre boîte de réception.',
  'They haven’t confirmed their email yet.': 'Cette personne n’a pas encore confirmé son adresse e-mail.',
  'That email address already has an account.': 'Un compte existe déjà avec cette adresse e-mail.',
  'This link has already been used or has expired.': 'Ce lien a déjà été utilisé ou a expiré.',
  'This invitation is no longer valid.': 'Cette invitation n’est plus valide.',
  'This link is no longer valid.': 'Ce lien n’est plus valide.',
  'This invitation is for a different email address.': 'Cette invitation est destinée à une autre adresse e-mail.',
  /* An invitation mailed to a workspace's own domain, taken only there. */
  'Accept this invitation from the link in its email.': 'Acceptez cette invitation depuis le lien de son e-mail.',
  'That email already has an account. Use its password to join.':
    'Un compte existe déjà avec cette adresse e-mail. Utilisez son mot de passe pour rejoindre l’espace de travail.',
  'Your password needs at least 12 characters.': 'Votre mot de passe doit comporter au moins 12 caractères.',
  'Connected tools can’t join workspaces.': 'Les outils connectés ne peuvent pas rejoindre d’espace de travail.',
  /* Account: the name, the password, the address, the second factor, the data. */
  'Enter your name.': 'Saisissez votre nom.',
  'Connected tools can’t change your password.': 'Les outils connectés ne peuvent pas changer votre mot de passe.',
  'Fill in both passwords.': 'Saisissez les deux mots de passe.',
  'Use at least 12 characters.': 'Utilisez au moins 12 caractères.',
  'Your account doesn’t have a password yet.': 'Votre compte n’a pas encore de mot de passe.',
  'That didn’t match. Try again.': 'Ce que vous avez saisi ne correspond pas. Réessayez.',
  'Connected tools can’t change your email address.': 'Les outils connectés ne peuvent pas changer votre adresse e-mail.',
  'Only the owner, or somebody the owner allows, can connect an agent.':
    'Seul le propriétaire, ou une personne qu’il autorise, peut connecter un agent.',
  'No workspace at that address.': 'Aucun espace de travail à cette adresse.',
  /* An agent's question with choices. */
  'Only a question with choices is answered.': 'Seule une question à choix peut recevoir une réponse.',
  'No such choice.': 'Ce choix n’existe pas.',
  'Someone already answered this question.': 'Quelqu’un a déjà répondu à cette question.',
  'This agent takes written answers only from the people it takes work from. Choose one of its answers.':
    'Cet agent n’accepte de réponses écrites que des personnes dont il prend le travail. Choisissez une de ses réponses.',
  'An approval is answered with a choice.': 'Une approbation se répond par un choix.',
  'A board keeps no templates.': 'Un tableau ne garde pas de modèles.',
  'Only an agent asks a question with choices.': 'Seul un agent pose une question à choix.',
  'No one who can see this task can be asked.': 'Personne qui voit cette tâche ne peut être interrogé.',
  /* An agent's approval. */
  'what (1–200 characters), kind (like github.merge) and ref are expected.':
    'what (1 à 200 caractères), kind (comme github.merge) et ref sont attendus.',
  'Only an agent asks for approval.': 'Seul un agent demande une autorisation.',
  'No one who may approve this can see this task.': 'Personne qui peut approuver ceci ne voit cette tâche.',
  'Only the agent that asked closes its question.': 'Seul l’agent qui l’a posée peut fermer sa question.',
  'This question is closed already.': 'Cette question est déjà fermée.',
  'An approval keeps the words it was asked with.': 'Une demande d’autorisation garde les mots avec lesquels elle a été posée.',
  'This question was closed without an answer.': 'Cette question a été fermée sans réponse.',
  /* An agent's live status. */
  'Say what you are doing, or null to stop.': 'Dites ce que vous faites, ou null pour arrêter.',
  'A thread needs its conversation_id.': 'Un fil de discussion a besoin de son conversation_id.',
  'Its owner’s account is gone, so there is nobody to give it back to.':
    'Le compte de son propriétaire n’existe plus : il n’y a personne à qui le rendre.',
  'The workspace wasn’t deleted. Try again.': 'L’espace de travail n’a pas été supprimé. Réessayez.',
  'It isn’t deleted, or its thirty days are over.': 'Il n’est pas supprimé, ou ses trente jours sont passés.',
  'Only the owner can delete the workspace.': 'Seul le propriétaire peut supprimer l’espace de travail.',
  'Type the workspace’s name as it’s written.': 'Saisissez le nom de l’espace de travail tel qu’il est écrit.',
  'An agent’s webhook needs a public https URL.': 'Le webhook d’un agent doit utiliser une URL https publique.',
  'An agent can only join projects the person who connected it is on.':
    'Un agent ne peut rejoindre que les projets dont fait partie la personne qui l’a connecté.',
  'Choose projects you are on.': 'Choisissez des projets dont vous faites partie.',
  'They’re no longer in this workspace.': 'Cette personne ne fait plus partie de cet espace de travail.',
  'You are no longer in this workspace.': 'Vous ne faites plus partie de cet espace de travail.',
  'Connected tools can’t change how you sign in.': 'Les outils connectés ne peuvent pas changer votre façon de vous connecter.',
  'This sign-in method isn’t set up.': 'Ce moyen de connexion n’est pas configuré.',
  'Only the Tuff app can do this.': 'Seule l’application Tuff peut faire cela.',
  'Start again.': 'Recommencez.',
  'This took too long. Try again.': 'Cela a pris trop de temps. Réessayez.',
  'That account already signs in to another Tuff account.': 'Ce compte permet déjà de se connecter à un autre compte Tuff.',
  'This is how you sign in. Set a password before removing it.':
    'C’est votre moyen de connexion. Définissez un mot de passe avant de le retirer.',
  'Enter a valid email address.': 'Saisissez une adresse e-mail valide.',
  'That’s already your email address.': 'C’est déjà votre adresse e-mail.',
  'Too many links sent this hour. Try again later.': 'Trop de liens envoyés en une heure. Réessayez plus tard.',
  'There’s no pending email change.': 'Aucun changement d’adresse e-mail n’est en attente.',
  'Your password is what’s asked for.': 'C’est votre mot de passe qui est demandé.',
  'There is no second factor to turn off.': 'Il n’y a pas de second facteur à désactiver.',
  'Too many codes sent this hour. Try again later.': 'Trop de codes envoyés en une heure. Réessayez plus tard.',
  'Two-factor authentication is already on.': 'L’authentification à deux facteurs est déjà activée.',
  'Enter your password.': 'Saisissez votre mot de passe.',
  'Set up two-factor authentication from Account in your browser, or update the app.':
    'Configurez l’authentification à deux facteurs depuis Compte dans votre navigateur, ou mettez l’application à jour.',
  'Enter the code we emailed you.': 'Saisissez le code que nous vous avons envoyé par e-mail.',
  'Turn off two-factor authentication first. You’ll need your password.':
    'Désactivez d’abord l’authentification à deux facteurs. Votre mot de passe vous sera demandé.',
  'Choose a valid time zone.': 'Choisissez un fuseau horaire valide.',
  'You’ve just downloaded your data. Try again in an hour.': 'Vous venez de télécharger vos données. Réessayez dans une heure.',
  'You’re the last owner of this server. Add another owner first.':
    'Vous êtes le dernier propriétaire de ce serveur. Ajoutez d’abord un autre propriétaire.',
  'Sign-up is closed on this server. Ask someone here for an invitation.':
    'Les inscriptions sont fermées sur ce serveur. Demandez une invitation à quelqu’un qui l’utilise.',
  'Deleting this workspace would leave this server with no owner who can sign in. Add another owner in Server settings first.':
    'Supprimer cet espace de travail laisserait ce serveur sans propriétaire capable de se connecter. Ajoutez d’abord un autre propriétaire dans les paramètres du serveur.',
  'That account hasn’t confirmed its email yet.': 'Ce compte n’a pas encore confirmé son adresse e-mail.',
  'No account has that email.': 'Aucun compte n’utilise cette adresse e-mail.',
  'The server needs at least one owner.': 'Le serveur doit avoir au moins un propriétaire.',
  'Your account has no email.': 'Votre compte n’a pas d’adresse e-mail.',
  'Hand over the workspaces you own first.': 'Transférez d’abord les espaces de travail dont vous êtes propriétaire.',
  /* Leaving. */
  'You’re not in any workspace.': 'Vous ne faites partie d’aucun espace de travail.',
  'You’re not in any workspace yet. Sign in on the web to create one or accept an invitation.':
    'Vous ne faites encore partie d’aucun espace de travail. Connectez-vous sur le web pour en créer un ou accepter une invitation.',
  'You can’t leave a direct message, but you can hide it.': 'Vous ne pouvez pas quitter un message direct, mais vous pouvez le masquer.',
  'You’re the only one in this channel. Delete it instead.': 'Vous êtes la seule personne de ce canal. Supprimez-le plutôt.',
  'You own this workspace. Hand it over to someone else before you leave.':
    'Vous êtes propriétaire de cet espace de travail. Transférez-le à quelqu’un d’autre avant de partir.',
  'This workspace isn’t waiting for an answer.': 'Cet espace de travail n’attend pas de réponse.',
  'Say join or leave.': 'Indiquez rejoindre ou quitter.',
  'You own this workspace, so you can’t leave it. Join it to hand it over.':
    'Vous êtes propriétaire de cet espace de travail, vous ne pouvez donc pas le quitter. Rejoignez-le pour le transférer.',
  'Connected tools can’t turn on notifications.': 'Les outils connectés ne peuvent pas activer les notifications.',
  'Connected tools can’t send notifications.': 'Les outils connectés ne peuvent pas envoyer de notifications.',
  'Connected tools can’t turn off notifications.': 'Les outils connectés ne peuvent pas désactiver les notifications.',
  'Connected tools can add people to a channel but not take anyone out.':
    'Les outils connectés peuvent ajouter des personnes à un canal, mais pas en retirer.',
  'Sign in again to turn on notifications on this device.': 'Reconnectez-vous pour activer les notifications sur cet appareil.',
  /* The workspace, its people and its owner. */
  'Too many new workspaces today. Try again tomorrow.': 'Trop de nouveaux espaces de travail aujourd’hui. Réessayez demain.',
  'That address was just taken. Try another one.': 'Cette adresse vient d’être prise. Essayez-en une autre.',
  'That can’t be used as an address.': 'Cette adresse ne peut pas être utilisée.',
  'A workspace has one owner. Hand it over in the workspace’s settings.':
    'Un espace de travail n’a qu’un propriétaire. Transférez-le dans les paramètres de l’espace de travail.',
  'You can’t change your own role or permissions.': 'Vous ne pouvez pas modifier votre propre rôle ni vos autorisations.',
  'You can’t remove yourself.': 'Vous ne pouvez pas vous retirer vous-même.',
  'Connected tools can’t invite people.': 'Les outils connectés ne peuvent pas inviter de personnes.',
  'You don’t have permission to invite people.': 'Vous n’avez pas l’autorisation d’inviter des personnes.',
  'A workspace has one owner. Invite them as a member, then hand the workspace over in its settings.':
    'Un espace de travail n’a qu’un propriétaire. Invitez cette personne comme membre, puis transférez-lui l’espace de travail dans ses paramètres.',
  'Choose at least one project for these permissions.': 'Choisissez au moins un projet pour ces autorisations.',
  'You can only give these permissions on projects you manage.':
    'Vous ne pouvez donner ces autorisations que sur les projets que vous gérez.',
  'Only the owner can hand the workspace over.': 'Seul le propriétaire peut transférer l’espace de travail.',
  'Choose who to hand it to.': 'Choisissez à qui le transférer.',
  'You’re the owner already.': 'Vous êtes déjà le propriétaire.',
  'They aren’t in this workspace any more.': 'Cette personne ne fait plus partie de cet espace de travail.',
  /* Agents and tokens. */
  'Only you can connect an agent, signed in here.': 'Pour connecter un agent, connectez-vous ici vous-même.',
  'You don’t have permission to connect agents.': 'Vous n’avez pas l’autorisation de connecter des agents.',
  'This connection link isn’t valid.': 'Ce lien de connexion n’est pas valide.',
  'You don’t manage this agent.': 'Vous ne gérez pas cet agent.',
  'Connected tools can’t manage tokens.': 'Les outils connectés ne peuvent pas gérer les jetons.',
  'You don’t have permission to manage tokens.': 'Vous n’avez pas l’autorisation de gérer les jetons.',
  'Tokens for specific projects aren’t available yet.': 'Les jetons limités à certains projets ne sont pas encore disponibles.',
  'Connected tools can’t revoke tokens.': 'Les outils connectés ne peuvent pas révoquer de jetons.',
  'Webhooks need a public https URL.': 'Les webhooks doivent utiliser une URL https publique.',
  'Give the webhook a name.': 'Donnez un nom au webhook.',
  'A room can have 20 webhooks.': 'Un canal peut avoir 20 webhooks.',
  /* A webhook that creates tasks. */
  'Choose what sends to it and a list.': 'Choisissez ce qui l’alimente et une liste.',
  'Only a project’s channel can have a webhook that creates tasks.': 'Seul le canal d’un projet peut avoir un webhook qui crée des tâches.',
  'Use a signing secret of 16 characters or more.': 'Utilisez un secret de signature d’au moins 16 caractères.',
  'Choose a list of this project that doesn’t finish tasks.': 'Choisissez une liste de ce projet qui ne termine pas les tâches.',
  'This webhook doesn’t take a signing secret.': 'Ce webhook ne prend pas de secret de signature.',
  'Paste the secret the tool shows you.': 'Collez le secret affiché par l’outil.',
  /* Projects, tasks, lists and sprints. */
  'Not a cursor': 'Ce curseur n’est pas valide.',
  'You can’t change your own permissions.': 'Vous ne pouvez pas modifier vos propres autorisations.',
  'Owners already have every permission.': 'Les propriétaires ont déjà toutes les autorisations.',
  'A subtask can’t have subtasks.': 'Une sous-tâche ne peut pas avoir de sous-tâches.',
  'A task with subtasks can’t be a subtask.': 'Une tâche qui a des sous-tâches ne peut pas devenir une sous-tâche.',
  'A subtask repeats with its task.': 'Une sous-tâche se répète avec sa tâche.',
  /* A time on a repeat, and Run now. */
  'A time needs the task to repeat on days, not counted from when it’s done.':
    'Une heure nécessite que la tâche se répète certains jours, pas à compter de sa fin.',
  'This task doesn’t run at a time.': 'Cette tâche ne s’exécute pas à heure fixe.',
  'No agent is on this task.': 'Aucun agent n’est sur cette tâche.',
  'A trial run can’t be paused. Stop it instead.': 'Un essai ne peut pas être mis en pause. Arrêtez-le plutôt.',
  'No agent here can take a trial now. One may already be working on this task, or its runner can’t do a trial.':
    'Aucun agent ne peut faire d’essai maintenant. Un agent travaille peut-être déjà sur cette tâche, ou son runner ne peut pas faire d’essai.',
  'An agent can run at most 20 tasks at a time.': 'Un agent peut exécuter au plus 20 tâches à heure fixe.',
  'A workspace can have at most 200 tasks that run at a time.':
    'Un espace de travail peut avoir au plus 200 tâches qui s’exécutent à heure fixe.',
  'It ran less than 15 minutes ago. Try again in a few minutes.':
    'Elle s’est exécutée il y a moins de 15 minutes. Réessayez dans quelques minutes.',
  'That label belongs to another project.': 'Cette étiquette appartient à un autre projet.',
  'Slack isn’t set up on this server.': 'Slack n’est pas configuré sur ce serveur.',
  'That link has run out. Connect Slack again.': 'Ce lien a expiré. Connectez Slack à nouveau.',
  'Slack didn’t confirm it. Try again.': 'Slack ne l’a pas confirmé. Réessayez.',
  'That Slack workspace is connected to another Tuff workspace.':
    'Cet espace de travail Slack est connecté à un autre espace de travail Tuff.',
  'Slack didn’t answer. Try again in a moment.': 'Slack n’a pas répondu. Réessayez dans un instant.',
  'Connect Slack in the workspace’s settings first.': 'Connectez d’abord Slack dans les paramètres de l’espace de travail.',
  'Slack stopped accepting Tuff. The owner connects it again in Settings.':
    'Slack n’accepte plus Tuff. Le propriétaire le reconnecte dans les paramètres.',
  'Tuff can’t post in that channel. In a private channel, add the app first.':
    'Tuff ne peut pas publier dans ce canal. Pour un canal privé, ajoutez d’abord l’application.',
  'GitHub isn’t set up on this server.': 'GitHub n’est pas configuré sur ce serveur.',
  'That link has run out. Connect GitHub again.': 'Ce lien a expiré. Connectez GitHub à nouveau.',
  'That installation isn’t one this workspace started.': 'Cette installation n’a pas été lancée depuis cet espace de travail.',
  'That GitHub account is connected to another workspace.': 'Ce compte GitHub est connecté à un autre espace de travail.',
  'Connect GitHub in the workspace’s settings first.': 'Connectez d’abord GitHub dans les paramètres de l’espace de travail.',
  'The Tuff app can’t see that repository.': 'L’application Tuff n’a pas accès à ce dépôt.',
  'Type the repository’s full name to confirm: it’s public, and so will everything synced to it be.':
    'Saisissez le nom complet du dépôt pour confirmer : il est public, et tout ce qui y sera synchronisé le sera aussi.',
  'GitHub didn’t confirm it. Try again.': 'GitHub ne l’a pas confirmé. Réessayez.',
  'That GitHub account is linked to somebody else.': 'Ce compte GitHub est lié à quelqu’un d’autre.',
  'Connect your own GitHub in Account settings first, so Tuff can see this installation is yours.':
    'Connectez d’abord votre propre GitHub dans les paramètres du compte, pour que Tuff voie que cette installation est la vôtre.',
  'Connect your own GitHub with access to that repository to link it.':
    'Connectez votre propre GitHub, avec accès à ce dépôt, pour le lier.',
  'Waiting for GitHub. Try again in a moment.': 'En attente de GitHub. Réessayez dans un instant.',
  /* `http/pullMerge.ts`: Approve & merge on a task's pull request. */
  'Only you can merge, signed in here.': 'Pour fusionner, connectez-vous ici en personne.',
  'Connect your GitHub to merge from Tuff.': 'Connectez votre GitHub pour fusionner depuis Tuff.',
  'Say merge: true, a method (squash, merge or rebase) and the head commit.':
    'Indiquez merge: true, une méthode (squash, merge ou rebase) et le commit de tête.',
  'This can’t be merged now.': 'Impossible de fusionner pour le moment.',
  'New commits were pushed. Look again before merging.': 'De nouveaux commits ont été poussés. Vérifiez à nouveau avant de fusionner.',
  'This repository doesn’t allow that way of merging.': 'Ce dépôt n’autorise pas cette méthode de fusion.',
  'Couldn’t reach GitHub. Try again.': 'Impossible de joindre GitHub. Réessayez.',
  'GitHub refused the merge.': 'GitHub a refusé la fusion.',
  'GitHub didn’t merge it.': 'GitHub ne l’a pas fusionnée.',
  'Your GitHub can’t see this repository.': 'Votre GitHub ne voit pas ce dépôt.',
  'This isn’t the project’s repository.': 'Ce n’est pas le dépôt du projet.',
  'Your GitHub can’t merge into this repository.': 'Votre GitHub ne peut pas fusionner dans ce dépôt.',
  'GitHub doesn’t have this pull request.': 'GitHub n’a pas cette pull request.',
  'This pull request isn’t into the project’s repository.': 'Cette pull request ne vise pas le dépôt du projet.',
  'This pull request is already merged.': 'Cette pull request est déjà fusionnée.',
  'This pull request is closed.': 'Cette pull request est fermée.',
  'This pull request is a draft.': 'Cette pull request est un brouillon.',
  'This pull request comes from a fork. Merge it on GitHub if you mean to.':
    'Cette pull request vient d’un fork. Fusionnez-la sur GitHub si c’est voulu.',
  'This pull request has conflicts. Resolve them on GitHub first.': 'Cette pull request a des conflits. Résolvez-les d’abord sur GitHub.',
  'Checks failed on this pull request.': 'Les vérifications ont échoué sur cette pull request.',
  'Checks are still running on this pull request.': 'Les vérifications sont encore en cours sur cette pull request.',
  'GitHub is still checking this pull request for conflicts. Try again in a moment.':
    'GitHub vérifie encore les conflits de cette pull request. Réessayez dans un instant.',
  'This branch is behind its base. Update it on GitHub first.':
    'Cette branche est en retard sur sa base. Mettez-la à jour d’abord sur GitHub.',
  'GitHub’s branch protection doesn’t allow merging this yet.': 'La protection de branche de GitHub ne permet pas encore de la fusionner.',
  'Only whoever installed the app on GitHub can connect it.':
    'Seule la personne qui a installé l’application sur GitHub peut la connecter.',
  'That repository is linked to another project.': 'Ce dépôt est lié à un autre projet.',
  'A sample project can’t be linked to a repository.': 'Un projet d’exemple ne peut pas être lié à un dépôt.',
  'Somebody you chose isn’t on this project.': 'Une des personnes choisies ne fait pas partie de ce projet.',
  'A project needs at least one tool.': 'Un projet a besoin d’au moins un outil.',
  'A link starts with http:// or https://.': 'Un lien commence par http:// ou https://.',
  'An agent can’t be on an event.': 'Un agent ne peut pas participer à un événement.',
  'An all-day event has days, not times.': 'Un événement sur la journée a des jours, pas des heures.',
  'An all-day event needs its first day.': 'Un événement sur la journée a besoin de son premier jour.',
  'An event is never done: it repeats from its first day.':
    'Un événement n’est jamais terminé : il se répète à partir de son premier jour.',
  'An event lasts a year at most.': 'Un événement dure un an au plus.',
  'Choose dates within 25 years of today.': 'Choisissez des dates à moins de 25\u00a0ans d’aujourd’hui.',
  'A repeating event has to end before it starts again.': 'Un événement qui se répète doit se terminer avant de recommencer.',
  'An event needs its start and its end.': 'Un événement a besoin d’un début et d’une fin.',
  'An event with times has no days of its own.': 'Un événement avec des heures n’a pas de jours à lui.',
  'Not a reminder this event can have.': 'Ce rappel n’est pas possible pour cet événement.',
  'Not a time zone.': 'Ce n’est pas un fuseau horaire.',
  'This event can’t be saved as it is.': 'Cet événement ne peut pas être enregistré tel quel.',
  'The end is before the start.': 'La fin est avant le début.',
  'That sprint belongs to another project.': 'Ce sprint appartient à un autre projet.',
  'A task can’t wait on itself.': 'Une tâche ne peut pas s’attendre elle-même.',
  'That would make a loop: it already waits on this task.': 'Cela créerait une boucle : elle attend déjà cette tâche.',
  'A task can wait on fifty things at most.': 'Une tâche peut attendre cinquante tâches au plus.',
  'That project is archived.': 'Ce projet est archivé.',
  'That list belongs to another project.': 'Cette liste appartient à un autre projet.',
  'A subtask is copied with its task.': 'Une sous-tâche est copiée avec sa tâche.',
  'Couldn’t move the task there. Try again.': 'Impossible de déplacer la tâche à cet endroit. Réessayez.',
  'Couldn’t put the task there. Try again.': 'Impossible de placer la tâche à cet endroit. Réessayez.',
  'The end date can’t be before the start date.': 'La date de fin ne peut pas être antérieure à la date de début.',
  'Choose another list to move the tasks to.': 'Choisissez une autre liste où déplacer les tâches.',
  'Choose where to move this list’s tasks.': 'Choisissez où déplacer les tâches de cette liste.',
  'Import isn’t available yet.': 'L’importation n’est pas encore disponible.',
  'Unknown source': 'Source inconnue.',
  'Couldn’t read that export. Check the file and try again.': 'Impossible de lire cet export. Vérifiez le fichier et réessayez.',
  /* Chat. */
  'You can’t delete a direct conversation, but you can leave it.':
    'Vous ne pouvez pas supprimer une conversation directe, mais vous pouvez la quitter.',
  'You can only import into an empty chat.': 'Vous ne pouvez importer que dans une discussion vide.',
  'Only files from Slack can be imported.': 'Seuls les fichiers de Slack peuvent être importés.',
  'Couldn’t get that file from Slack.': 'Impossible de récupérer ce fichier depuis Slack.',
  'That id is taken': 'Cet identifiant est déjà pris.',
  'One emoji': 'Un seul emoji.',
  'Only messages in a project can become tasks or posts.': 'Seuls les messages d’un projet peuvent devenir des tâches ou des annonces.',
  /* Docs, files and pictures. */
  'Too many picture uploads. Try again later.': 'Trop d’images importées. Réessayez plus tard.',
  /* An agent renamed. */
  'Give it a name.': 'Donnez-lui un nom.',
  /* A webhook's events and its test. */
  'Choose events from the list.': 'Choisissez des événements dans la liste.',
  'Turn the webhook on to send a test.': 'Activez le webhook pour envoyer un test.',
  'Too many tests. Try again later.': 'Trop de tests. Réessayez plus tard.',
  /* Twenty of a workspace's own — migration 294. */
  'A workspace can have up to 20 webhooks. Delete one you no longer use first.':
    'Un espace de travail peut avoir jusqu’à 20 webhooks. Supprimez-en un dont vous ne vous servez plus.',
  /* The receiver's own key, and a Claude Code routine. */
  'The Authorization header must be one line of plain text, up to 1 KB.':
    'L’en-tête Authorization doit tenir sur une ligne de texte simple, 1 Ko au plus.',
  'A routine’s URL is https://api.anthropic.com/v1/claude_code/routines/…/fire.':
    'L’URL d’une routine est https://api.anthropic.com/v1/claude_code/routines/…/fire.',
  'A Claude Code routine needs its token.': 'Une routine Claude Code a besoin de son jeton.',
  'This agent has no webhook.': 'Cet agent n’a pas de webhook.',
  /* A link's address — `docs/specs/docs.md`. */
  'Only a link has an address to change.': 'Seul un lien a une adresse à modifier.',
  /* An invitation sent again. */
  'Too many invitations sent today. Try again tomorrow.': 'Trop d’invitations envoyées aujourd’hui. Réessayez demain.',
  'Couldn’t send the invitation. Try again.': 'Impossible d’envoyer l’invitation. Réessayez.',
  'This invitation’s email address isn’t valid. Revoke it and invite again.':
    'L’adresse e-mail de cette invitation n’est pas valide. Révoquez-la et invitez à nouveau.',
  'You can only invite people onto projects you are on.':
    'Vous ne pouvez inviter des personnes que dans les projets dont vous faites partie.',
  'Use a PNG, JPEG, GIF or WebP image.': 'Utilisez une image PNG, JPEG, GIF ou WebP.',
  'Pick one of the faces.': 'Choisissez l’un des visages.',
  'Images can be up to 2 MB.': 'Les images ne doivent pas dépasser 2 Mo.',
  'Only this server’s owners can create workspaces.': 'Seuls les propriétaires de ce serveur peuvent créer des espaces de travail.',
  'Choose at least one person on this project.': 'Choisissez au moins une personne de ce projet.',
  'This is too long to send. Make it shorter or split it up.': 'C’est trop long pour être envoyé. Raccourcissez-le ou divisez-le.',
  'This is too long to save. Make it shorter or move part of it into a document.':
    'C’est trop long pour être enregistré. Raccourcissez-le ou déplacez-en une partie dans un document.',
  'This workspace is full.': 'Cet espace de travail est complet.',
  'Something changed in the meantime. Nothing was deleted. Try again.':
    'Quelque chose a changé entre-temps. Rien n’a été supprimé. Réessayez.',
  'This workspace is out of storage.': 'Cet espace de travail n’a plus d’espace de stockage.',
  'No file': 'Aucun fichier.',
  'The display version can be up to 2 MB.': 'La version d’affichage ne doit pas dépasser 2 Mo.',
  'Use a JPEG or WebP image.': 'Utilisez une image JPEG ou WebP.',
  'Only images can have a display version.': 'Seules les images peuvent avoir une version d’affichage.',
  'Give 1 to 100 file ids, separated by commas.': 'Indiquez de 1 à 100 identifiants de fichier, séparés par des virgules.',
  'This is a document, not an uploaded file. Read it with read_doc.': 'C’est un document, pas un fichier importé. Lisez-le avec read_doc.',
  'Give a project or a conversation, and 1 to 50 task handles like ACM-41, separated by commas.':
    'Indiquez un projet ou une conversation, et de 1 à 50 identifiants de tâche comme ACM-41, séparés par des virgules.',
  'Only a written document can be shared to the web.': 'Seul un document rédigé peut être partagé sur le Web.',
  /* An announcement kept as a draft. */
  'A draft has no schedule.': 'Un brouillon ne peut pas être programmé.',
  'Publish it before anyone can reply.': 'Publiez-la avant que quiconque puisse y répondre.',
  /* Seen by. */
  'Only a written document says who saw it.': 'Seul un document rédigé indique qui l’a vu.',
  'A draft isn’t seen by anyone yet.': 'Personne d’autre ne voit encore un brouillon.',
  /* Who a document is for. */
  'Publish this document to everyone on the project before sharing it to the web.':
    'Publiez ce document pour toutes les personnes du projet avant de le partager sur le Web.',
  'Only a written document can be kept to some people.': 'Seul un document rédigé peut être réservé à certaines personnes.',
  'Choose people who are on this project.': 'Choisissez des personnes qui font partie de ce projet.',
  /* Who can edit a document. */
  'Only a written document can be kept to some editors.': 'Seul un document rédigé peut limiter qui le modifie.',
  'Choose people who can see this document.': 'Choisissez des personnes qui peuvent voir ce document.',
  // A list an agent takes.
  'Choose an agent on this project.': 'Choisissez un agent de ce projet.',
  /* Whom an agent takes work from. */
  'Choose who can give it work.': 'Choisissez qui peut lui confier du travail.',
  /* An agent's settings. */
  'Choose up to 100 people.': 'Choisissez jusqu’à 100 personnes.',
  'Choose a CLI from the list.': 'Choisissez une CLI dans la liste.',
  'A model’s ID can only have letters, digits, dots, dashes, colons, slashes and underscores.':
    'L’identifiant d’un modèle ne peut contenir que des lettres, des chiffres, des points, des tirets, des deux-points, des barres obliques et des tirets bas.',
  'Choose how hard it thinks.': 'Choisissez avec quelle intensité il réfléchit.',
  'Choose from 1 to 8 at once.': 'Choisissez de 1 à 8 en parallèle.',
  'Keep the description under 255 characters.': 'Limitez la description à 255 caractères.',
  'Keep the instructions under 4,000 characters.': 'Limitez les instructions à 4 000 caractères.',
  'This agent is running as many tasks as it takes at once. Try again in a moment.':
    'Cet agent traite déjà autant de tâches qu’il en accepte à la fois. Réessayez dans un instant.',
  'A list that finishes tasks can’t have an agent.': 'Une liste qui termine les tâches ne peut pas avoir d’agent.',
  'This link is for another account. Sign in to the account that asked for the change, then confirm.':
    'Ce lien est destiné à un autre compte. Connectez-vous au compte qui a demandé le changement, puis confirmez.',
  'Open this link in a browser and confirm the change there.': 'Ouvrez ce lien dans un navigateur et confirmez le changement.',
  'Open this link in a browser signed in to the account that asked for the change, and confirm it there.':
    'Ouvrez ce lien dans un navigateur connecté au compte qui a demandé le changement, et confirmez-le.',
  'Open this link in a browser and approve the change there.': 'Ouvrez ce lien dans un navigateur et approuvez le changement.',
  'Open the link from the email and press Confirm.': 'Ouvrez le lien de l’e-mail et appuyez sur Confirmer.',
  'a list is taken only by an agent of its workspace': 'Seul un agent de cet espace de travail peut prendre une liste.',
  'Only a written document holds pictures and files.': 'Seul un document rédigé peut contenir des images et des fichiers.',
  'Only a written document can be a template.': 'Seul un document rédigé peut servir de modèle.',
  // A project's instructions for agents.
  'Only a written document can be the instructions for agents.': 'Seul un document rédigé peut servir d’instructions pour les agents.',
  'Publish this document to everyone on the project first. Agents read only what the whole project can.':
    'Publiez d’abord ce document pour toutes les personnes du projet. Les agents ne lisent que ce que tout le projet peut lire.',
  'Not yours to say what agents read here.': 'Ce n’est pas à vous de choisir ce que les agents lisent ici.',
  'A project can have up to 20 documents for agents.': 'Un projet peut avoir jusqu’à 20 documents pour les agents.',
  'Only a written document has a colour and an icon.': 'Seul un document rédigé a une couleur et une icône.',
  'A folder takes a colour, not an icon.': 'Un dossier prend une couleur, pas une icône.',
  'Say which file is to go for good.': 'Indiquez quel fichier supprimer définitivement.',
  'No such template.': 'Ce modèle n’existe pas.',
  'This document isn’t shared.': 'Ce document n’est pas partagé.',
  /* A comment on words. */
  'Those words are no longer in the document.': 'Ce texte ne figure plus dans le document.',
  'Choose some words to comment on.': 'Sélectionnez le texte à commenter.',
  'Only a comment on words in a document is resolved.': 'Seul un commentaire sur un texte d’un document peut être résolu.',
  /* Writing a document together. */
  'This document changed since it was read. Read it again, then make the change.':
    'Ce document a changé depuis sa lecture. Relisez-le, puis faites la modification.',
  'This document is too large to add more. Remove something first.':
    'Ce document est trop volumineux pour en ajouter davantage. Supprimez d’abord du contenu.',
  /* Some words changed in place. */
  'Send a body or edits, not both.': 'Envoyez un contenu ou des modifications, pas les deux.',
  'Only a written document’s words can be edited.': 'Seuls les mots d’un document rédigé peuvent être modifiés.',
  'This edit_id was used for different edits in the last ten minutes. Give these edits a new edit_id.':
    'Cet edit_id a servi pour d’autres modifications ces dix dernières minutes. Donnez un nouvel edit_id à ces modifications.',
  /* Writing on what was read. */
  'This task changed after you read it. Read it again and write the description on what it says now.':
    'Cette tâche a changé depuis votre lecture. Relisez-la et rédigez la description à partir de son contenu actuel.',
  'This announcement changed after you read it. Read it again and write the body on what it says now.':
    'Cette annonce a changé depuis votre lecture. Relisez-la et rédigez le contenu à partir de son contenu actuel.',
  'Send the whole set or what to add and take off, not both.':
    'Envoyez l’ensemble complet ou ce qu’il faut ajouter et retirer, pas les deux.',
  'Read the document first and send its rev as base_rev.': 'Lisez d’abord le document et envoyez sa rev comme base_rev.',
  'Couldn’t move it there. Try again.': 'Impossible de le déplacer à cet endroit. Réessayez.',
  'No preview for that link.': 'Aucun aperçu pour ce lien.',
  /* One person on a task, unless the project says several. */
  'A task in this project can have one assignee. To add more, turn on Several people on a task in the project’s settings.':
    'Une tâche de ce projet ne peut avoir qu’un seul responsable. Pour en ajouter d’autres, activez Plusieurs personnes sur une tâche dans les paramètres du projet.',
  /* A client older than the server. */
  'Update the server': 'Mettez à jour le serveur.',
  /* The database's own refusals, which `onError` answers as `invalid`
     with the words it raised them with — `109_what_the_audit_found.sql`,
     `116_an_import_speaks_only_for_the_room.sql`. A caller's mistake rather
     than a person's, but a screen shows whatever comes back. */
  'a list from another project': 'Cette liste appartient à un autre projet.',
  'a sprint from another project': 'Ce sprint appartient à un autre projet.',
  'a task from another project': 'Cette tâche appartient à un autre projet.',
  'a folder from another project': 'Ce dossier appartient à un autre projet.',
  /* A tree that would not be one — migration 353. */
  'not a folder': 'Ce n’est pas un dossier.',
  'a deleted folder': 'Ce dossier a été supprimé.',
  'a folder inside itself': 'Un dossier ne peut pas être placé dans lui-même.',
  'folders nested too deep': 'Les dossiers vont jusqu’à quatre niveaux au plus.',
  'A folder can’t go inside itself or a folder in it.':
    'Un dossier ne peut pas être placé dans lui-même ni dans un dossier qu’il contient.',
  'Folders go four levels deep at most.': 'Les dossiers vont jusqu’à quatre niveaux au plus.',
  'That isn’t a folder.': 'Ce n’est pas un dossier.',
  /* A document downloaded. */
  'Ask for format=md or format=html.': 'Demandez format=md ou format=html.',
  'This is an uploaded file. Download it as it is.': 'C’est un fichier importé. Téléchargez-le tel quel.',
  'A link has nothing to download.': 'Un lien n’a rien à télécharger.',
  'A folder can’t be downloaded.': 'Un dossier ne peut pas être téléchargé.',
  'You’ve downloaded a lot just now. Try again in an hour.': 'Vous avez beaucoup téléchargé à l’instant. Réessayez dans une heure.',
  'Another download is still being made. Try again in a moment.':
    'Un autre téléchargement est encore en préparation. Réessayez dans un instant.',
  'A folder holds files, not words.': 'Un dossier contient des fichiers, pas du texte.',
  'a message from another room': 'Ce message appartient à une autre conversation.',
  'a comment on something else': 'Ce commentaire porte sur autre chose.',
  'not said yet': 'Un message ne peut pas être daté dans le futur.',
  /* Your own server's first opening, and its mail. */
  'This setup link doesn’t work. Use the link from the server’s log or setup.sh.':
    'Ce lien de configuration ne fonctionne pas. Utilisez le lien du journal du serveur ou de setup.sh.',
  'This server already has an owner. Sign in.': 'Ce serveur a déjà un propriétaire. Connectez-vous.',
  'Fill in every field.': 'Remplissez tous les champs.',
  'Enter an email address to send it to.': 'Saisissez l’adresse e-mail à laquelle l’envoyer.',
  'Enter your name, your email and a password of at least 12 characters.':
    'Saisissez votre nom, votre adresse e-mail et un mot de passe d’au moins 12 caractères.',
  'This server is set up for another email. Use the one in OWNER_EMAIL.':
    'Ce serveur est configuré pour une autre adresse e-mail. Utilisez celle d’OWNER_EMAIL.',
  'That’s the development account. Use your own email.': 'C’est le compte de développement. Utilisez votre propre adresse e-mail.',
  'Write the sender as tuff@example.com or Tuff <tuff@example.com>.':
    'Écrivez l’expéditeur sous la forme tuff@exemple.com ou Tuff <tuff@exemple.com>.',
  'That isn’t a Resend API key.': 'Ce n’est pas une clé API Resend.',
  'Write the server as smtp.example.com, without smtp:// or a port.':
    'Écrivez le serveur sous la forme smtp.exemple.com, sans smtp:// ni port.',
  'Use port 465, 587, 25 or 2525.': 'Utilisez le port 465, 587, 25 ou 2525.',
  'Without TLS, Tuff only sends through a server on this machine or its own network, with no user or password.':
    'Sans TLS, Tuff n’envoie que par un serveur sur cette machine ou son réseau, sans nom d’utilisateur ni mot de passe.',
  'Mail is set by the server’s environment. Change SMTP_URL or RESEND_API_KEY there.':
    'L’envoi d’e-mails est défini par l’environnement du serveur. Modifiez-y SMTP_URL ou RESEND_API_KEY.',
  'Enter the password. It’s asked again when the server or the user changes.':
    'Saisissez le mot de passe. Il est redemandé quand le serveur ou le nom d’utilisateur change.',
  'Enter the API key.': 'Saisissez la clé API.',
  'Couldn’t find that server. Check its name.': 'Impossible de trouver ce serveur. Vérifiez son nom.',
  'That server is on a private network. Tuff sends only to public mail servers unless SMTP_ALLOW_PRIVATE=1 is set on the server.':
    'Ce serveur se trouve sur un réseau privé. Tuff n’envoie qu’à des serveurs de messagerie publics, sauf si SMTP_ALLOW_PRIVATE=1 est défini sur le serveur.',
  'Not allowed.': 'Action non autorisée.',
  /* Read only, and a project's AI budget. */
  'Only whoever connected this agent can give it full access.':
    'Seule la personne qui a connecté cet agent peut lui donner un accès complet.',
  'This connection can only read. Whoever connected it can give it full access.':
    'Cette connexion peut seulement lire. La personne qui l’a connectée peut lui donner un accès complet.',
  'A session can’t start with “run:”. Those lines are written by the runner.':
    'Une session ne peut pas commencer par « run: ». Ces lignes sont écrites par le runner.',
  'One report can say at most 1,000,000,000 tokens and $10,000.': 'Un relevé peut indiquer au plus 1 000 000 000 de tokens et 10 000 $.',
  'Give tokens, dollars or both, or null to take the budget off.':
    'Indiquez des tokens, des dollars ou les deux, ou null pour retirer le budget.',
  /* An agent's memory, and a message that restarts a run. */
  'Only an agent keeps a memory, through its own token.': 'Seul un agent tient une mémoire, avec son propre jeton.',
  'Say what to remember.': 'Dites ce qu’il faut retenir.',
  'Only someone who can stop this agent here can restart it.': 'Seule une personne qui peut arrêter cet agent ici peut le relancer.',

  /* Local. */
  'That image is incomplete — the file ends before the picture does. Upload the original file exactly as it was saved, without shortening or altering it.':
    'Cette image est incomplète — le fichier se termine avant la fin de l’image. Téléversez le fichier original exactement tel qu’il a été enregistré, sans le raccourcir ni le modifier.',

  /* Local. */
  'That image is incomplete — the file ends before the picture does.':
    'Cette image est incomplète — le fichier se termine avant la fin de l’image.',

  /* Local. */
  'Choose another project to move the task to.': 'Choisissez un autre projet vers lequel déplacer la tâche.',
}

/* The Portuguese, keyed the same way. */
export const ERRORS_PT: Record<string, string> = {
  /* Mark all as read. */
  'One to five hundred room ids': 'Informe de 1 a 500 ids de conversa.',
  'A schedule’s time is set by a person, in Tuff.': 'O horário de um agendamento é definido por uma pessoa, no Tuff.',
  /* A workspace's own domain, and a session made on it. */
  'Passwords aren’t used here. Sign in with a code sent to your email.':
    'Senhas não são usadas aqui. Entre com um código enviado para o seu e-mail.',
  'Open Tuff at usetuff.com to change this.': 'Abra o Tuff em usetuff.com para mudar isso.',
  /* A project's feedback page. */
  'This page doesn’t exist.': 'Esta página não existe.',
  'This page is paused. Try again later.': 'Esta página está pausada. Tente novamente mais tarde.',
  'Send your request from the page.': 'Envie seu pedido pela página.',
  'This page has had a lot of requests today. Try again tomorrow.': 'Esta página recebeu muitos pedidos hoje. Tente novamente amanhã.',
  'Couldn’t check that you’re a person. Try again.': 'Não foi possível verificar se você é uma pessoa. Tente novamente.',
  'Enter your email address.': 'Digite seu endereço de e-mail.',
  'Too many requests. Try again later.': 'Muitas solicitações. Tente novamente mais tarde.',
  'Add a title for your request.': 'Adicione um título ao seu pedido.',
  'Enter your email address to send this.': 'Digite seu endereço de e-mail para enviar.',
  'This link has expired or was already used.': 'Este link expirou ou já foi usado.',
  'Couldn’t send your request. Try again.': 'Não foi possível enviar seu pedido. Tente novamente.',
  'That address is taken.': 'Esse endereço já está em uso.',
  'A page’s name and intro can’t contain web or email addresses.':
    'O nome e a introdução de uma página não podem conter endereços da web ou de e-mail.',
  'This page’s previous address still points here for 30 days. You can change it again after that.':
    'O endereço anterior desta página continua levando para cá por 30 dias. Depois disso, você pode mudá-lo de novo.',
  'Use 3 to 40 lowercase letters, numbers and dashes.': 'Use de 3 a 40 letras minúsculas, números e hifens.',
  /* Signing in, signing up and the links mail sends. */
  'Enter a code from your authenticator app.': 'Digite um código do seu app autenticador.',
  'That didn’t send. Write to hello@usetuff.com.': 'Não foi enviado. Escreva para hello@usetuff.com.',
  'Connected tools can’t import.': 'Ferramentas conectadas não podem importar.',
  'That doesn’t look like a Linear API key.': 'Isso não parece uma chave de API do Linear.',
  'Linear didn’t accept that key.': 'O Linear não aceitou essa chave.',
  'Linear asked us to wait. Try again in a minute.': 'O Linear pediu para esperarmos. Tente novamente em um minuto.',
  'Couldn’t reach Linear. Try again.': 'Não foi possível acessar o Linear. Tente novamente.',
  /* An agent's run. */
  'This run is not running.': 'Esta execução não está em andamento.',
  'This run has finished.': 'Esta execução já terminou.',
  /* Pausing a run. */
  'Only a run working through a runner on a task can be paused.':
    'Só uma execução que trabalha por meio de um runner em uma tarefa pode ser pausada.',
  'This run is not paused.': 'Esta execução não está pausada.',
  'This agent can’t work on this task now.': 'Este agente não pode trabalhar nesta tarefa agora.',
  'This agent has too much work waiting. Try again later; it stays paused.':
    'Este agente tem trabalho demais na fila. Tente novamente mais tarde; ele continua pausado.',
  'The agent is paused on this task. Press Continue to let it go on.':
    'O agente está pausado nesta tarefa. Clique em Continuar para deixá-lo seguir.',
  'This agent’s runner is already waiting for work. Try again in a moment.':
    'O runner deste agente já está esperando trabalho. Tente novamente em instantes.',
  /* Stopping an agent without a runner. */
  'Say the task_id or the conversation_id.': 'Informe o task_id ou o conversation_id.',
  'This agent is reached by a runner: stop its run instead.': 'Este agente é acessado por um runner: pare a execução dele.',
  'Enter your Jira site, like acme.atlassian.net.': 'Digite o seu site do Jira, como acme.atlassian.net.',
  'Enter the email and API token you use for Jira.': 'Digite o e-mail e o token de API que você usa no Jira.',
  'Jira didn’t accept that email and token.': 'O Jira não aceitou esse e-mail e token.',
  'Jira couldn’t find that.': 'O Jira não encontrou isso.',
  'Jira asked us to wait. Try again in a minute.': 'O Jira pediu para esperarmos. Tente novamente em um minuto.',
  'Couldn’t reach Jira. Try again.': 'Não foi possível acessar o Jira. Tente novamente.',
  'That doesn’t look like an Asana token.': 'Isso não parece um token do Asana.',
  'Asana didn’t accept that token.': 'O Asana não aceitou esse token.',
  'Asana couldn’t find that.': 'O Asana não encontrou isso.',
  'Asana asked us to wait. Try again in a minute.': 'O Asana pediu para esperarmos. Tente novamente em um minuto.',
  'Couldn’t reach Asana. Try again.': 'Não foi possível acessar o Asana. Tente novamente.',
  'That doesn’t look like a Plane API key.': 'Isso não parece uma chave de API do Plane.',
  'Enter your Plane workspace, as in app.plane.so/your-workspace.':
    'Digite o seu espaço de trabalho do Plane, como em app.plane.so/seu-espaco.',
  'Plane didn’t accept that key.': 'O Plane não aceitou essa chave.',
  'Plane couldn’t find that workspace.': 'O Plane não encontrou esse espaço de trabalho.',
  'Plane asked us to wait. Try again in a minute.': 'O Plane pediu para esperarmos. Tente novamente em um minuto.',
  'Couldn’t reach Plane. Try again.': 'Não foi possível acessar o Plane. Tente novamente.',
  'That doesn’t look like a ClickUp API token.': 'Isso não parece um token de API do ClickUp.',
  'ClickUp didn’t accept that token.': 'O ClickUp não aceitou esse token.',
  'ClickUp couldn’t find those lists.': 'O ClickUp não encontrou essas listas.',
  'ClickUp asked us to wait. Try again in a minute.': 'O ClickUp pediu para esperarmos. Tente novamente em um minuto.',
  'Couldn’t reach ClickUp. Try again.': 'Não foi possível acessar o ClickUp. Tente novamente.',
  'Choose between one and fifty lists.': 'Escolha de uma a cinquenta listas.',
  'Choose at least one project.': 'Escolha pelo menos um projeto.',
  'Choose at least one team.': 'Escolha pelo menos uma equipe.',
  'An import is already running.': 'Já há uma importação em andamento.',
  /* What every import shares. */
  'Choose people who are in this workspace.': 'Escolha pessoas que estão neste espaço de trabalho.',
  'That isn’t the file this import started with.': 'Este não é o arquivo com que esta importação começou.',
  'Imports from a file are started from the web app.': 'Importações de um arquivo são iniciadas no app web.',
  'You don’t have permission to create projects.': 'Você não tem permissão para criar projetos.',
  'Only the workspace owner can import.': 'Só o proprietário do espaço de trabalho pode importar.',
  'Choose a time for the reminder.': 'Escolha um horário para o lembrete.',
  'That isn’t a valid time.': 'Esse horário não é válido.',
  'That time has passed.': 'Esse horário já passou.',
  'Only a muted room can come back on by itself.': 'Só uma sala silenciada pode voltar a notificar sozinha.',
  'You have too many reminders set. Remove some first.': 'Você tem lembretes demais. Remova alguns primeiro.',
  /* Scheduled messages. */
  'Choose a time to send it.': 'Escolha um horário para enviar.',
  'You have too many scheduled messages. Send or delete some first.':
    'Você tem mensagens agendadas demais. Envie ou exclua algumas primeiro.',
  'You can’t send messages in that room.': 'Você não pode enviar mensagens nessa sala.',
  'The message it replies to was deleted.': 'A mensagem a que ela responde foi excluída.',
  'This project is still being imported. Try again when it’s done.':
    'Este projeto ainda está sendo importado. Tente novamente quando terminar.',
  'Some rows could not be read.': 'Algumas linhas não puderam ser lidas.',
  /* An import's page, and a body too tangled to read — `mcp/markdown.ts`. */
  'This is too much to import at once. Import fewer at a time.': 'Isso é demais para importar de uma vez. Importe menos de cada vez.',
  'This text is too complex to read. Simplify it and try again.': 'Este texto é complexo demais para ler. Simplifique-o e tente novamente.',
  'Too much is being read right now. Try again in a moment.': 'Há muita coisa sendo lida agora. Tente novamente em instantes.',
  'Too many requests. Try again tomorrow.': 'Muitas solicitações. Tente novamente amanhã.',
  'Too many attempts. Try again in a few minutes.': 'Muitas tentativas. Tente novamente em alguns minutos.',
  'Too many attempts. Try again in a minute.': 'Muitas tentativas. Tente novamente em um minuto.',
  'Too many requests. Try again in a minute.': 'Muitas solicitações. Tente novamente em um minuto.',
  /* Link previews with every place taken — `http/preview.ts`. */
  'Too many links being read. Try again in a moment.': 'Muitos links sendo lidos. Tente novamente em instantes.',
  'Couldn’t create that workspace. Try again.': 'Não foi possível criar esse espaço de trabalho. Tente novamente.',
  'Enter the code from your authenticator app.': 'Digite o código do seu app autenticador.',
  'That code didn’t match. Try again.': 'Esse código não confere. Tente novamente.',
  'Confirm your email first. Check your inbox for the link.': 'Confirme seu e-mail primeiro. Procure o link na sua caixa de entrada.',
  'They haven’t confirmed their email yet.': 'Essa pessoa ainda não confirmou o e-mail.',
  'That email address already has an account.': 'Esse endereço de e-mail já tem uma conta.',
  'This link has already been used or has expired.': 'Este link já foi usado ou expirou.',
  'This invitation is no longer valid.': 'Este convite não é mais válido.',
  'This link is no longer valid.': 'Este link não é mais válido.',
  'This invitation is for a different email address.': 'Este convite é para outro endereço de e-mail.',
  /* An invitation mailed to a workspace's own domain, taken only there. */
  'Accept this invitation from the link in its email.': 'Aceite este convite pelo link do e-mail dele.',
  'That email already has an account. Use its password to join.': 'Esse e-mail já tem uma conta. Use a senha dela para entrar.',
  'Your password needs at least 12 characters.': 'Sua senha precisa ter pelo menos 12 caracteres.',
  'Connected tools can’t join workspaces.': 'Ferramentas conectadas não podem entrar em espaços de trabalho.',
  /* Account: the name, the password, the address, the second factor, the data. */
  'Enter your name.': 'Digite seu nome.',
  'Connected tools can’t change your password.': 'Ferramentas conectadas não podem mudar sua senha.',
  'Fill in both passwords.': 'Preencha as duas senhas.',
  'Use at least 12 characters.': 'Use pelo menos 12 caracteres.',
  'Your account doesn’t have a password yet.': 'Sua conta ainda não tem senha.',
  'That didn’t match. Try again.': 'Não confere. Tente novamente.',
  'Connected tools can’t change your email address.': 'Ferramentas conectadas não podem mudar seu endereço de e-mail.',
  'Only the owner, or somebody the owner allows, can connect an agent.':
    'Só o proprietário, ou alguém que ele autorize, pode conectar um agente.',
  'No workspace at that address.': 'Nenhum espaço de trabalho nesse endereço.',
  /* An agent's question with choices. */
  'Only a question with choices is answered.': 'Só uma pergunta com opções pode ser respondida.',
  'No such choice.': 'Essa opção não existe.',
  'Someone already answered this question.': 'Alguém já respondeu a esta pergunta.',
  'This agent takes written answers only from the people it takes work from. Choose one of its answers.':
    'Este agente só aceita respostas escritas das pessoas de quem recebe trabalho. Escolha uma das respostas dele.',
  'An approval is answered with a choice.': 'Uma aprovação é respondida com uma opção.',
  'A board keeps no templates.': 'Um quadro não guarda modelos.',
  'Only an agent asks a question with choices.': 'Só um agente faz uma pergunta com opções.',
  'No one who can see this task can be asked.': 'Ninguém que possa ver esta tarefa pode ser consultado.',
  /* An agent's approval. */
  'what (1–200 characters), kind (like github.merge) and ref are expected.':
    'São esperados what (1–200 caracteres), kind (como github.merge) e ref.',
  'Only an agent asks for approval.': 'Só um agente pede aprovação.',
  'No one who may approve this can see this task.': 'Ninguém que possa aprovar isso consegue ver esta tarefa.',
  'Only the agent that asked closes its question.': 'Só o agente que perguntou pode encerrar a pergunta.',
  'This question is closed already.': 'Esta pergunta já está encerrada.',
  'An approval keeps the words it was asked with.': 'Uma aprovação mantém as palavras com que foi pedida.',
  'This question was closed without an answer.': 'Esta pergunta foi encerrada sem resposta.',
  /* An agent's live status. */
  'Say what you are doing, or null to stop.': 'Diga o que você está fazendo, ou null para parar.',
  'A thread needs its conversation_id.': 'Um tópico precisa do seu conversation_id.',
  'Its owner’s account is gone, so there is nobody to give it back to.':
    'A conta do proprietário não existe mais, então não há a quem devolver.',
  'The workspace wasn’t deleted. Try again.': 'O espaço de trabalho não foi excluído. Tente novamente.',
  'It isn’t deleted, or its thirty days are over.': 'Não está excluído, ou os trinta dias já acabaram.',
  'Only the owner can delete the workspace.': 'Só o proprietário pode excluir o espaço de trabalho.',
  'Type the workspace’s name as it’s written.': 'Digite o nome do espaço de trabalho exatamente como está escrito.',
  'An agent’s webhook needs a public https URL.': 'O webhook de um agente precisa de uma URL https pública.',
  'An agent can only join projects the person who connected it is on.':
    'Um agente só pode entrar em projetos dos quais a pessoa que o conectou participa.',
  'Choose projects you are on.': 'Escolha projetos dos quais você participa.',
  'They’re no longer in this workspace.': 'Essa pessoa não está mais neste espaço de trabalho.',
  'You are no longer in this workspace.': 'Você não está mais neste espaço de trabalho.',
  'Connected tools can’t change how you sign in.': 'Ferramentas conectadas não podem mudar a forma como você entra.',
  'This sign-in method isn’t set up.': 'Esta forma de entrar não está configurada.',
  'Only the Tuff app can do this.': 'Só o app do Tuff pode fazer isso.',
  'Start again.': 'Comece de novo.',
  'This took too long. Try again.': 'Demorou demais. Tente novamente.',
  'That account already signs in to another Tuff account.': 'Essa conta já entra em outra conta do Tuff.',
  'This is how you sign in. Set a password before removing it.': 'É assim que você entra. Defina uma senha antes de remover.',
  'Enter a valid email address.': 'Digite um endereço de e-mail válido.',
  'That’s already your email address.': 'Esse já é o seu endereço de e-mail.',
  'Too many links sent this hour. Try again later.': 'Muitos links enviados nesta hora. Tente novamente mais tarde.',
  'There’s no pending email change.': 'Não há nenhuma troca de e-mail pendente.',
  'Your password is what’s asked for.': 'É a sua senha que é pedida.',
  'There is no second factor to turn off.': 'Não há segundo fator para desativar.',
  'Too many codes sent this hour. Try again later.': 'Muitos códigos enviados nesta hora. Tente novamente mais tarde.',
  'Two-factor authentication is already on.': 'A autenticação de dois fatores já está ativada.',
  'Enter your password.': 'Digite sua senha.',
  'Set up two-factor authentication from Account in your browser, or update the app.':
    'Configure a autenticação de dois fatores em Conta, no navegador, ou atualize o app.',
  'Enter the code we emailed you.': 'Digite o código que enviamos por e-mail.',
  'Turn off two-factor authentication first. You’ll need your password.':
    'Desative a autenticação de dois fatores primeiro. Você vai precisar da sua senha.',
  'Choose a valid time zone.': 'Escolha um fuso horário válido.',
  'You’ve just downloaded your data. Try again in an hour.': 'Você acabou de baixar seus dados. Tente novamente em uma hora.',
  'You’re the last owner of this server. Add another owner first.':
    'Você é o último proprietário deste servidor. Adicione outro proprietário primeiro.',
  'Sign-up is closed on this server. Ask someone here for an invitation.':
    'O cadastro está fechado neste servidor. Peça um convite a alguém daqui.',
  'Deleting this workspace would leave this server with no owner who can sign in. Add another owner in Server settings first.':
    'Excluir este espaço de trabalho deixaria este servidor sem nenhum proprietário que consiga entrar. Adicione outro proprietário nas configurações do servidor primeiro.',
  'That account hasn’t confirmed its email yet.': 'Essa conta ainda não confirmou o e-mail.',
  'No account has that email.': 'Nenhuma conta tem esse e-mail.',
  'The server needs at least one owner.': 'O servidor precisa de pelo menos um proprietário.',
  'Your account has no email.': 'Sua conta não tem e-mail.',
  'Hand over the workspaces you own first.': 'Transfira primeiro os espaços de trabalho dos quais você é proprietário.',
  /* Leaving. */
  'You’re not in any workspace.': 'Você não está em nenhum espaço de trabalho.',
  'You’re not in any workspace yet. Sign in on the web to create one or accept an invitation.':
    'Você ainda não está em nenhum espaço de trabalho. Entre pela web para criar um ou aceitar um convite.',
  'You can’t leave a direct message, but you can hide it.': 'Você não pode sair de uma mensagem direta, mas pode ocultá-la.',
  'You’re the only one in this channel. Delete it instead.': 'Você é a única pessoa neste canal. Exclua o canal.',
  'You own this workspace. Hand it over to someone else before you leave.':
    'Você é o proprietário deste espaço de trabalho. Transfira-o para outra pessoa antes de sair.',
  'This workspace isn’t waiting for an answer.': 'Este espaço de trabalho não está esperando uma resposta.',
  'Say join or leave.': 'Informe join ou leave.',
  'You own this workspace, so you can’t leave it. Join it to hand it over.':
    'Você é o proprietário deste espaço de trabalho e não pode sair dele. Entre nele para transferi-lo.',
  'Connected tools can’t turn on notifications.': 'Ferramentas conectadas não podem ativar notificações.',
  'Connected tools can’t send notifications.': 'Ferramentas conectadas não podem enviar notificações.',
  'Connected tools can’t turn off notifications.': 'Ferramentas conectadas não podem desativar notificações.',
  'Connected tools can add people to a channel but not take anyone out.':
    'Ferramentas conectadas podem adicionar pessoas a um canal, mas não remover ninguém.',
  'Sign in again to turn on notifications on this device.': 'Entre de novo para ativar as notificações neste dispositivo.',
  /* The workspace, its people and its owner. */
  'Too many new workspaces today. Try again tomorrow.': 'Muitos espaços de trabalho novos hoje. Tente novamente amanhã.',
  'That address was just taken. Try another one.': 'Esse endereço acabou de ser usado. Tente outro.',
  'That can’t be used as an address.': 'Isso não pode ser usado como endereço.',
  'A workspace has one owner. Hand it over in the workspace’s settings.':
    'Um espaço de trabalho tem um único proprietário. Transfira-o nas configurações do espaço de trabalho.',
  'You can’t change your own role or permissions.': 'Você não pode mudar sua própria função ou suas permissões.',
  'You can’t remove yourself.': 'Você não pode remover a si mesmo.',
  'Connected tools can’t invite people.': 'Ferramentas conectadas não podem convidar pessoas.',
  'You don’t have permission to invite people.': 'Você não tem permissão para convidar pessoas.',
  'A workspace has one owner. Invite them as a member, then hand the workspace over in its settings.':
    'Um espaço de trabalho tem um único proprietário. Convide a pessoa como membro e depois transfira o espaço de trabalho nas configurações dele.',
  'Choose at least one project for these permissions.': 'Escolha pelo menos um projeto para essas permissões.',
  'You can only give these permissions on projects you manage.': 'Você só pode dar essas permissões em projetos que você gerencia.',
  'Only the owner can hand the workspace over.': 'Só o proprietário pode transferir o espaço de trabalho.',
  'Choose who to hand it to.': 'Escolha para quem transferir.',
  'You’re the owner already.': 'Você já é o proprietário.',
  'They aren’t in this workspace any more.': 'Essa pessoa não está mais neste espaço de trabalho.',
  /* Agents and tokens. */
  'Only you can connect an agent, signed in here.': 'Só você pode conectar um agente, com a sua sessão aqui.',
  'You don’t have permission to connect agents.': 'Você não tem permissão para conectar agentes.',
  'This connection link isn’t valid.': 'Este link de conexão não é válido.',
  'You don’t manage this agent.': 'Você não gerencia este agente.',
  'Connected tools can’t manage tokens.': 'Ferramentas conectadas não podem gerenciar tokens.',
  'You don’t have permission to manage tokens.': 'Você não tem permissão para gerenciar tokens.',
  'Tokens for specific projects aren’t available yet.': 'Tokens para projetos específicos ainda não estão disponíveis.',
  'Connected tools can’t revoke tokens.': 'Ferramentas conectadas não podem revogar tokens.',
  'Webhooks need a public https URL.': 'Webhooks precisam de uma URL https pública.',
  'Give the webhook a name.': 'Dê um nome ao webhook.',
  'A room can have 20 webhooks.': 'Uma sala pode ter 20 webhooks.',
  /* A webhook that creates tasks. */
  'Choose what sends to it and a list.': 'Escolha o que envia para ele e uma lista.',
  'Only a project’s channel can have a webhook that creates tasks.': 'Só o canal de um projeto pode ter um webhook que cria tarefas.',
  'Use a signing secret of 16 characters or more.': 'Use um segredo de assinatura com 16 caracteres ou mais.',
  'Choose a list of this project that doesn’t finish tasks.': 'Escolha uma lista deste projeto que não conclua tarefas.',
  'This webhook doesn’t take a signing secret.': 'Este webhook não aceita segredo de assinatura.',
  'Paste the secret the tool shows you.': 'Cole o segredo que a ferramenta mostra.',
  /* Projects, tasks, lists and sprints. */
  'Not a cursor': 'Não é um cursor.',
  'You can’t change your own permissions.': 'Você não pode mudar suas próprias permissões.',
  'Owners already have every permission.': 'Proprietários já têm todas as permissões.',
  'A subtask can’t have subtasks.': 'Uma subtarefa não pode ter subtarefas.',
  'A task with subtasks can’t be a subtask.': 'Uma tarefa com subtarefas não pode ser uma subtarefa.',
  'A subtask repeats with its task.': 'Uma subtarefa se repete com a tarefa dela.',
  /* A time on a repeat, and Run now. */
  'A time needs the task to repeat on days, not counted from when it’s done.':
    'Um horário exige que a tarefa se repita em dias definidos, não contados a partir da conclusão.',
  'This task doesn’t run at a time.': 'Esta tarefa não é executada em um horário.',
  'No agent is on this task.': 'Nenhum agente está nesta tarefa.',
  'A trial run can’t be paused. Stop it instead.': 'Um teste não pode ser pausado. Pare o teste.',
  'No agent here can take a trial now. One may already be working on this task, or its runner can’t do a trial.':
    'Nenhum agente pode fazer um teste agora. Talvez um já esteja trabalhando nesta tarefa, ou o runner dele não faz testes.',
  'An agent can run at most 20 tasks at a time.': 'Um agente pode executar no máximo 20 tarefas com horário.',
  'A workspace can have at most 200 tasks that run at a time.':
    'Um espaço de trabalho pode ter no máximo 200 tarefas executadas em um horário.',
  'It ran less than 15 minutes ago. Try again in a few minutes.':
    'Ela foi executada há menos de 15 minutos. Tente novamente em alguns minutos.',
  'That label belongs to another project.': 'Essa etiqueta pertence a outro projeto.',
  'Slack isn’t set up on this server.': 'O Slack não está configurado neste servidor.',
  'That link has run out. Connect Slack again.': 'Esse link expirou. Conecte o Slack de novo.',
  'Slack didn’t confirm it. Try again.': 'O Slack não confirmou. Tente novamente.',
  'That Slack workspace is connected to another Tuff workspace.':
    'Esse espaço de trabalho do Slack está conectado a outro espaço de trabalho do Tuff.',
  'Slack didn’t answer. Try again in a moment.': 'O Slack não respondeu. Tente novamente em instantes.',
  'Connect Slack in the workspace’s settings first.': 'Conecte o Slack nas configurações do espaço de trabalho primeiro.',
  'Slack stopped accepting Tuff. The owner connects it again in Settings.':
    'O Slack deixou de aceitar o Tuff. O proprietário pode conectá-lo de novo em Configurações.',
  'Tuff can’t post in that channel. In a private channel, add the app first.':
    'O Tuff não pode publicar nesse canal. Em um canal privado, adicione o app primeiro.',
  'GitHub isn’t set up on this server.': 'O GitHub não está configurado neste servidor.',
  'That link has run out. Connect GitHub again.': 'Esse link expirou. Conecte o GitHub de novo.',
  'That installation isn’t one this workspace started.': 'Essa instalação não foi iniciada por este espaço de trabalho.',
  'That GitHub account is connected to another workspace.': 'Essa conta do GitHub está conectada a outro espaço de trabalho.',
  'Connect GitHub in the workspace’s settings first.': 'Conecte o GitHub nas configurações do espaço de trabalho primeiro.',
  'The Tuff app can’t see that repository.': 'O app do Tuff não consegue ver esse repositório.',
  'Type the repository’s full name to confirm: it’s public, and so will everything synced to it be.':
    'Digite o nome completo do repositório para confirmar: ele é público, e tudo o que for sincronizado com ele também será.',
  'GitHub didn’t confirm it. Try again.': 'O GitHub não confirmou. Tente novamente.',
  'That GitHub account is linked to somebody else.': 'Essa conta do GitHub está vinculada a outra pessoa.',
  'Connect your own GitHub in Account settings first, so Tuff can see this installation is yours.':
    'Conecte primeiro o seu próprio GitHub nas configurações da conta, para que o Tuff veja que esta instalação é sua.',
  'Connect your own GitHub with access to that repository to link it.':
    'Conecte o seu próprio GitHub com acesso a esse repositório para vinculá-lo.',
  'Waiting for GitHub. Try again in a moment.': 'Aguardando o GitHub. Tente novamente em instantes.',
  /* `http/pullMerge.ts`: Approve & merge on a task's pull request. */
  'Only you can merge, signed in here.': 'Só você pode fazer o merge, com a sua sessão aqui.',
  'Connect your GitHub to merge from Tuff.': 'Conecte o seu GitHub para fazer merge pelo Tuff.',
  'Say merge: true, a method (squash, merge or rebase) and the head commit.':
    'Informe merge: true, um método (squash, merge ou rebase) e o commit mais recente.',
  'This can’t be merged now.': 'Não é possível fazer o merge agora.',
  'New commits were pushed. Look again before merging.': 'Novos commits foram enviados. Confira de novo antes do merge.',
  'This repository doesn’t allow that way of merging.': 'Este repositório não permite essa forma de merge.',
  'Couldn’t reach GitHub. Try again.': 'Não foi possível acessar o GitHub. Tente novamente.',
  'GitHub refused the merge.': 'O GitHub recusou o merge.',
  'GitHub didn’t merge it.': 'O GitHub não fez o merge.',
  'Your GitHub can’t see this repository.': 'O seu GitHub não consegue ver este repositório.',
  'This isn’t the project’s repository.': 'Este não é o repositório do projeto.',
  'Your GitHub can’t merge into this repository.': 'O seu GitHub não pode fazer merge neste repositório.',
  'GitHub doesn’t have this pull request.': 'O GitHub não tem este pull request.',
  'This pull request isn’t into the project’s repository.': 'Este pull request não é para o repositório do projeto.',
  'This pull request is already merged.': 'Este pull request já foi mesclado.',
  'This pull request is closed.': 'Este pull request está fechado.',
  'This pull request is a draft.': 'Este pull request é um rascunho.',
  'This pull request comes from a fork. Merge it on GitHub if you mean to.':
    'Este pull request vem de um fork. Faça o merge no GitHub, se for essa a intenção.',
  'This pull request has conflicts. Resolve them on GitHub first.': 'Este pull request tem conflitos. Resolva-os no GitHub primeiro.',
  'Checks failed on this pull request.': 'As verificações falharam neste pull request.',
  'Checks are still running on this pull request.': 'As verificações ainda estão em andamento neste pull request.',
  'GitHub is still checking this pull request for conflicts. Try again in a moment.':
    'O GitHub ainda está verificando conflitos neste pull request. Tente novamente em instantes.',
  'This branch is behind its base. Update it on GitHub first.': 'Este branch está atrás da base. Atualize-o no GitHub primeiro.',
  'GitHub’s branch protection doesn’t allow merging this yet.': 'A proteção de branch do GitHub ainda não permite o merge.',
  'Only whoever installed the app on GitHub can connect it.': 'Só quem instalou o app no GitHub pode conectá-lo.',
  'That repository is linked to another project.': 'Esse repositório está vinculado a outro projeto.',
  'A sample project can’t be linked to a repository.': 'Um projeto de exemplo não pode ser vinculado a um repositório.',
  'Somebody you chose isn’t on this project.': 'Alguém que você escolheu não está neste projeto.',
  'A project needs at least one tool.': 'Um projeto precisa de pelo menos uma ferramenta.',
  'A link starts with http:// or https://.': 'Um link começa com http:// ou https://.',
  'An agent can’t be on an event.': 'Um agente não pode participar de um evento.',
  'An all-day event has days, not times.': 'Um evento de dia inteiro tem dias, não horários.',
  'An all-day event needs its first day.': 'Um evento de dia inteiro precisa do primeiro dia.',
  'An event is never done: it repeats from its first day.': 'Um evento nunca é concluído: ele se repete a partir do primeiro dia.',
  'An event lasts a year at most.': 'Um evento dura no máximo um ano.',
  'Choose dates within 25 years of today.': 'Escolha datas dentro de 25 anos a partir de hoje.',
  'A repeating event has to end before it starts again.': 'Um evento que se repete precisa terminar antes de começar de novo.',
  'An event needs its start and its end.': 'Um evento precisa de início e fim.',
  'An event with times has no days of its own.': 'Um evento com horários não tem dias próprios.',
  'Not a reminder this event can have.': 'Este evento não pode ter esse lembrete.',
  'Not a time zone.': 'Não é um fuso horário.',
  'This event can’t be saved as it is.': 'Não é possível salvar este evento assim.',
  'The end is before the start.': 'O fim é antes do início.',
  'That sprint belongs to another project.': 'Esse sprint pertence a outro projeto.',
  'A task can’t wait on itself.': 'Uma tarefa não pode aguardar a si mesma.',
  'That would make a loop: it already waits on this task.': 'Isso criaria um ciclo: ela já aguarda esta tarefa.',
  'A task can wait on fifty things at most.': 'Uma tarefa pode aguardar no máximo cinquenta itens.',
  'That project is archived.': 'Esse projeto está arquivado.',
  'That list belongs to another project.': 'Essa lista pertence a outro projeto.',
  'A subtask is copied with its task.': 'Uma subtarefa é copiada com a tarefa dela.',
  'Couldn’t move the task there. Try again.': 'Não foi possível mover a tarefa para lá. Tente novamente.',
  'Couldn’t put the task there. Try again.': 'Não foi possível colocar a tarefa lá. Tente novamente.',
  'The end date can’t be before the start date.': 'A data de término não pode ser anterior à data de início.',
  'Choose another list to move the tasks to.': 'Escolha outra lista para onde mover as tarefas.',
  'Choose where to move this list’s tasks.': 'Escolha para onde mover as tarefas desta lista.',
  'Import isn’t available yet.': 'A importação ainda não está disponível.',
  'Unknown source': 'Origem desconhecida.',
  'Couldn’t read that export. Check the file and try again.':
    'Não foi possível ler essa exportação. Verifique o arquivo e tente novamente.',
  /* Chat. */
  'You can’t delete a direct conversation, but you can leave it.': 'Você não pode excluir uma conversa direta, mas pode sair dela.',
  'You can only import into an empty chat.': 'Você só pode importar para um chat vazio.',
  'Only files from Slack can be imported.': 'Só arquivos do Slack podem ser importados.',
  'Couldn’t get that file from Slack.': 'Não foi possível obter esse arquivo do Slack.',
  'That id is taken': 'Esse id já está em uso.',
  'One emoji': 'Um emoji.',
  'Only messages in a project can become tasks or posts.': 'Só mensagens de um projeto podem virar tarefas ou comunicados.',
  /* Docs, files and pictures. */
  'Too many picture uploads. Try again later.': 'Muitos envios de imagens. Tente novamente mais tarde.',
  /* An agent renamed. */
  'Give it a name.': 'Dê um nome.',
  /* A webhook's events and its test. */
  'Choose events from the list.': 'Escolha eventos da lista.',
  'Turn the webhook on to send a test.': 'Ative o webhook para enviar um teste.',
  'Too many tests. Try again later.': 'Muitos testes. Tente novamente mais tarde.',
  /* Twenty of a workspace's own — migration 294. */
  'A workspace can have up to 20 webhooks. Delete one you no longer use first.':
    'Um espaço de trabalho pode ter até 20 webhooks. Exclua primeiro um que você não usa mais.',
  /* The receiver's own key, and a Claude Code routine. */
  'The Authorization header must be one line of plain text, up to 1 KB.':
    'O cabeçalho Authorization precisa ser uma linha de texto simples, de até 1 KB.',
  'A routine’s URL is https://api.anthropic.com/v1/claude_code/routines/…/fire.':
    'A URL de uma rotina é https://api.anthropic.com/v1/claude_code/routines/…/fire.',
  'A Claude Code routine needs its token.': 'Uma rotina do Claude Code precisa do token dela.',
  'This agent has no webhook.': 'Este agente não tem webhook.',
  /* A link's address — `docs/specs/docs.md`. */
  'Only a link has an address to change.': 'Só um link tem um endereço para mudar.',
  /* An invitation sent again. */
  'Too many invitations sent today. Try again tomorrow.': 'Muitos convites enviados hoje. Tente novamente amanhã.',
  'Couldn’t send the invitation. Try again.': 'Não foi possível enviar o convite. Tente novamente.',
  'This invitation’s email address isn’t valid. Revoke it and invite again.':
    'O endereço de e-mail deste convite não é válido. Revogue-o e convide de novo.',
  'You can only invite people onto projects you are on.': 'Você só pode convidar pessoas para projetos dos quais você participa.',
  'Use a PNG, JPEG, GIF or WebP image.': 'Use uma imagem PNG, JPEG, GIF ou WebP.',
  'Pick one of the faces.': 'Escolha um dos rostos.',
  'Images can be up to 2 MB.': 'As imagens podem ter até 2 MB.',
  'Only this server’s owners can create workspaces.': 'Só os proprietários deste servidor podem criar espaços de trabalho.',
  'Choose at least one person on this project.': 'Escolha pelo menos uma pessoa deste projeto.',
  'This is too long to send. Make it shorter or split it up.': 'Isso é longo demais para enviar. Encurte ou divida em partes.',
  'This is too long to save. Make it shorter or move part of it into a document.':
    'Isso é longo demais para salvar. Encurte ou mova parte para um documento.',
  'This workspace is full.': 'Este espaço de trabalho está cheio.',
  'Something changed in the meantime. Nothing was deleted. Try again.': 'Algo mudou nesse meio-tempo. Nada foi excluído. Tente novamente.',
  'This workspace is out of storage.': 'Este espaço de trabalho ficou sem armazenamento.',
  'No file': 'Nenhum arquivo.',
  'The display version can be up to 2 MB.': 'A versão de exibição pode ter até 2 MB.',
  'Use a JPEG or WebP image.': 'Use uma imagem JPEG ou WebP.',
  'Only images can have a display version.': 'Só imagens podem ter uma versão de exibição.',
  'Give 1 to 100 file ids, separated by commas.': 'Informe de 1 a 100 ids de arquivo, separados por vírgulas.',
  'This is a document, not an uploaded file. Read it with read_doc.': 'Isto é um documento, não um arquivo enviado. Leia-o com read_doc.',
  'Give a project or a conversation, and 1 to 50 task handles like ACM-41, separated by commas.':
    'Informe um projeto ou uma conversa e de 1 a 50 identificadores de tarefa como ACM-41, separados por vírgulas.',
  'Only a written document can be shared to the web.': 'Só um documento escrito pode ser compartilhado na web.',
  /* An announcement kept as a draft. */
  'A draft has no schedule.': 'Um rascunho não tem agendamento.',
  'Publish it before anyone can reply.': 'Publique antes que alguém possa responder.',
  /* Seen by. */
  'Only a written document says who saw it.': 'Só um documento escrito mostra quem o viu.',
  'A draft isn’t seen by anyone yet.': 'Um rascunho ainda não foi visto por ninguém.',
  /* Who a document is for. */
  'Publish this document to everyone on the project before sharing it to the web.':
    'Publique este documento para todos do projeto antes de compartilhá-lo na web.',
  'Only a written document can be kept to some people.': 'Só um documento escrito pode ficar restrito a algumas pessoas.',
  'Choose people who are on this project.': 'Escolha pessoas que estão neste projeto.',
  /* Who can edit a document. */
  'Only a written document can be kept to some editors.': 'Só um documento escrito pode ficar restrito a alguns editores.',
  'Choose people who can see this document.': 'Escolha pessoas que podem ver este documento.',
  // A list an agent takes.
  'Choose an agent on this project.': 'Escolha um agente deste projeto.',
  /* Whom an agent takes work from. */
  'Choose who can give it work.': 'Escolha quem pode dar trabalho a ele.',
  /* An agent's settings. */
  'Choose up to 100 people.': 'Escolha até 100 pessoas.',
  'Choose a CLI from the list.': 'Escolha uma CLI da lista.',
  'A model’s ID can only have letters, digits, dots, dashes, colons, slashes and underscores.':
    'O ID de um modelo só pode ter letras, dígitos, pontos, hifens, dois-pontos, barras e sublinhados.',
  'Choose how hard it thinks.': 'Escolha o quanto ele pensa.',
  'Choose from 1 to 8 at once.': 'Escolha de 1 a 8 ao mesmo tempo.',
  'Keep the description under 255 characters.': 'Mantenha a descrição com menos de 255 caracteres.',
  'Keep the instructions under 4,000 characters.': 'Mantenha as instruções com menos de 4.000 caracteres.',
  'This agent is running as many tasks as it takes at once. Try again in a moment.':
    'Este agente já está executando o máximo de tarefas ao mesmo tempo. Tente novamente em instantes.',
  'A list that finishes tasks can’t have an agent.': 'Uma lista que conclui tarefas não pode ter um agente.',
  'This link is for another account. Sign in to the account that asked for the change, then confirm.':
    'Este link é de outra conta. Entre na conta que pediu a mudança e depois confirme.',
  'Open this link in a browser and confirm the change there.': 'Abra este link em um navegador e confirme a mudança lá.',
  'Open this link in a browser signed in to the account that asked for the change, and confirm it there.':
    'Abra este link em um navegador conectado à conta que pediu a mudança e confirme lá.',
  'Open this link in a browser and approve the change there.': 'Abra este link em um navegador e aprove a mudança lá.',
  'Open the link from the email and press Confirm.': 'Abra o link do e-mail e clique em Confirmar.',
  'a list is taken only by an agent of its workspace': 'Só um agente deste espaço de trabalho pode assumir uma lista.',
  'Only a written document holds pictures and files.': 'Só um documento escrito contém imagens e arquivos.',
  'Only a written document can be a template.': 'Só um documento escrito pode ser um modelo.',
  // A project's instructions for agents.
  'Only a written document can be the instructions for agents.': 'Só um documento escrito pode ser as instruções para agentes.',
  'Publish this document to everyone on the project first. Agents read only what the whole project can.':
    'Publique este documento para todos do projeto primeiro. Os agentes só leem o que o projeto inteiro pode ler.',
  'Not yours to say what agents read here.': 'Não cabe a você decidir o que os agentes leem aqui.',
  'A project can have up to 20 documents for agents.': 'Um projeto pode ter até 20 documentos para agentes.',
  'Only a written document has a colour and an icon.': 'Só um documento escrito tem cor e ícone.',
  'A folder takes a colour, not an icon.': 'Uma pasta aceita uma cor, não um ícone.',
  'Say which file is to go for good.': 'Diga qual arquivo deve ser excluído permanentemente.',
  'No such template.': 'Esse modelo não existe.',
  'This document isn’t shared.': 'Este documento não está compartilhado.',
  /* A comment on words. */
  'Those words are no longer in the document.': 'Essas palavras não estão mais no documento.',
  'Choose some words to comment on.': 'Escolha algumas palavras para comentar.',
  'Only a comment on words in a document is resolved.': 'Só um comentário sobre palavras de um documento pode ser resolvido.',
  /* Writing a document together. */
  'This document changed since it was read. Read it again, then make the change.':
    'Este documento mudou desde a leitura. Leia-o de novo e depois faça a mudança.',
  'This document is too large to add more. Remove something first.':
    'Este documento é grande demais para receber mais conteúdo. Remova algo primeiro.',
  /* Some words changed in place. */
  'Send a body or edits, not both.': 'Envie um body ou edits, não os dois.',
  'Only a written document’s words can be edited.': 'Só as palavras de um documento escrito podem ser editadas.',
  'This edit_id was used for different edits in the last ten minutes. Give these edits a new edit_id.':
    'Este edit_id foi usado para outras edições nos últimos dez minutos. Dê um novo edit_id a estas edições.',
  /* Writing on what was read. */
  'This task changed after you read it. Read it again and write the description on what it says now.':
    'Esta tarefa mudou depois que você a leu. Leia-a de novo e escreva a descrição sobre o que ela diz agora.',
  'This announcement changed after you read it. Read it again and write the body on what it says now.':
    'Este comunicado mudou depois que você o leu. Leia-o de novo e escreva o corpo sobre o que ele diz agora.',
  'Send the whole set or what to add and take off, not both.': 'Envie o conjunto inteiro ou o que adicionar e remover, não os dois.',
  'Read the document first and send its rev as base_rev.': 'Leia o documento primeiro e envie a rev dele como base_rev.',
  'Couldn’t move it there. Try again.': 'Não foi possível mover para lá. Tente novamente.',
  'No preview for that link.': 'Nenhuma prévia para esse link.',
  /* One person on a task, unless the project says several. */
  'A task in this project can have one assignee. To add more, turn on Several people on a task in the project’s settings.':
    'Uma tarefa neste projeto pode ter um único responsável. Para adicionar mais, ative Várias pessoas em uma tarefa nas configurações do projeto.',
  /* A client older than the server. */
  'Update the server': 'Atualize o servidor.',
  /* The database's own refusals, which `onError` answers as `invalid`
     with the words it raised them with — `109_what_the_audit_found.sql`,
     `116_an_import_speaks_only_for_the_room.sql`. A caller's mistake rather
     than a person's, but a screen shows whatever comes back. */
  'a list from another project': 'Essa lista pertence a outro projeto.',
  'a sprint from another project': 'Esse sprint pertence a outro projeto.',
  'a task from another project': 'Essa tarefa pertence a outro projeto.',
  'a folder from another project': 'Essa pasta pertence a outro projeto.',
  /* A tree that would not be one — migration 353. */
  'not a folder': 'Isso não é uma pasta.',
  'a deleted folder': 'Essa pasta foi excluída.',
  'a folder inside itself': 'Uma pasta não pode ficar dentro de si mesma.',
  'folders nested too deep': 'As pastas vão até quatro níveis, no máximo.',
  'A folder can’t go inside itself or a folder in it.': 'Uma pasta não pode ficar dentro de si mesma nem de uma pasta que ela contém.',
  'Folders go four levels deep at most.': 'As pastas vão até quatro níveis, no máximo.',
  'That isn’t a folder.': 'Isso não é uma pasta.',
  /* A document downloaded. */
  'Ask for format=md or format=html.': 'Peça format=md ou format=html.',
  'This is an uploaded file. Download it as it is.': 'Este é um arquivo enviado. Baixe-o como está.',
  'A link has nothing to download.': 'Um link não tem nada para baixar.',
  'A folder can’t be downloaded.': 'Uma pasta não pode ser baixada.',
  'You’ve downloaded a lot just now. Try again in an hour.': 'Você baixou muita coisa agora há pouco. Tente novamente em uma hora.',
  'Another download is still being made. Try again in a moment.':
    'Outro download ainda está sendo preparado. Tente novamente em instantes.',
  'A folder holds files, not words.': 'Uma pasta contém arquivos, não texto.',
  'a message from another room': 'Essa mensagem pertence a outra conversa.',
  'a comment on something else': 'Esse comentário é sobre outra coisa.',
  'not said yet': 'Uma mensagem não pode ter data no futuro.',
  /* Your own server's first opening, and its mail. */
  'This setup link doesn’t work. Use the link from the server’s log or setup.sh.':
    'Este link de configuração não funciona. Use o link do log do servidor ou do setup.sh.',
  'This server already has an owner. Sign in.': 'Este servidor já tem um proprietário. Entre.',
  'Fill in every field.': 'Preencha todos os campos.',
  'Enter an email address to send it to.': 'Digite um endereço de e-mail para onde enviar.',
  'Enter your name, your email and a password of at least 12 characters.':
    'Digite seu nome, seu e-mail e uma senha de pelo menos 12 caracteres.',
  'This server is set up for another email. Use the one in OWNER_EMAIL.':
    'Este servidor está configurado para outro e-mail. Use o que está em OWNER_EMAIL.',
  'That’s the development account. Use your own email.': 'Essa é a conta de desenvolvimento. Use o seu próprio e-mail.',
  'Write the sender as tuff@example.com or Tuff <tuff@example.com>.':
    'Escreva o remetente como tuff@example.com ou Tuff <tuff@example.com>.',
  'That isn’t a Resend API key.': 'Isso não é uma chave de API do Resend.',
  'Write the server as smtp.example.com, without smtp:// or a port.': 'Escreva o servidor como smtp.example.com, sem smtp:// nem porta.',
  'Use port 465, 587, 25 or 2525.': 'Use a porta 465, 587, 25 ou 2525.',
  'Without TLS, Tuff only sends through a server on this machine or its own network, with no user or password.':
    'Sem TLS, o Tuff só envia por um servidor nesta máquina ou na rede dela, sem usuário nem senha.',
  'Mail is set by the server’s environment. Change SMTP_URL or RESEND_API_KEY there.':
    'O e-mail é definido pelo ambiente do servidor. Mude SMTP_URL ou RESEND_API_KEY lá.',
  'Enter the password. It’s asked again when the server or the user changes.':
    'Digite a senha. Ela é pedida de novo quando o servidor ou o usuário muda.',
  'Enter the API key.': 'Digite a chave de API.',
  'Couldn’t find that server. Check its name.': 'Não foi possível encontrar esse servidor. Verifique o nome.',
  'That server is on a private network. Tuff sends only to public mail servers unless SMTP_ALLOW_PRIVATE=1 is set on the server.':
    'Esse servidor está em uma rede privada. O Tuff só envia para servidores de e-mail públicos, a menos que SMTP_ALLOW_PRIVATE=1 esteja definido no servidor.',
  'Not allowed.': 'Não permitido.',
  /* Read only, and a project's AI budget. */
  'Only whoever connected this agent can give it full access.': 'Só quem conectou este agente pode dar acesso total a ele.',
  'This connection can only read. Whoever connected it can give it full access.':
    'Esta conexão só pode ler. Quem a conectou pode dar acesso total a ela.',
  'A session can’t start with “run:”. Those lines are written by the runner.':
    'Uma sessão não pode começar com “run:”. Essas linhas são escritas pelo runner.',
  'One report can say at most 1,000,000,000 tokens and $10,000.': 'Um relatório pode informar no máximo 1.000.000.000 tokens e US$ 10.000.',
  'Give tokens, dollars or both, or null to take the budget off.': 'Informe tokens, dólares ou ambos, ou null para remover o orçamento.',
  /* An agent's memory, and a message that restarts a run. */
  'Only an agent keeps a memory, through its own token.': 'Só um agente guarda uma memória, pelo próprio token.',
  'Say what to remember.': 'Diga o que lembrar.',
  'Only someone who can stop this agent here can restart it.': 'Só quem pode parar este agente aqui pode reiniciá-lo.',

  /* Local: the fork’s own messages. */
  'That image is incomplete — the file ends before the picture does. Upload the original file exactly as it was saved, without shortening or altering it.':
    'Essa imagem está incompleta — o arquivo termina antes da imagem. Envie o arquivo original exatamente como foi salvo, sem encurtar nem alterar.',
  'That image is incomplete — the file ends before the picture does.': 'Essa imagem está incompleta — o arquivo termina antes da imagem.',
  'Choose another project to move the task to.': 'Escolha outro projeto para onde mover a tarefa.',
}

/** Messages with something in them — a number, a name — matched whole. */
/* Each refusal of `applyEdits`, with its `Edit N: ` when it has one. */
const edit = (m: RegExpExecArray) => (m[1] ? `Modification ${m[1]} : ` : '')
const EDIT_REFUSALS: [RegExp, (m: RegExpExecArray) => string][] = [
  [/^(?:Edit (\d+): )?old is empty: give the words to replace\.$/, (m) => `${edit(m)}old est vide : donnez les mots à remplacer.`],
  [
    /^(?:Edit (\d+): )?old and new are at most (\d+) characters each\. For more, write the whole body\.$/,
    (m) => `${edit(m)}old et new font au plus ${m[2]} caractères chacun. Pour davantage, écrivez le contenu entier.`,
  ],
  [
    /^(?:Edit (\d+): )?(".*") runs across more than one paragraph, heading, list item or cell\. Change one block at a time: an edit for each, or the whole body\.$/s,
    (m) =>
      `${edit(m)}${m[2]} s’étend sur plus d’un paragraphe, titre, élément de liste ou cellule. Modifiez un bloc à la fois : une modification pour chacun, ou le contenu entier.`,
  ],
  [
    /^(?:Edit (\d+): )?(".*") is not in the body\. old is matched against the words as they read, exactly — spaces and capitals included, without Markdown \(no \*\*, backticks, # or link addresses\)\. Read it again and copy the words\.$/s,
    (m) =>
      `${edit(m)}${m[2]} ne figure pas dans le contenu. old est comparé aux mots tels qu’ils se lisent, exactement — espaces et majuscules compris, sans Markdown (ni **, ni accents graves, ni #, ni adresses de liens). Relisez-le et copiez les mots.`,
  ],
  [
    /^(?:Edit (\d+): )?(".*") is in the body (\d+) times\. Give more of the words around it so it is found once, or pass all: true to replace every one\.$/s,
    (m) =>
      `${edit(m)}${m[2]} figure ${m[3]} fois dans le contenu. Donnez davantage de mots autour pour qu’il soit trouvé une seule fois, ou passez all: true pour tous les remplacer.`,
  ],
  [
    /^(?:Edit (\d+): )?This would replace (\d+) places; one call replaces at most (\d+)\.$/,
    (m) => `${edit(m)}Cela remplacerait ${m[2]} endroits ; un appel en remplace au plus ${m[3]}.`,
  ],
  [
    /^This would make the body too large to save\. Change fewer places, or with fewer words\.$/,
    () => 'Le contenu deviendrait trop volumineux pour être enregistré. Modifiez moins d’endroits, ou avec moins de mots.',
  ],
  [
    /^Two of the places cut into the same mention or task\. Give the words around each so they are found apart\.$/,
    () => 'Deux des endroits coupent la même mention ou tâche. Donnez les mots autour de chacun pour qu’ils soient trouvés séparément.',
  ],
  [/^At most (\d+) edits at once\.$/, (m) => `Au plus ${m[1]} modifications à la fois.`],
]

/* The Portuguese, keyed the same way. */
const EDIT_REFUSALS_PT: [RegExp, (m: RegExpExecArray) => string][] = [
  [
    /^(?:Edit (\d+): )?old is empty: give the words to replace\.$/,
    (m) => `${m[1] ? `Edição ${m[1]}: ` : ''}old está vazio: informe as palavras a substituir.`,
  ],
  [
    /^(?:Edit (\d+): )?old and new are at most (\d+) characters each\. For more, write the whole body\.$/,
    (m) => `${m[1] ? `Edição ${m[1]}: ` : ''}old e new têm no máximo ${m[2]} caracteres cada. Para mais, escreva o corpo inteiro.`,
  ],
  [
    /^(?:Edit (\d+): )?(".*") runs across more than one paragraph, heading, list item or cell\. Change one block at a time: an edit for each, or the whole body\.$/s,
    (m) =>
      `${m[1] ? `Edição ${m[1]}: ` : ''}${m[2]} se estende por mais de um parágrafo, título, item de lista ou célula. Mude um bloco de cada vez: uma edição para cada um, ou o corpo inteiro.`,
  ],
  [
    /^(?:Edit (\d+): )?(".*") is not in the body\. old is matched against the words as they read, exactly — spaces and capitals included, without Markdown \(no \*\*, backticks, # or link addresses\)\. Read it again and copy the words\.$/s,
    (m) =>
      `${m[1] ? `Edição ${m[1]}: ` : ''}${m[2]} não está no corpo. old é comparado com as palavras como elas se leem, exatamente — incluindo espaços e maiúsculas, sem Markdown (sem **, crases, # nem endereços de links). Leia de novo e copie as palavras.`,
  ],
  [
    /^(?:Edit (\d+): )?(".*") is in the body (\d+) times\. Give more of the words around it so it is found once, or pass all: true to replace every one\.$/s,
    (m) =>
      `${m[1] ? `Edição ${m[1]}: ` : ''}${m[2]} aparece ${m[3]} vezes no corpo. Inclua mais palavras ao redor para que seja encontrado uma única vez, ou passe all: true para substituir todos.`,
  ],
  [
    /^(?:Edit (\d+): )?This would replace (\d+) places; one call replaces at most (\d+)\.$/,
    (m) => `${m[1] ? `Edição ${m[1]}: ` : ''}Isso substituiria ${m[2]} trechos; uma chamada substitui no máximo ${m[3]}.`,
  ],
  [
    /^This would make the body too large to save\. Change fewer places, or with fewer words\.$/,
    () => 'O corpo ficaria grande demais para salvar. Mude menos trechos, ou com menos palavras.',
  ],
  [
    /^Two of the places cut into the same mention or task\. Give the words around each so they are found apart\.$/,
    () =>
      'Dois dos trechos cortam a mesma menção ou tarefa. Inclua as palavras ao redor de cada um para que sejam encontrados separadamente.',
  ],
  [/^At most (\d+) edits at once\.$/, (m) => `No máximo ${m[1]} edições de uma vez.`],
]

export const ERRORS_FR_LIKE: [RegExp, (m: RegExpExecArray) => string][] = [
  /* `files.ts`: the ceiling on one file, in megabytes. */
  [
    /^That file is too big\. Files can be up to (.+) MB\.$/,
    (m) => `Ce fichier est trop volumineux. Les fichiers ne doivent pas dépasser ${m[1]!.replace('.', ',')} Mo.`,
  ],
  /* `tokens.ts`: how many live tokens a person may hold (`MAX_LIVE_TOKENS`). */
  [
    /^You can have (\d+) tokens at a time\. Revoke one you don’t use to make another\.$/,
    (m) => `Vous pouvez avoir ${m[1]} jetons à la fois. Révoquez-en un que vous n’utilisez pas pour en créer un autre.`,
  ],
  /* `tasks.ts` and `labels.ts`: how many lists and labels a project may hold (`LISTS_A_PROJECT`, `LABELS_A_PROJECT`). */
  [
    /^A project can have up to (\d+) lists\. Remove one you don’t use to add another\.$/,
    (m) => `Un projet peut avoir jusqu’à ${m[1]} listes. Supprimez-en une que vous n’utilisez pas pour en ajouter une autre.`,
  ],
  [
    /^A project can have up to (\d+) labels\. Remove one you don’t use to add another\.$/,
    (m) => `Un projet peut avoir jusqu’à ${m[1]} étiquettes. Supprimez-en une que vous n’utilisez pas pour en ajouter une autre.`,
  ],
  /* `overview.ts`: how many copies of a project a token may make in an hour (`COPIES_A_TOKEN_AN_HOUR`). */
  [
    /^A connected tool can copy (\d+) projects an hour\. Try again later\.$/,
    (m) => `Un outil connecté peut copier ${m[1]} projets par heure. Réessayez plus tard.`,
  ],
  /* `memory.ts`: an agent's memory at its ceiling, and one line past its own (`AGENT_MEMORY_MOST`, `AGENT_MEMORY_NOTE_MOST`). */
  [
    /^Your memory is full: it holds up to ([\d,]+) characters\. Rewrite it shorter with update_doc, keeping what still matters, then remember again\.$/,
    (m) =>
      `Votre mémoire est pleine : elle contient au plus ${m[1]!.replace(/,/g, '\u202f')} caractères. Réécrivez-la plus courte avec update_doc, en gardant ce qui compte encore, puis retenez à nouveau.`,
  ],
  [/^Keep one line under ([\d,]+) characters\.$/, (m) => `Tenez-vous à une ligne de moins de ${m[1]!.replace(/,/g, '\u202f')} caractères.`],
  /* `waysIn.ts`: a server's own provider that could not be read, by its name (`OIDC_NAME`). */
  [/^Couldn’t reach (.+)\. Try again later\.$/, (m) => `Impossible de joindre ${m[1]}. Réessayez plus tard.`],
  /* `intake.ts`: an agent that takes work from chosen people, by its connector's name and how many more. */
  [
    /^This agent takes work only from (.+) and (\d+) others?\.$/,
    (m) => `Cet agent n’accepte du travail que de ${m[1]} et ${m[2] === '1' ? 'd’une autre personne' : `de ${m[2]} autres personnes`}.`,
  ],
  /* `intake.ts`: an agent that takes work from its connector alone, by its connector's name. */
  [/^This agent takes work only from (.+)\.$/, (m) => `Cet agent n’accepte du travail que de ${m[1]}.`],
  /* `mcp/edits.ts`: an edit refused, its words quoted as the caller sent them, after `Edit N: ` when there are several. */
  ...EDIT_REFUSALS,
  /* `files.ts`: an edit refused once the document moved past the revision read. */
  [
    /^(.*) The document changed since it was read: read it again\.$/s,
    (m) => `${frenchError(m[1]!)} Le document a changé depuis sa lecture : relisez-le.`,
  ],
]

/* The Portuguese, keyed the same way. */
export const ERRORS_PT_LIKE: [RegExp, (m: RegExpExecArray) => string][] = [
  /* `files.ts`: the ceiling on one file, in megabytes. */
  [
    /^That file is too big\. Files can be up to (.+) MB\.$/,
    (m) => `Esse arquivo é grande demais. Os arquivos podem ter até ${m[1]!.replace('.', ',')} MB.`,
  ],
  /* `tokens.ts`: how many live tokens a person may hold (`MAX_LIVE_TOKENS`). */
  [
    /^You can have (\d+) tokens at a time\. Revoke one you don’t use to make another\.$/,
    (m) => `Você pode ter ${m[1]} tokens ao mesmo tempo. Revogue um que você não usa para criar outro.`,
  ],
  /* `tasks.ts` and `labels.ts`: how many lists and labels a project may hold (`LISTS_A_PROJECT`, `LABELS_A_PROJECT`). */
  [
    /^A project can have up to (\d+) lists\. Remove one you don’t use to add another\.$/,
    (m) => `Um projeto pode ter até ${m[1]} listas. Remova uma que você não usa para adicionar outra.`,
  ],
  [
    /^A project can have up to (\d+) labels\. Remove one you don’t use to add another\.$/,
    (m) => `Um projeto pode ter até ${m[1]} etiquetas. Remova uma que você não usa para adicionar outra.`,
  ],
  /* `overview.ts`: how many copies of a project a token may make in an hour (`COPIES_A_TOKEN_AN_HOUR`). */
  [
    /^A connected tool can copy (\d+) projects an hour\. Try again later\.$/,
    (m) => `Uma ferramenta conectada pode copiar ${m[1]} projetos por hora. Tente novamente mais tarde.`,
  ],
  /* `memory.ts`: an agent's memory at its ceiling, and one line past its own (`AGENT_MEMORY_MOST`, `AGENT_MEMORY_NOTE_MOST`). */
  [
    /^Your memory is full: it holds up to ([\d,]+) characters\. Rewrite it shorter with update_doc, keeping what still matters, then remember again\.$/,
    (m) =>
      `Sua memória está cheia: ela comporta até ${m[1]!.replace(/,/g, '.')} caracteres. Reescreva-a mais curta com update_doc, mantendo o que ainda importa, e depois lembre de novo.`,
  ],
  [/^Keep one line under ([\d,]+) characters\.$/, (m) => `Mantenha cada linha com menos de ${m[1]!.replace(/,/g, '.')} caracteres.`],
  /* `waysIn.ts`: a server's own provider that could not be read, by its name (`OIDC_NAME`). */
  [/^Couldn’t reach (.+)\. Try again later\.$/, (m) => `Não foi possível acessar ${m[1]}. Tente novamente mais tarde.`],
  /* `intake.ts`: an agent that takes work from chosen people, by its connector's name and how many more. */
  [
    /^This agent takes work only from (.+) and (\d+) others?\.$/,
    (m) => `Este agente só aceita trabalho de ${m[1]} e ${m[2] === '1' ? 'de mais uma pessoa' : `de mais ${m[2]} pessoas`}.`,
  ],
  /* `intake.ts`: an agent that takes work from its connector alone, by its connector's name. */
  [/^This agent takes work only from (.+)\.$/, (m) => `Este agente só aceita trabalho de ${m[1]}.`],
  /* `mcp/edits.ts`: an edit refused, its words quoted as the caller sent them, after `Edit N: ` when there are several. */
  ...EDIT_REFUSALS_PT,
  /* `files.ts`: an edit refused once the document moved past the revision read. */
  [
    /^(.*) The document changed since it was read: read it again\.$/s,
    (m) => `${portugueseError(m[1]!)} O documento mudou desde a leitura: leia-o de novo.`,
  ],
]

/* And the edition's own routes' (`edition.errorsFr`); on your own server,
   none. Read on each call,
   not at load: the edition imports routes that import this file. */
export function frenchError(message: string): string {
  const exact = ERRORS_FR[message] ?? edition.errorsFr[message]
  if (exact) return exact
  for (const [pattern, write] of [...ERRORS_FR_LIKE, ...edition.errorsFrLike]) {
    const m = pattern.exec(message)
    if (m) return write(m)
  }
  return message
}

/* The same in Portuguese; the edition's own as `edition.errorsPt`. */
export function portugueseError(message: string): string {
  const exact = ERRORS_PT[message] ?? edition.errorsPt[message]
  if (exact) return exact
  for (const [pattern, write] of [...ERRORS_PT_LIKE, ...edition.errorsPtLike]) {
    const m = pattern.exec(message)
    if (m) return write(m)
  }
  return message
}

/** An error's message in a language: the English as it is, or looked up by it. */
export const errorIn = (message: string, language: Language): string =>
  language === 'fr' ? frenchError(message) : language === 'pt' ? portugueseError(message) : language === 'zh' ? zhError(message) : message

/**
 * The language a browser asks for first, by its `q` — `fr-CA;q=0.9` is
 * French — or '' when it says nothing.
 */
export function firstLanguage(header: string): string {
  let best = ''
  let at = -1
  for (const part of header.split(',')) {
    const [tag, ...params] = part.trim().split(';')
    if (!tag || tag === '*') continue
    const q = Number(
      params
        .find((p) => p.trim().startsWith('q='))
        ?.trim()
        .slice(2) ?? '1',
    )
    if (Number.isFinite(q) && q > at) {
      best = tag.slice(0, 2).toLowerCase()
      at = q
    }
  }
  return best
}

export const ERRORS_ZH: Record<string, string> = {
  /* A workspace's own domain, and a session made on it. */
  'Passwords aren’t used here. Sign in with a code sent to your email.': '此处不使用密码。请使用发送到您邮箱的验证码登录。',
  'Open Tuff at usetuff.com to change this.': '请打开 usetuff.com 上的 Tuff 来更改此项。',
  'That image is incomplete — the file ends before the picture does. Upload the original file exactly as it was saved, without shortening or altering it.':
    '图片不完整——文件在图像结束前就终止了。请按保存时的原样上传原始文件，不要截断或修改。',
  'That image is incomplete — the file ends before the picture does.': '图片不完整——文件在图像结束前就终止了。',
  'This page doesn’t exist.': '此页面不存在。',
  'This page is paused. Try again later.': '此页面已暂停。请稍后再试。',
  'Send your request from the page.': '请从该页面发送你的请求。',
  'This page has had a lot of requests today. Try again tomorrow.': '此页面今天收到的请求过多。请明天再试。',
  'Couldn’t check that you’re a person. Try again.': '无法验证你是真人。请重试。',
  'Enter your email address.': '请输入你的邮箱地址。',
  'Too many requests. Try again later.': '请求过多。请稍后再试。',
  'Add a title for your request.': '请为你的请求添加标题。',
  'Enter your email address to send this.': '请输入邮箱地址以发送。',
  'This link has expired or was already used.': '此链接已过期或已被使用。',
  'Couldn’t send your request. Try again.': '无法发送你的请求，请重试。',
  'That address is taken.': '该地址已被占用。',
  'A page’s name and intro can’t contain web or email addresses.': '页面名称和简介不能包含网址或邮箱地址。',
  'This page’s previous address still points here for 30 days. You can change it again after that.':
    '该页面的旧地址还会指向这里 30 天。之后可以再次更改。',
  'Use 3 to 40 lowercase letters, numbers and dashes.': '请使用 3–40 个小写字母、数字和连字符。',
  'Enter a code from your authenticator app.': '请输入身份验证器应用中的验证码。',
  'That didn’t send. Write to hello@usetuff.com.': '发送失败。请写信至 hello@usetuff.com。',
  'Connected tools can’t import.': '已连接的工具无法导入。',
  'That doesn’t look like a Linear API key.': '这看起来不是 Linear API 密钥。',
  'Linear didn’t accept that key.': 'Linear 未接受该密钥。',
  'Linear asked us to wait. Try again in a minute.': 'Linear 要求我们稍候。请一分钟后再试。',
  'Couldn’t reach Linear. Try again.': '无法连接 Linear，请重试。',
  'Enter your Jira site, like acme.atlassian.net.': '请输入 Jira 站点，例如 acme.atlassian.net。',
  'Enter the email and API token you use for Jira.': '请输入你用于 Jira 的邮箱和 API 令牌。',
  'Jira didn’t accept that email and token.': 'Jira 未接受该邮箱和令牌。',
  'Jira couldn’t find that.': 'Jira 找不到该内容。',
  'Jira asked us to wait. Try again in a minute.': 'Jira 要求我们稍候。请一分钟后再试。',
  'Couldn’t reach Jira. Try again.': '无法连接 Jira，请重试。',
  'That doesn’t look like an Asana token.': '这看起来不是 Asana 令牌。',
  'Asana didn’t accept that token.': 'Asana 未接受该令牌。',
  'Asana couldn’t find that.': 'Asana 找不到该内容。',
  'Asana asked us to wait. Try again in a minute.': 'Asana 要求我们稍候。请一分钟后再试。',
  'Couldn’t reach Asana. Try again.': '无法连接 Asana，请重试。',
  'Choose at least one project.': '请至少选择一个项目。',
  'Choose at least one team.': '请至少选择一个团队。',
  'An import is already running.': '已有导入正在进行。',
  'You don’t have permission to create projects.': '你无权创建项目。',
  'Only the workspace owner can import.': '只有工作区所有者可以导入。',
  'Choose a time for the reminder.': '请选择提醒时间。',
  'That isn’t a valid time.': '该时间无效。',
  'That time has passed.': '该时间已过去。',
  'You have too many reminders set. Remove some first.': '你设置的提醒过多。请先删除一些。',
  'This project is still being imported. Try again when it’s done.': '此项目仍在导入中。请完成后再试。',
  'Some rows could not be read.': '部分行无法读取。',
  'This is too much to import at once. Import fewer at a time.': '一次导入的内容过多。请分批导入。',
  'This text is too complex to read. Simplify it and try again.': '此文本过于复杂，无法读取。请简化后重试。',
  'Too much is being read right now. Try again in a moment.': '当前处理的文本过多。请稍后再试。',
  'Too many requests. Try again tomorrow.': '请求过多。请明天再试。',
  'Too many attempts. Try again in a few minutes.': '尝试次数过多。请几分钟后重试。',
  'Too many attempts. Try again in a minute.': '尝试次数过多。请一分钟后再试。',
  'Too many requests. Try again in a minute.': '请求过多。请一分钟后再试。',
  'Too many links being read. Try again in a moment.': '正在读取的链接过多。请稍后再试。',
  'Couldn’t create that workspace. Try again.': '无法创建工作区，请重试。',
  'Enter the code from your authenticator app.': '请输入身份验证器应用中的验证码。',
  'That code didn’t match. Try again.': '验证码不匹配，请重试。',
  'Confirm your email first. Check your inbox for the link.': '请先确认邮箱。链接在你的收件箱中。',
  'They haven’t confirmed their email yet.': '该成员尚未确认邮箱。',
  'That email address already has an account.': '该邮箱已有账户。',
  'This link has already been used or has expired.': '此链接已被使用或已过期。',
  'This invitation is no longer valid.': '此邀请已失效。',
  'This link is no longer valid.': '此链接已失效。',
  'This invitation is for a different email address.': '此邀请面向另一个邮箱地址。',
  'That email already has an account. Use its password to join.': '该邮箱已有账户。请使用其密码加入。',
  'Your password needs at least 12 characters.': '密码至少需要 12 个字符。',
  'Connected tools can’t join workspaces.': '已连接的工具无法加入工作区。',
  'Enter your name.': '请输入你的名字。',
  'Connected tools can’t change your password.': '已连接的工具无法更改你的密码。',
  'Fill in both passwords.': '请填写两个密码。',
  'Use at least 12 characters.': '请至少使用 12 个字符。',
  'Your account doesn’t have a password yet.': '你的账户还没有密码。',
  'That didn’t match. Try again.': '不匹配，请重试。',
  'Connected tools can’t change your email address.': '已连接的工具无法更改你的邮箱地址。',
  'Only the owner, or somebody the owner allows, can connect an agent.': '只有所有者或所有者允许的人可以连接代理。',
  'No workspace at that address.': '该地址没有工作区。',
  'Only a question with choices is answered.': '只有带选项的问题才能回答。',
  'No such choice.': '该选项不存在。',
  'Someone already answered this question.': '已有人回答了此问题。',
  'Only an agent asks a question with choices.': '只有代理才会提出带选项的问题。',
  'No one who can see this task can be asked.': '无法向任何能看到此任务的人提问。',
  'Say what you are doing, or null to stop.': '请说明你在做什么，或传 null 以停止。',
  'A thread needs its conversation_id.': '话题需要其 conversation_id。',
  'Its owner’s account is gone, so there is nobody to give it back to.': '其所有者的账户已不存在，因此无人可以归还。',
  'The workspace wasn’t deleted. Try again.': '工作区未被删除，请重试。',
  'It isn’t deleted, or its thirty days are over.': '它未处于删除状态，或 30 天已过。',
  'Only the owner can delete the workspace.': '只有所有者可以删除工作区。',
  'Type the workspace’s name as it’s written.': '请按原样输入工作区名称。',
  'An agent’s webhook needs a public https URL.': '代理的 Webhook 需要公开的 https URL。',
  'An agent can only join projects the person who connected it is on.': '代理只能加入连接它的人所在的项目。',
  'Choose projects you are on.': '请选择你所在的项目。',
  'They’re no longer in this workspace.': '该成员已不在此工作区。',
  'You are no longer in this workspace.': '你已不在此工作区。',
  'Connected tools can’t change how you sign in.': '已连接的工具无法更改你的登录方式。',
  'This sign-in method isn’t set up.': '此登录方式尚未配置。',
  'Only the Tuff app can do this.': '只有 Tuff 应用可以执行此操作。',
  'Start again.': '请重新开始。',
  'This took too long. Try again.': '操作超时，请重试。',
  'That account already signs in to another Tuff account.': '该账户已用于登录另一个 Tuff 账户。',
  'This is how you sign in. Set a password before removing it.': '这是你的登录方式。移除前请先设置密码。',
  'Enter a valid email address.': '请输入有效的邮箱地址。',
  'That’s already your email address.': '这已经是你的邮箱地址。',
  'Too many links sent this hour. Try again later.': '本小时发送的链接过多。请稍后再试。',
  'There’s no pending email change.': '没有待处理的邮箱变更。',
  'Your password is what’s asked for.': '需要的是你的密码。',
  'There is no second factor to turn off.': '没有可关闭的双重验证。',
  'Too many codes sent this hour. Try again later.': '本小时发送的验证码过多。请稍后再试。',
  'Two-factor authentication is already on.': '双重验证已开启。',
  'Enter your password.': '请输入你的密码。',
  'Set up two-factor authentication from Account in your browser, or update the app.': '请在浏览器的「账户」中设置双重验证，或更新应用。',
  'Enter the code we emailed you.': '请输入我们通过邮件发送的验证码。',
  'Turn off two-factor authentication first. You’ll need your password.': '请先关闭双重验证。届时需要你的密码。',
  'Choose a valid time zone.': '请选择有效的时区。',
  'You’ve just downloaded your data. Try again in an hour.': '你刚刚下载过数据。请一小时后再试。',
  'You’re the last owner of this server. Add another owner first.': '你是此服务器的最后一位所有者。请先添加另一位所有者。',
  'Sign-up is closed on this server. Ask someone here for an invitation.': '此服务器已关闭注册。请向这里的成员索取邀请。',
  'Deleting this workspace would leave this server with no owner who can sign in. Add another owner in Server settings first.':
    '删除此工作区会使服务器没有可登录的所有者。请先在「服务器设置」中添加另一位所有者。',
  'That account hasn’t confirmed its email yet.': '该账户尚未确认邮箱。',
  'No account has that email.': '没有账户使用该邮箱。',
  'The server needs at least one owner.': '服务器至少需要一位所有者。',
  'Your account has no email.': '你的账户没有邮箱。',
  'Hand over the workspaces you own first.': '请先转让你拥有的工作区。',
  'You’re not in any workspace.': '你不在任何工作区中。',
  'You’re not in any workspace yet. Sign in on the web to create one or accept an invitation.':
    '你还没有加入任何工作区。请在网页端登录以创建工作区或接受邀请。',
  'You can’t leave a direct message, but you can hide it.': '你不能退出私信，但可以将其隐藏。',
  'You’re the only one in this channel. Delete it instead.': '你是此频道中唯一的人。请改为删除频道。',
  'You own this workspace. Hand it over to someone else before you leave.': '你是此工作区的所有者。请先转让给他人再退出。',
  'This workspace isn’t waiting for an answer.': '此工作区没有在等待回复。',
  'Say join or leave.': '请指明加入或退出。',
  'You own this workspace, so you can’t leave it. Join it to hand it over.': '你拥有此工作区，所以不能退出。加入后才能转让。',
  'Connected tools can’t turn on notifications.': '已连接的工具无法开启通知。',
  'Connected tools can’t send notifications.': '已连接的工具无法发送通知。',
  'Connected tools can’t turn off notifications.': '已连接的工具无法关闭通知。',
  'Sign in again to turn on notifications on this device.': '请重新登录以在此设备上开启通知。',
  'Too many new workspaces today. Try again tomorrow.': '今天新建的工作区过多。请明天再试。',
  'That address was just taken. Try another one.': '该地址刚被占用。请换一个。',
  'That can’t be used as an address.': '该地址不可用。',
  'A workspace has one owner. Hand it over in the workspace’s settings.': '一个工作区只有一位所有者。请在工作区设置中转让。',
  'You can’t change your own role or permissions.': '你不能更改自己的角色或权限。',
  'You can’t remove yourself.': '你不能移除自己。',
  'Connected tools can’t invite people.': '已连接的工具无法邀请成员。',
  'You don’t have permission to invite people.': '你无权邀请成员。',
  'A workspace has one owner. Invite them as a member, then hand the workspace over in its settings.':
    '一个工作区只有一位所有者。请先以成员身份邀请对方，再在工作区设置中转让所有权。',
  'Choose at least one project for these permissions.': '请为这些权限至少选择一个项目。',
  'You can only give these permissions on projects you manage.': '你只能在自己管理的项目中授予这些权限。',
  'Only the owner can hand the workspace over.': '只有所有者可以转让工作区。',
  'Choose who to hand it to.': '请选择转让对象。',
  'You’re the owner already.': '你已经是所有者。',
  'They aren’t in this workspace any more.': '该成员已不在此工作区。',
  'Only you can connect an agent, signed in here.': '只能由你本人登录后连接代理。',
  'You don’t have permission to connect agents.': '你无权连接代理。',
  'This connection link isn’t valid.': '此连接链接无效。',
  'You don’t manage this agent.': '你不管理此代理。',
  'Connected tools can’t manage tokens.': '已连接的工具无法管理令牌。',
  'You don’t have permission to manage tokens.': '你无权管理令牌。',
  'Tokens for specific projects aren’t available yet.': '针对特定项目的令牌尚不可用。',
  'Connected tools can’t revoke tokens.': '已连接的工具无法撤销令牌。',
  'Webhooks need a public https URL.': 'Webhook 需要公开的 https URL。',
  'Give the webhook a name.': '请为 Webhook 命名。',
  'A room can have 20 webhooks.': '一个房间最多可以有 20 个 Webhook。',
  'Not a cursor': '游标无效',
  'You can’t change your own permissions.': '你不能更改自己的权限。',
  'Owners already have every permission.': '所有者已拥有全部权限。',
  'A subtask can’t have subtasks.': '子任务不能有子任务。',
  'A task with subtasks can’t be a subtask.': '含有子任务的任务不能成为子任务。',
  'A subtask repeats with its task.': '子任务随其任务一起重复。',
  'That label belongs to another project.': '该标签属于另一个项目。',
  'Slack isn’t set up on this server.': '此服务器未配置 Slack。',
  'That link has run out. Connect Slack again.': '该链接已失效。请重新连接 Slack。',
  'Slack didn’t confirm it. Try again.': 'Slack 未确认。请重试。',
  'That Slack workspace is connected to another Tuff workspace.': '该 Slack 工作区已连接到另一个 Tuff 工作区。',
  'Slack didn’t answer. Try again in a moment.': 'Slack 未响应。请稍后再试。',
  'Connect Slack in the workspace’s settings first.': '请先在工作区设置中连接 Slack。',
  'Slack stopped accepting Tuff. The owner connects it again in Settings.': 'Slack 不再接受 Tuff。请由所有者在设置中重新连接。',
  'Tuff can’t post in that channel. In a private channel, add the app first.': 'Tuff 无法在该频道发布。私有频道需先添加应用。',
  'GitHub isn’t set up on this server.': '此服务器未配置 GitHub。',
  'That link has run out. Connect GitHub again.': '该链接已失效。请重新连接 GitHub。',
  'That installation isn’t one this workspace started.': '该安装不是此工作区发起的。',
  'That GitHub account is connected to another workspace.': '该 GitHub 账户已连接到另一个工作区。',
  'Connect GitHub in the workspace’s settings first.': '请先在工作区设置中连接 GitHub。',
  'The Tuff app can’t see that repository.': 'Tuff 应用无法访问该仓库。',
  'Type the repository’s full name to confirm: it’s public, and so will everything synced to it be.':
    '请输入仓库的完整名称以确认：该仓库是公开的，同步到其中的所有内容也将公开。',
  'GitHub didn’t confirm it. Try again.': 'GitHub 未确认。请重试。',
  'That GitHub account is linked to somebody else.': '该 GitHub 账户已关联到其他人。',
  'Connect your own GitHub in Account settings first, so Tuff can see this installation is yours.':
    '请先在账户设置中连接你自己的 GitHub，让 Tuff 确认该安装属于你。',
  'Connect your own GitHub with access to that repository to link it.': '请连接你有权访问该仓库的 GitHub 账户以进行关联。',
  'Waiting for GitHub. Try again in a moment.': '正在等待 GitHub。请稍后再试。',
  'Only whoever installed the app on GitHub can connect it.': '只有在 GitHub 上安装该应用的人可以连接。',
  'That repository is linked to another project.': '该仓库已关联到另一个项目。',
  'A sample project can’t be linked to a repository.': '示例项目不能关联仓库。',
  'Somebody you chose isn’t on this project.': '你选择的某人不在该项目中。',
  'That sprint belongs to another project.': '该迭代属于另一个项目。',
  'A task can’t wait on itself.': '任务不能等待自身。',
  'That would make a loop: it already waits on this task.': '这会造成循环：它已经在等待此任务。',
  'A task can wait on fifty things at most.': '一个任务最多可以等待五十项。',
  'That project is archived.': '该项目已归档。',
  'That list belongs to another project.': '该列表属于另一个项目。',
  'Choose another project to move the task to.': '请选择另一个要移动任务到的项目。',
  'A subtask is copied with its task.': '子任务随其任务一起复制。',
  'Couldn’t move the task there. Try again.': '无法将任务移动到那里，请重试。',
  'Couldn’t put the task there. Try again.': '无法将任务放在那里，请重试。',
  'The end date can’t be before the start date.': '结束日期不能早于开始日期。',
  'Choose another list to move the tasks to.': '请选择另一个列表来移动任务。',
  'Choose where to move this list’s tasks.': '请选择此列表任务的目标位置。',
  'Import isn’t available yet.': '导入功能尚不可用。',
  'Unknown source': '未知来源',
  'Couldn’t read that export. Check the file and try again.': '无法读取该导出。请检查文件后重试。',
  'You can’t delete a direct conversation, but you can leave it.': '你不能删除私信对话，但可以退出。',
  'You can only import into an empty chat.': '只能导入到空聊天中。',
  'Only files from Slack can be imported.': '只能导入来自 Slack 的文件。',
  'Couldn’t get that file from Slack.': '无法从 Slack 获取该文件。',
  'That id is taken': '该 ID 已被占用',
  'One emoji': '只能一个 Emoji',
  'Only messages in a project can become tasks or posts.': '只有项目中的消息可以转为任务或公告。',
  'Too many picture uploads. Try again later.': '图片上传次数过多。请稍后再试。',
  'Give it a name.': '请给它命名。',
  'Choose events from the list.': '请从列表中选择事件。',
  'Turn the webhook on to send a test.': '请开启 Webhook 以发送测试。',
  'Too many tests. Try again later.': '测试次数过多。请稍后再试。',
  'A workspace can have up to 20 webhooks. Delete one you no longer use first.': '一个工作区最多可有 20 个 Webhook。请先删除不再使用的。',
  'The Authorization header must be one line of plain text, up to 1 KB.': 'Authorization 请求头必须是一行纯文本，最多 1 KB。',
  'A routine’s URL is https://api.anthropic.com/v1/claude_code/routines/…/fire.':
    '例行任务的 URL 是 https://api.anthropic.com/v1/claude_code/routines/…/fire。',
  'A Claude Code routine needs its token.': 'Claude Code 例行任务需要其令牌。',
  'This agent has no webhook.': '此代理没有 Webhook。',
  'Only a link has an address to change.': '只有链接才有可更改的地址。',
  'Too many invitations sent today. Try again tomorrow.': '今天发送的邀请过多。请明天再试。',
  'Couldn’t send the invitation. Try again.': '无法发送邀请，请重试。',
  'This invitation’s email address isn’t valid. Revoke it and invite again.': '此邀请的邮箱地址无效。请撤销后重新邀请。',
  'You can only invite people onto projects you are on.': '你只能邀请他人加入你所在的项目。',
  'Use a PNG, JPEG, GIF or WebP image.': '请使用 PNG、JPEG、GIF 或 WebP 图片。',
  'Pick one of the faces.': '请选择一个头像。',
  'Images can be up to 2 MB.': '图片最大 2 MB。',
  'Only this server’s owners can create workspaces.': '只有此服务器的所有者可以创建工作区。',
  'Choose at least one person on this project.': '请至少选择该项目中的一人。',
  'This is too long to send. Make it shorter or split it up.': '内容过长，无法发送。请缩短或拆分。',
  'This is too long to save. Make it shorter or move part of it into a document.': '内容过长，无法保存。请缩短或将部分内容移到文档中。',
  'This workspace is full.': '此工作区已满。',
  'Something changed in the meantime. Nothing was deleted. Try again.': '期间有内容发生变化，未删除任何内容。请重试。',
  'This workspace is out of storage.': '此工作区存储空间已用尽。',
  'No file': '没有文件',
  'The display version can be up to 2 MB.': '展示版本最大 2 MB。',
  'Use a JPEG or WebP image.': '请使用 JPEG 或 WebP 图片。',
  'Only images can have a display version.': '只有图片可以有展示版本。',
  'Give 1 to 100 file ids, separated by commas.': '请提供 1–100 个文件 ID，用逗号分隔。',
  'This is a document, not an uploaded file. Read it with read_doc.': '这是文档，不是上传的文件。请用 read_doc 读取。',
  'Give a project or a conversation, and 1 to 50 task handles like ACM-41, separated by commas.':
    '请提供项目或对话，以及 1–50 个任务编号（如 ACM-41），用逗号分隔。',
  'Only a written document can be shared to the web.': '只有撰写的文档才能共享到网络。',
  'A draft has no schedule.': '草稿不能设置日程。',
  'Publish it before anyone can reply.': '发布后才能有人回复。',
  'Publish this document to everyone on the project before sharing it to the web.': '请先将此文档发布给项目中的所有成员，再共享到网络。',
  'Only a written document can be kept to some people.': '只有撰写的文档才能限定给部分人。',
  'Choose people who are on this project.': '请选择该项目中的成员。',
  'Choose an agent on this project.': '请选择该项目中的代理。',
  'A list that finishes tasks can’t have an agent.': '完成任务的列表不能有代理。',
  'This link is for another account. Sign in to the account that asked for the change, then confirm.':
    '此链接属于另一个账户。请登录请求更改的账户，然后确认。',
  'Open this link in a browser and confirm the change there.': '请在浏览器中打开此链接并确认更改。',
  'Open this link in a browser signed in to the account that asked for the change, and confirm it there.':
    '请在已登录请求更改账户的浏览器中打开此链接并确认。',
  'Open this link in a browser and approve the change there.': '请在浏览器中打开此链接并批准更改。',
  'Open the link from the email and press Confirm.': '请打开邮件中的链接并点击「确认」。',
  'a list is taken only by an agent of its workspace': '列表只能由其工作区中的代理领取',
  'Only a written document holds pictures and files.': '只有撰写的文档可以包含图片和文件。',
  'Only a written document can be a template.': '只有撰写的文档可以用作模板。',
  'Only a written document can be the instructions for agents.': '只有撰写的文档可以作为代理的说明。',
  'Publish this document to everyone on the project first. Agents read only what the whole project can.':
    '请先将此文档发布给项目中的所有成员。代理只能阅读整个项目可见的内容。',
  'Not yours to say what agents read here.': '你无权决定代理在此阅读什么。',
  'Only a written document has a colour and an icon.': '只有撰写的文档才有颜色和图标。',
  'Connected tools can add people to a channel but not take anyone out.': '已连接的工具可以向频道添加成员，但不能移除任何人。',
  'A project needs at least one tool.': '项目至少需要启用一个工具。',
  'A task in this project can have one assignee. To add more, turn on Several people on a task in the project’s settings.':
    '此项目中的任务只能有一名负责人。若要添加更多负责人，请在项目设置中开启「一个任务可有多名负责人」。',
  'A folder can’t go inside itself or a folder in it.': '文件夹不能放入自身或其中的文件夹。',
  'Folders go four levels deep at most.': '文件夹最多嵌套四层。',
  'That isn’t a folder.': '那不是文件夹。',
  'Send a body or edits, not both.': '请发送正文或编辑操作，不能同时发送。',
  'Only a written document’s words can be edited.': '只能编辑撰写文档的文字。',
  'A folder can’t be downloaded.': '文件夹不能下载。',
  'A folder holds files, not words.': '文件夹包含文件，不包含文字。',
  'A folder takes a colour, not an icon.': '文件夹使用颜色，不使用图标。',
  'A link has nothing to download.': '链接没有可下载的内容。',
  'Another download is still being made. Try again in a moment.': '另一个下载仍在生成。请稍后再试。',
  'Ask for format=md or format=html.': '请使用 format=md 或 format=html。',
  'This is an uploaded file. Download it as it is.': '这是上传的文件。请按原样下载。',
  'You’ve downloaded a lot just now. Try again in an hour.': '你刚刚下载了很多内容。请一小时后再试。',
  /* Upstream agent runs, invitations, scheduled messages and seen-by. */
  'Choose who can give it work.': '请选择谁可以向它分配工作。',
  'Only a muted room can come back on by itself.': '只有已静音的聊天室才能自行恢复通知。',
  'Accept this invitation from the link in its email.': '请通过电子邮件中的链接接受此邀请。',
  'This agent’s runner is already waiting for work. Try again in a moment.': '此代理的运行器已在等待工作。请稍后再试。',
  'This agent is running as many tasks as it takes at once. Try again in a moment.': '此代理正在同时处理其可接取的最大任务数。请稍后再试。',
  'This run is not running.': '此运行未在进行中。',
  'This run has finished.': '此运行已结束。',
  'Choose a time to send it.': '请选择发送时间。',
  'You have too many scheduled messages. Send or delete some first.': '定时消息过多。请先发送或删除一些。',
  'You can’t send messages in that room.': '你不能在该聊天室发送消息。',
  'The message it replies to was deleted.': '它回复的消息已被删除。',
  'Only a written document says who saw it.': '只有撰写的文档会显示谁看过它。',
  'A draft isn’t seen by anyone yet.': '草稿尚未被任何人看到。',
  'Say which file is to go for good.': '请指明要永久删除的文件。',
  'No such template.': '该模板不存在。',
  'This document isn’t shared.': '此文档未共享。',
  'Those words are no longer in the document.': '这些文字已不在文档中。',
  'Choose some words to comment on.': '请选择要评论的文字。',
  'Only a comment on words in a document is resolved.': '只有针对文档文字的评论才能被解决。',
  'This document changed since it was read. Read it again, then make the change.': '此文档在读取后已变更。请重新读取后再修改。',
  'This document is too large to add more. Remove something first.': '此文档已太大，无法继续添加。请先删除一些内容。',
  'Couldn’t move it there. Try again.': '无法将其移动到那里，请重试。',
  'No preview for that link.': '该链接没有预览。',
  'Update the server': '请更新服务器',
  'a list from another project': '来自另一个项目的列表',
  'a sprint from another project': '来自另一个项目的迭代',
  'a task from another project': '来自另一个项目的任务',
  'a folder from another project': '来自另一个项目的文件夹',
  'not a folder': '不是文件夹。',
  'a deleted folder': '该文件夹已删除。',
  'a folder inside itself': '文件夹不能放入自身。',
  'folders nested too deep': '文件夹嵌套层级过深。',
  'a message from another room': '来自另一个房间的消息',
  'a comment on something else': '针对其他内容的评论',
  'not said yet': '消息不能标注为未来时间。',
  'This setup link doesn’t work. Use the link from the server’s log or setup.sh.': '此设置链接无效。请使用服务器日志或 setup.sh 中的链接。',
  'This server already has an owner. Sign in.': '此服务器已有所有者。请登录。',
  'Fill in every field.': '请填写所有字段。',
  'Enter an email address to send it to.': '请输入接收邮箱。',
  'Enter your name, your email and a password of at least 12 characters.': '请输入你的名字、邮箱和至少 12 个字符的密码。',
  'This server is set up for another email. Use the one in OWNER_EMAIL.': '此服务器已为另一个邮箱配置。请使用 OWNER_EMAIL 中的邮箱。',
  'That’s the development account. Use your own email.': '这是开发账户。请使用你自己的邮箱。',
  'Write the sender as tuff@example.com or Tuff <tuff@example.com>.': '发件人请写成 tuff@example.com 或 Tuff <tuff@example.com>。',
  'That isn’t a Resend API key.': '这不是 Resend API 密钥。',
  'Write the server as smtp.example.com, without smtp:// or a port.': '服务器请写成 smtp.example.com，不要带 smtp:// 或端口。',
  'Use port 465, 587, 25 or 2525.': '请使用端口 465、587、25 或 2525。',
  'Without TLS, Tuff only sends through a server on this machine or its own network, with no user or password.':
    '不使用 TLS 时，Tuff 只能通过本机或本网络的服务器发送，且不能使用用户名或密码。',
  'Mail is set by the server’s environment. Change SMTP_URL or RESEND_API_KEY there.':
    '邮件由服务器环境变量设置。请在那里修改 SMTP_URL 或 RESEND_API_KEY。',
  'Enter the password. It’s asked again when the server or the user changes.': '请输入密码。服务器或用户名变更时会再次询问。',
  'Enter the API key.': '请输入 API 密钥。',
  'Couldn’t find that server. Check its name.': '找不到该服务器。请检查名称。',
  'That server is on a private network. Tuff sends only to public mail servers unless SMTP_ALLOW_PRIVATE=1 is set on the server.':
    '该服务器位于私有网络。除非服务器设置了 SMTP_ALLOW_PRIVATE=1，Tuff 只向公共邮件服务器发送。',
  'Not allowed.': '不允许。',

  /* Added with the merge of upstream v1.5.0. */
  'Only whoever connected this agent can give it full access.': '只有连接此代理的人才能授予它完全访问权限。',
  'Say the task_id or the conversation_id.': '请说明 task_id 或 conversation_id。',
  'This agent is reached by a runner: stop its run instead.': '此代理由 runner 连接：请改为停止它的运行。',
  'what (1–200 characters), kind (like github.merge) and ref are expected.': '需要 what（1–200 个字符）、kind（如 github.merge）和 ref。',
  'Only an agent asks for approval.': '只有代理才能请求批准。',
  'No one who may approve this can see this task.': '有权批准此事的人都看不到此任务。',
  'Only the agent that asked closes its question.': '只有发起提问的代理才能关闭其问题。',
  'This question is closed already.': '此问题已关闭。',
  'This task changed after you read it. Read it again and write the description on what it says now.':
    '此任务在你读取后已变更。请重新读取，并按当前内容编写描述。',
  'This announcement changed after you read it. Read it again and write the body on what it says now.':
    '此公告在你读取后已变更。请重新读取，并按当前内容编写正文。',
  'One to five hundred room ids': '1 到 500 个会话 ID',
  'Only someone who can stop this agent here can restart it.': '只有能在此处停止此代理的人才能重新启动它。',
  'That doesn’t look like a ClickUp API token.': '这看起来不像 ClickUp API 令牌。',
  'Choose between one and fifty lists.': '请选择 1 到 50 个列表。',
  'Choose people who are in this workspace.': '请选择此工作区中的成员。',
  'Imports from a file are started from the web app.': '文件导入需从网页应用发起。',
  'That isn’t the file this import started with.': '这不是此次导入开始时使用的文件。',
  'A project can have up to 20 documents for agents.': '一个项目最多可有 20 份供代理阅读的文档。',
  'Read the document first and send its rev as base_rev.': '请先读取文档，并将其 rev 作为 base_rev 发送。',
  'Only a written document can be kept to some editors.': '只有撰写的文档才能限定为部分编辑者。',
  'Choose people who can see this document.': '请选择可以查看此文档的成员。',
  'Choose what sends to it and a list.': '请选择向它发送的来源和一个列表。',
  'Only a project’s channel can have a webhook that creates tasks.': '只有项目的频道才能拥有创建任务的 Webhook。',
  'Use a signing secret of 16 characters or more.': '请使用至少 16 个字符的签名密钥。',
  'Choose a list of this project that doesn’t finish tasks.': '请选择此项目中不会完成任务的一个列表。',
  'This webhook doesn’t take a signing secret.': '此 Webhook 不接收签名密钥。',
  'Paste the secret the tool shows you.': '请粘贴工具显示的密钥。',
  'Only an agent keeps a memory, through its own token.': '只有代理能通过自己的令牌保存记忆。',
  'Say what to remember.': '请说明要记住的内容。',
  'An approval keeps the words it was asked with.': '批准会保留其请求时的文字。',
  'This question was closed without an answer.': '此问题未获回答即被关闭。',
  'A session can’t start with “run:”. Those lines are written by the runner.': '会话不能以“run:”开头。这些行由 runner 写入。',
  'One report can say at most 1,000,000,000 tokens and $10,000.': '单次报告最多可包含 1,000,000,000 个令牌和 10,000 美元。',
  'Give tokens, dollars or both, or null to take the budget off.': '请提供令牌数、金额或两者，或用 null 取消预算。',
  'That doesn’t look like a Plane API key.': '这看起来不像 Plane API 密钥。',
  'Enter your Plane workspace, as in app.plane.so/your-workspace.': '请输入你的 Plane 工作区，如 app.plane.so/your-workspace。',
  'Only you can merge, signed in here.': '只有你本人在此登录后才能合并。',
  'Connect your GitHub to merge from Tuff.': '请连接你的 GitHub 以便从 Tuff 合并。',
  'Say merge: true, a method (squash, merge or rebase) and the head commit.':
    '请说明 merge: true、合并方式（squash、merge 或 rebase）以及 head 提交。',
  'This can’t be merged now.': '目前无法合并。',
  'New commits were pushed. Look again before merging.': '已有新提交推送。请在合并前重新查看。',
  'This repository doesn’t allow that way of merging.': '此仓库不允许这种合并方式。',
  'Couldn’t reach GitHub. Try again.': '无法连接 GitHub。请重试。',
  'GitHub refused the merge.': 'GitHub 拒绝了此次合并。',
  'GitHub didn’t merge it.': 'GitHub 未合并。',
  'This connection can only read. Whoever connected it can give it full access.': '此连接只能读取。连接它的人可以授予完全访问权限。',
  'Only a run working through a runner on a task can be paused.': '只有通过 runner 在任务上工作的运行才能暂停。',
  'This run is not paused.': '此运行未暂停。',
  'This agent can’t work on this task now.': '此代理目前无法处理此任务。',
  'This agent has too much work waiting. Try again later; it stays paused.': '此代理等待的工作过多。请稍后再试；它会保持暂停。',
  'A time needs the task to repeat on days, not counted from when it’s done.': '设置时间需要任务按日期重复，而不是从完成时开始计算。',
  'Send the whole set or what to add and take off, not both.': '请发送完整集合，或发送要添加和移除的内容，不要同时发送两者。',
  'This task doesn’t run at a time.': '此任务不在特定时间运行。',
  'No agent is on this task.': '此任务没有代理。',
  'The agent is paused on this task. Press Continue to let it go on.': '代理已在此任务上暂停。按“继续”让它继续。',
  'It ran less than 15 minutes ago. Try again in a few minutes.': '它运行还不到 15 分钟。请过几分钟再试。',
  'A schedule’s time is set by a person, in Tuff.': '计划的时间由人在 Tuff 中设置。',
  'An agent can run at most 20 tasks at a time.': '一个代理最多可同时运行 20 个任务。',
  'A workspace can have at most 200 tasks that run at a time.': '一个工作区最多可有 200 个同时运行的任务。',
  'ClickUp didn’t accept that token.': 'ClickUp 未接受该令牌。',
  'ClickUp couldn’t find those lists.': 'ClickUp 找不到这些列表。',
  'ClickUp asked us to wait. Try again in a minute.': 'ClickUp 要求我们稍候。请过一分钟再试。',
  'Couldn’t reach ClickUp. Try again.': '无法连接 ClickUp。请重试。',
  'Plane didn’t accept that key.': 'Plane 未接受该密钥。',
  'Plane couldn’t find that workspace.': 'Plane 找不到该工作区。',
  'Plane asked us to wait. Try again in a minute.': 'Plane 要求我们稍候。请过一分钟再试。',
  'Couldn’t reach Plane. Try again.': '无法连接 Plane。请重试。',

  'This agent takes written answers only from the people it takes work from. Choose one of its answers.':
    '此代理只接受其工作来源者的书面回答。请选择它的一个回答。',
  'An approval is answered with a choice.': '批准需通过选择一个选项来回答。',
  'A trial run can’t be paused. Stop it instead.': '试用运行不能暂停。请改为停止它。',
  'A board keeps no templates.': '看板不保留模板。',
  'No agent here can take a trial now. One may already be working on this task, or its runner can’t do a trial.':
    '目前没有代理可以接手试用。可能已有代理在处理此任务，或其 runner 不支持试用。',
}

export const ERRORS_ZH_LIKE: [RegExp, (m: RegExpExecArray) => string][] = [
  [
    /^A project can have up to (\d+) lists\. Remove one you don’t use to add another\.$/,
    (m) => `一个项目最多可有 ${m[1]} 个列表。请删除一个不再使用的列表再添加。`,
  ],
  [
    /^A project can have up to (\d+) labels\. Remove one you don’t use to add another\.$/,
    (m) => `一个项目最多可有 ${m[1]} 个标签。请删除一个不再使用的标签再添加。`,
  ],
  [
    /^A connected tool can copy (\d+) projects an hour\. Try again later\.$/,
    (m) => `已连接的工具每小时最多可复制 ${m[1]} 个项目。请稍后再试。`,
  ],
  [/^(?:\d+ )?The document changed since it was read: read it again\.$/, () => '文档在读取后已变更。请重新读取。'],
  [/^That file is too big\. Files can be up to (.+) MB\.$/, (m) => `文件过大。文件最大 ${m[1]} MB。`],
  [
    /^You can have (\d+) tokens at a time\. Revoke one you don’t use to make another\.$/,
    (m) => `最多同时拥有 ${m[1]} 个令牌。请撤销一个不再使用的令牌以创建新的。`,
  ],
  [/^Couldn’t reach (.+)\. Try again later\.$/, (m) => `无法连接 ${m[1]}。请稍后再试。`],
  [/^This agent takes work only from (.+) and (\d+) others?\.$/, (m) => `此代理只接受来自 ${m[1]} 和另外 ${m[2]} 人的工作。`],
  [/^This agent takes work only from (.+)\.$/, (m) => `此代理只接受来自 ${m[1]} 的工作。`],
  [
    /^Your memory is full: it holds up to ([\d,]+) characters\. Rewrite it shorter with update_doc, keeping what still matters, then remember again\.$/,
    (m) => `你的记忆已满：最多可保存 ${m[1]} 个字符。请用 update_doc 精简重写，只保留仍然重要的内容，然后再保存。`,
  ],
  [/^Keep one line under ([\d,]+) characters\.$/, (m) => `请将每行保持在 ${m[1]} 个字符以内。`],
]

export function zhError(message: string): string {
  const exact = ERRORS_ZH[message]
  if (exact) return exact
  for (const [pattern, write] of ERRORS_ZH_LIKE) {
    const m = pattern.exec(message)
    if (m) return write(m)
  }
  return message
}
