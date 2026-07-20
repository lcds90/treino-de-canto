<template>
  <q-page class="bg-dark-page text-white font-outfit" style="min-height: 100vh;">
    <!-- ======================================= -->
    <!-- TELA INICIAL - LISTAGEM DAS COMPOSIÇÕES -->
    <!-- ======================================= -->
    <div v-if="!store.activeComposition" class="flex flex-center" style="min-height: 100vh;">
      <div class="selection-card q-pa-xl text-center shadow-12 animate-fade">
        <q-icon name="queue_music" size="80px" color="secondary" class="q-mb-md" />
        <h4 class="text-h4 font-bold text-white q-mt-none q-mb-xs">Suas Composições</h4>
        <p class="text-subtitle2 text-grey-4 q-mb-lg">
          Organize suas letras, cifras e melodias em um só lugar.
        </p>

        <!-- Criar Nova Composição -->
        <div class="row q-gutter-sm justify-center q-mb-lg">
          <q-input
            v-model="newTitle"
            dense
            filled
            dark
            color="secondary"
            placeholder="Nome da nova música..."
            class="new-title-input"
            @keyup.enter="handleCreate"
          />
          <q-btn
            color="secondary"
            label="Criar Música"
            icon="add"
            class="br-8 font-bold"
            @click="handleCreate"
          />
        </div>

        <q-separator dark class="q-my-md" />

        <!-- Lista existente -->
        <div v-if="store.compositions.length > 0" class="text-left">
          <div class="text-caption text-grey-5 q-mb-sm">Recentes:</div>
          <q-list dark separator class="rounded-borders bg-dark-card border-translucent">
            <q-item
              v-for="comp in store.compositions"
              :key="comp.id ?? comp.title"
              clickable
              v-ripple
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
        <p v-else class="text-caption text-grey-6 q-mt-md">
          Nenhuma composição criada ainda.
        </p>
      </div>
    </div>

    <!-- ===================================== -->
    <!-- WORKSPACE - EDIÇÃO DA COMPOSIÇÃO ATIVA -->
    <!-- ===================================== -->
    <div v-else class="workspace-root row no-wrap" style="min-height: 100vh;">

      <!-- Sidebar de Paleta/Utilitários (oculta por padrão, toggle via botão) -->
      <transition name="slide-sidebar">
        <div v-show="sidebarOpen" class="sidebar-panel">
          <CompositionSidebar />
        </div>
      </transition>

      <!-- Conteúdo Principal (ocupa todo o espaço restante) -->
      <div class="col column no-wrap workspace-content q-pa-lg" style="overflow-y: auto; min-height: 100vh;">

        <!-- ─── CABEÇALHO ─── -->
        <div class="row items-center q-mb-lg no-wrap">
          <!-- Botão toggle sidebar -->
          <q-btn flat round dense icon="settings" color="grey-5" class="q-mr-sm" @click="sidebarOpen = !sidebarOpen">
            <q-tooltip>{{ sidebarOpen ? 'Fechar configurações de estrutura' : 'Configurar estrutura da música' }}</q-tooltip>
          </q-btn>

          <!-- Título editável -->
          <q-input
            v-model="store.activeComposition.title"
            borderless
            dark
            color="secondary"
            class="col title-input"
            input-style="font-size: 28px; font-weight: 800; font-family: 'Outfit', sans-serif; padding: 0;"
            placeholder="Título da música..."
          />

          <!-- Autosave status -->
          <div class="row items-center q-gutter-x-xs text-grey-6 q-mx-md">
            <q-icon
              :name="store.isSaving ? 'cloud_upload' : 'cloud_done'"
              :color="store.isSaving ? 'warning' : 'positive'"
              size="xs"
            />
            <span class="text-caption gt-xs">{{ store.isSaving ? 'Salvando...' : 'Salvo' }}</span>
          </div>

          <!-- Ações -->
          <q-btn
            flat
            round
            dense
            icon="psychology"
            color="secondary"
            @click="freewritingOpen = true"
          >
            <q-tooltip>Escrita Livre</q-tooltip>
          </q-btn>
          <q-btn flat round dense icon="arrow_back" color="grey-4" class="q-ml-xs" @click="backToList">
            <q-tooltip>Voltar para lista</q-tooltip>
          </q-btn>
        </div>

        <!-- ─── LISTA DE SEÇÕES (DRAGGABLE) ─── -->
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

        <!-- ─── CARD DE ADICIONAR NOVA SEÇÃO ─── -->
        <div class="add-section-card q-mt-md row items-center q-pa-md" @click.stop>
          <q-icon name="add_circle_outline" color="secondary" size="md" class="q-mr-md" />
          <div class="col">
            <div class="text-subtitle2 text-grey-3 q-mb-xs">Adicionar nova seção</div>
            <div class="row q-gutter-sm items-center">
              <q-select
                v-model="newSectionType"
                :options="sectionTypeOptions"
                dense
                filled
                dark
                color="secondary"
                label="Tipo"
                class="new-section-select"
                emit-value
                map-options
              />
              <q-btn
                color="secondary"
                icon="add"
                label="Criar"
                dense
                class="br-8"
                @click="addSection"
              />
            </div>
          </div>
        </div>

      </div>
    </div>

    <!-- Modal Escrita Livre -->
    <FreewritingModal v-model="freewritingOpen" />
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useCompositionStore } from 'src/stores/composition-store';
import { useQuasar } from 'quasar';
import draggable from 'vuedraggable';
import type { SectionType } from 'src/components/models';
import CompositionSidebar from 'src/components/CompositionSidebar.vue';
import SectionBlock from 'src/components/SectionBlock.vue';
import FreewritingModal from 'src/components/FreewritingModal.vue';

