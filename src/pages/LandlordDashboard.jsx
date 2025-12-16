import { useEffect, useState } from 'react'
import api from '../lib/api'
import { useToast } from '../components/Toast'
import { DollarSign, Home, Users, AlertCircle } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function LandlordDashboard({ token }) {
  const [data, setData] = useState(null)
  const { notify } = useToast()

  useEffect(() => {
    api.get('/dashboard/landlord/')
      .then(res => setData(res.data))
      .catch(err => notify('error', `Failed to load dashboard: ${err.message}`))
  }, [token])

  if (!data) return <div className="text-center py-20 text-2xl">Loading...</div>

  return (
    <div className="space-y-8 my-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Link to="/landlord/properties" className="card hover:shadow-xl transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500">Total Properties</p>
              <p className="text-4xl font-bold">{data.total_properties}</p>
            </div>
            <Home className="text-primary" size={40} />
          </div>
        </Link>

        <Link to="/landlord/contracts" className="card hover:shadow-xl transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500">Active Tenants</p>
              <p className="text-4xl font-bold">{data.active_tenants}</p>
            </div>
            <Users className="text-green-600" size={40} />
          </div>
        </Link>

        <Link to="/landlord/payments" className="card hover:shadow-xl transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500">Revenue This Month</p>
              <p className="text-4xl font-bold text-green-600">Br {data.total_revenue_this_month}</p>
            </div>
            <DollarSign className="text-green-600" size={40} />
          </div>
        </Link>

        <Link to="/landlord/payments" className="card hover:shadow-xl transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500">Overdue Payments</p>
              <p className="text-4xl font-bold text-red-600">{data.overdue_payments}</p>
            </div>
            <AlertCircle className="text-red-600" size={40} />
          </div>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold mb-3">Quick Actions</h3>
          <div className="flex flex-wrap gap-3">
            <Link to="/landlord/properties" className="btn-primary">Add Property</Link>
            <Link to="/landlord/contracts" className="btn-primary">Create Contract</Link>
            <Link to="/landlord/payments" className="btn-primary">View Payments</Link>
            <Link to="/landlord/maintenance" className="btn-primary">View Maintenance</Link>
          </div>
        </div>

        <div className="card">
          <h3 className="font-semibold mb-3">Tips</h3>
          <ul className="list-disc pl-5 text-sm text-gray-600 space-y-2">
            <li>Use search and filters on each page to find records faster.</li>
            <li>Contracts must reference properties you own; ensure ownership before creating.</li>
            <li>Payments can be filtered by month and year to track revenue.</li>
            <li>Update maintenance statuses as work progresses to keep tenants informed.</li>
          </ul>
        </div>
      </div>
    </div>
  )
}