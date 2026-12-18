import httpClient from '../api/httpClient'

/**
 * Disasters, Affected Areas, Severity Assessments & IMD Weather API Service
 * Maps to: DisasterController & SeverityService
 * Tables: disaster_events, affected_areas, severity_assessments, weather_observations
 * Status: AWAITING BACKEND IMPLEMENTATION
 */
export const mapService = {
  getDisasters: (params) => httpClient.get('/disasters', { params }),
  createDisaster: (payload) => httpClient.post('/disasters', payload),
  getAffectedAreas: (params) => httpClient.get('/disasters/affected-areas', { params }),
  createAffectedArea: (payload) => httpClient.post('/disasters/affected-areas', payload),
  getSeverityAssessments: (params) => httpClient.get('/severity-assessments', { params }),
  submitSeverityAssessment: (payload) => httpClient.post('/severity-assessments', payload),

  // IMD Weather Observations (awaiting backend IMD proxy/scheduler)
  getWeatherObservations: (params) => httpClient.get('/weather/observations', { params }),
  saveWeatherObservationNote: (id, payload) =>
    httpClient.patch(`/weather/observations/${id}`, payload),

  // OpenStreetMap Nominatim free geocoding lookup for location search
  searchLocation: async (query) => {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(
      query
    )}`
    const res = await fetch(url, { headers: { Accept: 'application/json' } })
    if (!res.ok) throw new Error('Location search temporarily unavailable')
    return res.json()
  },
}
