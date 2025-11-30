<template>
  <NuxtLayout name="admin">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 flex justify-between items-center">
      <h1 class="text-2xl font-semibold text-gray-900 dark:text-white">Calendar</h1>
      <button @click="showModal = true" class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
        New Appointment
      </button>
    </div>
    <div class="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-6">
      
      <!-- Simple List View for now (Calendar Grid is complex to implement in one go) -->
      <div class="bg-white dark:bg-dark-800 shadow overflow-hidden sm:rounded-md">
        <ul role="list" class="divide-y divide-gray-200 dark:divide-dark-700">
          <li v-for="appointment in appointmentStore.appointments" :key="appointment.id">
            <div class="px-4 py-4 sm:px-6">
              <div class="flex items-center justify-between">
                <p class="text-sm font-medium text-primary-600 truncate">
                  {{ appointment.guest_name || 'Client' }}
                </p>
                <div class="ml-2 flex-shrink-0 flex">
                  <p class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full"
                    :class="{
                        'bg-green-100 text-green-800': appointment.status === 'confirmed',
                        'bg-yellow-100 text-yellow-800': appointment.status === 'pending',
                        'bg-red-100 text-red-800': appointment.status === 'cancelled'
                    }">
                    {{ appointment.status }}
                  </p>
                </div>
              </div>
              <div class="mt-2 sm:flex sm:justify-between">
                <div class="sm:flex">
                  <p class="flex items-center text-sm text-gray-500 dark:text-gray-400">
                    Service ID: {{ appointment.service_id }}
                  </p>
                  <p class="mt-2 flex items-center text-sm text-gray-500 dark:text-gray-400 sm:mt-0 sm:ml-6">
                    Employee ID: {{ appointment.employee_id }}
                  </p>
                </div>
                <div class="mt-2 flex items-center text-sm text-gray-500 dark:text-gray-400 sm:mt-0">
                  <p>
                    {{ new Date(appointment.starts_at).toLocaleString() }}
                  </p>
                </div>
              </div>
            </div>
          </li>
          <li v-if="appointmentStore.appointments.length === 0" class="px-4 py-4 sm:px-6 text-center text-gray-500">
              No appointments found.
          </li>
        </ul>
      </div>

      <!-- Simple Modal for New Appointment -->
      <div v-if="showModal" class="fixed z-10 inset-0 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
        <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
          <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" @click="showModal = false"></div>

          <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

          <div class="inline-block align-bottom bg-white dark:bg-dark-800 rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
            <div>
              <h3 class="text-lg leading-6 font-medium text-gray-900 dark:text-white" id="modal-title">
                New Appointment
              </h3>
              <div class="mt-2">
                <form @submit.prevent="createAppointment" class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Service</label>
                        <select v-model="form.service_id" required class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm dark:bg-dark-700 dark:border-dark-600 dark:text-white">
                            <option v-for="service in serviceStore.services" :key="service.id" :value="service.id">{{ service.name }}</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Employee</label>
                        <select v-model="form.employee_id" required class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm dark:bg-dark-700 dark:border-dark-600 dark:text-white">
                            <option v-for="employee in employeeStore.employees" :key="employee.id" :value="employee.id">{{ employee.name }}</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Guest Name</label>
                        <input type="text" v-model="form.guest_name" required class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm dark:bg-dark-700 dark:border-dark-600 dark:text-white">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Start Time</label>
                        <input type="datetime-local" v-model="form.starts_at" required class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm dark:bg-dark-700 dark:border-dark-600 dark:text-white">
                    </div>
                    
                    <div class="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
                        <button type="submit" class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary-600 text-base font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:col-start-2 sm:text-sm">
                            Create
                        </button>
                        <button type="button" @click="showModal = false" class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:mt-0 sm:col-start-1 sm:text-sm">
                            Cancel
                        </button>
                    </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  </NuxtLayout>
</template>

<script setup>
import { useAppointmentStore } from '~/stores/appointments';
import { useServiceStore } from '~/stores/services';
import { useEmployeeStore } from '~/stores/employees';
import { useBusinessStore } from '~/stores/business';

definePageMeta({
  middleware: 'auth'
});

const appointmentStore = useAppointmentStore();
const serviceStore = useServiceStore();
const employeeStore = useEmployeeStore();
const businessStore = useBusinessStore();

const showModal = ref(false);
const form = reactive({
    service_id: '',
    employee_id: '',
    guest_name: '',
    starts_at: ''
});

onMounted(async () => {
    if (!businessStore.currentBusiness) {
        await businessStore.fetchMyBusinesses();
    }
    appointmentStore.fetchAppointments();
    serviceStore.fetchServices();
    employeeStore.fetchEmployees();
});

const createAppointment = async () => {
    // Calculate ends_at based on service duration
    const service = serviceStore.services.find(s => s.id === form.service_id);
    const duration = service ? service.duration_min : 30;
    
    const startDate = new Date(form.starts_at);
    const endDate = new Date(startDate.getTime() + duration * 60000);
    
    const result = await appointmentStore.createAppointment({
        ...form,
        ends_at: endDate.toISOString(),
        starts_at: startDate.toISOString()
    });
    
    if (result.success) {
        showModal.value = false;
        // Reset form
        form.guest_name = '';
        form.starts_at = '';
    } else {
        alert(result.message);
    }
};
</script>
