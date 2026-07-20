<template>
  <q-page class="bg-dark-page text-white font-outfit" style="min-height: 100vh;">

    <!-- ════════════════════════════════════════ -->
    <!-- TELA INICIAL – LISTAGEM DAS COMPOSIÇÕES  -->
    <!-- ════════════════════════════════════════ -->
    <div v-if="!store.activeComposition" class="flex flex-center" style="min-height: 100vh;">
      <div class="selection-card q-pa-xl text-center shadow-12 animate-fade">
        <q-icon name="queue_music" size="80px" color="secondary" class="q-mb-md" />
        <h4 class="text-h4 text-weight-bold text-white q-mt-none q-mb-xs">Suas Composições</h4>
        <p class="text-subtitle2 text-grey-4 q-mb-lg">
          Organize suas letras, cifras e melodias em um só lugar.
        </p>

        <!-- Criar Nova Composição -->
        <div class="row q-gutter-sm justify-center q-mb-lg">
          <q-input
            v-model="newTitle"
            dense filled dark color="secondary"
            placeholder="Nome da nova música..."
            class="new-title-input"
            @keyup.enter="handleCreate"
          />
          <q-btn color="secondary" label="Criar Música" icon="add" class="br-8 text-weight-bold" @click="handleCreate" />
        </div>

        <q-separator dark class="q-my-md" />

        <!-- Lista existente -->
        <div v-if="store.compositions.length > 0" class="text-left">
          <div class="text-caption text-grey-5 q-mb-sm">Recentes:</div>
          <q-list dark separator class="rounded-borders bg-dark-card border-translucent">
            <q-item
              v-for="comp in store.compositions"
              :key="comp.id ?? comp.title"
              clickable v-ripple
              @click="handleSelect(comp.id!)"
              class="q-py-sm"
            >
              <q-item-section avatar>
                <q-icon name="music_note" color="secondary" />
              </q-item-section>
              <q-item-section>
                <q-item-label class="text-weight-bold">{{ comp.title }}</q-item-label>
                <q-item-label caption class="text-grey-5">
                  {{ comp.sections?.length || 0 }} seções • {{ formatDate(comp.updatedAt) }}
                </q-item-label>
              </q-item-section>
              <q-item-section side>
                <q-btn flat round dense icon="delete" color="red-5" @click.stop="handleDelete(comp.id!)" />
              </q-item-section>
            </q-item>
          </q-list>
        </div>
        <p v-else class="text-caption text-grey-6 q-mt-md">Nenhuma composição criada ainda.</p>
      </div>
    </div>

    <!-- ═══════════════════════════════════════════════ -->
    <!-- WORKSPACE – EDIÇÃO DA COMPOSIÇÃO ATIVA EM ABAS -->
    <!-- ═══════════════════════════════════════════════ -->
    <div v-else class="column" style="min-height: 100vh;">

      <!-- ─── Cabeçalho fixo ─── -->
      <div class="workspace-header row items-center q-px-lg q-py-sm no-wrap">
        <!-- Voltar -->
        <q-btn flat round dense icon="arrow_back" color="grey-4" class="q-mr-sm" @click="backToList">
          <q-tooltip>Voltar para lista</q-tooltip>
        </q-btn>

        <!-- Título editável -->
        <q-input
          v-model="store.activeComposition.title"
          borderless dark color="secondary"
          class="col title-input"
          input-style="font-size: 22px; font-weight: 800; font-family: 'Outfit', sans-serif; padding: 0;"
          placeholder="Título da música..."
        />

        <!-- Status autosave -->
        <div class="row items-center q-gutter-x-xs text-grey-6 q-mx-md">
          <q-icon
            :name="store.isSaving ? 'cloud_upload' : 'cloud_done'"
            :color="store.isSaving ? 'warning' : 'positive'"
            size="xs"
          />
          <span class="text-caption gt-xs">{{ store.isSaving ? 'Salvando...' : 'Salvo' }}</span>
        </div>
      </div>

      <!-- ─── Tabs de navegação ─── -->
      <q-tabs
        v-model="activeTab"
        dense
        align="left"
        class="workspace-tabs q-px-md"
        active-color="secondary"
        indicator-color="secondary"
      >
        <q-tab name="composition" icon="music_note" label="Composição" />
        <q-tab name="structure" icon="settings" label="Estrutura da Música" />
        <q-tab name="freewriting" icon="psychology" label="Escrita Livre" />
      </q-tabs>

      <q-separator dark />

      <!-- ─── Painéis das Abas ─── -->
      <q-tab-panels v-model="activeTab" animated class="bg-transparent col" keep-alive>

        <!-- ┌── ABA: COMPOSIÇÃO ─────────────────────────────────────────┐ -->
        <q-tab-panel name="composition" class="q-pa-lg">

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
              <div class="text-subtitle2 text-grey-3 q-mb-xs">Adicionar nova seção</div>
              <div class="row q-gutter-sm items-center">
                <q-select
                  v-model="newSectionType"
                  :options="sectionTypeOptions"
                  dense filled dark color="secondary"
                  label="Tipo"
                  class="new-section-select"
                  emit-value map-options
                />
                <q-btn color="secondary" icon="add" label="Criar" dense class="br-8" @click="addSection" />
              </div>
            </div>
          </div>

        </q-tab-panel>

        <!-- ┌── ABA: ESTRUTURA DA MÚSICA ────────────────────────────────┐ -->
        <q-tab-panel name="structure" class="q-pa-lg">
          <div style="max-width: 560px;">
            <CompositionSidebar />
          </div>
        </q-tab-panel>

        <!-- ┌── ABA: ESCRITA LIVRE ──────────────────────────────────────┐ -->
        <q-tab-panel name="freewriting" class="q-pa-lg">
          <div class="freewriting-panel" style="max-width: 800px;">
            <div class="row items-center q-mb-md">
              <q-icon name="psychology" color="secondary" size="sm" class="q-mr-sm" />
              <div class="text-h6 text-weight-bold">Escrita Livre — Brainstorm</div>
            </div>
            <p class="text-caption text-grey-4 q-mb-md">
              Escreva ideias soltas, sentimentos, rimas e rascunhos. O texto é salvo automaticamente junto com a música.
              Suporta <strong>Markdown</strong>: **negrito**, *itálico*, listas, etc.
            </p>

            <!-- Toggle edit / preview -->
            <div class="row items-center justify-between q-mb-sm">
              <div class="text-caption text-grey-5">{{ freewritingPreview ? 'Modo preview' : 'Modo edição' }}</div>
              <q-btn
                flat dense round size="sm"
                :icon="freewritingPreview ? 'edit' : 'preview'"
                :color="freewritingPreview ? 'secondary' : 'grey-4'"
                @click="freewritingPreview = !freewritingPreview"
              >
                <q-tooltip>{{ freewritingPreview ? 'Editar' : 'Pré-visualizar Markdown' }}</q-tooltip>
              </q-btn>
            </div>

            <!-- Editor -->
            <q-input
              v-if="!freewritingPreview"
              v-model="freewritingText"
              type="textarea"
              filled dark color="secondary"
              rows="20"
              placeholder="Comece a digitar sua tempestade de ideias... (suporta **Markdown**)"
              input-style="font-family: 'Outfit', sans-serif; font-size: 15px; line-height: 1.7;"
            />

            <!-- Preview -->
            <div
              v-else
              class="markdown-preview q-pa-lg"
              v-html="freewritingHtml"
            />
          </div>
        </q-tab-panel>

      </q-tab-panels>
    </div>

  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { marked } from 'marked';