const $q = useQuasar();
const store = useCompositionStore();

const sidebarOpen = ref(false);
const freewritingOpen = ref(false);
const newTitle = ref('');
const newSectionType = ref<SectionType>('VERSE');

const sectionTypeOptions = computed(() =>
  store.activeComposition?.structures?.map((s) => ({
    label: s.name,
    value: s.id,
  })) ?? []
);


onMounted(async () => {
  $q.loading.show({ message: 'Carregando composições...' });
  await store.fetchCompositions();
  $q.loading.hide();
});

const activeSections = computed({
  get: () => store.activeComposition?.sections || [],
  set: (val) => store.updateSectionsOrder(val),
});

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
  } catch {
    $q.notify({ message: 'Falha ao criar música. Faça login novamente.', color: 'negative', icon: 'warning' });
  }
};

const handleSelect = async (id: string) => {
  $q.loading.show({ message: 'Carregando música...' });
  await store.selectComposition(id);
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
.workspace-root {
  align-items: stretch;
}

/* Sidebar Panel */
.sidebar-panel {
  width: 280px;
  min-width: 280px;
  max-width: 280px;
  background: rgba(16, 16, 24, 0.97);
  backdrop-filter: blur(14px);
  border-right: 1px solid rgba(255, 255, 255, 0.07);
  overflow-y: auto;
}

/* Transição slide da sidebar */
.slide-sidebar-enter-active,
.slide-sidebar-leave-active {
  transition: all 0.35s cubic-bezier(0.25, 0.8, 0.25, 1);
  overflow: hidden;
}
.slide-sidebar-enter-from,
.slide-sidebar-leave-to {
  width: 0 !important;
  min-width: 0 !important;
  opacity: 0;
}

/* Título editável */
.title-input :deep(input) {
  caret-color: #26a69a;
  padding: 0;
}
.title-input :deep(.q-field__control::before) {
  border: none !important;
}

/* Card adicionar seção */
.add-section-card {
  background: rgba(38, 38, 55, 0.35);
  border: 2px dashed rgba(38, 166, 154, 0.35);
  border-radius: 14px;
  cursor: default;
  transition: border-color 0.25s, background 0.25s;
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

.br-8 {
  border-radius: 8px;
}

/* Ghost de drag */
.ghost-section {
  opacity: 0.25;
  background: rgba(38, 166, 154, 0.15) !important;
  border: 2px dashed #26a69a !important;
}

/* Fade-in na tela inicial */
.animate-fade {
  animation: fadeIn 0.45s ease-out;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(12px) scale(0.98); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}
</style>
