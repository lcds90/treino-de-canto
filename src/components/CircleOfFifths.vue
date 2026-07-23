<template>
  <div class="circle-of-fifths-container column items-center q-pa-md">
    <div class="text-caption text-grey-4 q-mb-sm text-center">
      {{ $t('composition.circleDescription') || 'Selecione acordes baseados nas relações harmônicas do Círculo de Quintas.' }}
    </div>

    <!-- Seletor de Tipo / Extensão do Acorde -->
    <div class="q-mb-md row items-center justify-center q-gutter-sm full-width" style="max-width: 320px;">
      <q-radio v-model="chordMode" val="triad" :label="$t('composition.modeTriad')" dark dense color="secondary" class="text-caption my-radio" />
      <q-radio v-model="chordMode" val="7th" :label="$t('composition.mode7th')" dark dense color="secondary" class="text-caption my-radio" />
      <q-radio v-model="chordMode" val="9th" :label="$t('composition.mode9th')" dark dense color="secondary" class="text-caption my-radio" />
      <q-radio v-model="chordMode" val="11th" :label="$t('composition.mode11th')" dark dense color="secondary" class="text-caption my-radio" />
      <q-radio v-model="chordMode" val="dim" :label="$t('composition.modeDim')" dark dense color="secondary" class="text-caption my-radio" />
    </div>
    
    <svg width="300" height="300" viewBox="0 0 300 300" class="circle-svg">
      <!-- Fundo do círculo -->
      <circle cx="150" cy="150" r="135" fill="rgba(25, 25, 35, 0.85)" stroke="rgba(255,255,255,0.08)" stroke-width="2" />
      
      <!-- Círculos divisores concêntricos -->
      <circle cx="150" cy="150" r="95" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1.5" />
      <circle cx="150" cy="150" r="55" fill="#13131b" stroke="rgba(255,255,255,0.1)" stroke-width="1.5" />

      <!-- Linhas divisoras de radianos -->
      <line 
        v-for="i in 12" 
        :key="'line-' + i" 
        :x1="150 + 55 * Math.cos((i * 30 - 15 - 90) * Math.PI / 180)" 
        :y1="150 + 55 * Math.sin((i * 30 - 15 - 90) * Math.PI / 180)" 
        :x2="150 + 135 * Math.cos((i * 30 - 15 - 90) * Math.PI / 180)" 
        :y2="150 + 135 * Math.sin((i * 30 - 15 - 90) * Math.PI / 180)" 
        stroke="rgba(255,255,255,0.06)" 
        stroke-width="1" 
      />

      <!-- Segmentos interativos Major (Anel Externo) -->
      <g 
        v-for="(chord, idx) in majorChords" 
        :key="'maj-g-' + chord" 
        class="chord-segment major-segment"
        @click="selectChord(chord)"
      >
        <path 
          :d="getSegmentPath(idx, 95, 135)" 
          class="segment-path" 
        />
        <text 
          :x="150 + 115 * Math.cos((idx * 30 - 90) * Math.PI / 180)" 
          :y="150 + 115 * Math.sin((idx * 30 - 90) * Math.PI / 180) + 5" 
          text-anchor="middle" 
          class="chord-text major"
        >
          {{ getDisplayChordLabel(chord) }}
        </text>
      </g>

      <!-- Segmentos interativos Minor (Anel Interno) -->
      <g 
        v-for="(chord, idx) in minorChords" 
        :key="'min-g-' + chord" 
        class="chord-segment minor-segment"
        @click="selectChord(chord)"
      >
        <path 
          :d="getSegmentPath(idx, 55, 95)" 
          class="segment-path" 
        />
        <text 
          :x="150 + 75 * Math.cos((idx * 30 - 90) * Math.PI / 180)" 
          :y="150 + 75 * Math.sin((idx * 30 - 90) * Math.PI / 180) + 4" 
          text-anchor="middle" 
          class="chord-text minor"
        >
          {{ getDisplayChordLabel(chord) }}
        </text>
      </g>

      <!-- Centro Decorativo -->
      <circle cx="150" cy="150" r="28" fill="rgba(38, 166, 154, 0.15)" stroke="rgba(38, 166, 154, 0.4)" stroke-width="1.5" />
      <text x="150" y="154" text-anchor="middle" class="center-text text-weight-bold" fill="#26a69a">5ths</text>
    </svg>

    <!-- Seletor Rápido Alternativo (Grid de Acordes Úteis) -->
    <div class="q-mt-sm full-width text-center">
      <div class="text-caption text-grey-4 text-weight-bold q-mb-xs">
        {{ activeKey ? $t('composition.harmonicFieldChords', { key: activeKey }) : $t('composition.harmonicFieldChordsFallback') }}
      </div>
      <div class="row q-col-gutter-xs justify-center" style="max-width: 290px; margin: 0 auto;">
        <div v-for="chord in quickChords" :key="'quick-' + chord" class="col-3">
          <q-btn 
            dense 
            outline 
            color="secondary" 
            :label="getDisplayChordLabel(chord)" 
            class="full-width text-caption text-weight-bold btn-chord"
            @click="selectChord(chord)" 
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useCompositionStore } from 'src/stores/composition-store';
import { getHarmonicFieldChords } from 'src/services/chord-synthesizer';

