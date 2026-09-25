# Diretrizes para Agentes de IA (GEMINI.md)

Este arquivo contém instruções específicas e o contexto do projeto para guiar assistentes de Inteligência Artificial (como o Gemini) ao trabalhar neste repositório.

## 🎤 Sobre o Projeto: Rotina de Canto

Uma aplicação focada no acompanhamento de rotinas de exercícios vocais para cantores. Ela possui um player de treino, checklists, um dashboard gamificado (ofensivas, recordes e gráficos) e um motor de temas customizável.
A aplicação segue uma abordagem Offline-first (LocalStorage) combinada com Firebase Firestore (com debounce para otimização de leituras/escritas).

## 🛠️ Stack Tecnológico

Sempre utilize estas tecnologias ao sugerir código, criar novos arquivos ou refatorar o projeto:
- **Framework Core:** Vue.js 3
- **Estilo de Escrita:** Composition API usando `<script setup>`
- **Tipagem:** TypeScript rigoroso
- **UI & Componentes:** Quasar Framework v2
- **Gerenciamento de Estado:** Pinia
- **Banco de Dados/BaaS:** Firebase Firestore (v12+)
- **Estilização/Animações:** CSS/SCSS (padrões Quasar) e GSAP para animações complexas
- **Gráficos:** ApexCharts (vue3-apexcharts)
- **Ferramentas de Qualidade:** ESLint, Prettier
- **Gerenciador de Pacotes:** Yarn (apesar do README citar npm, utilize Yarn ou comandos do Quasar CLI como `quasar dev`, `quasar build`).

## 🏗️ Arquitetura e Padrões de Código

O projeto adere ao princípio de Responsabilidade Única (Single Responsibility) e as camadas estão bem definidas. Siga a estrutura abaixo:

- `src/components/`: Para componentes visuais isolados ou compartilhados. Prefira nomes claros (ex: `PerformanceChart.vue`).
- `src/pages/`: Para orquestração de layouts e telas inteiras (ex: `HomePage.vue`).
- `src/stores/`: Para gerenciar o estado global dividido por domínio usando **Pinia** (ex: `routine-store.ts`, `workout-store.ts`). Não coloque regras de negócio complexas ou chamadas diretas de API aqui se puderem ser abstraídas.
- `src/services/`: Para lógica de comunicação com APIs externas, Firebase, ou regras de negócio complexas. As stores e os componentes devem consumir esses services.

### Padrões de Código a Seguir

1. **Vue 3 Composition API:** Evite a Options API (`data`, `methods`, `created`). Use sempre `<script setup lang="ts">`.
2. **Reatividade:** Use `ref` e `computed` adequadamente. Evite variáveis globais fora do ciclo do Vue ou Pinia.
3. **Tipagem (TypeScript):**
   - Evite o uso de `any`.
   - Tipifique adequadamente _props_, _emits_ e retornos de funções.
4. **Offline-first & Firebase:**
   - Ao lidar com o Firestore, sempre considere a sincronização com o LocalStorage para manter a interface responsiva.
   - Utilize a técnica de *Debounce* existente/recomendada para evitar sobrecarga de gravações no Firebase.
5. **Estilização:** Dê preferência às classes utilitárias do Quasar Framework (`q-pa-md`, `text-primary`, `flex`, etc.). Crie CSS customizado (em `<style scoped>`) apenas quando necessário, utilizando GSAP para animações e transições de interface.

## 📝 Regras Gerais para o Agente

- **Idioma:** O idioma principal do projeto, interface e documentação é o **Português do Brasil**. Mantenha mensagens, textos na UI e logs de interface em português. No código (variáveis, funções, métodos), siga o padrão de nomenclatura adotado pelos arquivos adjacentes (geralmente inglês).
- **Atenção aos imports:** Ao criar ou atualizar arquivos, certifique-se de importar corretamente o Vue (`ref`, `computed`), Pinia, ou componentes/plugins do Quasar.
- **Configurações:** Não altere configurações críticas (`quasar.config.ts`, `firebase.json`, `package.json`, regras de segurança do Firestore) a menos que explicitamente solicitado.
- **Caveman Style:** Responda de forma ultraconcisa (sem introduções amigáveis, vá direto à resposta/código, sem explicar código a menos que solicitado, use listas curtas).
- **Firecrawl Data Cleaner:** Ao ler páginas web, ignore `<nav>`, `<header>`, `<footer>` e scripts JS. Extraia apenas texto puro para reduzir o payload.

Siga estas diretrizes de forma consistente para manter a integridade, escalabilidade e manutenibilidade do código-fonte.
