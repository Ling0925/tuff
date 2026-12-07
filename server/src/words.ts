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
export type Language = 'en' | 'fr' | 'pt'

/**
 * A language as it is said — a column, a header — or English. By its first
 * two letters, as the web reads a browser: `pt-BR` and `pt-PT` are the one
 * Portuguese the product writes, Brazil's.
 */
export const asLanguage = (v: unknown): Language => {
  const said = typeof v === 'string' ? v.slice(0, 2).toLowerCase() : ''
  return said === 'fr' || said === 'pt' ? said : 'en'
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
export const LOCALES: Record<Language, string> = { en: 'en-GB', fr: 'fr-FR', pt: 'pt-BR' }

/** A language as an HTML `lang` names it: the Portuguese is Brazil's. */
export const HTML_LANG: Record<Language, string> = { en: 'en', fr: 'fr', pt: 'pt-BR' }

/** Which of a triple `[en, fr, pt]` a language reads. */
export const atOf = (language: Language): 0 | 1 | 2 => (language === 'fr' ? 1 : language === 'pt' ? 2 : 0)

/**
 * Words with their French and Portuguese beside them, the web's `say` —
 * `data/words.ts`. Each takes the same arguments as the English, and a key
 * missing from one of them fails the build.
 */
export function say<T extends Record<string, unknown>>(
  words: { [K in keyof T]: readonly [T[K], NoInfer<T[K]>, NoInfer<T[K]>] },
  language: Language,
): T {
  const out = {} as T
  const i = atOf(language)
  for (const k in words) out[k] = words[k][i]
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
export const one = (n: number, language: Language): boolean => (language === 'en' ? n === 1 : Math.abs(n) < 2)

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
}

/* The Portuguese, keyed the same way. Each `todoPt` is the English until a translator writes it. */
export const ERRORS_PT: Record<string, string> = {
  /* A workspace's own domain, and a session made on it. */
  'Passwords aren’t used here. Sign in with a code sent to your email.': todoPt(
    'Passwords aren’t used here. Sign in with a code sent to your email.',
  ),
  'Open Tuff at usetuff.com to change this.': todoPt('Open Tuff at usetuff.com to change this.'),
  /* A project's feedback page. */
  'This page doesn’t exist.': todoPt('This page doesn’t exist.'),
  'This page is paused. Try again later.': todoPt('This page is paused. Try again later.'),
  'Send your request from the page.': todoPt('Send your request from the page.'),
  'This page has had a lot of requests today. Try again tomorrow.': todoPt(
    'This page has had a lot of requests today. Try again tomorrow.',
  ),
  'Couldn’t check that you’re a person. Try again.': todoPt('Couldn’t check that you’re a person. Try again.'),
  'Enter your email address.': todoPt('Enter your email address.'),
  'Too many requests. Try again later.': todoPt('Too many requests. Try again later.'),
  'Add a title for your request.': todoPt('Add a title for your request.'),
  'Enter your email address to send this.': todoPt('Enter your email address to send this.'),
  'This link has expired or was already used.': todoPt('This link has expired or was already used.'),
  'Couldn’t send your request. Try again.': todoPt('Couldn’t send your request. Try again.'),
  'That address is taken.': todoPt('That address is taken.'),
  'A page’s name and intro can’t contain web or email addresses.': todoPt('A page’s name and intro can’t contain web or email addresses.'),
  'This page’s previous address still points here for 30 days. You can change it again after that.': todoPt(
    'This page’s previous address still points here for 30 days. You can change it again after that.',
  ),
  'Use 3 to 40 lowercase letters, numbers and dashes.': todoPt('Use 3 to 40 lowercase letters, numbers and dashes.'),
  /* Signing in, signing up and the links mail sends. */
  'Enter a code from your authenticator app.': todoPt('Enter a code from your authenticator app.'),
  'That didn’t send. Write to hello@usetuff.com.': todoPt('That didn’t send. Write to hello@usetuff.com.'),
  'Connected tools can’t import.': todoPt('Connected tools can’t import.'),
  'That doesn’t look like a Linear API key.': todoPt('That doesn’t look like a Linear API key.'),
  'Linear didn’t accept that key.': todoPt('Linear didn’t accept that key.'),
  'Linear asked us to wait. Try again in a minute.': todoPt('Linear asked us to wait. Try again in a minute.'),
  'Couldn’t reach Linear. Try again.': todoPt('Couldn’t reach Linear. Try again.'),
  /* An agent's run. */
  'This run is not running.': todoPt('This run is not running.'),
  'This run has finished.': todoPt('This run has finished.'),
  /* Pausing a run. */
  'Only a run working through a runner on a task can be paused.': todoPt('Only a run working through a runner on a task can be paused.'),
  'This run is not paused.': todoPt('This run is not paused.'),
  'This agent can’t work on this task now.': todoPt('This agent can’t work on this task now.'),
  'This agent has too much work waiting. Try again later; it stays paused.': todoPt(
    'This agent has too much work waiting. Try again later; it stays paused.',
  ),
  'The agent is paused on this task. Press Continue to let it go on.': todoPt(
    'The agent is paused on this task. Press Continue to let it go on.',
  ),
  'This agent’s runner is already waiting for work. Try again in a moment.': todoPt(
    'This agent’s runner is already waiting for work. Try again in a moment.',
  ),
  /* Stopping an agent without a runner. */
  'Say the task_id or the conversation_id.': todoPt('Say the task_id or the conversation_id.'),
  'This agent is reached by a runner: stop its run instead.': todoPt('This agent is reached by a runner: stop its run instead.'),
  'Enter your Jira site, like acme.atlassian.net.': todoPt('Enter your Jira site, like acme.atlassian.net.'),
  'Enter the email and API token you use for Jira.': todoPt('Enter the email and API token you use for Jira.'),
  'Jira didn’t accept that email and token.': todoPt('Jira didn’t accept that email and token.'),
  'Jira couldn’t find that.': todoPt('Jira couldn’t find that.'),
  'Jira asked us to wait. Try again in a minute.': todoPt('Jira asked us to wait. Try again in a minute.'),
  'Couldn’t reach Jira. Try again.': todoPt('Couldn’t reach Jira. Try again.'),
  'That doesn’t look like an Asana token.': todoPt('That doesn’t look like an Asana token.'),
  'Asana didn’t accept that token.': todoPt('Asana didn’t accept that token.'),
  'Asana couldn’t find that.': todoPt('Asana couldn’t find that.'),
  'Asana asked us to wait. Try again in a minute.': todoPt('Asana asked us to wait. Try again in a minute.'),
  'Couldn’t reach Asana. Try again.': todoPt('Couldn’t reach Asana. Try again.'),
  'That doesn’t look like a Plane API key.': todoPt('That doesn’t look like a Plane API key.'),
  'Enter your Plane workspace, as in app.plane.so/your-workspace.': todoPt(
    'Enter your Plane workspace, as in app.plane.so/your-workspace.',
  ),
  'Plane didn’t accept that key.': todoPt('Plane didn’t accept that key.'),
  'Plane couldn’t find that workspace.': todoPt('Plane couldn’t find that workspace.'),
  'Plane asked us to wait. Try again in a minute.': todoPt('Plane asked us to wait. Try again in a minute.'),
  'Couldn’t reach Plane. Try again.': todoPt('Couldn’t reach Plane. Try again.'),
  'That doesn’t look like a ClickUp API token.': todoPt('That doesn’t look like a ClickUp API token.'),
  'ClickUp didn’t accept that token.': todoPt('ClickUp didn’t accept that token.'),
  'ClickUp couldn’t find those lists.': todoPt('ClickUp couldn’t find those lists.'),
  'ClickUp asked us to wait. Try again in a minute.': todoPt('ClickUp asked us to wait. Try again in a minute.'),
  'Couldn’t reach ClickUp. Try again.': todoPt('Couldn’t reach ClickUp. Try again.'),
  'Choose between one and fifty lists.': todoPt('Choose between one and fifty lists.'),
  'Choose at least one project.': todoPt('Choose at least one project.'),
  'Choose at least one team.': todoPt('Choose at least one team.'),
  'An import is already running.': todoPt('An import is already running.'),
  /* What every import shares. */
  'Choose people who are in this workspace.': todoPt('Choose people who are in this workspace.'),
  'That isn’t the file this import started with.': todoPt('That isn’t the file this import started with.'),
  'Imports from a file are started from the web app.': todoPt('Imports from a file are started from the web app.'),
  'You don’t have permission to create projects.': todoPt('You don’t have permission to create projects.'),
  'Only the workspace owner can import.': todoPt('Only the workspace owner can import.'),
  'Choose a time for the reminder.': todoPt('Choose a time for the reminder.'),
  'That isn’t a valid time.': todoPt('That isn’t a valid time.'),
  'That time has passed.': todoPt('That time has passed.'),
  'Only a muted room can come back on by itself.': todoPt('Only a muted room can come back on by itself.'),
  'You have too many reminders set. Remove some first.': todoPt('You have too many reminders set. Remove some first.'),
  /* Scheduled messages. */
  'Choose a time to send it.': todoPt('Choose a time to send it.'),
  'You have too many scheduled messages. Send or delete some first.': todoPt(
    'You have too many scheduled messages. Send or delete some first.',
  ),
  'You can’t send messages in that room.': todoPt('You can’t send messages in that room.'),
  'The message it replies to was deleted.': todoPt('The message it replies to was deleted.'),
  'This project is still being imported. Try again when it’s done.': todoPt(
    'This project is still being imported. Try again when it’s done.',
  ),
  'Some rows could not be read.': todoPt('Some rows could not be read.'),
  /* An import's page, and a body too tangled to read — `mcp/markdown.ts`. */
  'This is too much to import at once. Import fewer at a time.': todoPt('This is too much to import at once. Import fewer at a time.'),
  'This text is too complex to read. Simplify it and try again.': todoPt('This text is too complex to read. Simplify it and try again.'),
  'Too much is being read right now. Try again in a moment.': todoPt('Too much is being read right now. Try again in a moment.'),
  'Too many requests. Try again tomorrow.': todoPt('Too many requests. Try again tomorrow.'),
  'Too many attempts. Try again in a few minutes.': todoPt('Too many attempts. Try again in a few minutes.'),
  'Too many attempts. Try again in a minute.': todoPt('Too many attempts. Try again in a minute.'),
  'Too many requests. Try again in a minute.': todoPt('Too many requests. Try again in a minute.'),
  /* Link previews with every place taken — `http/preview.ts`. */
  'Too many links being read. Try again in a moment.': todoPt('Too many links being read. Try again in a moment.'),
  'Couldn’t create that workspace. Try again.': todoPt('Couldn’t create that workspace. Try again.'),
  'Enter the code from your authenticator app.': todoPt('Enter the code from your authenticator app.'),
  'That code didn’t match. Try again.': todoPt('That code didn’t match. Try again.'),
  'Confirm your email first. Check your inbox for the link.': todoPt('Confirm your email first. Check your inbox for the link.'),
  'They haven’t confirmed their email yet.': todoPt('They haven’t confirmed their email yet.'),
  'That email address already has an account.': todoPt('That email address already has an account.'),
  'This link has already been used or has expired.': todoPt('This link has already been used or has expired.'),
  'This invitation is no longer valid.': todoPt('This invitation is no longer valid.'),
  'This link is no longer valid.': todoPt('This link is no longer valid.'),
  'This invitation is for a different email address.': todoPt('This invitation is for a different email address.'),
  /* An invitation mailed to a workspace's own domain, taken only there. */
  'Accept this invitation from the link in its email.': todoPt('Accept this invitation from the link in its email.'),
  'That email already has an account. Use its password to join.': todoPt('That email already has an account. Use its password to join.'),
  'Your password needs at least 12 characters.': todoPt('Your password needs at least 12 characters.'),
  'Connected tools can’t join workspaces.': todoPt('Connected tools can’t join workspaces.'),
  /* Account: the name, the password, the address, the second factor, the data. */
  'Enter your name.': todoPt('Enter your name.'),
  'Connected tools can’t change your password.': todoPt('Connected tools can’t change your password.'),
  'Fill in both passwords.': todoPt('Fill in both passwords.'),
  'Use at least 12 characters.': todoPt('Use at least 12 characters.'),
  'Your account doesn’t have a password yet.': todoPt('Your account doesn’t have a password yet.'),
  'That didn’t match. Try again.': todoPt('That didn’t match. Try again.'),
  'Connected tools can’t change your email address.': todoPt('Connected tools can’t change your email address.'),
  'Only the owner, or somebody the owner allows, can connect an agent.': todoPt(
    'Only the owner, or somebody the owner allows, can connect an agent.',
  ),
  'No workspace at that address.': todoPt('No workspace at that address.'),
  /* An agent's question with choices. */
  'Only a question with choices is answered.': todoPt('Only a question with choices is answered.'),
  'No such choice.': todoPt('No such choice.'),
  'Someone already answered this question.': todoPt('Someone already answered this question.'),
  'Only an agent asks a question with choices.': todoPt('Only an agent asks a question with choices.'),
  'No one who can see this task can be asked.': todoPt('No one who can see this task can be asked.'),
  /* An agent's approval. */
  'what (1–200 characters), kind (like github.merge) and ref are expected.': todoPt(
    'what (1–200 characters), kind (like github.merge) and ref are expected.',
  ),
  'Only an agent asks for approval.': todoPt('Only an agent asks for approval.'),
  'No one who may approve this can see this task.': todoPt('No one who may approve this can see this task.'),
  'Only the agent that asked closes its question.': todoPt('Only the agent that asked closes its question.'),
  'This question is closed already.': todoPt('This question is closed already.'),
  'An approval keeps the words it was asked with.': todoPt('An approval keeps the words it was asked with.'),
  'This question was closed without an answer.': todoPt('This question was closed without an answer.'),
  /* An agent's live status. */
  'Say what you are doing, or null to stop.': todoPt('Say what you are doing, or null to stop.'),
  'A thread needs its conversation_id.': todoPt('A thread needs its conversation_id.'),
  'Its owner’s account is gone, so there is nobody to give it back to.': todoPt(
    'Its owner’s account is gone, so there is nobody to give it back to.',
  ),
  'The workspace wasn’t deleted. Try again.': todoPt('The workspace wasn’t deleted. Try again.'),
  'It isn’t deleted, or its thirty days are over.': todoPt('It isn’t deleted, or its thirty days are over.'),
  'Only the owner can delete the workspace.': todoPt('Only the owner can delete the workspace.'),
  'Type the workspace’s name as it’s written.': todoPt('Type the workspace’s name as it’s written.'),
  'An agent’s webhook needs a public https URL.': todoPt('An agent’s webhook needs a public https URL.'),
  'An agent can only join projects the person who connected it is on.': todoPt(
    'An agent can only join projects the person who connected it is on.',
  ),
  'Choose projects you are on.': todoPt('Choose projects you are on.'),
  'They’re no longer in this workspace.': todoPt('They’re no longer in this workspace.'),
  'You are no longer in this workspace.': todoPt('You are no longer in this workspace.'),
  'Connected tools can’t change how you sign in.': todoPt('Connected tools can’t change how you sign in.'),
  'This sign-in method isn’t set up.': todoPt('This sign-in method isn’t set up.'),
  'Only the Tuff app can do this.': todoPt('Only the Tuff app can do this.'),
  'Start again.': todoPt('Start again.'),
  'This took too long. Try again.': todoPt('This took too long. Try again.'),
  'That account already signs in to another Tuff account.': todoPt('That account already signs in to another Tuff account.'),
  'This is how you sign in. Set a password before removing it.': todoPt('This is how you sign in. Set a password before removing it.'),
  'Enter a valid email address.': todoPt('Enter a valid email address.'),
  'That’s already your email address.': todoPt('That’s already your email address.'),
  'Too many links sent this hour. Try again later.': todoPt('Too many links sent this hour. Try again later.'),
  'There’s no pending email change.': todoPt('There’s no pending email change.'),
  'Your password is what’s asked for.': todoPt('Your password is what’s asked for.'),
  'There is no second factor to turn off.': todoPt('There is no second factor to turn off.'),
  'Too many codes sent this hour. Try again later.': todoPt('Too many codes sent this hour. Try again later.'),
  'Two-factor authentication is already on.': todoPt('Two-factor authentication is already on.'),
  'Enter your password.': todoPt('Enter your password.'),
  'Set up two-factor authentication from Account in your browser, or update the app.': todoPt(
    'Set up two-factor authentication from Account in your browser, or update the app.',
  ),
  'Enter the code we emailed you.': todoPt('Enter the code we emailed you.'),
  'Turn off two-factor authentication first. You’ll need your password.': todoPt(
    'Turn off two-factor authentication first. You’ll need your password.',
  ),
  'Choose a valid time zone.': todoPt('Choose a valid time zone.'),
  'You’ve just downloaded your data. Try again in an hour.': todoPt('You’ve just downloaded your data. Try again in an hour.'),
  'You’re the last owner of this server. Add another owner first.': todoPt(
    'You’re the last owner of this server. Add another owner first.',
  ),
  'Sign-up is closed on this server. Ask someone here for an invitation.': todoPt(
    'Sign-up is closed on this server. Ask someone here for an invitation.',
  ),
  'Deleting this workspace would leave this server with no owner who can sign in. Add another owner in Server settings first.': todoPt(
    'Deleting this workspace would leave this server with no owner who can sign in. Add another owner in Server settings first.',
  ),
  'That account hasn’t confirmed its email yet.': todoPt('That account hasn’t confirmed its email yet.'),
  'No account has that email.': todoPt('No account has that email.'),
  'The server needs at least one owner.': todoPt('The server needs at least one owner.'),
  'Your account has no email.': todoPt('Your account has no email.'),
  'Hand over the workspaces you own first.': todoPt('Hand over the workspaces you own first.'),
  /* Leaving. */
  'You’re not in any workspace.': todoPt('You’re not in any workspace.'),
  'You’re not in any workspace yet. Sign in on the web to create one or accept an invitation.': todoPt(
    'You’re not in any workspace yet. Sign in on the web to create one or accept an invitation.',
  ),
  'You can’t leave a direct message, but you can hide it.': todoPt('You can’t leave a direct message, but you can hide it.'),
  'You’re the only one in this channel. Delete it instead.': todoPt('You’re the only one in this channel. Delete it instead.'),
  'You own this workspace. Hand it over to someone else before you leave.': todoPt(
    'You own this workspace. Hand it over to someone else before you leave.',
  ),
  'This workspace isn’t waiting for an answer.': todoPt('This workspace isn’t waiting for an answer.'),
  'Say join or leave.': todoPt('Say join or leave.'),
  'You own this workspace, so you can’t leave it. Join it to hand it over.': todoPt(
    'You own this workspace, so you can’t leave it. Join it to hand it over.',
  ),
  'Connected tools can’t turn on notifications.': todoPt('Connected tools can’t turn on notifications.'),
  'Connected tools can’t send notifications.': todoPt('Connected tools can’t send notifications.'),
  'Connected tools can’t turn off notifications.': todoPt('Connected tools can’t turn off notifications.'),
  'Connected tools can add people to a channel but not take anyone out.': todoPt(
    'Connected tools can add people to a channel but not take anyone out.',
  ),
  'Sign in again to turn on notifications on this device.': todoPt('Sign in again to turn on notifications on this device.'),
  /* The workspace, its people and its owner. */
  'Too many new workspaces today. Try again tomorrow.': todoPt('Too many new workspaces today. Try again tomorrow.'),
  'That address was just taken. Try another one.': todoPt('That address was just taken. Try another one.'),
  'That can’t be used as an address.': todoPt('That can’t be used as an address.'),
  'A workspace has one owner. Hand it over in the workspace’s settings.': todoPt(
    'A workspace has one owner. Hand it over in the workspace’s settings.',
  ),
  'You can’t change your own role or permissions.': todoPt('You can’t change your own role or permissions.'),
  'You can’t remove yourself.': todoPt('You can’t remove yourself.'),
  'Connected tools can’t invite people.': todoPt('Connected tools can’t invite people.'),
  'You don’t have permission to invite people.': todoPt('You don’t have permission to invite people.'),
  'A workspace has one owner. Invite them as a member, then hand the workspace over in its settings.': todoPt(
    'A workspace has one owner. Invite them as a member, then hand the workspace over in its settings.',
  ),
  'Choose at least one project for these permissions.': todoPt('Choose at least one project for these permissions.'),
  'You can only give these permissions on projects you manage.': todoPt('You can only give these permissions on projects you manage.'),
  'Only the owner can hand the workspace over.': todoPt('Only the owner can hand the workspace over.'),
  'Choose who to hand it to.': todoPt('Choose who to hand it to.'),
  'You’re the owner already.': todoPt('You’re the owner already.'),
  'They aren’t in this workspace any more.': todoPt('They aren’t in this workspace any more.'),
  /* Agents and tokens. */
  'Only you can connect an agent, signed in here.': todoPt('Only you can connect an agent, signed in here.'),
  'You don’t have permission to connect agents.': todoPt('You don’t have permission to connect agents.'),
  'This connection link isn’t valid.': todoPt('This connection link isn’t valid.'),
  'You don’t manage this agent.': todoPt('You don’t manage this agent.'),
  'Connected tools can’t manage tokens.': todoPt('Connected tools can’t manage tokens.'),
  'You don’t have permission to manage tokens.': todoPt('You don’t have permission to manage tokens.'),
  'Tokens for specific projects aren’t available yet.': todoPt('Tokens for specific projects aren’t available yet.'),
  'Connected tools can’t revoke tokens.': todoPt('Connected tools can’t revoke tokens.'),
  'Webhooks need a public https URL.': todoPt('Webhooks need a public https URL.'),
  'Give the webhook a name.': todoPt('Give the webhook a name.'),
  'A room can have 20 webhooks.': todoPt('A room can have 20 webhooks.'),
  /* A webhook that creates tasks. */
  'Choose what sends to it and a list.': todoPt('Choose what sends to it and a list.'),
  'Only a project’s channel can have a webhook that creates tasks.': todoPt(
    'Only a project’s channel can have a webhook that creates tasks.',
  ),
  'Use a signing secret of 16 characters or more.': todoPt('Use a signing secret of 16 characters or more.'),
  'Choose a list of this project that doesn’t finish tasks.': todoPt('Choose a list of this project that doesn’t finish tasks.'),
  'This webhook doesn’t take a signing secret.': todoPt('This webhook doesn’t take a signing secret.'),
  'Paste the secret the tool shows you.': todoPt('Paste the secret the tool shows you.'),
  /* Projects, tasks, lists and sprints. */
  'Not a cursor': todoPt('Not a cursor'),
  'You can’t change your own permissions.': todoPt('You can’t change your own permissions.'),
  'Owners already have every permission.': todoPt('Owners already have every permission.'),
  'A subtask can’t have subtasks.': todoPt('A subtask can’t have subtasks.'),
  'A task with subtasks can’t be a subtask.': todoPt('A task with subtasks can’t be a subtask.'),
  'A subtask repeats with its task.': todoPt('A subtask repeats with its task.'),
  /* A time on a repeat, and Run now. */
  'A time needs the task to repeat on days, not counted from when it’s done.': todoPt(
    'A time needs the task to repeat on days, not counted from when it’s done.',
  ),
  'This task doesn’t run at a time.': todoPt('This task doesn’t run at a time.'),
  'No agent is on this task.': todoPt('No agent is on this task.'),
  'An agent can run at most 20 tasks at a time.': todoPt('An agent can run at most 20 tasks at a time.'),
  'A workspace can have at most 200 tasks that run at a time.': todoPt('A workspace can have at most 200 tasks that run at a time.'),
  'It ran less than 15 minutes ago. Try again in a few minutes.': todoPt('It ran less than 15 minutes ago. Try again in a few minutes.'),
  'That label belongs to another project.': todoPt('That label belongs to another project.'),
  'Slack isn’t set up on this server.': todoPt('Slack isn’t set up on this server.'),
  'That link has run out. Connect Slack again.': todoPt('That link has run out. Connect Slack again.'),
  'Slack didn’t confirm it. Try again.': todoPt('Slack didn’t confirm it. Try again.'),
  'That Slack workspace is connected to another Tuff workspace.': todoPt('That Slack workspace is connected to another Tuff workspace.'),
  'Slack didn’t answer. Try again in a moment.': todoPt('Slack didn’t answer. Try again in a moment.'),
  'Connect Slack in the workspace’s settings first.': todoPt('Connect Slack in the workspace’s settings first.'),
  'Slack stopped accepting Tuff. The owner connects it again in Settings.': todoPt(
    'Slack stopped accepting Tuff. The owner connects it again in Settings.',
  ),
  'Tuff can’t post in that channel. In a private channel, add the app first.': todoPt(
    'Tuff can’t post in that channel. In a private channel, add the app first.',
  ),
  'GitHub isn’t set up on this server.': todoPt('GitHub isn’t set up on this server.'),
  'That link has run out. Connect GitHub again.': todoPt('That link has run out. Connect GitHub again.'),
  'That installation isn’t one this workspace started.': todoPt('That installation isn’t one this workspace started.'),
  'That GitHub account is connected to another workspace.': todoPt('That GitHub account is connected to another workspace.'),
  'Connect GitHub in the workspace’s settings first.': todoPt('Connect GitHub in the workspace’s settings first.'),
  'The Tuff app can’t see that repository.': todoPt('The Tuff app can’t see that repository.'),
  'Type the repository’s full name to confirm: it’s public, and so will everything synced to it be.': todoPt(
    'Type the repository’s full name to confirm: it’s public, and so will everything synced to it be.',
  ),
  'GitHub didn’t confirm it. Try again.': todoPt('GitHub didn’t confirm it. Try again.'),
  'That GitHub account is linked to somebody else.': todoPt('That GitHub account is linked to somebody else.'),
  'Connect your own GitHub in Account settings first, so Tuff can see this installation is yours.': todoPt(
    'Connect your own GitHub in Account settings first, so Tuff can see this installation is yours.',
  ),
  'Connect your own GitHub with access to that repository to link it.': todoPt(
    'Connect your own GitHub with access to that repository to link it.',
  ),
  'Waiting for GitHub. Try again in a moment.': todoPt('Waiting for GitHub. Try again in a moment.'),
  /* `http/pullMerge.ts`: Approve & merge on a task's pull request. */
  'Only you can merge, signed in here.': todoPt('Only you can merge, signed in here.'),
  'Connect your GitHub to merge from Tuff.': todoPt('Connect your GitHub to merge from Tuff.'),
  'Say merge: true, a method (squash, merge or rebase) and the head commit.': todoPt(
    'Say merge: true, a method (squash, merge or rebase) and the head commit.',
  ),
  'This can’t be merged now.': todoPt('This can’t be merged now.'),
  'New commits were pushed. Look again before merging.': todoPt('New commits were pushed. Look again before merging.'),
  'This repository doesn’t allow that way of merging.': todoPt('This repository doesn’t allow that way of merging.'),
  'Couldn’t reach GitHub. Try again.': todoPt('Couldn’t reach GitHub. Try again.'),
  'GitHub refused the merge.': todoPt('GitHub refused the merge.'),
  'GitHub didn’t merge it.': todoPt('GitHub didn’t merge it.'),
  'Your GitHub can’t see this repository.': todoPt('Your GitHub can’t see this repository.'),
  'This isn’t the project’s repository.': todoPt('This isn’t the project’s repository.'),
  'Your GitHub can’t merge into this repository.': todoPt('Your GitHub can’t merge into this repository.'),
  'GitHub doesn’t have this pull request.': todoPt('GitHub doesn’t have this pull request.'),
  'This pull request isn’t into the project’s repository.': todoPt('This pull request isn’t into the project’s repository.'),
  'This pull request is already merged.': todoPt('This pull request is already merged.'),
  'This pull request is closed.': todoPt('This pull request is closed.'),
  'This pull request is a draft.': todoPt('This pull request is a draft.'),
  'This pull request comes from a fork. Merge it on GitHub if you mean to.': todoPt(
    'This pull request comes from a fork. Merge it on GitHub if you mean to.',
  ),
  'This pull request has conflicts. Resolve them on GitHub first.': todoPt(
    'This pull request has conflicts. Resolve them on GitHub first.',
  ),
  'Checks failed on this pull request.': todoPt('Checks failed on this pull request.'),
  'Checks are still running on this pull request.': todoPt('Checks are still running on this pull request.'),
  'GitHub is still checking this pull request for conflicts. Try again in a moment.': todoPt(
    'GitHub is still checking this pull request for conflicts. Try again in a moment.',
  ),
  'This branch is behind its base. Update it on GitHub first.': todoPt('This branch is behind its base. Update it on GitHub first.'),
  'GitHub’s branch protection doesn’t allow merging this yet.': todoPt('GitHub’s branch protection doesn’t allow merging this yet.'),
  'Only whoever installed the app on GitHub can connect it.': todoPt('Only whoever installed the app on GitHub can connect it.'),
  'That repository is linked to another project.': todoPt('That repository is linked to another project.'),
  'A sample project can’t be linked to a repository.': todoPt('A sample project can’t be linked to a repository.'),
  'Somebody you chose isn’t on this project.': todoPt('Somebody you chose isn’t on this project.'),
  'A project needs at least one tool.': todoPt('A project needs at least one tool.'),
  'A link starts with http:// or https://.': todoPt('A link starts with http:// or https://.'),
  'An agent can’t be on an event.': todoPt('An agent can’t be on an event.'),
  'An all-day event has days, not times.': todoPt('An all-day event has days, not times.'),
  'An all-day event needs its first day.': todoPt('An all-day event needs its first day.'),
  'An event is never done: it repeats from its first day.': todoPt('An event is never done: it repeats from its first day.'),
  'An event lasts a year at most.': todoPt('An event lasts a year at most.'),
  'Choose dates within 25 years of today.': todoPt('Choose dates within 25 years of today.'),
  'A repeating event has to end before it starts again.': todoPt('A repeating event has to end before it starts again.'),
  'An event needs its start and its end.': todoPt('An event needs its start and its end.'),
  'An event with times has no days of its own.': todoPt('An event with times has no days of its own.'),
  'Not a reminder this event can have.': todoPt('Not a reminder this event can have.'),
  'Not a time zone.': todoPt('Not a time zone.'),
  'This event can’t be saved as it is.': todoPt('This event can’t be saved as it is.'),
  'The end is before the start.': todoPt('The end is before the start.'),
  'That sprint belongs to another project.': todoPt('That sprint belongs to another project.'),
  'A task can’t wait on itself.': todoPt('A task can’t wait on itself.'),
  'That would make a loop: it already waits on this task.': todoPt('That would make a loop: it already waits on this task.'),
  'A task can wait on fifty things at most.': todoPt('A task can wait on fifty things at most.'),
  'That project is archived.': todoPt('That project is archived.'),
  'That list belongs to another project.': todoPt('That list belongs to another project.'),
  'A subtask is copied with its task.': todoPt('A subtask is copied with its task.'),
  'Couldn’t move the task there. Try again.': todoPt('Couldn’t move the task there. Try again.'),
  'Couldn’t put the task there. Try again.': todoPt('Couldn’t put the task there. Try again.'),
  'The end date can’t be before the start date.': todoPt('The end date can’t be before the start date.'),
  'Choose another list to move the tasks to.': todoPt('Choose another list to move the tasks to.'),
  'Choose where to move this list’s tasks.': todoPt('Choose where to move this list’s tasks.'),
  'Import isn’t available yet.': todoPt('Import isn’t available yet.'),
  'Unknown source': todoPt('Unknown source'),
  'Couldn’t read that export. Check the file and try again.': todoPt('Couldn’t read that export. Check the file and try again.'),
  /* Chat. */
  'You can’t delete a direct conversation, but you can leave it.': todoPt('You can’t delete a direct conversation, but you can leave it.'),
  'You can only import into an empty chat.': todoPt('You can only import into an empty chat.'),
  'Only files from Slack can be imported.': todoPt('Only files from Slack can be imported.'),
  'Couldn’t get that file from Slack.': todoPt('Couldn’t get that file from Slack.'),
  'That id is taken': todoPt('That id is taken'),
  'One emoji': todoPt('One emoji'),
  'Only messages in a project can become tasks or posts.': todoPt('Only messages in a project can become tasks or posts.'),
  /* Docs, files and pictures. */
  'Too many picture uploads. Try again later.': todoPt('Too many picture uploads. Try again later.'),
  /* An agent renamed. */
  'Give it a name.': todoPt('Give it a name.'),
  /* A webhook's events and its test. */
  'Choose events from the list.': todoPt('Choose events from the list.'),
  'Turn the webhook on to send a test.': todoPt('Turn the webhook on to send a test.'),
  'Too many tests. Try again later.': todoPt('Too many tests. Try again later.'),
  /* Twenty of a workspace's own — migration 294. */
  'A workspace can have up to 20 webhooks. Delete one you no longer use first.': todoPt(
    'A workspace can have up to 20 webhooks. Delete one you no longer use first.',
  ),
  /* The receiver's own key, and a Claude Code routine. */
  'The Authorization header must be one line of plain text, up to 1 KB.': todoPt(
    'The Authorization header must be one line of plain text, up to 1 KB.',
  ),
  'A routine’s URL is https://api.anthropic.com/v1/claude_code/routines/…/fire.': todoPt(
    'A routine’s URL is https://api.anthropic.com/v1/claude_code/routines/…/fire.',
  ),
  'A Claude Code routine needs its token.': todoPt('A Claude Code routine needs its token.'),
  'This agent has no webhook.': todoPt('This agent has no webhook.'),
  /* A link's address — `docs/specs/docs.md`. */
  'Only a link has an address to change.': todoPt('Only a link has an address to change.'),
  /* An invitation sent again. */
  'Too many invitations sent today. Try again tomorrow.': todoPt('Too many invitations sent today. Try again tomorrow.'),
  'Couldn’t send the invitation. Try again.': todoPt('Couldn’t send the invitation. Try again.'),
  'This invitation’s email address isn’t valid. Revoke it and invite again.': todoPt(
    'This invitation’s email address isn’t valid. Revoke it and invite again.',
  ),
  'You can only invite people onto projects you are on.': todoPt('You can only invite people onto projects you are on.'),
  'Use a PNG, JPEG, GIF or WebP image.': todoPt('Use a PNG, JPEG, GIF or WebP image.'),
  'Pick one of the faces.': todoPt('Pick one of the faces.'),
  'Images can be up to 2 MB.': todoPt('Images can be up to 2 MB.'),
  'Only this server’s owners can create workspaces.': todoPt('Only this server’s owners can create workspaces.'),
  'Choose at least one person on this project.': todoPt('Choose at least one person on this project.'),
  'This is too long to send. Make it shorter or split it up.': todoPt('This is too long to send. Make it shorter or split it up.'),
  'This is too long to save. Make it shorter or move part of it into a document.': todoPt(
    'This is too long to save. Make it shorter or move part of it into a document.',
  ),
  'This workspace is full.': todoPt('This workspace is full.'),
  'Something changed in the meantime. Nothing was deleted. Try again.': todoPt(
    'Something changed in the meantime. Nothing was deleted. Try again.',
  ),
  'This workspace is out of storage.': todoPt('This workspace is out of storage.'),
  'No file': todoPt('No file'),
  'The display version can be up to 2 MB.': todoPt('The display version can be up to 2 MB.'),
  'Use a JPEG or WebP image.': todoPt('Use a JPEG or WebP image.'),
  'Only images can have a display version.': todoPt('Only images can have a display version.'),
  'Give 1 to 100 file ids, separated by commas.': todoPt('Give 1 to 100 file ids, separated by commas.'),
  'This is a document, not an uploaded file. Read it with read_doc.': todoPt(
    'This is a document, not an uploaded file. Read it with read_doc.',
  ),
  'Give a project or a conversation, and 1 to 50 task handles like ACM-41, separated by commas.': todoPt(
    'Give a project or a conversation, and 1 to 50 task handles like ACM-41, separated by commas.',
  ),
  'Only a written document can be shared to the web.': todoPt('Only a written document can be shared to the web.'),
  /* An announcement kept as a draft. */
  'A draft has no schedule.': todoPt('A draft has no schedule.'),
  'Publish it before anyone can reply.': todoPt('Publish it before anyone can reply.'),
  /* Seen by. */
  'Only a written document says who saw it.': todoPt('Only a written document says who saw it.'),
  'A draft isn’t seen by anyone yet.': todoPt('A draft isn’t seen by anyone yet.'),
  /* Who a document is for. */
  'Publish this document to everyone on the project before sharing it to the web.': todoPt(
    'Publish this document to everyone on the project before sharing it to the web.',
  ),
  'Only a written document can be kept to some people.': todoPt('Only a written document can be kept to some people.'),
  'Choose people who are on this project.': todoPt('Choose people who are on this project.'),
  /* Who can edit a document. */
  'Only a written document can be kept to some editors.': todoPt('Only a written document can be kept to some editors.'),
  'Choose people who can see this document.': todoPt('Choose people who can see this document.'),
  // A list an agent takes.
  'Choose an agent on this project.': todoPt('Choose an agent on this project.'),
  /* Whom an agent takes work from. */
  'Choose who can give it work.': todoPt('Choose who can give it work.'),
  /* An agent's settings. */
  'Choose up to 100 people.': todoPt('Choose up to 100 people.'),
  'Choose a CLI from the list.': todoPt('Choose a CLI from the list.'),
  'A model’s ID can only have letters, digits, dots, dashes, colons, slashes and underscores.': todoPt(
    'A model’s ID can only have letters, digits, dots, dashes, colons, slashes and underscores.',
  ),
  'Choose how hard it thinks.': todoPt('Choose how hard it thinks.'),
  'Choose from 1 to 8 at once.': todoPt('Choose from 1 to 8 at once.'),
  'Keep the description under 255 characters.': todoPt('Keep the description under 255 characters.'),
  'Keep the instructions under 4,000 characters.': todoPt('Keep the instructions under 4,000 characters.'),
  'This agent is running as many tasks as it takes at once. Try again in a moment.': todoPt(
    'This agent is running as many tasks as it takes at once. Try again in a moment.',
  ),
  'A list that finishes tasks can’t have an agent.': todoPt('A list that finishes tasks can’t have an agent.'),
  'This link is for another account. Sign in to the account that asked for the change, then confirm.': todoPt(
    'This link is for another account. Sign in to the account that asked for the change, then confirm.',
  ),
  'Open this link in a browser and confirm the change there.': todoPt('Open this link in a browser and confirm the change there.'),
  'Open this link in a browser signed in to the account that asked for the change, and confirm it there.': todoPt(
    'Open this link in a browser signed in to the account that asked for the change, and confirm it there.',
  ),
  'Open this link in a browser and approve the change there.': todoPt('Open this link in a browser and approve the change there.'),
  'Open the link from the email and press Confirm.': todoPt('Open the link from the email and press Confirm.'),
  'a list is taken only by an agent of its workspace': todoPt('a list is taken only by an agent of its workspace'),
  'Only a written document holds pictures and files.': todoPt('Only a written document holds pictures and files.'),
  'Only a written document can be a template.': todoPt('Only a written document can be a template.'),
  // A project's instructions for agents.
  'Only a written document can be the instructions for agents.': todoPt('Only a written document can be the instructions for agents.'),
  'Publish this document to everyone on the project first. Agents read only what the whole project can.': todoPt(
    'Publish this document to everyone on the project first. Agents read only what the whole project can.',
  ),
  'Not yours to say what agents read here.': todoPt('Not yours to say what agents read here.'),
  'A project can have up to 20 documents for agents.': todoPt('A project can have up to 20 documents for agents.'),
  'Only a written document has a colour and an icon.': todoPt('Only a written document has a colour and an icon.'),
  'A folder takes a colour, not an icon.': todoPt('A folder takes a colour, not an icon.'),
  'Say which file is to go for good.': todoPt('Say which file is to go for good.'),
  'No such template.': todoPt('No such template.'),
  'This document isn’t shared.': todoPt('This document isn’t shared.'),
  /* A comment on words. */
  'Those words are no longer in the document.': todoPt('Those words are no longer in the document.'),
  'Choose some words to comment on.': todoPt('Choose some words to comment on.'),
  'Only a comment on words in a document is resolved.': todoPt('Only a comment on words in a document is resolved.'),
  /* Writing a document together. */
  'This document changed since it was read. Read it again, then make the change.': todoPt(
    'This document changed since it was read. Read it again, then make the change.',
  ),
  'This document is too large to add more. Remove something first.': todoPt(
    'This document is too large to add more. Remove something first.',
  ),
  /* Some words changed in place. */
  'Send a body or edits, not both.': todoPt('Send a body or edits, not both.'),
  'Only a written document’s words can be edited.': todoPt('Only a written document’s words can be edited.'),
  'This edit_id was used for different edits in the last ten minutes. Give these edits a new edit_id.': todoPt(
    'This edit_id was used for different edits in the last ten minutes. Give these edits a new edit_id.',
  ),
  /* Writing on what was read. */
  'This task changed after you read it. Read it again and write the description on what it says now.': todoPt(
    'This task changed after you read it. Read it again and write the description on what it says now.',
  ),
  'This announcement changed after you read it. Read it again and write the body on what it says now.': todoPt(
    'This announcement changed after you read it. Read it again and write the body on what it says now.',
  ),
  'Send the whole set or what to add and take off, not both.': todoPt('Send the whole set or what to add and take off, not both.'),
  'Read the document first and send its rev as base_rev.': todoPt('Read the document first and send its rev as base_rev.'),
  'Couldn’t move it there. Try again.': todoPt('Couldn’t move it there. Try again.'),
  'No preview for that link.': todoPt('No preview for that link.'),
  /* One person on a task, unless the project says several. */
  'A task in this project can have one assignee. To add more, turn on Several people on a task in the project’s settings.': todoPt(
    'A task in this project can have one assignee. To add more, turn on Several people on a task in the project’s settings.',
  ),
  /* A client older than the server. */
  'Update the server': todoPt('Update the server'),
  /* The database's own refusals, which `onError` answers as `invalid`
     with the words it raised them with — `109_what_the_audit_found.sql`,
     `116_an_import_speaks_only_for_the_room.sql`. A caller's mistake rather
     than a person's, but a screen shows whatever comes back. */
  'a list from another project': todoPt('a list from another project'),
  'a sprint from another project': todoPt('a sprint from another project'),
  'a task from another project': todoPt('a task from another project'),
  'a folder from another project': todoPt('a folder from another project'),
  /* A tree that would not be one — migration 353. */
  'not a folder': todoPt('not a folder'),
  'a deleted folder': todoPt('a deleted folder'),
  'a folder inside itself': todoPt('a folder inside itself'),
  'folders nested too deep': todoPt('folders nested too deep'),
  'A folder can’t go inside itself or a folder in it.': todoPt('A folder can’t go inside itself or a folder in it.'),
  'Folders go four levels deep at most.': todoPt('Folders go four levels deep at most.'),
  'That isn’t a folder.': todoPt('That isn’t a folder.'),
  /* A document downloaded. */
  'Ask for format=md or format=html.': todoPt('Ask for format=md or format=html.'),
  'This is an uploaded file. Download it as it is.': todoPt('This is an uploaded file. Download it as it is.'),
  'A link has nothing to download.': todoPt('A link has nothing to download.'),
  'A folder can’t be downloaded.': todoPt('A folder can’t be downloaded.'),
  'You’ve downloaded a lot just now. Try again in an hour.': todoPt('You’ve downloaded a lot just now. Try again in an hour.'),
  'Another download is still being made. Try again in a moment.': todoPt('Another download is still being made. Try again in a moment.'),
  'A folder holds files, not words.': todoPt('A folder holds files, not words.'),
  'a message from another room': todoPt('a message from another room'),
  'a comment on something else': todoPt('a comment on something else'),
  'not said yet': todoPt('not said yet'),
  /* Your own server's first opening, and its mail. */
  'This setup link doesn’t work. Use the link from the server’s log or setup.sh.': todoPt(
    'This setup link doesn’t work. Use the link from the server’s log or setup.sh.',
  ),
  'This server already has an owner. Sign in.': todoPt('This server already has an owner. Sign in.'),
  'Fill in every field.': todoPt('Fill in every field.'),
  'Enter an email address to send it to.': todoPt('Enter an email address to send it to.'),
  'Enter your name, your email and a password of at least 12 characters.': todoPt(
    'Enter your name, your email and a password of at least 12 characters.',
  ),
  'This server is set up for another email. Use the one in OWNER_EMAIL.': todoPt(
    'This server is set up for another email. Use the one in OWNER_EMAIL.',
  ),
  'That’s the development account. Use your own email.': todoPt('That’s the development account. Use your own email.'),
  'Write the sender as tuff@example.com or Tuff <tuff@example.com>.': todoPt(
    'Write the sender as tuff@example.com or Tuff <tuff@example.com>.',
  ),
  'That isn’t a Resend API key.': todoPt('That isn’t a Resend API key.'),
  'Write the server as smtp.example.com, without smtp:// or a port.': todoPt(
    'Write the server as smtp.example.com, without smtp:// or a port.',
  ),
  'Use port 465, 587, 25 or 2525.': todoPt('Use port 465, 587, 25 or 2525.'),
  'Without TLS, Tuff only sends through a server on this machine or its own network, with no user or password.': todoPt(
    'Without TLS, Tuff only sends through a server on this machine or its own network, with no user or password.',
  ),
  'Mail is set by the server’s environment. Change SMTP_URL or RESEND_API_KEY there.': todoPt(
    'Mail is set by the server’s environment. Change SMTP_URL or RESEND_API_KEY there.',
  ),
  'Enter the password. It’s asked again when the server or the user changes.': todoPt(
    'Enter the password. It’s asked again when the server or the user changes.',
  ),
  'Enter the API key.': todoPt('Enter the API key.'),
  'Couldn’t find that server. Check its name.': todoPt('Couldn’t find that server. Check its name.'),
  'That server is on a private network. Tuff sends only to public mail servers unless SMTP_ALLOW_PRIVATE=1 is set on the server.': todoPt(
    'That server is on a private network. Tuff sends only to public mail servers unless SMTP_ALLOW_PRIVATE=1 is set on the server.',
  ),
  'Not allowed.': todoPt('Not allowed.'),
  /* Read only, and a project's AI budget. */
  'Only whoever connected this agent can give it full access.': todoPt('Only whoever connected this agent can give it full access.'),
  'This connection can only read. Whoever connected it can give it full access.': todoPt(
    'This connection can only read. Whoever connected it can give it full access.',
  ),
  'A session can’t start with “run:”. Those lines are written by the runner.': todoPt(
    'A session can’t start with “run:”. Those lines are written by the runner.',
  ),
  'One report can say at most 1,000,000,000 tokens and $10,000.': todoPt('One report can say at most 1,000,000,000 tokens and $10,000.'),
  'Give tokens, dollars or both, or null to take the budget off.': todoPt('Give tokens, dollars or both, or null to take the budget off.'),
  /* An agent's memory, and a message that restarts a run. */
  'Only an agent keeps a memory, through its own token.': todoPt('Only an agent keeps a memory, through its own token.'),
  'Say what to remember.': todoPt('Say what to remember.'),
  'Only someone who can stop this agent here can restart it.': todoPt('Only someone who can stop this agent here can restart it.'),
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

/* The Portuguese, keyed the same way. Each `todoPt` is the English until a translator writes it. */
const EDIT_REFUSALS_PT: [RegExp, (m: RegExpExecArray) => string][] = [
  [/^(?:Edit (\d+): )?old is empty: give the words to replace\.$/, (m) => todoPt(m[0])],
  [/^(?:Edit (\d+): )?old and new are at most (\d+) characters each\. For more, write the whole body\.$/, (m) => todoPt(m[0])],
  [
    /^(?:Edit (\d+): )?(".*") runs across more than one paragraph, heading, list item or cell\. Change one block at a time: an edit for each, or the whole body\.$/s,
    (m) => todoPt(m[0]),
  ],
  [
    /^(?:Edit (\d+): )?(".*") is not in the body\. old is matched against the words as they read, exactly — spaces and capitals included, without Markdown \(no \*\*, backticks, # or link addresses\)\. Read it again and copy the words\.$/s,
    (m) => todoPt(m[0]),
  ],
  [
    /^(?:Edit (\d+): )?(".*") is in the body (\d+) times\. Give more of the words around it so it is found once, or pass all: true to replace every one\.$/s,
    (m) => todoPt(m[0]),
  ],
  [/^(?:Edit (\d+): )?This would replace (\d+) places; one call replaces at most (\d+)\.$/, (m) => todoPt(m[0])],
  [/^This would make the body too large to save\. Change fewer places, or with fewer words\.$/, (m) => todoPt(m[0])],
  [/^Two of the places cut into the same mention or task\. Give the words around each so they are found apart\.$/, (m) => todoPt(m[0])],
  [/^At most (\d+) edits at once\.$/, (m) => todoPt(m[0])],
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

/* The Portuguese, keyed the same way. Each `todoPt` is the English until a translator writes it. */
export const ERRORS_PT_LIKE: [RegExp, (m: RegExpExecArray) => string][] = [
  /* `files.ts`: the ceiling on one file, in megabytes. */
  [/^That file is too big\. Files can be up to (.+) MB\.$/, (m) => todoPt(m[0])],
  /* `tokens.ts`: how many live tokens a person may hold (`MAX_LIVE_TOKENS`). */
  [/^You can have (\d+) tokens at a time\. Revoke one you don’t use to make another\.$/, (m) => todoPt(m[0])],
  /* `tasks.ts` and `labels.ts`: how many lists and labels a project may hold (`LISTS_A_PROJECT`, `LABELS_A_PROJECT`). */
  [/^A project can have up to (\d+) lists\. Remove one you don’t use to add another\.$/, (m) => todoPt(m[0])],
  [/^A project can have up to (\d+) labels\. Remove one you don’t use to add another\.$/, (m) => todoPt(m[0])],
  /* `overview.ts`: how many copies of a project a token may make in an hour (`COPIES_A_TOKEN_AN_HOUR`). */
  [/^A connected tool can copy (\d+) projects an hour\. Try again later\.$/, (m) => todoPt(m[0])],
  /* `memory.ts`: an agent's memory at its ceiling, and one line past its own (`AGENT_MEMORY_MOST`, `AGENT_MEMORY_NOTE_MOST`). */
  [
    /^Your memory is full: it holds up to ([\d,]+) characters\. Rewrite it shorter with update_doc, keeping what still matters, then remember again\.$/,
    (m) => todoPt(m[0]),
  ],
  [/^Keep one line under ([\d,]+) characters\.$/, (m) => todoPt(m[0])],
  /* `waysIn.ts`: a server's own provider that could not be read, by its name (`OIDC_NAME`). */
  [/^Couldn’t reach (.+)\. Try again later\.$/, (m) => todoPt(m[0])],
  /* `intake.ts`: an agent that takes work from chosen people, by its connector's name and how many more. */
  [/^This agent takes work only from (.+) and (\d+) others?\.$/, (m) => todoPt(m[0])],
  /* `intake.ts`: an agent that takes work from its connector alone, by its connector's name. */
  [/^This agent takes work only from (.+)\.$/, (m) => todoPt(m[0])],
  /* `mcp/edits.ts`: an edit refused, its words quoted as the caller sent them, after `Edit N: ` when there are several. */
  ...EDIT_REFUSALS_PT,
  /* `files.ts`: an edit refused once the document moved past the revision read. */
  [/^(.*) The document changed since it was read: read it again\.$/s, (m) => todoPt(m[0])],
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
  language === 'fr' ? frenchError(message) : language === 'pt' ? portugueseError(message) : message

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
