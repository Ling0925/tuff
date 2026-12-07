import { say } from '../data/words.js'

/** An announcement, opened — `ui/PostDetail.tsx`. */
export const POST_DETAIL = say({
  back: ['Back to Announcements', 'Retour aux annonces', 'Voltar para Comunicados'],
  /* Following it. As a task's pill says it. */
  subscribe: ['Subscribe', 'Suivre', 'Seguir'],
  subscribed: ['Subscribed', 'Suivie', 'Seguindo'],
  gone: [
    'This announcement isn’t available. It may have been deleted, or it’s in a project you’re not on.',
    'Cette annonce n’est pas disponible. Elle a peut-être été supprimée, ou elle se trouve dans un projet dont vous ne faites pas partie.',
    'Este comunicado não está disponível. Talvez tenha sido excluído ou esteja em um projeto do qual você não participa.',
  ],
  unsaved: [
    'Couldn’t save. Try again — your changes are still here.',
    'Impossible d’enregistrer. Réessayez — vos modifications sont toujours là.',
    'Não foi possível salvar. Tente novamente — suas alterações continuam aqui.',
  ],
  more: ['More', 'Plus d’options', 'Mais opções'],
  linkCopied: ['Link copied', 'Lien copié', 'Link copiado'],
  couldNotCopy: ['Couldn’t copy link', 'Impossible de copier le lien', 'Não foi possível copiar o link'],
  copyLink: ['Copy link', 'Copier le lien', 'Copiar link'],
  deletePost: ['Delete announcement', 'Supprimer l’annonce', 'Excluir comunicado'],
  /* On an agent's announcement, to whoever may change it — its title and
     words open until Done. */
  editPost: ['Edit announcement', 'Modifier l’annonce', 'Editar comunicado'],
  doneEditing: ['Done', 'Terminé', 'Concluído'],
  deleteTheirs: [
    (who: string) => `Delete ${who}’s announcement for everyone? You can undo this right after.`,
    (who: string) => `Supprimer l’annonce de ${who} pour tout le monde ? Vous pourrez annuler juste après.`,
    (who: string) => `Excluir o comunicado de ${who} para todos? Você pode desfazer logo em seguida.`,
  ],
  /* The toast after it. */
  deleted: [
    (title: string) => `Deleted ${title}`,
    (title: string) => `Annonce supprimée : ${title}`,
    (title: string) => `Comunicado excluído: ${title}`,
  ],
  keep: ['Cancel', 'Annuler', 'Cancelar'],
  deleteIt: ['Delete', 'Supprimer', 'Excluir'],
  /* After the date: how often a check-in is asked, as its author wrote it —
     "Every Monday". */
  asked: [
    (schedule: string) => ` · asked ${schedule}`,
    (schedule: string) => ` · posée ${schedule}`,
    (schedule: string) => ` · perguntado ${schedule}`,
  ],
  whatAbout: ['What is it about?', 'De quoi s’agit-il ?', 'Sobre o que é?'],
  nothingWritten: ['Nothing written yet.', 'Rien d’écrit pour l’instant.', 'Nada escrito ainda.'],
  /* An announcement kept as its author's draft.
     As a document's draft says it (`words/fileDetail.ts`). */
  draft: ['Draft', 'Brouillon', 'Rascunho'],
  publish: ['Publish', 'Publier', 'Publicar'],
  draftOnlyYou: ['Only you can see this draft', 'Vous seul pouvez voir ce brouillon', 'Só você pode ver este rascunho'],
  couldNotPublish: ['Couldn’t publish. Try again.', 'Impossible de publier. Réessayez.', 'Não foi possível publicar. Tente novamente.'],
})
