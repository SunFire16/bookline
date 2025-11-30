<script setup lang="ts">
const { $api } = useNuxtApp() as any
const q = reactive({ business_id:1, service_id:1, employee_id:1, date: new Date().toISOString().slice(0,10) })
const slots = ref<any[]>([])
const load = async () => {
  const { data } = await $api.get('/availability', { params: q })
  slots.value = data.slots || []
}
</script>

<template>
  <div class="p-6 space-y-4">
    <h1 class="text-xl font-bold">Disponibilidad</h1>
    <div class="flex flex-wrap gap-2 bg-white rounded-2xl p-4 shadow">
      <input v-model.number="q.business_id" type="number" placeholder="business_id" class="border rounded-xl px-3 py-2"/>
      <input v-model.number="q.service_id" type="number" placeholder="service_id" class="border rounded-xl px-3 py-2"/>
      <input v-model.number="q.employee_id" type="number" placeholder="employee_id" class="border rounded-xl px-3 py-2"/>
      <input v-model="q.date" type="date" class="border rounded-xl px-3 py-2"/>
      <button @click="load" class="rounded-xl bg-blue-600 text-white px-4">Consultar</button>
    </div>

    <div class="flex flex-wrap gap-2">
      <div v-for="s in slots" :key="s.starts_at" class="px-3 py-2 bg-emerald-100 rounded-xl">
        {{ s.starts_at.slice(11,16) }} - {{ s.ends_at.slice(11,16) }}
      </div>
    </div>
  </div>
</template>
