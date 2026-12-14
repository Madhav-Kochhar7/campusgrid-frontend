export function getApiBaseUrl() {
  return import.meta.env.VITE_API_URL || '/api'
}

export function isRemoteBackend() {
  return Boolean(import.meta.env.VITE_API_URL)
}
