/**
 * DEVELOPMENT PREVIEW ONLY — Isolated mock data matching:
 * - need_reports
 * - report_evidence
 * - report_matches
 * - report_verifications
 */

export const MOCK_NEED_REPORTS = [
  {
    id: 1,
    report_code: 'RL-2026-0101',
    reporter_id: 7, // Karthikeya (VOLUNTEER)
    affected_area_id: 1,
    disaster_event_id: 1,
    description:
      'Over 65 families stranded near Avanigadda Old Bridge after creek overflow. Urgent need for clean drinking water cans, ready-to-eat dry rations, and infant formula.',
    estimated_families: 65,
    address: 'Near Old Bridge, Ward 3, Avanigadda, Krishna District',
    latitude: 16.0238,
    longitude: 80.9165,
    report_status: 'ONGOING',
    reported_at: '2026-12-16T08:20:00Z',
    requested_categories: ['Drinking Water', 'Dry Rations', 'Infant Nutrition'],
    beneficiary_id: 1,
  },
  {
    id: 2,
    report_code: 'RL-2026-0102',
    reporter_id: 11, // Lakshmi Narayana (USER / Citizen)
    affected_area_id: 2,
    disaster_event_id: 1,
    description:
      'Knee-deep sewage-mixed floodwater entered 28 ground-floor homes in Ajit Singh Nagar Block C. Drinking water taps contaminated; elderly residents need insulin and basic medical kits.',
    estimated_families: 28,
    address: 'Block C, Ajit Singh Nagar, Vijayawada, Krishna District',
    latitude: 16.5371,
    longitude: 80.6429,
    report_status: 'APPROVED',
    reported_at: '2026-12-16T13:45:00Z',
    requested_categories: ['Medical Kits', 'Drinking Water', 'Dry Rations'],
    beneficiary_id: 2,
  },
  {
    id: 3,
    report_code: 'RL-2026-0103',
    reporter_id: 8, // Sneha (VOLUNTEER)
    affected_area_id: 3,
    disaster_event_id: 1,
    description:
      'Coastal wind gusts damaged thatched roofs across 42 fisherfolk households in Manginapudi Hamlet. Tarpaulin shelter sheets, blankets, and solar lanterns urgently required.',
    estimated_families: 42,
    address: 'South Coastline Lane, Manginapudi, Machilipatnam',
    latitude: 16.2384,
    longitude: 81.2371,
    report_status: 'VERIFIED',
    reported_at: '2026-12-17T06:10:00Z',
    requested_categories: ['Tarpaulin Sheets', 'Blankets', 'Solar Lanterns'],
    beneficiary_id: 3,
  },
  {
    id: 4,
    report_code: 'RL-2026-0104',
    reporter_id: 7, // Karthikeya (VOLUNTEER)
    affected_area_id: 1,
    disaster_event_id: 1,
    description:
      'Follow-up report from Ward 3 Avanigadda claiming zero water or rations received near Old Bridge school compound.',
    estimated_families: 60,
    address: 'Primary School Lane, Ward 3, Avanigadda, Krishna District',
    latitude: 16.0241,
    longitude: 80.917,
    report_status: 'FLAGGED_DUPLICATE',
    reported_at: '2026-12-17T11:30:00Z',
    requested_categories: ['Drinking Water', 'Dry Rations'],
    beneficiary_id: 1,
  },
  {
    id: 5,
    report_code: 'RL-2026-0105',
    reporter_id: 9, // Pradeep (VOLUNTEER)
    affected_area_id: 4,
    disaster_event_id: 1,
    description:
      'Embankment seepage isolated 35 agricultural labor families in Repalle East Colony. Need waterproof tarpaulins, ORS packets, and dry food kits.',
    estimated_families: 35,
    address: 'East Embankment Road, Repalle, Guntur District',
    latitude: 16.0205,
    longitude: 80.8312,
    report_status: 'AWAITING_VERIFICATION',
    reported_at: '2026-12-18T05:15:00Z',
    requested_categories: ['Dry Rations', 'Tarpaulin Sheets', 'Medical Kits'],
    beneficiary_id: 4,
  },
  {
    id: 6,
    report_code: 'RL-2026-0106',
    reporter_id: 11, // Lakshmi Narayana (USER / Citizen)
    affected_area_id: 2,
    disaster_event_id: 1,
    description:
      'Initial food and potable water relief delivered to community hall in Ajit Singh Nagar Ward 12. All 18 families confirmed receipt.',
    estimated_families: 18,
    address: 'Municipal Community Hall, Ward 12, Ajit Singh Nagar',
    latitude: 16.5318,
    longitude: 80.6382,
    report_status: 'COMPLETED',
    reported_at: '2026-12-14T10:00:00Z',
    requested_categories: ['Drinking Water', 'Dry Rations'],
    beneficiary_id: 2,
  },
  {
    id: 7,
    report_code: 'RL-2026-0107',
    reporter_id: 9,
    affected_area_id: 5,
    disaster_event_id: 2,
    description:
      'Unverified claim of 200 collapsed houses along Araku Highway — field inspection found minor road debris already cleared by PWD.',
    estimated_families: 200,
    address: 'NH-516E Mile 18, Araku Valley',
    latitude: 18.3291,
    longitude: 82.8742,
    report_status: 'REJECTED',
    reported_at: '2026-12-15T17:10:00Z',
    requested_categories: ['Shelter Tents'],
    beneficiary_id: null,
  },
]

