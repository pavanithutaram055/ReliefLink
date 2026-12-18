/**
 * DEVELOPMENT PREVIEW ONLY — Isolated mock data matching:
 * - delivery_plans
 * - dispatch_tasks
 * - dispatch_assignments
 * - delivery_proofs
 * - beneficiaries
 * - beneficiary_distributions
 */

export const MOCK_DELIVERY_PLANS = [
  {
    id: 1,
    affected_area_id: 1,
    created_by: 2,
    plan_status: 'IN_PROGRESS',
    created_at: '2026-12-16T12:00:00Z',
  },
  {
    id: 2,
    affected_area_id: 2,
    created_by: 2,
    plan_status: 'COMPLETED',
    created_at: '2026-12-14T14:00:00Z',
  },
  {
    id: 3,
    affected_area_id: 3,
    created_by: 2,
    plan_status: 'PLANNED',
    created_at: '2026-12-17T15:30:00Z',
  },
]

export const MOCK_DISPATCH_TASKS = [
  {
    id: 1,
    delivery_plan_id: 1,
    volunteer_id: 1, // Karthikeya (volunteer_profiles.id = 1)
    pickup_location: 'SevaCare Warehouse, MG Road, Vijayawada',
    destination: 'Avanigadda Old Bridge Relief Point, Ward 3',
    task_status: 'IN_TRANSIT',
    assigned_at: '2026-12-16T13:15:00Z',
    cargo_summary: '140x Drinking Water Cans + 40x Dry Ration Kits',
  },
  {
    id: 2,
    delivery_plan_id: 1,
    volunteer_id: null, // Declined earlier — needs Coordinator reassignment!
    pickup_location: 'SevaCare Warehouse, MG Road, Vijayawada',
    destination: 'Avanigadda North School Shelter',
    task_status: 'DECLINED',
    assigned_at: '2026-12-17T07:30:00Z',
    cargo_summary: '25x Dry Ration Kits + Infant Formula',
  },
  {
    id: 3,
    delivery_plan_id: 2,
    volunteer_id: 2, // Sneha
    pickup_location: 'SevaCare Warehouse, MG Road, Vijayawada',
    destination: 'Ajit Singh Nagar Community Hall, Ward 12',
    task_status: 'VERIFIED',
    assigned_at: '2026-12-14T15:00:00Z',
    cargo_summary: '60x Drinking Water Cans + 18x Dry Ration Kits',
  },
  {
    id: 4,
    delivery_plan_id: 3,
    volunteer_id: 1, // Karthikeya (OFFERED — volunteer can accept or decline!)
    pickup_location: 'Coastal Hope Depot, Machilipatnam',
    destination: 'Manginapudi Coastal Hamlet Relief Camp',
    task_status: 'OFFERED',
    assigned_at: '2026-12-18T06:00:00Z',
    cargo_summary: '50x Tarpaulin Sheets + 40x Blankets',
  },
]

export const MOCK_DISPATCH_ASSIGNMENTS = [
  {
    id: 1,
    dispatch_task_id: 1,
    volunteer_id: 1,
    assignment_status: 'ACCEPTED',
    decline_reason: null,
    assigned_at: '2026-12-16T13:15:00Z',
  },
  {
    id: 2,
    dispatch_task_id: 2,
    volunteer_id: 2,
    assignment_status: 'DECLINED',
    decline_reason: 'Vehicle stuck in Ajit Singh Nagar waterlogging; currently completing medical triage.',
    assigned_at: '2026-12-17T07:30:00Z',
  },
  {
    id: 3,
    dispatch_task_id: 3,
    volunteer_id: 2,
    assignment_status: 'ACCEPTED',
    decline_reason: null,
    assigned_at: '2026-12-14T15:00:00Z',
  },
  {
    id: 4,
    dispatch_task_id: 4,
    volunteer_id: 1,
    assignment_status: 'OFFERED',
    decline_reason: null,
    assigned_at: '2026-12-18T06:00:00Z',
  },
]

