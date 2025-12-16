import { useEffect, useState } from 'react'
import api from '../lib/api'
import { Home, Calendar, DollarSign } from 'lucide-react'
import { useToast } from '../components/Toast'

export default function TenantDashboard({ token }) {
  const [data, setData] = useState(null)
  const { notify } = useToast()

  useEffect(() => {
    api.get('/dashboard/tenant/')
      .then(res => setData(res.data))
      .catch(err => notify('error', `Failed to load dashboard: ${err.message}`))
  }, [token])

  if (!data || data.message) return <div className="text-center py-20 text-2xl">No active contract</div>

  return (
    <div className="space-y-6 my-8">
      <div className="card flex items-center justify-between p-4">
        <div>
          <h2 className="text-lg font-semibold">Active Contract</h2>
          <p className="text-gray-600">ID: {data.active_contract_id}</p>
        </div>
        <a href="/tenant/contracts" className="btn btn-primary">View Contract</a>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card text-center">
          <Home className="mx-auto text-primary mb-4" size={50} />
          <h3 className="text-xl font-bold">{data.property_name}</h3>
          <p className="text-gray-600">with {data.landlord_name}</p>
        </div>

        <div className="card text-center">
          <DollarSign className="mx-auto text-green-600 mb-4" size={50} />
          <p className="text-gray-500">Monthly Rent</p>
          <p className="text-3xl font-bold">Br {data.monthly_rent}</p>
        </div>

        <div className={`card text-center ${data.days_until_due < 7 ? 'border-red-500 border-2' : ''}`}>
          <Calendar className="mx-auto mb-4" size={50} />
          <p className="text-gray-500">Next Payment Due</p>
          <p className="text-2xl font-bold">{data.days_until_due} days</p>
          <p className={`text-lg font-bold ${data.current_month_status === 'Paid' ? 'text-green-600' : 'text-red-600'}`}>
            {data.current_month_status}
          </p>
        </div>
      </div>
    </div>
  )
}