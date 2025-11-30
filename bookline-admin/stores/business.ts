import { defineStore } from 'pinia';
import { useAuthStore } from './auth';

export const useBusinessStore = defineStore('business', {
    state: () => ({
        businesses: [],
        currentBusiness: null,
        loading: false,
    }),
    actions: {
        async fetchMyBusinesses() {
            this.loading = true;
            const authStore = useAuthStore();
            try {
                const config = useRuntimeConfig();
                const { data, error } = await useFetch(`${config.public.apiBase}/api/business/me`, {
                    headers: {
                        Authorization: `Bearer ${authStore.token}`
                    }
                });

                if (error.value) throw error.value;

                const result = data.value;
                if (result.success) {
                    this.businesses = result.data;
                    if (this.businesses.length > 0 && !this.currentBusiness) {
                        this.currentBusiness = this.businesses[0];
                    }
                }
            } catch (err) {
                console.error('Failed to fetch businesses', err);
            } finally {
                this.loading = false;
            }
        },

        async createBusiness(businessData) {
            this.loading = true;
            const authStore = useAuthStore();
            try {
                const config = useRuntimeConfig();
                const { data, error } = await useFetch(`${config.public.apiBase}/api/business`, {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${authStore.token}`
                    },
                    body: businessData,
                });

                if (error.value) throw error.value;

                const result = data.value;
                if (result.success) {
                    this.businesses.push(result.data);
                    this.currentBusiness = result.data;
                    return { success: true, data: result.data };
                }
            } catch (err) {
                return { success: false, message: err.data?.message || 'Failed to create business' };
            } finally {
                this.loading = false;
            }
        },

        async updateBusiness(id, businessData) {
            this.loading = true;
            const authStore = useAuthStore();
            try {
                const config = useRuntimeConfig();
                const { data, error } = await useFetch(`${config.public.apiBase}/api/business/${id}`, {
                    method: 'PUT',
                    headers: {
                        Authorization: `Bearer ${authStore.token}`
                    },
                    body: businessData,
                });

                if (error.value) throw error.value;

                const result = data.value;
                if (result.success) {
                    // Update local state
                    const index = this.businesses.findIndex(b => b.id === id);
                    if (index !== -1) {
                        this.businesses[index] = result.data;
                    }
                    if (this.currentBusiness && this.currentBusiness.id === id) {
                        this.currentBusiness = result.data;
                    }
                    return { success: true };
                }
            } catch (err) {
                return { success: false, message: err.data?.message || 'Update failed' };
            } finally {
                this.loading = false;
            }
        }
    },
    persist: true,
});
