<script setup lang="ts">
import { useBusinessStore } from '~/stores/business'

const { $api } = useNuxtApp() as any
const businessStore = useBusinessStore()

const stats = reactive({
  today: 0,
  last7days: 0,
  employeesActive: 0,
})

const upcoming = ref<any[]>([])
const loading = ref(false)
const errorMsg = ref('')

const loadStats = async () => {
  if (!businessStore.currentId) return

  loading.value = true
  errorMsg.value = ''

  try {
    const { data } = await $api.get('/api/stats', {
      params: { business_id: businessStore.currentId },
    })

    stats.today = data.today || 0
    stats.last7days = data.last7days || 0
    stats.employeesActive = data.employeesActive || 0
    upcoming.value = data.upcoming || []
  } catch (e: any) {
    console.error('Error cargando stats', e?.response || e)
    errorMsg.value =
      e?.response?.data?.error ||
      e?.response?.data?.message ||
      'No se pudieron cargar las estadísticas'
  } finally {
    loading.value = false
  }
}

onMounted(loadStats)
</script>

<template>
  <div class="p-6 space-y-6">
    <header class="space-y-1">
      <h1 class="text-3xl font-bold">Dashboard</h1>
      <p class="text-slate-500">
        Vista general de tu negocio y tus citas.
      </p>
    </header>

    <div class="grid md:grid-cols-3 gap-4">
      <div class="bg-white rounded-2xl p-4 shadow">
        <p class="text-sm text-slate-500">Citas hoy</p>
        <p class="text-3xl font-semibold">{{ stats.today }}</p>
        <p class="text-xs text-slate-400">Clientes agendados para hoy</p>
      </div>

      <div class="bg-white rounded-2xl p-4 shadow">
        <p class="text-sm text-slate-500">Semana</p>
        <p class="text-3xl font-semibold">{{ stats.last7days }}</p>
        <p class="text-xs text-slate-400">Citas en los últimos 7 días</p>
      </div>

      <div class="bg-white rounded-2xl p-4 shadow">
        <p class="text-sm text-slate-500">Empleados activos</p>
        <p class="text-3xl font-semibold">{{ stats.employeesActive }}</p>
        <p class="text-xs text-slate-400">Con agenda disponible</p>
      </div>
    </div>

    <section class="grid md:grid-cols-3 gap-4">
      <NuxtLink
        to="/business"
        class="bg-white rounded-2xl p-4 shadow hover:shadow-md transition"
      >
        <h2 class="font-semibold mb-1">Mi Negocio</h2>
        <p class="text-sm text-slate-500">
          Nombre, ubicación, redes sociales, políticas y más.
        </p>
      </NuxtLink>

      <NuxtLink
        to="/services"
        class="bg-white rounded-2xl p-4 shadow hover:shadow-md transition"
      >
        <h2 class="font-semibold mb-1">Servicios</h2>
        <p class="text-sm text-slate-500">
          Crea, edita y organiza los servicios que ofreces.
        </p>
      </NuxtLink>

      <NuxtLink
        to="/employees"
        class="bg-white rounded-2xl p-4 shadow hover:shadow-md transition"
      >
        <h2 class="font-semibold mb-1">Empleados</h2>
        <p class="text-sm text-slate-500">
          Administra a tu equipo, roles y permisos.
        </p>
      </NuxtLink>

      <NuxtLink
        to="/availability"
        class="bg-white rounded-2xl p-4 shadow hover:shadow-md transition"
      >
        <h2 class="font-semibold mb-1">Horarios</h2>
        <p class="text-sm text-slate-500">
          Define disponibilidad, días libres y horarios especiales.
        </p>
      </NuxtLink>

      <NuxtLink
        to="/appointments"
        class="bg-white rounded-2xl p-4 shadow hover:shadow-md transition"
      >
        <h2 class="font-semibold mb-1">Citas</h2>
        <p class="text-sm text-slate-500">
          Revisa las citas agendadas, estado y detalles.
        </p>
      </NuxtLink>

      <NuxtLink
        to="/settings"
        class="bg-white rounded-2xl p-4 shadow hover:shadow-md transition"
      >
        <h2 class="font-semibold mb-1">Configuración</h2>
        <p class="text-sm text-slate-500">
          Preferencias generales, notificaciones y más.
        </p>
      </NuxtLink>
    </section>

    <section class="grid md:grid-cols-3 gap-4">
      <div class="bg-white rounded-2xl p-4 shadow md:col-span-2">
        <div class="flex justify-between items-center mb-3">
          <h2 class="font-semibold">Próximas citas</h2>
        </div>

        <div v-if="!upcoming.length" class="text-sm text-slate-400">
          No hay citas próximas.
        </div>

        <ul v-else class="space-y-3">
          <li
            v-for="a in upcoming"
            :key="a.id"
            class="flex justify-between items-center border-b last:border-b-0 pb-3"
          >
            <div>
              <p class="font-medium">
                {{ a.notes || 'Cita agendada' }}
              </p>
              <p class="text-xs text-slate-500">
                Estado: {{ a.status }}
              </p>
            </div>
            <p class="text-sm text-slate-600">
              {{ new Date(a.starts_at).toLocaleTimeString('es-HN', { hour: '2-digit', minute: '2-digit' }) }}
            </p>
          </li>
        </ul>
      </div>

      <div class="bg-white rounded-2xl p-4 shadow">
        <h2 class="font-semibold mb-2">Atajos rápidos</h2>
        <ul class="text-sm text-slate-600 space-y-1">
          <li>• Crear un servicio nuevo</li>
          <li>• Registrar un empleado</li>
          <li>• Bloquear horario de un día festivo</li>
        </ul>

        <p v-if="errorMsg" class="mt-3 text-xs text-red-600">{{ errorMsg }}</p>
      </div>
    </section>
  </div>
</template>
