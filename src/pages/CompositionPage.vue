<template>
  <q-page class="bg-dark-page text-white font-outfit column no-wrap" :style="pageStyle" style="overflow: hidden;">

    <!-- ════════════════════════════════════════ -->
    <!-- TELA INICIAL – LISTAGEM DAS COMPOSIÇÕES  -->
    <!-- ════════════════════════════════════════ -->
    <div v-if="!store.activeComposition" class="q-pa-lg animate-fade column no-wrap" style="max-width: 1000px; margin: 0 auto; height: 100%; width: 100%;">
      <div class="row items-center q-mb-md q-pt-sm col-auto">
        <q-icon name="queue_music" size="48px" color="secondary" class="q-mr-md" />
        <div>
          <h1 class="text-h4 text-weight-bolder text-white q-my-none">{{ $t('composition.title') }}</h1>
          <div class="text-subtitle2 text-grey-4">{{ $t('composition.subtitle') }}</div>
        </div>
      </div>

      <div class="row q-col-gutter-md q-mb-md items-stretch col-auto">
        <!-- Criar Nova Composição -->
        <div class="col-12 col-md-5">
          <q-card class="bg-dark-card border-translucent q-pa-md" style="border-radius: 12px; height: 100%;">
            <div class="text-subtitle2 text-weight-bold text-white q-mb-sm">{{ $t('composition.newMusic') }}</div>
            <div class="row q-gutter-sm no-wrap">
              <q-input
                v-model="newTitle"
                dense filled dark color="secondary"
                :placeholder="$t('composition.placeholderNewSong')"
                class="col"
                @keyup.enter="handleCreate"
              />
              <q-btn color="secondary" :label="$t('composition.create')" icon="add" class="br-8 text-weight-bold" @click="handleCreate" />
            </div>
          </q-card>
        </div>
        
        <!-- Filtros de Busca e Data -->
        <div class="col-12 col-md-7">
          <q-card class="bg-dark-card border-translucent q-pa-md" style="border-radius: 12px;">
            <div class="text-subtitle2 text-weight-bold text-white q-mb-sm">{{ $t('composition.filters') }}</div>
            <div class="row q-col-gutter-sm">
              <div class="col-12 col-sm-6">
                <q-input
                  v-model="searchQuery"
                  dense filled dark color="secondary"
                  :placeholder="$t('composition.searchPlaceholder')"
                  clearable
                >
                  <template v-slot:prepend>
                    <q-icon name="search" color="grey-5" />
                  </template>
                </q-input>
              </div>
              <div class="col-12 col-sm-6">
                <q-input
                  :model-value="dateLabel"
                  dense filled dark color="secondary"
                  :placeholder="$t('composition.datePlaceholder')"
                  readonly
                  clearable
                  @clear="filterDate = null"
                >
                  <template v-slot:append>
                    <q-icon name="event" class="cursor-pointer" color="grey-5">
                      <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                        <q-date v-model="filterDate" range minimal mask="YYYY-MM-DD" color="secondary">
                          <div class="row items-center justify-end">
                            <q-btn v-close-popup :label="$t('composition.cancel')" color="grey" flat @click="filterDate = null" />
                            <q-btn v-close-popup label="Ok" color="secondary" flat />
                          </div>
                        </q-date>
                      </q-popup-proxy>
                    </q-icon>
                  </template>
                </q-input>
              </div>
            </div>
          </q-card>
        </div>
      </div>

      <!-- Listagem scrollável -->
      <q-card class="bg-dark-card border-translucent col column no-wrap" style="border-radius: 12px; overflow: hidden; min-height: 0;">
        <q-card-section class="q-py-md row items-center justify-between col-auto">
          <div class="text-subtitle1 text-weight-bold text-white">
            {{ $t('composition.songsCount', { count: filteredCompositions.length }) }}
          </div>
          <q-btn
            v-if="searchQuery || filterDate"
            flat color="secondary"
            :label="$t('composition.clearFilters')"
            size="sm"
            @click="clearFilters"
          />
        </q-card-section>
        <q-separator dark class="col-auto" />
        <q-card-section class="q-pa-none col" style="min-height: 0;">
          <q-scroll-area style="height: 100%;" class="q-px-md">
            <div v-if="filteredCompositions.length > 0">
              <q-list dark separator>
                <q-item
                  v-for="comp in filteredCompositions"
                  :key="comp.id ?? comp.title"
                  clickable v-ripple
                  @click="handleSelect(comp.id!)"
                  class="q-py-md"
                >
                  <q-item-section avatar>
                    <q-icon name="music_note" color="secondary" size="md" />
                  </q-item-section>
                  <q-item-section>
                    <q-item-label class="text-weight-bold text-subtitle1">{{ comp.title }}</q-item-label>
                    <q-item-label caption class="text-grey-4">
                      {{ $t('composition.songSections', { count: comp.sections?.length || 0, date: formatDate(comp.updatedAt) }) }}
                    </q-item-label>
                  </q-item-section>
                  <q-item-section side>
                    <div class="row items-center q-gutter-sm">
                      <q-btn flat round dense icon="chevron_right" color="grey-4" />
                      <q-btn flat round dense icon="delete" color="red-5" @click.stop="handleDelete(comp.id!)">
                        <q-tooltip>{{ $t('composition.deleteTitle') }}</q-tooltip>
                      </q-btn>
                    </div>
                  </q-item-section>
                </q-item>
              </q-list>
            </div>
            <div v-else class="flex flex-center q-pa-xl text-center" style="min-height: 380px;">
              <div>
                <q-icon name="search_off" size="64px" color="grey-6" class="q-mb-md" />
                <div class="text-subtitle1 text-weight-bold text-grey-4">{{ $t('composition.noSongs') }}</div>
                <div class="text-caption text-grey-6">{{ $t('composition.noSongsSub') }}</div>
              </div>
            </div>
          </q-scroll-area>
        </q-card-section>
      </q-card>
    </div>

    <!-- ═══════════════════════════════════════════════ -->
    <!-- WORKSPACE – EDIÇÃO DA COMPOSIÇÃO ATIVA EM ABAS -->
    <!-- ═══════════════════════════════════════════════ -->
    <div v-else class="column no-wrap col" style="height: 100%; overflow: hidden;">

      <!-- ─── Cabeçalho fixo ─── -->
      <div class="workspace-header row items-center q-px-lg q-py-sm no-wrap col-auto q-gutter-x-md">
        <!-- Voltar -->
        <q-btn flat round dense icon="arrow_back" color="grey-4" @click="backToList">
          <q-tooltip>{{ $t('composition.cancel') }}</q-tooltip>
        </q-btn>

        <!-- Título editável -->
        <q-input
          v-model="store.activeComposition.title"
          borderless dark color="secondary"
          class="col title-input"
          input-style="font-size: 22px; font-weight: 800; font-family: 'Outfit', sans-serif; padding: 0;"
          :placeholder="$t('composition.titlePlaceholder')"
        />

        <!-- Tabs inline no Desktop/Tablet -->
        <q-tabs
          v-model="activeTab"
          dense
          shrink
          class="workspace-tabs text-weight-bold gt-xs"
          active-color="secondary"
          indicator-color="secondary"
        >
          <q-tab name="composition" icon="music_note" :label="$t('composition.tabs.composition')" />
          <q-tab name="structure" icon="settings" :label="$t('composition.tabs.structure')" />
          <q-tab name="freewriting" icon="psychology" :label="$t('composition.tabs.freewriting')" />
        </q-tabs>

        <!-- Status autosave -->
        <div class="row items-center q-gutter-x-xs text-grey-6 col-auto">
          <q-icon
            :name="store.isSaving ? 'cloud_upload' : 'cloud_done'"
            :color="store.isSaving ? 'warning' : 'positive'"
            size="xs"
          />
          <span class="text-caption gt-sm">{{ store.isSaving ? $t('composition.saving') : $t('composition.saved') }}</span>
        </div>
      </div>

      <!-- Tabs embaixo apenas no Mobile (lt-sm) -->
      <q-tabs
        v-model="activeTab"
        dense
        align="justify"
        class="workspace-tabs col-auto lt-sm"
        active-color="secondary"
        indicator-color="secondary"
      >
        <q-tab name="composition" icon="music_note" />
        <q-tab name="structure" icon="settings" />
        <q-tab name="freewriting" icon="psychology" />
      </q-tabs>

      <q-separator dark class="col-auto" />

      <!-- ─── Painéis das Abas ─── -->
      <q-tab-panels v-model="activeTab" animated class="bg-transparent col column no-wrap" keep-alive style="min-height: 0;">

        <!-- ┌── ABA: COMPOSIÇÃO ─────────────────────────────────────────┐ -->
        <q-tab-panel name="composition" class="q-pa-lg col column no-wrap" style="height: 100%; min-height: 0;">
          <SongGlobalPlayer class="col-auto q-mb-md" />
          <q-scroll-area class="col" style="height: 100%; width: 100%;">
            <!-- Lista de seções -->
            <draggable
              v-model="activeSections"
              group="sections"
              item-key="id"
              handle=".drag-handle"
              ghost-class="ghost-section"
              :animation="300"
              class="column q-gutter-y-md"
            >
              <template #item="{ element, index }">
                <SectionBlock :section="element" :index="index" />
              </template>
            </draggable>

            <!-- Card de adicionar seção -->
            <div class="add-section-card q-mt-md row items-center q-pa-md" @click.stop>
              <q-icon name="add_circle_outline" color="secondary" size="md" class="q-mr-md" />
              <div class="col">
                <div class="text-subtitle2 text-grey-3 q-mb-xs">{{ $t('composition.addSection') }}</div>
                <div class="row q-gutter-sm items-center">
                  <q-select
                    v-model="newSectionType"
                    :options="sectionTypeOptions"
                    dense filled dark color="secondary"
                    :label="$t('composition.type')"
                    class="new-section-select"
                    emit-value map-options
                  />
                  <q-btn color="secondary" icon="add" :label="$t('composition.create')" dense class="br-8" @click="addSection" />
                </div>
              </div>
            </div>
          </q-scroll-area>
        </q-tab-panel>

        <!-- ┌── ABA: ESTRUTURA DA MÚSICA ────────────────────────────────┐ -->
        <q-tab-panel name="structure" class="q-pa-lg col column no-wrap" style="height: 100%; min-height: 0;">
          <q-scroll-area class="col" style="height: 100%; width: 100%;">
            <div style="max-width: 560px;">
              <CompositionSidebar />
            </div>
          </q-scroll-area>
        </q-tab-panel>

        <!-- ┌── ABA: ESCRITA LIVRE ──────────────────────────────────────┐ -->
        <q-tab-panel name="freewriting" class="q-pa-lg col column no-wrap" style="height: 100%; min-height: 0;">
          <q-scroll-area class="col" style="height: 100%; width: 100%;">
            <div class="freewriting-panel" style="max-width: 800px;">
              <div class="row items-center q-mb-md">
                <q-icon name="psychology" color="secondary" size="sm" class="q-mr-sm" />
                <div class="text-h6 text-weight-bold">{{ $t('composition.freewritingTitle') }}</div>
              </div>
              <p class="text-caption text-grey-4 q-mb-md">
                {{ $t('composition.freewritingCaption') }}
              </p>

              <q-editor
                v-model="freewritingText"
                class="freewriting-editor"
                min-height="420px"
                :toolbar="freewritingToolbar"
                placeholder="Comece a digitar sua tempestade de ideias aqui..."
              />
            </div>
          </q-scroll-area>
        </q-tab-panel>

      </q-tab-panels>
    </div>

  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { useCompositionStore } from 'src/stores/composition-store';
