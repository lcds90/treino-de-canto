<template>
  <div>
    <!-- Botão proeminente no topo para criar exercício rápido -->
    <div v-if="!readOnly && !workoutStore.isWorkoutActive" class="row justify-center q-mb-lg">
      <q-btn
        color="secondary"
        icon="add"
        label="Adicionar Exercício"
        rounded
        unelevated
        @click="openCreateModal"
        class="shadow-3 q-px-lg text-weight-bold"
      />
    </div>

    <!-- Empty State -->
    <div v-if="localTasks.length === 0 && !readOnly" class="row justify-center q-my-xl">
      <div class="col-12 col-md-8 col-lg-6 text-center">
        <q-icon name="queue_music" size="80px" color="grey-4" />
        <h2 class="text-h5 text-grey-8 q-mt-md">Sua rotina está vazia</h2>
        <p class="text-grey-6 text-subtitle1">
          Adicione seu primeiro exercício para começar a treinar.
        </p>
      </div>
    </div>

    <!-- Player Mode (3D Coverflow) -->
    <div v-if="workoutStore.isWorkoutActive" class="player-container full-width column flex-center q-py-xl" style="background: radial-gradient(circle, #1a232f 0%, #0d1117 100%); min-height: 80vh; border-radius: 20px;">
      
      <div class="coverflow-wrapper relative-position full-width flex flex-center" style="height: 60vh; perspective: 1000px;">
        
        <!-- Previous Card -->
        <div v-if="currentTaskIndex > 0" 
             class="coverflow-card prev-card absolute" 
             @click="prevTask">
          <RoutineCard :readOnly="true" :task="localTasks[currentTaskIndex - 1]" :totalTasks="tasks.length" />
          <div class="overlay-dim"></div>
        </div>

        <!-- Active Card -->
        <div class="coverflow-card active-card relative-position shadow-up-10 z-max" ref="activeCardRef">
          <RoutineCard
            v-if="localTasks[currentTaskIndex]"
            :readOnly="readOnly"
            :task="localTasks[currentTaskIndex]"
            :totalTasks="tasks.length"
            @edit="openEditModal"
            @delete="openDeleteModal"
            @duplicate="openDuplicateModal"
          />
        </div>

        <!-- Next Card -->
        <div v-if="currentTaskIndex < localTasks.length - 1" 
             class="coverflow-card next-card absolute" 
             @click="nextTask">
          <RoutineCard :readOnly="true" :task="localTasks[currentTaskIndex + 1]" :totalTasks="tasks.length" />
          <div class="overlay-dim"></div>
        </div>

      </div>

      <!-- Controls -->
      <div class="row justify-center items-center q-gutter-xl q-mt-md">
        <div class="text-white text-h6 font-monospace">{{ currentTaskIndex + 1 }} / {{ localTasks.length }}</div>
        <q-icon name="swipe" size="md" color="grey-5" class="q-ml-md" />
      </div>

    </div>

    <draggable
      v-else
      v-model="localTasks"
      item-key="id"
      class="row q-col-gutter-lg justify-center"
      handle=".drag-handle"
      ghost-class="ghost-card"
      animation="200"
      :disabled="isDragDisabled || readOnly"
      @end="onDragEnd"
    >
      <template #item="{ element, index }">
        <div class="col-12 col-md-8 col-lg-6 q-mb-lg" :ref="(el) => setCardRef(el, index)">
          <RoutineCard
            :readOnly="readOnly"
            :task="element"
            :totalTasks="tasks.length"
            @edit="openEditModal"
            @delete="openDeleteModal"
            @duplicate="openDuplicateModal"
          />
        </div>
      </template>

      <template #footer>
        <div
          v-if="!readOnly && !workoutStore.isWorkoutActive"
          class="col-12 col-md-8 col-lg-6 q-mb-lg add-card-wrapper"
          ref="addCardWrapperRef"
        >
          <RoutineAdd @click="openCreateModal" />
        </div>
      </template>
    </draggable>

    <RoutineForm
      v-if="!readOnly"
      v-model="isDialogOpen"
      @saved="onTaskSaved"
      :task-to-edit="selectedTask"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick, computed } from 'vue';
import draggable from 'vuedraggable'; // Biblioteca de arrastar e soltar
import gsap from 'gsap';
import RoutineCard from 'src/components/RoutineCard.vue';
import RoutineAdd from 'src/components/RoutineAdd.vue';
import RoutineForm from 'src/components/RoutineForm.vue';
import type { RoutineTask } from 'src/components/models';
import { useRoutineStore } from 'src/stores/routine-store';
import { useWorkoutStore } from 'src/stores/workout-store';
import { storeToRefs } from 'pinia';
import { useQuasar } from 'quasar';

const props = defineProps<{
  tasks: RoutineTask[];
  readOnly: boolean;
}>();

const cardsRefs = ref<HTMLElement[]>([]);
const addCardWrapperRef = ref<HTMLElement | null>(null);
const isDialogOpen = ref(false);
const selectedTask = ref<RoutineTask | null>(null);

const routineStore = useRoutineStore();
const workoutStore = useWorkoutStore();
const { activeFilters } = storeToRefs(routineStore); // Necessário para a trava de segurança do drag
const $q = useQuasar();

// --- LÓGICA DO DRAG AND DROP ---

// O draggable precisa de um array mutável local para não quebrar o Vue
const localTasks = ref<RoutineTask[]>([]);

