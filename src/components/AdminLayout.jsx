import AdminNav from './AdminNav'
import { LogOut, User } from 'lucide-react'

export default function AdminLayout({ children, onLogout }) {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900" dir="ltr">
      <header className="sticky top-0 z-30 backdrop-blur bg-white/80 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <span className="text-primary font-bold">RS</span>
            </div>
            <h1 className="text-xl font-semibold">Admin Panel</h1>
          </div>
          <button onClick={onLogout} className="btn-primary flex items-center gap-2">
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6">
        <aside className="bg-white rounded-xl shadow-sm border p-4">
          <AdminNav />
          <div className="mt-4 border-t pt-4">
            <NavLink to="/profile" className={({ isActive }) => `flex items-center gap-2 px-3 py-2 rounded-lg ${isActive ? 'bg-gray-100' : ''}`}>
              <User size={18} /> Profile
            </NavLink>
          </div>
        </aside>
        <main>
          {children}
        </main>
      </div>
    </div>
  )
}
