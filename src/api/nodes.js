import api from './axios'

/**
 * Fetches active compute nodes via Axios from /api/nodes.json.
 */
export const getAvailableNodes = async () => {
  const { data } = await api.get('/nodes.json')
  return Array.isArray(data) ? data : []
}
