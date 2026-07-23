<template>
  <div class="song-global-player q-pa-md bg-dark-card border-translucent rounded-borders q-mb-md">
    <!-- Controles do Player e Seletores -->
    <div class="row items-center justify-between q-col-gutter-sm q-mb-sm">
      <div class="row items-center q-gutter-x-md col-12 col-sm-auto">
        <q-btn
          round
          :color="isPlaying ? 'red-5' : 'secondary'"
          :icon="isPlaying ? 'stop' : 'play_arrow'"
          size="md"
          @click="togglePlay"
        >
          <q-tooltip>{{ isPlaying ? $t('composition.stopGlobalTooltip') : $t('composition.playGlobalTooltip') }}</q-tooltip>
        </q-btn>
        <div>
          <div class="text-subtitle2 text-weight-bold text-white">{{ $t('composition.songPlayerTitle') }}</div>
          <div class="text-caption text-weight-bold active-chord-label" :style="activeLabelStyle">
            {{ isPlaying ? activeChordLabel : '—' }}
          </div>
        </div>
      </div>

      <!-- Seletor de Tom e BPM -->
      <div class="row items-center q-gutter-x-md col-12 col-sm-auto justify-end">
        <!-- Seleção de Tom -->
        <div class="row items-center no-wrap q-gutter-x-xs">
          <span class="text-caption text-grey-5 text-nowrap">{{ $t('composition.songKeyLabel') }}:</span>
          <q-btn
            dense
            outline
            color="secondary"
            class="text-weight-bold font-outfit q-px-sm"
            style="font-size: 11px; text-transform: none; min-height: 32px;"
            icon="music_note"
            @click="openKeyModal"
          >
            {{ getLocalizedKeyLabel(store.activeComposition?.key || '') || '—' }}
          </q-btn>
        </div>

        <!-- BPM Global Editar -->
        <div class="text-caption text-grey-4 text-weight-bold row items-center cursor-pointer">
          <q-icon name="speed" size="sm" class="q-mr-xs text-secondary" />
          <span>{{ activeBpm }} BPM</span>
          <q-tooltip>{{ $t('composition.editGlobalBpmTooltip') || 'Clique para editar o BPM global da música' }}</q-tooltip>
          <q-popup-edit 
            :model-value="store.activeComposition?.bpm || activeBpm" 
            @update:model-value="changeGlobalBpm" 
            auto-save 
            v-slot="scope" 
            buttons
            :label-set="$t('composition.apply')"
            :label-cancel="$t('composition.cancel')"
            style="min-width: 220px;"
          >
            <div class="row items-center no-wrap q-gutter-x-sm q-py-xs">
              <q-slider 
                v-model="scope.value" 
                :min="40" 
                :max="240" 
                :step="1" 
                label 
                color="secondary" 
                dark 
                class="col"
                style="min-width: 150px;"
              />
              <span class="text-caption text-weight-bold text-white text-right" style="min-width: 24px;">{{ scope.value }}</span>
            </div>
          </q-popup-edit>
        </div>
      </div>
    </div>

    <!-- Timeline do Player -->
    <div v-if="totalBeats > 0" class="timeline-container relative-position">
      <div class="row no-wrap items-stretch timeline-bar rounded-borders overflow-hidden">
        <div
          v-for="(sec, sIdx) in parsedSections"
          :key="sec.id"
          class="timeline-section-block column justify-center relative-position"
          :style="{
            width: (sec.totalBeats / totalBeats) * 100 + '%',
            background: getColorForSection(sec.type) + '12',
            borderRight: '1px solid rgba(255, 255, 255, 0.08)'
          }"
        >
          <!-- Nome da Seção no topo -->
          <div class="text-center text-weight-bold text-caption text-grey-3 section-name-label q-pb-xs">
            {{ sec.name }}
          </div>

          <!-- Grid de Acordes dentro da Seção -->
          <div class="row no-wrap items-center justify-around full-width q-px-xs">
            <div
              v-for="(chord, cIdx) in sec.chords"
              :key="cIdx"
              class="timeline-chord-cell text-center"
              :style="{ width: (chord.duration / sec.totalBeats) * 100 + '%' }"
              :class="{
                'active-playing-chord': isChordPlaying(sIdx, cIdx)
              }"
            >
              <div class="chord-name text-caption text-weight-bold">{{ chord.chord }}</div>
              <div class="chord-duration">{{ chord.duration }}t</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="text-center text-caption text-grey-5 q-py-sm">
      Adicione acordes nas seções da música para ver a timeline e poder reproduzir.
    </div>

    <!-- Modal de Tom da Música e Notas da Escala -->
    <q-dialog v-model="showKeyModal" backdrop-filter="blur(4px)">
      <q-card class="bg-dark-card text-white border-translucent" style="width: 420px; max-width: 90vw; border-radius: 12px;">
        <q-card-section class="row items-center q-pb-none">
          <div class="text-subtitle1 text-weight-bold row items-center">
            <q-icon name="music_note" color="secondary" class="q-mr-sm" size="sm" />
            {{ $t('composition.songKeyModalTitle') }}
          </div>
          <q-space />
          <q-btn icon="close" flat round dense v-close-popup class="text-grey-5" />
        </q-card-section>

        <q-card-section class="q-pt-md column q-gutter-y-md">
          <!-- Dropdown Select do Tom -->
          <div class="column q-gutter-y-xs">
            <span class="text-caption text-grey-4 text-weight-bold">{{ $t('composition.selectKeyLabel') }}:</span>
            <q-select
              v-model="tempSelectedKey"
              :options="keyOptions"
              dense
              filled
              dark
              color="secondary"
              emit-value
              map-options
              class="key-select full-width"
              style="font-size: 13px;"
            />
          </div>

          <!-- Notas da Escala -->
          <div v-if="tempSelectedKey" class="column q-gutter-y-xs">
            <span class="text-caption text-grey-4 text-weight-bold q-py-sm">{{ $t('composition.scaleNotesModalLabel') }}:</span>
            <div class="q-pa-md rounded-borders bg-dark-secondary row items-center justify-center q-gutter-sm">
              <q-badge
                v-for="note in tempScaleNotes"
                :key="note"
                color="secondary"
                text-color="dark"
                class="text-weight-bold px-sm font-outfit"
                style="font-size: 13px; padding: 4px 10px;"
              >
                {{ note }}
              </q-badge>
            </div>
          </div>
        </q-card-section>

        <q-card-actions align="right" class="q-px-md q-pb-md">
          <q-btn flat :label="$t('composition.cancel')" color="grey-5" v-close-popup />
          <q-btn unevaluated :label="$t('composition.apply')" color="secondary" text-color="dark" class="text-weight-bold" @click="confirmKey" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onUnmounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { useCompositionStore } from 'src/stores/composition-store';
