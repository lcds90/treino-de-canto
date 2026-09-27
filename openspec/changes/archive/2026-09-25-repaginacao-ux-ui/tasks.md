## 1. Setup e Correções Iniciais

- [x] 1.1 Corrigir o bug de "piscada" do tema, adiantando a verificação de dark/light mode no boot do Quasar ou na montagem inicial da store principal.
- [x] 1.2 Atualizar as strings no i18n substituindo o contexto exclusivo de "Canto" para "Rotina Musical".

## 2. Refatoração de Layout Global (Navbar e Configurações)

- [x] 2.1 Refatorar a Navbar principal para ocultar-se suavemente ao fazer scroll down e reaparecer no scroll up.
- [x] 2.2 Reposicionar o Avatar de usuário na Navbar.
- [x] 2.3 Remover os elementos depreciados da Navbar: título "Rotina de Canto", ícone de troca rápida de idioma (Translate) e troca rápida de tema.
- [x] 2.4 Simplificar a tela de Configurações (`ThemeSettings.vue`), removendo inputs de texto e mantendo apenas a paleta de cor primária, dark mode e select de idioma.
- [x] 2.5 Relocar a navegação das Configurações para dentro do menu "Minha Conta".

## 3. Melhorias no Dashboard (Início)

- [x] 3.1 Integrar `vue3-apexcharts` no projeto (caso ainda não esteja configurado) e substituir as tabelas de dados brutos por gráficos na aba Início.
- [x] 3.2 Modificar a exibição das ofensivas para garantir que o número exiba corretamente a última conquistada, corrigindo o bug de "0 dias seguidos".
- [x] 3.3 Adicionar um cabeçalho e feedback inicial amigável na tela Início.

## 4. Formulários e Listagens de Rotina

- [x] 4.1 Implementar feedback visual "empty state" na lista de exercícios/rotinas quando ela estiver vazia.
- [x] 4.2 Ocultar o botão/formulário de "Adicionar Nova Rotina" durante o fluxo do treino.
- [x] 4.3 Refatorar a UI de "Adicionar Exercício" para exigir primeiramente a escolha da plataforma e então exibir os inputs dinamicamente apropriados (ex: Link do YouTube).
- [x] 4.4 Corrigir a validação (erro visual precoce em vermelho) no formulário ao mudar o tipo de exercício selecionado.
- [x] 4.5 Garantir que o botão principal de submit na adição do exercício tenha apenas a ação limpa e direta de concluir a adição.

## 5. Player de Treino, GSAP e Fullscreen

- [x] 5.1 Implementar a ativação do modo Tela Cheia ao clicar em "Começar o Treino" na aba Rotina.
- [x] 5.2 Adicionar navegação bidirecional (Avançar/Voltar) nos controles de treino para alternar entre exercícios da rotina ativa.
- [x] 5.3 Integrar transições GSAP no componente player para animar a entrada e saída (slide) dos cards de exercício ao avançar e voltar.

## 6. Ajustes Finais e Novos Layouts (Metrônomo, Afinador e Teoria)

- [x] 6.1 Atualizar a interface do Metrônomo, preenchendo áreas ociosas da tela e redesenhando o layout visual conforme proposta.
- [x] 6.2 Aplicar melhorias visuais e repaginação da UI na tela do Afinador.
- [x] 6.3 Aplicar melhorias visuais e repaginação da UI na aba de Teoria, com espaçamentos otimizados.
