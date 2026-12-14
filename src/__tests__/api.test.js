import api from '../api/axios'
import { getAvailableNodes } from '../api/nodes'
import { getJobs, submitJob, deleteJob } from '../api/jobs'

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

describe('REST API services', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('getAvailableNodes fetches nodes from /nodes.json via axios', async () => {
    const mockNodes = [{ id: 'node-alpha-01', hostname: 'cs-lab3-rig-01', status: 'online' }]
    api.get.mockResolvedValueOnce({ data: mockNodes })

    const nodes = await getAvailableNodes()

    expect(api.get).toHaveBeenCalledWith('/nodes.json')
    expect(nodes).toEqual(mockNodes)
  })

  test('getJobs fetches /jobs.json and applies in-session submit and delete', async () => {
    const mockNodes = [{ id: 'node-alpha-01', hostname: 'cs-lab3-rig-01', status: 'online' }]
    const seedJobs = [
      { id: 'seed-1', image: 'python:3.11', status: 'done', logs: [] },
      { id: 'seed-2', image: 'node:20', status: 'queued', logs: [] },
    ]
    api.get.mockImplementation((url) => {
      if (url === '/nodes.json') return Promise.resolve({ data: mockNodes })
      if (url === '/jobs.json') return Promise.resolve({ data: seedJobs })
      return Promise.resolve({ data: [] })
    })

    const initial = await getJobs()
    expect(api.get).toHaveBeenCalledWith('/jobs.json')
    expect(initial).toHaveLength(2)

    const created = await submitJob({ image: 'ubuntu:22.04', cpu: 4, memory: '8g' })
    const afterSubmit = await getJobs()
    expect(afterSubmit.some((j) => j.id === created.job_id)).toBe(true)

    await deleteJob('seed-2')
    const afterDelete = await getJobs()
    expect(afterDelete.some((j) => j.id === 'seed-2')).toBe(false)
  })
})
