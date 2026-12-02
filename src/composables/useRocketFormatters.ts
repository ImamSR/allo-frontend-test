// Safe display formatters for optional rocket fields.

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
})

export function useRocketFormatters () {
  function formatLaunchCost (cost: number | null): string {
    if (cost === null || !Number.isFinite(cost)) return 'Not disclosed'
    return currencyFormatter.format(cost)
  }

  function formatFirstFlight (date: string | null): string {
    if (!date) return 'Unknown'
    const parsed = new Date(`${date}T00:00:00`)
    return Number.isNaN(parsed.getTime()) ? date : dateFormatter.format(parsed)
  }

  function formatText (value: string | null, fallback = 'No information available.'): string {
    return value && value.trim() ? value : fallback
  }

  return {
    formatLaunchCost,
    formatFirstFlight,
    formatText,
  }
}
