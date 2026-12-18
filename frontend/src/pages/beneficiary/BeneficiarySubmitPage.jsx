import { useNavigate } from 'react-router-dom'
import NeedReportForm from '../../components/forms/NeedReportForm'

export default function BeneficiarySubmitPage() {
  const navigate = useNavigate()

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Submit Relief Assistance Request
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Report urgent household or neighborhood relief needs with photos and location pin. Your request will be reviewed by the District Field Controller.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <NeedReportForm onSuccess={() => navigate('/user/history')} />
      </div>
    </div>
  )
}
