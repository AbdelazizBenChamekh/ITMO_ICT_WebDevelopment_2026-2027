import axios from 'axios'

// Все запросы идут через один экземпляр axios: он подставляет токен
// и при ответе 401 сбрасывает вход.
export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000'
})

http.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Token ${token}`
  return config
})

http.interceptors.response.use(
  response => response,
  error => {
    const url = error.config?.url || ''
    if (error.response?.status === 401 && !url.includes('/auth/token/login')) {
      localStorage.removeItem('token')
      if (location.pathname !== '/login') location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Список целиком (на сервере включена постраничная выдача).
export async function listAll(url, params = {}) {
  const { data } = await http.get(url, { params: { limit: 1000, ...params } })
  return data.results ?? data
}

// Текст ошибки из ответа сервера (DRF отдаёт словарь «поле: [сообщения]»).
export function errorText(e) {
  if (!e.response) return 'Сервер недоступен. Проверьте backend и CORS.'
  const d = e.response.data
  if (!d || typeof d === 'string') return `Ошибка ${e.response.status}`
  if (d.detail) return d.detail
  return Object.entries(d)
    .map(([k, v]) => `${k}: ${[].concat(v).join(' ')}`)
    .join('; ')
}
