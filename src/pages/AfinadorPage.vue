<template>
  <q-page class="flex flex-center hex-bg" :class="{ 'dark-theme-override': true }">
    <div class="column items-center max-width-container full-width q-pa-md" style="min-height: 80vh">
      
      <div class="text-center q-mb-xl">
        <h1 class="text-h3 text-weight-bold text-blue-4 glow-text q-mb-none">
          Afinador de Referência
        </h1>
      </div>

      <div class="row full-width justify-between items-center q-mb-xl">
        <!-- Analog Dial (Fake UI for Pitch Detection) -->
        <div class="col-12 col-md-5 flex flex-center">
          <div class="analog-dial-container position-relative">
            <div class="dial-circle shadow-10 flex flex-center column">
              <div class="dial-needle"></div>
              <div class="text-blue-3 text-weight-bold q-mt-xl">
                Sua Voz: <span class="text-green-4">[Detectando...]</span>
              </div>
              <div class="text-blue-3 text-caption">
                Diferença: <span class="text-grey-5">N/A</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Vocal Range Selector -->
        <div class="col-12 col-md-5 flex flex-center column">
          <div class="vocal-range-display bg-dark-glass q-pa-md shadow-6">
            <div class="text-blue-3 text-weight-bold q-mb-sm">Classificação Vocal:</div>
            <q-select
              v-model="selectedVocalRange"
              :options="vocalRangeOptions"
              outlined
              dense
              dark
              color="blue-4"
              emit-value
              map-options
              class="glow-select"
            />
            <div class="text-caption text-blue-2 q-mt-sm opacity-80">
              Ajusta automaticamente a oitava do teclado
            </div>
          </div>
        </div>
      </div>

      <!-- Keyboard -->
      <div class="keyboard-wrapper shadow-up-10">
        <ReferenceKeyboard hide-close large />
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import ReferenceKeyboard from 'src/components/ReferenceKeyboard.vue';
import { useSettingsStore } from 'src/stores/settings-store';
import { VOCAL_RANGES } from 'src/services';

const settingsStore = useSettingsStore();

const selectedVocalRange = computed({
  get() {
    return settingsStore.vocalRange;
  },
  set(val) {
    settingsStore.updateVocalRange(val);
  }
});

const vocalRangeOptions = Object.entries(VOCAL_RANGES).map(([key, info]) => ({
  label: `${info.name} (${info.description})`,
  value: key
}));
</script>

<style scoped>
.max-width-container {
  max-width: 1200px;
}

/* Hexagonal background */
.hex-bg {
  background-color: #0a0a0a;
  background-image: 
    radial-gradient(circle at center, rgba(30, 136, 229, 0.15) 0%, transparent 60%),
    url("data:image/svg+xml,%3Csvg width='60' height='103.92304845413263' viewBox='0 0 60 103.92304845413263' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 103.92304845413263L0 86.60254037844386L0 51.96152422706631L30 34.64101615137754L60 51.96152422706631L60 86.60254037844386Z' fill='none' stroke='%23222' stroke-width='1'/%3E%3Cpath d='M30 51.96152422706631L0 34.64101615137754L0 0L30 -17.32050807568877L60 0L60 34.64101615137754Z' fill='none' stroke='%23222' stroke-width='1'/%3E%3C/svg%3E");
  background-size: 80px 138.56px;
  background-attachment: fixed;
}

.glow-text {
  text-shadow: 0 0 15px rgba(66, 165, 245, 0.6);
}

.analog-dial-container {
  width: 280px;
  height: 280px;
  background: radial-gradient(circle, #1a2a3a 0%, #0d151d 100%);
  border-radius: 50%;
  border: 4px solid #1e88e5;
  box-shadow: 0 0 30px rgba(30, 136, 229, 0.4), inset 0 0 20px rgba(0,0,0,0.8);
  position: relative;
}

.dial-circle {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  position: relative;
}

.dial-needle {
  width: 4px;
  height: 100px;
  background: linear-gradient(to top, transparent, #64b5f6);
  position: absolute;
  top: 40px;
  transform-origin: bottom center;
  transform: rotate(-30deg); /* Dummy rotation */
  filter: drop-shadow(0 0 8px #64b5f6);
  border-radius: 2px;
}

.dial-needle::after {
  content: '';
  width: 12px;
  height: 12px;
  background-color: #64b5f6;
  border-radius: 50%;
  position: absolute;
  bottom: -6px;
  left: -4px;
}

.bg-dark-glass {
  background: rgba(10, 20, 30, 0.7);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(66, 165, 245, 0.3);
  border-radius: 12px;
  min-width: 300px;
}

.glow-select {
  box-shadow: 0 0 10px rgba(30, 136, 229, 0.2);
}

.keyboard-wrapper {
  background-color: #111;
  border-radius: 16px;
  overflow: hidden;
  width: 100%;
  box-shadow: 0 0 40px rgba(30, 136, 229, 0.15);
  border: 1px solid rgba(255,255,255,0.05);
  margin-top: -20px;
}

/* Force elements to look right even if $q.dark.isActive is false, to match the layout image exactly */
.dark-theme-override {
  color: white;
}
</style>
