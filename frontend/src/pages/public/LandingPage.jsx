import { Link, useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  CloudRain,
  Compass,
  Eye,
  FileSearch,
  HeartHandshake,
  MapPin,
  ShieldCheck,
  Truck,
  UserCheck,
  Users,
} from 'lucide-react'
import { usePreviewData } from '../../context/PreviewDataContext'
import { useAuth } from '../../context/AuthContext'
import { IS_DEV_MOCK_MODE, ROLE_DASHBOARD_ROUTES, ROLES } from '../../utils/constants'
import ReliefMap from '../../components/maps/ReliefMap'

const WORKFLOW_STEPS = [
  { step: '01', title: 'Report Submission', desc: 'Volunteers or affected citizens log ground needs with photos, family counts, and map coordinates.' },
  { step: '02', title: 'Field Verification', desc: 'District Field Controllers inspect evidence hashes, check duplicate matches, and score severity.' },
  { step: '03', title: 'NGO Matching', desc: 'Verified Partner NGOs review eligible requests against warehouse stock and confirm allocations.' },
  { step: '04', title: 'Volunteer Dispatch', desc: 'Field Controllers assign available volunteers (or reassign declined tasks) with clear pickup/drop points.' },
  { step: '05', title: 'Delivery Proof', desc: 'Volunteers upload handover photos and recipient acknowledgements verified before closing.' },
  { step: '06', title: 'Audit & Transparency', desc: 'Every household distribution and timeline step stays auditable to prevent duplicate claims.' },
]

const STAKEHOLDERS = [
  {
    role: ROLES.ADMIN,
    title: 'Platform Admin',
    icon: ShieldCheck,
    color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    desc: 'Verifies NGO, Field Controller, and Volunteer registrations; oversees duplicate reviews, disasters, and system-wide audit logs.',
  },
  {
    role: ROLES.COORDINATOR,
    title: 'Field Controller (Coordinator)',
    icon: Compass,
    color: 'text-sky-700 bg-sky-50 border-sky-200',
    desc: 'Conducts ground verification, 6-factor severity scoring, IMD weather monitoring, NGO allocation, and volunteer dispatch/reassignment.',
  },
  {
    role: ROLES.NGO,
    title: 'Partner Organisation (NGO)',
    icon: Building2,
    color: 'text-indigo-700 bg-indigo-50 border-indigo-200',
    desc: 'Manages relief inventory, expiry tracking, incoming resource requests, partial/full acceptances, and distribution accountability.',
  },
  {
    role: ROLES.VOLUNTEER,
    title: 'Verified Volunteer',
    icon: Truck,
    color: 'text-amber-700 bg-amber-50 border-amber-200',
    desc: 'Submits ground reports, toggles availability, accepts or declines dispatch tasks with reasons, and uploads delivery handover proof.',
  },
  {
    role: ROLES.USER,
    title: 'General Citizen / Beneficiary',
    icon: Users,
    color: 'text-teal-700 bg-teal-50 border-teal-200',
    desc: 'Submits household assistance requests and tracks verification status and verified relief distributions transparently.',
  },
]

