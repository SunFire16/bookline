import { defineStore } from 'pinia';
import { useAuthStore } from './auth';
import { useBusinessStore } from './business';

export const useEmployeeStore = defineStore('employees', {
    state: () => ({
        employees: [],
        loading: false,
    }),
    actions: {
        async fetchEmployees() {
            this.loading = true;
            const authStore = useAuthStore();
            const businessStore = useBusinessStore();

            if (!businessStore.currentBusiness) return;

            try {
                const config = useRuntimeConfig();
                const { data, error } = await useFetch(`${config.public.apiBase}/api/employees`, {
                    headers: { Authorization: `Bearer ${authStore.token}` },
                    query: { business_id: businessStore.currentBusiness.id }
                });

                if (error.value) throw error.value;

                const result = data.value;
                if (result.success) {
                    this.employees = result.data;
                }
            } catch (err) {
                console.error('Failed to fetch employees', err);
            } finally {
                this.loading = false;
            }
        },

        async createEmployee(employeeData) {
            this.loading = true;
            const authStore = useAuthStore();
            const businessStore = useBusinessStore();

            try {
                const config = useRuntimeConfig();
                const { data, error } = await useFetch(`${config.public.apiBase}/api/employees`, {
                    method: 'POST',
                    headers: { Authorization: `Bearer ${authStore.token}` },
                    body: { ...employeeData, business_id: businessStore.currentBusiness.id }
                });

                if (error.value) throw error.value;

                const result = data.value;
                if (result.success) {
                    this.employees.push(result.data);
                    return { success: true };
                }
            } catch (err) {
                return { success: false, message: err.data?.message || 'Failed to create employee' };
            } finally {
                this.loading = false;
            }
        },

        async deleteEmployee(id) {
            const authStore = useAuthStore();
            const businessStore = useBusinessStore();
            try {
                const config = useRuntimeConfig();
                await useFetch(`${config.public.apiBase}/api/employees/${id}`, {
                    method: 'DELETE',
                    headers: { Authorization: `Bearer ${authStore.token}` },
                    query: { business_id: businessStore.currentBusiness.id }
                });
                this.employees = this.employees.filter(e => e.id !== id);
            } catch (err) {
                console.error(err);
            }
        }
    },
});
