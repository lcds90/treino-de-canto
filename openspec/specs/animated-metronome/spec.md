# animated-metronome Specification

## Purpose
Esta especificação define o visualizador mecânico clássico e interativo do metrônomo da aplicação, garantindo uma física e animação realistas sincronizadas com o tempo de prática e áudio.
## Requirements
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

#### Scenario: Movimento Físico do Pêndulo
- **WHEN** o metrônomo estiver ativo no Modo Execução
- **THEN** a haste do pêndulo SHALL oscilar lateralmente em sincronia com as batidas de áudio, alternando a direção a cada batida com uma desaceleração harmônica (`ease: "sine.inOut"`) via GSAP.

#### Scenario: Ajuste Dinâmico do Peso Deslizante (BPM)
- **WHEN** o usuário alterar o valor do BPM no Modo Configuração
- **THEN** a posição vertical do peso metálico na haste do pêndulo SHALL se deslocar fisicamente em tempo real (para cima com BPMs mais baixos, para baixo com BPMs mais altos).

#### Scenario: Efeito de Brilho de Batida (Flash)
- **WHEN** ocorrer o acionamento de uma batida de áudio
- **THEN** a placa frontal do metrônomo SHALL emitir um flash luminoso de cor (usando a cor primária do tema Quasar), desvanecendo rapidamente. O flash SHALL ser mais brilhante e perceptível no tempo forte (Beat 0).

#### Scenario: Parada e Centralização Suave
- **WHEN** a execução do metrônomo for interrompida (Pause, Stop ou Conclusão)
- **THEN** a haste do pêndulo SHALL desacelerar e parar suavemente na posição vertical de repouso (0 graus) via GSAP.

