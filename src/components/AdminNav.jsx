import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Users, Home, FileText, DollarSign } from 'lucide-react'

const linkBase = 'flex items-center gap-2 px-3 py-2 rounded-lg text-sm'

export default function AdminNav() {
  const linkClass = ({ isActive }) => `${linkBase} ${isActive ? 'bg-primary/10 text-primary' : 'hover:bg-gray-100 text-gray-700'}`
  return (
    <nav className="space-y-1">
      <NavLink to="/admin" className={linkClass}><LayoutDashboard size={18}/> Dashboard</NavLink>
      <NavLink to="/admin/users" className={linkClass}><Users size={18}/> Users</NavLink>
      <NavLink to="/admin/properties" className={linkClass}><Home size={18}/> Properties</NavLink>
      <NavLink to="/admin/contracts" className={linkClass}><FileText size={18}/> Contracts</NavLink>
      <NavLink to="/admin/payments" className={linkClass}><DollarSign size={18}/> Payments</NavLink>
      {/* Maintenance link removed */}
    </nav>
  )
}