export const MOCK_REPORT_EVIDENCE = [
  {
    id: 1,
    report_id: 1,
    image_path: '/preview-evidence/avanigadda_bridge_flood.jpg',
    sha256_hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    perceptual_hash: 'f8c4a21e7b09d341',
    capture_date: '2026-12-16T08:12:00Z',
    uploaded_at: '2026-12-16T08:20:00Z',
    gps_latitude: 16.0238,
    gps_longitude: 80.9165,
    verification_status: 'VERIFIED',
  },
  {
    id: 2,
    report_id: 2,
    image_path: '/preview-evidence/ajit_singh_nagar_waterlogging.jpg',
    sha256_hash: '8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4',
    perceptual_hash: 'd4a1b908c6f3e210',
    capture_date: '2026-12-16T13:38:00Z',
    uploaded_at: '2026-12-16T13:45:00Z',
    gps_latitude: 16.5371,
    gps_longitude: 80.6429,
    verification_status: 'VERIFIED',
  },
  {
    id: 3,
    report_id: 3,
    image_path: '/preview-evidence/manginapudi_roof_damage.jpg',
    sha256_hash: '2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae',
    perceptual_hash: 'a901e4f288b1cc02',
    capture_date: '2026-12-17T06:02:00Z',
    uploaded_at: '2026-12-17T06:10:00Z',
    gps_latitude: 16.2384,
    gps_longitude: 81.2371,
    verification_status: 'VERIFIED',
  },
  {
    id: 4,
    report_id: 4,
    image_path: '/preview-evidence/avanigadda_school_duplicate_photo.jpg',
    sha256_hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    perceptual_hash: 'f8c4a21e7b09d340',
    capture_date: '2026-12-16T08:12:00Z',
    uploaded_at: '2026-12-17T11:30:00Z',
    gps_latitude: 16.0241,
    gps_longitude: 80.917,
    verification_status: 'FLAGGED',
  },
  {
    id: 5,
    report_id: 5,
    image_path: '/preview-evidence/repalle_embankment_seepage.jpg',
    sha256_hash: '4e07408562bedb8b60ce05c1decfe3ad16b72230967de01f640b7e4729b49fce',
    perceptual_hash: 'b129f084c4e711aa',
    capture_date: '2026-12-18T05:05:00Z',
    uploaded_at: '2026-12-18T05:15:00Z',
    gps_latitude: 16.0205,
    gps_longitude: 80.8312,
    verification_status: 'PENDING',
  },
]

export const MOCK_REPORT_MATCHES = [
  {
    id: 1,
    report_id: 4,
    matched_report_id: 1,
    similarity_score: 94.5,
    match_reason:
      'Coordinates within 65m of RL-2026-0101; identical SHA-256 image hash detected in report_evidence; overlapping beneficiary household BEN-2026-001.',
    review_status: 'PENDING',
    reviewed_by: null,
  },
  {
    id: 2,
    report_id: 2,
    matched_report_id: 6,
    similarity_score: 68.2,
    match_reason:
      'Same reporter (Lakshmi Narayana) & neighborhood (Ajit Singh Nagar) within 72 hours. Prior distribution logged under RL-2026-0106; new report requests medical supplies for different block.',
    review_status: 'UNDER_INVESTIGATION',
    reviewed_by: 2,
  },
]

export const MOCK_REPORT_VERIFICATIONS = [
  {
    id: 1,
    report_id: 1,
    coordinator_id: 2,
    decision: 'VERIFIED',
    remarks: 'On-ground visit confirmed 65 inundated houses near Old Bridge. GPS metadata and photo hash authentic.',
    verified_at: '2026-12-16T10:05:00Z',
  },
  {
    id: 2,
    report_id: 2,
    coordinator_id: 2,
    decision: 'VERIFIED',
    remarks: 'Confirmed Block C water contamination and urgent insulin requirement for 6 elderly beneficiaries.',
    verified_at: '2026-12-16T15:30:00Z',
  },
  {
    id: 3,
    report_id: 3,
    coordinator_id: 2,
    decision: 'VERIFIED',
    remarks: 'Verified coastal wind roof damage across 42 fisherfolk dwellings. Tarpaulins prioritized.',
    verified_at: '2026-12-17T08:45:00Z',
  },
  {
    id: 4,
    report_id: 7,
    coordinator_id: 2,
    decision: 'REJECTED',
    remarks: 'Site visit with village revenue officer confirmed no residential collapse; duplicate rumor report.',
    verified_at: '2026-12-16T09:15:00Z',
  },
]
