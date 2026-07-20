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
          Escrita Livre (Brainstorm)
        </div>
        <q-space />
        <q-btn icon="close" flat round dense v-close-popup class="text-grey-5" />
      </q-card-section>

      <q-card-section class="q-pt-md">
        <p class="text-caption text-grey-4">
          Escreva aqui suas ideias soltas, sentimentos, rimas e rascunhos. Esse texto é geral para
          toda a música e é salvo automaticamente.
        </p>
        <q-input
          v-model="text"
          type="textarea"
          filled
          dark
          color="secondary"
          rows="15"
          placeholder="Comece a digitar sua tempestade de ideias aqui..."
          class="freewriting-input"
          input-style="font-family: 'Outfit', sans-serif; font-size: 15px; line-height: 1.6;"
        />
      </q-card-section>

      <q-card-actions align="right" class="q-px-md q-pb-md">
        <q-btn flat label="Fechar" color="grey-4" v-close-popup class="br-8" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useCompositionStore } from 'src/stores/composition-store';

const props = defineProps<{
  modelValue: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void;
}>();

const store = useCompositionStore();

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
</script>

<style scoped>
.freewriting-card {
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
}

.freewriting-input :deep(.q-field__control) {
  border-radius: 12px;
  background: rgba(10, 10, 15, 0.4) !important;
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.br-8 {
  border-radius: 8px;
}
</style>
