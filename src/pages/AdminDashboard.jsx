import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Users, Home, FileText, Wrench, Shield, DollarSign, Clock } from 'lucide-react'
import api from '../lib/api'
import { useToast } from '../components/Toast'

export default function AdminDashboard() {
  const [data, setData] = useState(null)
  const { notify } = useToast()

  useEffect(() => {
    api.get('/dashboard/admin/')
      .then(res => setData(res.data))
      .catch(err => notify('error', `Failed to load admin dashboard: ${err.message}`))
  }, [notify])

  if (!data) return <div className="text-center py-16 text-lg">Loading...</div>

  const cards = [
    { title: 'Total Users', value: data.total_users, icon: Shield, color: 'text-primary', to: '/admin/users' },
    { title: 'Landlords', value: data.landlords, icon: Users, color: 'text-blue-600', to: '/admin/users?role=landlord' },
    { title: 'Tenants', value: data.tenants, icon: Users, color: 'text-emerald-600', to: '/admin/users?role=tenant' },
    { title: 'Pending Approvals', value: data.unapproved_users, icon: Clock, color: 'text-amber-600', to: '/admin/users?status=pending' },
    { title: 'Properties', value: data.properties, icon: Home, color: 'text-indigo-600', to: '/admin/properties' },
    { title: 'Active Contracts', value: data.active_contracts, icon: FileText, color: 'text-purple-600', to: '/admin/contracts' },
    { title: 'Revenue This Month', value: `Br ${data.revenue_this_month}`, icon: DollarSign, color: 'text-green-600', to: '/admin/payments' },
    { title: 'Overdue Payments', value: data.overdue_payments, icon: DollarSign, color: 'text-red-600', to: '/admin/payments?status=overdue' },
    { title: 'Open Maintenance', value: data.open_maintenance, icon: Wrench, color: 'text-orange-600', to: '/admin/maintenance' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">System overview</p>
          <h2 className="text-2xl font-bold">Admin Dashboard</h2>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {cards.map((card) => (
          <Link key={card.title} to={card.to} className="block">
            <div className="card flex items-center justify-between hover:shadow-xl transition-shadow cursor-pointer">
              <div>
                <p className="text-gray-500 text-sm">{card.title}</p>
                <p className="text-3xl font-bold mt-1">{card.value}</p>
              </div>
              <card.icon className={`${card.color}`} size={36} />
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
