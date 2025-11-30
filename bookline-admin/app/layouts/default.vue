<template>
  <div class="min-h-screen bg-slate-50">
    <header class="border-b border-slate-200 bg-white">
      <div class="max-w-6xl mx-auto flex items-center justify-between px-6 py-3">
<div class="flex items-center gap-2">
  <img
    src="/logo-bookline.png"
    alt="Bookline"
    class="h-8 w-8 rounded-lg object-cover"
  />

  <span class="text-xl font-semibold text-blue-700 tracking-tight">
    Bookline
  </span>
</div>

        <div class="flex items-center gap-4 text-sm">
          <div class="text-right">
            <p class="font-medium text-slate-900">Hola, {{ userName }}</p>
            <p class="text-xs text-slate-500">Dueño / Administrador</p>
          </div>
          <button class="px-3 py-1.5 rounded-xl border border-slate-200 text-sm text-slate-700 hover:bg-slate-50"
            @click="logout">
            Salir
          </button>
        </div>
      </div>
    </header>
    <main class="max-w-6xl mx-auto px-6 py-6">
      <NuxtPage />
    </main>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'

const auth = useAuthStore()
const userName = computed(() => auth.user?.name || 'Admin')

const logout = () => {
  auth.logout()
  navigateTo('/login')
}
</script>
