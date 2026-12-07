import { say } from '../data/words.js'

/** Where an empty workspace starts — `ui/FirstProject.tsx`. */
export const FIRST_PROJECT = say({
  couldNotCreate: [
    'Couldn’t create the project. Try again.',
    'Impossible de créer le projet. Réessayez.',
    'Não foi possível criar o projeto. Tente novamente.',
  ],
  welcome: ['Welcome to Tuff', 'Bienvenue dans Tuff', 'Boas-vindas ao Tuff'],
  startYourFirst: ['Start your first project', 'Créez votre premier projet', 'Crie seu primeiro projeto'],
  inOnePlace: [
    'Tasks, chat, docs and announcements in one place.',
    'Tâches, discussion, documents et annonces au même endroit.',
    'Tarefas, chat, documentos e comunicados em um só lugar.',
  ],
  projectName: ['Project name', 'Nom du projet', 'Nome do projeto'],
  project: ['Project', 'Projet', 'Projeto'],
  creating: ['Creating…', 'Création…', 'Criando…'],
  createProject: ['Create project', 'Créer le projet', 'Criar projeto'],
  opening: ['Opening…', 'Ouverture…', 'Abrindo…'],
  orExploreASample: ['Or explore a sample project', 'Ou découvrir un projet d’exemple', 'Ou explore um projeto de exemplo'],
})
