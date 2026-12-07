import { one, say } from '../data/words.js'

/** `de Sam`, `d’Anne` — French elides before a vowel. */
const of = (name: string) => (/^[aeiouyàâäéèêëîïôöùûü]/i.test(name) ? `d’${name}` : `de ${name}`)

/** A person's card — `ui/PersonCard.tsx`. Tasks are feminine. */
export const PERSON_CARD = say({
  about: [(name: string) => `About ${name}`, (name: string) => `À propos ${of(name)}`, (name: string) => `Sobre ${name}`],
  openTheirPage: ['Open their page in People & Agents', 'Ouvrir sa page dans Personnes et agents', 'Abrir a página em Pessoas e agentes'],
  couldNotLoad: ['Couldn’t load this profile.', 'Impossible de charger ce profil.', 'Não foi possível carregar este perfil.'],
  removed: ['No longer in this workspace', 'Ne fait plus partie de cet espace de travail', 'Não faz mais parte deste espaço de trabalho'],
  removedSays: [
    'Their messages and tasks stay where they were. They can’t sign in to this workspace.',
    'Ses messages et ses tâches restent en place. Cette personne ne peut plus se connecter à cet espace de travail.',
    'As mensagens e tarefas continuam onde estavam. Esta pessoa não pode mais entrar neste espaço de trabalho.',
  ],
  localTime: [
    (clock: string) => `${clock} local time`,
    (clock: string) => `${clock} heure locale`,
    (clock: string) => `${clock} no horário local`,
  ],
  message: ['Message', 'Envoyer un message', 'Enviar mensagem'],
  projectsYouShare: ['Projects you share', 'Projets en commun', 'Projetos em comum'],
  nOpen: [
    (n: number) => `${n} open`,
    (n: number) => `${n} ${one(n) ? 'ouverte' : 'ouvertes'}`,
    (n: number) => `${n} ${one(n) ? 'aberta' : 'abertas'}`,
  ],
  nOverdue: [(n: number) => `${n} overdue`, (n: number) => `${n} en retard`, (n: number) => `${n} ${one(n) ? 'atrasada' : 'atrasadas'}`],
  nDone: [
    (n: number) => `${n} done in 30 days`,
    (n: number) => `${n} ${one(n) ? 'terminée' : 'terminées'} en 30 jours`,
    (n: number) => `${n} ${one(n) ? 'concluída' : 'concluídas'} em 30 dias`,
  ],
  assignedTo: [
    (self: boolean, name: string, n: number) => `Assigned to ${self ? 'you' : name} · ${n} open`,
    (self: boolean, name: string, n: number) =>
      `${self ? 'Qui vous sont attribuées' : `Attribuées à ${name}`} · ${n} ${one(n) ? 'ouverte' : 'ouvertes'}`,
    (self: boolean, name: string, n: number) =>
      `${self ? 'Atribuídas a você' : `Atribuídas a ${name}`} · ${n} ${one(n) ? 'aberta' : 'abertas'}`,
  ],
})
