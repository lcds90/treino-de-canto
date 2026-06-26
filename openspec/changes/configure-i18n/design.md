## Context

Atualmente, o aplicativo "Rotina de Canto" exibe todos os textos codificados diretamente nos componentes (hardcoded) em português. Para possibilitar o uso por falantes de outros idiomas e manter a manutenibilidade do código, propõe-se a integração de um mecanismo de internacionalização (i18n). A stack tecnológica do projeto utiliza Vue 3 e Quasar Framework. A solução padrão da indústria para Vue 3 é a biblioteca `vue-i18n` (v9). Além disso, a preferência de idioma deve ser integrada com o Firestore para consistência entre dispositivos do usuário.

## Goals / Non-Goals

**Goals:**

- Configurar a biblioteca `vue-i18n` no ecossistema do Quasar utilizando as melhores práticas (boot files).
- Criar a estrutura base de traduções para os idiomas `pt-BR` (Português - padrão), `en-US` (Inglês) e `es` (Espanhol).
- Implementar a detecção automática do idioma do navegador do usuário no primeiro acesso.
- Garantir a persistência do idioma escolhido no `localStorage`.
- Adicionar um seletor visual de idioma acessível no cabeçalho do aplicativo (`MainLayout.vue`).
- Internacionalizar a interface inicial (como o login, menu lateral/superior e cabeçalhos).
- Integrar a preferência de idioma à coleção `users` no Firestore (via `settings-store` do Pinia) para persistir o idioma escolhido na nuvem quando o usuário estiver autenticado.

**Non-Goals:**

- Traduzir a base de dados do Firestore ou conteúdos gerados dinamicamente pelos usuários (apenas a interface de UI do app será traduzida).
- Traduzir 100% dos componentes internos do metrônomo e do timer de treino nesta tarefa específica (apenas as partes estruturais serão adaptadas como exemplo, deixando o restante para refatorações graduais).

## System Architecture

Os diagramas abaixo descrevem a lógica de inicialização e de atualização do idioma no aplicativo.

### Fluxo de Inicialização do Idioma (com Firebase e LocalStorage)

```mermaid
flowchart TD
    A[Carregamento do Aplicativo] --> B{Possui dados remotos no Firebase?}
    B -- Sim --> C[Usar idioma recuperado do Firebase]
    B -- Não --> D{Possui idioma salvo no localStorage?}
    D -- Sim --> E[Usar idioma do localStorage]
    D -- Não --> F{Idioma do navegador é suportado? pt-BR, en-US ou es}
    F -- Sim --> G[Usar idioma do navegador]
    F -- Não --> H[Usar pt-BR como fallback]
    C --> I[Inicializar/atualizar vue-i18n com o idioma resolvido]
    E --> I
    G --> I
    H --> I
    I --> J[Exibir textos dinamicamente na UI]
```

### Fluxo de Alternância de Idioma pelo Usuário

```mermaid
flowchart TD
    A[Usuário seleciona idioma no menu] --> B[Chamar settingsStore.updateLanguage]
    B --> C[Atualizar 'locale' do vue-i18n]
    C --> D[Salvar localmente no localStorage]
    D --> E[Sincronizar de forma debounced com o Firestore]
    E --> F[Interface de UI é re-renderizada dinamicamente]
```

## Decisions

### 1. Utilização do `vue-i18n` (v9.x) via Boot File do Quasar

- **Decisão**: Instalar `vue-i18n` versão `^9.0.0` e integrá-lo criando um boot file (`src/boot/i18n.ts`) e habilitando-o no `quasar.config.ts`. A instância será exportada globalmente para poder ser importada em arquivos que não sejam componentes (como a store do Pinia).
- **Racional**: Quasar possui suporte nativo de integração a boot files para plugins de terceiros. A exportação da instância simplifica a reatividade e a sincronização do idioma a partir do estado centralizado no Pinia.
- **Alternativas Consideradas**: Configurar diretamente em `src/App.vue`. Rejeitado por violar o padrão arquitetural do Quasar que isola as dependências de bootstrap em arquivos de boot.

### 2. Estrutura de Diretórios das Mensagens de Tradução

- **Decisão**: Organizar os dicionários de tradução em `src/i18n/`:
  - `src/i18n/index.ts`: Ponto de entrada que exporta o dicionário unificado.
  - `src/i18n/pt-BR/index.ts`: Mensagens em português.
  - `src/i18n/en-US/index.ts`: Mensagens em inglês.
  - `src/i18n/es/index.ts`: Mensagens em espanhol.
- **Racional**: Este padrão modular facilita a adição de novas línguas no futuro simplesmente criando novas subpastas e importando-as no arquivo de entrada.

### 3. Persistência e Sincronização na Nuvem via `settings-store`

- **Decisão**: A store `settings-store.ts` controlará o estado `language` e atuará como gateway para persistência. Ao alterar o idioma, o store atualizará o locale da instância do `vue-i18n`, persistirá o valor em `localStorage` e enviará a atualização para a coleção de configurações de usuário no Firestore de forma assíncrona (com o debounce de salvamento já existente).
- **Racional**: Centralizar todas as configurações de usuário na mesma store Pinia garante consistência arquitetural (já que cores e tema dark também são salvos e sincronizados com o Firestore da mesma forma).

## Risks / Trade-offs

- **[Risco] Incompatibilidade de Tipos com TypeScript** → **Mitigação**: Definiremos os esquemas de tipo das mensagens em `src/boot/i18n.ts` (usando types de `vue-i18n`) ou definindo um schema base a partir do arquivo em português (`pt-BR`) para garantir type-safety nas traduções.
- **[Risco] Atraso na sincronização do Firestore se o usuário se desconectar rapidamente** → **Mitigação**: O `localStorage` serve como backup instantâneo de latência zero para que no próximo carregamento o idioma correto seja exibido localmente antes mesmo do fetch remoto.

## Migration and Verification

### Passos de Implantação

1. Adicionar `vue-i18n` às dependências.
2. Criar a estrutura em `src/i18n/`.
3. Criar `src/boot/i18n.ts` exportando a instância.
4. Registrar o boot em `quasar.config.ts`.
5. Atualizar `src/stores/settings-store.ts` para conter o estado `language` e a reatividade de atualização com o boot de i18n.
6. Integrar o seletor em `src/layouts/MainLayout.vue` conectando-o com o store e substituir os textos estáticos do menu.

### Estratégia de Verificação

- Executar testes locais no navegador alternando idiomas no seletor e certificando-se de que os textos mudam instantaneamente.
- Verificar o console do navegador e o banco de dados do Firestore para confirmar que a propriedade `language` é gravada no documento de configurações do usuário.
- Alterar as configurações de idioma do navegador para testar a detecção automática.
- Limpar dados e verificar o comportamento de fallback.
- Executar testes E2E do Cypress para validar que a aplicação continua abrindo normalmente.
