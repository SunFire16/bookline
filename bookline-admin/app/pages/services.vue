<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useBusinessStore } from '~/stores/business'

const { $api } = useNuxtApp() as any
const businessStore = useBusinessStore()

// archivo seleccionado
const imageFile = ref<File | null>(null)

const handleFile = (e: any) => {
  const file = e.target.files?.[0]
  if (!file) return
  imageFile.value = file
}

// ---- Estado base ----
const items = ref<any[]>([])

type ServiceForm = {
  name: string
  description: string
  price: number
  duration_min: number
  padding_before_min: number
  padding_after_min: number
  is_practice: boolean
  practice_partner: string
  active: boolean
}

const emptyForm = (): ServiceForm => ({
  name: '',
  description: '',
  price: 0,
  duration_min: 30,
  padding_before_min: 0,
  padding_after_min: 0,
  is_practice: false,
  practice_partner: '',
  active: true,
})

const form = reactive<ServiceForm>(emptyForm())

// Filtros de la lista
const filters = reactive({
  search: '',
  activeOnly: false,
  practiceOnly: false,
})

// Modo edición
const editingId = ref<number | null>(null)
const isEditing = computed(() => editingId.value !== null)

// Loading / mensajes
const loading = ref(false)
const deletingId = ref<number | null>(null)
const togglingId = ref<number | null>(null)
const message = ref('')
const errorMsg = ref('')

// Paginación (client-side)
const page = ref(1)
const pageSize = ref(9) // 3 columnas x 3 filas
const pageCount = computed(() =>
  Math.max(1, Math.ceil((filteredItems.value.length || 1) / pageSize.value)),
)

// Helpers
const resetForm = () => {
  Object.assign(form, emptyForm())
  editingId.value = null
  imageFile.value = null
}

const buildListParams = () => {
  const params: any = {
    business_id: businessStore.currentId,
  }
  // backend ya tiene filtros de active / practice_only, pero igual filtramos en front
  if (filters.activeOnly) params.active = true
  if (filters.practiceOnly) params.practice_only = true
  return params
}

// ---- Cargar servicios desde el backend ----
const load = async () => {
  errorMsg.value = ''
  items.value = []

  if (!businessStore.currentId) {
    errorMsg.value =
      'Selecciona un negocio en "Mis Negocios" para ver servicios.'
    return
  }

  try {
    const { data } = await $api.get('/api/services', {
      params: buildListParams(),
    })
    items.value = data.data || data || []
    page.value = 1
  } catch (e: any) {
    console.error('Error cargando servicios', e?.response || e)
    errorMsg.value =
      e?.response?.data?.error ||
      e?.response?.data?.message ||
      'No se pudieron cargar los servicios'
  }
}

onMounted(load)

// ---- Lista filtrada (front) ----
const filteredItems = computed(() => {
  let list = items.value.slice()

  if (filters.search.trim()) {
    const term = filters.search.toLowerCase()
    list = list.filter((s) => {
      const name = (s.name || '').toLowerCase()
      const desc = (s.description || '').toLowerCase()
      return name.includes(term) || desc.includes(term)
    })
  }

  if (filters.activeOnly) {
    list = list.filter((s) => !!s.active)
  }

  if (filters.practiceOnly) {
    list = list.filter((s) => !!s.is_practice)
  }

  // Orden alfabético por nombre
  list.sort((a, b) => (a.name || '').localeCompare(b.name || ''))

  return list
})

// items de la página actual
const pagedItems = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return filteredItems.value.slice(start, start + pageSize.value)
})

// si cambian los filtros y nos quedamos en una página muy alta, regresamos
watch(
  () => filteredItems.value.length,
  () => {
    if (page.value > pageCount.value) page.value = 1
  },
)

const anyFilterActive = computed(
  () =>
    !!filters.search.trim() || filters.activeOnly || filters.practiceOnly,
)

