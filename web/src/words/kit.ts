import { say } from '../data/words.js'

/** The shared pieces — `ui/kit.tsx`: the pickers, the calendar, the marks. */
export const KIT = say({
  /* A list's mark, said as the stage it is — a task's, so feminine. */
  backlog: ['Backlog', 'Backlog', 'Backlog', '待办'],
  notStarted: ['Not started', 'Non commencée', 'Não iniciada', '未开始'],
  started: ['Started', 'Commencée', 'Iniciada', '已开始'],
  inProgress: ['In progress', 'En cours', 'Em andamento', '进行中'],
  almostDone: ['Almost done', 'Presque terminée', 'Quase concluída', '接近完成'],
  finished: ['Finished', 'Terminée', 'Concluída', '已完成'],
  stopped: ['Stopped', 'Arrêtée', 'Interrompida', '已停止'],

  /* What a project's mark is about. */
  website: ['Website', 'Site web', 'Site', '网站'],
  launch: ['Launch', 'Lancement', 'Lançamento', '上线'],
  client: ['Client', 'Client', 'Cliente', '客户'],
  code: ['Code', 'Code', 'Código', '代码'],
  design: ['Design', 'Design', 'Design', '设计'],
  photo: ['Photo', 'Photo', 'Foto', '照片'],
  writing: ['Writing', 'Rédaction', 'Redação', '写作'],
  growth: ['Growth', 'Croissance', 'Crescimento', '增长'],
  goal: ['Goal', 'Objectif', 'Meta', '目标'],
  sprint: ['Sprint', 'Sprint', 'Sprint', '迭代'],
  favourite: ['Favourite', 'Favori', 'Favorito', '收藏'],
  care: ['Care', 'Soin', 'Cuidado', '关怀'],
  home: ['Home', 'Maison', 'Casa', '家'],
  shop: ['Shop', 'Boutique', 'Loja', '商店'],
  nature: ['Nature', 'Nature', 'Natureza', '自然'],
  music: ['Music', 'Musique', 'Música', '音乐'],

  /* The ten colours, by the name a label stores. */
  red: ['red', 'rouge', 'vermelho', '红'],
  orange: ['orange', 'orange', 'laranja', '橙'],
  yellow: ['yellow', 'jaune', 'amarelo', '黄'],
  green: ['green', 'vert', 'verde', '绿'],
  teal: ['teal', 'turquoise', 'turquesa', '青'],
  blue: ['blue', 'bleu', 'azul', '蓝'],
  indigo: ['indigo', 'indigo', 'índigo', '靛'],
  purple: ['purple', 'violet', 'roxo', '紫'],
  pink: ['pink', 'rose', 'rosa', '粉'],
  grey: ['grey', 'gris', 'cinza', '灰'],

  active: ['Active', 'Actif', 'Ativo', '活跃'],
  doNotDisturb: ['Do not disturb', 'Ne pas déranger', 'Não perturbe', '请勿打扰'],
  away: ['Away', 'Absent', 'Ausente', '离开'],

  clear: ['Clear', 'Effacer', 'Limpar', '清除'],
  sortBy: ['Sort by', 'Trier par', 'Ordenar por', '排序方式'],
  makeNamed: [
    (name: string) => `Create “${name}”`,
    (name: string) => `Créer « ${name} »`,
    (name: string) => `Criar “${name}”`,
    (name: string) => `创建「${name}」`,
  ],
  labelsOn: [
    (what: string) => `Labels on ${what}`,
    (what: string) => `Étiquettes de ${what}`,
    (what: string) => `Etiquetas de ${what}`,
    (what: string) => `${what}的标签`,
  ],
  assigneeOf: [
    (what: string) => `Assignee of ${what}`,
    (what: string) => `Responsable de ${what}`,
    (what: string) => `Responsável por ${what}`,
    (what: string) => `${what}的负责人`,
  ],
  agentWorking: [
    (who: string) => `${who} is working on it`,
    (who: string) => `${who} y travaille`,
    (who: string) => `${who} está trabalhando nisso`,
    (who: string) => `${who} 正在处理`,
  ],
  /* What an agent says it is doing now. */
  workingFor: [
    (time: string) => `Working · ${time}`,
    (time: string) => `Au travail · ${time}`,
    (time: string) => `Trabalhando · ${time}`,
    (time: string) => `工作中 · ${time}`,
  ],
  minutes: [(n: number) => `${n} min`, (n: number) => `${n} min`, (n: number) => `${n} min`, (n: number) => `${n} 分钟`],
  hours: [
    (h: number, m: number) => (m ? `${h} h ${m} min` : `${h} h`),
    (h: number, m: number) => (m ? `${h} h ${m} min` : `${h} h`),
    (h: number, m: number) => (m ? `${h} h ${m} min` : `${h} h`),
    (h: number, m: number) => (m ? `${h} 小时 ${m} 分钟` : `${h} 小时`),
  ],
  noOne: ['No one', 'Personne', 'Ninguém', '无人'],
  agent: ['Agent', 'Agent', 'Agente', '代理'],
  agentAwaySince: [
    (when: string) => `Agent · away since ${when}`,
    (when: string) => `Agent · absent depuis ${when}`,
    (when: string) => `Agente · ausente desde ${when}`,
    (when: string) => `代理 · ${when} 起离开`,
  ],
  agentNotYet: ['Agent · not connected yet', 'Agent · pas encore connecté', 'Agente · ainda não conectado', '代理 · 尚未连接'],
  /* An agent that takes work from its connector alone, or from chosen
     people besides — *Yuri and 2 others*, as the server's refusal says it —
     to anybody else. */
  takesOnlyFrom: [
    (name: string, others = 0) =>
      others > 0 ? `Takes work only from ${name} and ${others} ${others === 1 ? 'other' : 'others'}` : `Takes work only from ${name}`,
    (name: string, others = 0) =>
      others > 0
        ? `N’accepte du travail que de ${name} et ${others === 1 ? 'd’une autre personne' : `de ${others} autres personnes`}`
        : `N’accepte du travail que de ${name}`,
    (name: string, others = 0) =>
      others > 0
        ? `Só aceita trabalho de ${name} e de mais ${others} ${others === 1 ? 'pessoa' : 'pessoas'}`
        : `Só aceita trabalho de ${name}`,
  ],
  notTold: ['Won’t be told', 'Ne sera pas prévenu', 'Não será avisado'],
  /* Under an agent in the assignee menu while another agent has the task:
     both work at once, each on its own. */
  alsoOnIt: [
    (names: string[]) => (names.length === 1 ? `${names[0]} is on it too` : `${names.length} other agents are on it`),
    (names: string[]) => (names.length === 1 ? `${names[0]} y est aussi` : `${names.length} autres agents y travaillent`),
    (names: string[]) => (names.length === 1 ? `${names[0]} também está nela` : `Outros ${names.length} agentes estão nela`),
    (names: string[]) => (names.length === 1 ? `${names[0]} 也在处理` : `还有 ${names.length} 个代理在处理`),
  ],
  alsoOnItWhy: [
    'They work at the same time, each on its own, and don’t see each other’s work.',
    'Ils travaillent en même temps, chacun de son côté, sans voir le travail de l’autre.',
    'Eles trabalham ao mesmo tempo, cada um por conta própria, e não veem o trabalho um do outro.',
    '它们同时各自工作，看不到彼此的工作。',
  ],
  projectIs: [
    (name: string) => `Project: ${name}`,
    (name: string) => `Projet : ${name}`,
    (name: string) => `Projeto: ${name}`,
    (name: string) => `项目：${name}`,
  ],
  chooseAProject: ['Choose a project', 'Choisir un projet', 'Escolher um projeto', '选择项目'],
  findAProject: ['Find a project', 'Trouver un projet', 'Encontrar um projeto', '查找项目'],
  noMatchingProjects: ['No matching projects.', 'Aucun projet correspondant.', 'Nenhum projeto correspondente.', '没有匹配的项目。'],

  urgent: ['Urgent', 'Urgente', 'Urgente', '紧急'],
  high: ['High', 'Haute', 'Alta', '高'],
  medium: ['Medium', 'Moyenne', 'Média', '中'],
  low: ['Low', 'Basse', 'Baixa', '低'],
  noPriority: ['No priority', 'Sans priorité', 'Sem prioridade', '无优先级'],
  priorityOf: [
    (what: string) => `Priority of ${what}`,
    (what: string) => `Priorité de ${what}`,
    (what: string) => `Prioridade de ${what}`,
    (what: string) => `${what}的优先级`,
  ],

  previousMonth: ['Previous month', 'Mois précédent', 'Mês anterior', '上个月'],
  nextMonth: ['Next month', 'Mois suivant', 'Próximo mês', '下个月'],
  today: ['Today', 'Aujourd’hui', 'Hoje', '今天'],
  dueDateOf: [
    (what: string) => `Due date of ${what}`,
    (what: string) => `Date d’échéance de ${what}`,
    (what: string) => `Prazo de ${what}`,
    (what: string) => `${what}的截止日期`,
  ],

  sprintOf: [
    (what: string) => `Sprint of ${what}`,
    (what: string) => `Sprint de ${what}`,
    (what: string) => `Sprint de ${what}`,
    (what: string) => `${what}的迭代`,
  ],
  noMatchingSprints: ['No matching sprints.', 'Aucun sprint correspondant.', 'Nenhum sprint correspondente.', '没有匹配的迭代。'],
  /* A sprint's dates from `2026-10-29`: month first in English, the day
     first in French. */
  sprintDates: [
    (from: string, to: string) => `${from.slice(5).replace('-', '.')}–${to.slice(5).replace('-', '.')}`,
    (from: string, to: string) => `${from.slice(8)}.${from.slice(5, 7)}–${to.slice(8)}.${to.slice(5, 7)}`,
    (from: string, to: string) => `${from.slice(8)}/${from.slice(5, 7)}–${to.slice(8)}/${to.slice(5, 7)}`,
    (from: string, to: string) => `${from.slice(5).replace('-', '.')}–${to.slice(5).replace('-', '.')}`,
  ],

  uploading: [
    (name: string) => `Uploading ${name}`,
    (name: string) => `Importation de ${name}`,
    (name: string) => `Enviando ${name}`,
    (name: string) => `正在上传 ${name}`,
  ],
  removeNamed: [
    (name: string) => `Remove ${name}`,
    (name: string) => `Retirer ${name}`,
    (name: string) => `Remover ${name}`,
    (name: string) => `移除 ${name}`,
  ],

  couldNotSendCode: [
    'Couldn’t send the code. Try again.',
    'Impossible d’envoyer le code. Réessayez.',
    'Não foi possível enviar o código. Tente novamente.',
    '无法发送验证码，请重试。',
  ],
  sixDigitCode: ['6-digit code', 'Code à 6 chiffres', 'Código de 6 dígitos', '6 位验证码'],
  sendAgain: ['Send again', 'Renvoyer', 'Reenviar', '重新发送'],
  emailMeACode: ['Email me a code', 'M’envoyer un code par e-mail', 'Enviar um código por e-mail', '通过邮件发送验证码'],
  sentTo: [
    (to: string) => `Sent to ${to}. It works for ten minutes.`,
    (to: string) => `Envoyé à ${to}. Il est valable dix minutes.`,
    (to: string) => `Enviado para ${to}. Ele vale por dez minutos.`,
    (to: string) => `已发送至 ${to}，10 分钟内有效。`,
  ],
  wellEmailYou: [
    'We’ll email you a code to confirm it’s you.',
    'Nous vous enverrons un code par e-mail pour confirmer votre identité.',
    'Vamos enviar um código por e-mail para confirmar que é você.',
    '我们会通过邮件发送验证码，以确认是你本人。',
  ],

  /* Local. */
  statusIs: [
    (name: string) => `Status: ${name}`,
    (name: string) => `Statut : ${name}`,
    (name: string) => `Status: ${name}`,
    (name: string) => `状态：${name}`,
  ],
})
