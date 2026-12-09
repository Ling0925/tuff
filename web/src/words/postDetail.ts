import { say } from '../data/words.js'

/** An announcement, opened — `ui/PostDetail.tsx`. */
export const POST_DETAIL = say({
  back: ['Back to Announcements', 'Retour aux annonces', 'Voltar para Comunicados', '返回公告'],
  /* Following it. As a task's pill says it. */
  subscribe: ['Subscribe', 'Suivre', 'Seguir', '订阅'],
  subscribed: ['Subscribed', 'Suivie', 'Seguindo', '已订阅'],
  gone: [
    'This announcement isn’t available. It may have been deleted, or it’s in a project you’re not on.',
    'Cette annonce n’est pas disponible. Elle a peut-être été supprimée, ou elle se trouve dans un projet dont vous ne faites pas partie.',
    'Este comunicado não está disponível. Talvez tenha sido excluído ou esteja em um projeto do qual você não participa.',
    '此公告不可用。它可能已被删除，或位于你未加入的项目中。',
  ],
  unsaved: [
    'Couldn’t save. Try again — your changes are still here.',
    'Impossible d’enregistrer. Réessayez — vos modifications sont toujours là.',
    'Não foi possível salvar. Tente novamente — suas alterações continuam aqui.',
    '保存失败。请重试——你的修改仍在。',
  ],
  more: ['More', 'Plus d’options', 'Mais opções', '更多'],
  linkCopied: ['Link copied', 'Lien copié', 'Link copiado', '已复制链接'],
  couldNotCopy: ['Couldn’t copy link', 'Impossible de copier le lien', 'Não foi possível copiar o link', '无法复制链接'],
  copyLink: ['Copy link', 'Copier le lien', 'Copiar link', '复制链接'],
  deletePost: ['Delete announcement', 'Supprimer l’annonce', 'Excluir comunicado', '删除公告'],
  /* On an agent's announcement, to whoever may change it — its title and
     words open until Done. */
  editPost: ['Edit announcement', 'Modifier l’annonce', 'Editar comunicado', '编辑公告'],
  doneEditing: ['Done', 'Terminé', 'Concluído', '完成'],
  deleteTheirs: [
    (who: string) => `Delete ${who}’s announcement for everyone? You can undo this right after.`,
    (who: string) => `Supprimer l’annonce de ${who} pour tout le monde ? Vous pourrez annuler juste après.`,
    (who: string) => `Excluir o comunicado de ${who} para todos? Você pode desfazer logo em seguida.`,
    (who: string) => `为所有人删除 ${who} 的公告？操作后可以立即撤销。`,
  ],
  /* The toast after it. */
  deleted: [
    (title: string) => `Deleted ${title}`,
    (title: string) => `Annonce supprimée : ${title}`,
    (title: string) => `Comunicado excluído: ${title}`,
    (title: string) => `已删除 ${title}`,
  ],
  keep: ['Cancel', 'Annuler', 'Cancelar', '取消'],
  deleteIt: ['Delete', 'Supprimer', 'Excluir', '删除'],
  /* After the date: how often a check-in is asked, as its author wrote it —
     "Every Monday". */
  asked: [
    (schedule: string) => ` · asked ${schedule}`,
    (schedule: string) => ` · posée ${schedule}`,
    (schedule: string) => ` · perguntado ${schedule}`,
    (schedule: string) => ` · 提问于 ${schedule}`,
  ],
  whatAbout: ['What is it about?', 'De quoi s’agit-il ?', 'Sobre o que é?', '这是关于什么的？'],
  nothingWritten: ['Nothing written yet.', 'Rien d’écrit pour l’instant.', 'Nada escrito ainda.', '还没有写任何内容。'],
  /* An announcement kept as its author's draft.
     As a document's draft says it (`words/fileDetail.ts`). */
  draft: ['Draft', 'Brouillon', 'Rascunho', '草稿'],
  publish: ['Publish', 'Publier', 'Publicar', '发布'],
  draftOnlyYou: [
    'Only you can see this draft',
    'Vous seul pouvez voir ce brouillon',
    'Só você pode ver este rascunho',
    '只有你能看到此草稿',
  ],
  couldNotPublish: [
    'Couldn’t publish. Try again.',
    'Impossible de publier. Réessayez.',
    'Não foi possível publicar. Tente novamente.',
    '发布失败，请重试。',
  ],
})
