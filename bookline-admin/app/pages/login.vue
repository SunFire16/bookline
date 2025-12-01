<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'

definePageMeta({
  // si tienes layout "auth", lo usamos; si no, puedes poner layout: false
  layout: 'auth',
})

const auth = useAuthStore()

const email = ref('')
const password = ref('')
const loading = ref(false)
const errorMsg = ref('')

const submit = async () => {
  errorMsg.value = ''
  loading.value = true

  const result = await auth.login({
    email: email.value,
    password: password.value,
  })

  loading.value = false

  if (result?.success) {
    // aquí decides a dónde mandas al usuario al loguearse
    await navigateTo('/admin/dashboard')
  } else {
    errorMsg.value =
      result?.message || 'Error al iniciar sesión. Revisa tus datos.'
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-slate-50">
    <div class="w-full max-w-md bg-white rounded-2xl shadow p-6 space-y-6">
      <!-- Logo + título -->
      <div class="text-center space-y-2">
        <img src="/logo-bookline.png" alt="Bookline" class="mx-auto h-12 w-auto" />
        <h1 class="text-2xl font-bold text-slate-900">Bookline Admin</h1>
        <p class="text-sm text-slate-500">
          Inicia sesión como dueño o administrador de negocio.
        </p>
      </div>

      <!-- Form -->
      <form class="space-y-4" @submit.prevent="submit">
        <div class="space-y-3">
          <div>
            <label class="text-xs font-medium text-slate-600">
              Correo electrónico
            </label>
            <input v-model="email" type="email" autocomplete="email" required placeholder="tucorreo@ejemplo.com"
              class="mt-1 w-full border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" />
          </div>

          <div>
            <label class="text-xs font-medium text-slate-600">
              Contraseña
            </label>
            <input v-model="password" type="password" autocomplete="current-password" required
              placeholder="Tu contraseña"
              class="mt-1 w-full border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500" />
          </div>

          <!-- futuro: recordar / olvidar contraseña -->
          <!--
          <div class="flex items-center justify-between text-xs text-slate-500">
            <label class="flex items-center gap-1">
              <input type="checkbox" class="rounded" />
              <span>Recordarme</span>
            </label>
            <button type="button" class="text-blue-600 hover:underline">
              ¿Olvidaste tu contraseña?
            </button>
          </div>
          -->
        </div>

        <button type="submit" :disabled="loading"
          class="w-full rounded-xl bg-blue-600 text-white py-2 text-sm font-medium hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition flex justify-center items-center gap-2">
          <span v-if="loading" class="i-mdi-loading animate-spin" />
          <span>{{ loading ? 'Entrando...' : 'Entrar' }}</span>
        </button>

        <p v-if="errorMsg" class="text-red-600 text-sm text-center">
          {{ errorMsg }}
        </p>

        <div class="text-center text-xs text-slate-500">
          ¿No tienes cuenta?
          <NuxtLink to="/register" class="text-blue-600 hover:underline">
            Regístrate
          </NuxtLink>
        </div>
      </form>
    </div>
  </div>
</template>
