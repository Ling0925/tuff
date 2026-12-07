import { say, todoPt } from '../data/words.js'

/** What was said under a task, a document or an announcement — `ui/Comments.tsx`. */
export const COMMENTS = say({
  addAComment: ['Add a comment…', 'Ajouter un commentaire…', todoPt('Add a comment…')],
  you: ['You', 'Vous', todoPt('You')],
  leaveAReply: ['Leave a reply…', 'Écrire une réponse…', todoPt('Leave a reply…')],
  /* A comment is masculine. */
  edited: ['edited', 'modifié', todoPt('edited')],
  more: ['More', 'Plus', todoPt('More')],
  remove: ['Remove', 'Retirer', todoPt('Remove')],
  /* The toast after deleting one. */
  deleted: ['Comment deleted', 'Commentaire supprimé', todoPt('Comment deleted')],
  /* A thread on words in a document.
     Google Docs' words in French. */
  resolve: ['Resolve', 'Résoudre', todoPt('Resolve')],
  reopen: ['Reopen', 'Rouvrir', todoPt('Reopen')],
  resolvedBy: [
    (name: string) => `Resolved by ${name}`,
    (name: string) => `Résolu par ${name}`,
    todoPt((name: string) => `Resolved by ${name}`),
  ],
  resolved: ['Resolved', 'Résolu', todoPt('Resolved')],
  onDeletedText: ['On deleted text', 'Sur un texte supprimé', todoPt('On deleted text')],
  showWords: ['Show in the document', 'Afficher dans le document', todoPt('Show in the document')],
  close: ['Close', 'Fermer', todoPt('Close')],
  wordsGone: [
    'Those words are no longer in the document.',
    'Ce texte ne figure plus dans le document.',
    todoPt('Those words are no longer in the document.'),
  ],
  couldNotComment: [
    'Couldn’t add the comment. Try again.',
    'Impossible d’ajouter le commentaire. Réessayez.',
    todoPt('Couldn’t add the comment. Try again.'),
  ],
  /* An agent's question with choices. */
  recommended: ['Recommended', 'Recommandé', todoPt('Recommended')],
  answered: [
    (choice: string) => `Answered: ${choice}`,
    (choice: string) => `Réponse : ${choice}`,
    todoPt((choice: string) => `Answered: ${choice}`),
  ],
  couldNotAnswer: [
    'Couldn’t send your answer. Try again.',
    'Impossible d’envoyer votre réponse. Réessayez.',
    todoPt('Couldn’t send your answer. Try again.'),
  ],
  /* A question folded without an answer. */
  replaced: ['Replaced by a newer request', 'Remplacée par une demande plus récente', todoPt('Replaced by a newer request')],
  closedBy: [(name: string) => `Closed by ${name}`, (name: string) => `Fermée par ${name}`, todoPt((name: string) => `Closed by ${name}`)],
  /* A merge approval answered by Approve & merge on its task. */
  mergedBy: [
    (name: string) => `Merged by ${name}`,
    (name: string) => `Fusionnée par ${name}`,
    todoPt((name: string) => `Merged by ${name}`),
  ],
  /* An agent's approval. GitHub's and
     Microsoft's words in French: Approuver, Refuser. */
  asksTo: ['Asks to', 'Demande à', todoPt('Asks to')],
  /* What an approval of a kind the runner holds lets the agent do — these
     words, never the agent's own. Any other kind shows its key. */
  kindGitPush: [
    'Lets it push to the remote, once',
    'Lui permet de pousser vers le dépôt distant, une fois',
    todoPt('Lets it push to the remote, once'),
  ],
  kindBranchDelete: [
    'Lets it delete a branch on the remote, once',
    'Lui permet de supprimer une branche distante, une fois',
    todoPt('Lets it delete a branch on the remote, once'),
  ],
  kindGithubMerge: [
    'Lets it merge a pull request, once',
    'Lui permet de fusionner une pull request, une fois',
    todoPt('Lets it merge a pull request, once'),
  ],
  kindOther: ['Kind', 'Type', todoPt('Kind')],
  approve: ['Approve', 'Approuver', todoPt('Approve')],
  approveAlways: ['Approve always', 'Toujours approuver', todoPt('Approve always')],
  deny: ['Deny', 'Refuser', todoPt('Deny')],
  approved: ['Approved', 'Approuvé', todoPt('Approved')],
  approvedAlways: ['Approved always', 'Toujours approuvé', todoPt('Approved always')],
  denied: ['Denied', 'Refusé', todoPt('Denied')],
  allowedWithoutAsking: [
    (name: string) => `Approved — allowed without asking by ${name}`,
    (name: string) => `Approuvé — autorisé sans demander par ${name}`,
    todoPt((name: string) => `Approved — allowed without asking by ${name}`),
  ],
  allowedWithoutAskingNobody: [
    'Approved — allowed without asking',
    'Approuvé — autorisé sans demander',
    todoPt('Approved — allowed without asking'),
  ],
})
