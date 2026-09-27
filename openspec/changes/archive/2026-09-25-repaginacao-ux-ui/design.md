## Context

A aplicação, originalmente focada estritamente no "Treino de Canto", está expandindo seu escopo para "Rotina Musical". Com isso, a interface atual possui limitações na generalização e problemas de experiência (como validações imprecisas em formulários, excesso de opções visuais não utilizadas e navegação engessada no player de exercícios). Além disso, há um bug de carregamento inicial (Flash of Unstyled Content/Theme) que precisa ser tratado no nível do store/pinia (ou no boot do Quasar).

## Goals / Non-Goals

**Goals:**
- Simplificar a interface, ocultando menus (como navbar em scroll) e centralizando opções de configuração.
- Corrigir o tema branco inicial e as validações visuais prematuras do formulário de exercícios.
- Melhorar a fluidez do "Treino" utilizando navegação bidirecional, tela cheia, e GSAP para transições de cards.
- Atualizar o layout do dashboard inicial, metrônomo, afinador e teoria.

**Non-Goals:**
- Reescrever toda a lógica de negócio do Pinia; apenas estados relacionados a UI/UX (como cores customizadas) serão simplificados.
- Mudar a stack de animação; usaremos GSAP onde as transições nativas do Vue (`<Transition>`) não forem suficientes.

## Decisions

1. **Correção do Bug de Tema (FOUC):**
   A recuperação da preferência de tema (dark/light) será migrada para o estágio mais precoce possível do ciclo de vida da aplicação (ex: arquivo de boot do Quasar ou logo na inicialização da store principal antes do Vue montar o App), impedindo a renderização inicial em branco.

2. **Animações no Treino:**
   O componente de Treino (Player) usará `gsap.to()` e `gsap.fromTo()` para coordenar a entrada/saída de cards de exercícios. A lógica de "Avançar" e "Voltar" alimentará o state direcional da animação, proporcionando um feedback visual natural. O modo de tela cheia usará as APIs web (`requestFullscreen`) combinadas com o state do Quasar (`$q.fullscreen.toggle()`).

3. **Dashboard (Início):**
   Removeremos a tabela crua do histórico e introduziremos o componente `vue3-apexcharts`, alimentado pelos dados já existentes no Firestore sobre a performance e ofensivas do usuário. A contagem de "0 dias seguidos" passará a buscar do campo de última ofensiva na store de usuário.

4. **Diagrama de Navegação no Treino (Fullscreen Mode)**

```mermaid
flowchart TD
    A[Lista de Exercícios] -->|Iniciar Treino| B[Player em Tela Cheia]
    B -->|GSAP Slide Left| C(Próximo Exercício)
    B -->|GSAP Slide Right| D(Exercício Anterior)
    B -->|Sair do Modo| A
    C --> B
    D --> B
```

## Risks / Trade-offs

- **[Risco] Compatibilidade de Tema:** Usuários antigos podem ter salvo temas personalizados que não são mais suportados.
  - *Mitigação*: Criar um fallback na inicialização que, se a cor armazenada for inválida ou depreciada, resete para a nova cor primária padrão silenciosamente.
- **[Risco] Animações e Performance Mobile:** GSAP e transições pesadas em dispositivos móveis podem causar "engasgos".
  - *Mitigação*: Animar preferencialmente propriedades que não acionam repaint (ex: `transform` e `opacity`) e testar extensivamente as curvas de easing.

## Migration Plan

- Substituir referências literais de "canto" para chaves no vue-i18n ou strings generalizadas.
- O schema de preferências de usuário armazenado no Firebase precisará de um script de *debounce/fallback* para não sobrescrever dados úteis enquanto limpa chaves de personalização removidas.
