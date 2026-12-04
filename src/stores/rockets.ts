// Pinia store for rocket list, detail lookup, filtering, and localStorage/sessionStorage persistence.

import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { fetchRocketById, fetchRockets } from '@/services/rocketApi'
import type { NewRocketInput, Rocket } from '@/types/rocket'

const API_CACHE_KEY = 'allo_spacex_rockets_v1'
const LOCAL_ROCKETS_KEY = 'allo_spacex_custom_rockets_local_v1'
const SESSION_ROCKETS_KEY = 'allo_spacex_custom_rockets_session_v1'

function readStorage (storage: Storage, key: string): Rocket[] {
  try {
    const raw = storage.getItem(key)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as Rocket[]) : []
  } catch {
    return []
  }
}

function writeStorage (storage: Storage, key: string, rockets: Rocket[]): void {
  try {
    storage.setItem(key, JSON.stringify(rockets))
  } catch {
    // shortcut: ignore quota/private-mode storage errors, fall back to in-memory state
  }
}

export const useRocketStore = defineStore('rockets', () => {
  const apiRockets = ref<Rocket[]>([])
  const localRockets = ref<Rocket[]>(readStorage(localStorage, LOCAL_ROCKETS_KEY))
  const sessionRockets = ref<Rocket[]>(readStorage(sessionStorage, SESSION_ROCKETS_KEY))
  const hasLoadedList = ref(false)
  const listLoading = ref(false)
  const listError = ref<string | null>(null)

  const selectedRocket = ref<Rocket | null>(null)
  const detailLoading = ref(false)
  const detailError = ref<string | null>(null)

  const searchQuery = ref('')

  const rockets = computed<Rocket[]>(() => [
    ...sessionRockets.value,
    ...localRockets.value,
    ...apiRockets.value,
  ])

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
      const cached = readStorage(sessionStorage, API_CACHE_KEY)
      if (cached.length > 0) {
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
      writeStorage(sessionStorage, API_CACHE_KEY, data)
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

      const cached = readStorage(sessionStorage, API_CACHE_KEY)
      if (cached.length > 0) {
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
        detailError.value = 'This custom rocket is no longer in browser storage.'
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
      storage: input.storage,
    }

    if (input.storage === 'local') {
      localRockets.value = [newRocket, ...localRockets.value]
      writeStorage(localStorage, LOCAL_ROCKETS_KEY, localRockets.value)
    } else {
      sessionRockets.value = [newRocket, ...sessionRockets.value]
      writeStorage(sessionStorage, SESSION_ROCKETS_KEY, sessionRockets.value)
    }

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
