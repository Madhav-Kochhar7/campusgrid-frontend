import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import {
  CpuChipIcon,
  BoltIcon,
  ServerStackIcon,
  ArrowRightIcon,
  ArrowLeftIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline'
import { useAuth } from '../context/AuthContext'
import { mockLogin } from '../api/auth'
import { Spinner } from '../components/ui/index'

export default function LoginPage() {
  const [loading, setLoading] = useState(null)
  const [error, setError] = useState('')
  const [customEmail, setCustomEmail] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const redirectTo = location.state?.from?.pathname
    ? `${location.state.from.pathname}${location.state.from.search || ''}`
    : '/overview'

  const handleLogin = async (role) => {
    setLoading(role)
    setError('')
    try {
      const defaultEmail = role === 'submitter' ? 'student@campus.edu' : 'node@campus.edu'
      const email = customEmail.trim() || defaultEmail
      const { access_token: token, user } = await mockLogin(email, role)

      login(token, user)
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Authentication failed')
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-bg text-text font-sans">
      {/* Minimal Architectural Header */}
      <header className="w-full h-[72px] border-b border-line flex items-center justify-between">
        <Link
          to="/"
          className="h-full flex items-center gap-2.5 px-4 md:px-6 lg:px-10 border-r border-line text-text hover:bg-surface transition-colors duration-150"
        >
          <CpuChipIcon className="w-5 h-5 text-text shrink-0" />
          <span className="text-[16px] font-semibold tracking-tight">CampusGrid</span>
        </Link>

        <div className="pr-4 md:pr-6 lg:pr-10">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[14px] text-text-2 hover:text-text transition-colors duration-150"
          >
            <ArrowLeftIcon className="w-4 h-4" />
            <span>Back to landing</span>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center cg-gutter py-12">
        <div className="w-full max-w-[480px] border border-line bg-surface rounded-none">
          {/* Card Header */}
          <div className="p-8 border-b border-line">
            <div className="flex items-center gap-2 text-[14px] text-text-2 mb-3">
              <CpuChipIcon className="w-4 h-4 text-mint shrink-0" />
              <span>CampusGrid access</span>
            </div>
            <h1 className="cg-section-title text-text">Sign in to the grid</h1>
            <p className="text-[14px] text-text-2 mt-2 leading-relaxed">
              Choose an operational role to initialize your session token and enter the workspace.
            </p>
          </div>

          <div className="p-8 space-y-6">
            {error && (
              <div
                role="alert"
                className="bg-bg border border-red text-red text-[13px] px-4 py-3 font-medium"
              >
                {error}
              </div>
            )}

            {/* Optional Campus Email Override */}
            <div>
              <label
                htmlFor="login-email"
                className="block text-[12px] font-medium uppercase tracking-wider text-text-3 mb-2"
              >
                Campus email (optional)
              </label>
              <input
                id="login-email"
                type="email"
                value={customEmail}
                onChange={(e) => setCustomEmail(e.target.value)}
                placeholder="Defaults to student@campus.edu or node@campus.edu"
                className="w-full bg-bg border border-line rounded-none px-4 py-3 text-[14px] font-mono text-text placeholder:text-text-3 focus:outline-none focus:border-mint transition-colors duration-150"
              />
            </div>

            {/* Role Selection Tiles */}
            <div className="space-y-3">
              <p className="text-[12px] font-medium uppercase tracking-wider text-text-3">
                Select workspace role
              </p>

              <button
                type="button"
                onClick={() => handleLogin('submitter')}
                disabled={loading !== null}
                className="w-full flex items-center justify-between gap-4 p-5 bg-bg border border-line hover:bg-surface-2 hover:border-mint transition-colors duration-150 text-left disabled:opacity-50"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-10 h-10 border border-line bg-surface flex items-center justify-center text-mint shrink-0">
                    {loading === 'submitter' ? <Spinner size="sm" /> : <BoltIcon className="w-5 h-5" />}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold text-text">Researcher</p>
                    <p className="text-[13px] text-text-3">
                      Submit containerized jobs & inspect logs
                    </p>
                  </div>
                </div>
                <ArrowRightIcon className="w-4 h-4 text-text-3 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => handleLogin('contributor')}
                disabled={loading !== null}
                className="w-full flex items-center justify-between gap-4 p-5 bg-bg border border-line hover:bg-surface-2 hover:border-mint transition-colors duration-150 text-left disabled:opacity-50"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-10 h-10 border border-line bg-surface flex items-center justify-center text-blue shrink-0">
                    {loading === 'contributor' ? (
                      <Spinner size="sm" />
                    ) : (
                      <ServerStackIcon className="w-5 h-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold text-text">Contributor</p>
                    <p className="text-[13px] text-text-3">
                      Onboard idle workstations & issue node tokens
                    </p>
                  </div>
                </div>
                <ArrowRightIcon className="w-4 h-4 text-text-3 shrink-0" />
              </button>
            </div>
          </div>

          <div className="px-8 py-4 border-t border-line bg-bg flex items-center justify-between text-[12px] text-text-3">
            <span className="inline-flex items-center gap-2">
              <ShieldCheckIcon className="w-4 h-4 text-mint" />
              <span>JWT Bearer Authentication</span>
            </span>
            <span className="font-mono">HS256</span>
          </div>
        </div>
      </main>
    </div>
  )
}
