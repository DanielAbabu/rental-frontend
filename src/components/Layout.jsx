import { LogOut } from 'lucide-react'
import { NavLink } from 'react-router-dom'

export default function Layout({ children, onLogout }) {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900" dir="ltr">
      <header className="sticky top-0 z-30 backdrop-blur bg-white/80 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <span className="text-primary font-bold">RS</span>
            </div>
            <h1 className="text-xl font-semibold">Secure Rental System</h1>
          </div>
          <button onClick={onLogout} className="btn-primary flex items-center gap-2">
            <LogOut size={18} />
            Logout
          </button>
        </div>
        <nav className="border-t bg-white/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center gap-3">
            {[
              { to: '/', label: 'Dashboard' },
              { to: '/landlord/properties', label: 'Properties' },
              { to: '/landlord/contracts', label: 'Contracts' },
              { to: '/landlord/payments', label: 'Payments' },
              { to: '/landlord/maintenance', label: 'Maintenance' },
            ].map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-lg border hover:bg-gray-50 ${isActive ? 'bg-gray-100 border-gray-300' : 'border-gray-200'}`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>
        </nav>
      </header>
      <main className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        {children}
      </main>
    </div>
  )
}
