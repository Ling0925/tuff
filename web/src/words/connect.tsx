import type { ReactNode } from 'react'
import { say, todoPt } from '../data/words.js'

/** Connecting an agent — `ui/Connect.tsx`. */
export const CONNECT = say({
  docTitle: ['Connect an agent — Tuff', 'Connecter un agent — Tuff', todoPt('Connect an agent — Tuff')],
  badLink: [
    'This connection link isn’t valid. Start again from your agent.',
    'Ce lien de connexion n’est pas valide. Recommencez depuis votre agent.',
    todoPt('This connection link isn’t valid. Start again from your agent.'),
  ],
  didntWork: ['That didn’t work. Try again.', 'Cela n’a pas fonctionné. Réessayez.', todoPt('That didn’t work. Try again.')],
  connectAnAgent: ['Connect an agent', 'Connecter un agent', todoPt('Connect an agent')],
  signInFirst: [
    'Sign in to Tuff first, then you’ll come back here to allow it.',
    'Connectez-vous d’abord à Tuff, puis vous reviendrez ici pour l’autoriser.',
    todoPt('Sign in to Tuff first, then you’ll come back here to allow it.'),
  ],
  signIn: ['Sign in', 'Se connecter', todoPt('Sign in')],
  connectNamed: [
    (agent: string) => `Connect ${agent}`,
    (agent: string) => `Connecter ${agent}`,
    todoPt((agent: string) => `Connect ${agent}`),
  ],
  wants: [
    (agent: ReactNode) => <>{agent} wants to work in Tuff as you.</>,
    (agent: ReactNode) => <>{agent} souhaite travailler dans Tuff en votre nom.</>,
    todoPt((agent: ReactNode) => <>{agent} wants to work in Tuff as you.</>),
  ],
  goesTo: [
    (host: ReactNode) => <>Allowing sends you to {host}. If you don’t know that address, cancel.</>,
    (host: ReactNode) => <>En autorisant, vous serez envoyé vers {host}. Si vous ne connaissez pas cette adresse, annulez.</>,
    todoPt((host: ReactNode) => <>Allowing sends you to {host}. If you don’t know that address, cancel.</>),
  ],
  workspace: ['Workspace', 'Espace de travail', todoPt('Workspace')],
  canChange: [
    'It can read and change your projects, tasks, docs and chat, the way you can.',
    'Il peut lire et modifier vos projets, tâches, documents et discussions, comme vous.',
    todoPt('It can read and change your projects, tasks, docs and chat, the way you can.'),
  ],
  cantDelete: [
    'It can’t delete anything or change the workspace’s settings.',
    'Il ne peut rien supprimer ni modifier les paramètres de l’espace de travail.',
    todoPt('It can’t delete anything or change the workspace’s settings.'),
  ],
  underYourName: [
    'What it does shows under your name. Disconnect it any time under Tokens in your account.',
    'Ce qu’il fait apparaît sous votre nom. Déconnectez-le à tout moment dans Jetons, sous Compte.',
    todoPt('What it does shows under your name. Disconnect it any time under Tokens in your account.'),
  ],
  /* Signing in as an agent. */
  signInAs: ['Sign in as', 'Se connecter en tant que', todoPt('Sign in as')],
  you: [(name: string) => `${name} (you)`, (name: string) => `${name} (vous)`, todoPt((name: string) => `${name} (you)`)],
  wantsAs: [
    (client: ReactNode, agent: ReactNode) => (
      <>
        {client} wants to work in Tuff as {agent}.
      </>
    ),
    (client: ReactNode, agent: ReactNode) => (
      <>
        {client} souhaite travailler dans Tuff en tant que {agent}.
      </>
    ),
    todoPt((client: ReactNode, agent: ReactNode) => (
      <>
        {client} wants to work in Tuff as {agent}.
      </>
    )),
  ],
  agentCanChange: [
    (agent: string) => `It works only in ${agent}’s projects, with ${agent}’s rights.`,
    (agent: string) => `Il travaille seulement dans les projets de ${agent}, avec les droits de ${agent}.`,
    todoPt((agent: string) => `It works only in ${agent}’s projects, with ${agent}’s rights.`),
  ],
  agentUnderName: [
    (agent: string) => `What it does shows under ${agent}’s name. Disconnect it any time on ${agent}’s page in People & Agents.`,
    (agent: string) =>
      `Ce qu’il fait apparaît sous le nom de ${agent}. Déconnectez-le à tout moment sur la page de ${agent}, dans Personnes et agents.`,
    todoPt((agent: string) => `What it does shows under ${agent}’s name. Disconnect it any time on ${agent}’s page in People & Agents.`),
  ],
  /* Read only or full access. */
  access: ['Access', 'Accès', todoPt('Access')],
  fullAccess: ['Full access', 'Accès complet', todoPt('Full access')],
  readOnly: ['Read only', 'Lecture seule', todoPt('Read only')],
  canOnlyRead: [
    'It can read your projects, tasks, docs and chat, the way you can. It can’t change anything.',
    'Il peut lire vos projets, tâches, documents et discussions, comme vous. Il ne peut rien modifier.',
    todoPt('It can read your projects, tasks, docs and chat, the way you can. It can’t change anything.'),
  ],
  agentCanRead: [
    (agent: string) => `It reads only in ${agent}’s projects. It can’t change anything.`,
    (agent: string) => `Il lit seulement dans les projets de ${agent}. Il ne peut rien modifier.`,
    todoPt((agent: string) => `It reads only in ${agent}’s projects. It can’t change anything.`),
  ],
  agentOnlyReads: [
    (agent: string) => `${agent} can only read. Whoever connected it can change that on its page.`,
    (agent: string) => `${agent} peut seulement lire. La personne qui l’a connecté peut changer cela sur sa page.`,
    todoPt((agent: string) => `${agent} can only read. Whoever connected it can change that on its page.`),
  ],
  allow: ['Allow', 'Autoriser', todoPt('Allow')],
  cancel: ['Cancel', 'Annuler', todoPt('Cancel')],
})
