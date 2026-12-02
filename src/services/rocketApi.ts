// Launch Library 2.2.0 fetch client with in-flight deduplication and 429 handling.

import type { LauncherApiDto, LauncherListResponseDto, Rocket } from '@/types/rocket'

const BASE_URL = 'https://lldev.thespacedevs.com/2.2.0/config/launcher'

let pendingListRequest: Promise<Rocket[]> | null = null
const pendingDetailRequests = new Map<string, Promise<Rocket>>()

function cleanString (value?: string | null): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

function parseCost (value?: number | string | null): number | null {
  if (value === null || value === undefined || value === '') return null
  const num = Number(value)
  return Number.isFinite(num) && num >= 0 ? num : null
}

export function mapDtoToRocket (dto: LauncherApiDto): Rocket {
  return {
    id: String(dto.id),
    fullName: cleanString(dto.full_name) ?? cleanString(dto.name) ?? 'Unnamed Rocket',
    description: cleanString(dto.description),
    imageUrl: cleanString(dto.image_url),
    launchCost: parseCost(dto.launch_cost),
    country: cleanString(dto.manufacturer?.country_code),
    firstFlight: cleanString(dto.maiden_flight),
  }
}

async function requestJson<T> (url: string): Promise<T> {
  let response: Response
  try {
    response = await fetch(url, { headers: { Accept: 'application/json' } })
  } catch {
    throw new Error('Network error while contacting Launch Library API. Please check your connection and retry.')
  }

  if (response.status === 429) {
    const retryAfter = response.headers.get('Retry-After')
    const waitHint = retryAfter ? ` Please retry after ${retryAfter} seconds.` : ' Please wait a moment and retry.'
    throw new Error(`API rate limit reached.${waitHint}`)
  }

  if (response.status === 404) {
    throw new Error('Rocket not found.')
  }

  if (!response.ok) {
    throw new Error(`Failed to load rocket data (HTTP ${response.status}).`)
  }

  return response.json() as Promise<T>
}

export function fetchRockets (): Promise<Rocket[]> {
  if (pendingListRequest) return pendingListRequest

  const url = `${BASE_URL}/?manufacturer__name=SpaceX&mode=detailed&limit=20`
  pendingListRequest = requestJson<LauncherListResponseDto>(url)
    .then(data => (Array.isArray(data.results) ? data.results.map(mapDtoToRocket) : []))
    .finally(() => {
      pendingListRequest = null
    })

  return pendingListRequest
}

export function fetchRocketById (id: string): Promise<Rocket> {
  const existing = pendingDetailRequests.get(id)
  if (existing) return existing

  const url = `${BASE_URL}/${encodeURIComponent(id)}/`
  const request = requestJson<LauncherApiDto>(url)
    .then(mapDtoToRocket)
    .finally(() => {
      pendingDetailRequests.delete(id)
    })

  pendingDetailRequests.set(id, request)
  return request
}
