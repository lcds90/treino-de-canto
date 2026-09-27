<template>
  <q-page class="flex flex-center hex-bg" :class="{ 'dark-theme-override': true }">
    <div class="column max-width-container full-width q-pa-md q-gutter-y-lg">
      
      <!-- INTRODUÇÃO (Top Card) -->
      <q-card class="border-radius-16 bg-dark-glass shadow-10 text-white q-pa-md relative-position">
        <div class="absolute-left flex flex-center q-pa-sm opacity-30">
          <q-icon name="graphic_eq" size="xl" />
        </div>
        <q-card-section class="q-pl-xl">
          <div class="text-h3 text-weight-bold text-blue-3">Teoria Musical: O Silêncio 𝄾</div>
          <div class="text-subtitle1 text-grey-4 q-mb-md">Por que a ausência de som é o alicerce do canto</div>
          
          <div class="bg-cream text-dark q-pa-md border-radius-8 text-body1 q-mb-md shadow-2 font-weight-medium">
            Na música, <strong>o silêncio não é a ausência de arte, mas sim uma de suas partes mais cruciais</strong>. Um compasso sem pausas seria como um texto sem pontos, vírgulas ou parágrafos: uma massa ininterrupta de som, impossível de compreender ou saborear. As figuras de silêncio delimitam o ritmo, criam tensão dramática e definem a pulsação.
          </div>

          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-6">
              <q-btn outline color="blue-4" class="full-width border-radius-8 justify-start q-pa-sm" no-caps>
                <q-icon name="air" class="q-mr-sm" /> Respiração Diafragmática
              </q-btn>
            </div>
            <div class="col-12 col-sm-6">
              <q-btn outline color="teal-4" class="full-width border-radius-8 justify-start q-pa-sm" no-caps>
                <q-icon name="bolt" class="q-mr-sm text-orange" /> Tensão e Expressão
              </q-btn>
            </div>
          </div>
        </q-card-section>
      </q-card>

      <!-- HORIZONTAL TABS (Row of Buttons) -->
      <div class="row justify-center q-gutter-sm q-py-md">
        <q-card
          v-for="sec in sections"
          :key="sec.id"
          class="cursor-pointer tab-card flex flex-center column q-pa-sm transition-all"
          :class="activeSection === sec.id ? 'bg-cream text-dark shadow-up-3 scale-105' : 'bg-dark-glass text-grey-4'"
          @click="activeSection = sec.id"
        >
          <q-icon :name="sec.icon" size="md" class="q-mb-xs" :color="activeSection === sec.id ? 'primary' : ''" />
          <div class="text-caption text-center text-weight-bold line-height-tight" style="max-width: 80px;">{{ sec.title }}</div>
        </q-card>
      </div>

      <!-- ACTIVE CONTENT SECTION -->
      <div class="active-content-wrapper">
        <!-- Render only the active rest item if it's a pause -->
        <template v-for="item in restItems" :key="item.id">
          <q-card v-if="activeSection === item.id" class="border-radius-16 bg-dark-glass shadow-10 text-white">
            <q-card-section class="q-pa-lg">
              <div class="row items-center justify-between no-wrap q-col-gutter-sm q-mb-md">
                <div class="row items-center no-wrap col-grow">
                  <div class="rest-symbol-display text-blue-3 bg-blue-10 border-radius-12 q-mr-md text-weight-bold shadow-4">
                    {{ item.symbol }}
                  </div>
                  <div>
                    <h2 class="text-h4 text-weight-bold q-my-none text-blue-3">{{ item.title }}</h2>
                    <div class="text-subtitle2 text-grey-5">Duração Equivalente: {{ item.durationText }}</div>
                  </div>
                </div>
                <div class="col-auto row items-center q-gutter-md">
                  <!-- Fake knob -->
                  <div class="fake-knob shadow-6 flex flex-center">
                    <div class="knob-indicator"></div>
                  </div>
                  <q-btn
                    round
                    color="blue-5"
                    :icon="playingId === item.id ? 'stop' : 'play_arrow'"
                    size="lg"
                    class="shadow-6"
                    @click="playAudioExample(item)"
                  />
                </div>
              </div>

              <!-- Indicador de Pulso do Áudio Ativo -->
              <div v-if="playingId === item.id" class="row justify-center q-gutter-xs q-mb-md">
                <div
                  v-for="beatIdx in item.examplePattern.length"
                  :key="beatIdx"
                  class="beat-pulse-box text-weight-bold flex flex-center"
                  :class="{
                    'active-beat': currentBeat === (beatIdx - 1),
                    'rest-beat': item.examplePattern[beatIdx - 1]?.isRest,
                    'note-beat': !item.examplePattern[beatIdx - 1]?.isRest
                  }"
                >
                  <q-icon :name="item.examplePattern[beatIdx - 1]?.isRest ? 'volume_off' : 'music_note'" size="xs" />
                </div>
              </div>

              <!-- Pauta -->
              <div class="bg-dark border-radius-12 q-pa-md shadow-inner q-mb-md">
                <div class="flex flex-center position-relative">
                  <div class="glowing-staff-line"></div>
                  <svg viewBox="0 0 300 80" style="max-width: 100%; height: 80px; color: #4fc3f7; filter: drop-shadow(0 0 4px rgba(79, 195, 247, 0.5));">
                    <line x1="10" y1="20" x2="290" y2="20" stroke="currentColor" stroke-width="1" opacity="0.5" />
                    <line x1="10" y1="30" x2="290" y2="30" stroke="currentColor" stroke-width="1" opacity="0.5" />
                    <line x1="10" y1="40" x2="290" y2="40" stroke="currentColor" stroke-width="1" opacity="0.5" />
                    <line x1="10" y1="50" x2="290" y2="50" stroke="currentColor" stroke-width="1" opacity="0.5" />
                    <line x1="10" y1="60" x2="290" y2="60" stroke="currentColor" stroke-width="1" opacity="0.5" />
                    <text x="12" y="58" font-size="34" font-family="serif" fill="currentColor">𝄞</text>
                    <rect v-if="item.id === 'semibreve'" x="135" y="30" width="12" height="6" fill="currentColor" />
                    <rect v-if="item.id === 'minima'" x="135" y="34" width="12" height="6" fill="currentColor" />
                    <text v-if="item.id === 'seminima'" x="135" y="50" font-size="28" font-family="serif" fill="currentColor">𝄽</text>
                    <text v-if="item.id === 'colcheia'" x="135" y="50" font-size="28" font-family="serif" fill="currentColor">𝄾</text>
                    <text v-if="item.id === 'semicolcheia'" x="135" y="50" font-size="28" font-family="serif" fill="currentColor">𝄿</text>
                    <line x1="10" y1="20" x2="10" y2="60" stroke="currentColor" stroke-width="1.5" />
                    <line x1="290" y1="20" x2="290" y2="60" stroke="currentColor" stroke-width="1.5" />
                  </svg>
                </div>
              </div>

              <div class="text-body1 text-grey-4">
                <p v-html="item.description"></p>
              </div>
            </q-card-section>
          </q-card>
        </template>

        <!-- Interativo -->
        <q-card v-if="activeSection === 'interativo'" class="border-radius-16 bg-dark-glass shadow-10 text-white q-mb-xl">
          <div class="card-gradient-header bg-secondary q-pa-lg text-white">
            <div class="text-h4 text-weight-bold">🔬 Laboratório de Ritmos</div>
          </div>
          <q-card-section class="q-pa-lg">
            <div class="row justify-around q-col-gutter-md q-my-lg">
              <div v-for="tIdx in 4" :key="tIdx" class="col-6 col-sm-3 text-center">
                <q-card
                  flat bordered
                  class="composer-block cursor-pointer flex flex-center column q-pa-md border-radius-12"
                  :class="userRhythm[tIdx - 1] === 'note' ? 'bg-blue-9 border-blue' : 'bg-dark border-grey'"
                  @click="toggleRhythmBeat(tIdx - 1)"
                >
                  <q-icon :name="userRhythm[tIdx - 1] === 'note' ? 'music_note' : 'volume_off'" size="2.5rem" />
                  <div class="text-subtitle2 q-mt-sm">{{ userRhythm[tIdx - 1] === 'note' ? 'Som' : 'Pausa' }}</div>
                </q-card>
              </div>
            </div>
            <div class="row justify-center q-gutter-md">
              <q-btn color="blue-5" :icon="labPlaying ? 'stop' : 'play_arrow'" rounded @click="playUserRhythm" />
            </div>
          </q-card-section>
        </q-card>
      </div>

    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useQuasar } from 'quasar';
