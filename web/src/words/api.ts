import { say } from '../data/words.js'

/** What the web's own way to the server says when it fails — `data/api.ts`. */
export const API = say({
  notOnBoard: ['A board can’t do that.', 'Un tableau ne peut pas faire cela.', 'Um quadro não pode fazer isso.', '看板不支持此操作。'],
  notAnswering: [
    'Tuff isn’t answering right now. Try again in a moment.',
    'Tuff ne répond pas pour le moment. Réessayez dans un instant.',
    'O Tuff não está respondendo agora. Tente novamente em instantes.',
    'Tuff 目前没有响应。请稍后再试。',
  ],
  couldNotSignIn: ['Could not sign in', 'Connexion impossible', 'Não foi possível entrar', '无法登录'],
  couldNotJoin: [
    'Couldn’t join. Try again.',
    'Impossible de rejoindre l’espace de travail. Réessayez.',
    'Não foi possível entrar no espaço de trabalho. Tente novamente.',
    '无法加入，请重试。',
  ],
})
