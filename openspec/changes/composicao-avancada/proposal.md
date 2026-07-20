## Why

Atualmente, o aplicativo não possui uma ferramenta dedicada para os usuários organizarem suas composições musicais, estruturarem letras e melodias ou manterem ideias iterativas de forma prática. A introdução de uma Área de Composição Avançada permite centralizar o fluxo criativo dos usuários dentro da própria plataforma, combinando organização estrutural (blocos de seções), escrita livre (freewriting), registro de áudio por seção e histórico de versões.

## What Changes

- **Nova Rota de Composição**: Criação da página/rota `/composicao` com uma interface dedicada.
- **Sidebar de Seções (Drag & Drop)**: Barra lateral (`q-drawer`) contendo blocos padrão (Intro, Verso, Pré-Refrão, Refrão, Ponte, Outro) que podem ser arrastados e ordenados.
- **Estrutura por Blocos e Versões**: Cada seção da música na área de trabalho principal suportará múltiplas versões de letras/notas e gravação de áudio individualizada, permitindo alternar entre elas via setas laterais.
- **Anexo de Áudio e Acordes (Cifras)**: Capacidade de capturar áudio (usando MediaRecorder API) e salvar o Blob atrelado a uma versão, além de documentar a progressão de acordes da seção.
- **Modal de Escrita Livre (Freewriting)**: Um painel/modal flutuante para brainstorm sem interferir na estrutura de blocos da música.
- **Customização de Cores**: Um seletor de cores (`q-color`) para personalizar a identidade visual de cada tipo de bloco.

## Capabilities

### New Capabilities

- `advanced-composition`: Gerenciamento do fluxo de composição musical avançado, abrangendo a estruturação visual via arrastar e soltar seções, múltiplos takes/versões por seção, gravação de áudio direto, escrita livre de brainstorm e customização de cores.

### Modified Capabilities

- Nenhuma.

## Impact

- **Frontend**: Criação da nova página `/composicao`, novos componentes Vue (ex: `CompositionArea.vue`, `SidebarBlocks.vue`, `FreewritingModal.vue`, `SectionBlock.vue`).
- **Banco de Dados (Firestore/API)**: Novas coleções ou estruturas de documentos para armazenar as composições e suas seções.
- **Áudio**: Utilização da API nativa do navegador `MediaRecorder` para gravação e upload/armazenamento dos áudios das versões.
- **Roteamento**: Adicionada nova rota no arquivo de rotas do Quasar/Vue.
- **Impacto Visual**: Integração visual no `MainLayout` para dar acesso à nova área através de um item de menu lateral.
- **Plano de Rollback**: Caso ocorram instabilidades na área de composição, a rota `/composicao` e o link no menu lateral do `MainLayout` podem ser comentados/desativados sem afetar as funcionalidades existentes de rotinas de canto ou metrônomo.
- **Equipes Afetadas**: Equipe de frontend e backend/infraestrutura (para provisionar armazenamento de arquivos de áudio, se necessário).