import { chordSynthesizer, getScaleNotes, type PlaybackItem } from 'src/services/chord-synthesizer';
import type { ChordSequenceItem } from 'src/components/models';

const store = useCompositionStore();
const { t } = useI18n();
const isPlaying = ref(false);
const activeItem = ref<PlaybackItem | null>(null);

// Opções dinâmicas de Tom (Key) localizadas
const keyOptions = computed(() => [
  // Maiores
  { label: 'C ' + t('composition.major'), value: 'C Major' },
  { label: 'C# ' + t('composition.major'), value: 'C# Major' },
  { label: 'D ' + t('composition.major'), value: 'D Major' },
  { label: 'Eb ' + t('composition.major'), value: 'Eb Major' },
  { label: 'E ' + t('composition.major'), value: 'E Major' },
  { label: 'F ' + t('composition.major'), value: 'F Major' },
  { label: 'F# ' + t('composition.major'), value: 'F# Major' },
  { label: 'G ' + t('composition.major'), value: 'G Major' },
  { label: 'Ab ' + t('composition.major'), value: 'Ab Major' },
  { label: 'A ' + t('composition.major'), value: 'A Major' },
  { label: 'Bb ' + t('composition.major'), value: 'Bb Major' },
  { label: 'B ' + t('composition.major'), value: 'B Major' },
  // Menores
  { label: 'A ' + t('composition.minor'), value: 'A Minor' },
  { label: 'E ' + t('composition.minor'), value: 'E Minor' },
  { label: 'B ' + t('composition.minor'), value: 'B Minor' },
  { label: 'F# ' + t('composition.minor'), value: 'F# Minor' },
  { label: 'C# ' + t('composition.minor'), value: 'C# Minor' },
  { label: 'G# ' + t('composition.minor'), value: 'G# Minor' },
  { label: 'D# ' + t('composition.minor'), value: 'D# Minor' },
  { label: 'Bb ' + t('composition.minor'), value: 'Bb Minor' },
  { label: 'F ' + t('composition.minor'), value: 'F Minor' },
  { label: 'C ' + t('composition.minor'), value: 'C Minor' },
  { label: 'G ' + t('composition.minor'), value: 'G Minor' },
  { label: 'D ' + t('composition.minor'), value: 'D Minor' },
]);

