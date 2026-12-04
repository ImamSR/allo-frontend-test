<template>
  <v-card
    :to="`/rockets/${rocket.id}`"
    class="d-flex flex-column fill-height"
    hover
    rounded="lg"
  >
    <RocketImage
      :src="rocket.imageUrl"
      :alt="rocket.fullName"
      :height="210"
    />

    <v-card-title class="d-flex align-center justify-space-between ga-2 pt-4">
      <span class="text-truncate">{{ rocket.fullName }}</span>
      <v-chip
        v-if="rocket.isLocal"
        size="x-small"
        color="primary"
        variant="tonal"
      >
        {{ rocket.storage === 'session' ? 'Session' : 'Local' }}
      </v-chip>
    </v-card-title>

    <v-card-text class="flex-grow-1 text-body-2 text-medium-emphasis">
      <p class="rocket-description">
        {{ formatText(rocket.description, 'No description available for this rocket.') }}
      </p>
    </v-card-text>
  </v-card>
</template>

<script lang="ts" setup>
// Rocket summary card linking to its detail page.

import { useRocketFormatters } from '@/composables/useRocketFormatters'
import type { Rocket } from '@/types/rocket'

defineProps<{
  rocket: Rocket
}>()

const { formatText } = useRocketFormatters()
</script>

<style scoped>
.rocket-description {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin: 0;
}
</style>
