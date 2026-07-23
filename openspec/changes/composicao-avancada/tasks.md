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
- [x] 3.5 Criar o componente de bloco de seção `src/components/SectionBlock.vue` contendo o seletor de versões por setas, progressão de acordes, editor de letra/melodia com Rich Text (`q-editor`) e gravador de áudio
- [x] 3.5b Remover (ou não instalar) a dependência `marked` do projeto, pois o `q-editor` nativo do Quasar substitui a necessidade de renderização de Markdown
- [x] 3.6 Implementar a aba flutuante `src/components/FreewritingModal.vue` para escrita de brainstorm geral da música usando `q-editor` (WYSIWYG Rich Text — HTML armazenado em `freewritingText`)
- [x] 3.7 Adicionar o menu global de configuração de cores das seções atrelado ao `q-color`
- [x] 3.8 Redesenhar listagem de composições como página sem scroll de layout principal, com busca por título, filtro por período/range de datas e scroll interno.

## 5. Evolução da Progressão de Acordes (Sequenciador e Sintetizador)

- [x] 5.1 Definir interface `ChordSequenceItem` em `src/components/models.ts` e estender a definição de `Section` para suportar `bpm` opcional
- [x] 5.2 Desenhar o componente visual `src/components/CircleOfFifths.vue` que renderiza o Círculo de Quintas interativo em SVG ou Grid e permite selecionar acordes
- [x] 5.3 Criar o serviço `src/services/chord-synthesizer.ts` que mapeia nomes de acordes em suas frequências de notas fundamentais/terça/quinta e gerencia a reprodução encadeada baseada em BPM
- [x] 5.4 Refatorar `SectionBlock.vue` substituindo o input de cifras pelo criador de progressões com visualização de cards de acordes ordenáveis, ajuste de BPM, tempos/batidas individuais, botão Play/Stop e botão para abrir o Círculo de Quintas
- [x] 5.5 Traduzir novos textos de acordes no i18n em pt-BR, en-US e es
- [x] 5.6 Implementar o componente `src/components/SongGlobalPlayer.vue` que consolida as progressões de todas as seções e expõe os controles de Play/Pause/Stop
- [x] 5.7 Criar a linha do tempo (timeline) visual interativa no topo do workspace (dentro de `CompositionPage.vue` ou integrado no player global) exibindo a barra de progresso proporcional à duração de cada seção e destacando o acorde e a seção ativa em tempo real
- [x] 5.8 Adicionar tom (`key`) no modelo `Composition` no Pinia e Firestore, e expor a ação `updateCompositionKey`
- [x] 5.9 Implementar o seletor de tom e indicação das notas da escala em badges baseadas no tom no player global
- [x] 5.10 Integrar botões de rádio para tipos e extensões de acordes no `CircleOfFifths.vue` e mapeá-los no sintetizador
- [x] 5.11 Mapear e traduzir chaves de extensões, tom e escala para as 3 línguas no i18n


## 6. Testes e Validação

- [x] 6.1 Escrever teste E2E com Cypress simulando fluxo de drag & drop, criação e navegação de versões e escrita livre em `cypress/e2e/composition.cy.ts`
- [x] 6.2 Rodar os testes Cypress locais e validar formatação com `npm run lint` e `npm run format`