// ---- Helper para armar FormData con o sin imagen ----
const buildFormData = () => {
  const fd = new FormData()

  // body que espera el backend (Zod lo va a coercear)
  const basePayload: Record<string, any> = {
    name: form.name,
    description: form.description,
    price: form.price,
    duration_min: form.duration_min,
    padding_before_min: form.padding_before_min,
    padding_after_min: form.padding_after_min,
    active: form.active,
    is_practice: form.is_practice,
    practice_partner: form.is_practice ? form.practice_partner || '' : '',
    business_id: businessStore.currentId,
  }

  Object.entries(basePayload).forEach(([key, value]) => {
    if (value === undefined || value === null) return
    fd.append(key, String(value))
  })

  if (imageFile.value) {
    fd.append('image', imageFile.value)
  }

  return fd
}

// ---- Guardar (crear o actualizar) ----
const saveService = async () => {
  loading.value = true
  message.value = ''
  errorMsg.value = ''

  if (!businessStore.currentId) {
    errorMsg.value = 'Primero selecciona un negocio.'
    loading.value = false
    return
  }

  try {
    const formData = buildFormData()

    if (editingId.value) {
      // EDITAR
      const { data } = await $api.put(
        `/api/services/${editingId.value}`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        },
      )

      const index = items.value.findIndex((s) => s.id === editingId.value)
      if (index !== -1) {
        items.value[index] = data
      }

      message.value = 'Servicio actualizado ✅'
      resetForm()
    } else {
      // CREAR
      const { data } = await $api.post('/api/services', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      items.value.unshift(data)
      message.value = 'Servicio creado ✅'
      resetForm()
    }
  } catch (e: any) {
    console.error('Error guardando servicio', e?.response || e)
    errorMsg.value =
      e?.response?.data?.error ||
      e?.response?.data?.message ||
      'No se pudo guardar el servicio'
  } finally {
    loading.value = false
  }
}

// ---- Modo edición ----
const startEdit = (s: any) => {
  editingId.value = s.id
  message.value = ''
  errorMsg.value = ''
  imageFile.value = null // no sobreescribimos la imagen actual hasta que elijan otra

  Object.assign(form, {
    name: s.name || '',
    description: s.description || '',
    price: Number(s.price ?? 0),
    duration_min: Number(s.duration_min ?? 30),
    padding_before_min: Number(s.padding_before_min ?? 0),
    padding_after_min: Number(s.padding_after_min ?? 0),
    is_practice: !!s.is_practice,
    practice_partner: s.practice_partner || '',
    active: !!s.active,
  })
}

const cancelEdit = () => {
  resetForm()
  message.value = ''
  errorMsg.value = ''
}

// ---- Eliminar servicio ----
const deleteService = async (id: number) => {
  const target = items.value.find((s) => s.id === id)
  const name = target?.name || `#${id}`

  const ok = window.confirm(
    `¿Seguro que quieres eliminar el servicio "${name}"?\nEsta acción no se puede deshacer.`,
  )
  if (!ok) return

  deletingId.value = id
  errorMsg.value = ''
  message.value = ''

  try {
    await $api.delete(`/api/services/${id}`)
    items.value = items.value.filter((s) => s.id !== id)

    // Si estabas editando este servicio, resetea el formulario
    if (editingId.value === id) {
      resetForm()
    }

    message.value = 'Servicio eliminado ✅'
  } catch (e: any) {
    console.error('Error eliminando servicio', e?.response || e)
    errorMsg.value =
      e?.response?.data?.error ||
      e?.response?.data?.message ||
      'No se pudo eliminar el servicio'
  } finally {
    deletingId.value = null
  }
}

// ---- Toggle rápido activo/inactivo ----
const toggleActive = async (s: any) => {
  const newValue = !s.active
  togglingId.value = s.id
  errorMsg.value = ''
  message.value = ''

  try {
    const { data } = await $api.put(`/api/services/${s.id}`, {
      active: newValue,
    })

    const index = items.value.findIndex((x) => x.id === s.id)
    if (index !== -1) {
      items.value[index] = data
    }

    message.value = newValue
      ? 'Servicio activado ✅'
      : 'Servicio desactivado ✅'
  } catch (e: any) {
    console.error('Error cambiando estado', e?.response || e)
    errorMsg.value =
      e?.response?.data?.error ||
      e?.response?.data?.message ||
      'No se pudo cambiar el estado del servicio'
  } finally {
    togglingId.value = null
  }
}
</script>

