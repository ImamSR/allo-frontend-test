<template>
  <section>
    <v-btn
      to="/"
      variant="text"
      prepend-icon="mdi-arrow-left"
      class="mb-4 px-2"
    >
      Back to Rockets
    </v-btn>

    <StateFeedback
      v-if="store.detailLoading || store.detailError"
      :loading="store.detailLoading"
      :error="store.detailError"
      loading-text="Loading rocket details..."
      @retry="store.loadRocketById(rocketId, true)"
    />

    <v-card
      v-else-if="rocket"
      rounded="lg"
      overflow="hidden"
    >
      <v-row no-gutters>
        <v-col
          cols="12"
          md="5"
        >
          <RocketImage
            :src="rocket.imageUrl"
            :alt="rocket.fullName"
            height="100%"
            class="rocket-detail-image"
          />
        </v-col>

        <v-col
          cols="12"
          md="7"
        >
          <div class="pa-6 pa-md-8">
            <div class="d-flex align-center flex-wrap ga-2 mb-3">
              <h1 class="text-h4 font-weight-bold">
                {{ rocket.fullName }}
              </h1>
              <v-chip
                v-if="rocket.isLocal"
                size="small"
                color="primary"
                variant="tonal"
              >
                {{ rocket.storage === 'session' ? 'Saved in Session Storage' : 'Saved in Local Storage' }}
              </v-chip>
            </div>

            <p class="text-body-1 text-medium-emphasis mb-6">
              {{ formatText(rocket.description, 'No description available for this rocket.') }}
            </p>

            <v-divider class="mb-6" />

            <v-row>
              <v-col
                cols="12"
                sm="4"
              >
                <div class="text-caption text-medium-emphasis text-uppercase mb-1">
                  Cost per Launch
                </div>
                <div class="text-h6 font-weight-medium">
                  {{ formatLaunchCost(rocket.launchCost) }}
                </div>
              </v-col>

              <v-col
                cols="12"
                sm="4"
              >
                <div class="text-caption text-medium-emphasis text-uppercase mb-1">
                  Country
                </div>
                <div class="text-h6 font-weight-medium">
                  {{ formatText(rocket.country, 'Unknown') }}
                </div>
              </v-col>

              <v-col
                cols="12"
                sm="4"
              >
                <div class="text-caption text-medium-emphasis text-uppercase mb-1">
                  First Flight
                </div>
                <div class="text-h6 font-weight-medium">
                  {{ formatFirstFlight(rocket.firstFlight) }}
                </div>
              </v-col>
            </v-row>
          </div>
        </v-col>
      </v-row>
    </v-card>
  </section>
</template>

<script lang="ts" setup>
// Rocket detail screen (/rockets/:id).

import { computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useRocketFormatters } from '@/composables/useRocketFormatters'
import { useRocketStore } from '@/stores/rockets'

const route = useRoute('/rockets/[id]')
const store = useRocketStore()
const { formatLaunchCost, formatFirstFlight, formatText } = useRocketFormatters()

const rocketId = computed(() => String(route.params.id ?? ''))
const rocket = computed(() => store.selectedRocket)

onMounted(() => {
  if (rocketId.value) store.loadRocketById(rocketId.value)
})

watch(rocketId, (nextId, prevId) => {
  if (nextId && nextId !== prevId) {
    store.loadRocketById(nextId)
  }
})
</script>

<style scoped>
.rocket-detail-image {
  min-height: 300px;
}
</style>
