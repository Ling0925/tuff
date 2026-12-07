import { say, todoPt } from '../data/words.js'

/** An announcement, opened — `ui/PostDetail.tsx`. */
export const POST_DETAIL = say({
  back: ['Back to Announcements', 'Retour aux annonces', todoPt('Back to Announcements')],
  /* Following it. As a task's pill says it. */
  subscribe: ['Subscribe', 'Suivre', todoPt('Subscribe')],
  subscribed: ['Subscribed', 'Suivie', todoPt('Subscribed')],
  gone: [
    'This announcement isn’t available. It may have been deleted, or it’s in a project you’re not on.',
    'Cette annonce n’est pas disponible. Elle a peut-être été supprimée, ou elle se trouve dans un projet dont vous ne faites pas partie.',
    todoPt('This announcement isn’t available. It may have been deleted, or it’s in a project you’re not on.'),
  ],
  unsaved: [
    'Couldn’t save. Try again — your changes are still here.',
    'Impossible d’enregistrer. Réessayez — vos modifications sont toujours là.',
    todoPt('Couldn’t save. Try again — your changes are still here.'),
  ],
  more: ['More', 'Plus d’options', todoPt('More')],
  linkCopied: ['Link copied', 'Lien copié', todoPt('Link copied')],
  couldNotCopy: ['Couldn’t copy link', 'Impossible de copier le lien', todoPt('Couldn’t copy link')],
  copyLink: ['Copy link', 'Copier le lien', todoPt('Copy link')],
  deletePost: ['Delete announcement', 'Supprimer l’annonce', todoPt('Delete announcement')],
  /* On an agent's announcement, to whoever may change it — its title and
     words open until Done. */
  editPost: ['Edit announcement', 'Modifier l’annonce', todoPt('Edit announcement')],
  doneEditing: ['Done', 'Terminé', todoPt('Done')],
  deleteTheirs: [
    (who: string) => `Delete ${who}’s announcement for everyone? You can undo this right after.`,
    (who: string) => `Supprimer l’annonce de ${who} pour tout le monde ? Vous pourrez annuler juste après.`,
    todoPt((who: string) => `Delete ${who}’s announcement for everyone? You can undo this right after.`),
  ],
  /* The toast after it. */
  deleted: [
    (title: string) => `Deleted ${title}`,
    (title: string) => `Annonce supprimée : ${title}`,
    todoPt((title: string) => `Deleted ${title}`),
  ],
  keep: ['Cancel', 'Annuler', todoPt('Cancel')],
  deleteIt: ['Delete', 'Supprimer', todoPt('Delete')],
  /* After the date: how often a check-in is asked, as its author wrote it —
     "Every Monday". */
  asked: [
    (schedule: string) => ` · asked ${schedule}`,
    (schedule: string) => ` · posée ${schedule}`,
    todoPt((schedule: string) => ` · asked ${schedule}`),
  ],
  whatAbout: ['What is it about?', 'De quoi s’agit-il ?', todoPt('What is it about?')],
  nothingWritten: ['Nothing written yet.', 'Rien d’écrit pour l’instant.', todoPt('Nothing written yet.')],
  /* An announcement kept as its author's draft.
     As a document's draft says it (`words/fileDetail.ts`). */
  draft: ['Draft', 'Brouillon', todoPt('Draft')],
  publish: ['Publish', 'Publier', todoPt('Publish')],
  draftOnlyYou: ['Only you can see this draft', 'Vous seul pouvez voir ce brouillon', todoPt('Only you can see this draft')],
  couldNotPublish: ['Couldn’t publish. Try again.', 'Impossible de publier. Réessayez.', todoPt('Couldn’t publish. Try again.')],
})
