## 1. Modelagem de Dados e Infraestrutura

- [x] 1.1 Definir interfaces do modelo de dados (`Composition`, `Section`, `SectionVersion`) em `src/components/models.ts`
- [x] 1.2 Criar a interface de serviço `ICompositionService` em `src/services/interfaces/ICompositionService.ts`
- [x] 1.3 Implementar o serviço Firebase/Local `FirebaseCompositionService` em `src/services/firebase/CompositionService.ts`
- [x] 1.4 Expor o novo serviço em `src/services/index.ts`
- [x] 1.5 Atualizar as regras de segurança em `firestore.rules` para dar permissão de escrita e leitura de composições sob o ID do usuário

## 2. Gerenciamento de Estado (Pinia Store)

- [x] 2.1 Criar a store de composição `useCompositionStore` em `src/stores/composition-store.ts`
- [x] 2.2 Implementar ações na store para carregar a lista de composições e gerenciar a composição ativa
- [x] 2.3 Implementar ações para manipulação de seções (adicionar via drag-and-drop, reordenar, deletar) e de suas respectivas versões
- [x] 2.4 Configurar fluxo de autosave automático atrelado a modificações do usuário na composição ativa

## 3. Criação da Rota e Componentes UI

- [x] 3.1 Registrar a nova rota `/composicao` no arquivo de rotas `src/router/routes.ts`
- [x] 3.2 Adicionar o link da nova rota no menu lateral do `src/layouts/MainLayout.vue`
- [x] 3.3 Criar a página de composição principal `src/pages/CompositionPage.vue`
- [x] 3.4 Criar a barra lateral esquerda (`q-drawer`) `src/components/CompositionSidebar.vue` com blocos arrastáveis utilizando `vuedraggable`
- [x] 3.5 Criar o componente de bloco de seção `src/components/SectionBlock.vue` contendo o seletor de versões por setas, progressão de acordes, editor de letra/markdown e gravador de áudio
- [x] 3.6 Implementar o modal flutuante `src/components/FreewritingModal.vue` para escrita de brainstorm geral da música
- [x] 3.7 Adicionar o menu global de configuração de cores das seções atrelado ao `q-color`

## 4. Testes e Validação

- [x] 4.1 Escrever teste E2E com Cypress simulando fluxo de drag & drop, criação e navegação de versões e escrita livre em `cypress/e2e/composition.cy.ts`
- [x] 4.2 Rodar os testes Cypress locais e validar formatação com `npm run lint` e `npm run format`
