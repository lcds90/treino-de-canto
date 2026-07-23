<template>
  <q-card class="section-block" :style="cardStyle">
    <!-- ── HEADER (drag handle + tipo clicável + collapse) ── -->
    <q-card-section
      class="section-header row items-center q-py-sm q-px-md text-white no-wrap"
      :style="headerStyle"
      style="cursor: pointer;"
      @click="collapsed = !collapsed"
    >
      <!-- Drag handle -->
      <q-icon name="drag_indicator" class="drag-handle q-mr-sm" size="sm" @click.stop />

      <!-- Tipo da seção - clicável para editar via popup -->
      <q-chip
        dense
        square
        color="white"
        text-color="dark"
        class="text-weight-bolder q-mr-sm cursor-pointer type-chip"
        clickable
        @click.stop
      >
        {{ section.type }}
        <q-popup-edit
          :model-value="section.type"
          @update:model-value="updateType"
          :title="$t('composition.editTypeTitle')"
          auto-save
          v-slot="scope"
          buttons
          label-set="Ok"
          :label-cancel="$t('composition.cancel')"
        >
          <q-select
            v-model="scope.value"
            :options="sectionTypeOptions"
            dense
            filled
            dark
            color="secondary"
            emit-value
            map-options
            style="min-width: 200px;"
          />
        </q-popup-edit>
        <q-tooltip>{{ $t('composition.clickToEditType') }}</q-tooltip>
      </q-chip>

      <!-- Nome legível -->
      <div class="text-subtitle2 text-weight-bold">
        {{ $t('composition.sectionNumber', { num: index + 1, type: sectionTypeName }) }}
      </div>

      <q-space />

      <!-- Botão collapse -->
      <q-btn
        flat round dense
        :icon="collapsed ? 'expand_more' : 'expand_less'"
        color="white"
        size="sm"
        class="q-mr-xs"
        @click.stop="collapsed = !collapsed"
      >
        <q-tooltip>{{ collapsed ? $t('composition.expand') : $t('composition.collapse') }}</q-tooltip>
      </q-btn>

      <!-- Deletar -->
      <q-btn flat round dense icon="delete" color="white" size="sm" @click.stop="handleDelete" />
    </q-card-section>

    <!-- ── CONTEÚDO (colapsável) ── -->
    <transition name="collapse">
      <div v-show="!collapsed">
        <q-card-section class="q-pa-md">

          <!-- Sequenciador de Acordes -->
          <div class="chord-sequencer-section q-mb-md q-pa-sm bg-dark-secondary rounded-borders">
            <!-- Cabeçalho e BPM -->
            <div class="row items-center q-col-gutter-sm q-mb-xs">
              <div class="col-12 col-sm-6 row items-center q-gutter-x-sm">
                <q-btn
                  round flat dense
                  :icon="isPlayingLocal ? 'stop' : 'play_arrow'"
                  :color="isPlayingLocal ? 'red' : 'secondary'"
                  size="md"
                  @click.stop="playLocal"
                >
                  <q-tooltip>{{ isPlayingLocal ? $t('composition.stopChordsTooltip') : $t('composition.playChordsTooltip') }}</q-tooltip>
                </q-btn>

                <div class="text-caption text-grey-4 text-weight-bold">
                  {{ $t('composition.chordSequencerTitle') }}
                </div>
              </div>

              <div class="col-12 col-sm-7 row items-center no-wrap q-gutter-x-sm">
                <!-- Checkbox Custom BPM -->
                <q-checkbox 
                  :model-value="props.section.customBpm || false" 
                  @update:model-value="(val) => store.updateSectionCustomBpm(props.section.id, Boolean(val))" 
                  dense 
                  dark 
                  color="secondary" 
                  class="q-mr-xs"
                >
                  <q-tooltip>{{ $t('composition.customBpmTooltip') || 'Habilitar BPM customizado para esta seção' }}</q-tooltip>
                </q-checkbox>

                <span class="text-caption text-grey-5 text-nowrap">{{ $t('composition.chordBpmLabel') }}:</span>
                
                <q-slider
                  v-if="props.section.customBpm"
                  :model-value="props.section.bpm || store.activeComposition?.bpm || 120"
                  @update:model-value="updateBpm"
                  :min="40"
                  :max="240"
                  :step="1"
                  label
                  color="secondary"
                  dark
                  class="col"
                />
                <div v-else class="col text-grey-5 text-caption text-weight-bold q-px-sm">
                  {{ store.activeComposition?.bpm || 120 }} BPM ({{ $t('composition.globalBpmBadge') || 'Global' }})
                </div>
                
                <span v-if="props.section.customBpm" class="text-caption text-weight-bold text-white q-ml-xs">
                  {{ props.section.bpm || store.activeComposition?.bpm || 120 }}
                </span>
              </div>
            </div>

            <!-- Listagem de Cards de Acordes (Draggable) -->
            <draggable
              v-model="chordsList"
              item-key="idx"
              group="chords"
              :animation="200"
              class="row items-center q-gutter-sm q-mb-sm no-wrap overflow-auto q-py-xs"
              style="min-height: 80px;"
            >
              <template #item="{ element, index: idx }">
                <div
                  class="chord-card text-center column justify-between relative-position"
                  :class="{ 'active-playing': activePlayingChordIndex === idx }"
                  style="cursor: grab;"
                >
                  <!-- Visual Sheet Music / Pauta Musical no Fundo -->
                  <div class="music-stave-lines">
                    <div class="stave-line"></div>
                    <div class="stave-line"></div>
                    <div class="stave-line"></div>
                  </div>

                  <!-- Ícone de Nota Musical no fundo -->
                  <q-icon name="music_note" class="stave-note-icon" size="sm" />

                  <!-- Acorde -->
                  <div class="text-subtitle2 text-weight-bold cursor-pointer q-pt-xs text-white z-top">
                    {{ element.chord }}
                    <q-popup-edit :model-value="element.chord" @update:model-value="(val) => updateChordName(idx, String(val))" auto-save v-slot="scope" buttons :label-set="$t('composition.apply')" :label-cancel="$t('composition.cancel')">
                      <q-input v-model="scope.value" dense filled dark autofocus />
                    </q-popup-edit>
                  </div>

                  <!-- Duração (tempos) -->
                  <div class="text-caption text-grey-4 cursor-pointer q-pb-xs z-top">
                    {{ element.duration }}t
                    <q-popup-edit :model-value="element.duration" @update:model-value="(val) => updateChordDuration(idx, Number(val))" auto-save v-slot="scope" buttons :label-set="$t('composition.apply')" :label-cancel="$t('composition.cancel')">
                      <q-input v-model.number="scope.value" type="number" dense filled dark autofocus />
                    </q-popup-edit>
                  </div>

                  <!-- Botão deletar acorde (SEMPRE VISÍVEL) -->
                  <q-btn
                    flat round dense
                    icon="close"
                    color="red-4"
                    size="xs"
                    class="absolute-top-right delete-chord-btn always-visible"
                    @click.stop="removeChord(idx)"
                  />
                </div>
              </template>

              <template #footer>
                <!-- Botão adicionar acorde (com Círculo de Quintas) -->
                <q-btn outline color="secondary" icon="add" class="add-chord-card" padding="0" style="height: 52px; width: 52px; min-width: 52px; margin-left: 8px;">
                  <q-menu anchor="bottom left" self="top left" class="bg-dark-card border-translucent">
                    <CircleOfFifths @select="addChord" />
                  </q-menu>
                </q-btn>
              </template>
            </draggable>
          </div>

          <!-- Navegação de Versões -->
          <div class="version-navigator row items-center justify-between q-pa-sm q-mb-md bg-dark-secondary rounded-borders">
            <div class="row items-center q-gutter-xs">
              <q-btn flat round dense icon="keyboard_arrow_left" color="grey-4"
                :disabled="activeVersionIndex <= 0" @click="navigateVersion(-1)" />
              <div class="text-caption text-weight-bold text-white">
                {{ $t('composition.versionCount', { current: activeVersionIndex + 1, total: section.versions.length }) }}
              </div>
              <q-btn flat round dense icon="keyboard_arrow_right" color="grey-4"
                :disabled="activeVersionIndex >= section.versions.length - 1" @click="navigateVersion(1)" />
            </div>
            <div class="row items-center q-gutter-xs">
              <q-btn flat dense icon="add" :label="$t('composition.newTake')" color="secondary" size="sm" @click="addNewVersion" />
              <q-btn flat round dense icon="delete_outline" color="negative" size="sm"
                :disabled="section.versions.length <= 1" @click="deleteVersion" />
            </div>
          </div>

          <!-- Abas Letra / Melodia -->
          <div class="row items-center q-mb-xs">
            <q-tabs v-model="activeTab" dense class="text-grey-4" active-color="secondary"
              indicator-color="secondary">
              <q-tab name="lyrics" icon="edit" :label="$t('composition.lyricsTab')" />
              <q-tab name="melody" icon="text_fields" :label="$t('composition.melodyTab')" />
            </q-tabs>
          </div>

          <q-separator dark />

          <q-tab-panels v-model="activeTab" animated class="bg-transparent q-mt-sm">
            <q-tab-panel name="lyrics" class="q-pa-none">
              <q-editor
                :model-value="activeVersion?.lyrics || ''"
                @update:model-value="updateLyrics"
                class="section-rich-editor"
                min-height="150px"
                :toolbar="richToolbar"
                :placeholder="$t('composition.lyricsPlaceholder')"
              />
            </q-tab-panel>

            <q-tab-panel name="melody" class="q-pa-none">
              <q-editor
                :model-value="activeVersion?.melodyNotes || ''"
                @update:model-value="updateMelody"
                class="section-rich-editor"
                min-height="150px"
                :toolbar="richToolbar"
                :placeholder="$t('composition.melodyPlaceholder')"
              />
            </q-tab-panel>
          </q-tab-panels>

          <!-- Gravador de Áudio -->
          <div class="audio-recorder-section q-mt-md q-pa-sm bg-dark-secondary rounded-borders">
            <div class="row items-center justify-between">
              <div class="row items-center q-gutter-xs text-white">
                <q-icon
                  :name="isRecording ? 'fiber_manual_record' : 'mic'"
                  :color="isRecording ? 'red' : 'secondary'"
                  :class="isRecording ? 'pulse' : ''"
                  size="sm"
                />
                <div class="text-caption text-weight-medium">
                  {{ isRecording ? $t('composition.recordingState') : $t('composition.melodyRecorder') }}
                </div>
              </div>
              <div class="row items-center q-gutter-sm">
                <q-btn v-if="!isRecording" round flat dense icon="mic" color="secondary" @click="startRecording">
                  <q-tooltip>{{ $t('composition.recordTooltip') }}</q-tooltip>
                </q-btn>
                <q-btn v-else round flat dense icon="stop" color="red" @click="stopRecording">
                  <q-tooltip>{{ $t('composition.stopTooltip') }}</q-tooltip>
                </q-btn>
              </div>
            </div>
            <div v-if="resolvedAudioUrl" class="q-mt-sm">
              <audio :src="resolvedAudioUrl" controls class="col-12 custom-audio-player" />
            </div>
          </div>
        </q-card-section>
      </div>
    </transition>
  </q-card>
