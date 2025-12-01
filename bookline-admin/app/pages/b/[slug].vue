<template>
  <NuxtLayout name="public">
    <div v-if="loading" class="flex justify-center items-center min-h-screen">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
    </div>
    
    <div v-else-if="error" class="flex justify-center items-center min-h-screen text-red-500">
      {{ error }}
    </div>

    <div v-else class="max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <!-- Business Header -->
      <div class="text-center mb-12">
        <h1 class="text-4xl font-extrabold text-gray-900 dark:text-white sm:text-5xl sm:tracking-tight lg:text-6xl">
          {{ business.name }}
        </h1>
        <p class="mt-5 max-w-xl mx-auto text-xl text-gray-500 dark:text-gray-400">
          {{ business.address }} • {{ business.phone }}
        </p>
      </div>

      <!-- Booking Flow -->
      <div class="bg-white dark:bg-dark-800 shadow overflow-hidden sm:rounded-lg">
        <div class="px-4 py-5 sm:p-6">
          
          <!-- Step 1: Select Service -->
          <div v-if="step === 1">
            <h3 class="text-lg leading-6 font-medium text-gray-900 dark:text-white mb-4">Select a Service</h3>
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div v-for="service in services" :key="service.id" 
                @click="selectService(service)"
                class="relative rounded-lg border border-gray-300 dark:border-dark-600 bg-white dark:bg-dark-700 px-6 py-5 shadow-sm flex items-center space-x-3 hover:border-primary-500 focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary-500 cursor-pointer transition-colors">
                <div class="flex-1 min-w-0">
                  <a href="#" class="focus:outline-none">
                    <span class="absolute inset-0" aria-hidden="true"></span>
                    <p class="text-sm font-medium text-gray-900 dark:text-white">
                      {{ service.name }}
                    </p>
                    <p class="text-sm text-gray-500 dark:text-gray-400 truncate">
                      {{ service.duration_min }} min • ${{ service.price }}
                    </p>
                  </a>
                </div>
              </div>
            </div>
          </div>

          <!-- Step 2: Select Employee -->
          <div v-else-if="step === 2">
            <div class="mb-4 flex items-center justify-between">
                <h3 class="text-lg leading-6 font-medium text-gray-900 dark:text-white">Select Professional</h3>
                <button @click="step = 1" class="text-sm text-primary-600 hover:text-primary-500">Change Service</button>
            </div>
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div v-for="employee in employees" :key="employee.id" 
                @click="selectEmployee(employee)"
                class="relative rounded-lg border border-gray-300 dark:border-dark-600 bg-white dark:bg-dark-700 px-6 py-5 shadow-sm flex flex-col items-center space-y-3 hover:border-primary-500 focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary-500 cursor-pointer transition-colors">
                <img class="h-16 w-16 rounded-full" :src="employee.avatar_url || 'https://via.placeholder.com/64'" alt="" />
                <div class="text-center">
                    <p class="text-sm font-medium text-gray-900 dark:text-white">
                      {{ employee.name }}
                    </p>
                    <p class="text-xs text-gray-500 dark:text-gray-400">
                      {{ employee.specialty }}
                    </p>
                </div>
              </div>
            </div>
          </div>

          <!-- Step 3: Select Time -->
          <div v-else-if="step === 3">
            <div class="mb-4 flex items-center justify-between">
                <h3 class="text-lg leading-6 font-medium text-gray-900 dark:text-white">Select Time</h3>
                <button @click="step = 2" class="text-sm text-primary-600 hover:text-primary-500">Change Professional</button>
            </div>
            
            <div class="space-y-4">
                <div>
                    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Date</label>
                    <input type="date" v-model="selectedDate" :min="minDate" class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm dark:bg-dark-700 dark:border-dark-600 dark:text-white">
                </div>
                
                <div v-if="selectedDate" class="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    <!-- Mock slots for now -->
                    <button v-for="time in availableSlots" :key="time" @click="selectTime(time)"
                        class="px-4 py-2 border border-gray-300 dark:border-dark-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-primary-50 hover:text-primary-700 dark:hover:bg-dark-600 dark:hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
                        {{ time }}
                    </button>
                </div>
            </div>
          </div>

          <!-- Step 4: Confirm Details -->
          <div v-else-if="step === 4">
             <div class="mb-4 flex items-center justify-between">
                <h3 class="text-lg leading-6 font-medium text-gray-900 dark:text-white">Your Details</h3>
                <button @click="step = 3" class="text-sm text-primary-600 hover:text-primary-500">Change Time</button>
            </div>
            
            <form @submit.prevent="confirmBooking" class="space-y-4">
                <div>
                    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Full Name</label>
                    <input type="text" v-model="form.guest_name" required class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm dark:bg-dark-700 dark:border-dark-600 dark:text-white">
                </div>
                <div>
                    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                    <input type="email" v-model="form.guest_email" required class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm dark:bg-dark-700 dark:border-dark-600 dark:text-white">
                </div>
                <div>
                    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Phone</label>
                    <input type="tel" v-model="form.guest_phone" required class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm dark:bg-dark-700 dark:border-dark-600 dark:text-white">
                </div>

                <div class="bg-gray-50 dark:bg-dark-700 p-4 rounded-md mt-6">
                    <h4 class="text-sm font-medium text-gray-900 dark:text-white">Booking Summary</h4>
                    <dl class="mt-2 text-sm text-gray-500 dark:text-gray-400">
                        <div class="flex justify-between">
                            <dt>Service:</dt>
                            <dd class="font-medium text-gray-900 dark:text-white">{{ selectedService.name }}</dd>
                        </div>
                        <div class="flex justify-between mt-1">
                            <dt>Professional:</dt>
                            <dd class="font-medium text-gray-900 dark:text-white">{{ selectedEmployee.name }}</dd>
                        </div>
                        <div class="flex justify-between mt-1">
                            <dt>Date & Time:</dt>
                            <dd class="font-medium text-gray-900 dark:text-white">{{ selectedDate }} at {{ selectedTime }}</dd>
                        </div>
                         <div class="flex justify-between mt-1 pt-2 border-t border-gray-200 dark:border-dark-600">
                            <dt>Total:</dt>
                            <dd class="font-bold text-gray-900 dark:text-white">${{ selectedService.price }}</dd>
                        </div>
                    </dl>
                </div>

                <button type="submit" :disabled="submitting" class="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50">
                    {{ submitting ? 'Booking...' : 'Confirm Booking' }}
                </button>
            </form>
          </div>

          <!-- Success Step -->
          <div v-else-if="step === 5" class="text-center py-10">
              <svg class="mx-auto h-12 w-12 text-green-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
              <h3 class="mt-2 text-lg font-medium text-gray-900 dark:text-white">Booking Confirmed!</h3>
              <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  We have sent a confirmation to {{ form.guest_email }}.
              </p>
              <div class="mt-6">
                  <button @click="reset" class="text-primary-600 hover:text-primary-500 font-medium">Book another appointment</button>
              </div>
          </div>

        </div>
      </div>
    </div>
  </NuxtLayout>
