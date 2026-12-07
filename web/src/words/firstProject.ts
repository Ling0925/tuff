import { say, todoPt } from '../data/words.js'

/** Where an empty workspace starts — `ui/FirstProject.tsx`. */
export const FIRST_PROJECT = say({
  couldNotCreate: [
    'Couldn’t create the project. Try again.',
    'Impossible de créer le projet. Réessayez.',
    todoPt('Couldn’t create the project. Try again.'),
  ],
  welcome: ['Welcome to Tuff', 'Bienvenue dans Tuff', todoPt('Welcome to Tuff')],
  startYourFirst: ['Start your first project', 'Créez votre premier projet', todoPt('Start your first project')],
  inOnePlace: [
    'Tasks, chat, docs and announcements in one place.',
    'Tâches, discussion, documents et annonces au même endroit.',
    todoPt('Tasks, chat, docs and announcements in one place.'),
  ],
  projectName: ['Project name', 'Nom du projet', todoPt('Project name')],
  project: ['Project', 'Projet', todoPt('Project')],
  creating: ['Creating…', 'Création…', todoPt('Creating…')],
  createProject: ['Create project', 'Créer le projet', todoPt('Create project')],
  opening: ['Opening…', 'Ouverture…', todoPt('Opening…')],
  orExploreASample: ['Or explore a sample project', 'Ou découvrir un projet d’exemple', todoPt('Or explore a sample project')],
})