</template>

<script setup lang="ts">
import { ref, computed, watch, onUnmounted } from 'vue';
import { useI18n } from 'vue-i18n';
import type { Section, SectionType, ChordSequenceItem } from 'src/components/models';
import { useCompositionStore } from 'src/stores/composition-store';
import { getAudioFromIndexedDB, playChord, audioSynthesizer } from 'src/services';
import { useQuasar } from 'quasar';
import CircleOfFifths from './CircleOfFifths.vue';
import draggable from 'vuedraggable';

const props = defineProps<{
  section: Section;
  index: number;
}>();

const $q = useQuasar();
const store = useCompositionStore();
const { t } = useI18n();
const activeTab = ref('lyrics');
const collapsed = ref(true);

// Toolbar do q-editor (Rich Text)
const richToolbar = [
  ['bold', 'italic', 'underline', 'strike'],
  ['unordered', 'ordered'],
  ['undo', 'redo'],
  [{ label: 'Título', fixedLabel: true, list: 'no-icons', options: ['h2', 'h3', 'p'] }],
  ['removeFormat'],
];

// Áudio / Gravação
const isRecording = ref(false);
let mediaRecorder: MediaRecorder | null = null;
let audioChunks: Blob[] = [];
const resolvedAudioUrl = ref('');

// ── Sequenciador de Acordes Local ──
const isPlayingLocal = ref(false);
const activePlayingChordIndex = ref<number | null>(null);

