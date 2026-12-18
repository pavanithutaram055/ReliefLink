/**
 * DEVELOPMENT PREVIEW ONLY — Isolated mock data matching:
 * - aid_needs
 * - resource_offers
 * - ngo_resource_requests
 * - ngo_resource_request_items
 * - allocations
 */

export const MOCK_AID_NEEDS = [
  {
    id: 1,
    affected_area_id: 1,
    resource_name: 'Potable Drinking Water (20L Cans)',
    required_quantity: 200,
    fulfilled_quantity: 140,
    unit: 'Units',
    priority: 'CRITICAL',
    status: 'PARTIALLY_FULFILLED',
  },
  {
    id: 2,
    affected_area_id: 1,
    resource_name: 'Dry Ration Family Kits (7-Day)',
    required_quantity: 80,
    fulfilled_quantity: 65,
    unit: 'Kits',
    priority: 'CRITICAL',
    status: 'PARTIALLY_FULFILLED',
  },
  {
    id: 3,
    affected_area_id: 2,
    resource_name: 'Emergency Medical & ORS Kits',
    required_quantity: 45,
    fulfilled_quantity: 30,
    unit: 'Kits',
    priority: 'HIGH',
    status: 'PARTIALLY_FULFILLED',
  },
  {
    id: 4,
    affected_area_id: 3,
    resource_name: 'Heavy-Duty Tarpaulin Shelter Sheets',
    required_quantity: 50,
    fulfilled_quantity: 0,
    unit: 'Units',
    priority: 'HIGH',
    status: 'OPEN',
  },
  {
    id: 5,
    affected_area_id: 2,
    resource_name: 'Potable Drinking Water (20L Cans)',
    required_quantity: 60,
    fulfilled_quantity: 60,
    unit: 'Units',
    priority: 'HIGH',
    status: 'FULFILLED',
  },
]

export const MOCK_RESOURCE_OFFERS = [
  {
    id: 1,
    ngo_id: 1, // SevaCare Humanitarian Foundation
    resource_name: 'Potable Drinking Water (20L Cans)',
    total_quantity: 320,
    reserved_quantity: 140,
    unit: 'Units',
    expiry_date: '2027-02-28',
    availability_status: 'AVAILABLE',
  },
  {
    id: 2,
    ngo_id: 1,
    resource_name: 'Dry Ration Family Kits (7-Day)',
    total_quantity: 150,
    reserved_quantity: 65,
    unit: 'Kits',
    expiry_date: '2027-05-15',
    availability_status: 'AVAILABLE',
  },
  {
    id: 3,
    ngo_id: 1,
    resource_name: 'Emergency Medical & ORS Kits',
    total_quantity: 80,
    reserved_quantity: 30,
    unit: 'Kits',
    expiry_date: '2027-01-20',
    availability_status: 'LOW_STOCK',
  },
  {
    id: 4,
    ngo_id: 2, // Coastal Hope Relief Network
    resource_name: 'Heavy-Duty Tarpaulin Shelter Sheets',
    total_quantity: 120,
    reserved_quantity: 20,
    unit: 'Units',
    expiry_date: '2029-12-31',
    availability_status: 'AVAILABLE',
  },
  {
    id: 5,
    ngo_id: 2,
    resource_name: 'Thermal Relief Blankets',
    total_quantity: 240,
    reserved_quantity: 40,
    unit: 'Blankets',
    expiry_date: '2030-01-01',
    availability_status: 'AVAILABLE',
  },
]

export const MOCK_NGO_RESOURCE_REQUESTS = [
  {
    id: 1,
    aid_need_id: 1,
    ngo_id: 1,
    requested_by: 2, // Rajeshwari (COORDINATOR)
    response_status: 'ACCEPTED',
    coordinator_decision: 'APPROVED',
    requested_at: '2026-12-16T10:30:00Z',
    rejection_reason: '',
  },
  {
    id: 2,
    aid_need_id: 2,
    ngo_id: 1,
    requested_by: 2,
    response_status: 'ACCEPTED',
    coordinator_decision: 'APPROVED',
    requested_at: '2026-12-16T10:45:00Z',
    rejection_reason: '',
  },
  {
    id: 3,
    aid_need_id: 3,
    ngo_id: 1,
    requested_by: 2,
    response_status: 'PENDING',
    coordinator_decision: 'AWAITING_REVIEW',
    requested_at: '2026-12-17T09:15:00Z',
    rejection_reason: '',
  },
  {
    id: 4,
    aid_need_id: 4,
    ngo_id: 2,
    requested_by: 2,
    response_status: 'PENDING',
    coordinator_decision: 'AWAITING_REVIEW',
    requested_at: '2026-12-17T10:00:00Z',
    rejection_reason: '',
  },
]

export const MOCK_NGO_RESOURCE_REQUEST_ITEMS = [
  {
    id: 1,
    request_id: 1,
    resource_offer_id: 1,
    requested_quantity: 140,
    offered_quantity: 140,
  },
  {
    id: 2,
    request_id: 2,
    resource_offer_id: 2,
    requested_quantity: 65,
    offered_quantity: 65,
  },
  {
    id: 3,
    request_id: 3,
    resource_offer_id: 3,
    requested_quantity: 35,
    offered_quantity: 30,
  },
  {
    id: 4,
    request_id: 4,
    resource_offer_id: 4,
    requested_quantity: 50,
    offered_quantity: 0,
  },
]

export const MOCK_ALLOCATIONS = [
  {
    id: 1,
    aid_need_id: 1,
    request_item_id: 1,
    confirmed_quantity: 140,
    allocation_status: 'DISPATCHED',
  },
  {
    id: 2,
    aid_need_id: 2,
    request_item_id: 2,
    confirmed_quantity: 65,
    allocation_status: 'CONFIRMED',
  },
  {
    id: 3,
    aid_need_id: 5,
    request_item_id: 1,
    confirmed_quantity: 60,
    allocation_status: 'DELIVERED',
  },
]
