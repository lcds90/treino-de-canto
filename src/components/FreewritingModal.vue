<template>
  <q-dialog v-model="isOpen" persistent backdrop-filter="blur(4px)">
    <q-card
      class="freewriting-card text-white shadow-24"
      style="
        width: 700px;
        max-width: 90vw;
        background: rgba(30, 30, 40, 0.85);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 16px;
      "
    >
      <q-card-section class="row items-center q-pb-none">
        <div class="text-h6 font-bold flex items-center">
          <q-icon name="psychology" class="q-mr-sm text-secondary" size="md" />
          {{ $t('composition.freewritingTitle') }}
        </div>
        <q-space />
        <q-btn icon="close" flat round dense v-close-popup class="text-grey-5" />
      </q-card-section>

      <q-card-section class="q-pt-md">
        <p class="text-caption text-grey-4">
          {{ $t('composition.freewritingCaption') }}
        </p>
        <q-editor
          v-model="text"
          class="freewriting-editor"
          min-height="320px"
          :toolbar="richToolbar"
          :placeholder="$t('composition.freewritingPlaceholder')"
        />
      </q-card-section>

      <q-card-actions align="right" class="q-px-md q-pb-md">
        <q-btn flat :label="$t('composition.close')" color="grey-4" v-close-popup class="br-8" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useCompositionStore } from 'src/stores/composition-store';
import { useI18n } from 'vue-i18n';

const props = defineProps<{
  modelValue: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void;
}>();

const store = useCompositionStore();
const { t } = useI18n();

const isOpen = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
});

const text = computed({
  get: () => store.activeComposition?.freewritingText || '',
  set: (val) => {
    if (store.activeComposition) {
      store.activeComposition.freewritingText = val;
    }
  },
});

// Toolbar do q-editor (Rich Text)
const richToolbar = [
  ['bold', 'italic', 'underline', 'strike'],
  ['unordered', 'ordered'],
  ['undo', 'redo'],
  [{ label: t('composition.titleLabel'), fixedLabel: true, list: 'no-icons', options: ['h1', 'h2', 'h3', 'p'] }],
  ['hr', 'link'],
  ['removeFormat'],
];
</script>

<style scoped>
.freewriting-card {
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
}

.freewriting-editor {
  border-radius: 12px;
  overflow: hidden;
  font-family: 'Outfit', sans-serif;
  font-size: 15px;
}
.freewriting-editor :deep(.q-editor__toolbar) {
  background: rgba(10, 10, 18, 0.7);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}
.freewriting-editor :deep(.q-editor__toolbar .q-btn) {
  color: #a1a1aa;
}
.freewriting-editor :deep(.q-editor__toolbar .q-btn:hover) {
  color: #26a69a;
}
.freewriting-editor :deep(.q-editor__content) {
  background: rgba(10, 10, 18, 0.45);
  color: #d4d4d8;
  line-height: 1.75;
  border: none;
}
.freewriting-editor :deep(.q-editor__content h1),
.freewriting-editor :deep(.q-editor__content h2),
.freewriting-editor :deep(.q-editor__content h3) {
  color: #ffffff;
  margin: 0.4em 0 0.2em;
}
.freewriting-editor :deep(.q-editor__content strong) { color: #f4f4f5; }
.freewriting-editor :deep(.q-editor__content em)     { color: #a1a1aa; }
.freewriting-editor :deep(.q-editor__content p)      { margin: 0.35em 0; }
.freewriting-editor :deep(.q-editor__content ul),
.freewriting-editor :deep(.q-editor__content ol)     { padding-left: 1.4em; margin: 0.35em 0; }

.br-8 {
  border-radius: 8px;
}
</style>