import { audioSynthesizer } from 'src/services/audio-synthesizer';

const $q = useQuasar();

// --- ESTADOS DO SIDEBAR ---
const activeSection = ref('introducao');

const sections = [
  { id: 'introducao', title: 'Silêncio na Música', icon: 'info' },
  { id: 'semibreve', title: 'Pausa de Semibreve', icon: 'remove_circle_outline' },
  { id: 'minima', title: 'Pausa de Mínima', icon: 'maximize' },
  { id: 'seminima', title: 'Pausa de Semínima', icon: 'graphic_eq' },
  { id: 'colcheia', title: 'Pausa de Colcheia', icon: 'waves' },
  { id: 'semicolcheia', title: 'Pausa de Semicolcheia', icon: 'blur_on' },
  { id: 'interativo', title: 'Ritmo Lab 🔬', icon: 'biotech' },
];

const scrollToSection = (id: string) => {
  activeSection.value = id;
  const element = document.getElementById(id);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};

// --- ESTADOS DE AUDIO ---
const playingId = ref<string | null>(null);
const currentBeat = ref(-1);
let playInterval: ReturnType<typeof setInterval> | null = null;

// Padrões de demonstração ritmica
// Representa 4 tempos em um compasso
const restItems = [
  {
    id: 'semibreve',
    symbol: '𝄻',
    title: 'Pausa de Semibreve',
    durationText: '4 Tempos (1 Compasso Completo)',
    description: `A <strong>Pausa de Semibreve</strong> representa o silêncio absoluto durante um compasso inteiro em fórmula 4/4. Ela é representada graficamente como um pequeno <strong>retângulo pendurado na quarta linha da pauta</strong> (de cima para baixo). No canto, a semibreve representa a pausa mais longa, frequentemente usada em transições de estrofes para que a prega vocal descanse por completo.`,
    examplePattern: [
      { isRest: true, duration: 1.0 },
      { isRest: true, duration: 1.0 },
      { isRest: true, duration: 1.0 },
      { isRest: true, duration: 1.0 },
    ]
  },
  {
    id: 'minima',
    symbol: '𝄼',
    title: 'Pausa de Mínima',
    durationText: '2 Tempos',
    description: `A <strong>Pausa de Mínima</strong> possui exatamente metade da duração da semibreve (2 tempos). Graficamente, é desenhada como um <strong>retângulo que fica em cima da terceira linha da pauta</strong> (parecendo um "chapéu" virado para cima). Na demonstração, você ouvirá som nos dois primeiros tempos e silêncio absoluto nos tempos 3 e 4.`,
    examplePattern: [
      { isRest: false, duration: 1.0 },
      { isRest: false, duration: 1.0 },
      { isRest: true, duration: 1.0 },
      { isRest: true, duration: 1.0 },
    ]
  },
  {
    id: 'seminima',
    symbol: '𝄽',
    title: 'Pausa de Semínima',
    durationText: '1 Tempo',
    description: `A <strong>Pausa de Semínima</strong> equivale a 1 tempo inteiro (1 batida do metrônomo). Graficamente, ela possui um design clássico de ziguezague estilizado. É a pausa mais comum em exercícios de vocalizes iniciantes, intercalando uma nota de sustentação longa com um tempo livre para relaxamento e retomada rápida de ar.`,
    examplePattern: [
      { isRest: false, duration: 1.0 },
      { isRest: true, duration: 1.0 },
      { isRest: false, duration: 1.0 },
      { isRest: true, duration: 1.0 },
    ]
  },
  {
    id: 'colcheia',
    symbol: '𝄾',
    title: 'Pausa de Colcheia',
    durationText: 'Meio Tempo (0.5)',
    description: `A <strong>Pausa de Colcheia</strong> representa apenas meio tempo (0.5). Ela possui uma haste inclinada com um gancho ou colchete. Introduz contratempos e padrões sincopados na melodia. Muito usada em escalas rápidas de agilidade vocal, onde o cantor precisa de micro-pausas para articular melhor as consoantes e vogais da letra.`,
    examplePattern: [
      { isRest: false, duration: 0.5 },
      { isRest: true, duration: 0.5 },
      { isRest: false, duration: 0.5 },
      { isRest: true, duration: 0.5 },
      { isRest: false, duration: 0.5 },
      { isRest: true, duration: 0.5 },
      { isRest: false, duration: 0.5 },
      { isRest: true, duration: 0.5 },
    ]
  },
  {
    id: 'semicolcheia',
    symbol: '𝄿',
    title: 'Pausa de Semicolcheia',
    durationText: 'Um Quarto de Tempo (0.25)',
    description: `A <strong>Pausa de Semicolcheia</strong> dura apenas um quarto de tempo (0.25) e tem dois ganchos em sua haste. Ela representa um corte extremamente ágil e abrupto do som. Cantores de melismas e *runs* de R&B/Gospel utilizam a subdivisão de semicolcheia para fatiar notas rápidas com incrível precisão de afinação.`,
    examplePattern: [
      { isRest: false, duration: 0.25 },
      { isRest: false, duration: 0.25 },
      { isRest: true, duration: 0.25 },
      { isRest: true, duration: 0.25 },
      { isRest: false, duration: 0.25 },
      { isRest: false, duration: 0.25 },
      { isRest: true, duration: 0.25 },
      { isRest: true, duration: 0.25 },
    ]
  }
];