const emit = defineEmits<{
  (e: 'select', chord: string): void;
}>();

const store = useCompositionStore();
const activeKey = computed(() => store.activeComposition?.key || '');

const majorChords = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'];
const minorChords = ['Am', 'Em', 'Bm', 'F#m', 'C#m', 'G#m', 'D#m', 'Bbm', 'Fm', 'Cm', 'Gm', 'Dm'];

// Acordes do campo harmônico baseados no tom selecionado
const quickChords = computed(() => {
  return getHarmonicFieldChords(activeKey.value);
});

const chordMode = ref('triad');

// Retorna a string do acorde com base nas extensões selecionadas
const getChordString = (baseChord: string): string => {
  const isMinor = baseChord.endsWith('m');
  const root = isMinor ? baseChord.slice(0, -1) : baseChord;
  
  if (chordMode.value === '7th') {
    return isMinor ? `${baseChord}7` : `${baseChord}7M`;
  } else if (chordMode.value === '9th') {
    return `${baseChord}9`;
  } else if (chordMode.value === '11th') {
    return `${baseChord}11`;
  } else if (chordMode.value === 'dim') {
    return isMinor ? `${root}m7b5` : `${root}dim`;
  }
  return baseChord;
};

// Retorna uma versão curta para exibição limpa no círculo SVG
const getDisplayChordLabel = (baseChord: string): string => {
  const isMinor = baseChord.endsWith('m');
  const root = isMinor ? baseChord.slice(0, -1) : baseChord;
  
  if (chordMode.value === '7th') {
    return isMinor ? `${root}m7` : `${root}7M`;
  } else if (chordMode.value === '9th') {
    return `${root}9`;
  } else if (chordMode.value === '11th') {
    return `${root}11`;
  } else if (chordMode.value === 'dim') {
    return isMinor ? `${root}ø` : `${root}°`; // Simbolos musicais limpos para espaço curto
  }
  return baseChord;
};

const selectChord = (chord: string) => {
  emit('select', getChordString(chord));
};

const getSegmentPath = (index: number, r1: number, r2: number): string => {
  const startAngle = (index * 30 - 15 - 90) * Math.PI / 180;
  const endAngle = (index * 30 + 15 - 90) * Math.PI / 180;
  
  const x1_inner = 150 + r1 * Math.cos(startAngle);
  const y1_inner = 150 + r1 * Math.sin(startAngle);
  const x2_inner = 150 + r1 * Math.cos(endAngle);
  const y2_inner = 150 + r1 * Math.sin(endAngle);
  
  const x1_outer = 150 + r2 * Math.cos(startAngle);
  const y1_outer = 150 + r2 * Math.sin(startAngle);
  const x2_outer = 150 + r2 * Math.cos(endAngle);
  const y2_outer = 150 + r2 * Math.sin(endAngle);
  
  return `M ${x1_inner} ${y1_inner} 
          L ${x1_outer} ${y1_outer} 
          A ${r2} ${r2} 0 0 1 ${x2_outer} ${y2_outer} 
          L ${x2_inner} ${y2_inner} 
          A ${r1} ${r1} 0 0 0 ${x1_inner} ${y1_inner} Z`;
};
</script>

<style scoped>
.circle-of-fifths-container {
  background: transparent;
}

.circle-svg {
  filter: drop-shadow(0 4px 15px rgba(0,0,0,0.5));
}

.chord-segment {
  cursor: pointer;
}

.segment-path {
  fill: rgba(255, 255, 255, 0.02);
  stroke: transparent;
  transition: fill 0.2s, stroke 0.2s;
}

.chord-segment:hover .segment-path {
  fill: rgba(38, 166, 154, 0.2);
  stroke: rgba(38, 166, 154, 0.4);
}

.chord-text {
  font-family: 'Outfit', sans-serif;
  font-weight: 850;
  pointer-events: none;
  transition: fill 0.2s, font-size 0.2s;
}

.chord-text.major {
  font-size: 13px;
  fill: #e4e4e7;
}

.chord-text.minor {
  font-size: 10px;
  fill: #a1a1aa;
}

.chord-segment:hover .chord-text.major {
  fill: #26a69a;
  font-size: 14px;
}

.chord-segment:hover .chord-text.minor {
  fill: #26a69a;
  font-size: 11px;
}

.center-text {
  font-family: 'Outfit', sans-serif;
  font-size: 11px;
  letter-spacing: 0.5px;
  pointer-events: none;
}

.btn-chord {
  border-radius: 6px;
  text-transform: none;
  background: rgba(38, 166, 154, 0.04);
}

.my-radio :deep(.q-radio__label) {
  font-size: 11px;
  padding-left: 4px;
}
</style>
