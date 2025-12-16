import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../lib/api'
import { useToast } from '../components/Toast'

export default function Login({ onLogin }) {
  const [form, setForm] = useState({ username: '', password: '' })
  const [otp, setOtp] = useState('')
  const [otpStage, setOtpStage] = useState({ required: false, otpId: null, email: '', username: '' })
  const [submitting, setSubmitting] = useState(false)
  const [googleReady, setGoogleReady] = useState(false)
  const { notify } = useToast()
  const navigate = useNavigate()

  const handleGoogleCredential = (credential) => {
    sessionStorage.setItem('google_credential', credential)
    navigate('/google-role')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (otpStage.required) {
      await handleVerify()
      return
    }
    setSubmitting(true)
    try {
      const res = await api.post('/auth/login/', form)
      if (res.data?.otp_required) {
        setOtpStage({ required: true, otpId: res.data.otp_id, email: res.data.email, username: res.data.username })
        notify('info', `OTP sent to ${res.data.email}`)
      } else {
        onLogin(res.data)
        notify('success', 'Logged in successfully')
        navigate('/')
      }
    } catch (err) {
      notify('error', `Login failed: ${err.message}`)
    } finally {
      setSubmitting(false)
    }
  }

  const handleVerify = async () => {
    if (!otp) {
      notify('warning', 'Enter OTP')
      return
    }
    setSubmitting(true)
    try {
      const res = await api.post('/auth/login/verify-otp/', { otp_id: otpStage.otpId, code: otp })
      onLogin(res.data)
      notify('success', 'Logged in successfully')
      navigate('/')
    } catch (err) {
      notify('error', err.message || 'OTP verification failed')
    } finally {
      setSubmitting(false)
    }
  }

  const handleResend = async () => {
    if (!otpStage.username) return
    setSubmitting(true)
    try {
      const res = await api.post('/auth/login/resend-otp/', { username: otpStage.username })
      setOtpStage((prev) => ({ ...prev, otpId: res.data.otp_id, email: res.data.email, required: true }))
      notify('success', `OTP resent to ${res.data.email}`)
    } catch (err) {
      notify('error', err.message || 'Failed to resend OTP')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-blue-600 flex items-center justify-center">
      <div className="bg-white/95 backdrop-blur p-8 sm:p-10 rounded-2xl shadow-2xl w-full max-w-md">
        <h2 className="text-3xl font-bold text-center mb-8 text-primary">Sign in</h2>
        <form onSubmit={handleSubmit} className="space-y-6" autoComplete="on">
          <div>
            <label htmlFor="login-username" className="block text-sm text-gray-700 mb-1">Username</label>
            <input
              id="login-username"
              name="username"
              type="text"
              autoComplete="username"
              placeholder="Username"
              className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={form.username}
              onChange={e => setForm({...form, username: e.target.value})}
              required
              disabled={otpStage.required}
            />
          </div>
          <div>
            <label htmlFor="login-password" className="block text-sm text-gray-700 mb-1">Password</label>
            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="Password"
              className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={form.password}
              onChange={e => setForm({...form, password: e.target.value})}
              required
              disabled={otpStage.required}
            />
          </div>

          {otpStage.required && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="login-otp" className="text-sm text-gray-700">One-Time Passcode</label>
                <button type="button" className="text-sm text-primary" onClick={handleResend} disabled={submitting}>Resend</button>
              </div>
              <input
                id="login-otp"
                name="otp"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                placeholder={`Sent to ${otpStage.email || 'your email'}`}
                className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                value={otp}
                onChange={e => setOtp(e.target.value)}
                required
              />
            </div>
          )}

          <button type="submit" className="w-full btn-primary py-3 text-lg disabled:opacity-60" disabled={submitting}>
            {submitting ? 'Please wait…' : otpStage.required ? 'Verify OTP' : 'Login'}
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
        <p className="text-center mt-6 text-gray-600">
          New user? <a href="/register" className="text-primary font-bold">Register</a>
        </p>
      </div>
    </div>
  )
}

// Google Sign-In setup
export function GoogleInit({ onCredential, onReady, onError }) {
  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
    if (!clientId) {
      onError?.('Google Client ID missing')
      return
    }
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.onload = () => {
      /* global google */
      if (window.google && google.accounts?.id) {
        google.accounts.id.initialize({
          client_id: clientId,
          callback: async (response) => {
            try {
              onCredential?.(response.credential)
            } catch (err) {
              const msg = err?.message || 'Google sign-in failed'
              onError?.(msg)
            }
          },
        })
        try {
          const btn = document.getElementById('googleSignInButton')
          if (btn) {
            google.accounts.id.renderButton(btn, { theme: 'outline', size: 'large', shape: 'rectangular' })
            onReady?.()
          }
        } catch {}
      } else {
        onError?.('Google script failed to load')
      }
    }
    script.onerror = () => onError?.('Google script failed to load')
    document.body.appendChild(script)
    return () => {
      if (script.parentNode) script.parentNode.removeChild(script)
    }
  }, [onCredential, onReady, onError])
  return null
}