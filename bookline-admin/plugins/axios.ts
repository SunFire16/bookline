// app/plugins/axios.ts
import axios from 'axios'
import { useAuthStore } from '~/stores/auth'

export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig()

  const api = axios.create({
    baseURL: config.public.apiBase,
    withCredentials: false,
  })

  // Header Authorization
  api.interceptors.request.use((req) => {
    const auth = useAuthStore()
    if (auth.accessToken) {
      req.headers = req.headers || {}
      req.headers.Authorization = `Bearer ${auth.accessToken}`
    }
    return req
  })

  // Manejo de 401
  api.interceptors.response.use(
    (r) => r,
    (err) => {
      const auth = useAuthStore()

      if (err?.response?.status === 401) {
        auth.logout()
        if (process.client) window.location.href = '/login'
      }

      return Promise.reject(err)
    }
  )

  return {
    provide: { api },
  }
})