</template>

<script setup>
import { watch, ref } from 'vue';
import dayjs from 'dayjs';
definePageMeta({
  layout: false
});

const route = useRoute();
const config = useRuntimeConfig();
const slug = route.params.slug;

const loading = ref(true);
const error = ref(null);
const business = ref(null);
const services = ref([]);
const employees = ref([]);

const step = ref(1);
const selectedService = ref(null);
const selectedEmployee = ref(null);
const selectedDate = ref(new Date().toISOString().split('T')[0]);
const selectedTime = ref(null);
const submitting = ref(false);

const form = reactive({
    guest_name: '',
    guest_email: '',
    guest_phone: ''
});

const minDate = computed(() => new Date().toISOString().split('T')[0]);

// Reactive availability slots fetched from backend
const availableSlots = ref([]);

// Function to load slots
const loadAvailableSlots = async () => {
  // Ensure business data is loaded
  if (!business.value?.id) return;
  if (!selectedDate.value || !selectedService.value) return;
  const params = new URLSearchParams({
    business_id: business.value.id,
    service_id: selectedService.value.id,
    date: selectedDate.value,
  });
  if (selectedEmployee.value) {
    params.append('employee_id', selectedEmployee.value.id);
  }
  const { data, error } = await useFetch(`${config.public.apiBase}/availability?${params.toString()}`);
  if (error.value) {
    console.error('Failed to load availability', error.value);
    availableSlots.value = [];
  } else {
    // Map slots to time strings (HH:mm)
    availableSlots.value = (data.value?.slots ?? []).map(s => dayjs(s.starts_at).format('HH:mm'));
  }
};

// Watchers to refetch when dependencies change
watch([selectedDate, selectedService, selectedEmployee], loadAvailableSlots);

// Initial load (in case defaults are set)
loadAvailableSlots();

onMounted(async () => {
    try {
        // Fetch Business by Slug
        const { data: busData } = await useFetch(`${config.public.apiBase}/api/business/slug/${slug}`);
        if (!busData.value || !busData.value.success) throw new Error('Business not found');
        business.value = busData.value.data;

        // Fetch Services
        const { data: servData } = await useFetch(`${config.public.apiBase}/api/services?business_id=${business.value.id}`);
        services.value = servData.value.success ? servData.value.data : [];
        
        // Fetch Employees
        const { data: empData } = await useFetch(`${config.public.apiBase}/api/employees?business_id=${business.value.id}`);
        employees.value = empData.value.success ? empData.value.data : [];

    } catch (err) {
        error.value = err.message || 'Failed to load business';
    } finally {
        loading.value = false;
    }
});

const selectService = (service) => {
    selectedService.value = service;
    step.value = 2;
};

const selectEmployee = (employee) => {
    selectedEmployee.value = employee;
    step.value = 3;
};

const selectTime = (time) => {
    selectedTime.value = time;
    step.value = 4;
};

const confirmBooking = async () => {
    submitting.value = true;
    try {
        // Construct start/end time
        const startDateTime = new Date(`${selectedDate.value}T${selectedTime.value}:00`);
        const endDateTime = new Date(startDateTime.getTime() + selectedService.value.duration_min * 60000);

        const { data, error } = await useFetch(`${config.public.apiBase}/api/appointments`, {
            method: 'POST',
            body: {
                business_id: business.value.id,
                service_id: selectedService.value.id,
                employee_id: selectedEmployee.value.id,
                starts_at: startDateTime.toISOString(),
                ends_at: endDateTime.toISOString(),
                guest_name: form.guest_name,
                guest_email: form.guest_email,
                guest_phone: form.guest_phone
            }
        });

        if (error.value) throw error.value;
        
        step.value = 5;
    } catch (err) {
        alert(err.data?.message || 'Booking failed');
    } finally {
        submitting.value = false;
    }
};

const reset = () => {
    step.value = 1;
    selectedService.value = null;
    selectedEmployee.value = null;
    selectedTime.value = null;
    form.guest_name = '';
    form.guest_email = '';
    form.guest_phone = '';
};
</script>