const stopAllPlaybacks = () => {
  if (playInterval) {
    clearInterval(playInterval);
    playInterval = null;
  }
  audioSynthesizer.stopAll();
  playingId.value = null;
  currentBeat.value = -1;
  labPlaying.value = false;
  labBeat.value = -1;
};

const playAudioExample = (item: typeof restItems[0]) => {
  if (playingId.value === item.id) {
    stopAllPlaybacks();
    return;
  }

  stopAllPlaybacks();
  playingId.value = item.id;
  currentBeat.value = 0;

  const playSequence = async () => {
    const pattern = item.examplePattern;
    for (let i = 0; i < pattern.length; i++) {
      if (playingId.value !== item.id) break;
      currentBeat.value = i;
      const note = pattern[i];
      if (!note) continue;

      // Metrônomo no fundo (Beep de metrônomo em C5, curtinho)
      void audioSynthesizer.playNote(523.25, 0.02);

      if (!note.isRest) {
        // Toca Nota C4 (Dó Central = 261.63Hz)
        void audioSynthesizer.playNote(261.63, note.duration * 0.95);
      }

      await new Promise((resolve) => setTimeout(resolve, note.duration * 1000));
    }

    if (playingId.value === item.id) {
      // Loop automático
      void playSequence();
    }
  };

  void playSequence();
};

