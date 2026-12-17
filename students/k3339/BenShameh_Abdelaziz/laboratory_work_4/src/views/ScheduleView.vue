<script setup>
import { ref, onMounted } from 'vue'
import { listAll, errorText } from '@/api/http'

const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

const floors = ref([])
const rows = ref([])
const employees = ref({})
const loading = ref(true)
const error = ref('')

onMounted(async () => {
  try {
    const [f, s, e] = await Promise.all([
      listAll('/api/floors/'),
      listAll('/api/cleaning-schedule/'),
      listAll('/api/employees/')
    ])
    floors.value = f
    rows.value = s
    employees.value = Object.fromEntries(e.map(x => [x.id, x]))
  } catch (err) {
    error.value = errorText(err)
  } finally {
    loading.value = false
  }
})

function cell(floorId, weekday) {
  return rows.value
    .filter(r => r.floor.id === floorId && r.weekday === weekday)
    .map(r => employees.value[r.employee])
    .filter(Boolean)
}
</script>

<template>
  <h1 class="text-h5 mb-4">Расписание уборки</h1>
  <v-progress-linear v-if="loading" indeterminate />
  <v-alert v-if="error" type="error" variant="tonal">{{ error }}</v-alert>
  <div v-if="!loading && !floors.length" class="text-medium-emphasis">Этажей пока нет</div>
  <v-table v-if="floors.length" class="mb-4">
    <thead>
      <tr>
        <th>Этаж</th>
        <th v-for="d in weekdays" :key="d">{{ d }}</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="f in floors" :key="f.id">
        <td><b>{{ f.number }}</b></td>
        <td v-for="(d, i) in weekdays" :key="d">
          <div v-for="emp in cell(f.id, i + 1)" :key="emp.id">{{ emp.last_name }} {{ emp.first_name[0] }}.</div>
          <span v-if="!cell(f.id, i + 1).length" class="text-medium-emphasis">—</span>
        </td>
      </tr>
    </tbody>
  </v-table>
  <v-btn to="/employees" prepend-icon="mdi-pencil">Изменить расписание служащих</v-btn>
</template>
