import api from '../api/axios'
import { mockLogin } from '../api/auth'
import { getApiBaseUrl, getWsBaseUrl } from '../api/env'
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

describe('Environment & REST API services', () => {
  const originalEnv = process.env

  beforeEach(() => {
    jest.clearAllMocks()
    process.env = { ...originalEnv }
    delete process.env.VITE_API_URL
    delete process.env.VITE_WS_URL
  })

  afterAll(() => {
    process.env = originalEnv
  })

  test('derives Render production URLs by default and local WS URLs from VITE_API_URL', () => {
    expect(getApiBaseUrl()).toBe('https://campusgrid-api.onrender.com')
    expect(getWsBaseUrl()).toBe('wss://campusgrid-api.onrender.com')

    process.env.VITE_API_URL = 'http://localhost:8000/'
    expect(getApiBaseUrl()).toBe('http://localhost:8000')
    expect(getWsBaseUrl()).toBe('ws://localhost:8000')

    process.env.VITE_WS_URL = 'wss://custom-ws.example.com/'
    expect(getWsBaseUrl()).toBe('wss://custom-ws.example.com')
  })

  test('mockLogin posts credentials to /auth/mock-login', async () => {
    const authPayload = { access_token: 'tok', user: { email: 'student@campus.edu', role: 'submitter' } }
    api.post.mockResolvedValueOnce({ data: authPayload })

    const res = await mockLogin('student@campus.edu', 'submitter')

    expect(api.post).toHaveBeenCalledWith('/auth/mock-login', {
      email: 'student@campus.edu',
      role: 'submitter',
    })
    expect(res).toEqual(authPayload)
  })

  test('getAvailableNodes fetches nodes from /nodes/available via axios', async () => {
    const mockNodes = [{ node_id: 'node-01', cpu_cores: 8, ram_mb: 16384 }]
    api.get.mockResolvedValueOnce({ data: mockNodes })

    const nodes = await getAvailableNodes()

    expect(api.get).toHaveBeenCalledWith('/nodes/available')
    expect(nodes).toEqual(mockNodes)
  })

  test('jobs API functions call /jobs REST endpoints', async () => {
    const seedJobs = [
      { job_id: 'job-1', image: 'python:3.11', status: 'running' },
      { job_id: 'job-2', image: 'alpine:3.19', status: 'queued' },
    ]
    api.get.mockResolvedValueOnce({ data: seedJobs })
    api.post.mockResolvedValueOnce({ data: { job_id: 'job-3', image: 'ubuntu:22.04', status: 'queued' } })
    api.delete.mockResolvedValueOnce({ data: { ok: true } })

    const initial = await getJobs()
    expect(api.get).toHaveBeenCalledWith('/jobs')
    expect(initial).toHaveLength(2)

    const created = await submitJob({ image: 'ubuntu:22.04', cpu: 4, memory: '8g' })
    expect(api.post).toHaveBeenCalledWith('/jobs', { image: 'ubuntu:22.04', cpu: 4, memory: '8g' })
    expect(created.job_id).toBe('job-3')

    await deleteJob('job-3')
    expect(api.delete).toHaveBeenCalledWith('/jobs/job-3')
  })
})
