## ADDED Requirements

### Requirement: Sidebar e Drag-and-Drop de Seções

O sistema de composição musical SHALL exibir uma barra lateral local esquerda integrada lado a lado (flex row no-wrap) com a área de trabalho. Essa barra lateral contendo blocos de seções pré-definidos (Intro, Verso, Pré-Refrão, Refrão, Ponte, Outro) SHALL ser ocultada na tela inicial de seleção e exibida apenas quando o usuário estiver ativamente criando ou editando uma música. O sistema SHALL animar com transições suaves a entrada/saída da barra lateral e o reordenamento dos blocos de seções.

#### Scenario: Adicionar seção por drag and drop

- **GIVEN** que o usuário abriu ou criou uma música e a barra lateral animada está visível
- **WHEN** o usuário arrasta o bloco "Verse" da barra lateral e o solta na área de trabalho principal
- **THEN** a seção "Verse" é adicionada na lista de seções da composição com uma nova versão padrão vazia e o estado é persistido no banco de dados.

#### Scenario: Reordenar seções da composição

- **GIVEN** que a área de trabalho possui os blocos "Intro" na posição 1 e "Verse" na posição 2
- **WHEN** o usuário arrasta o bloco "Verse" para a posição anterior à "Intro"
- **THEN** o sistema exibe uma transição animada de deslocamento suave dos blocos, e as posições de ordenação (`order`) das seções são atualizadas e salvas automaticamente no banco de dados.

### Requirement: Gerenciamento de Múltiplas Versões por Seção

Cada seção da composição SHALL suportar um histórico de múltiplas versões (takes) criadas pelo usuário para comparar ideias diferentes. O usuário SHALL poder alternar a versão ativa da seção por meio de setas de navegação laterais no bloco.

#### Scenario: Criar nova versão de seção

- **GIVEN** que o usuário está visualizando a "Versão 1" ativa de um bloco de seção
- **WHEN** o usuário clica no botão para adicionar uma nova versão
- **THEN** o sistema cria uma nova versão vazia ("Versão 2"), incrementando a lista de versões da seção, e a define como a versão ativa.

#### Scenario: Alternar versão ativa de uma seção

- **GIVEN** que uma seção tem a "Versão 1" e a "Versão 2" cadastradas, com a "Versão 1" ativa
- **WHEN** o usuário clica na seta lateral para a direita na seção
- **THEN** o bloco de seção exibe a letra e as notas correspondentes à "Versão 2" e atualiza o `activeVersionId` no banco de dados.

### Requirement: Anexo de Áudio e Progressão de Acordes

Para cada versão de uma seção, o usuário SHALL poder gravar uma ideia melódica usando a API `MediaRecorder` nativa do navegador e inserir a progressão de acordes correspondente no nível da seção.

#### Scenario: Gravar áudio em uma versão de seção

- **GIVEN** que o usuário está visualizando uma versão específica de uma seção e concedeu permissão de áudio ao navegador
- **WHEN** o usuário clica no botão "Gravar", canta e em seguida clica no botão "Parar"
- **THEN** o sistema gera um arquivo de áudio localmente, realiza o upload e vincula a URL gerada (`audioUrl`) unicamente àquela versão de seção específica.

#### Scenario: Atualizar progressão de acordes

- **GIVEN** que o usuário está na tela de edição de uma seção
- **WHEN** o usuário insere a sequência "Am F C G" no campo de progressão de acordes
- **THEN** o sistema atualiza o campo `chordProgression` do bloco de seção e salva a alteração.

### Requirement: Modal de Escrita Livre (Freewriting)

O sistema SHALL fornecer um modal flutuante de escrita livre que permite ao usuário ler e editar um brainstorm geral da composição sem afetar a organização dos blocos na área de trabalho.

#### Scenario: Abrir e editar escrita livre

- **GIVEN** que o usuário está na tela de composição musical
- **WHEN** o usuário clica no botão "Escrita Livre" ao lado do título
- **THEN** o sistema abre um painel com o editor Rich Text (`q-editor`) carregando o valor atual de `freewritingText` (HTML) e salva automaticamente as alterações ao digitar, sem necessidade de toggle de preview.

### Requirement: Customização de Cores por Bloco

O sistema SHALL permitir a alteração e customização do mapa de cores (`colorMap`) dos blocos lógicos a partir de um seletor global para melhor organização visual.

#### Scenario: Mudar a cor de uma seção

- **GIVEN** que o tipo de bloco "Chorus" está associado à cor vermelha padrão
- **WHEN** o usuário abre o seletor de cores da composição e escolhe a cor verde para o bloco "Chorus"
- **THEN** todos os blocos do tipo "Chorus" na tela passam a ter fundo verde e a nova cor é registrada no `colorMap` da composição.

### Requirement: Progressão de Acordes Interativa (Círculo de Quintas e Sintetizador)

O sistema de composição musical SHALL permitir que o usuário construa uma sequência estruturada de acordes com tempo/duração para cada acorde e um controle de BPM para a seção. O sistema SHALL disponibilizar um componente visual interativo (como o Círculo de Quintas) para que o usuário possa selecionar e inserir acordes facilmente. Além disso, o sistema SHALL fornecer uma funcionalidade de reprodução de áudio que sintetiza os acordes sequencialmente para o usuário entender como soam juntos.

