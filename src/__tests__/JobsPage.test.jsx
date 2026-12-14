import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ToastProvider } from '../context/ToastContext'
import JobsPage from '../pages/JobsPage'
import api from '../api/axios'

jest.mock('../api/axios', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    delete: jest.fn(),
  },
  setToken: jest.fn(),
  getToken: jest.fn(),
  clearToken: jest.fn(),
}))

function renderJobsPage(initialEntry = '/jobs') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter
        initialEntries={[initialEntry]}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <ToastProvider>
          <JobsPage />
        </ToastProvider>
      </MemoryRouter>
    </QueryClientProvider>
  )
}

describe('JobsPage', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    localStorage.clear()
  })

  test('renders jobs fetched via REST API and filters by status', async () => {
    const user = userEvent.setup()
    api.get.mockResolvedValue({
      data: [
        {
          id: 'aaaa1111-0000-0000-0000-000000000001',
          image: 'pytorch/pytorch:latest',
          status: 'running',
          cpu: 4,
          memory: '8g',
          node_id: 'node-alpha-01',
          created_at: new Date().toISOString(),
        },
        {
          id: 'bbbb2222-0000-0000-0000-000000000002',
          image: 'blast/bioinformatics:2.14',
          status: 'done',
          cpu: 8,
          memory: '16g',
          node_id: 'node-beta-02',
          created_at: new Date().toISOString(),
        },
      ],
    })

    renderJobsPage()

    await waitFor(() => {
      expect(screen.getByText('pytorch:latest')).toBeInTheDocument()
    })
    expect(screen.getByText('bioinformatics:2.14')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Completed' }))
    expect(screen.queryByText('pytorch:latest')).not.toBeInTheDocument()
    expect(screen.getByText('bioinformatics:2.14')).toBeInTheDocument()
  })

  test('shows empty state when search query matches no jobs', async () => {
    api.get.mockResolvedValue({
      data: [
        {
          id: 'aaaa1111-0000-0000-0000-000000000001',
          image: 'pytorch/pytorch:latest',
          status: 'running',
          cpu: 4,
          memory: '8g',
          node_id: 'node-alpha-01',
          created_at: new Date().toISOString(),
        },
      ],
    })

    renderJobsPage('/jobs?q=nonexistent-container')

    await waitFor(() => {
      expect(screen.getByText(/No jobs matched "nonexistent-container"/i)).toBeInTheDocument()
    })
  })
})
