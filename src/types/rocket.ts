// Rocket API DTOs and normalized domain types.

export interface LauncherManufacturerDto {
  country_code?: string | null
  name?: string | null
}

export interface LauncherApiDto {
  id: number
  full_name?: string | null
  name?: string | null
  description?: string | null
  image_url?: string | null
  launch_cost?: number | string | null
  maiden_flight?: string | null
  manufacturer?: LauncherManufacturerDto | null
}

export interface LauncherListResponseDto {
  count: number
  results: LauncherApiDto[]
}

export type StorageScope = 'local' | 'session'

export interface Rocket {
  id: string
  fullName: string
  description: string | null
  imageUrl: string | null
  launchCost: number | null
  country: string | null
  firstFlight: string | null
  isLocal?: boolean
  storage?: StorageScope
}

export interface NewRocketInput {
  fullName: string
  description: string
  imageUrl: string
  launchCost: number | null
  country: string
  firstFlight: string
  storage: StorageScope
}