#### Scenario: Adicionar acorde à progressão usando o Círculo de Quintas
- **GIVEN** que o usuário está editando a progressão de acordes de um bloco de seção
- **WHEN** o usuário abre a interface do Círculo de Quintas e clica no acorde "C" (Dó Maior)
- **THEN** o acorde "C" é adicionado ao final da sequência da progressão, com duração padrão de 4 tempos.

#### Scenario: Ajustar tempo de um acorde e BPM da seção
- **GIVEN** que a sequência de acordes de uma seção possui os acordes ["C", "G"]
- **WHEN** o usuário define a duração de "C" para 2 tempos e o BPM geral da seção para 100
- **THEN** a duração individual do acorde e o BPM da seção são salvos, e o tempo total de reprodução é ajustado correspondentemente.

#### Scenario: Reproduzir a progressão de acordes
- **GIVEN** que o usuário montou uma progressão estruturada ["C", "G", "Am", "F"]
- **WHEN** o usuário clica no botão "Play" da progressão de acordes
- **THEN** o sistema sintetiza e reproduz em tempo real a tríade de cada acorde usando a API Web Audio (AudioSynthesizer) na ordem definida, respeitando os tempos individuais e o BPM da seção, destacando visualmente o acorde ativo durante a execução.

### Requirement: Player e Linha do Tempo Global da Música

O sistema SHALL fornecer um Player de Áudio Global no cabeçalho ou barra de ferramentas do workspace que permita reproduzir a composição inteira do início ao fim (concatenando as progressões de acordes de todas as seções ativas na ordem definida). O player SHALL incluir uma linha do tempo (timeline) visual que exibe o progresso geral, destaca a seção ativa e indica visualmente qual acorde de qual seção está sendo sintetizado no momento.

#### Scenario: Reproduzir toda a estrutura de acordes da música
- **GIVEN** que a música possui duas seções ordenadas: "Intro" (com acordes C e G) e "Verse" (com acordes Am e F)
- **WHEN** o usuário clica no botão "Play Global" no cabeçalho da música
- **THEN** o player global inicia a reprodução sequencial: toca os acordes da "Intro" (C e G) e em seguida toca os acordes do "Verse" (Am e F), atualizando a linha do tempo e destacando visualmente cada bloco conforme o som é emitido.

### Requirement: Seleção de Tom e Notas da Escala

O sistema de composição musical SHALL permitir que o usuário selecione o Tom da música ativa (ex: Dó Maior, Lá Menor, etc.) através de um seletor dropdown localizado no Player Global. O sistema SHALL calcular dinamicamente as notas musicais correspondentes à escala selecionada (Maior ou Menor Natural) e exibi-las em formato de badges para auxiliar o cantor a entender quais notas pertencem a essa escala.

#### Scenario: Visualizar notas da escala ao mudar o Tom
- **GIVEN** que o Tom da música ativa está definido como "C Major" (Dó Maior)
- **WHEN** o usuário seleciona o Tom "G Major" (Sol Maior)
- **THEN** o sistema atualiza o Tom no banco de dados e exibe a lista de notas da escala correspondente: ["G", "A", "B", "C", "D", "E", "F#"].

### Requirement: Extensões de Acordes e Tensões (Círculo de Quintas)

O Círculo de Quintas SHALL disponibilizar opções de tipo/extensão de acordes por meio de botões radio (Tríade Básica, Sétima [7/7M], Nona [9], Décima Primeira [11] e Diminuto [dim/m7b5]). Ao clicar em um acorde do Círculo de Quintas, o sistema SHALL inserir o acorde com a respectiva extensão selecionada no Sequenciador de Acordes da seção.

#### Scenario: Inserir acorde com extensão de Sétima
- **GIVEN** que o usuário está no modo de acordes com Sétima (7/7M) no Círculo de Quintas
- **WHEN** o usuário clica no acorde de Dó Maior (C) no anel externo do Círculo de Quintas
- **THEN** o acorde "C7M" (ou "Cmaj7") é inserido na sequência ativa de acordes da seção.

---

### Diagrama de Fluxo e Componentes (Mermaid)

```mermaid
graph TD
    subgraph Pagina de Composicao
        T1[Tela Inicial: Pagina de Listagem com Busca e Filtros] -->|Criar/Selecionar Musica| W1[Area de Trabalho Side-by-Side]

        subgraph W1[Area de Trabalho Side-by-Side]
            S[Sidebar wrapper: slide transition]
            Work[Workspace wrapper: flex col]
        end
    end

    subgraph Sidebar wrapper: slide transition
        S1[Intro]
        S2[Verse]
        S3[Chorus]
        S4[Bridge]
        C3[Color pickers]
    end

    subgraph Workspace wrapper: flex col
        C1[Titulo da Musica]
        C2[Botao Escrita Livre]
        B1[Bloco de Secao 1]
        B2[Bloco de Secao 2]
    end

    subgraph Detalhes do Bloco de Secao
        D1[Tipo de Secao]
        D2[Acordes/Cifras]
        D3[Navegador de Versoes]
        D4[Editor de Letra/Rich Text - q-editor]
        D5[Gravador de Audio - MediaRecorder]
    end

    subgraph Modais
        M1[Modal de Escrita Livre]
    end

    S2 -.->|Drag & Drop Animado| B2
    C2 -->|Clique| M1
    B1 --> D1
    B1 --> D2
    B1 --> D3
    D3 -->|Versao Ativa| D4
    D3 -->|Versao Ativa| D5
```
