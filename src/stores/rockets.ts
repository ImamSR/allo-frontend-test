// Pinia store for rocket list, detail lookup, filtering, local additions, and sessionStorage cache.

import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { fetchRocketById, fetchRockets } from '@/services/rocketApi'
import type { NewRocketInput, Rocket } from '@/types/rocket'

const CACHE_KEY = 'allo_spacex_rockets_v1'

function readCachedRockets (): Rocket[] | null {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as Rocket[]) : null
  } catch {
    return null
  }
}

function writeCachedRockets (rockets: Rocket[]): void {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(rockets))
  } catch {
    // shortcut: ignore quota/private-mode storage errors, fall back to in-memory cache
  }
}

export const useRocketStore = defineStore('rockets', () => {
  const apiRockets = ref<Rocket[]>([])
  const localRockets = ref<Rocket[]>([])
  const hasLoadedList = ref(false)
  const listLoading = ref(false)
  const listError = ref<string | null>(null)

  const selectedRocket = ref<Rocket | null>(null)
  const detailLoading = ref(false)
  const detailError = ref<string | null>(null)

  const searchQuery = ref('')

  const rockets = computed<Rocket[]>(() => [...localRockets.value, ...apiRockets.value])

  const filteredRockets = computed<Rocket[]>(() => {
    const query = searchQuery.value.trim().toLowerCase()
    if (!query) return rockets.value

    return rockets.value.filter(rocket =>
      rocket.fullName.toLowerCase().includes(query)
      || (rocket.description?.toLowerCase().includes(query) ?? false)
      || (rocket.country?.toLowerCase().includes(query) ?? false),
    )
  })

  function findRocketById (id: string): Rocket | undefined {
    return rockets.value.find(rocket => rocket.id === id)
  }

  async function loadRockets (force = false): Promise<void> {
    if (!force && hasLoadedList.value && apiRockets.value.length > 0) return

    if (!force) {
      const cached = readCachedRockets()
      if (cached && cached.length > 0) {
        apiRockets.value = cached
        hasLoadedList.value = true
        listError.value = null
        return
      }
    }

    listLoading.value = true
    listError.value = null
    try {
      const data = await fetchRockets()
      apiRockets.value = data
      hasLoadedList.value = true
      writeCachedRockets(data)
    } catch (err) {
      listError.value = err instanceof Error ? err.message : 'Failed to load rockets.'
    } finally {
      listLoading.value = false
    }
  }

  async function loadRocketById (id: string, force = false): Promise<void> {
    detailError.value = null

    if (!force) {
      const existing = findRocketById(id)
      if (existing) {
        selectedRocket.value = existing
        return
      }

      const cached = readCachedRockets()
      if (cached) {
        if (!hasLoadedList.value) {
          apiRockets.value = cached
          hasLoadedList.value = true
        }
        const fromCache = cached.find(rocket => rocket.id === id)
        if (fromCache) {
          selectedRocket.value = fromCache
          return
        }
      }
    }

    if (id.startsWith('local-')) {
      selectedRocket.value = findRocketById(id) ?? null
      if (!selectedRocket.value) {
        detailError.value = 'This locally added rocket is no longer in memory.'
      }
      return
    }

    detailLoading.value = true
    selectedRocket.value = null
    try {
      selectedRocket.value = await fetchRocketById(id)
    } catch (err) {
      detailError.value = err instanceof Error ? err.message : 'Failed to load rocket details.'
    } finally {
      detailLoading.value = false
    }
  }

  function addRocket (input: NewRocketInput): Rocket {
    const newRocket: Rocket = {
      id: `local-${Date.now()}`,
      fullName: input.fullName.trim(),
      description: input.description.trim() || null,
      imageUrl: input.imageUrl.trim() || null,
      launchCost: input.launchCost,
      country: input.country.trim().toUpperCase() || null,
      firstFlight: input.firstFlight.trim() || null,
      isLocal: true,
    }
    localRockets.value = [newRocket, ...localRockets.value]
    return newRocket
  }

  return {
    rockets,
    filteredRockets,
    searchQuery,
    listLoading,
    listError,
    selectedRocket,
    detailLoading,
    detailError,
    loadRockets,
    loadRocketById,
    addRocket,
  }
})
