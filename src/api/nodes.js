import api from './axios'
import { isRemoteBackend } from './env'

/**
 * Fetches active compute nodes via REST API (Axios).
 * In standalone mode this requests the static /api/nodes.json endpoint.
 */
export const getAvailableNodes = async () => {
  const endpoint = isRemoteBackend() ? '/nodes' : '/nodes.json'
  const { data } = await api.get(endpoint)
  return Array.isArray(data) ? data : []
}
