# The product's words, in English, French and Portuguese

One file a screen. Each key holds its English, its French and its
Brazilian Portuguese on one line:

```ts
export const TASKS = say({
  noAssignee: ['No assignee', 'Sans responsable', 'Sem responsável'],
  dueIn: [
    (n: number) => `Due in ${n} days`,
    (n: number) => `Échéance dans ${n} jours`,
    (n: number) => `Prazo em ${n} dias`,
  ],
})
```

The English is the product's own and is not changed here. The French is
read against it by us; the Portuguese by
a native speaker before it goes live. A
Portuguese word not written yet is `todoPt(<the English>)`, which reads
the English and fails `web/test/portuguese.test.ts`: replace the whole
call with the Portuguese.

## The glossary

Taken from what Slack, Asana, Notion, Todoist, Trello, monday.com, Google,
Microsoft and Apple say in their French and Brazilian Portuguese
interfaces, so that nothing here reads as a translation. One word for one
thing, everywhere. The Portuguese column was gathered from those products'
pt-BR help and screens and from memory of them; the rows marked "to be
read by the reviewer" are the ones least sure.

| English | French | Portuguese (Brazil) | Taken from (fr) | Taken from (pt) |
| --- | --- | --- | --- | --- |
| Sign in / Sign out | Se connecter / Se déconnecter | Entrar / Sair | Slack, Microsoft | Microsoft, Google |
| Sign up / Create an account | S’inscrire / Créer un compte | Criar conta · Cadastre-se | Asana, Trello | Asana, Trello |
| Password · Forgot your password? | Mot de passe · Mot de passe oublié ? | Senha · Esqueceu a senha? | Slack | Google |
| Two-factor authentication | Authentification à deux facteurs | Autenticação de dois fatores | Slack | Slack |
| Verification code · code | Code de validation · code | Código de verificação · código | Slack | Google, Slack |
| Recovery codes | Codes de secours | Códigos de backup | Slack, Google, Notion | Google, Slack |
| Passkey | Clé d’accès | Chave de acesso | Google, Apple | Google, Apple |
| Account · Settings | Compte · Paramètres | Conta · Configurações | Slack, Notion | Slack, Notion, Google |
| Workspace | Espace de travail | Espaço de trabalho | Slack, Notion | Slack, Notion |
| Owner · Admin · Member · Guest · Client | Propriétaire · Administrateur · Membre · Invité · Client | Proprietário · Administrador · Membro · Convidado · Cliente | Slack, Notion | Slack, Notion |
| People & Agents (the place) | Personnes et agents | Pessoas e agentes | Slack's People & user groups | — |
| People (a project's) | Personnes | Pessoas | — | — |
| Invite · Invitation | Inviter · Invitation | Convidar · Convite | Asana | Asana, Slack |
| Project · Projects | Projet · Projets | Projeto · Projetos | all | all |
| My Tasks | Mes tâches | Minhas tarefas | Asana | Asana |
| Task · Sub-task | Tâche · Sous-tâche | Tarefa · Subtarefa | Asana, Todoist | Asana, Todoist |
| Assignee · Assign · Unassigned | Responsable · Attribuer · Non attribuée | Responsável · Atribuir · Sem responsável | Asana, Todoist, Microsoft | Asana |
| Subscribe / Unsubscribe · Subscribed | Suivre / Ne plus suivre · Suivie | Seguir / Deixar de seguir · Seguindo | Slack, Asana | Asana, Slack |
| Mention · @everyone | Mention · @tous | Menção · @todos | Slack | Slack |
| List · Board · Column · Card | Liste · Tableau · Colonne · Carte | Lista · Quadro · Coluna · Cartão | Trello | Trello |
| Label | Étiquette | Etiqueta | Asana, Todoist | Trello, Todoist |
| Priority | Priorité | Prioridade | Todoist | Todoist |
| Due · Due date · Starts | Échéance · Date d’échéance · Début | Prazo · Data de entrega · Início | Microsoft, Asana | Trello, Asana |
| Done · Finish · Reopen | Terminée · Terminer · Rouvrir | Concluída · Concluir · Reabrir | Microsoft, Notion | Asana, Microsoft To Do |
| Overdue | En retard | Atrasada | — | — |
| Repeat · Doesn’t repeat · Every day · Every weekday · Every Friday | Répéter · Ne se répète pas · Tous les jours · Tous les jours ouvrés · Tous les vendredis | Repetir · Não se repete · Todos os dias · Todos os dias úteis · Toda sexta-feira | Google Calendar, Todoist | Google Agenda |
| Sprint | Sprint | Sprint | — | — |
| Archive / Unarchive · Restore | Archiver / Désarchiver · Restaurer | Arquivar / Desarquivar · Restaurar | Notion, Gmail | Gmail, Notion |
| Bin · Delete forever | Corbeille · Supprimer définitivement | Lixeira · Excluir permanentemente | Google Drive, Notion | Google Drive |
| Notifications · Mark all as read | Notifications · Tout marquer comme lu | Notificações · Marcar tudo como lido | Microsoft | Gmail, Microsoft |
| Activity | Activité | Atividade | Slack, Microsoft | Slack |
| Chat (the place, every room) | Discussions | Conversas | — | Slack (its word for channels and DMs together) |
| Chat (a project's tab) | Discussion | Chat | — | Microsoft Teams, Google Chat |
| Channel · Direct message | Canal (canaux) · Message direct | Canal (canais) · Mensagem direta | Slack | Slack |
| Thread · Reply · Replies | Fil de discussion · Répondre · Réponses | Tópico · Responder · Respostas | Slack, Microsoft | to be read by the reviewer |
| Pin / Unpin | Épingler / Désépingler | Fixar / Desafixar | Slack | Slack, WhatsApp |
| Message · Send | Message · Envoyer | Mensagem · Enviar | Slack | Slack |
| Reaction · Comment | Réaction · Commentaire | Reação · Comentário | Slack, Notion | Slack, Notion |
| Announcements · Announcement · Post (verb) | Annonces · Annonce · Publier | Comunicados · Comunicado · Publicar | Microsoft | to be read by the reviewer |
| Files (the tab) · Docs · Images · Uploads · Links (its types) | Fichiers · Documents · Images · Importations · Liens | Arquivos · Documentos · Imagens · Uploads · Links | Google Drive, Slack | Google Drive |
| Recent · My documents · Shared with me | Récents · Mes documents · Partagés avec moi | Recentes · Meus documentos · Compartilhados comigo | Google Drive | Google Drive |
| Type · All types · Filter (Files' filters) | Type · Tous les types · Filtrer | Tipo · Todos os tipos · Filtrar | Google Drive | Google Drive |
| Move to… · Moved to Brand | Déplacer vers… · Déplacé vers Brand | Mover para… · Movido para Brand | Google Drive | Google Drive |
| Recently Deleted (a project's Files) · 30 days left | Suppressions récentes · Il reste 30 jours | Apagados recentemente · Faltam 30 dias | Apple (Files, Photos, Notes) | Apple (Arquivos, Fotos, Notas) |
| Document · Folder · File · Link | Document · Dossier · Fichier · Lien | Documento · Pasta · Arquivo · Link | — | — |
| Upload | Importer (a button) · Ajouter un fichier | Fazer upload (a button) · Enviar arquivo | Slack | Google Drive |
| Download | Télécharger | Baixar | — | Google |
| Search | Rechercher | Pesquisar | Todoist, Notion | Notion, Google |
| Keyboard shortcuts | Raccourcis clavier | Atalhos de teclado | Todoist | Todoist, Google |
| Undo | Annuler (name the action where Cancel is beside it: *Annuler le déplacement*) | Desfazer (name the action where Cancel is beside it: *Desfazer a movimentação*) | Slack, Gmail | Gmail, Slack |
| Copy link | Copier le lien | Copiar link | Google, Todoist | Google, Todoist |
| Plan · Free plan · Upgrade | Forfait · Forfait gratuit · Passer à un forfait supérieur | Plano · Plano gratuito · Fazer upgrade | Slack, Notion, monday.com | Slack, Notion |
| Billing · Seat | Facturation · Place | Faturamento · Licença | Notion | Notion, Microsoft |
| Token | Jeton | Token | Asana | GitHub |
| Agent · MCP server | Agent · Serveur MCP | Agente · Servidor MCP | Notion, monday.com | — |
| Offline | Hors ligne | Offline | Notion, Apple | Notion |
| Theme · Light · Dark · System | Thème · Clair · Sombre · Système | Tema · Claro · Escuro · Sistema | Apple | Apple, Google |
| Time · Log time | Temps · Saisir du temps | Tempo · Registrar tempo | — | — |
| Time log | Journal de temps | Registro de tempo | — | — |
| Today · Tomorrow · Yesterday | Aujourd’hui · Demain · Hier | Hoje · Amanhã · Ontem | Todoist | Todoist |
| Just now · 5m ago · 2h ago | À l’instant · Il y a 5 min · Il y a 2 h | Agora mesmo · Há 5 min · Há 2 h | CLDR | CLDR |
| Load more · Show all | Afficher plus · Tout afficher | Carregar mais · Mostrar tudo | Slack, Notion | Slack, Notion |
| Cancel · Save · Close · Done · Continue · Back · Next | Annuler · Enregistrer · Fermer · Terminé · Continuer · Retour · Suivant | Cancelar · Salvar · Fechar · Concluído · Continuar · Voltar · Avançar | Slack, Google, Microsoft | Google, Microsoft |
| Delete · Remove · Edit · Duplicate | Supprimer · Retirer · Modifier · Dupliquer | Excluir · Remover · Editar · Duplicar | — | Google, Microsoft |
| Template · Save as template · Rename | Modèle · Enregistrer comme modèle · Renommer | Modelo · Salvar como modelo · Renomear | Notion, Asana | Notion, Asana |
| Leave (a project, a channel) | Quitter (*Quitter le projet*) | Sair (*Sair do projeto*) | Slack, Asana | Slack, Asana |
| Try again | Réessayez. | Tente novamente. | Google, Microsoft | Google, Microsoft |
| Version · Release notes · Security update | Version · Notes de version · Mise à jour de sécurité | Versão · Notas da versão · Atualização de segurança | Apple, Microsoft | Apple, Microsoft |
| Backup · Dismiss (a notice) | Sauvegarde · Ignorer | Backup · Dispensar | Apple, Microsoft | Google, Android |

## How the French is written

- **Vous**, always.
- **Buttons are infinitives** — *Enregistrer*, *Ajouter une tâche*,
  *Marquer comme lu*. **Instructions are imperatives** — *Choisissez une
  conversation.*, *Saisissez le code.*
- **Sentence case**, as in English.
- **Empty states**: *Aucune tâche pour l’instant*, *Aucun message*.
- **Errors** say what happened and what to do, and end with a full stop:
  *Impossible d’enregistrer. Vérifiez votre connexion et réessayez.*
- **Agreement**: a task is feminine — *terminée*, *attribuée*, *suivie*;
  a project, a document, a message masculine.
- **Typography**: a narrow no-break space (U+202F, ` `) before `?`, `!`
  and `;`; a no-break space (U+00A0, ` `) before `:` and inside « »;
  the apostrophe `’`; the ellipsis `…`. Numbers and dates from `LOCALE`.
- **Counts**: `one(n)` from `data/words.ts` — French counts 0 and 1 as one.
- Product names and things people type are never translated: Tuff, Slack,
  Claude, ChatGPT, MCP, a task's title.

## How the Portuguese is written

- **Você**, always — never *tu*, never *o senhor*.
- **Buttons are infinitives** — *Salvar*, *Cancelar*, *Adicionar tarefa*,
  *Marcar como lido*. **Instructions are imperatives** — *Escolha uma
  conversa.*, *Digite o código.*
- **Sentence case**, as in English: *Nova tarefa*, not *Nova Tarefa*.
- **Empty states**: *Nenhuma tarefa ainda*, *Nenhuma mensagem*.
- **Errors** say what happened and what to do, and end with a full stop:
  *Não foi possível salvar. Verifique sua conexão e tente novamente.*
- **Agreement**: a task is feminine — *concluída*, *atribuída*, *atrasada*;
  a project, a document, a message masculine (*mensagem* is feminine:
  *mensagem enviada*).
- **Typography**: no space before `?`, `!`, `:` or `;`; quotes are
  “aspas curvas” (and ‘simples’ inside them), never « »; the ellipsis `…`.
  Numbers and dates from `LOCALE` (`pt-BR`: *5 de out.*, *1.234,5*).
- **Counts**: `one(n)` — Portuguese counts 0 and 1 as one, as French does.
- **No calques**: *há 5 min*, not *5 min atrás*; *Nenhuma tarefa ainda*,
  not *Não há tarefas ainda*; *Excluir*, not *Deletar*.
- Product names and things people type are never translated.