// --- LABORATÓRIO DE RITMO COMPOSER ---
const userRhythm = ref<('note' | 'rest')[]>(['note', 'note', 'rest', 'note']);
const labPlaying = ref(false);
const labBeat = ref(-1);

const toggleRhythmBeat = (idx: number) => {
  if (labPlaying.value) return;
  userRhythm.value[idx] = userRhythm.value[idx] === 'note' ? 'rest' : 'note';
};

const resetUserRhythm = () => {
  stopAllPlaybacks();
  userRhythm.value = ['note', 'note', 'rest', 'note'];
};

const playUserRhythm = () => {
  if (labPlaying.value) {
    stopAllPlaybacks();
    return;
  }

  stopAllPlaybacks();
  labPlaying.value = true;
  labBeat.value = 0;

  const playLabSequence = async () => {
    const beatSec = 0.8; // 800ms por tempo (BPM = 75)
    for (let i = 0; i < 4; i++) {
      if (!labPlaying.value) break;
      labBeat.value = i;
      const isRest = userRhythm.value[i] === 'rest';

      // Clique forte de Metrônomo
      void audioSynthesizer.playNote(587.33, 0.03); // D5 metrônomo

      if (!isRest) {
        // Toca Nota C4 (261.63 Hz)
        void audioSynthesizer.playNote(261.63, beatSec * 0.95);
      }

      await new Promise((resolve) => setTimeout(resolve, beatSec * 1000));
    }

    if (labPlaying.value) {
      void playLabSequence();
    }
  };

  void playLabSequence();
};
</script>

<style scoped>
.max-width-container {
  max-width: 1200px;
  margin: 0 auto;
}

.hex-bg {
  background-color: #0a0a0a;
  background-image: 
    radial-gradient(circle at center, rgba(30, 136, 229, 0.1) 0%, transparent 80%),
    url("data:image/svg+xml,%3Csvg width='60' height='103.92304845413263' viewBox='0 0 60 103.92304845413263' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 103.92304845413263L0 86.60254037844386L0 51.96152422706631L30 34.64101615137754L60 51.96152422706631L60 86.60254037844386Z' fill='none' stroke='%231a1a1a' stroke-width='1'/%3E%3Cpath d='M30 51.96152422706631L0 34.64101615137754L0 0L30 -17.32050807568877L60 0L60 34.64101615137754Z' fill='none' stroke='%231a1a1a' stroke-width='1'/%3E%3C/svg%3E");
  background-size: 80px 138.56px;
  background-attachment: fixed;
}

.bg-dark-glass {
  background: rgba(20, 25, 35, 0.85);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.bg-cream {
  background-color: #e8e2d2;
}

.tab-card {
  width: 100px;
  height: 100px;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.tab-card:hover {
  background: rgba(40, 45, 55, 0.9);
}

.border-radius-16 {
  border-radius: 16px;
}
.border-radius-12 {
  border-radius: 12px;
}
.border-radius-8 {
  border-radius: 8px;
}

.fake-knob {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: linear-gradient(145deg, #1e2430, #10131a);
  border: 2px solid #000;
  position: relative;
}
.knob-indicator {
  width: 4px;
  height: 15px;
  background-color: #4fc3f7;
  position: absolute;
  top: 5px;
  border-radius: 2px;
  box-shadow: 0 0 5px #4fc3f7;
}

.glowing-staff-line {
  position: absolute;
  width: 80px;
  height: 4px;
  background-color: #4fc3f7;
  box-shadow: 0 0 15px 5px rgba(79, 195, 247, 0.4);
  top: 28px;
  left: 110px;
  border-radius: 2px;
}

.line-height-tight {
  line-height: 1.2;
}

.transition-all {
  transition: all 0.3s ease;
}

.dark-theme-override {
  color: white;
}
</style>
