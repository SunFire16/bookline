import piniaPersist from 'pinia-plugin-persistedstate'

export default defineNuxtPlugin((nuxtApp) => {
  // Esto ya solo corre en cliente porque el archivo termina en .client.ts
  nuxtApp.$pinia.use(piniaPersist)
})