<template>
  <div class="p-6 space-y-6">
    <!-- Header -->
    <div
      class="flex flex-col md:flex-row md:items-center md:justify-between gap-2"
    >
      <div>
        <h1 class="text-2xl font-semibold tracking-tight">Servicios</h1>
        <p class="text-sm text-slate-500">
          Administra los servicios de este negocio: precio, duración, tiempos
          de preparación y opciones de práctica.
        </p>
      </div>

      <button
        type="button"
        class="inline-flex items-center gap-2 text-sm text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl px-3 py-1.5"
        @click="load"
      >
        Recargar lista
      </button>
    </div>

    <!-- Formulario de creación / edición -->
    <div
      class="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 space-y-4"
    >
      <div class="flex items-center justify-between gap-2">
        <div>
          <div class="flex items-center gap-2">
            <h2
              class="text-sm font-semibold text-slate-700 uppercase tracking-wide"
            >
              {{ isEditing ? 'Editar servicio' : 'Nuevo servicio' }}
            </h2>
            <span
              v-if="isEditing"
              class="text-[11px] px-2 py-0.5 rounded-full bg-amber-50 text-amber-700"
            >
              Editando #{{ editingId }}
            </span>
          </div>
          <p class="text-xs text-slate-500">
            Completa los campos y guarda el servicio en el catálogo de este
            negocio.
          </p>
        </div>

        <span
          v-if="businessStore.currentId"
          class="inline-flex items-center rounded-full bg-emerald-50 text-emerald-700 text-xs px-3 py-1"
        >
          Negocio seleccionado #{{ businessStore.currentId }}
        </span>
        <span
          v-else
          class="inline-flex items-center rounded-full bg-amber-50 text-amber-700 text-xs px-3 py-1"
        >
          Primero selecciona un negocio en “Mis negocios”
        </span>
      </div>

      <div class="grid md:grid-cols-3 gap-4">
        <!-- Nombre -->
        <div class="flex flex-col gap-1">
          <label class="text-xs font-medium text-slate-600">
            Nombre del servicio
          </label>
          <input
            v-model="form.name"
            placeholder="Corte de cabello, Manicura, Consulta, etc."
            class="border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <p class="text-[11px] text-slate-400">
            Nombre que verán los clientes al agendar.
          </p>
        </div>

        <!-- Imagen -->
        <div class="flex flex-col gap-1">
          <label class="text-xs font-medium text-slate-600">
            Imagen del servicio (opcional)
          </label>
          <input
            type="file"
            accept="image/*"
            @change="handleFile"
            class="border rounded-xl px-3 py-2 text-sm"
          />
          <p class="text-[11px] text-slate-400">
            Usa una imagen representativa (antes / después, ejemplo de resultado,
            etc.).
          </p>
          <p
            v-if="imageFile"
            class="text-[11px] text-slate-500 truncate"
          >
            Archivo seleccionado: {{ imageFile.name }}
          </p>
        </div>

        <!-- Descripción -->
        <div class="md:col-span-3 flex flex-col gap-1">
          <label class="text-xs font-medium text-slate-600">
            Descripción (opcional)
          </label>
          <textarea
            v-model="form.description"
            rows="2"
            placeholder="Describe brevemente el servicio, detalles importantes, etc."
            class="border rounded-xl px-3 py-2 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <p class="text-[11px] text-slate-400">
            Esta descripción puede mostrarse al cliente al agendar.
          </p>
        </div>

        <!-- Precio -->
        <div class="flex flex-col gap-1">
          <label class="text-xs font-medium text-slate-600">
            Precio (Lempiras)
          </label>
          <input
            v-model.number="form.price"
            type="number"
            min="0"
            placeholder="Ej. 250"
            class="border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <p class="text-[11px] text-slate-400">
            Puedes dejarlo en 0 si el precio se acuerda aparte.
          </p>
        </div>

        <!-- Duración -->
        <div class="flex flex-col gap-1">
          <label class="text-xs font-medium text-slate-600">
            Duración (minutos)
          </label>
          <input
            v-model.number="form.duration_min"
            type="number"
            min="5"
            step="5"
            placeholder="Ej. 30"
            class="border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <p class="text-[11px] text-slate-400">
            Tiempo estimado de la cita completa.
          </p>
        </div>

        <!-- Padding antes -->
        <div class="flex flex-col gap-1">
          <label class="text-xs font-medium text-slate-600">
            Tiempo antes (padding)
          </label>
          <input
            v-model.number="form.padding_before_min"
            type="number"
            min="0"
            step="5"
            placeholder="Ej. 10"
            class="border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <p class="text-[11px] text-slate-400">
            Minutos extra antes para preparación o margen.
          </p>
        </div>

        <!-- Padding después -->
        <div class="flex flex-col gap-1">
          <label class="text-xs font-medium text-slate-600">
            Tiempo después (padding)
          </label>
          <input
            v-model.number="form.padding_after_min"
            type="number"
            min="0"
            step="5"
            placeholder="Ej. 10"
            class="border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <p class="text-[11px] text-slate-400">
            Minutos extra después para limpieza o cierre.
          </p>
        </div>

        <!-- Servicio de práctica -->
        <div class="flex flex-col gap-2">
          <label class="text-xs font-medium text-slate-600">
            Tipo de servicio
          </label>

          <label class="flex items-center gap-2 text-sm text-slate-600">
            <input v-model="form.is_practice" type="checkbox" class="rounded" />
            <span>Es un servicio de práctica (ej. estudiantes, pasantes, etc.)</span>
          </label>

          <input
            v-if="form.is_practice"
            v-model="form.practice_partner"
            type="text"
            placeholder="Ej. Nombre del estudiante / convenio / grupo"
            class="border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <!-- Activo -->
        <div class="flex flex-col gap-2">
          <label class="text-xs font-medium text-slate-600">
            Estado del servicio
          </label>
          <label class="flex items-center gap-2 text-sm text-slate-600">
            <input v-model="form.active" type="checkbox" class="rounded" />
            <span>Servicio activo (disponible para nuevas citas)</span>
          </label>
          <p class="text-[11px] text-slate-400" v-if="!form.active">
            Si está inactivo, no aparecerá para los clientes al agendar.
          </p>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-3 pt-2">
        <button
          @click="saveService"
          :disabled="loading || !businessStore.currentId"
          class="rounded-xl bg-blue-600 text-white px-4 py-2 text-sm font-medium disabled:opacity-60 disabled:cursor-not-allowed hover:bg-blue-700 transition"
        >
          {{
            loading
              ? isEditing
                ? 'Guardando...'
                : 'Creando...'
              : isEditing
                ? 'Guardar cambios'
                : 'Crear servicio'
          }}
        </button>

        <button
          v-if="isEditing"
          type="button"
          @click="cancelEdit"
          class="text-sm text-slate-500 underline"
        >
          Cancelar edición
        </button>

        <p v-if="message" class="text-sm text-emerald-600">{{ message }}</p>
        <p v-if="errorMsg" class="text-sm text-red-600">{{ errorMsg }}</p>
      </div>
    </div>

    <!-- Lista de servicios -->
    <div class="space-y-3">
      <div
        class="flex flex-col md:flex-row md:items-center md:justify-between gap-3"
      >
        <div class="flex items-center gap-2">
          <h2
            class="text-sm font-semibold text-slate-700 uppercase tracking-wide"
          >
            Servicios configurados
          </h2>
          <span class="text-xs text-slate-500">
            {{ filteredItems.length }} de {{ items.length }} servicio(s)
          </span>
          <span
            v-if="anyFilterActive"
            class="text-[11px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-700"
          >
            Filtros activos
          </span>
        </div>

        <!-- Filtros -->
        <div class="flex flex-wrap gap-2 items-center text-xs md:text-sm">
          <input
            v-model="filters.search"
            type="text"
            placeholder="Buscar por nombre o descripción..."
            class="border rounded-xl px-3 py-1.5 text-xs md:text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <label class="flex items-center gap-1 text-slate-600">
            <input v-model="filters.activeOnly" type="checkbox" class="rounded" />
            <span>Solo activos</span>
          </label>
          <label class="flex items-center gap-1 text-slate-600">
            <input
              v-model="filters.practiceOnly"
              type="checkbox"
              class="rounded"
            />
            <span>Solo práctica</span>
          </label>
          <button
            v-if="anyFilterActive"
            type="button"
            class="text-[11px] text-slate-500 underline"
            @click="
              () => {
                filters.search = ''
                filters.activeOnly = false
                filters.practiceOnly = false
              }
            "
          >
            Limpiar filtros
          </button>
        </div>
      </div>

      <div
        v-if="!filteredItems.length"
        class="border border-dashed border-slate-300 rounded-2xl p-6 text-center text-sm text-slate-500 bg-slate-50"
      >
        No hay servicios que coincidan con los filtros actuales.
      </div>

      <div
        v-else
        class="space-y-3"
      >
        <!-- Grid de servicios (paginado) -->
        <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
          <div
            v-for="s in pagedItems"
            :key="s.id"
            class="p-4 bg-white rounded-2xl shadow-sm border border-slate-100 flex flex-col gap-2"
          >
            <!-- Imagen (si existe) -->
            <div v-if="s.image_url" class="-mx-4 -mt-4 mb-2">
              <img
                :src="s.image_url"
                alt="Imagen del servicio"
                class="w-full h-28 object-cover rounded-t-2xl"
              />
            </div>

            <div class="flex justify-between items-start gap-2">
              <div>
                <div class="font-semibold text-sm">
                  {{ s.name }}
                </div>
                <div class="text-xs text-slate-500 mt-0.5">
                  L {{ s.price }} · {{ s.duration_min }} min
                </div>
                <div
                  v-if="s.description"
                  class="text-xs text-slate-400 mt-1 line-clamp-2"
                >
                  {{ s.description }}
                </div>
              </div>

              <div class="flex flex-col items-end gap-1">
                <span
                  class="text-[11px] px-2 py-0.5 rounded-full"
                  :class="
                    s.active
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-rose-100 text-rose-700'
                  "
                >
                  {{ s.active ? 'Activo' : 'Inactivo' }}
                </span>

                <button
                  type="button"
                  class="text-[10px] underline"
                  :class="s.active ? 'text-rose-600' : 'text-emerald-600'"
                  :disabled="togglingId === s.id"
                  @click="toggleActive(s)"
                >
                  {{
                    togglingId === s.id
                      ? 'Actualizando...'
                      : s.active
                        ? 'Desactivar'
                        : 'Activar'
                  }}
                </button>
              </div>
            </div>

            <div class="text-xs text-slate-400">
              Padding antes: {{ s.padding_before_min }} min · después:
              {{ s.padding_after_min }} min
            </div>

            <div
              v-if="s.is_practice"
              class="text-[11px] text-indigo-600 flex items-center gap-1"
            >
              <span class="font-medium">Servicio de práctica</span>
              <span v-if="s.practice_partner">· {{ s.practice_partner }}</span>
            </div>

            <!-- Acciones -->
            <div class="flex gap-3 pt-1 text-xs">
              <button
                type="button"
                class="text-blue-600 hover:underline"
                @click="startEdit(s)"
              >
                Editar
              </button>
              <button
                type="button"
                class="text-rose-600 hover:underline"
                :disabled="deletingId === s.id"
                @click="deleteService(s.id)"
              >
                {{ deletingId === s.id ? 'Eliminando...' : 'Eliminar' }}
              </button>
            </div>
          </div>
        </div>

        <!-- Controles de paginación -->
        <div
          class="flex items-center justify-between pt-2 text-xs text-slate-500"
        >
          <div>
            Página {{ page }} de {{ pageCount }} ·
            Mostrando
            {{
              pagedItems.length
            }}
            servicio(s) de {{ filteredItems.length }} filtrados
          </div>
          <div class="flex items-center gap-2">
            <button
              type="button"
              class="px-2 py-1 border rounded-lg disabled:opacity-50"
              :disabled="page <= 1"
              @click="page--"
            >
              Anterior
            </button>
            <button
              type="button"
              class="px-2 py-1 border rounded-lg disabled:opacity-50"
              :disabled="page >= pageCount"
              @click="page++"
            >
              Siguiente
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
