import React, { useState, useRef, useEffect } from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'
import {
  CpuChipIcon,
  MagnifyingGlassIcon,
  Bars3Icon,
  XMarkIcon,
  ChevronDownIcon,
  ArrowRightOnRectangleIcon,
} from '@heroicons/react/24/outline'
import { useAuth } from '../../context/AuthContext'

const NAV_LINKS = [
  { to: '/overview', label: 'Overview' },
  { to: '/submit', label: 'Submit job' },
  { to: '/jobs', label: 'Job history' },
  { to: '/contribute', label: 'Contribute' },
]

export default function TopNav() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setUserMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    const q = search.trim()
    navigate(q ? `/jobs?q=${encodeURIComponent(q)}` : '/jobs')
    setMobileOpen(false)
  }

  const handleLogout = () => {
    setUserMenuOpen(false)
    setMobileOpen(false)
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="sticky top-0 z-40 w-full bg-bg border-b border-line">
      <div className="h-[72px] w-full flex items-center justify-between gap-4">
        {/* Left: Logo cell + Search */}
        <div className="flex items-center h-full flex-1 min-w-0">
          <Link
            to="/"
            className="h-full flex items-center gap-2.5 px-4 md:px-6 lg:px-10 border-r border-line shrink-0 text-text hover:bg-surface transition-colors duration-150"
          >
            <CpuChipIcon className="w-5 h-5 text-text shrink-0" />
            <span className="text-[16px] font-semibold tracking-tight">CampusGrid</span>
          </Link>

          <form
            onSubmit={handleSearchSubmit}
            className="hidden md:flex items-center gap-2.5 px-5 h-full flex-1 min-w-0 max-w-[280px]"
          >
            <MagnifyingGlassIcon className="w-4 h-4 text-text-3 shrink-0" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search jobs or nodes"
              aria-label="Search jobs or nodes"
              className="bg-transparent border-0 text-[14px] text-text placeholder:text-text-3 focus:outline-none w-full min-w-0"
            />
          </form>
        </div>

        {/* Right: Desktop Nav Links + Workspace Status */}
        <div className="hidden md:flex items-center h-full pr-6 lg:pr-10 gap-6 lg:gap-8 shrink-0">
          <nav aria-label="Main navigation" className="flex items-center h-full gap-7">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `relative h-full flex items-center text-[14px] font-medium transition-colors duration-150 whitespace-nowrap ${
                    isActive
                      ? 'text-text after:content-[""] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-text'
                      : 'text-text-2 hover:text-text'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Workspace Menu */}
          <div className="relative flex items-center h-full pl-6 border-l border-line" ref={menuRef}>
            <button
              type="button"
              onClick={() => setUserMenuOpen((prev) => !prev)}
              aria-expanded={userMenuOpen}
              aria-haspopup="menu"
              className="flex items-center gap-2.5 h-10 px-2 text-[14px] text-text-2 hover:text-text transition-colors duration-150"
            >
              <span className="w-2 h-2 rounded-full bg-mint shrink-0" aria-hidden="true" />
              <span className="max-w-[160px] truncate">{user?.email || 'Campus node'}</span>
              <ChevronDownIcon className="w-3.5 h-3.5 text-text-3 shrink-0" />
            </button>

            {userMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 top-[72px] w-64 bg-surface border border-line rounded-none z-50"
              >
                <div className="px-4 py-3 border-b border-line">
                  <p className="text-[14px] text-text truncate">{user?.email || 'Campus node'}</p>
                  <div className="flex items-center justify-between gap-2 mt-1">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-mint shrink-0" aria-hidden="true" />
                      <span className="text-[12px] text-text-3">Node: online</span>
                    </div>
                    {user?.role && (
                      <span className="text-[11px] font-mono text-text-3 uppercase">
                        {user.role}
                      </span>
                    )}
                  </div>
                </div>
                <Link
                  to="/"
                  role="menuitem"
                  onClick={() => setUserMenuOpen(false)}
                  className="block w-full text-left px-4 py-3 text-[14px] text-text-2 hover:text-text hover:bg-surface-2 border-b border-line transition-colors duration-150"
                >
                  Landing page
                </Link>
                {user && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="flex items-center justify-between w-full text-left px-4 py-3 text-[14px] text-red hover:bg-surface-2 transition-colors duration-150"
                  >
                    <span>Sign out</span>
                    <ArrowRightOnRectangleIcon className="w-4 h-4 shrink-0" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Mobile Menu Toggle */}
        <div className="flex md:hidden items-center pr-4">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="w-10 h-10 flex items-center justify-center text-text-2 hover:text-text transition-colors duration-150"
          >
            {mobileOpen ? <XMarkIcon className="w-6 h-6" /> : <Bars3Icon className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-line bg-surface">
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2.5 px-4 py-3 border-b border-line">
            <MagnifyingGlassIcon className="w-4 h-4 text-text-3 shrink-0" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search jobs or nodes"
              aria-label="Search jobs or nodes"
              className="bg-transparent border-0 text-[14px] text-text placeholder:text-text-3 focus:outline-none w-full"
            />
          </form>

          <nav aria-label="Mobile navigation" className="flex flex-col border-b border-line">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-4 py-3.5 text-[15px] font-medium border-b border-line last:border-b-0 transition-colors duration-150 ${
                    isActive ? 'text-text bg-surface-2' : 'text-text-2 hover:text-text hover:bg-surface-2'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[14px] text-text truncate">{user?.email || 'Campus node'}</p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-mint shrink-0" aria-hidden="true" />
                <span className="text-[12px] text-text-3">Node: online</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center h-10 px-4 rounded-full border border-line text-[14px] text-text-2 hover:text-text transition-colors duration-150 shrink-0"
              >
                Landing page
              </Link>
              {user && (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full border border-red text-[14px] text-red hover:bg-surface-2 transition-colors duration-150 shrink-0"
                >
                  <span>Sign out</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
