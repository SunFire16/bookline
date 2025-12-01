import axios from 'axios'
import type { AxiosInstance } from 'axios'
import { useAuthStore } from '~/stores/auth'

export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig()

  const api: AxiosInstance = axios.create({
    baseURL: config.public.apiBase,
    timeout: 10000,
  })

  api.interceptors.request.use((request) => {
    const auth = useAuthStore()

    if (auth.token) {
      request.headers = request.headers || {}
      request.headers.Authorization = `Bearer ${auth.token}`
    }

    return request
  })

  api.interceptors.response.use(
    (response) => response,
    (error) => {
      console.error('[API ERROR]', error.response?.status, error.response?.data)
      return Promise.reject(error)
    }
  )

  return {
    provide: {
      api,
    },
  }
})
