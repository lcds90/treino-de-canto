# ux-ui-rework Specification

## Purpose
Esta especificação define requisitos de layout, navegação, feedback visual e repaginação da interface para adequá-la ao novo propósito generalista de "Rotina Musical".

## Requirements

### Requirement: Ocultação da Navbar no Scroll
O sistema SHALL ocultar a barra de navegação superior ao realizar o scroll vertical para baixo, maximizando o espaço útil da tela, e revelá-la novamente no scroll para cima.

#### Scenario: Ocultar no scroll down
- **WHEN** o usuário realizar um scroll para baixo na aplicação
- **THEN** a Navbar deve desaparecer com uma transição suave

### Requirement: Feedback de Estado Vazio
O sistema SHALL exibir feedback visual claro e amigável quando listas de exercícios estiverem vazias.

#### Scenario: Lista vazia na aba Rotina
- **WHEN** o usuário acessar a lista de rotinas e ela não possuir itens
- **THEN** o sistema exibirá uma mensagem convidativa para criar rotinas

### Requirement: Dashboard Visual com Gráficos
O sistema SHALL exibir as estatísticas do usuário (histórico e ofensivas) em formato de gráficos na aba Início.

**Referência de Layout (Início):**
![Dashboard Proposta](https://github.com/user-attachments/assets/61601a58-d35a-4803-b521-4eee6d31c278)

#### Scenario: Carregamento do dashboard
- **WHEN** o usuário acessar o Início
- **THEN** gráficos ApexCharts devem carregar os dados de progresso e ofensivas

### Requirement: Layout do Afinador
O sistema SHALL exibir o afinador com novo layout otimizado.

**Referência de Layout (Afinador):**
![Afinador Proposta](https://github.com/user-attachments/assets/03886828-c3d4-4a11-80ff-cca6d0c9f09a)

### Requirement: Layout de Teoria
O sistema SHALL exibir a tela de teoria com novo layout repaginado.

**Referência de Layout (Teoria):**
![Teoria Proposta](https://github.com/user-attachments/assets/56766efd-ef85-4a06-975e-52f1cbe45b6f)

```mermaid
flowchart TD
    A[Início] --> B[Buscar Estatísticas]
    B --> C[Renderizar Gráficos]
```
