<template>
  <div
    v-if="loading"
    class="d-flex flex-column align-center justify-center py-16 text-center"
    role="status"
    aria-live="polite"
  >
    <v-progress-circular
      color="primary"
      indeterminate
      size="48"
      class="mb-4"
    />
    <p class="text-body-1 text-medium-emphasis">
      {{ loadingText }}
    </p>
  </div>

  <v-alert
    v-else-if="error"
    type="error"
    variant="tonal"
    class="my-6"
    prominent
  >
    <div class="d-flex flex-column flex-sm-row align-sm-center justify-space-between ga-4">
      <div>
        <div class="text-subtitle-1 font-weight-medium">
          Something went wrong
        </div>
        <div class="text-body-2">
          {{ error }}
        </div>
      </div>
      <v-btn
        color="error"
        variant="elevated"
        prepend-icon="mdi-refresh"
        @click="emit('retry')"
      >
        Retry
      </v-btn>
    </div>
  </v-alert>
</template>

<script lang="ts" setup>
// Shared loading and error-with-retry UI state.

withDefaults(defineProps<{
  loading: boolean
  error: string | null
  loadingText?: string
}>(), {
  loadingText: 'Loading rockets...',
})

const emit = defineEmits<{
  retry: []
}>()
</script>