const chordsList = computed<ChordSequenceItem[]>({
  get: () => {
    if (!props.section.chordProgression) {
      return [];
    }
    try {
      const parsed = JSON.parse(props.section.chordProgression) as ChordSequenceItem[];
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // Fallback para texto livre anterior
      return [{ chord: props.section.chordProgression, duration: 4 }];
    }
    return [];
  },
  set: (val) => {
    store.updateSectionChords(props.section.id, JSON.stringify(val));
  }
});

const updateBpm = (val: number | null) => {
  store.updateSectionBpm(props.section.id, val || 120);
};

const addChord = (chord: string) => {
  const current = [...chordsList.value];
  current.push({ chord, duration: 4 });
  chordsList.value = current;
};

const removeChord = (idx: number) => {
  const current = [...chordsList.value];
  current.splice(idx, 1);
  chordsList.value = current;
};

const updateChordName = (idx: number, name: string) => {
  const current = [...chordsList.value];
  if (current[idx]) {
    current[idx].chord = name;
    chordsList.value = current;
  }
};

const updateChordDuration = (idx: number, beats: number) => {
  const current = [...chordsList.value];
  if (current[idx]) {
    current[idx].duration = Math.max(1, beats || 1);
    chordsList.value = current;
  }
};

const playLocal = async () => {
  if (isPlayingLocal.value) {
    stopLocal();
    return;
  }

  isPlayingLocal.value = true;
  const bpm = props.section.customBpm && props.section.bpm ? props.section.bpm : (store.activeComposition?.bpm || 120);

  for (let i = 0; i < chordsList.value.length; i++) {
    if (!isPlayingLocal.value) break;

    activePlayingChordIndex.value = i;
    const item = chordsList.value[i];
    if (!item) continue;

    const beatDurationSeconds = 60 / bpm;
    const durationSeconds = item.duration * beatDurationSeconds;

    await playChord(item.chord, durationSeconds);
  }

  stopLocal();
};

