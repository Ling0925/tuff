import { one, say } from '../data/words.js'

/** A project's tools — `ui/Project.tsx`: the tab menu, Announcements and Files. */
export const PROJECT_SAID = say({
  tooLarge: [
    (mb: number) => `Too large. Files can be up to ${mb} MB.`,
    (mb: number) => `Trop volumineux. Les fichiers peuvent faire jusqu’à ${mb} Mo.`,
    (mb: number) => `Grande demais. Os arquivos podem ter até ${mb} MB.`,
  ],
  couldNotUpload: ['Couldn’t upload. Try again.', 'Impossible d’importer. Réessayez.', 'Não foi possível fazer o upload. Tente novamente.'],
  switchTab: ['Switch tab', 'Changer d’onglet', 'Mudar de aba'],
  postsHint: [
    'Use announcements for news and decisions.',
    'Utilisez les annonces pour partager les nouvelles et les décisions.',
    'Use os comunicados para notícias e decisões.',
  ],
  postsWait: [
    'When someone posts an announcement, it appears here.',
    'Quand quelqu’un publie une annonce, elle apparaît ici.',
    'Quando alguém publicar um comunicado, ele aparece aqui.',
  ],
  asked: [(when: string) => ` · asked ${when}`, (when: string) => ` · demandée ${when}`, (when: string) => ` · perguntado ${when}`],
  replies: [
    (n: number) => `${n} ${n === 1 ? 'reply' : 'replies'}`,
    (n: number) => `${n} ${one(n) ? 'réponse' : 'réponses'}`,
    (n: number) => `${n} ${one(n) ? 'resposta' : 'respostas'}`,
  ],
  findInDocs: ['Find in files', 'Rechercher un fichier', 'Pesquisar nos arquivos'],
  addToDocs: ['Add to files', 'Ajouter aux fichiers', 'Adicionar aos arquivos'],
  uploadFile: ['Upload file', 'Importer un fichier', 'Fazer upload de arquivo'],
  docsHint: [
    'Write a document, upload a file or add a link.',
    'Rédigez un document, importez un fichier ou ajoutez un lien.',
    'Escreva um documento, faça upload de um arquivo ou adicione um link.',
  ],
  docsWait: [
    'When someone adds a document, it appears here.',
    'Quand quelqu’un ajoute un document, il apparaît ici.',
    'Quando alguém adicionar um documento, ele aparece aqui.',
  ],
  noResults: [
    (q: string) => `No results for “${q}”.`,
    (q: string) => `Aucun résultat pour « ${q} ».`,
    (q: string) => `Nenhum resultado para “${q}”.`,
  ],
  noDocuments: ['No documents here yet.', 'Aucun document ici pour l’instant.', 'Nenhum documento aqui ainda.'],
  noImages: ['No images here yet.', 'Aucune image ici pour l’instant.', 'Nenhuma imagem aqui ainda.'],
  noLinks: [
    'No links here yet. Paste a link anywhere on this page to add it.',
    'Aucun lien ici pour l’instant. Collez un lien n’importe où sur cette page pour l’ajouter.',
    'Nenhum link aqui ainda. Cole um link em qualquer lugar desta página para adicioná-lo.',
  ],
  noFiles: ['No uploads here yet.', 'Aucune importation ici pour l’instant.', 'Nenhum upload aqui ainda.'],
  /* Whose, when it narrows a kind to nothing. */
  noneMine: ['Nothing you added here yet.', 'Rien de ce que vous avez ajouté ici pour l’instant.', 'Nada adicionado por você aqui ainda.'],
  noneShared: ['Nothing from others here yet.', 'Rien des autres ici pour l’instant.', 'Nada dos outros aqui ainda.'],
  /* Leaving a project. */
  leaveProject: ['Leave project', 'Quitter le projet', 'Sair do projeto'],
  /* The project's column folded into the sidebar and back.
     Said as where the tools go, which is
     what the press does. */
  toolsToSidebar: ['Show in sidebar', 'Afficher dans la barre latérale', 'Mostrar na barra lateral'],
  toolsToColumn: ['Show as a column', 'Afficher en colonne', 'Mostrar como coluna'],
  leaveName: [(name: string) => `Leave ${name}?`, (name: string) => `Quitter ${name}\u00a0?`, (name: string) => `Sair de ${name}?`],
  leaveSays: [
    'You’ll no longer see its tasks, chat, files or announcements. Anyone on the project or the workspace owner can add you back.',
    'Vous ne verrez plus ses tâches, discussions, fichiers ni annonces. Une personne du projet ou le propriétaire de l’espace de travail peut vous rajouter.',
    'Você não vai mais ver as tarefas, o chat, os arquivos nem os comunicados dele. Qualquer pessoa do projeto ou o proprietário do espaço de trabalho pode adicionar você de novo.',
  ],
  leaveSaysOwner: [
    'You’ll come off its list of people. As the workspace owner, you can still open it and add yourself back.',
    'Vous ne figurerez plus parmi les personnes du projet. En tant que propriétaire de l’espace de travail, vous pouvez toujours l’ouvrir et vous y rajouter.',
    'Você vai sair da lista de pessoas dele. Como proprietário do espaço de trabalho, você ainda pode abri-lo e se adicionar de novo.',
  ],
  leave: ['Leave', 'Quitter', 'Sair'],
  leaving: ['Leaving…', 'Départ…', 'Saindo…'],
  couldntLeave: [
    'Couldn’t leave the project. Try again.',
    'Impossible de quitter le projet. Réessayez.',
    'Não foi possível sair do projeto. Tente novamente.',
  ],
})
