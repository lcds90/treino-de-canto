## Context

O módulo de composição avançada permite aos usuários criar músicas estruturadas com letras, cifras, notas de melodia e gravações de áudio. O layout foi refatorado para um sistema de **abas (tabs)** que organiza claramente as três áreas funcionais da composição. Todas as composições são persistidas no Firestore na coleção `users/{userId}/compositions`.

## Goals / Non-Goals

### Goals:

- Layout em abas para as três áreas: **Composição**, **Estrutura da Música** e **Escrita Livre**.
- Aba **Composição**: blocos de seção arrastáveis (drag & drop com `vuedraggable`), card de adicionar nova seção com seletor de tipo dinâmico.
- Aba **Estrutura da Música**: gerenciamento completo dos tipos de seção — lista com bolinha de cor clicável, edição inline do nome, adição de estruturas personalizadas, exclusão com confirmação.
- Aba **Escrita Livre**: editor de brainstorm com Rich Text usando `q-editor` (WYSIWYG nativo do Quasar) — sem necessidade de toggle de preview.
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
- `freewritingText`: string (conteúdo HTML gerado pelo `q-editor` na aba Escrita Livre)
- `colorMap`: Record<string, string> (mapa de cores por tipo de seção)
- `sections`: Array de `Section` ordenados
- `structures`: Array de `StructureDefinition` (tipos de seção configuráveis pelo usuário)
- `updatedAt`: string ISO

> **Por que não subcoleções?** Manter seções e versões embutidas no documento facilita o autosave, reordenamento via drag-and-drop e queries simples. O volume de dados por música cabe dentro do limite de 1MB do Firestore.

### 3. StructureDefinition — Estruturas Customizáveis

- _Decisão_: O array `structures` na composição define os tipos de seção disponíveis no select e na aba "Estrutura da Música".
- Estruturas padrão (`isBuiltin: true`): INTRO, VERSE, PRE_CHORUS, CHORUS, BRIDGE, OUTRO — não podem ser excluídas.
- Estruturas personalizadas (`isBuiltin: false`): criadas pelo usuário com nome e cor livres. Podem ser renomeadas ou excluídas.

### 4. Escrita Livre com Rich Text (WYSIWYG)

- _Decisão_: A aba "Escrita Livre" usa o componente `q-editor` do Quasar como editor Rich Text WYSIWYG. O usuário formata o conteúdo diretamente (negrito, itálico, listas, títulos) sem precisar aprender sintaxe Markdown e sem toggle de preview.
- O conteúdo é armazenado como HTML sanitizado no campo `freewritingText`.
- _Razão_: O `q-editor` é nativo do ecossistema Quasar, não adiciona dependências externas (elimina `marked`), e oferece uma experiência de edição mais intuitiva para usuários não-técnicos.
- _Alternativas descartadas_: `marked` + textarea — exige toggle de preview e obriga o usuário a escrever em Markdown; `tiptap` ou `quill` — dependências pesadas não necessárias dado que o `q-editor` já satisfaz os casos de uso.
- Estilos customizados do `q-editor` são aplicados para compatibilidade com o tema dark da aplicação.

### 6. Sequenciador de Acordes, Círculo de Quintas e Sintetizador

- _Decisão_: A progressão de acordes deixa de ser um campo de texto livre simples e passa a ser um sequenciador interativo de acordes.
- _Estrutura de Dados_: Para manter compatibilidade retrógrada e evitar alterações de esquema de banco de dados, o campo `chordProgression` (string) armazenará uma sequência serializada em JSON contendo um array de objetos `{ chord: string, duration: number }` (duração em tempos/beats). Caso a decodificação falhe, o sistema interpretará o texto original como um acorde estático para compatibilidade.
- _Círculo de Quintas (Interface de Seleção)_: Disponibilizar um seletor visual interativo organizado em forma de grid ou pizza baseado no Círculo de Quintas. Clicar em um acorde no círculo insere-o na progressão ativa.
- _Sintetizador com Web Audio_: Utiliza-se a classe `AudioSynthesizer` (com Web Audio API) para tocar as tríades correspondentes aos acordes (frequências fundamentais + terça + quinta) sequencialmente com base no BPM definido para a seção e a duração em batidas de cada acorde.
- _Alternativas descartadas_: Utilizar arquivos de áudio pré-gravados de acordes (adiciona muito peso ao app/carregamento); dependência de biblioteca externa para áudio (o projeto já tem o `audio-synthesizer.ts` nativo de ótima qualidade que atende ao propósito).

### 7. Player Global e Linha do Tempo da Música

- _Decisão_: Um tocador/player de música global será adicionado no topo da área de edição da música ativa (cabeçalho do workspace).
- _Funcionamento_: Ao clicar em Play Global, o sistema compila a lista ordenada de seções da composição e enfileira todos os acordes das progressões para execução contínua.
- _Timeline Visual_: O player renderizará uma linha do tempo (timeline) dinâmica mostrando cada seção como um bloco proporcional ao número total de batidas (beats) que ela possui. Conforme o sintetizador reproduz as tríades dos acordes, um cursor de tempo avançará sobre as seções e os acordes específicos, fornecendo feedback visual imediato de qual parte da música está soando.
- _Sincronização de Estado_: A reprodução poderá ser pausada ou interrompida a qualquer momento, silenciando o sintetizador imediatamente e resetando a marcação da timeline.

### 8. Tom da Música, Notas da Escala e Extensões de Acordes

- _Decisão_: A propriedade `key` (string, ex: "C Major", "A Minor") é adicionada ao modelo `Composition` no Firestore para persistir a tonalidade da música ativa.
- _Cálculo da Escala_: O aplicativo calcula dinamicamente as notas pertencentes ao tom escolhido (seja escala maior ou menor natural), com correção enarmônica para tons que utilizam bemóis (como Fá Maior com Sib), exibindo-as em badges no topo.
- _Tensões e Extensões (Círculo de Quintas)_: O Círculo de Quintas passa a contar com um rádio para selecionar a extensão a ser adicionada (Tríade, Sétima, Nona, Décima Primeira, Diminuto), e os algoritmos do sintetizador traduzem estas tensões (ex: C7M, Cm7b5, C9, etc.) em notas polifônicas exatas (acréscimo de sétimas maiores/menores, nonas, quintas diminutas).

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

    TabFreewriting --> RichTextEditor["q-editor (WYSIWYG Rich Text)"]

    SectionBlock --> VersionNavigator["Navegação de Takes"]
    SectionBlock --> AudioRecorder["MediaRecorder API"]
    SectionBlock --> RichTextLyrics["Letra/Melodia + q-editor (Rich Text)"]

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
