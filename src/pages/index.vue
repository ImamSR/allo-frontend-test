<template>
  <section>
    <div class="mb-6">
      <h1 class="text-h4 font-weight-bold mb-1">
        SpaceX Rocket Fleet
      </h1>
      <p class="text-body-2 text-medium-emphasis">
        Explore launch vehicles from Launch Library 2 or add a custom rocket to this session.
      </p>
    </div>

    <RocketFilterBar
      v-model="store.searchQuery"
      @add="isAddDialogOpen = true"
    />

    <StateFeedback
      v-if="store.listLoading || store.listError"
      :loading="store.listLoading"
      :error="store.listError"
      loading-text="Loading SpaceX rockets..."
      @retry="store.loadRockets(true)"
    />

    <template v-else>
      <v-sheet
        v-if="store.filteredRockets.length === 0"
        rounded="lg"
        border
        class="pa-10 text-center"
      >
        <v-icon
          icon="mdi-magnify-close"
          size="40"
          class="mb-2 text-medium-emphasis"
        />
        <p class="text-body-1 mb-3">
          No rockets match your filter.
        </p>
        <v-btn
          v-if="store.searchQuery"
          variant="tonal"
          color="primary"
          @click="store.searchQuery = ''"
        >
          Clear Filter
        </v-btn>
      </v-sheet>

      <v-row v-else>
        <v-col
          v-for="rocket in store.filteredRockets"
          :key="rocket.id"
          cols="12"
          sm="6"
          md="4"
        >
          <RocketCard :rocket="rocket" />
        </v-col>
      </v-row>
    </template>

    <AddRocketDialog
      v-model="isAddDialogOpen"
      @submit="handleAddRocket"
    />
  </section>
</template>

<script lang="ts" setup>
// Rocket list screen (/).

import { onMounted, ref } from 'vue'
import { useRocketStore } from '@/stores/rockets'
import type { NewRocketInput } from '@/types/rocket'

const store = useRocketStore()
const isAddDialogOpen = ref(false)

onMounted(() => {
  store.loadRockets()
})

function handleAddRocket (payload: NewRocketInput) {
  store.addRocket(payload)
}
</script>
