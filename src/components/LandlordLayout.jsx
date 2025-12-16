import { NavLink } from 'react-router-dom'
import { LogOut, Home, FileText, CreditCard, User, Inbox, Bell } from 'lucide-react'

export default function LandlordLayout({ children, onLogout }) {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900" dir="ltr">
      <header className="sticky top-0 z-30 backdrop-blur bg-white/80 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <span className="text-primary font-bold">RS</span>
            </div>
            <h1 className="text-xl font-semibold">Landlord Portal</h1>
          </div>
          <button onClick={onLogout} className="btn-primary flex items-center gap-2">
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </header>
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-6 p-4 sm:p-6 lg:p-8">
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <nav className="bg-white rounded-xl shadow-sm border border-gray-100 p-3">
            <ul className="space-y-1">
              <li>
                <NavLink to="/" end className={({ isActive }) => `flex items-center gap-2 px-3 py-2 rounded-lg ${isActive ? 'bg-gray-100' : ''}`}>
                  <Home size={18} /> Dashboard
                </NavLink>
              </li>
              <li>
                <NavLink to="/landlord/properties" className={({ isActive }) => `flex items-center gap-2 px-3 py-2 rounded-lg ${isActive ? 'bg-gray-100' : ''}`}>
                  <Home size={18} /> Properties
                </NavLink>
              </li>
              <li>
                <NavLink to="/landlord/contracts" className={({ isActive }) => `flex items-center gap-2 px-3 py-2 rounded-lg ${isActive ? 'bg-gray-100' : ''}`}>
                  <FileText size={18} /> Contracts
                </NavLink>
              </li>
              <li>
                <NavLink to="/landlord/applications" className={({ isActive }) => `flex items-center gap-2 px-3 py-2 rounded-lg ${isActive ? 'bg-gray-100' : ''}`}>
                  <Inbox size={18} /> Applications
                </NavLink>
              </li>
              <li>
                <NavLink to="/landlord/payments" className={({ isActive }) => `flex items-center gap-2 px-3 py-2 rounded-lg ${isActive ? 'bg-gray-100' : ''}`}>
                  <CreditCard size={18} /> Payments
                </NavLink>
              </li>
              <li>
                <NavLink to="/notifications" className={({ isActive }) => `flex items-center gap-2 px-3 py-2 rounded-lg ${isActive ? 'bg-gray-100' : ''}`}>
                  <Bell size={18} /> Notifications
                </NavLink>
              </li>
              <li>
                <NavLink to="/profile" className={({ isActive }) => `flex items-center gap-2 px-3 py-2 rounded-lg ${isActive ? 'bg-gray-100' : ''}`}>
                  <User size={18} /> Profile
                </NavLink>
              </li>
              {/* Maintenance link removed */}
            </ul>
          </nav>
        </aside>
        <main>
          {children}
        </main>
      </div>
    </div>
  )
}
