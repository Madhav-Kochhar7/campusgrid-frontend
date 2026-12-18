const DEFAULT_PROD_API = 'https://campusgrid-api.onrender.com'

export function getApiBaseUrl() {
  return (import.meta.env.VITE_API_URL || DEFAULT_PROD_API).replace(/\/+$/, '')
}

export function getWsBaseUrl() {
  if (import.meta.env.VITE_WS_URL) {
    return import.meta.env.VITE_WS_URL.replace(/\/+$/, '')
  }

  const apiUrl = getApiBaseUrl()
  if (apiUrl.startsWith('http://') || apiUrl.startsWith('https://')) {
    return apiUrl.replace(/^http/, 'ws')
  }

  if (typeof window !== 'undefined') {
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    return `${proto}//${window.location.host}`
  }

  return DEFAULT_PROD_API.replace(/^http/, 'ws')
}
