<script setup>
import { ref } from 'vue'
import { http, errorText } from '@/api/http'

const year = ref(new Date().getFullYear())
const quarter = ref(Math.floor(new Date().getMonth() / 3) + 1)
const report = ref(null)
const loading = ref(false)
const error = ref('')

const headers = [
  { title: 'Номер', key: 'room' },
  { title: 'Этаж', key: 'floor' },
  { title: 'Клиентов', key: 'clients' },
  { title: 'Ночей', key: 'nights' },
  { title: 'Доход, ₽', key: 'income' }
]

async function load() {
  loading.value = true
  error.value = ''
  report.value = null
  try {
    const { data } = await http.get('/api/reports/quarterly/', { params: { quarter: quarter.value, year: year.value } })
    report.value = data
  } catch (e) {
    error.value = errorText(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <h1 class="text-h5 mb-4">Отчёт о работе гостиницы за квартал</h1>
  <v-row>
    <v-col cols="6" sm="3"><v-select v-model="quarter" :items="[1, 2, 3, 4]" label="Квартал" /></v-col>
    <v-col cols="6" sm="3"><v-text-field v-model.number="year" type="number" label="Год" /></v-col>
    <v-col cols="12" sm="3"><v-btn color="primary" :loading="loading" @click="load">Сформировать</v-btn></v-col>
  </v-row>
  <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>

  <template v-if="report">
    <div class="text-medium-emphasis mb-4">Период: {{ report.period.from }} — {{ report.period.to }}</div>
    <v-row class="mb-4">
      <v-col cols="12" sm="6">
        <v-card><v-card-text>
          <div class="text-h4">{{ report.total_clients }}</div>
          <div class="text-medium-emphasis">клиентов за квартал</div>
        </v-card-text></v-card>
      </v-col>
      <v-col cols="12" sm="6">
        <v-card><v-card-text>
          <div class="text-h4">{{ report.total_income }} ₽</div>
          <div class="text-medium-emphasis">суммарный доход гостиницы</div>
        </v-card-text></v-card>
      </v-col>
    </v-row>

    <h2 class="text-h6 mb-2">По номерам</h2>
    <v-data-table :headers="headers" :items="report.rooms" no-data-text="Номеров нет" class="mb-6" />

    <h2 class="text-h6 mb-2">Номеров на этажах</h2>
    <v-table>
      <thead><tr><th>Этаж</th><th>Номеров</th></tr></thead>
      <tbody>
        <tr v-for="f in report.floors" :key="f.floor"><td>{{ f.floor }}</td><td>{{ f.rooms }}</td></tr>
      </tbody>
    </v-table>
  </template>
</template>
