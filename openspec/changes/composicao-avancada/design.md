## Context

O módulo de composição avançada permite aos usuários criar músicas estruturadas com letras, cifras, notas de melodia e gravações de áudio. O layout foi refatorado para um sistema de **abas (tabs)** que organiza claramente as três áreas funcionais da composição. Todas as composições são persistidas no Firestore na coleção `users/{userId}/compositions`.

## Goals / Non-Goals

### Goals:

- Layout em abas para as três áreas: **Composição**, **Estrutura da Música** e **Escrita Livre**.
- Aba **Composição**: blocos de seção arrastáveis (drag & drop com `vuedraggable`), card de adicionar nova seção com seletor de tipo dinâmico.
- Aba **Estrutura da Música**: gerenciamento completo dos tipos de seção — lista com bolinha de cor clicável, edição inline do nome, adição de estruturas personalizadas, exclusão com confirmação.
- Aba **Escrita Livre**: editor de brainstorm com suporte a Markdown e toggle de preview.
- Persistência no Firestore sob `users/{userId}/compositions/{compositionId}` com autosave debounced.
- Suporte a múltiplas versões (takes) de letra/melodia por seção, com gravação de áudio via `MediaRecorder API`.
- Confirmação com aviso de irreversibilidade em todas as ações destrutivas (excluir composição, seção, versão, estrutura).

### Non-Goals:

- Edição de áudio multitrilha ou mixagem avançada.
- Reconhecimento automático de notas de voz ou conversão de áudio para partitura/cifra.
- Compartilhamento colaborativo de composições em tempo real (multi-user sync).

## Decisions

### 1. Layout em Abas (Tabs)

- _Decisão_: Migrado de um layout side-by-side com sidebar animada para um sistema de abas com `q-tabs` + `q-tab-panels`. Cada área funcional ocupa 100% da largura disponível na sua aba.
- _Razão_: Simplifica a navegação e elimina a necessidade de controlar visibilidade da sidebar. O cabeçalho com título editável e status de autosave permanece fixo acima das abas.
- _Alternativas descartadas_: Drawer lateral do Quasar (`q-drawer`) — causa margens excessivas no `q-page-container`; sidebar local slide-in — adiciona estado extra e oculta conteúdo de forma indesejada.

### 2. Modelagem de Dados no Firestore

Coleção: `users/{userId}/compositions/{compositionId}`

Cada documento `Composition` contém:
- `title`: string
- `status`: `'DRAFT' | 'COMPLETED'`
- `freewritingText`: string (conteúdo Markdown da aba Escrita Livre)
- `colorMap`: Record<string, string> (mapa de cores por tipo de seção)
- `sections`: Array de `Section` ordenados
- `structures`: Array de `StructureDefinition` (tipos de seção configuráveis pelo usuário)
- `updatedAt`: string ISO

> **Por que não subcoleções?** Manter seções e versões embutidas no documento facilita o autosave, reordenamento via drag-and-drop e queries simples. O volume de dados por música cabe dentro do limite de 1MB do Firestore.

### 3. StructureDefinition — Estruturas Customizáveis

- _Decisão_: O array `structures` na composição define os tipos de seção disponíveis no select e na aba "Estrutura da Música".
- Estruturas padrão (`isBuiltin: true`): INTRO, VERSE, PRE_CHORUS, CHORUS, BRIDGE, OUTRO — não podem ser excluídas.
- Estruturas personalizadas (`isBuiltin: false`): criadas pelo usuário com nome e cor livres. Podem ser renomeadas ou excluídas.

### 4. Escrita Livre com Markdown

- _Decisão_: A aba "Escrita Livre" usa a biblioteca `marked` para renderizar o texto em Markdown. Um botão toggle alterna entre modo de edição (textarea) e modo de preview (HTML renderizado).
- Estilos customizados escurecem o preview para compatibilidade com o tema dark.

### 5. Regras de Segurança do Firestore

```
match /users/{userId} {
  allow read, write: if request.auth != null && request.auth.uid == userId;
  match /{document=**} {
    allow read, write: if request.auth != null && request.auth.uid == userId;
  }
}
```
A regra wildcard `{document=**}` já cobre `compositions` e todas as subcoleções presentes ou futuras.

### Diagrama de Arquitetura de Componentes

```mermaid
graph TD
    MainLayout[MainLayout.vue] -->|Rota: /composicao| CompositionPage[CompositionPage.vue]

    CompositionPage -->|Aba: Composição| TabComposition["q-tab-panel: composition"]
    CompositionPage -->|Aba: Estrutura| TabStructure["q-tab-panel: structure"]
    CompositionPage -->|Aba: Escrita Livre| TabFreewriting["q-tab-panel: freewriting"]

    TabComposition -->|vuedraggable :animation=300| SectionBlock[SectionBlock.vue]
    TabComposition --> AddSectionCard["Card: Adicionar Seção"]

    TabStructure --> CompositionSidebar[CompositionSidebar.vue]

    TabFreewriting --> MarkdownEditor["Textarea + marked preview"]

    SectionBlock --> VersionNavigator["Navegação de Takes"]
    SectionBlock --> AudioRecorder["MediaRecorder API"]
    SectionBlock --> MarkdownLyrics["Letra/Melodia + Markdown"]

    CompositionPage -->|Pinia Store| useCompositionStore
    useCompositionStore -->|Firestore| CompositionService
    CompositionService -->|"users/{uid}/compositions"| Firestore[(Firestore)]
    SectionBlock -->|Blob de áudio| IndexedDB[(IndexedDB local)]
```

## Risks / Trade-offs

- **[Risco] Tamanho do documento Firestore exceder 1MB com muitos áudios Base64**
  - _Mitigação_: Áudios são armazenados no IndexedDB local do browser via `audio_cache_db`. O Firestore guarda apenas o identificador `localdb://{key}` vinculado à versão.
- **[Risco] Estruturas personalizadas órfãs ao excluir um tipo de seção**
  - _Mitigação_: As seções existentes mantêm seu `type` como string mesmo sem correspondência na lista de estruturas. A cor fallback é `#78909c`.
- **[Risco] Drag and Drop instável em dispositivos móveis**
  - _Mitigação_: Parâmetros `delay` e `touchStartThreshold` do `Sortable.js` podem ser configurados.

## Migration / Rollback Plan

- **Migração**: Composições criadas antes da inclusão do campo `structures` recebem o array padrão via `ensureStructures()` no store na primeira atualização.
- **Rollback**: A página de composição é isolada em `/composicao`. O item de menu pode ser removido do `MainLayout.vue` sem impacto em outras rotas.
