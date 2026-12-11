import React from 'react'
import { Outlet } from 'react-router-dom'
import TopNav from './TopNav'

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-bg text-text font-sans">
      <TopNav />
      <main className="flex-1 w-full min-w-0">
        <Outlet />
      </main>
    </div>
  )
}
