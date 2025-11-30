export default defineNuxtRouteMiddleware((to) => {
  const auth = useAuthStore()

  const publicRoutes = ['/login']

  if (!auth.accessToken && !publicRoutes.includes(to.path)) {
    return navigateTo('/login')
  }

  if (auth.accessToken && to.path === '/login') {
    return navigateTo('/')
  }
})
