<template>
  <NuxtLayout name="auth">
    <div>
      <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900 dark:text-white">
        Setup your Business
      </h2>
      <p class="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">
        Tell us about your business to get started.
      </p>
    </div>
    <form class="mt-8 space-y-6" @submit.prevent="handleCreate">
      <div class="rounded-md shadow-sm -space-y-px">
        <div>
          <label for="business-name" class="sr-only">Business Name</label>
          <input id="business-name" name="name" type="text" required v-model="form.name"
            class="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm dark:bg-dark-800 dark:border-dark-700 dark:text-white"
            placeholder="Business Name (e.g. Maria's Salon)" />
        </div>
        <div>
          <label for="business-slug" class="sr-only">Business URL (Slug)</label>
          <input id="business-slug" name="slug" type="text" required v-model="form.slug"
            class="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm dark:bg-dark-800 dark:border-dark-700 dark:text-white"
            placeholder="URL Slug (e.g. marias-salon)" />
        </div>
        <div>
          <label for="business-type" class="sr-only">Business Type</label>
          <select id="business-type" v-model="form.type" class="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm dark:bg-dark-800 dark:border-dark-700 dark:text-white">
              <option value="" disabled>Select Type</option>
              <option value="salon">Beauty Salon</option>
              <option value="barbershop">Barbershop</option>
              <option value="spa">Spa</option>
              <option value="clinic">Clinic</option>
              <option value="other">Other</option>
          </select>
        </div>
      </div>

      <div>
        <button type="submit" :disabled="businessStore.loading"
          class="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50">
          {{ businessStore.loading ? 'Creating...' : 'Create Business' }}
        </button>
      </div>
      
      <div v-if="errorMsg" class="text-red-500 text-sm text-center mt-2">
        {{ errorMsg }}
      </div>
    </form>
  </NuxtLayout>
</template>

<script setup>
import { useBusinessStore } from '~/stores/business';

definePageMeta({
  layout: false,
  middleware: 'auth'
});

const businessStore = useBusinessStore();
const form = reactive({
  name: '',
  slug: '',
  type: ''
});
const errorMsg = ref('');

const handleCreate = async () => {
  errorMsg.value = '';
  const result = await businessStore.createBusiness(form);
  if (result.success) {
    navigateTo('/admin/dashboard');
  } else {
    errorMsg.value = result.message;
  }
};
</script>