export default function LandingPage() {
  const { needReports, affectedAreas, partnerOrganizations, publicOverview } = usePreviewData()
  const { enterDevPreview } = useAuth()
  const navigate = useNavigate()

  const publicMapMarkers = [
    ...affectedAreas.map((a) => ({
      id: `area-${a.id}`,
      category: 'Affected Area',
      markerType: 'AREA',
      title: a.area_name,
      subtitle: `${a.district}, ${a.state}`,
      status: a.severity_level,
      latitude: a.latitude,
      longitude: a.longitude,
      description: `Verification: ${a.verification_status} • Severity: ${a.severity_level}`,
    })),
    ...partnerOrganizations
      .filter((o) => o.verification_status === 'VERIFIED' && o.latitude)
      .map((o) => ({
        id: `ngo-${o.id}`,
        category: 'Partner NGO Hub',
        markerType: 'NGO',
        pinLetter: 'N',
        title: o.organization_name,
        subtitle: o.address,
        status: 'NGO',
        latitude: o.latitude,
        longitude: o.longitude,
        description: `Verified Partner Organisation (${o.registration_number})`,
      })),
  ]

  function handlePreviewRole(role) {
    enterDevPreview(role)
    navigate(ROLE_DASHBOARD_ROUTES[role])
  }

  return (
    <div>
      {/* MANDATORY EMERGENCY SAFETY DISCLAIMER */}
      <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-center text-xs text-amber-950">
        <div className="mx-auto max-w-7xl flex items-center justify-center gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0" />
          <p className="font-medium">
            ReliefLink supports coordination of community aid distribution and does not replace official emergency services. For urgent life-safety emergencies, contact the appropriate official emergency services immediately.
          </p>
        </div>
      </div>

      {/* HERO */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.22),transparent_48%),radial-gradient(circle_at_bottom_left,rgba(14,165,233,0.16),transparent_48%)]" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-300">
                <ShieldCheck className="h-4 w-4" />
                Smart Relief &amp; Humanitarian Assistance Coordination Platform
              </div>
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.12]">
                Transparent Relief Delivery.{' '}
                <span className="text-emerald-400">Zero Duplicate Aid.</span>
              </h1>
              <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
                ReliefLink unites citizens, verified volunteers, district field controllers,
                and certified NGOs on a single accountable platform—tracking every assistance
                request from ground verification and IMD weather alerts to signed delivery proof.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-400 transition"
                >
                  Join as Stakeholder
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition"
                >
                  Sign In to Console
                </Link>
              </div>
            </div>

            {/* Hero Right Operational Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-2xl space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                    Platform Architecture Highlights
                  </span>
                  <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[11px] text-slate-300">
                    24-Table MySQL Schema
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'Active Need Reports', val: publicOverview?.active_need_reports_count ?? (needReports.length || '—'), icon: ClipboardCheck },
                    { label: 'Monitored Areas', val: publicOverview?.monitored_areas_count ?? (affectedAreas.length || '—'), icon: MapPin },
                    { label: 'Partner NGOs', val: publicOverview?.verified_partners_count ?? (partnerOrganizations.length || '—'), icon: Building2 },
                    { label: 'Role Workspaces', val: '5 Roles', icon: UserCheck },
                  ].map((item) => {
                    const Icon = item.icon
                    return (
                      <div key={item.label} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                        <Icon className="h-4 w-4 text-emerald-400 mb-2" />
                        <p className="text-2xl font-extrabold text-white">{item.val}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">{item.label}</p>
                      </div>
                    )
                  })}
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-xs text-slate-300 space-y-2">
                  <div className="flex items-center gap-2 font-semibold text-white">
                    <CloudRain className="h-4 w-4 text-sky-400" />
                    Built-in Field Intelligence &amp; Anti-Duplication
                  </div>
                  <p className="text-slate-400 leading-relaxed">
                    Integrates cryptographic evidence hashes (<code className="text-emerald-300">report_evidence</code>),
                    similarity matching (<code className="text-emerald-300">report_matches</code>), 6-factor severity scoring,
                    and IMD district warning workflows.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* THE PROBLEM */}
      <section id="problem" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Why ReliefLink Exists
          </p>
          <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
            Solving Fragmentation, Duplicate Claims &amp; Blind Spots in Disaster Relief
          </h2>
          <p className="mt-3 text-sm text-slate-600 leading-relaxed">
            During cyclones, floods, and landslides, genuine households frequently go unreached
            while overlapping unverified claims drain scarce NGO supplies.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: AlertTriangle,
              title: 'Duplicate & Fraudulent Claims',
              desc: 'Beneficiaries or middlemen sometimes submit repeat requests across multiple organizations even after receiving rations. ReliefLink tracks household distributions and surfaces backend similarity matches.',
            },
            {
              icon: Eye,
              title: 'Zero End-to-End Visibility',
              desc: 'Volunteers and affected families rarely know whether a request was verified, approved, rejected, or delivered. ReliefLink provides role-scoped chronological timelines without exposing sensitive PII.',
            },
            {
              icon: MapPin,
              title: 'Uncoordinated Multi-NGO Logistics',
              desc: 'Without shared district maps, severity scores, and volunteer availability tracking, NGOs over-serve accessible roads while critical cut-off clusters wait.',
            },
          ].map((card) => {
            const Icon = card.icon
            return (
              <div
                key={card.title}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 space-y-3"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white border border-slate-200 text-emerald-700 shadow-2xs">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">{card.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{card.desc}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="workflow" className="bg-slate-950 text-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Verified Lifecycle Workflow
            </p>
            <h2 className="mt-2 text-3xl font-extrabold">
              From Ground Report to Verified Delivery Proof
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {WORKFLOW_STEPS.map((w) => (
              <div
                key={w.step}
                className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-2.5"
              >
                <span className="inline-block rounded-lg bg-emerald-500/15 px-2.5 py-1 text-xs font-extrabold text-emerald-400">
                  STEP {w.step}
                </span>
                <h3 className="text-base font-bold text-white">{w.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{w.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STAKEHOLDERS */}
      <section id="stakeholders" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Five Dedicated Role Workspaces
          </p>
          <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
            Purpose-Built Dashboards for Every Humanitarian Role
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {STAKEHOLDERS.map((s) => {
            const Icon = s.icon
            return (
              <div
                key={s.role}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs hover:shadow-md transition"
              >
                <div className="space-y-3">
                  <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${s.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-mono font-bold text-slate-400">
                      role: {s.role}
                    </span>
                    <h3 className="text-base font-bold text-slate-900">{s.title}</h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{s.desc}</p>
                </div>

                {IS_DEV_MOCK_MODE && (
                  <button
                    type="button"
                    onClick={() => handlePreviewRole(s.role)}
                    className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800 cursor-pointer"
                  >
                    Launch {s.role} Preview <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </section>

      {/* TRANSPARENCY & MAP PREVIEW */}
      <section id="transparency" className="bg-slate-50 border-y border-slate-200 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Accountability &amp; Data Protection
              </p>
              <h2 className="text-3xl font-extrabold text-slate-900">
                Built for Transparency Without Exposing Sensitive Personal Data
              </h2>
              <ul className="space-y-3 text-sm text-slate-600">
                {[
                  'Role-based field visibility hides private beneficiary contact numbers from unauthorized accounts.',
                  'Every stakeholder registration undergoes documented Admin verification with approval/rejection remarks.',
                  'Evidence uploads capture GPS coordinates and prepare SHA-256 / perceptual hashes to flag reused photos.',
                  'Volunteers can submit requests and upload delivery proofs, but can never self-approve or alter official decisions.',
                ].map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600 border border-rose-200">
                  <FileSearch className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Duplicate Prevention Architecture
                  </h3>
                  <p className="text-xs text-slate-500">
                    Ready for Spring Boot + MongoDB ReportAnalysisDocument matching
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                  <p className="font-bold text-slate-800">report_matches</p>
                  <p className="text-slate-500 mt-1">Similarity score, match reason, and manual Admin/Coordinator verdict.</p>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                  <p className="font-bold text-slate-800">beneficiary_distributions</p>
                  <p className="text-slate-500 mt-1">Chronological household delivery ledger across all disaster events.</p>
                </div>
              </div>
            </div>
          </div>

          <div id="map-preview" className="space-y-4">
            <ReliefMap
              markers={publicMapMarkers}
              height="420px"
              title="OpenStreetMap Disaster & Verified NGO Coordination Preview"
              subtitle="Public summary showing verified affected areas and partner NGO hubs (beneficiary PII redacted)"
            />
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-slate-950 text-slate-400 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 text-slate-950">
              <HeartHandshake className="h-5 w-5" />
            </div>
            <div>
              <p className="text-base font-extrabold text-white">ReliefLink</p>
              <p className="text-xs text-slate-400">
                Smart Relief &amp; Assistance Coordination Platform
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-6 text-xs">
            <Link to="/login" className="hover:text-white">Sign In</Link>
            <Link to="/register" className="hover:text-white">Register Stakeholder</Link>
            <Link to="/verification-status" className="hover:text-white">Verification Status</Link>
            <span className="text-slate-500">
              Emergency Coordination Support: coordination@relieflink.org
            </span>
          </div>
        </div>
      </footer>
    </div>
  )
}
