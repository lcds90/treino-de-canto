<template>
  <q-page class="q-pa-md max-width-container mx-auto">
    <div class="q-mb-xl q-mt-lg" ref="heroRef">
      <h1 class="text-h4 text-weight-bold text-white q-mb-xl">
        Você está evoluindo, {{ authStore.user?.email ? authStore.user.email.split('@')[0] : 'Cantor' }}!
      </h1>

      <!-- Incentivo à Prática -->
      <div class="text-h6 text-white q-mb-sm">Incentivo à Prática</div>
      <div class="row q-col-gutter-md q-mb-lg">
        <div class="col-12 col-md-6">
          <q-card class="bg-transparent border-white-1 rounded-borders q-pa-md flex flex-center" style="height: 100%;">
            <div class="text-h6 text-weight-bold text-white">🔥 Inicie sua sequência de treinos! 🔥</div>
          </q-card>
        </div>
        <div class="col-12 col-md-6">
          <q-card class="bg-transparent border-white-1 rounded-borders q-pa-md flex flex-center" style="height: 100%;">
            <div class="text-h6 text-white">Última Ofensiva Conquistada: <span class="text-weight-bold">{{ currentStreak }} dias</span></div>
          </q-card>
        </div>
      </div>

      <!-- Seu Desempenho e Botão -->
      <div class="row q-col-gutter-md q-mb-xl">
        <div class="col-12 col-md-8">
          <q-card class="bg-transparent border-white-1 rounded-borders q-pa-md">
            <div class="row justify-between items-center q-mb-md">
              <div class="text-h6 text-white">Seu Desempenho (Visão por Gráfico)</div>
              <div class="row">
                <q-btn outline color="white" label="Gráfico (padrão)" class="rounded-borders q-mr-sm" size="sm" />
                <q-btn outline color="white" label="Lista" class="rounded-borders" size="sm" />
              </div>
            </div>
            <PerformanceChart :chartData="weeklyChartData" />
          </q-card>
        </div>
        <div class="col-12 col-md-4 flex flex-center">
          <q-btn
            ref="btnRef"
            color="teal-4"
            text-color="dark"
            size="xl"
            rounded
            unelevated
            class="study-btn full-width shadow-4 text-weight-bold"
            @click="startStudy"
            v-test="'start-study-btn'"
          >
            {{ workoutStore.hasTrainedToday ? 'TREINAR NOVAMENTE' : 'COMEÇAR TREINO' }} 🚀
          </q-btn>
        </div>
      </div>

      <!-- Histórico de Treinos -->
      <div class="q-mb-xl">
        <q-card class="bg-transparent border-white-1 rounded-borders q-pa-md">
          <div class="text-h6 text-white q-mb-md">Histórico de Treinos</div>
<!--           <WorkoutHistoryTable /> -->
        </q-card>
      </div>

    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import gsap from 'gsap';
import { useQuasar } from 'quasar';
import { storeToRefs } from 'pinia';
import { useWorkoutStore } from 'src/stores/workout-store';
import { useMetricsStore } from 'src/stores/metrics-store';
import { useAuthStore } from 'src/stores/auth-store';

import PerformanceChart from 'src/components/PerformanceChart.vue';
/* import WorkoutHistoryTable from 'src/components/WorkoutHistoryTable.vue'; */

const $q = useQuasar();
const router = useRouter();

const workoutStore = useWorkoutStore();
const metricsStore = useMetricsStore();
const authStore = useAuthStore();

const { currentStreak, weeklyChartData } = storeToRefs(metricsStore);

const heroRef = ref<HTMLElement | null>(null);
const btnRef = ref<any | null>(null);

onMounted(() => {
  setTimeout(() => {
    if (heroRef.value && btnRef.value) {
      const tl = gsap.timeline();
      tl.from(heroRef.value, { y: -30, opacity: 0, duration: 0.8, ease: 'power3.out' })
        .from(btnRef.value.$el, { duration: 0.6, ease: 'back.out(1.5)' }, '-=0.4');

      gsap.to(btnRef.value.$el, {
        y: -5,
        duration: 1.2,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: 1,
      });
    }
  }, 100);
});

const startStudy = () => {
  if (!btnRef.value) return;
  const btnElement = btnRef.value.$el;

  gsap.to(btnElement, {
    scale: 0.9,
    duration: 0.1,
    yoyo: true,
    repeat: 1,
    onComplete: () => {
      void router.push('/treino');
      $q.notify({ type: 'positive', message: '🚀 Treino iniciado!' });
    },
  });
};
</script>

<style scoped>
.max-width-container {
  max-width: 1000px;
  margin-left: auto;
  margin-right: auto;
}

.border-white-1 {
  border: 1px solid rgba(255, 255, 255, 0.2);
}
body.body--light .border-white-1 {
  border: 1px solid rgba(0, 0, 0, 0.12);
}

.study-btn {
  padding: 12px 64px;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
  border-radius: 8px;
}
.study-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 15px rgba(0, 0, 0, 0.2) !important;
}

/* Adjust text colors for light mode fallback */
body.body--light .text-white {
  color: #333 !important;
}
body.body--light .bg-transparent {
  background-color: transparent !important;
}
</style>