// Mantém o array local sincronizado com a prop
watch(
  () => props.tasks,
  (newTasks) => {
    localTasks.value = [...newTasks];
  },
  { immediate: true, deep: true },
);

// Bloqueia o arrastar se a tela estiver filtrada ou ordenada diferente de "Manual"
const isDragDisabled = computed(() => {
  return (
    activeFilters.value.search !== '' ||
    activeFilters.value.platform !== '' ||
    activeFilters.value.sortBy !== 'manual'
  );
});

// Ação disparada ao soltar o card
const onDragEnd = async () => {
  await routineStore.updateTasksOrder(localTasks.value);
};

// --- LÓGICA DE MODAIS ---

const openCreateModal = () => {
  selectedTask.value = null; // Garante que está vazio para criar
  isDialogOpen.value = true;
};

const openEditModal = (task: RoutineTask) => {
  selectedTask.value = task; // Preenche para editar
  isDialogOpen.value = true;
};

const openDeleteModal = (task: RoutineTask) => {
  $q.dialog({
    title: 'Confirmar Deleção',
    message: `Tem certeza que deseja deletar a tarefa "${task.title}"?`,
    cancel: true,
    persistent: true,
  }).onOk(() => {
    routineStore.removeTask(task.id);
  });
};

const openDuplicateModal = (task: RoutineTask) => {
  $q.dialog({
    title: props.readOnly ? 'Adicionar Rotina' : 'Duplicar Rotina',
    message: `Deseja criar uma nova tarefa baseada em "${task.title}"?`,
    cancel: true,
    persistent: true,
  }).onOk(() => {
    const { id, createdAt, updatedAt, order, ...taskData } = task; // Retiramos o order também para ir pro final da lista
    void routineStore.addTask({
      ...taskData,
      title: `${task.title} (Cópia)`,
    });
  });
};

// --- LÓGICA DO PLAYER (TELA CHEIA) ---
const currentTaskIndex = ref(0);
const activeCardRef = ref<HTMLElement | null>(null);

watch(() => workoutStore.isWorkoutActive, (isActive) => {
  if (isActive) {
    currentTaskIndex.value = 0;
  }
});

const nextTask = () => {
  if (currentTaskIndex.value < localTasks.value.length - 1) {
    gsap.to(activeCardRef.value, {
      x: -50, opacity: 0, duration: 0.2, onComplete: () => {
        currentTaskIndex.value++;
        gsap.fromTo(activeCardRef.value, {x: 50, opacity: 0}, {x: 0, opacity: 1, duration: 0.3, ease: "power2.out"});
      }
    });
  }
};

const prevTask = () => {
  if (currentTaskIndex.value > 0) {
    gsap.to(activeCardRef.value, {
      x: 50, opacity: 0, duration: 0.2, onComplete: () => {
        currentTaskIndex.value--;
        gsap.fromTo(activeCardRef.value, {x: -50, opacity: 0}, {x: 0, opacity: 1, duration: 0.3, ease: "power2.out"});
      }
    });
  }
};

// --- ANIMAÇÕES (GSAP) ---

const setCardRef = (componentInstance: any, index: number) => {
  if (componentInstance) {
    cardsRefs.value[index] = componentInstance.$el || componentInstance;
  }
};

watch(
  () => props.tasks,
  (newTasks) => {
    if (newTasks.length > 0 && !workoutStore.isWorkoutActive) {
      const validCardsRefs = cardsRefs.value.filter((el) => el !== null && el !== undefined);

      const allElementsToAnimate = [...validCardsRefs];
      if (addCardWrapperRef.value) {
        allElementsToAnimate.push(addCardWrapperRef.value);
      }

      gsap.from(allElementsToAnimate, {
        y: 40,
        opacity: 0,
        duration: 0.6,
        stagger: 0.2,
        ease: 'back.out(1.2)',
        clearProps: 'all',
      });
    }
  },
  { immediate: true },
);

// Feedback visual extra quando salva uma nova tarefa
const onTaskSaved = () => {
  console.log('Nova rotina injetada com sucesso!');
};
</script>

<style scoped>
.add-card-wrapper {
  /* Garante que o card pontilhado acompanhe a altura do conteúdo se necessário */
  display: flex;
  flex-direction: column;
}

/* Classe aplicada visualmente ao card enquanto ele está flutuando (sendo arrastado) */
.ghost-card {
  opacity: 0.4;
  filter: brightness(0.9);
  border: 2px dashed var(--q-primary);
  border-radius: 16px;
}

/* Coverflow Styles */
.coverflow-wrapper {
  overflow: hidden;
  width: 100%;
}
.coverflow-card {
  width: 60%;
  max-width: 600px;
  transition: all 0.5s cubic-bezier(0.25, 0.8, 0.25, 1);
  cursor: pointer;
}
.active-card {
  transform: scale(1) translateZ(0);
  opacity: 1;
  z-index: 10;
  cursor: default;
}
.prev-card {
  transform: scale(0.8) translateX(-60%) translateZ(-100px) rotateY(15deg);
  opacity: 0.6;
  z-index: 5;
}
.next-card {
  transform: scale(0.8) translateX(60%) translateZ(-100px) rotateY(-15deg);
  opacity: 0.6;
  z-index: 5;
}
.overlay-dim {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.4);
  border-radius: 16px;
  pointer-events: none;
}
.coverflow-card:hover:not(.active-card) .overlay-dim {
  background: rgba(0,0,0,0.2);
}
</style>
