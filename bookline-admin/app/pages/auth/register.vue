<template>
  <NuxtLayout name="auth">
    <div>
      <img class="mx-auto h-12 w-auto" src="/logo-bookline.png" alt="Bookline" />
      <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900 dark:text-white">
        Create your account
      </h2>
      <p class="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">
        Or
        <NuxtLink to="/auth/login" class="font-medium text-primary-600 hover:text-primary-500">
          sign in to existing account
        </NuxtLink>
      </p>
    </div>
    <form class="mt-8 space-y-6" @submit.prevent="handleRegister">
      <div class="rounded-md shadow-sm -space-y-px">
        <div>
          <label for="full-name" class="sr-only">Full Name</label>
          <input id="full-name" name="name" type="text" required v-model="form.full_name"
            class="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm dark:bg-dark-800 dark:border-dark-700 dark:text-white"
            placeholder="Full Name" />
        </div>
        <div>
          <label for="email-address" class="sr-only">Email address</label>
          <input id="email-address" name="email" type="email" autocomplete="email" required v-model="form.email"
            class="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm dark:bg-dark-800 dark:border-dark-700 dark:text-white"
            placeholder="Email address" />
        </div>
        <div>
          <label for="password" class="sr-only">Password</label>
          <input id="password" name="password" type="password" autocomplete="new-password" required
            v-model="form.password"
            class="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-primary-500 focus:border-primary-500 focus:z-10 sm:text-sm dark:bg-dark-800 dark:border-dark-700 dark:text-white"
            placeholder="Password" />
        </div>
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
          I am a...
        </label>
        <select v-model="form.role"
          class="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md dark:bg-dark-800 dark:border-dark-700 dark:text-white">
          <option value="owner">Business Owner</option>
          <option value="client">Client</option>
        </select>
      </div>

      <div>
        <button type="submit" :disabled="authStore.loading"
          class="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50">
          {{ authStore.loading ? 'Creating account...' : 'Sign up' }}
        </button>
      </div>

      <div v-if="errorMsg" class="text-red-500 text-sm text-center mt-2">
        {{ errorMsg }}
      </div>
    </form>
  </NuxtLayout>
</template>

<script setup>
import { useAuthStore } from '~/stores/auth';

definePageMeta({
  layout: false
});

const authStore = useAuthStore();
const form = reactive({
  full_name: '',
  email: '',
  password: '',
  role: 'owner'
});
const errorMsg = ref('');

const handleRegister = async () => {
  errorMsg.value = '';
  const result = await authStore.register(form);
  if (result.success) {
    // Auto login or redirect to login
    navigateTo('/auth/login');
  } else {
    errorMsg.value = result.message;
  }
};
</script>
