import { defineStore } from 'pinia'

export interface User {
    id: number
    full_name: string
    email: string
    role: 'client' | 'owner' | 'employee'
    avatar_url?: string | null
}

export interface RegisterData {
    full_name: string
    email: string
    password: string
}

interface AuthState {
    user: User | null
    token: string | null
    loading: boolean
}

export const useAuthStore = defineStore('auth', {
    state: (): AuthState => ({
        user: null,
        token: null,
        loading: false,
    }),

    actions: {
        async login(credentials: { email: string; password: string }) {
            this.loading = true
            const config = useRuntimeConfig()
            const url = `${config.public.apiBase}/api/auth/login`

            try {
                const { data, error } = await useFetch(url, {
                    method: 'POST',
                    body: credentials,
                })

                if (error.value) {
                    const err: any = error.value
                    const message =
                        err?.data?.message ||
                        err?.data?.error ||
                        err?.message ||
                        'No se pudo iniciar sesión. Intenta de nuevo.'
                    return { success: false, message }
                }

                const result: any = data.value

                // 👇 Ajustado a la respuesta real del backend
                const token = result?.data?.token
                const user = result?.data?.user

                if (!token || !user) {
                    return {
                        success: false,
                        message: 'Respuesta inválida del servidor',
                    }
                }

                this.token = token
                this.user = user

                const tokenCookie = useCookie('token')
                tokenCookie.value = token

                return { success: true }
            } catch (e: any) {
                return {
                    success: false,
                    message:
                        e?.data?.message ||
                        e?.message ||
                        'Error inesperado al iniciar sesión',
                }
            } finally {
                this.loading = false
            }
        },

        async register(userData: RegisterData) {
            this.loading = true
            try {
                const config = useRuntimeConfig()
                const url = `${config.public.apiBase}/api/auth/register`

                const { data, error } = await useFetch(url, {
                    method: 'POST',
                    body: userData,
                })

                if (error.value) {
                    const err: any = error.value
                    return {
                        success: false,
                        message:
                            err?.data?.message ||
                            err?.data?.error ||
                            err?.message ||
                            'No se pudo registrar',
                    }
                }

                const result: any = data.value
                const token = result?.data?.token
                const user = result?.data?.user

                if (!token || !user) {
                    return {
                        success: false,
                        message: 'Respuesta inválida del servidor',
                    }
                }

                this.token = token
                this.user = user

                const tokenCookie = useCookie('token')
                tokenCookie.value = token

                return { success: true }
            } catch (e: any) {
                return {
                    success: false,
                    message:
                        e?.data?.message ||
                        e?.message ||
                        'Error inesperado al registrar',
                }
            } finally {
                this.loading = false
            }
        },

        logout() {
            this.token = null
            this.user = null
            const tokenCookie = useCookie('token')
            tokenCookie.value = null
            navigateTo('/login')
        },

        async fetchUser() {
            const tokenCookie = useCookie('token')
            if (!tokenCookie.value) return

            this.token = tokenCookie.value

            try {
                const config = useRuntimeConfig()
                const url = `${config.public.apiBase}/api/auth/me`

                const { data, error } = await useFetch(url, {
                    headers: {
                        Authorization: `Bearer ${this.token}`,
                    },
                })

                if (error.value) {
                    this.logout()
                    return
                }

                const result: any = data.value
                if (result?.success && result?.data) {
                    this.user = result.data
                } else {
                    this.logout()
                }
            } catch {
                this.logout()
            }
        },
    },

    persist: true,
})
