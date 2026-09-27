## REMOVED Requirements

### Requirement: Troca Rápida de Idioma na Navbar
**Reason**: Simplificação da UI para mover configurações de idioma para o painel de conta.
**Migration**: O usuário deve acessar "Minha conta" > "Configurações" para alterar o idioma.

## MODIFIED Requirements

### Requirement: Traduções Focadas em Canto
O sistema SHALL prover as traduções com contexto generalizado de "Rotina musical" ao invés de estritamente "Canto".

#### Scenario: Renderização de Textos Globais
- **WHEN** o app for carregado
- **THEN** os textos e chaves de tradução devem exibir "Rotina musical" (ou equivalentes genéricos de prática) em vez de focar apenas no canto
