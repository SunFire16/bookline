<template>
  <NuxtLayout name="admin">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
      <h1 class="text-2xl font-semibold text-gray-900 dark:text-white">Add New Employee</h1>
    </div>
    <div class="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-6">
      <div class="bg-white dark:bg-dark-800 shadow overflow-hidden sm:rounded-lg p-6">
        <form @submit.prevent="createEmployee" class="space-y-6">
            <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Full Name</label>
                <input type="text" v-model="form.name" required class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm dark:bg-dark-700 dark:border-dark-600 dark:text-white">
            </div>
            
            <div class="grid grid-cols-2 gap-6">
                <div>
                    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                    <input type="email" v-model="form.email" class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm dark:bg-dark-700 dark:border-dark-600 dark:text-white">
                </div>
                <div>
                    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Phone</label>
                    <input type="text" v-model="form.phone" class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm dark:bg-dark-700 dark:border-dark-600 dark:text-white">
                </div>
            </div>

            <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Specialty</label>
                <input type="text" v-model="form.specialty" class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm dark:bg-dark-700 dark:border-dark-600 dark:text-white" placeholder="e.g. Senior Stylist">
            </div>

            <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Bio</label>
                <textarea v-model="form.bio" rows="3" class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm dark:bg-dark-700 dark:border-dark-600 dark:text-white"></textarea>
            </div>

            <div class="flex justify-end">
                <NuxtLink to="/admin/employees" class="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 mr-3">
                    Cancel
                </NuxtLink>
                <button type="submit" :disabled="employeeStore.loading" class="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
                    Save Employee
                </button>
            </div>
        </form>
      </div>
    </div>
  </NuxtLayout>
</template>

<script setup>
import { useEmployeeStore } from '~/stores/employees';

definePageMeta({
  middleware: 'auth'
});

const employeeStore = useEmployeeStore();
const form = reactive({
    name: '',
    email: '',
    phone: '',
    specialty: '',
    bio: ''
});

const createEmployee = async () => {
    const result = await employeeStore.createEmployee(form);
    if (result.success) {
        navigateTo('/admin/employees');
    }
};
</script>
