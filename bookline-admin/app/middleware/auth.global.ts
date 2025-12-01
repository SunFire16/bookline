import { useAuthStore } from '~/stores/auth'

const PUBLIC_ROUTES = ['/login', '/register', '/auth/register']

export default defineNuxtRouteMiddleware((to) => {
  const auth = useAuthStore()
  const hasToken = !!auth.token

  // Rutas públicas
  if (PUBLIC_ROUTES.includes(to.path)) {
    // Si ya está logueado y va al login, mándalo al home/admin
    if (hasToken && (to.path === '/login')) {
      return navigateTo('/')
    }
    return
  }

  // Rutas protegidas
  if (!hasToken) {
    return navigateTo('/login')
    // o si quieres usar la nueva vista: return navigateTo('/auth/login')
  }
})
