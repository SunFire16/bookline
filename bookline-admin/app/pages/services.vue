<script setup lang="ts">
import { useBusinessStore } from '~/stores/business'

const { $api } = useNuxtApp() as any
const businessStore = useBusinessStore()

const items = ref<any[]>([])

const form = reactive({
  name: '',
  price: 0,
  duration_min: 30,
  padding_before_min: 0,
  padding_after_min: 0,
  active: true,
})

const loading = ref(false)
const message = ref('')
const errorMsg = ref('')

const load = async () => {
  errorMsg.value = ''
  items.value = []

  if (!businessStore.currentId) {
    errorMsg.value = 'Selecciona un negocio en "Mis Negocios" para ver servicios.'
    return
  }

  try {
    const { data } = await $api.get('/api/services', {
      params: { business_id: businessStore.currentId },
    })
    items.value = data.data || data || []
  } catch (e: any) {
    console.error('Error cargando servicios', e?.response || e)
    errorMsg.value =
      e?.response?.data?.error ||
      e?.response?.data?.message ||
      'No se pudieron cargar los servicios'
  }
}

onMounted(load)

const createOne = async () => {
  loading.value = true
  message.value = ''
  errorMsg.value = ''

  if (!businessStore.currentId) {
    errorMsg.value = 'Primero selecciona un negocio.'
    loading.value = false
    return
  }

  try {
    const payload = {
      ...form,
      business_id: businessStore.currentId,
    }

    const { data } = await $api.post('/api/services', payload)

    items.value.unshift(data)

    message.value = 'Servicio creado ✅'

    Object.assign(form, {
      name: '',
      price: 0,
      duration_min: 30,
      padding_before_min: 0,
      padding_after_min: 0,
      active: true,
    })
  } catch (e: any) {
    console.error('Error creando servicio', e?.response || e)
    errorMsg.value =
      e?.response?.data?.error ||
      e?.response?.data?.message ||
      'No se pudo crear el servicio'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="p-6 space-y-4">
    <h1 class="text-xl font-bold">Servicios</h1>

    <div class="bg-white rounded-2xl p-4 shadow space-y-3">
      <div class="grid md:grid-cols-3 gap-3">
        <input
          v-model="form.name"
          placeholder="Nombre del servicio"
          class="border rounded-xl px-3 py-2"
        />
        <input
          v-model.number="form.price"
          type="number"
          min="0"
          placeholder="Precio (L)"
          class="border rounded-xl px-3 py-2"
        />
        <input
          v-model.number="form.duration_min"
          type="number"
          min="5"
          placeholder="Duración (min)"
          class="border rounded-xl px-3 py-2"
        />
        <input
          v-model.number="form.padding_before_min"
          type="number"
          min="0"
          placeholder="Padding antes (min)"
          class="border rounded-xl px-3 py-2"
        />
        <input
          v-model.number="form.padding_after_min"
          type="number"
          min="0"
          placeholder="Padding después (min)"
          class="border rounded-xl px-3 py-2"
        />

        <label class="flex items-center gap-2 text-sm text-slate-600">
          <input v-model="form.active" type="checkbox" class="rounded" />
          Activo
        </label>
      </div>

      <div class="flex items-center gap-3">
        <button
          @click="createOne"
          :disabled="loading"
          class="rounded-xl bg-blue-600 text-white px-4 py-2"
        >
          {{ loading ? 'Creando...' : 'Crear servicio' }}
        </button>

        <button
          type="button"
          class="text-sm text-slate-500 underline"
          @click="load"
        >
          Recargar lista
        </button>
      </div>

      <p v-if="message" class="text-sm text-green-600">{{ message }}</p>
      <p v-if="errorMsg" class="text-sm text-red-600">{{ errorMsg }}</p>
    </div>

    <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
      <div
        v-for="s in items"
        :key="s.id"
        class="p-4 bg-white rounded-2xl shadow flex flex-col gap-1"
      >
        <div class="flex justify-between items-center">
          <div class="font-semibold">{{ s.name }}</div>
          <span
            class="text-xs px-2 py-0.5 rounded-full"
            :class="
              s.active
                ? 'bg-emerald-100 text-emerald-700'
                : 'bg-slate-200 text-slate-600'
            "
          >
            {{ s.active ? 'Activo' : 'Inactivo' }}
          </span>
        </div>

        <div class="text-sm text-slate-600">
          L {{ s.price }} · {{ s.duration_min }} min
        </div>
        <div class="text-xs text-slate-400">
          Padding antes: {{ s.padding_before_min }} min · después:
          {{ s.padding_after_min }} min
        </div>
      </div>
    </div>
  </div>
</template>