const stopLocal = () => {
  isPlayingLocal.value = false;
  activePlayingChordIndex.value = null;
  audioSynthesizer.stopAll();
};

onUnmounted(() => {
  stopLocal();
});

const sectionTypeOptions = computed(() => [
  { label: t('composition.structureTypes.INTRO'), value: 'INTRO' },
  { label: t('composition.structureTypes.VERSE'), value: 'VERSE' },
  { label: t('composition.structureTypes.PRE_CHORUS'), value: 'PRE_CHORUS' },
  { label: t('composition.structureTypes.CHORUS'), value: 'CHORUS' },
  { label: t('composition.structureTypes.BRIDGE'), value: 'BRIDGE' },
  { label: t('composition.structureTypes.OUTRO'), value: 'OUTRO' },
]);

const sectionTypeName = computed(() => {
  const map: Record<string, string> = {
    INTRO: t('composition.structureTypes.INTRO'),
    VERSE: t('composition.structureTypes.VERSE'),
    PRE_CHORUS: t('composition.structureTypes.PRE_CHORUS'),
    CHORUS: t('composition.structureTypes.CHORUS'),
    BRIDGE: t('composition.structureTypes.BRIDGE'),
    OUTRO: t('composition.structureTypes.OUTRO'),
  };
  return map[props.section.type] || props.section.type;
});

const headerColor = computed(() => {
  if (store.activeComposition?.colorMap) {
    return store.activeComposition.colorMap[props.section.type] || '#78909c';
  }
  return '#78909c';
});

const headerStyle = computed(() => ({
  background: headerColor.value,
  textShadow: '0 1px 3px rgba(0,0,0,0.4)',
}));

const cardStyle = computed(() => ({
  background: 'rgba(25, 25, 35, 0.75)',
  border: `1px solid ${headerColor.value}40`,
  borderRadius: '12px',
  overflow: 'hidden',
}));

const activeVersionIndex = computed(() =>
  props.section.versions.findIndex((v) => v.id === props.section.activeVersionId)
);

const activeVersion = computed(() =>
  props.section.versions[activeVersionIndex.value] || null
);

