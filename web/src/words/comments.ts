import { say } from '../data/words.js'

/** What was said under a task, a document or an announcement — `ui/Comments.tsx`. */
export const COMMENTS = say({
  addAComment: ['Add a comment…', 'Ajouter un commentaire…'],
  you: ['You', 'Vous'],
  leaveAReply: ['Leave a reply…', 'Écrire une réponse…'],
  /* A comment is masculine. */
  edited: ['edited', 'modifié'],
  more: ['More', 'Plus'],
  remove: ['Remove', 'Retirer'],
  /* The toast after deleting one. */
  deleted: ['Comment deleted', 'Commentaire supprimé'],
  /* A thread on words in a document.
     Google Docs' words in French. */
  resolve: ['Resolve', 'Résoudre'],
  reopen: ['Reopen', 'Rouvrir'],
  resolvedBy: [(name: string) => `Resolved by ${name}`, (name: string) => `Résolu par ${name}`],
  resolved: ['Resolved', 'Résolu'],
  onDeletedText: ['On deleted text', 'Sur un texte supprimé'],
  showWords: ['Show in the document', 'Afficher dans le document'],
  close: ['Close', 'Fermer'],
  wordsGone: ['Those words are no longer in the document.', 'Ce texte ne figure plus dans le document.'],
  couldNotComment: ['Couldn’t add the comment. Try again.', 'Impossible d’ajouter le commentaire. Réessayez.'],
  /* An agent's question with choices. */
  recommended: ['Recommended', 'Recommandé'],
  answered: [(choice: string) => `Answered: ${choice}`, (choice: string) => `Réponse : ${choice}`],
  couldNotAnswer: ['Couldn’t send your answer. Try again.', 'Impossible d’envoyer votre réponse. Réessayez.'],
  /* A question folded without an answer. */
  replaced: ['Replaced by a newer request', 'Remplacée par une demande plus récente'],
  closedBy: [(name: string) => `Closed by ${name}`, (name: string) => `Fermée par ${name}`],
  /* A merge approval answered by Approve & merge on its task. */
  mergedBy: [(name: string) => `Merged by ${name}`, (name: string) => `Fusionnée par ${name}`],
  /* An agent's approval. GitHub's and
     Microsoft's words in French: Approuver, Refuser. */
  asksTo: ['Asks to', 'Demande à'],
  /* What an approval of a kind the runner holds lets the agent do — these
     words, never the agent's own. Any other kind shows its key. */
  kindGitPush: ['Lets it push to the remote, once', 'Lui permet de pousser vers le dépôt distant, une fois'],
  kindBranchDelete: ['Lets it delete a branch on the remote, once', 'Lui permet de supprimer une branche distante, une fois'],
  kindGithubMerge: ['Lets it merge a pull request, once', 'Lui permet de fusionner une pull request, une fois'],
  kindOther: ['Kind', 'Type'],
  approve: ['Approve', 'Approuver'],
  approveAlways: ['Approve always', 'Toujours approuver'],
  deny: ['Deny', 'Refuser'],
  approved: ['Approved', 'Approuvé'],
  approvedAlways: ['Approved always', 'Toujours approuvé'],
  denied: ['Denied', 'Refusé'],
  allowedWithoutAsking: [
    (name: string) => `Approved — allowed without asking by ${name}`,
    (name: string) => `Approuvé — autorisé sans demander par ${name}`,
  ],
  allowedWithoutAskingNobody: ['Approved — allowed without asking', 'Approuvé — autorisé sans demander'],
})
