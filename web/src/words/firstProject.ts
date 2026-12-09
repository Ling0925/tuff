import { say } from '../data/words.js'

/** Where an empty workspace starts — `ui/FirstProject.tsx`. */
export const FIRST_PROJECT = say({
  couldNotCreate: [
    'Couldn’t create the project. Try again.',
    'Impossible de créer le projet. Réessayez.',
    'Não foi possível criar o projeto. Tente novamente.',
    '无法创建项目，请重试。',
  ],
  welcome: ['Welcome to Tuff', 'Bienvenue dans Tuff', 'Boas-vindas ao Tuff', '欢迎使用 Tuff'],
  startYourFirst: ['Start your first project', 'Créez votre premier projet', 'Crie seu primeiro projeto', '创建你的第一个项目'],
  inOnePlace: [
    'Tasks, chat, docs and announcements in one place.',
    'Tâches, discussion, documents et annonces au même endroit.',
    'Tarefas, chat, documentos e comunicados em um só lugar.',
    '任务、聊天、文档和公告集中在一处。',
  ],
  projectName: ['Project name', 'Nom du projet', 'Nome do projeto', '项目名称'],
  project: ['Project', 'Projet', 'Projeto', '项目'],
  creating: ['Creating…', 'Création…', 'Criando…', '创建中…'],
  createProject: ['Create project', 'Créer le projet', 'Criar projeto', '创建项目'],
  opening: ['Opening…', 'Ouverture…', 'Abrindo…', '正在打开…'],
  orExploreASample: [
    'Or explore a sample project',
    'Ou découvrir un projet d’exemple',
    'Ou explore um projeto de exemplo',
    '或浏览示例项目',
  ],
})
