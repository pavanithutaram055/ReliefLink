/**
 * Central Development Mock Registry
 * STRICTLY FOR DEVELOPMENT PREVIEW MODE (VITE_USE_MOCK_DATA=true).
 * Never silently mixed with live Spring Boot API responses.
 */

export * from './mockUsers'
export * from './mockDisasters'
export * from './mockReports'
export * from './mockResources'
export * from './mockDeliveries'
export * from './mockNotifications'
export * from './mockCommunications'

export const MOCK_META = {
  source: 'DEV_PREVIEW_MOCK',
  label: 'Development Preview Dataset',
  schemaReference: 'ReliefLink/database/schema.sql (24 unique MySQL tables)',
}
