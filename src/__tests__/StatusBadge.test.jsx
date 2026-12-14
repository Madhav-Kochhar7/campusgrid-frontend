import React from 'react'
import { render, screen } from '@testing-library/react'
import StatusBadge from '../components/ui/StatusBadge'

describe('StatusBadge', () => {
  test('renders human-readable labels for known statuses', () => {
    const { rerender } = render(<StatusBadge status="running" />)
    expect(screen.getByText('Running')).toBeInTheDocument()

    rerender(<StatusBadge status="done" />)
    expect(screen.getByText('Completed')).toBeInTheDocument()

    rerender(<StatusBadge status="failed" />)
    expect(screen.getByText('Failed')).toBeInTheDocument()

    rerender(<StatusBadge status="queued" />)
    expect(screen.getByText('Queued')).toBeInTheDocument()
  })

  test('capitalizes unknown statuses gracefully', () => {
    render(<StatusBadge status="custom" />)
    expect(screen.getByText('Custom')).toBeInTheDocument()
  })
})