// Resolver áudio do IndexedDB
watch(
  () => activeVersion.value?.audioUrl,
  async (url) => {
    if (url?.startsWith('localdb://')) {
      const key = url.replace('localdb://', '');
      try {
        const blob = await getAudioFromIndexedDB(key);
        if (blob) {
          if (resolvedAudioUrl.value?.startsWith('blob:')) {
            URL.revokeObjectURL(resolvedAudioUrl.value);
          }
          resolvedAudioUrl.value = URL.createObjectURL(blob);
          return;
        }
      } catch (e) {
        console.error('Falha ao carregar áudio do cache local:', e);
      }
    }
    resolvedAudioUrl.value = url || '';
  },
  { immediate: true },
);

// Atualizar tipo da seção
const updateType = (val: SectionType) => {
  store.updateSectionType(props.section.id, val);
};

const updateLyrics = (val: string | number | null) => {
  if (activeVersion.value) {
    store.updateSectionVersionContent(props.section.id, activeVersion.value.id, {
      lyrics: String(val || ''),
    });
  }
};

const updateMelody = (val: string | number | null) => {
  if (activeVersion.value) {
    store.updateSectionVersionContent(props.section.id, activeVersion.value.id, {
      melodyNotes: String(val || ''),
    });
  }
};

const navigateVersion = (direction: number) => {
  const nextIdx = activeVersionIndex.value + direction;
  if (nextIdx >= 0 && nextIdx < props.section.versions.length) {
    store.selectSectionVersion(props.section.id, props.section.versions[nextIdx]!.id);
  }
};

const addNewVersion = () => {
  store.addSectionVersion(props.section.id);
  $q.notify({ message: t('composition.takeAdded'), color: 'secondary', icon: 'add', timeout: 1000 });
};

const deleteVersion = () => {
  if (!activeVersion.value) return;
  $q.dialog({
    title: t('composition.deleteVersionTitle'),
    message: t('composition.deleteVersionConfirm'),
    html: true,
    cancel: { label: t('composition.cancel'), flat: true, color: 'grey-4' },
    ok: { label: t('composition.deleteBtn'), color: 'red-5' },
    persistent: true,
  }).onOk(() => {
    store.deleteSectionVersion(props.section.id, activeVersion.value!.id);
    $q.notify({ message: t('composition.takeRemoved'), color: 'warning', icon: 'delete', timeout: 1000 });
  });
};

const handleDelete = () => {
  $q.dialog({
    title: t('composition.deleteSectionTitle'),
    message: t('composition.deleteSectionConfirm', { num: props.index + 1, type: sectionTypeName.value }),
    html: true,
    cancel: { label: t('composition.cancel'), flat: true, color: 'grey-4' },
    ok: { label: t('composition.deleteBtn'), color: 'red-5' },
    persistent: true,
  }).onOk(() => {
    store.deleteSection(props.section.id);
    $q.notify({ message: t('composition.sectionRemoved'), color: 'negative', icon: 'delete', timeout: 1000 });
  });
};

const startRecording = async () => {
  audioChunks = [];
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorder = new MediaRecorder(stream);
    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) audioChunks.push(event.data);
    };
    mediaRecorder.onstop = async () => {
      const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
      if (activeVersion.value) {
        $q.loading.show({ message: t('composition.savingAudio') });
        await store.uploadVersionAudio(props.section.id, activeVersion.value.id, audioBlob);
        $q.loading.hide();
        $q.notify({ message: t('composition.audioSaved'), color: 'positive', icon: 'check' });
      }
      stream.getTracks().forEach((track) => track.stop());
    };
    mediaRecorder.start();
    isRecording.value = true;
  } catch (e) {
    console.error('Falha ao iniciar microfone:', e);
    $q.notify({ message: t('composition.audioPermissionDenied'), color: 'negative', icon: 'warning' });
  }
};

const stopRecording = () => {
  if (mediaRecorder && isRecording.value) {
    mediaRecorder.stop();
    isRecording.value = false;
  }
};
</script>

<style scoped>
.section-block {
  border-radius: 12px;
  background: rgba(25, 25, 35, 0.7);
  backdrop-filter: blur(10px);
}

.drag-handle {
  cursor: grab;
}
.drag-handle:active {
  cursor: grabbing;
}

/* Chip de tipo - visual destaque */
.type-chip {
  font-size: 11px;
  letter-spacing: 0.5px;
}

