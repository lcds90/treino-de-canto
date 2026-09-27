## MODIFIED Requirements

### Requirement: Renderização de Exercícios na Listagem
O sistema SHALL ocultar o formulário de "Adicionar Rotina" durante o treino e exibir as opções do formulário dinâmico conforme a seleção da plataforma.

**Referência Visual (Listagem e Cadastro):**
![Adicionar Exercicio](https://github.com/user-attachments/assets/32ac2295-e8b2-4799-83be-7a15023eac6d)
![Listagem Adaptada](https://github.com/user-attachments/assets/8eb25f6b-b70f-4ec1-afe3-1670042676cc)

#### Scenario: Detalhes Dinâmicos de Exercício
- **WHEN** o usuário clica no card da plataforma
- **THEN** os campos exibidos no formulário se ajustam dinamicamente ao contexto.

### Requirement: Player de Treino em Tela Cheia e Animações GSAP
O sistema SHALL transicionar a sessão de treino para o modo tela cheia, permitindo navegação bidirecional e utilizando GSAP para transições fluidas.

**Referência Visual (Tela Cheia):**
![Player em Tela Cheia](https://github.com/user-attachments/assets/1b0c4b69-8b1b-4907-a51d-fda594d4d00b)

#### Scenario: Ativação da Tela Cheia e GSAP
- **WHEN** o usuário clica em "Começar o Treino"
- **THEN** a tela entra em fullscreen e as trocas de exercícios usam animações GSAP de slide.

```mermaid
flowchart TD
    A[Treino Normal] --> B[Ativar Tela Cheia]
    B --> C[Próximo Exercício - GSAP]
```
