import { defineStore } from 'pinia';
import { useAuthStore } from './auth';
import { useBusinessStore } from './business';

export const useAppointmentStore = defineStore('appointments', {
    state: () => ({
        appointments: [],
        loading: false,
    }),
    actions: {
        async fetchAppointments(filters = {}) {
            this.loading = true;
            const authStore = useAuthStore();
            const businessStore = useBusinessStore();

            if (!businessStore.currentBusiness) return;

            try {
                const config = useRuntimeConfig();
                const { data, error } = await useFetch(`${config.public.apiBase}/api/appointments`, {
                    headers: { Authorization: `Bearer ${authStore.token}` },
                    query: { business_id: businessStore.currentBusiness.id, ...filters }
                });

                if (error.value) throw error.value;

                const result = data.value;
                if (result.success) {
                    this.appointments = result.data;
                }
            } catch (err) {
                console.error('Failed to fetch appointments', err);
            } finally {
                this.loading = false;
            }
        },

        async createAppointment(appointmentData) {
            this.loading = true;
            const authStore = useAuthStore();
            const businessStore = useBusinessStore();

            try {
                const config = useRuntimeConfig();
                const { data, error } = await useFetch(`${config.public.apiBase}/api/appointments`, {
                    method: 'POST',
                    headers: { Authorization: `Bearer ${authStore.token}` },
                    body: { ...appointmentData, business_id: businessStore.currentBusiness.id }
                });

                if (error.value) throw error.value;

                const result = data.value;
                if (result.success) {
                    this.appointments.push(result.data);
                    return { success: true };
                }
            } catch (err) {
                return { success: false, message: err.data?.message || 'Failed to create appointment' };
            } finally {
                this.loading = false;
            }
        },

        async updateStatus(id, status) {
            const authStore = useAuthStore();
            const businessStore = useBusinessStore();
            try {
                const config = useRuntimeConfig();
                await useFetch(`${config.public.apiBase}/api/appointments/${id}/status`, {
                    method: 'PATCH',
                    headers: { Authorization: `Bearer ${authStore.token}` },
                    body: { status, business_id: businessStore.currentBusiness.id }
                });

                const index = this.appointments.findIndex(a => a.id === id);
                if (index !== -1) {
                    this.appointments[index].status = status;
                }
            } catch (err) {
                console.error(err);
            }
        }
    },
});
