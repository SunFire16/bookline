<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'

definePageMeta({
  layouts: 'auth',
})

const auth = useAuthStore()
const form = reactive({
  name: '',
  email: '',
  password: '',
  role: 'owner'
})
const loading = ref(false)
const errorMsg = ref('')

const submit = async () => {
  errorMsg.value = ''
  loading.value = true
  try {
    await auth.register(form)
    navigateTo('/')
  } catch (e:any) {
    errorMsg.value = e?.response?.data?.error || e.message || 'Error al registrarse'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="grid place-items-center min-h-screen">
    <div class="w-full max-w-md bg-white rounded-2xl shadow p-6 space-y-4">
      <h1 class="text-2xl font-bold">Crear Cuenta</h1>
      <p class="text-sm text-slate-500">Regístrate para gestionar tu negocio</p>

      <div class="space-y-3">
        <input v-model="form.name" type="text" placeholder="Nombre Completo" class="w-full border rounded-xl px-3 py-2" />
        <input v-model="form.email" type="email" placeholder="Correo" class="w-full border rounded-xl px-3 py-2" />
        <input v-model="form.password" type="password" placeholder="Contraseña" class="w-full border rounded-xl px-3 py-2" />
        
        <select v-model="form.role" class="w-full border rounded-xl px-3 py-2 bg-white">
          <option value="owner">Dueño de Negocio</option>
          <option value="client">Cliente</option>
        </select>

        <button :disabled="loading" @click="submit" class="w-full rounded-xl bg-blue-600 text-white py-2">
          {{ loading ? 'Creando cuenta...' : 'Registrarse' }}
        </button>
        
        <div class="text-center text-sm">
          <NuxtLink to="/login" class="text-blue-600 hover:underline">
            ¿Ya tienes cuenta? Inicia sesión
          </NuxtLink>
        </div>

        <p v-if="errorMsg" class="text-red-600 text-sm">{{ errorMsg }}</p>
      </div>
    </div>
  </div>
</template>
