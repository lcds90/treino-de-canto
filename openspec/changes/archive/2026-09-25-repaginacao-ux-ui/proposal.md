## Why

A interface e experiência do usuário (UX/UI) atuais precisam de refinamentos para se adequar a uma abordagem mais ampla de "Rotina Musical", melhorando a conversão e o engajamento do usuário. Além disso, problemas conhecidos como a piscada no tema, layout da navbar e validação no formulário de exercícios afetam a percepção de qualidade, exigindo uma repaginação focada em usabilidade, animações fluidas e simplificação das configurações.

## What Changes

- Mudança de contexto do app para "Rotina musical" nas traduções, generalizando além do canto.
- Correção do bug da "piscada" do tema branco antes de carregar as preferências.
- **Navbar**: Ocultar navbar ao realizar scroll, reposicionamento do avatar e remoção do título e ícone de tradução.
- **Configurações**: Simplificação extrema das opções, mantendo apenas alternância de tema e cor primária, além de mover a seção para "Minha conta".
- **Início**: Novo feedback inicial mais convidativo, substituição de tabelas por gráficos de histórico, apresentação da última ofensiva e correção da regra para 0 dias seguidos.
- **Rotina**: Adição de feedback visual para lista vazia e ocultação da opção de adicionar nova rotina durante o treino.
- **Adicionar Exercício**: Fluxo focado em que o usuário seleciona a plataforma primeiro, exibindo detalhes dinâmicos. Botão focado unicamente na ação de adicionar, e correção do bug visual de validação prematura do formulário.
- **Listagem / Treino**: O modo de treino alternará para tela cheia e contará com animações GSAP fluidas para transição entre os cards dos exercícios. Navegação bidirecional implementada para pular ou voltar.
- **Metrônomo, Afinador e Teoria**: Novos layouts melhorados para ocupar melhor o espaço e oferecer melhor visualização.
- **BREAKING**: Diversas opções de configurações antigas e componentes da navbar atual serão removidos. A estrutura de roteamento e navegação global sofrerá impactos.

## Capabilities

### New Capabilities
- `ux-ui-rework`: Representa as alterações visuais globais (Início, Afinador, Teoria e GSAP Animations).

### Modified Capabilities
- `i18n`: Mudança de escopo de "canto" para "rotina musical" e remoção da troca rápida de linguagem pela navbar.
- `animated-metronome`: Adoção do novo layout otimizado.
- `vocal-exercises`: Modificações na listagem, transições do treino em tela cheia e dinâmica de formulário de cadastro.

## Impact

- Componentes de layout global (Navbar e Configurações).
- Views principais: Dashboard (Início), Rotina (Listagem e Cadastro), Metrônomo, Afinador e Teoria.
- Store de configurações do usuário (theme, colors) que serão simplificadas.
- Conexão de gráficos (ApexCharts) com os dados reais do Firestore para o Dashboard.
- **Plano de rollback**: Retornar aos componentes de UI antigos via git revert e garantir que as novas configurações de usuário no Firestore/LocalStorage tenham um fallback seguro para contas antigas.
- **Impacto Visual**: Reformulação estética significativa cobrindo 90% das telas da aplicação, interligando views através de animações mais orgânicas.
