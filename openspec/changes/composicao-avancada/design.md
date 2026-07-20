## Context

Atualmente, o aplicativo de treino de canto não possui uma seção para composição ou escrita de músicas. Esta especificação descreve a implementação técnica do módulo "Área de Composição Avançada", que permite aos usuários criar músicas estruturadas a partir de blocos arrastáveis (drag & drop), gerenciar múltiplas tomadas/versões de letras e ideias de melodias para cada bloco, anexar cifras, gravar áudio diretamente de cada versão (via MediaRecorder API) e fazer anotações de brainstorm usando um painel de Escrita Livre (freewriting).

## Goals / Non-Goals

### Goals:

- Criar uma interface moderna baseada em Quasar/Vue 3 com barra lateral local animada (side-by-side flex layout) para maximizar o espaço útil da página e área de composição.
- Permitir arrastar blocos da barra lateral para a área de composição e reordená-los de forma animada com `vuedraggable` (parâmetro `:animation="300"`).
- Suportar múltiplas versões de letras/notas por bloco com navegação simplificada.
- Integrar gravação de áudio em tempo real com `MediaRecorder API` e vinculação local/Firestore.
- Implementar um modal flutuante de escrita livre para brainstorming rápido.
- Customizar o mapa de cores dos tipos de seções (`INTRO`, `VERSE`, `CHORUS`, etc.) via seletor `q-color` e aplicar reativamente na interface.
- Persistir o estado no Firestore (atrelado ao usuário logado) com autosave.

### Non-Goals:

- Edição de áudio multitrilha ou mixagem avançada.
- Reconhecimento automático de notas de voz ou conversão de áudio para partitura/cifra.
- Compartilhamento colaborativo de composições em tempo real (multi-user sync).

## Decisions

### 1. Modelagem de Dados no Firestore

Decidimos utilizar uma única coleção ou estrutura de subcoleção para as composições, salvando cada composição sob o perfil do usuário logado:

- `/users/{userId}/compositions/{compositionId}`
  A estrutura do documento Composition conterá:
- `title`: string
- `freewritingText`: string
- `colorMap`: Record<string, string>
- `sections`: Array de `Section` ordenados

Por que não fazer subcoleções separadas para `sections` e `versions`?

- _Decisão_: Manter as seções e versões embutidas (nested) no documento principal de composição para facilitar o autosave e o drag-and-drop. Como a letra de uma única música e suas poucas versões cabem perfeitamente dentro do limite de 1MB de um documento Firestore, um único documento por composição simplifica muito as queries, transações e garante integridade nos reordenamentos do drag-and-drop.
- _Alternativa considerada_: Subcoleção `/compositions/{id}/sections`. Aumentaria a quantidade de escritas/leituras no Firestore desnecessariamente a cada alteração de ordem ou atualização rápida.

### 2. Gravação de Áudio com MediaRecorder e Armazenamento

- _Decisão_: Gravar o áudio usando o microfone do dispositivo via `MediaRecorder API` codificando em `audio/webm` ou `audio/ogg` (conforme suporte do navegador).
- Para persistência simples de protótipo: o áudio gerado pode ser convertido em Base64 e salvo diretamente no documento (se muito pequeno) ou idealmente via Firebase Storage. Decidimos usar upload binário. Para garantir a compatibilidade sem o Storage configurado imediatamente, forneceremos suporte a salvamento no LocalStorage/IndexedDB de forma híbrida ou upload para um endpoint mock se o Storage não estiver disponível, evitando erros de infraestrutura.
- A URL do áudio (`audioUrl`) apontará para o arquivo armazenado.

### 3. Drag and Drop com `vuedraggable`

- _Decisão_: Usar a biblioteca `vuedraggable` (que empacota o `Sortable.js` para Vue 3) já configurada nas dependências do projeto. A sidebar funcionará como uma lista de clones (`group: { name: 'sections', pull: 'clone', put: false }`), e a área principal receberá os blocos com o parâmetro `:animation="300"` habilitado para transições suaves de reordenamento.

### 4. Layout Local Side-by-Side e Transições Animadas

- _Decisão_: Abandonamos o uso do `q-drawer` global da aplicação Quasar na tela de composição. Em seu lugar, implementamos uma barra lateral local integrada em um layout Flex (`row no-wrap`) lado a lado com a área de trabalho. Isso evita margens excessivas do `q-page-container` e estende a página ao máximo.
- O card de "suas composições" é exibido sozinho na tela inicial (sem barra lateral). Ao criar ou selecionar uma música, a barra lateral é exibida.
- Implementamos transições CSS personalizadas via tag `<transition name="slide">` para animar a entrada e saída da barra lateral suavemente alterando sua margem esquerda e opacidade.

### Diagrama de Arquitetura de Componentes

```mermaid
graph TD
    MainLayout[MainLayout.vue] -->|Rota: /composicao| CompositionPage[CompositionPage.vue]
    CompositionPage -->|Flex Row Side-by-Side com Transição CSS| Sidebar[CompositionSidebar.vue]
    CompositionPage -->|Draggable :animation=300| Workspace[Area de Composicao]
    CompositionPage --> FreewritingModal[FreewritingModal.vue]

    Workspace --> SectionBlock[SectionBlock.vue]
    SectionBlock --> VersionNavigator[VersionNavigator.vue]
    SectionBlock --> AudioRecorder[AudioRecorder.vue]
    SectionBlock --> ChordEditor[ChordEditor.vue]
    SectionBlock --> LyricsEditor[LyricsEditor.vue]

    CompositionPage -->|Pinia Store| useCompositionStore
    useCompositionStore -->|Chamadas Firebase| CompositionService
```

## Risks / Trade-offs

- **[Risco] Tamanho do documento Firestore exceder 1MB com muitos áudios Base64**
  - _Mitigação_: Armazenar os áudios gerados pelo `MediaRecorder` preferencialmente em URLs de blob locais (temporários na sessão) ou Firebase Storage. Não salvaremos áudios pesados em Base64 dentro do Firestore; se o Firebase Storage não estiver disponível, utilizaremos armazenamento persistente no browser (IndexedDB) para guardar os blobs de áudio localmente vinculados ao `versionId`.
- **[Risco] Drag and Drop instável em dispositivos móveis**
  - _Mitigação_: Configurar as opções do `Sortable.js` com o parâmetro `delay` e `touchStartThreshold` para diferenciar o scroll de tela do arrastar de blocos no mobile.

## Migration / Rollback Plan

- **Migração**: Criação de regras de segurança do Firestore para a coleção `/users/{userId}/compositions/{compositionId}` no arquivo `firestore.rules`.
- **Rollback**: A nova página de composição é isolada em uma rota separada. O menu lateral de navegação no `MainLayout.vue` pode ser desativado caso ocorram bugs.
