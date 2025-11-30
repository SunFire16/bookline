import { defineStore } from 'pinia'

export type Business = {
  id: number
  name: string
  type: string
  phone: string | null
  address: string | null
  lat: number | null
  lng: number | null
  plan: string | null
  parent_business_id?: number | null
}

export const useBusinessStore = defineStore('business', {
  state: () => ({
    items: [] as Business[],
    currentId: null as number | null,
  }),

  getters: {
    current(state): Business | null {
      return state.items.find((b) => b.id === state.currentId) || null
    },
  },

  persist: true as any,

  actions: {
    setBusinesses(list: Business[]) {
      this.items = list
      if (!this.currentId && list.length > 0) {
        this.currentId = list[0].id
      }
    },

    setCurrent(id: number | null) {
      this.currentId = id
    },

    upsertBusiness(b: Business) {
      const index = this.items.findIndex((x) => x.id === b.id)
      if (index === -1) {
        this.items.push(b)
      } else {
        this.items[index] = b
      }
      if (!this.currentId) {
        this.currentId = b.id
      }
    },
  },
})
