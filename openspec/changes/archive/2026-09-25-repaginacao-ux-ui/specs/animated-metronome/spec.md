## MODIFIED Requirements

### Requirement: Feedback Visual de Metrônomo Mecânico Tradicional
O sistema SHALL exibir no Modo Execução a representação visual de um metrônomo mecânico com o novo layout otimizado que preenche melhor o espaço vazio da tela.

**Referência de Layout (Metrônomo):**
![Metronomo 1](https://github.com/user-attachments/assets/02835dfe-7904-4e02-b4dc-bb017da5d346)
![Metronomo 2](https://github.com/user-attachments/assets/0863c50f-b687-4035-91a7-77478e67739a)

#### Scenario: Renderização do Metrônomo Otimizado
- **WHEN** o metrônomo estiver ativo no Modo Execução
- **THEN** o layout renderizado deve utilizar proporções ajustadas que cobrem áreas de sobra na tela (espaço útil).

```mermaid
flowchart LR
    A[Modo Execução] --> B[Renderizar Layout Expandido]
    B --> C[Iniciar Oscilação]
```
