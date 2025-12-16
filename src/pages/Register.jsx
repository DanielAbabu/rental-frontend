import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../lib/api'
import { useToast } from '../components/Toast'
import { GoogleInit } from './Login'

export default function Register({ onLogin }) {
  const [form, setForm] = useState({
    username: '', email: '', phone: '', password: '', password2: ''
  })
  const [googleReady, setGoogleReady] = useState(false)
  const { notify } = useToast()
  const navigate = useNavigate()

  const handleGoogleCredential = (credential) => {
    sessionStorage.setItem('google_credential', credential)
    navigate('/google-role')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password !== form.password2) {
      notify('error', "Passwords don't match")
      return
    }
    sessionStorage.setItem('pending_signup_form', JSON.stringify(form))
    navigate('/google-role')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-600 to-amber-400 flex items-center justify-center">
      <div className="bg-white/95 backdrop-blur p-8 sm:p-10 rounded-2xl shadow-2xl w-full max-w-md">
        <h2 className="text-3xl font-bold text-center mb-8">Create Account</h2>
        <form onSubmit={handleSubmit} className="space-y-4" autoComplete="on">
          <div>
            <label htmlFor="reg-username" className="block text-sm text-gray-700 mb-1">Username</label>
            <input id="reg-username" name="username" placeholder="Username" autoComplete="username" className="w-full p-3 border rounded focus:outline-none focus:ring-2 focus:ring-amber-600" value={form.username} onChange={e=>setForm({...form, username: e.target.value})} required />
          </div>
          <div>
            <label htmlFor="reg-email" className="block text-sm text-gray-700 mb-1">Email (optional)</label>
            <input id="reg-email" name="email" placeholder="Email (optional)" type="email" autoComplete="email" className="w-full p-3 border rounded focus:outline-none focus:ring-2 focus:ring-amber-600" value={form.email} onChange={e=>setForm({...form, email: e.target.value})} />
          </div>
          <div>
            <label htmlFor="reg-phone" className="block text-sm text-gray-700 mb-1">Phone</label>
            <input id="reg-phone" name="phone" placeholder="Phone" type="tel" autoComplete="tel" className="w-full p-3 border rounded focus:outline-none focus:ring-2 focus:ring-amber-600" value={form.phone} onChange={e=>setForm({...form, phone: e.target.value})} />
          </div>
          <div>
            <label htmlFor="reg-password" className="block text-sm text-gray-700 mb-1">Password</label>
            <input id="reg-password" name="password" type="password" placeholder="Password" autoComplete="new-password" className="w-full p-3 border rounded focus:outline-none focus:ring-2 focus:ring-amber-600" value={form.password} onChange={e=>setForm({...form, password: e.target.value})} required />
          </div>
          <div>
            <label htmlFor="reg-password2" className="block text-sm text-gray-700 mb-1">Confirm Password</label>
            <input id="reg-password2" name="password2" type="password" placeholder="Confirm Password" autoComplete="new-password" className="w-full p-3 border rounded focus:outline-none focus:ring-2 focus:ring-amber-600" value={form.password2} onChange={e=>setForm({...form, password2: e.target.value})} required />
          </div>
          <button type="submit" className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-3 rounded-lg">
            Register
          </button>
        </form>
        <div className="my-4 text-center text-gray-500">or</div>
        <div id="googleSignInButton" className="flex justify-center mb-2"></div>
        {!googleReady && (
          <button type="button" className="w-full border rounded-lg py-2" disabled>
            Loading Google Sign-In...
          </button>
        )}
        <GoogleInit
          onCredential={handleGoogleCredential}
          onReady={() => setGoogleReady(true)}
          onError={(msg) => notify('error', msg)}
        />
      </div>
    </div>
  )
}