const showKeyModal = ref(false);
const tempSelectedKey = ref('');

const openKeyModal = () => {
  tempSelectedKey.value = store.activeComposition?.key || 'C Major';
  showKeyModal.value = true;
};

const confirmKey = () => {
  store.updateCompositionKey(tempSelectedKey.value);
  showKeyModal.value = false;
};

const getLocalizedKeyLabel = (keyVal: string) => {
  const opt = keyOptions.value.find((o) => o.value === keyVal);
  return opt ? opt.label : keyVal;
};

const tempScaleNotes = computed(() => {
  if (!tempSelectedKey.value) return [];
  return getScaleNotes(tempSelectedKey.value);
});

// Parse das seções com acordes válidos
interface ParsedSection {
  id: string;
  type: string;
  name: string;
  chords: ChordSequenceItem[];
  totalBeats: number;
  bpm: number;
}

const parsedSections = computed<ParsedSection[]>(() => {
  if (!store.activeComposition) return [];
  const globalBpm = store.activeComposition.bpm || 120;

  return store.activeComposition.sections.map((sec) => {
    let chords: ChordSequenceItem[] = [];
    if (sec.chordProgression) {
      try {
        const parsed = JSON.parse(sec.chordProgression) as ChordSequenceItem[];
        if (Array.isArray(parsed)) chords = parsed;
      } catch {
        chords = [{ chord: sec.chordProgression, duration: 4 }];
      }
    }

    const totalBeats = chords.reduce((acc, c) => acc + c.duration, 0);
    const struct = store.activeComposition?.structures?.find((s) => s.id === sec.type);
    const name = struct ? struct.name : sec.type;
    const bpm = sec.customBpm && sec.bpm ? sec.bpm : globalBpm;

    return {
      id: sec.id,
      type: sec.type,
      name,
      chords,
      totalBeats,
      bpm
    };
  }).filter((s) => s.totalBeats > 0);
});

const totalBeats = computed(() => {
  return parsedSections.value.reduce((acc, s) => acc + s.totalBeats, 0);
});

const playbackItems = computed<PlaybackItem[]>(() => {
  const items: PlaybackItem[] = [];

  parsedSections.value.forEach((sec, secIdx) => {
    sec.chords.forEach((chord, chordIdx) => {
      items.push({
        sectionId: sec.id,
        sectionIndex: secIdx,
        sectionType: sec.type,
        chordIndex: chordIdx,
        chord: chord.chord,
        duration: chord.duration,
        bpm: sec.bpm
      });
    });
  });

  return items;
});

const togglePlay = () => {
  if (isPlaying.value) {
    stopPlayback();
  } else {
    startPlayback();
  }
};

