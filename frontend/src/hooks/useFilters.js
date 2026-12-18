import { useMemo, useState } from 'react'

export function useFilters(items = [], initialFilters = {}) {
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState(initialFilters)

  function setFilter(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }))
  }

  function resetFilters() {
    setSearch('')
    setFilters(initialFilters)
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return items.filter((item) => {
      for (const [k, v] of Object.entries(filters)) {
        if (v && v !== 'ALL' && String(item[k] ?? '') !== String(v)) {
          return false
        }
      }
      if (!q) return true
      return Object.values(item).some((val) =>
        String(val ?? '').toLowerCase().includes(q)
      )
    })
  }, [items, search, filters])

  return { search, setSearch, filters, setFilter, resetFilters, filtered }
}
