import { useAuthStore } from '~/stores/auth';
import { useBusinessStore } from '~/stores/business';

export default defineNuxtRouteMiddleware(async (to, from) => {
    const authStore = useAuthStore();
    const businessStore = useBusinessStore();

    // 1. Check Token
    if (!authStore.token) {
        const tokenCookie = useCookie('token');
        if (tokenCookie.value) {
            authStore.token = tokenCookie.value;
        } else {
            return navigateTo('/auth/login');
        }
    }

    // 2. Fetch User if missing
    if (!authStore.user) {
        await authStore.fetchUser();
        if (!authStore.user) {
            return navigateTo('/auth/login');
        }
    }

    // 3. Check Business (Only for admin routes)
    if (to.path.startsWith('/admin')) {
        if (!businessStore.currentBusiness && authStore.user.role === 'owner') {
            await businessStore.fetchMyBusinesses();

            // If still no business and not on onboarding page, redirect
            if (!businessStore.currentBusiness && to.path !== '/admin/onboarding') {
                return navigateTo('/admin/onboarding');
            }
        }
    }
});