const startPlayback = () => {
  if (playbackItems.value.length === 0) return;
  isPlaying.value = true;

  chordSynthesizer.onStep((item) => {
    activeItem.value = item;
  });

  chordSynthesizer.onFinished(() => {
    isPlaying.value = false;
    activeItem.value = null;
  });

  void chordSynthesizer.playSong(playbackItems.value);
};

const stopPlayback = () => {
  isPlaying.value = false;
  activeItem.value = null;
  chordSynthesizer.stop();
};

onUnmounted(() => {
  stopPlayback();
});

const isChordPlaying = (secIdx: number, chordIdx: number) => {
  if (!isPlaying.value || !activeItem.value) return false;
  return activeItem.value.sectionIndex === secIdx && activeItem.value.chordIndex === chordIdx;
};

const activeChordLabel = computed(() => {
  if (!isPlaying.value || !activeItem.value) return '';
  const struct = store.activeComposition?.structures?.find((s) => s.id === activeItem.value?.sectionType);
  const sectionName = struct ? struct.name : activeItem.value?.sectionType;
  return `${sectionName} — ${activeItem.value.chord}`;
});

const activeLabelStyle = computed(() => {
  if (!isPlaying.value || !activeItem.value) return { color: '#a1a1aa' };
  const color = getColorForSection(activeItem.value.sectionType);
  return { color };
});

const activeBpm = computed(() => {
  if (isPlaying.value && activeItem.value) {
    return activeItem.value.bpm;
  }
  if (store.activeComposition?.bpm) {
    return store.activeComposition.bpm;
  }
  const firstSec = parsedSections.value[0];
  if (firstSec) {
    return firstSec.bpm;
  }
  return 120;
});

const changeGlobalBpm = (val: number) => {
  const cleanBpm = Math.max(20, Math.min(300, val || 120));
  store.updateCompositionBpm(cleanBpm);
};

const getColorForSection = (type: string) => {
  if (store.activeComposition?.colorMap) {
    return store.activeComposition.colorMap[type] || '#78909c';
  }
  return '#78909c';
};
</script>

<style scoped>
.song-global-player {
  background: rgba(20, 20, 28, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 12px;
}

.active-chord-label {
  font-size: 15px;
  font-family: 'Outfit', sans-serif;
  letter-spacing: 0.5px;
  transition: color 0.2s;
}

.timeline-container {
  width: 100%;
}

.timeline-bar {
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.06);
  height: 64px;
}

.timeline-section-block {
  padding: 6px 0;
  transition: background-color 0.2s;
  height: 100%;
}

.section-name-label {
  font-size: 10px;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.timeline-chord-cell {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.04);
  border-radius: 4px;
  padding: 2px 0;
  margin: 0 2px;
  height: 32px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  transition: all 0.25s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.timeline-chord-cell .chord-name {
  color: #d4d4d8;
  line-height: 1.1;
  font-size: 11px;
}

.timeline-chord-cell .chord-duration {
  font-size: 8px;
  color: #71717a;
  line-height: 1;
}

.timeline-chord-cell.active-playing-chord {
  background: rgba(38, 166, 154, 0.3) !important;
  border-color: #26a69a !important;
  box-shadow: 0 0 10px rgba(38, 166, 154, 0.4);
  transform: scale(1.05);
  z-index: 2;
}

.timeline-chord-cell.active-playing-chord .chord-name {
  color: #ffffff;
  font-size: 12px;
}

.scale-notes-bar {
  border: 1px solid rgba(255, 255, 255, 0.04);
}

.bg-dark-secondary {
  background: rgba(10, 10, 15, 0.4);
}

.key-select :deep(.q-field__native),
.key-select :deep(.q-field__input) {
  color: #ffffff !important;
  font-weight: bold;
}
.key-select :deep(.q-field__control) {
  height: 32px;
  min-height: 32px;
}
.key-select :deep(.q-field__marginal) {
  height: 32px;
}
</style>
