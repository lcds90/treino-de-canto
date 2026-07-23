<template>
  <div class="structure-sidebar q-pa-md text-white">
    <!-- ── Cabeçalho ── -->
    <div class="row items-center q-mb-lg">
      <q-icon name="settings" color="secondary" size="sm" class="q-mr-sm" />
      <div class="text-subtitle1 text-weight-bold">{{ $t('composition.sidebarTitle') }}</div>
    </div>
    <p class="text-caption text-grey-5 q-mb-lg" style="line-height: 1.5;">
      {{ $t('composition.sidebarCaption') }}
    </p>

    <!-- ── Lista de Estruturas ── -->
    <div class="q-gutter-y-xs">
      <div
        v-for="struct in structures"
        :key="struct.id"
        class="structure-item row items-center q-pa-sm rounded-borders no-wrap"
      >
        <!-- Bolinha de cor (abre color picker) -->
        <q-btn flat round dense padding="2px" class="q-mr-sm" @click.stop>
          <div
            class="color-dot"
            :style="{ background: struct.color }"
          />
          <q-menu anchor="bottom left" self="top left" :offset="[0, 4]">
            <q-color
              :model-value="struct.color"
              @update:model-value="(c) => store.updateStructure(struct.id, { color: String(c ?? '') })"
              no-header
              no-footer
              class="my-color-picker"
            />
          </q-menu>
          <q-tooltip>{{ $t('composition.changeColor') }}</q-tooltip>
        </q-btn>

        <!-- Nome (editável inline) -->
        <div class="col">
          <template v-if="editingId === struct.id">
            <q-input
              v-model="editingName"
              dense
              borderless
              dark
              autofocus
              color="secondary"
              input-style="font-size:13px; font-weight:600;"
              @keyup.enter="saveEdit"
              @keyup.esc="cancelEdit"
            />
          </template>
          <template v-else>
            <span class="text-caption text-weight-bold">{{ struct.name }}</span>
            <q-badge
              v-if="struct.isBuiltin"
              color="grey-8"
              text-color="grey-4"
              class="q-ml-xs"
              style="font-size:9px;"
            >{{ $t('composition.builtinBadge') }}</q-badge>
          </template>
        </div>

        <!-- Ações -->
        <div class="row items-center q-gutter-x-xs q-ml-xs">
          <!-- Lápis de edição de nome -->
          <template v-if="editingId === struct.id">
            <q-btn flat round dense icon="check" color="positive" size="xs" @click="saveEdit">
              <q-tooltip>{{ $t('composition.save') }}</q-tooltip>
            </q-btn>
            <q-btn flat round dense icon="close" color="grey-5" size="xs" @click="cancelEdit">
              <q-tooltip>{{ $t('composition.cancel') }}</q-tooltip>
            </q-btn>
          </template>
          <template v-else>
            <q-btn flat round dense icon="edit" color="grey-4" size="xs" @click="startEdit(struct)">
              <q-tooltip>{{ $t('composition.editName') }}</q-tooltip>
            </q-btn>
            <q-btn
              flat round dense icon="delete_outline" color="red-4" size="xs"
              :disabled="struct.isBuiltin"
              @click="confirmDeleteStructure(struct)"
            >
              <q-tooltip>{{ struct.isBuiltin ? $t('composition.cantDeleteBuiltin') : $t('composition.deleteStructure') }}</q-tooltip>
            </q-btn>
          </template>
        </div>
      </div>
    </div>

    <q-separator dark class="q-my-md" />

    <!-- ── Adicionar Nova Estrutura ── -->
    <div class="text-caption text-grey-4 q-mb-sm text-weight-bold">{{ $t('composition.customStructureTitle') }}</div>
    <div class="column q-gutter-y-sm">
      <q-input
        v-model="newStructName"
        dense filled dark color="secondary"
        :placeholder="$t('composition.customStructurePlaceholder')"
        class="full-width"
      />
      <div class="row items-center q-gutter-sm">
        <!-- Seletor de cor da nova estrutura -->
        <q-btn flat round dense padding="4px" @click.stop>
          <div class="color-dot" :style="{ background: newStructColor }" />
          <q-menu anchor="bottom left" self="top left">
            <q-color v-model="newStructColor" no-header no-footer class="my-color-picker" />
          </q-menu>
          <q-tooltip>{{ $t('composition.colorTooltip') }}</q-tooltip>
        </q-btn>
        <q-btn
          color="secondary"
          icon="add"
          :label="$t('composition.create')"
          dense
          class="br-8 col"
          :disable="!newStructName.trim()"
          @click="handleAddStructure"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useQuasar } from 'quasar';
import type { StructureDefinition } from 'src/components/models';
import { useCompositionStore } from 'src/stores/composition-store';

const $q = useQuasar();
const store = useCompositionStore();
const { t } = useI18n();

// Estruturas da composição ativa (com fallback para padrões)
const structures = computed<StructureDefinition[]>(() => {
  return store.activeComposition?.structures ?? [];
});

// ── Edição de nome inline ──
const editingId = ref<string | null>(null);
const editingName = ref('');

const startEdit = (struct: StructureDefinition) => {
  editingId.value = struct.id;
  editingName.value = struct.name;
};

const saveEdit = () => {
  if (editingId.value && editingName.value.trim()) {
    store.updateStructure(editingId.value, { name: editingName.value.trim() });
  }
  cancelEdit();
};

const cancelEdit = () => {
  editingId.value = null;
  editingName.value = '';
};

// ── Nova estrutura ──
const newStructName = ref('');
const newStructColor = ref('#78909C');

const handleAddStructure = () => {
  if (!newStructName.value.trim()) return;
  store.addStructure(newStructName.value.trim(), newStructColor.value);
  newStructName.value = '';
  newStructColor.value = '#78909C';
  $q.notify({ message: t('composition.structureAdded'), color: 'positive', icon: 'check', timeout: 1200 });
};

// ── Confirmação ao deletar ──
const confirmDeleteStructure = (struct: StructureDefinition) => {
  $q.dialog({
    title: t('composition.deleteStructureTitle'),
    message: t('composition.deleteStructureConfirm', { name: struct.name }),
    html: true,
    cancel: { label: t('composition.cancel'), flat: true, color: 'grey-4' },
    ok: { label: t('composition.deleteBtn'), color: 'red-5' },
    persistent: true,
  }).onOk(() => {
    store.deleteStructure(struct.id);
    $q.notify({ message: t('composition.structureDeleted'), color: 'warning', icon: 'delete', timeout: 1200 });
  });
};
</script>

<style scoped>
.structure-sidebar {
  background: transparent;
}

.structure-item {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  transition: background 0.2s;
}
.structure-item:hover {
  background: rgba(255, 255, 255, 0.06);
}

.color-dot {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.25);
  cursor: pointer;
  transition: transform 0.15s;
}
.color-dot:hover {
  transform: scale(1.2);
}

.my-color-picker {
  max-width: 240px;
  background: #1e1e24;
}

.br-8 {
  border-radius: 8px;
}
</style>
