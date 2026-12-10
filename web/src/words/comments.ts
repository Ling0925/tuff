import { say } from '../data/words.js'

/** What was said under a task, a document or an announcement — `ui/Comments.tsx`. */
export const COMMENTS = say({
  addAComment: ['Add a comment…', 'Ajouter un commentaire…', 'Adicionar um comentário…', '添加评论…'],
  you: ['You', 'Vous', 'Você', '你'],
  leaveAReply: ['Leave a reply…', 'Écrire une réponse…', 'Escreva uma resposta…', '留下回复…'],
  /* A comment is masculine. */
  edited: ['edited', 'modifié', 'editado', '已编辑'],
  /* On a comment sent as a note, which woke no agent. */
  note: ['Note · doesn’t wake agents', 'Note · ne réveille pas les agents', 'Nota · não acorda os agentes'],
  more: ['More', 'Plus', 'Mais', '更多'],
  remove: ['Remove', 'Retirer', 'Remover', '移除'],
  /* The toast after deleting one. */
  deleted: ['Comment deleted', 'Commentaire supprimé', 'Comentário excluído', '评论已删除'],
  /* A thread on words in a document.
     Google Docs' words in French. */
  resolve: ['Resolve', 'Résoudre', 'Resolver', '解决'],
  reopen: ['Reopen', 'Rouvrir', 'Reabrir', '重新打开'],
  resolvedBy: [
    (name: string) => `Resolved by ${name}`,
    (name: string) => `Résolu par ${name}`,
    (name: string) => `Resolvido por ${name}`,
    (name: string) => `由 ${name} 解决`,
  ],
  resolved: ['Resolved', 'Résolu', 'Resolvido', '已解决'],
  onDeletedText: ['On deleted text', 'Sur un texte supprimé', 'Em um texto excluído', '关于已删除的文本'],
  showWords: ['Show in the document', 'Afficher dans le document', 'Mostrar no documento', '在文档中显示'],
  close: ['Close', 'Fermer', 'Fechar', '关闭'],
  wordsGone: [
    'Those words are no longer in the document.',
    'Ce texte ne figure plus dans le document.',
    'Esse texto não está mais no documento.',
    '这些文字已不在文档中。',
  ],
  couldNotComment: [
    'Couldn’t add the comment. Try again.',
    'Impossible d’ajouter le commentaire. Réessayez.',
    'Não foi possível adicionar o comentário. Tente novamente.',
    '无法添加评论，请重试。',
  ],
  /* An agent's question with choices. */
  recommended: ['Recommended', 'Recommandé', 'Recomendado', '推荐'],
  answered: [
    (choice: string) => `Answered: ${choice}`,
    (choice: string) => `Réponse : ${choice}`,
    (choice: string) => `Resposta: ${choice}`,
    (choice: string) => `已回答：${choice}`,
  ],
  /* None of the choices fits: the person writes the answer — "When none
     of them fits". Google Forms' Other and Your answer. */
  other: ['Other…', 'Autre…', 'Outro…'],
  yourAnswer: ['Your answer', 'Votre réponse', 'Sua resposta'],
  sendAnswer: ['Send answer', 'Envoyer la réponse', 'Enviar resposta'],
  couldNotAnswer: [
    'Couldn’t send your answer. Try again.',
    'Impossible d’envoyer votre réponse. Réessayez.',
    'Não foi possível enviar sua resposta. Tente novamente.',
    '无法发送回答，请重试。',
  ],
  /* A question folded without an answer. */
  replaced: ['Replaced by a newer request', 'Remplacée par une demande plus récente', 'Substituída por uma solicitação mais recente'],
  closedBy: [(name: string) => `Closed by ${name}`, (name: string) => `Fermée par ${name}`, (name: string) => `Fechada por ${name}`],
  /* A merge approval answered by Approve & merge on its task. */
  mergedBy: [(name: string) => `Merged by ${name}`, (name: string) => `Fusionnée par ${name}`, (name: string) => `Mesclada por ${name}`],
  /* An agent's approval. GitHub's and
     Microsoft's words in French: Approuver, Refuser. */
  asksTo: ['Asks to', 'Demande à', 'Pede para'],
  /* What an approval of a kind the runner holds lets the agent do — these
     words, never the agent's own. Any other kind shows its key. */
  kindGitPush: [
    'Lets it push to the remote, once',
    'Lui permet de pousser vers le dépôt distant, une fois',
    'Permite que ele faça push para o remoto, uma vez',
  ],
  kindBranchDelete: [
    'Lets it delete a branch on the remote, once',
    'Lui permet de supprimer une branche distante, une fois',
    'Permite que ele exclua um branch no remoto, uma vez',
  ],
  kindGithubMerge: [
    'Lets it merge a pull request, once',
    'Lui permet de fusionner une pull request, une fois',
    'Permite que ele faça merge de um pull request, uma vez',
  ],
  kindOther: ['Kind', 'Type', 'Tipo'],
  approve: ['Approve', 'Approuver', 'Aprovar'],
  approveAlways: ['Approve always', 'Toujours approuver', 'Aprovar sempre'],
  deny: ['Deny', 'Refuser', 'Negar'],
  approved: ['Approved', 'Approuvé', 'Aprovado'],
  approvedAlways: ['Approved always', 'Toujours approuvé', 'Aprovado sempre'],
  denied: ['Denied', 'Refusé', 'Negado'],
  allowedWithoutAsking: [
    (name: string) => `Approved — allowed without asking by ${name}`,
    (name: string) => `Approuvé — autorisé sans demander par ${name}`,
    (name: string) => `Aprovado — permitido sem perguntar por ${name}`,
  ],
  allowedWithoutAskingNobody: [
    'Approved — allowed without asking',
    'Approuvé — autorisé sans demander',
    'Aprovado — permitido sem perguntar',
  ],
})
