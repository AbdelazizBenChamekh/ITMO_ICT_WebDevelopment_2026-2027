import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  { path: '/login', component: () => import('@/views/LoginView.vue'), meta: { public: true } },
  { path: '/register', component: () => import('@/views/RegisterView.vue'), meta: { public: true } },
  { path: '/', component: () => import('@/views/HomeView.vue') },
  { path: '/profile', component: () => import('@/views/ProfileView.vue') },
  { path: '/rooms', component: () => import('@/views/RoomsView.vue') },
  { path: '/rooms/:id', component: () => import('@/views/RoomDetailView.vue'), props: true },
  { path: '/references', component: () => import('@/views/ReferencesView.vue') },
  { path: '/guests', component: () => import('@/views/GuestsView.vue') },
  { path: '/guests/:id', component: () => import('@/views/GuestDetailView.vue'), props: true },
  { path: '/check-in', component: () => import('@/views/CheckInView.vue') },
  { path: '/stays', component: () => import('@/views/StaysView.vue') },
  { path: '/employees', component: () => import('@/views/EmployeesView.vue') },
  { path: '/schedule', component: () => import('@/views/ScheduleView.vue') },
  { path: '/analytics', component: () => import('@/views/AnalyticsView.vue') },
  { path: '/report', component: () => import('@/views/ReportView.vue') },
  { path: '/:pathMatch(.*)*', redirect: '/' }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

router.beforeEach(async to => {
  const auth = useAuthStore()
  if (!to.meta.public && !auth.isAuthenticated) return '/login'
  if (to.meta.public && auth.isAuthenticated) return '/'
  if (auth.isAuthenticated && !auth.user) {
    try {
      await auth.fetchUser()
    } catch (e) {
      // 401 обработает перехватчик axios
    }
  }
})

export default router
