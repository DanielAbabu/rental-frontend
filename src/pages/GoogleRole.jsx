import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../lib/api'
import { useToast } from '../components/Toast'

export default function GoogleRole({ onLogin }) {
  const [role, setRole] = useState('tenant')
  const [submitting, setSubmitting] = useState(false)
  const { notify } = useToast()
  const navigate = useNavigate()

  useEffect(() => {
    const cred = sessionStorage.getItem('google_credential')
    const pendingSignup = sessionStorage.getItem('pending_signup_form')
    if (!cred && !pendingSignup) {
      notify('error', 'Session missing. Please start sign-in again.')
      navigate('/login')
    }
  }, [navigate, notify])

  const handleSubmit = async (e) => {
    e.preventDefault()
    const credential = sessionStorage.getItem('google_credential')
    const pendingSignup = sessionStorage.getItem('pending_signup_form')

    if (!credential && !pendingSignup) {
      notify('error', 'Session missing. Please start sign-in again.')
      navigate('/login')
      return
    }
    setSubmitting(true)
    try {
      if (credential) {
        const res = await api.post('/auth/google/', { credential, role })
        onLogin?.(res.data)
        sessionStorage.removeItem('google_credential')
        notify('success', 'Signed in with Google')
        navigate('/')
      } else if (pendingSignup) {
        const parsed = JSON.parse(pendingSignup)
        const payload = { ...parsed, role }
        await api.post('/auth/register/', payload)
        sessionStorage.removeItem('pending_signup_form')
        notify('success', 'Registration successful! Please wait for admin approval.')
        navigate('/login')
      }
    } catch (err) {
      const msg = err.data?.error || err.data?.detail || err.message || 'Google sign-in failed'
      notify('error', msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-600 via-blue-500 to-cyan-400 px-4">
      <div className="bg-white/95 backdrop-blur rounded-2xl shadow-2xl p-8 sm:p-10 w-full max-w-lg border border-white/60">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Choose your role</h1>
        <p className="text-gray-600 mb-6">Tell us how you’ll use the platform.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <RoleOption
            label="I am a Tenant"
            value="tenant"
            description="View contracts, track payments, and stay updated."
            selected={role === 'tenant'}
            onSelect={() => setRole('tenant')}
          />
          <RoleOption
            label="I am a Landlord"
            value="landlord"
            description="Manage properties, contracts, and payments."
            selected={role === 'landlord'}
            onSelect={() => setRole('landlord')}
          />

          <button
            type="submit"
            disabled={submitting}
            className="w-full btn-primary py-3 text-lg disabled:opacity-70"
          >
            {submitting ? 'Continuing...' : 'Continue'}
          </button>

          <p className="text-center text-sm text-gray-500">Confirm your role to continue.</p>
        </form>
      </div>
    </div>
  )
}

function RoleOption({ label, value, description, selected, onSelect }) {
  return (
    <label className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition ${selected ? 'border-primary bg-primary/5 shadow-sm' : 'border-gray-200 hover:border-primary/50'}`}>
      <input
        type="radio"
        name="role"
        value={value}
        checked={selected}
        onChange={onSelect}
        className="mt-1"
      />
      <div>
        <div className="font-semibold text-gray-900">{label}</div>
        <div className="text-sm text-gray-600">{description}</div>
      </div>
    </label>
  )
}