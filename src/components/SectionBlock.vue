<template>
  <q-card class="section-block" :style="cardStyle">
    <!-- ── HEADER (drag handle + tipo clicável + collapse) ── -->
    <q-card-section
      class="section-header row items-center q-py-sm q-px-md text-white no-wrap"
      :style="headerStyle"
    >
      <!-- Drag handle -->
      <q-icon name="drag_indicator" class="drag-handle q-mr-sm" size="sm" />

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
          title="Tipo da seção"
          auto-save
          v-slot="scope"
          buttons
          label-set="Ok"
          label-cancel="Cancelar"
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
        <q-tooltip>Clique para editar o tipo</q-tooltip>
      </q-chip>

      <!-- Nome legível -->
      <div class="text-subtitle2 text-weight-bold">
        #{{ index + 1 }} — {{ sectionTypeName }}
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
        <q-tooltip>{{ collapsed ? 'Expandir' : 'Recolher' }}</q-tooltip>
      </q-btn>

      <!-- Deletar -->
      <q-btn flat round dense icon="delete" color="white" size="sm" @click.stop="handleDelete" />
    </q-card-section>

    <!-- ── CONTEÚDO (colapsável) ── -->
    <transition name="collapse">
      <div v-show="!collapsed">
        <q-card-section class="q-pa-md">
          <!-- Cifras -->
          <div class="row items-center q-mb-md">
            <q-icon name="music_note" color="grey-4" class="q-mr-sm" size="sm" />
            <q-input
              :model-value="section.chordProgression"
              @update:model-value="updateChords"
              label="Progressão de Acordes (ex: Am F C G)"
              dark
              color="secondary"
              dense
              filled
              class="col"
            />
          </div>

          <!-- Navegação de Versões -->
          <div class="version-navigator row items-center justify-between q-pa-sm q-mb-md bg-dark-secondary rounded-borders">
            <div class="row items-center q-gutter-xs">
              <q-btn flat round dense icon="keyboard_arrow_left" color="grey-4"
                :disabled="activeVersionIndex <= 0" @click="navigateVersion(-1)" />
              <div class="text-caption text-weight-bold text-white">
                Versão {{ activeVersionIndex + 1 }} de {{ section.versions.length }}
              </div>
              <q-btn flat round dense icon="keyboard_arrow_right" color="grey-4"
                :disabled="activeVersionIndex >= section.versions.length - 1" @click="navigateVersion(1)" />
            </div>
            <div class="row items-center q-gutter-xs">
              <q-btn flat dense icon="add" label="Novo Take" color="secondary" size="sm" @click="addNewVersion" />
              <q-btn flat round dense icon="delete_outline" color="negative" size="sm"
                :disabled="section.versions.length <= 1" @click="deleteVersion" />
            </div>
          </div>

          <!-- Abas Letra / Melodia -->
          <div class="row items-center justify-between q-mb-xs">
            <q-tabs v-model="activeTab" dense class="text-grey-4" active-color="secondary"
              indicator-color="secondary">
              <q-tab name="lyrics" icon="edit" label="Letra" />
              <q-tab name="melody" icon="text_fields" label="Melodia" />
            </q-tabs>
            <q-btn
              flat dense round size="sm"
              :icon="previewMode ? 'edit' : 'preview'"
              :color="previewMode ? 'secondary' : 'grey-4'"
              @click="previewMode = !previewMode"
            >
              <q-tooltip>{{ previewMode ? 'Editar' : 'Pré-visualizar Markdown' }}</q-tooltip>
            </q-btn>
          </div>

          <q-separator dark />

        <q-tab-panels v-model="activeTab" animated class="bg-transparent q-mt-sm">
          <q-tab-panel name="lyrics" class="q-pa-none">
            <!-- Preview Markdown -->
            <div
              v-if="previewMode"
              class="markdown-preview q-pa-md"
              v-html="lyricsHtml"
            />
            <q-input
              v-else
              :model-value="activeVersion?.lyrics || ''"
              @update:model-value="updateLyrics"
              type="textarea"
              filled dark color="secondary" rows="6"
              placeholder="Digite a letra... (suporta **negrito**, *itálico*, listas, etc.)"
              input-style="font-family: 'Outfit', sans-serif; font-size: 14px;"
            />
          </q-tab-panel>

          <q-tab-panel name="melody" class="q-pa-none">
            <div
              v-if="previewMode"
              class="markdown-preview q-pa-md"
              v-html="melodyHtml"
            />
            <q-input
              v-else
              :model-value="activeVersion?.melodyNotes || ''"
              @update:model-value="updateMelody"
              type="textarea"
              filled dark color="secondary" rows="6"
              placeholder="Notas de melodia (ex: C4 -> D4 -> E4)..."
              input-style="font-family: 'Outfit', sans-serif; font-size: 14px;"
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
                  {{ isRecording ? 'Gravando...' : 'Gravador de Melodia' }}
                </div>
              </div>
              <div class="row items-center q-gutter-sm">
                <q-btn v-if="!isRecording" round flat dense icon="mic" color="secondary" @click="startRecording">
                  <q-tooltip>Gravar áudio</q-tooltip>
                </q-btn>
                <q-btn v-else round flat dense icon="stop" color="red" @click="stopRecording">
                  <q-tooltip>Parar gravação</q-tooltip>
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
import { ref, computed, watch } from 'vue';
import { marked } from 'marked';
import type { Section, SectionType } from 'src/components/models';
import { useCompositionStore } from 'src/stores/composition-store';
import { getAudioFromIndexedDB } from 'src/services';
import { useQuasar } from 'quasar';

