<template>
  <v-img
    v-if="src && !hasError"
    :src="src"
    :alt="alt"
    :height="height"
    cover
    class="bg-surface-variant"
    @error="hasError = true"
  >
    <template #placeholder>
      <div class="d-flex align-center justify-center fill-height">
        <v-progress-circular
          color="primary"
          indeterminate
          size="28"
        />
      </div>
    </template>
  </v-img>

  <div
    v-else
    class="d-flex flex-column align-center justify-center bg-surface-variant text-medium-emphasis"
    :style="{ height: typeof height === 'number' ? `${height}px` : height }"
    role="img"
    :aria-label="`${alt} — image unavailable`"
  >
    <v-icon
      icon="mdi-rocket-launch-outline"
      size="48"
      class="mb-2"
    />
    <span class="text-caption">Image unavailable</span>
  </div>
</template>

<script lang="ts" setup>
// Rocket image with loading spinner and fallback when missing or broken.

import { ref, watch } from 'vue'

const props = withDefaults(defineProps<{
  src: string | null
  alt: string
  height?: number | string
}>(), {
  height: 220,
})

const hasError = ref(false)

watch(() => props.src, () => {
  hasError.value = false
})
</script>