/* Animação de collapse */
.collapse-enter-active,
.collapse-leave-active {
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
  overflow: hidden;
}
.collapse-enter-from,
.collapse-leave-to {
  max-height: 0;
  opacity: 0;
}
.collapse-enter-to,
.collapse-leave-from {
  max-height: 900px;
  opacity: 1;
}

.bg-dark-secondary {
  background: rgba(10, 10, 15, 0.4);
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.custom-audio-player {
  width: 100%;
  height: 36px;
  border-radius: 8px;
}

.pulse {
  animation: pulse-animation 1.5s infinite;
}

@keyframes pulse-animation {
  0%   { transform: scale(0.95); opacity: 0.5; }
  50%  { transform: scale(1.1);  opacity: 1; }
  100% { transform: scale(0.95); opacity: 0.5; }
}

/* ── Rich Text Editor (q-editor) ── */
.section-rich-editor {
  border-radius: 8px;
  overflow: hidden;
  font-family: 'Outfit', sans-serif;
  font-size: 14px;
}
.section-rich-editor :deep(.q-editor__toolbar) {
  background: rgba(10, 10, 18, 0.6);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}
.section-rich-editor :deep(.q-editor__toolbar .q-btn) {
  color: #a1a1aa;
}
.section-rich-editor :deep(.q-editor__toolbar .q-btn:hover) {
  color: #26a69a;
}
.section-rich-editor :deep(.q-editor__content) {
  background: rgba(10, 10, 18, 0.45);
  color: #d4d4d8;
  min-height: 150px;
  border: none;
  line-height: 1.7;
}
.section-rich-editor :deep(.q-editor__content h2),
.section-rich-editor :deep(.q-editor__content h3) {
  color: #ffffff;
  margin: 0.4em 0 0.2em;
}
.section-rich-editor :deep(.q-editor__content strong) { color: #f4f4f5; }
.section-rich-editor :deep(.q-editor__content em)     { color: #a1a1aa; }
.section-rich-editor :deep(.q-editor__content p)      { margin: 0.3em 0; }
.section-rich-editor :deep(.q-editor__content ul),
.section-rich-editor :deep(.q-editor__content ol)     { padding-left: 1.2em; margin: 0.3em 0; }

/* ── Sequenciador de Acordes Cards ── */
.chord-card {
  width: 66px;
  height: 66px;
  background: rgba(25, 25, 35, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 8px;
  padding: 6px;
  transition: all 0.2s cubic-bezier(0.25, 0.8, 0.25, 1);
  flex-shrink: 0;
}
.chord-card:hover {
  background: rgba(35, 35, 48, 0.9);
  border-color: rgba(38, 166, 154, 0.45);
}
.chord-card.active-playing {
  background: rgba(38, 166, 154, 0.25) !important;
  border-color: #26a69a !important;
  box-shadow: 0 0 12px rgba(38, 166, 154, 0.5);
  transform: scale(1.06);
}
.add-chord-card {
  width: 66px;
  height: 66px;
  border-radius: 8px;
  border: 1.5px dashed rgba(255, 255, 255, 0.15);
  cursor: pointer;
  background: transparent;
  flex-shrink: 0;
  transition: border-color 0.2s;
}
.add-chord-card:hover {
  border-color: rgba(38, 166, 154, 0.6);
}
.delete-chord-btn {
  top: -8px;
  right: -8px;
  background: rgba(18, 18, 24, 0.95);
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: 0 2px 4px rgba(0,0,0,0.3);
  transition: all 0.15s;
}
.delete-chord-btn:hover {
  transform: scale(1.1);
  background: rgba(229, 115, 115, 0.15) !important;
}

/* Pauta musical e notas de fundo */
.music-stave-lines {
  position: absolute;
  top: 18px;
  left: 0;
  right: 0;
  height: 28px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  opacity: 0.14;
  pointer-events: none;
}
.stave-line {
  height: 1px;
  background: #ffffff;
  width: 100%;
}
.stave-note-icon {
  position: absolute;
  bottom: 4px;
  right: 4px;
  opacity: 0.08;
  color: #ffffff;
  pointer-events: none;
}
.z-top {
  position: relative;
  z-index: 2;
}
</style>