const props = defineProps<{
  section: Section;
  index: number;
}>();

const $q = useQuasar();
const store = useCompositionStore();
const activeTab = ref('lyrics');
const collapsed = ref(true);
const previewMode = ref(false);

// Computed markdowns
const lyricsHtml = computed(() => {
  const text = activeVersion.value?.lyrics || '';
  return text ? marked.parse(text) as string : '<em style="color:#555">Sem conteúdo ainda.</em>';
});
const melodyHtml = computed(() => {
  const text = activeVersion.value?.melodyNotes || '';
  return text ? marked.parse(text) as string : '<em style="color:#555">Sem conteúdo ainda.</em>';
});

// Áudio / Gravação
const isRecording = ref(false);
let mediaRecorder: MediaRecorder | null = null;
let audioChunks: Blob[] = [];
const resolvedAudioUrl = ref('');

const sectionTypeOptions = [
  { label: 'Introdução', value: 'INTRO' },
  { label: 'Verso', value: 'VERSE' },
  { label: 'Pré-Refrão', value: 'PRE_CHORUS' },
  { label: 'Refrão', value: 'CHORUS' },
  { label: 'Ponte', value: 'BRIDGE' },
  { label: 'Finalização', value: 'OUTRO' },
];

const sectionTypeName = computed(() => {
  const map: Record<string, string> = {
    INTRO: 'Introdução',
    VERSE: 'Verso',
    PRE_CHORUS: 'Pré-Refrão',
    CHORUS: 'Refrão',
    BRIDGE: 'Ponte',
    OUTRO: 'Finalização',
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

const updateChords = (val: string | number | null) => {
  store.updateSectionChords(props.section.id, String(val || ''));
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
  $q.notify({ message: 'Novo take adicionado!', color: 'secondary', icon: 'add', timeout: 1000 });
};

const deleteVersion = () => {
  if (!activeVersion.value) return;
  $q.dialog({
    title: 'Excluir Versão',
    message: 'Tem certeza que deseja excluir esta versão (take)? O conteúdo e gravação vinculados serão perdidos. <b>Esta ação é irreversível.</b>',
    html: true,
    cancel: { label: 'Cancelar', flat: true, color: 'grey-4' },
    ok: { label: 'Excluir', color: 'red-5' },
    persistent: true,
  }).onOk(() => {
    store.deleteSectionVersion(props.section.id, activeVersion.value!.id);
    $q.notify({ message: 'Versão removida.', color: 'warning', icon: 'delete', timeout: 1000 });
  });
};

const handleDelete = () => {
  $q.dialog({
    title: 'Excluir Seção',
    message: `Deseja excluir a seção <b>#${props.index + 1} — ${sectionTypeName.value}</b>? Todo o conteúdo (letra, melodia e gravações) será perdido. <b>Esta ação é irreversível.</b>`,
    html: true,
    cancel: { label: 'Cancelar', flat: true, color: 'grey-4' },
    ok: { label: 'Excluir', color: 'red-5' },
    persistent: true,
  }).onOk(() => {
    store.deleteSection(props.section.id);
    $q.notify({ message: 'Seção removida.', color: 'negative', icon: 'delete', timeout: 1000 });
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
        $q.loading.show({ message: 'Salvando áudio...' });
        await store.uploadVersionAudio(props.section.id, activeVersion.value.id, audioBlob);
        $q.loading.hide();
        $q.notify({ message: 'Gravação salva!', color: 'positive', icon: 'check' });
      }
      stream.getTracks().forEach((track) => track.stop());
    };
    mediaRecorder.start();
    isRecording.value = true;
  } catch (e) {
    console.error('Falha ao iniciar microfone:', e);
    $q.notify({ message: 'Permissão de microfone negada.', color: 'negative', icon: 'warning' });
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

/* ── Markdown Preview ── */
.markdown-preview {
  min-height: 120px;
  background: rgba(10, 10, 18, 0.4);
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 8px;
  color: #d4d4d8;
  font-family: 'Outfit', sans-serif;
  font-size: 14px;
  line-height: 1.7;
}
.markdown-preview :deep(h1),
.markdown-preview :deep(h2),
.markdown-preview :deep(h3) {
  color: #ffffff;
  margin-top: 0.5em;
  margin-bottom: 0.25em;
}
.markdown-preview :deep(strong) { color: #f4f4f5; font-weight: 700; }
.markdown-preview :deep(em)     { color: #a1a1aa; font-style: italic; }
.markdown-preview :deep(p)      { margin: 0.3em 0; }
.markdown-preview :deep(ul),
.markdown-preview :deep(ol)     { padding-left: 1.2em; margin: 0.3em 0; }
.markdown-preview :deep(code)   {
  background: rgba(38, 166, 154, 0.15);
  color: #26a69a;
  border-radius: 4px;
  padding: 1px 5px;
  font-size: 12px;
}
.markdown-preview :deep(blockquote) {
  border-left: 3px solid #26a69a;
  margin: 0.5em 0;
  padding: 0.25em 0.75em;
  color: #a1a1aa;
  background: rgba(38, 166, 154, 0.05);
}
</style>
