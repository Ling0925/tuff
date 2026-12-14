/**
 * The fork's own words: what moving a task between projects says, beside
 * the English product's words — `web/src/words/` holds those, a language a
 * folder.
 *
 * They stay out of `web/src/words/` on purpose: every written language
 * there must hold every English word (`web/test/languages.test.ts`), and
 * these are this fork's own screens, not the product's. Chinese, French
 * and Portuguese read their own; every other language reads the English.
 */
import { now } from './words.js'

const EN = {
  moveToProject: 'Move to project…',

  moveTitle: 'Move to project…',
  moveManyTitle: (n: number) => `Move ${n} tasks to a project`,
  moveThere: (p: string) => `The task itself moves to ${p}.`,
  moveComments: (n: number) => `${n === 1 ? '1 comment moves' : `${n} comments move`} with it.`,
  moveParts: (n: number) =>
    n === 1 ? '1 subtask moves with it, whether done or not.' : `${n} subtasks move with it, whether done or not.`,
  moveNotCarried: 'Its sprint and repeating chain stay behind.',
  move: 'Move',
  moving: 'Moving…',
  couldntMove: 'Couldn’t move the task. Try again.',
  moveNowhere: 'There is no other project you can move tasks into.',
  movePick: 'Choose the project it is moving to.',
  moveReading: 'Reading what will move…',
  moveSameStatus: 'Same status',
  moveStatusCreated: (l: string) => `Goes to ${l}, which will be copied there too.`,
  moveLabelsCreated: (names: string) => `Labels copied there: ${names}.`,

  'task.move': 'moved',
  'task.moved': 'moved',
}

const FR: typeof EN = {
  moveToProject: 'Déplacer vers un projet…',

  moveTitle: 'Déplacer vers un projet…',
  moveManyTitle: (n: number) => `Déplacer ${n} tâches vers un projet`,
  moveThere: (p: string) => `La tâche elle-même est déplacée vers ${p}.`,
  moveComments: (n: number) => (n === 1 ? '1 commentaire la suit.' : `${n} commentaires la suivent.`),
  moveParts: (n: number) => (n === 1 ? '1 sous-tâche la suit, terminée ou non.' : `${n} sous-tâches la suivent, terminées ou non.`),
  moveNotCarried: 'Son sprint et sa chaîne de répétition restent en arrière.',
  move: 'Déplacer',
  moving: 'Déplacement…',
  couldntMove: 'Impossible de déplacer la tâche. Réessayez.',
  moveNowhere: 'Aucun autre projet ne vous permet d’y déplacer des tâches.',
  movePick: 'Choisissez le projet de destination.',
  moveReading: 'Lecture de ce qui sera déplacé…',
  moveSameStatus: 'Même statut',
  moveStatusCreated: (l: string) => `Elle ira dans ${l}, qui sera copié dans le projet.`,
  moveLabelsCreated: (names: string) => `Étiquettes copiées dans le projet : ${names}.`,

  'task.move': 'a déplacé',
  'task.moved': 'a déplacé',
}

const PT: typeof EN = {
  moveToProject: 'Mover para o projeto…',

  moveTitle: 'Mover para o projeto…',
  moveManyTitle: (n: number) => `Mover ${n} tarefas para um projeto`,
  moveThere: (p: string) => `A tarefa em si vai para ${p}.`,
  moveComments: (n: number) => (n === 1 ? '1 comentário vai junto.' : `${n} comentários vão junto.`),
  moveParts: (n: number) => (n === 1 ? '1 subtarefa vai junto, concluída ou não.' : `${n} subtarefas vão junto, concluídas ou não.`),
  moveNotCarried: 'A sprint e a cadeia de repetição ficam para trás.',
  move: 'Mover',
  moving: 'Movendo…',
  couldntMove: 'Não foi possível mover a tarefa. Tente novamente.',
  moveNowhere: 'Não há outro projeto para onde você possa mover tarefas.',
  movePick: 'Escolha o projeto de destino.',
  moveReading: 'Lendo o que será movido…',
  moveSameStatus: 'Mesmo status',
  moveStatusCreated: (l: string) => `Vai para ${l}, que também será copiado para lá.`,
  moveLabelsCreated: (names: string) => `Etiquetas copiadas para lá: ${names}.`,

  'task.move': 'moveu',
  'task.moved': 'moveu',
}

const ZH: typeof EN = {
  moveToProject: '移动到项目…',

  moveTitle: '移动到项目…',
  moveManyTitle: (n: number) => `移动 ${n} 个任务到项目`,
  moveThere: (p: string) => `任务本身将移动到 ${p}。`,
  moveComments: (n: number) => `${n} 条评论将一起移动。`,
  moveParts: (n: number) => `${n} 个子任务将一起移动，完成状态保持不变。`,
  moveNotCarried: '它的迭代和重复链不会随迁。',
  move: '移动',
  moving: '移动中…',
  couldntMove: '无法移动任务，请重试。',
  moveNowhere: '没有其他你有权限移入任务的项目。',
  movePick: '选择要移动到的项目。',
  moveReading: '正在读取移动后的内容…',
  moveSameStatus: '相同状态',
  moveStatusCreated: (l: string) => `将放入 ${l}，该状态也会一并复制。`,
  moveLabelsCreated: (names: string) => `将复制到项目中的标签：${names}。`,

  'task.move': '移动了',
  'task.moved': '移动了',
}

export const FORK: typeof EN = {
  ...EN,
  ...(now === 'fr' ? FR : now === 'pt' ? PT : now === 'zh-CN' || now === 'zh-TW' ? ZH : {}),
}