export const MOCK_DELIVERY_PROOFS = [
  {
    id: 1,
    dispatch_task_id: 3,
    image_path: '/preview-proofs/ward12_handover_signed.jpg',
    quantity_delivered: 78,
    acknowledgement_details: 'Handed over to Ward 12 relief committee secretary; signed beneficiary roster attached.',
    verification_status: 'VERIFIED',
    verified_by: 2,
    delivered_at: '2026-12-15T11:20:00Z',
  },
  {
    id: 2,
    dispatch_task_id: 1,
    image_path: '/preview-proofs/avanigadda_partial_drop.jpg',
    quantity_delivered: 100,
    acknowledgement_details: 'First boat batch (100 water cans) delivered to Ward 3 camp head; remaining 40 cans + rations en route.',
    verification_status: 'PENDING',
    verified_by: null,
    delivered_at: '2026-12-17T16:45:00Z',
  },
]

export const MOCK_BENEFICIARIES = [
  {
    id: 1,
    beneficiary_code: 'BEN-2026-001',
    household_name: 'K. Venkata Rao Family',
    household_size: 5,
    village: 'Avanigadda Ward 3',
    contact_number: '+91 98481 71001',
  },
  {
    id: 2,
    beneficiary_code: 'BEN-2026-002',
    household_name: 'Lakshmi Narayana Household',
    household_size: 4,
    village: 'Ajit Singh Nagar Ward 12',
    contact_number: '+91 98480 50011',
  },
  {
    id: 3,
    beneficiary_code: 'BEN-2026-003',
    household_name: 'M. Ramulamma Family',
    household_size: 6,
    village: 'Manginapudi Hamlet',
    contact_number: '+91 98481 71044',
  },
  {
    id: 4,
    beneficiary_code: 'BEN-2026-004',
    household_name: 'S. Nagaraju Household',
    household_size: 3,
    village: 'Repalle East Colony',
    contact_number: '+91 98481 71089',
  },
]

export const MOCK_BENEFICIARY_DISTRIBUTIONS = [
  {
    id: 1,
    beneficiary_id: 1,
    disaster_event_id: 1,
    affected_area_id: 1,
    dispatch_task_id: 1,
    resource_type: 'Potable Drinking Water (20L Cans)',
    quantity: 4,
    unit: 'Units',
    verification_status: 'APPROVED',
    approved_by: 2,
    delivered_at: '2026-12-17T16:40:00Z',
    remarks: 'Initial emergency water supply distributed at Old Bridge relief point.',
  },
  {
    id: 2,
    beneficiary_id: 2,
    disaster_event_id: 1,
    affected_area_id: 2,
    dispatch_task_id: 3,
    resource_type: 'Dry Ration Family Kits (7-Day)',
    quantity: 2,
    unit: 'Kits',
    verification_status: 'DELIVERED',
    approved_by: 2,
    delivered_at: '2026-12-15T11:15:00Z',
    remarks: 'Verified household distribution at Municipal Community Hall.',
  },
  {
    id: 3,
    beneficiary_id: 2,
    disaster_event_id: 1,
    affected_area_id: 2,
    dispatch_task_id: 3,
    resource_type: 'Potable Drinking Water (20L Cans)',
    quantity: 3,
    unit: 'Units',
    verification_status: 'DELIVERED',
    approved_by: 2,
    delivered_at: '2026-12-15T11:15:00Z',
    remarks: 'Delivered alongside dry ration kit batch.',
  },
  {
    id: 4,
    beneficiary_id: 1,
    disaster_event_id: 1,
    affected_area_id: 1,
    dispatch_task_id: null,
    resource_type: 'Dry Ration Family Kits (7-Day)',
    quantity: 2,
    unit: 'Kits',
    verification_status: 'FLAGGED',
    approved_by: null,
    delivered_at: null,
    remarks: 'Flagged for duplicate review linked to RL-2026-0104 (already scheduled under RL-2026-0101).',
  },
]
