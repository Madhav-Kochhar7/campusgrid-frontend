import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ToastProvider } from '../context/ToastContext'
import JobSubmitForm from '../components/jobs/JobSubmitForm'
import * as jobsApi from '../api/jobs'

jest.mock('../api/jobs', () => ({
  submitJob: jest.fn(),
  getJobs: jest.fn(),
  getJob: jest.fn(),
  deleteJob: jest.fn(),
  downloadResults: jest.fn(),
}))

function renderForm() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <ToastProvider>
          <JobSubmitForm />
        </ToastProvider>
      </MemoryRouter>
    </QueryClientProvider>
  )
}

describe('JobSubmitForm', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('disables Dispatch button until container image is provided and submits selected preset', async () => {
    const user = userEvent.setup()
    jobsApi.submitJob.mockResolvedValueOnce({ job_id: 'new-job-123' })

    renderForm()

    const submitButton = screen.getByRole('button', { name: /dispatch/i })
    expect(submitButton).toBeDisabled()

    await user.click(screen.getByRole('button', { name: /heavy/i }))
    await user.type(screen.getByPlaceholderText('e.g. library/ubuntu:latest'), 'pytorch/pytorch:2.2.0')

    expect(submitButton).toBeEnabled()
    await user.click(submitButton)

    await waitFor(() => {
      expect(jobsApi.submitJob).toHaveBeenCalledTimes(1)
    })
    expect(jobsApi.submitJob.mock.calls[0][0]).toEqual({
      image: 'pytorch/pytorch:2.2.0',
      cpu: 8,
      memory: '16g',
      gpu: false,
      timeout_seconds: 3600,
    })
    expect(await screen.findByText('Job submitted successfully!')).toBeInTheDocument()
  })

  test('submits sharded job with row_range strategy and total_rows compatible with backend splitter', async () => {
    const user = userEvent.setup()
    jobsApi.submitJob.mockResolvedValueOnce({ job_id: 'sharded-job-1' })

    renderForm()

    await user.type(screen.getByPlaceholderText('e.g. library/ubuntu:latest'), 'python:3.11-slim')
    const toggle = screen.getByRole('switch', { name: /toggle parallel orchestration/i })
    await user.click(toggle)

    await user.click(screen.getByRole('button', { name: /dispatch/i }))

    await waitFor(() => {
      expect(jobsApi.submitJob).toHaveBeenCalledTimes(1)
    })
    expect(jobsApi.submitJob.mock.calls[0][0]).toEqual({
      image: 'python:3.11-slim',
      cpu: 4,
      memory: '8g',
      gpu: false,
      timeout_seconds: 3600,
      split_by: {
        strategy: 'row_range',
        num_chunks: 4,
        total_rows: 100000,
      },
    })
  })
})
