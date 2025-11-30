<script setup lang="ts">
import type { Business } from '~/stores/business'
import { useBusinessStore } from '~/stores/business'

const { $api } = useNuxtApp() as any
const businessStore = useBusinessStore()

const loading = ref(false)
const message = ref('')
const errorMsg = ref('')

const form = reactive({
  id: null as number | null,
  name: '',
  type: 'barber',
  phone: '',
  address: '',
  lat: null as number | null,
  lng: null as number | null,
  plan: 'pro',
})

const fillFormFromBusiness = (b: Business | null) => {
  if (!b) {
    form.id = null
    form.name = ''
    form.type = 'barber'
    form.phone = ''
    form.address = ''
    form.lat = null
    form.lng = null
    form.plan = 'pro'
    return
  }

  form.id = b.id
  form.name = b.name
  form.type = b.type
  form.phone = b.phone || ''
  form.address = b.address || ''
  form.lat = b.lat
  form.lng = b.lng
  form.plan = b.plan || 'pro'
}

const loadMyBusinesses = async () => {
  try {
    const { data } = await $api.get('/api/business/mine')
    const list = data.items || data || []
    businessStore.setBusinesses(list)

    if (businessStore.current) {
      fillFormFromBusiness(businessStore.current)
    } else {
      fillFormFromBusiness(null)
    }
  } catch (e: any) {
    console.error('Error al cargar negocios', e?.response || e)
    errorMsg.value =
      e?.response?.data?.error ||
      e?.response?.data?.message ||
      'Error cargando negocios'
  }
}

const handleBusinessChange = () => {
  const current = businessStore.current
  fillFormFromBusiness(current)
}

const save = async () => {
  loading.value = true
  message.value = ''
  errorMsg.value = ''

  try {
    let res

    if (!form.id) {
      res = await $api.post('/api/business', form)
    } else {
      res = await $api.put(`/api/business/${form.id}`, form)
    }

    const saved: Business = res.data
    businessStore.upsertBusiness(saved)
    businessStore.setCurrent(saved.id)
    fillFormFromBusiness(saved)

    message.value = !form.id ? 'Negocio creado' : 'Actualizado correctamente'
  } catch (e: any) {
    console.error('Error guardando negocio', e?.response || e)
    errorMsg.value =
      e?.response?.data?.error ||
      e?.response?.data?.message ||
      'Error guardando negocio'
  } finally {
    loading.value = false
  }
}

const newBusiness = () => {
  businessStore.setCurrent(null)
  fillFormFromBusiness(null)
  message.value = ''
  errorMsg.value = ''
}

onMounted(loadMyBusinesses)
</script>

<template>
  <div class="p-6 space-y-4">
    <div class="flex items-center justify-between gap-3">
      <h1 class="text-xl font-bold">Mis Negocios</h1>

      <div class="flex items-center gap-3">
        <select
          v-if="businessStore.items.length"
          v-model="businessStore.currentId"
          @change="handleBusinessChange"
          class="border rounded-xl px-3 py-2 text-sm"
        >
          <option
            v-for="b in businessStore.items"
            :key="b.id"
            :value="b.id"
          >
            {{ b.name }}
          </option>
        </select>

        <button
          type="button"
          class="px-3 py-1.5 rounded-xl border text-sm"
          @click="newBusiness"
        >
          + Nuevo negocio
        </button>
      </div>
    </div>

    <div class="grid md:grid-cols-2 gap-4">
      <input
        v-model="form.name"
        placeholder="Nombre del negocio"
        class="border rounded-xl px-3 py-2"
      />

      <select v-model="form.type" class="border rounded-xl px-3 py-2">
        <option value="barber">Barbería</option>
        <option value="beauty">Salón</option>
        <option value="spa">Spa</option>
        <option value="clinic">Clínica</option>
        <option value="other">Otro</option>
      </select>

      <input
        v-model="form.phone"
        placeholder="Teléfono"
        class="border rounded-xl px-3 py-2"
      />
      <input
        v-model="form.address"
        placeholder="Dirección"
        class="border rounded-xl px-3 py-2"
      />

      <input
        v-model.number="form.lat"
        placeholder="Latitud"
        class="border rounded-xl px-3 py-2"
      />
      <input
        v-model.number="form.lng"
        placeholder="Longitud"
        class="border rounded-xl px-3 py-2"
      />
    </div>

    <div class="flex gap-4 items-center">
      <button
        :disabled="loading"
        @click="save"
        class="px-4 py-2 rounded-xl bg-blue-600 text-white"
      >
        {{ loading ? 'Guardando...' : 'Guardar' }}
      </button>

      <p v-if="message" class="text-sm text-green-600">{{ message }}</p>
      <p v-if="errorMsg" class="text-sm text-red-600">{{ errorMsg }}</p>
    </div>
  </div>
</template>
