import { defineStore } from 'pinia';

export const useAuthStore = defineStore('auth', {
    state: () => ({
        user: null,
        token: null,
        loading: false,
    }),
    actions: {
        async login(credentials) {
            this.loading = true;
            try {
                const config = useRuntimeConfig();
                console.log('🔐 Attempting login with:', credentials.email);
                console.log('📡 API URL:', `${config.public.apiBase}/api/auth/login`);

                const { data, error } = await useFetch(`${config.public.apiBase}/api/auth/login`, {
                    method: 'POST',
                    body: credentials,
                });

                console.log('📥 Response data:', data.value);
                console.log('❌ Response error:', error.value);

                if (error.value) throw error.value;

                const result = data.value;
                console.log('✅ Result:', result);

                if (result.success) {
                    this.token = result.data.token;
                    this.user = result.data.user;

                    // Save token to cookie
                    const tokenCookie = useCookie('token');
                    tokenCookie.value = result.data.token;

                    console.log('🎉 Login successful! Token:', this.token);
                    return { success: true };
                }
            } catch (err) {
                console.error('💥 Login error:', err);
                return { success: false, message: err.data?.error || err.data?.message || 'Login failed' };
            } finally {
                this.loading = false;
            }
        },

        async register(userData) {
            this.loading = true;
            try {
                const config = useRuntimeConfig();
                const { data, error } = await useFetch(`${config.public.apiBase}/api/auth/register`, {
                    method: 'POST',
                    body: userData,
                });

                if (error.value) throw error.value;

                const result = data.value;
                if (result.success) {
                    this.token = result.data.token;
                    this.user = result.data.user;

                    // Save token to cookie
                    const tokenCookie = useCookie('token');
                    tokenCookie.value = result.data.token;

                    return { success: true };
                }
            } catch (err) {
                return { success: false, message: err.data?.error || err.data?.message || 'Registration failed' };
            } finally {
                this.loading = false;
            }
        },

        logout() {
            this.token = null;
            this.user = null;
            const tokenCookie = useCookie('token');
            tokenCookie.value = null;
            navigateTo('/auth/login');
        },

        async fetchUser() {
            const tokenCookie = useCookie('token');
            if (!tokenCookie.value) return;

            this.token = tokenCookie.value;

            try {
                const config = useRuntimeConfig();
                const { data, error } = await useFetch(`${config.public.apiBase}/api/auth/me`, {
                    headers: {
                        Authorization: `Bearer ${this.token}`
                    }
                });

                if (data.value && data.value.success) {
                    this.user = data.value.data;
                } else {
                    this.logout();
                }
            } catch (e) {
                this.logout();
            }
        }
    },
    persist: true, // Optional if using persistedstate plugin
});
