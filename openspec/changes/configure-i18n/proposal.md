## Why

Atualmente, o aplicativo de rotina de canto está disponível apenas em um único idioma (Português). Para tornar a aplicação acessível a uma audiência global de estudantes de canto e permitir a fácil expansão para outros idiomas (como inglês e espanhol), é necessário configurar e integrar um sistema de internacionalização (i18n). Além disso, a preferência de idioma selecionada deve ser sincronizada na nuvem com o banco de dados (coleção de configurações de usuário no Firestore) para manter a consistência entre diferentes dispositivos.

## What Changes

- Instalação da biblioteca `vue-i18n` (compatível com Vue 3) como dependência do projeto.
- Configuração do plugin i18n do Quasar através de um novo boot file (`src/boot/i18n.ts`).
- Criação da estrutura de pastas para os idiomas suportados (inicialmente `pt-BR`, `en-US` e `es`) sob `src/i18n/`.
- Configuração do Quasar para registrar o boot file de i18n em `quasar.config.ts`.
- Tradução da interface inicial (página de login, layout principal ou telas principais) como demonstração e base de referência para futuras traduções nos três idiomas.
- Disponibilização de um seletor de idioma simples na interface para permitir a alternância de idioma pelo usuário entre português (`pt-BR`), inglês (`en-US`) e espanhol (`es`).
- Integração da preferência de idioma com a store `settings-store` do Pinia, sincronizando o valor escolhido com a coleção de `settings` do Firestore (documento do usuário correspondente).

## Capabilities

### New Capabilities

- `i18n`: Configuração e integração do suporte a múltiplos idiomas no aplicativo, habilitando a tradução dinâmica de textos de UI para português (`pt-BR`), inglês (`en-US`) e espanhol (`es`), formatações de data/número locais e persistência da preferência de idioma do usuário tanto localmente no navegador quanto remotamente na nuvem (Firestore).

### Modified Capabilities

## Impact

- **Código e Estrutura**: Adição de arquivos em `src/i18n/` e `src/boot/i18n.ts`. Alteração de `quasar.config.ts` para carregar o boot de i18n e alterar opcionalmente configurações do framework (se necessário). Alterações em `src/stores/settings-store.ts` e `src/layouts/MainLayout.vue`.
- **Dependências**: Adição de `vue-i18n` em `dependencies` no `package.json`.
- **Impacto Visual**: Inclusão de um componente seletor de idioma (dropdown ou botões de bandeira/código do idioma) no cabeçalho ou nas configurações do sistema, permitindo que o usuário alterne de forma imediata entre português (`pt-BR`), inglês (`en-US`) e espanhol (`es`). Os textos das telas afetadas passarão a ser dinâmicos, ajustando-se ao idioma selecionado.
- **Conexões com Módulos Existentes**: Todas as páginas e componentes de UI existentes (`user-authentication`, `animated-metronome`, `workout-timer`) farão uso da função global `$t` ou do hook `useI18n` do `vue-i18n` para renderizar seus textos.
- **Equipes Afetadas (Affected Teams)**:
  - Desenvolvedores de Front-end (necessidade de usar strings internacionalizadas em novos componentes e refatorar os antigos).
  - Equipes de Conteúdo/Tradução (responsáveis por fornecer e validar os arquivos de tradução).
- **Plano de Reversão (Rollback Plan)**: Caso ocorram problemas críticos em produção, a reversão envolverá a remoção do boot file `i18n` do `quasar.config.ts`, desativação do seletor de idioma e restauração do código que usava textos fixos (através do controle de versão git).