import { useCompositionStore } from 'src/stores/composition-store';
import { useQuasar } from 'quasar';
import draggable from 'vuedraggable';
import type { SectionType } from 'src/components/models';
import CompositionSidebar from 'src/components/CompositionSidebar.vue';
import SectionBlock from 'src/components/SectionBlock.vue';

const $q = useQuasar();
const store = useCompositionStore();

// ── Estado ──
const activeTab = ref<'composition' | 'structure' | 'freewriting'>('composition');
const newTitle = ref('');
const newSectionType = ref<SectionType>('VERSE');
const freewritingPreview = ref(false);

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

const freewritingHtml = computed(() => {
  const text = freewritingText.value;
  return text
    ? (marked.parse(text) as string)
    : '<em style="color:#555">Sem conteúdo ainda. Clique em editar para começar.</em>';
});

// ── Ciclo de vida ──
onMounted(async () => {
  $q.loading.show({ message: 'Carregando composições...' });
  await store.fetchCompositions();
  $q.loading.hide();
});

// ── Ações ──
const addSection = () => {
  store.addSection(newSectionType.value);
};

const handleCreate = async () => {
  if (!newTitle.value.trim()) {
    $q.notify({ message: 'Por favor, digite um título.', color: 'warning', icon: 'warning' });
    return;
  }
  try {
    await store.createComposition(newTitle.value.trim());
    newTitle.value = '';
    activeTab.value = 'composition';
  } catch {
    $q.notify({ message: 'Falha ao criar música. Faça login novamente.', color: 'negative', icon: 'warning' });
  }
};

const handleSelect = async (id: string) => {
  $q.loading.show({ message: 'Carregando música...' });
  await store.selectComposition(id);
  activeTab.value = 'composition';
  $q.loading.hide();
};

const handleDelete = (id: string) => {
  $q.dialog({
    title: 'Excluir Composição',
    message: 'Tem certeza? Todos os dados desta música, incluindo letras, gravações e seções, serão excluídos permanentemente. <b>Esta ação é irreversível.</b>',
    html: true,
    cancel: { label: 'Cancelar', flat: true, color: 'grey-4' },
    ok: { label: 'Excluir', color: 'red-5' },
    persistent: true,
  }).onOk(() => {
    void store.deleteComposition(id).then(() => {
      $q.notify({ message: 'Composição excluída.', color: 'warning', icon: 'delete' });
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
