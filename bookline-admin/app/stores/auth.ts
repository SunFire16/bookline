import { defineStore } from 'pinia'

type Role = 'client' | 'owner' | 'staff' | 'admin'

type User = {
  id: number
  name: string
  email: string
  role: Role
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as User | null,
    accessToken: '' as string,
  }),

  getters: {
    isAuthenticated: (state) => !!state.accessToken,
    isOwnerOrAdmin: (state) =>
      state.user ? ['owner', 'admin'].includes(state.user.role) : false,
  },

  persist: true as any,

  actions: {
    async login(email: string, password: string) {
      const { $api } = useNuxtApp() as any

      const { data } = await $api.post('/auth/login', {
        email,
        password,
      })

      if (data.success) {
        this.user = data.data.user
        this.accessToken = data.data.token
      } else {
        throw new Error(data.error || 'Login failed')
      }
    },

    async register(payload: any) {
      const { $api } = useNuxtApp() as any

      const { data } = await $api.post('/auth/register', payload)

      if (data.success) {
        this.user = data.data.user
        this.accessToken = data.data.token
      } else {
        throw new Error(data.error || 'Registration failed')
      }
    },

    logout() {
      this.user = null
      this.accessToken = ''
    },
  },
})
