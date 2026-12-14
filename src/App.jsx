import React, { Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import Layout from './components/layout/Layout'
import { Spinner } from './components/ui/index'

const LandingPage = lazy(() => import('./pages/LandingPage'))
const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const SubmitJobPage = lazy(() => import('./pages/SubmitJobPage'))
const JobDetailPage = lazy(() => import('./pages/JobDetailPage'))
const ContributePage = lazy(() => import('./pages/ContributePage'))
const JobsPage = lazy(() => import('./pages/JobsPage'))

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 2000,
    },
  },
})

function PageFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-bg">
      <Spinner size="lg" />
    </div>
  )
}

function AppRoutes() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        {/* Public Entry: Landing Page */}
        <Route path="/" element={<LandingPage />} />

        {/* Workspace Shell */}
        <Route element={<Layout />}>
          <Route path="/overview" element={<DashboardPage />} />
          <Route path="/dashboard" element={<Navigate to="/overview" replace />} />
          <Route path="/submit" element={<SubmitJobPage />} />
          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/jobs/:id" element={<JobDetailPage />} />
          <Route path="/contribute" element={<ContributePage />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <ToastProvider>
            <AppRoutes />
          </ToastProvider>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
