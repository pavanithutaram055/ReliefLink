/**
 * DEVELOPMENT PREVIEW ONLY — Isolated mock data matching:
 * - users
 * - volunteer_profiles
 * - coordinator_profiles
 * - partner_organizations
 * - verification_records
 * Never used when VITE_USE_MOCK_DATA=false.
 */

export const MOCK_USERS = [
  {
    id: 1,
    full_name: 'Dr. Ananya Deshmukh',
    email: 'admin@relieflink.org',
    phone: '+91 98480 10001',
    role: 'ADMIN',
    account_status: 'VERIFIED',
    created_at: '2026-08-01T08:30:00Z',
  },
  {
    id: 2,
    full_name: 'Rajeshwari Nair',
    email: 'coordinator.krishna@relieflink.org',
    phone: '+91 98480 20012',
    role: 'COORDINATOR',
    account_status: 'VERIFIED',
    created_at: '2026-08-12T09:15:00Z',
  },
  {
    id: 3,
    full_name: 'Vikramaditya Rao',
    email: 'coordinator.guntur@relieflink.org',
    phone: '+91 98480 20019',
    role: 'COORDINATOR',
    account_status: 'PENDING',
    created_at: '2026-12-16T14:20:00Z',
  },
  {
    id: 4,
    full_name: 'Meera Krishnan',
    email: 'ops@sevacare.org',
    phone: '+91 98480 30041',
    role: 'NGO',
    account_status: 'VERIFIED',
    created_at: '2026-08-18T11:00:00Z',
  },
  {
    id: 5,
    full_name: 'Arjun Malhotra',
    email: 'relief@coastalhope.org',
    phone: '+91 98480 30088',
    role: 'NGO',
    account_status: 'VERIFIED',
    created_at: '2026-09-04T10:30:00Z',
  },
  {
    id: 6,
    full_name: 'Farhan Siddiqui',
    email: 'contact@medaidindia.org',
    phone: '+91 98480 30105',
    role: 'NGO',
    account_status: 'PENDING',
    created_at: '2026-12-17T06:45:00Z',
  },
  {
    id: 7,
    full_name: 'Karthikeya Varma',
    email: 'karthik.vol@relieflink.org',
    phone: '+91 98480 40021',
    role: 'VOLUNTEER',
    account_status: 'VERIFIED',
    created_at: '2026-09-15T07:45:00Z',
  },
  {
    id: 8,
    full_name: 'Sneha Reddy',
    email: 'sneha.vol@relieflink.org',
    phone: '+91 98480 40035',
    role: 'VOLUNTEER',
    account_status: 'VERIFIED',
    created_at: '2026-09-22T12:10:00Z',
  },
  {
    id: 9,
    full_name: 'Pradeep Kumar',
    email: 'pradeep.vol@relieflink.org',
    phone: '+91 98480 40052',
    role: 'VOLUNTEER',
    account_status: 'VERIFIED',
    created_at: '2026-10-05T15:00:00Z',
  },
  {
    id: 10,
    full_name: 'Divya Sharma',
    email: 'divya.vol@relieflink.org',
    phone: '+91 98480 40079',
    role: 'VOLUNTEER',
    account_status: 'PENDING',
    created_at: '2026-12-17T09:10:00Z',
  },
  {
    id: 11,
    full_name: 'Lakshmi Narayana',
    email: 'lakshmi.citizen@example.com',
    phone: '+91 98480 50011',
    role: 'USER',
    account_status: 'VERIFIED',
    created_at: '2026-11-10T08:00:00Z',
  },
  {
    id: 12,
    full_name: 'Suresh Babu',
    email: 'suresh.fake@example.com',
    phone: '+91 98480 50099',
    role: 'VOLUNTEER',
    account_status: 'REJECTED',
    created_at: '2026-12-10T16:30:00Z',
  },
]

