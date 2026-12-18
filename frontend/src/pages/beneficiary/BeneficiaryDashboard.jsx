import { Link } from 'react-router-dom'
import { CheckCircle2, ClipboardList, ExternalLink, FilePlus2, Package, ShieldCheck } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { usePreviewData } from '../../context/PreviewDataContext'
import StatCard from '../../components/dashboard/StatCard'
import StatusBadge from '../../components/common/StatusBadge'
import { formatDateTime, formatQuantity } from '../../utils/formatters'

export default function BeneficiaryDashboard() {
  const { user } = useAuth()
  const { needReports, beneficiaries, beneficiaryDistributions } = usePreviewData()

  const myReports = needReports.filter((r) => r.reporter_id === user?.id)
  const infoRequestedReports = myReports.filter((r) => r.report_status === 'INFO_REQUESTED')
  const myBeneficiary =
    beneficiaries.find((b) => b.contact_number === user?.phone) || beneficiaries[1]
  const myDistributions = myBeneficiary
    ? beneficiaryDistributions.filter((d) => d.beneficiary_id === myBeneficiary.id)
    : []

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Citizen &amp; Beneficiary Assistance Portal
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Submit assistance requests for your household and track verification and relief delivery transparently.
          </p>
        </div>
        <Link
          to="/user/submit"
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
        >
          <FilePlus2 className="h-4 w-4" />
          Request Relief Assistance
        </Link>
      </div>

      {infoRequestedReports.length > 0 && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-amber-950">
            <p className="font-bold">
              Field Controller Requested Additional Information on {infoRequestedReports[0].report_code}
            </p>
            <p className="text-amber-900 mt-0.5">
              Open the request thread to reply and update your details so verification can proceed.
            </p>
          </div>
          <Link
            to={`/requests/${infoRequestedReports[0].id}`}
            className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700"
          >
            Reply &amp; Update Request →
          </Link>
        </div>
      )}

      {/* Household Card */}
      {myBeneficiary && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-mono font-bold text-emerald-800">
                Beneficiary ID: {myBeneficiary.beneficiary_code}
              </p>
              <h2 className="text-base font-extrabold text-slate-900">
                {myBeneficiary.household_name} ({myBeneficiary.household_size} members)
              </h2>
              <p className="text-xs text-slate-600">{myBeneficiary.village}</p>
            </div>
          </div>
          <Link
            to="/user/history"
            className="rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
          >
            View My Assistance Ledger →
          </Link>
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="My Submitted Requests"
          value={myReports.length}
          subtitle="Track live verification progress"
          icon={ClipboardList}
          accent="emerald"
        />
        <StatCard
          title="Active / Approved"
          value={myReports.filter((r) => ['VERIFIED', 'APPROVED', 'ONGOING'].includes(r.report_status)).length}
          subtitle="Verified by District Field Controller"
          icon={CheckCircle2}
          accent="sky"
        />
        <StatCard
          title="Verified Distributions Received"
          value={myDistributions.length}
          subtitle="Logged in beneficiary_distributions"
          icon={Package}
          accent="violet"
        />
      </div>

      {/* My Requests List */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <h3 className="text-sm font-bold text-slate-900">My Assistance Requests &amp; Progress</h3>
        <div className="divide-y divide-slate-100">
          {myReports.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">
              You have not submitted any assistance requests yet.
            </p>
          ) : (
            myReports.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-900">{r.report_code}</span>
                    <StatusBadge status={r.report_status} size="xs" />
                  </div>
                  <p className="text-slate-600 mt-0.5">{r.address} • {r.estimated_families} families</p>
                  <p className="text-[11px] text-slate-400">Submitted {formatDateTime(r.reported_at)}</p>
                </div>
                <Link
                  to={`/requests/${r.id}`}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 font-semibold text-emerald-700 hover:bg-emerald-50"
                >
                  Open Timeline <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Recent Household Distributions */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <h3 className="text-sm font-bold text-slate-900">Assistance Delivered to My Household</h3>
        <div className="divide-y divide-slate-100">
          {myDistributions.map((d) => (
            <div key={d.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
              <div>
                <p className="font-bold text-slate-900">
                  {d.resource_type} — {formatQuantity(d.quantity, d.unit)}
                </p>
                <p className="text-slate-500">{d.remarks}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-400">{formatDateTime(d.delivered_at)}</span>
                <StatusBadge status={d.verification_status} size="xs" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
