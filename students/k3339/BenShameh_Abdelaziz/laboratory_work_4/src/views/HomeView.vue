<script setup>
import { ref, onMounted } from 'vue'
import { http, errorText } from '@/api/http'

const stats = ref(null)
const loading = ref(true)
const error = ref('')

async function load() {
  try {
    const [rooms, free, active, guests, employees] = await Promise.all([
      http.get('/api/rooms/', { params: { limit: 1 } }),
      http.get('/api/rooms/free/'),
      http.get('/api/stays/', { params: { active: 1, limit: 1 } }),
      http.get('/api/guests/', { params: { limit: 1 } }),
      http.get('/api/employees/', { params: { limit: 1000 } })
    ])
    const staff = employees.data.results ?? employees.data
    stats.value = [
      { title: 'Всего номеров', value: rooms.data.count, icon: 'mdi-bed', to: '/rooms' },
      { title: 'Свободно сейчас', value: free.data.count, icon: 'mdi-door-open', to: '/rooms' },
      { title: 'Активных заселений', value: active.data.count, icon: 'mdi-calendar-account', to: '/stays' },
      { title: 'Клиентов в базе', value: guests.data.count, icon: 'mdi-account-group', to: '/guests' },
      { title: 'Работает служащих', value: staff.filter(e => e.is_active).length, icon: 'mdi-account-hard-hat', to: '/employees' }
    ]
  } catch (e) {
    error.value = errorText(e)
  } finally {
    loading.value = false
  }
}
onMounted(load)
</script>

<template>
  <h1 class="text-h5 mb-4">Сводка по гостинице</h1>
  <v-progress-linear v-if="loading" indeterminate />
  <v-alert v-if="error" type="error" variant="tonal">{{ error }}</v-alert>
  <v-row v-if="stats">
    <v-col v-for="s in stats" :key="s.title" cols="12" sm="6" md="4">
      <v-card :to="s.to" class="pa-2">
        <v-card-text class="d-flex align-center">
          <v-icon :icon="s.icon" size="40" class="mr-4" color="primary" />
          <div>
            <div class="text-h4">{{ s.value }}</div>
            <div class="text-medium-emphasis">{{ s.title }}</div>
          </div>
        </v-card-text>
      </v-card>
    </v-col>
  </v-row>
  <v-row class="mt-4">
    <v-col cols="auto"><v-btn color="primary" to="/check-in" prepend-icon="mdi-login">Поселить клиентов</v-btn></v-col>
    <v-col cols="auto"><v-btn to="/report" prepend-icon="mdi-file-chart">Отчёт за квартал</v-btn></v-col>
    <v-col cols="auto"><v-btn to="/analytics" prepend-icon="mdi-chart-box">Аналитика</v-btn></v-col>
  </v-row>
</template>
