<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'

definePageMeta({
  layouts: 'auth',
})

const auth = useAuthStore()
const email = ref('')
const password = ref('')
const loading = ref(false)
const errorMsg = ref('')

const submit = async () => {
  errorMsg.value = ''
  loading.value = true
  try {
    await auth.login(email.value, password.value)
    navigateTo('/')
  } catch (e:any) {
    errorMsg.value = e?.response?.data?.error || 'Error al iniciar sesión'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="grid place-items-center min-h-screen">
    <div class="w-full max-w-md bg-white rounded-2xl shadow p-6 space-y-4">
      <h1 class="text-2xl font-bold">Bookline Admin</h1>
      <p class="text-sm text-slate-500">Inicia sesión como dueño/administrador</p>

      <div class="space-y-3">
        <input v-model="email" type="email" placeholder="Correo" class="w-full border rounded-xl px-3 py-2" />
        <input v-model="password" type="password" placeholder="Contraseña" class="w-full border rounded-xl px-3 py-2" />
        <button :disabled="loading" @click="submit" class="w-full rounded-xl bg-blue-600 text-white py-2">
          {{ loading ? 'Entrando...' : 'Entrar' }}
        </button>

        <div class="text-center text-sm">
          <NuxtLink to="/register" class="text-blue-600 hover:underline">
            ¿No tienes cuenta? Regístrate
          </NuxtLink>
        </div>

        <p v-if="errorMsg" class="text-red-600 text-sm">{{ errorMsg }}</p>
      </div>
    </div>
  </div>
</template>