export const MOCK_VOLUNTEER_PROFILES = [
  {
    id: 1,
    user_id: 7,
    availability: 'AVAILABLE',
    skills: 'First Aid, Flood Boat Operations, Ration Distribution, GPS Mapping',
    vehicle_type: '4x4 Pickup Truck',
    max_capacity: 650.0,
    submitted_documents: ['Govt_ID_Karthikeya.pdf', 'RedCross_FirstAid_Cert.pdf'],
  },
  {
    id: 2,
    user_id: 8,
    availability: 'ON_TASK',
    skills: 'Pediatric Triage, Medical Supply Logistics, Community Coordination',
    vehicle_type: 'Mini Van',
    max_capacity: 420.0,
    submitted_documents: ['Govt_ID_Sneha.pdf', 'Paramedic_License.pdf'],
  },
  {
    id: 3,
    user_id: 9,
    availability: 'AVAILABLE',
    skills: 'Heavy Goods Transport, Shelter Setup, Water Purification',
    vehicle_type: 'Medium Cargo Van',
    max_capacity: 1200.0,
    submitted_documents: ['Driving_License_Pradeep.pdf', 'ID_Card_Pradeep.pdf'],
  },
  {
    id: 4,
    user_id: 10,
    availability: 'UNAVAILABLE',
    skills: 'Community Outreach, Multilingual Support (Telugu/Hindi/English)',
    vehicle_type: 'Two-Wheeler',
    max_capacity: 45.0,
    submitted_documents: ['Aadhaar_Masked_Divya.pdf'],
  },
]

export const MOCK_COORDINATOR_PROFILES = [
  {
    id: 1,
    user_id: 2,
    assigned_district: 'Krishna',
    submitted_documents: ['District_Disaster_Auth_Letter.pdf', 'Official_ID_Rajeshwari.pdf'],
  },
  {
    id: 2,
    user_id: 3,
    assigned_district: 'Guntur',
    submitted_documents: ['Revenue_Dept_Endorsement.pdf', 'Official_ID_Vikram.pdf'],
  },
]

export const MOCK_PARTNER_ORGANIZATIONS = [
  {
    id: 1,
    user_id: 4,
    organization_name: 'SevaCare Humanitarian Foundation',
    registration_number: 'NGO-AP-2018-04921',
    address: 'Plot 14, MG Road, Vijayawada, Krishna District, Andhra Pradesh',
    verification_status: 'VERIFIED',
    latitude: 16.5062,
    longitude: 80.648,
    submitted_documents: ['FCRA_Cert_SevaCare.pdf', '80G_Registration.pdf', 'Trust_Deed.pdf'],
  },
  {
    id: 2,
    user_id: 5,
    organization_name: 'Coastal Hope Relief Network',
    registration_number: 'NGO-AP-2020-08814',
    address: '42 Harbor Link Road, Machilipatnam, Krishna District, Andhra Pradesh',
    verification_status: 'VERIFIED',
    latitude: 16.1875,
    longitude: 81.1389,
    submitted_documents: ['Society_Registration_CoastalHope.pdf', 'Audit_Report_2025.pdf'],
  },
  {
    id: 3,
    user_id: 6,
    organization_name: 'MedAid India Rapid Response',
    registration_number: 'NGO-TS-2023-11290',
    address: 'Suite 302, Jubilee Enclave, Guntur, Andhra Pradesh',
    verification_status: 'PENDING',
    latitude: 16.3067,
    longitude: 80.4365,
    submitted_documents: ['Medical_Relief_License.pdf', 'Registration_Certificate_MedAid.pdf'],
  },
]

export const MOCK_VERIFICATION_RECORDS = [
  {
    id: 1,
    user_id: 4,
    verified_by: 1,
    verification_type: 'NGO_REGISTRATION',
    status: 'VERIFIED',
    remarks: 'Verified NGO Darpan ID, 80G tax exemption certificate, and Vijayawada warehouse address.',
    verified_at: '2026-08-20T10:15:00Z',
  },
  {
    id: 2,
    user_id: 2,
    verified_by: 1,
    verification_type: 'COORDINATOR_CREDENTIALS',
    status: 'VERIFIED',
    remarks: 'Confirmed district emergency operations authorization letter for Krishna District.',
    verified_at: '2026-08-14T14:00:00Z',
  },
  {
    id: 3,
    user_id: 7,
    verified_by: 1,
    verification_type: 'VOLUNTEER_ID',
    status: 'VERIFIED',
    remarks: 'Government ID and Red Cross First Aid certification verified.',
    verified_at: '2026-09-16T09:30:00Z',
  },
  {
    id: 4,
    user_id: 12,
    verified_by: 1,
    verification_type: 'VOLUNTEER_ID',
    status: 'REJECTED',
    remarks: 'Submitted identity document was illegible and could not be cross-verified.',
    verified_at: '2026-12-11T11:20:00Z',
  },
]
