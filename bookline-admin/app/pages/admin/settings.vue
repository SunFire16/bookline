<template>
  <NuxtLayout name="admin">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
      <h1 class="text-2xl font-semibold text-gray-900 dark:text-white">Business Settings</h1>
    </div>
    <div class="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-6">
      
      <div v-if="businessStore.currentBusiness" class="bg-white dark:bg-dark-800 shadow overflow-hidden sm:rounded-lg">
        <div class="px-4 py-5 sm:px-6">
          <h3 class="text-lg leading-6 font-medium text-gray-900 dark:text-white">
            General Information
          </h3>
          <p class="mt-1 max-w-2xl text-sm text-gray-500 dark:text-gray-400">
            Business details and configuration.
          </p>
        </div>
        <div class="border-t border-gray-200 dark:border-dark-700 px-4 py-5 sm:p-0">
          <dl class="sm:divide-y sm:divide-gray-200 dark:sm:divide-dark-700">
            
            <div class="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">
                Business Name
              </dt>
              <dd class="mt-1 text-sm text-gray-900 dark:text-white sm:mt-0 sm:col-span-2">
                 <input type="text" v-model="form.name" class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm dark:bg-dark-700 dark:border-dark-600 dark:text-white">
              </dd>
            </div>

            <div class="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">
                Phone
              </dt>
              <dd class="mt-1 text-sm text-gray-900 dark:text-white sm:mt-0 sm:col-span-2">
                 <input type="text" v-model="form.phone" class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm dark:bg-dark-700 dark:border-dark-600 dark:text-white">
              </dd>
            </div>

            <div class="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">
                Address
              </dt>
              <dd class="mt-1 text-sm text-gray-900 dark:text-white sm:mt-0 sm:col-span-2">
                 <input type="text" v-model="form.address" class="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm dark:bg-dark-700 dark:border-dark-600 dark:text-white">
              </dd>
            </div>
            
          </dl>
        </div>
        <div class="px-4 py-3 bg-gray-50 dark:bg-dark-700 text-right sm:px-6">
          <button @click="saveSettings" :disabled="businessStore.loading"
            class="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
            Save
          </button>
        </div>
      </div>
      
      <div v-else class="text-center py-10">
          <p class="text-gray-500">Loading business information...</p>
      </div>

    </div>
  </NuxtLayout>
</template>

<script setup>
import { useBusinessStore } from '~/stores/business';

definePageMeta({
  middleware: 'auth'
});

const businessStore = useBusinessStore();
const form = reactive({
    name: '',
    phone: '',
    address: ''
});

onMounted(async () => {
    if (!businessStore.currentBusiness) {
        await businessStore.fetchMyBusinesses();
    }
    if (businessStore.currentBusiness) {
        form.name = businessStore.currentBusiness.name;
        form.phone = businessStore.currentBusiness.phone || '';
        form.address = businessStore.currentBusiness.address || '';
    }
});

const saveSettings = async () => {
    if (businessStore.currentBusiness) {
        await businessStore.updateBusiness(businessStore.currentBusiness.id, form);
        // Show success notification (TODO)
    }
};
</script>
