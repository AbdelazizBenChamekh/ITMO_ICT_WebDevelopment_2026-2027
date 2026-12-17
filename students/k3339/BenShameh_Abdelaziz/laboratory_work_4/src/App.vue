<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useNotifyStore } from '@/stores/notify'

const auth = useAuthStore()
const notify = useNotifyStore()
const router = useRouter()
const drawer = ref(null)

const items = [
  { title: 'Главная', icon: 'mdi-home', to: '/' },
  { title: 'Поселить', icon: 'mdi-login', to: '/check-in' },
  { title: 'Заселения', icon: 'mdi-calendar-account', to: '/stays' },
  { title: 'Номера', icon: 'mdi-bed', to: '/rooms' },
  { title: 'Клиенты', icon: 'mdi-account-group', to: '/guests' },
  { title: 'Служащие', icon: 'mdi-account-hard-hat', to: '/employees' },
  { title: 'Расписание уборки', icon: 'mdi-broom', to: '/schedule' },
  { title: 'Аналитика', icon: 'mdi-chart-box', to: '/analytics' },
  { title: 'Отчёт за квартал', icon: 'mdi-file-chart', to: '/report' },
  { title: 'Справочники', icon: 'mdi-book-open-variant', to: '/references' }
]

async function logout() {
  await auth.logout()
  router.push('/login')
}
</script>

<template>
  <v-app>
    <template v-if="auth.isAuthenticated">
      <v-navigation-drawer v-model="drawer">
        <v-list nav>
          <v-list-item
            v-for="item in items"
            :key="item.to"
            :to="item.to"
            :prepend-icon="item.icon"
            :title="item.title"
          />
        </v-list>
      </v-navigation-drawer>
      <v-app-bar color="primary" density="comfortable">
        <v-app-bar-nav-icon @click="drawer = !drawer" />
        <v-app-bar-title>Администратор гостиницы</v-app-bar-title>
        <v-btn to="/profile" prepend-icon="mdi-account">
          {{ auth.user?.username || 'Профиль' }}
        </v-btn>
        <v-btn icon="mdi-logout" title="Выйти" @click="logout" />
      </v-app-bar>
    </template>
    <v-main>
      <v-container fluid class="pa-6">
        <router-view />
      </v-container>
    </v-main>
    <v-snackbar v-model="notify.show" :color="notify.color" :timeout="4000" multi-line>
      {{ notify.text }}
    </v-snackbar>
  </v-app>
</template>
