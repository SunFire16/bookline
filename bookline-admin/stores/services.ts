import { defineStore } from 'pinia';
import { useAuthStore } from './auth';
import { useBusinessStore } from './business';

export const useServiceStore = defineStore('services', {
    state: () => ({
        services: [],
        loading: false,
    }),
    actions: {
        async fetchServices() {
            this.loading = true;
            const authStore = useAuthStore();
            const businessStore = useBusinessStore();

            if (!businessStore.currentBusiness) return;

            try {
                const config = useRuntimeConfig();
                const { data, error } = await useFetch(`${config.public.apiBase}/api/services`, {
                    headers: { Authorization: `Bearer ${authStore.token}` },
                    query: { business_id: businessStore.currentBusiness.id }
                });

                if (error.value) throw error.value;

                const result = data.value;
                if (result.success) {
                    this.services = result.data;
                }
            } catch (err) {
                console.error('Failed to fetch services', err);
            } finally {
                this.loading = false;
            }
        },

        async createService(serviceData) {
            this.loading = true;
            const authStore = useAuthStore();
            const businessStore = useBusinessStore();

            try {
                const config = useRuntimeConfig();
                const { data, error } = await useFetch(`${config.public.apiBase}/api/services`, {
                    method: 'POST',
                    headers: { Authorization: `Bearer ${authStore.token}` },
                    body: { ...serviceData, business_id: businessStore.currentBusiness.id }
                });

                if (error.value) throw error.value;

                const result = data.value;
                if (result.success) {
                    this.services.push(result.data);
                    return { success: true };
                }
            } catch (err) {
                return { success: false, message: err.data?.message || 'Failed to create service' };
            } finally {
                this.loading = false;
            }
        },

        async deleteService(id) {
            const authStore = useAuthStore();
            const businessStore = useBusinessStore();
            try {
                const config = useRuntimeConfig();
                await useFetch(`${config.public.apiBase}/api/services/${id}`, {
                    method: 'DELETE',
                    headers: { Authorization: `Bearer ${authStore.token}` },
                    query: { business_id: businessStore.currentBusiness.id }
                });
                this.services = this.services.filter(s => s.id !== id);
            } catch (err) {
                console.error(err);
            }
        }
    },
});
