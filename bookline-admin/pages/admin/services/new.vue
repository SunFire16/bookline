<template>
  <NuxtLayout name="admin">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
      <h1 class="text-2xl font-semibold text-gray-900 dark:text-white">Add New Service</h1>
    </div>
    <div class="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-6">
      <div class="bg-white dark:bg-dark-800 shadow overflow-hidden sm:rounded-lg p-6">
        <form @submit.prevent="createService" class="space-y-6">
            <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Service Name</label>
                <input type="text" v-model="form.name" required class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm dark:bg-dark-700 dark:border-dark-600 dark:text-white">
            </div>
            
            <div class="grid grid-cols-2 gap-6">
                <div>
                    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Price ($)</label>
                    <input type="number" v-model.number="form.price" required min="0" step="0.01" class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm dark:bg-dark-700 dark:border-dark-600 dark:text-white">
                </div>
                <div>
                    <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Duration (min)</label>
                    <input type="number" v-model.number="form.duration_min" required min="5" step="5" class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm dark:bg-dark-700 dark:border-dark-600 dark:text-white">
                </div>
            </div>

            <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
                <textarea v-model="form.description" rows="3" class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm dark:bg-dark-700 dark:border-dark-600 dark:text-white"></textarea>
            </div>

            <div class="flex justify-end">
                <NuxtLink to="/admin/services" class="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 mr-3">
                    Cancel
                </NuxtLink>
                <button type="submit" :disabled="serviceStore.loading" class="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
                    Save Service
                </button>
            </div>
        </form>
      </div>
    </div>
  </NuxtLayout>
</template>

<script setup>
import { useServiceStore } from '~/stores/services';

definePageMeta({
  middleware: 'auth'
});

const serviceStore = useServiceStore();
const form = reactive({
    name: '',
    price: 0,
    duration_min: 30,
    description: '',
    category: 'General'
});

const createService = async () => {
    const result = await serviceStore.createService(form);
    if (result.success) {
        navigateTo('/admin/services');
    }
};
</script>