import { useQuasar } from 'quasar';
import draggable from 'vuedraggable';
import type { SectionType } from 'src/components/models';
import CompositionSidebar from 'src/components/CompositionSidebar.vue';
import SectionBlock from 'src/components/SectionBlock.vue';
import SongGlobalPlayer from 'src/components/SongGlobalPlayer.vue';

const $q = useQuasar();
const store = useCompositionStore();
const { t } = useI18n();

// ── Medição Dinâmica do Header ──
const headerHeight = ref(98);

const updateHeaderHeight = () => {
  const headerEl = document.querySelector('header.q-header');
  if (headerEl) {
    headerHeight.value = headerEl.clientHeight;
  }
};

const pageStyle = computed(() => ({
  height: `calc(100vh - ${headerHeight.value}px)`,
  minHeight: `calc(100vh - ${headerHeight.value}px) !important`,
}));

// ── Estado ──
const activeTab = ref<'composition' | 'structure' | 'freewriting'>('composition');
const newTitle = ref('');
const newSectionType = ref<SectionType>('VERSE');

// ── Filtros ──
const searchQuery = ref('');
const filterDate = ref<string | { from: string; to: string } | null>(null);

const clearFilters = () => {
  searchQuery.value = '';
  filterDate.value = null;
};

const dateLabel = computed(() => {
  if (!filterDate.value) return '';
  if (typeof filterDate.value === 'string') {
    return filterDate.value.replace(/\//g, '-');
  }
  const from = filterDate.value.from.replace(/\//g, '-');
  const to = filterDate.value.to.replace(/\//g, '-');
  return t('composition.dateRangeJoin', { from, to });
});

const filteredCompositions = computed(() => {
  let list = store.compositions;

  if (searchQuery.value.trim()) {
    const q = searchQuery.value.toLowerCase().trim();
    list = list.filter((c) => c.title.toLowerCase().includes(q));
  }

  if (filterDate.value) {
    if (typeof filterDate.value === 'string') {
      const normalizedFilter = filterDate.value.replace(/\//g, '-');
      list = list.filter((c) => {
        if (!c.updatedAt) return false;
        const compDate = c.updatedAt.split('T')[0];
        return compDate ? compDate === normalizedFilter : false;
      });
    } else if (typeof filterDate.value === 'object' && filterDate.value.from && filterDate.value.to) {
      const fromNormalized = filterDate.value.from.replace(/\//g, '-');
      const toNormalized = filterDate.value.to.replace(/\//g, '-');

      list = list.filter((c) => {
        if (!c.updatedAt) return false;
        const compDate = c.updatedAt.split('T')[0];
        return compDate ? (compDate >= fromNormalized && compDate <= toNormalized) : false;
      });
    }
  }

  return list;
});

// Toolbar do q-editor para a Escrita Livre
const freewritingToolbar = [
  ['bold', 'italic', 'underline', 'strike'],
  ['unordered', 'ordered'],
  ['undo', 'redo'],
  [{ label: 'Título', fixedLabel: true, list: 'no-icons', options: ['h1', 'h2', 'h3', 'p'] }],
  ['hr', 'link'],
  ['removeFormat'],
];

// ── Opções de tipo de seção vindas das estruturas da composição ──
const sectionTypeOptions = computed(() =>
  store.activeComposition?.structures?.map((s) => ({
    label: s.name,
    value: s.id,
  })) ?? []
);

// ── Seções (computed bidirectional para drag-and-drop) ──
const activeSections = computed({
  get: () => store.activeComposition?.sections || [],
  set: (val) => store.updateSectionsOrder(val),
});

// ── Escrita Livre ──
const freewritingText = computed({
  get: () => store.activeComposition?.freewritingText || '',
  set: (val) => {
    if (store.activeComposition) store.activeComposition.freewritingText = val;
  },
});

// ── Ciclo de vida ──
onMounted(async () => {
  updateHeaderHeight();
  window.addEventListener('resize', updateHeaderHeight);
  $q.loading.show({ message: t('composition.loadingCompositions') });
  await store.fetchCompositions();
  $q.loading.hide();
});

onUnmounted(() => {
  window.removeEventListener('resize', updateHeaderHeight);
});

// ── Ações ──
const addSection = () => {
  store.addSection(newSectionType.value);
};

const handleCreate = async () => {
  if (!newTitle.value.trim()) {
    $q.notify({ message: t('composition.placeholderNewSong'), color: 'warning', icon: 'warning' });
    return;
  }
  try {
    await store.createComposition(newTitle.value.trim());
    newTitle.value = '';
    activeTab.value = 'composition';
  } catch {
    $q.notify({ message: t('composition.errorCreate'), color: 'negative', icon: 'warning' });
  }
};

const handleSelect = async (id: string) => {
  $q.loading.show({ message: t('composition.loadingSong') });
  await store.selectComposition(id);
  activeTab.value = 'composition';
  $q.loading.hide();
};

const handleDelete = (id: string) => {
  $q.dialog({
    title: t('composition.deleteTitle'),
    message: t('composition.deleteConfirm'),
    html: true,
    cancel: { label: t('composition.cancel'), flat: true, color: 'grey-4' },
    ok: { label: t('composition.deleteBtn'), color: 'red-5' },
    persistent: true,
  }).onOk(() => {
    void store.deleteComposition(id).then(() => {
      $q.notify({ message: t('composition.successDelete'), color: 'warning', icon: 'delete' });
    });
  });
};

const backToList = () => {
  store.activeComposition = null;
};

const formatDate = (isoString?: string) => {
  if (!isoString) return '-';
  return new Date(isoString).toLocaleDateString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  });
};
</script>

<style scoped>
.font-outfit {
  font-family: 'Outfit', sans-serif;
}

.bg-dark-page {
  background: radial-gradient(circle at top right, rgba(30, 20, 50, 0.4), rgba(15, 15, 20, 0.95)), #09090b;
}

/* ── Tela Inicial ── */
.selection-card {
  width: 100%;
  max-width: 560px;
  background: rgba(30, 30, 45, 0.55);
  backdrop-filter: blur(18px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  box-shadow: 0 12px 48px rgba(0, 0, 0, 0.55);
}

.new-title-input {
  width: 230px;
}
.new-title-input :deep(.q-field__control) {
  border-radius: 8px;
}

.bg-dark-card {
  background: rgba(15, 15, 22, 0.65);
}
.border-translucent {
  border: 1px solid rgba(255, 255, 255, 0.06);
}

/* ── Workspace ── */
.workspace-header {
  background: rgba(12, 12, 18, 0.85);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  min-height: 56px;
}

.workspace-tabs {
  background: rgba(10, 10, 16, 0.7);
}

/* Título editável */
.title-input :deep(input) {
  caret-color: #26a69a;
  padding: 0;
}
.title-input :deep(.q-field__control::before) {
  border: none !important;
}

/* ── Card adicionar seção ── */
.add-section-card {
  background: rgba(38, 38, 55, 0.35);
  border: 2px dashed rgba(38, 166, 154, 0.35);
  border-radius: 14px;
  transition: border-color 0.25s, background 0.25s;
  cursor: default;
}
.add-section-card:hover {
  border-color: rgba(38, 166, 154, 0.7);
  background: rgba(38, 166, 154, 0.06);
}

.new-section-select {
  width: 180px;
}
.new-section-select :deep(.q-field__control) {
  border-radius: 8px;
}

/* ── Ghost drag ── */
.ghost-section {
  opacity: 0.25;
  background: rgba(38, 166, 154, 0.15) !important;
  border: 2px dashed #26a69a !important;
}

/* ── Freewriting panel ── */
.freewriting-panel {
  width: 100%;
}

/* ── Markdown Preview ── */
.markdown-preview {
  min-height: 200px;
  background: rgba(10, 10, 18, 0.45);
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 12px;
  color: #d4d4d8;
  font-family: 'Outfit', sans-serif;
  font-size: 15px;
  line-height: 1.75;
}
.markdown-preview :deep(h1),
.markdown-preview :deep(h2),
.markdown-preview :deep(h3) {
  color: #ffffff;
  margin-top: 0.6em;
  margin-bottom: 0.3em;
}
.markdown-preview :deep(strong) { color: #f4f4f5; font-weight: 700; }
.markdown-preview :deep(em)     { color: #a1a1aa; font-style: italic; }
.markdown-preview :deep(p)      { margin: 0.4em 0; }
.markdown-preview :deep(ul),
.markdown-preview :deep(ol)     { padding-left: 1.4em; margin: 0.3em 0; }
.markdown-preview :deep(code)   {
  background: rgba(38, 166, 154, 0.15);
  color: #26a69a;
  border-radius: 4px;
  padding: 2px 6px;
  font-size: 13px;
}
.markdown-preview :deep(blockquote) {
  border-left: 3px solid #26a69a;
  margin: 0.6em 0;
  padding: 0.3em 0.8em;
  color: #a1a1aa;
  background: rgba(38, 166, 154, 0.05);
  border-radius: 0 6px 6px 0;
}

.br-8 {
  border-radius: 8px;
}

/* ── Fade-in entrada ── */
.animate-fade {
  animation: fadeIn 0.45s ease-out;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(12px) scale(0.98); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}
</style>
