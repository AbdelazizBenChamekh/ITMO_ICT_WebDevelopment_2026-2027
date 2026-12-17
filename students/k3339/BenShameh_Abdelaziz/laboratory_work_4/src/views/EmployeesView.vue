<script setup>
import { ref, computed, onMounted } from 'vue'
import { http, listAll, errorText } from '@/api/http'
import { useNotifyStore } from '@/stores/notify'

const notify = useNotifyStore()
const weekdays = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье']

const employees = ref([])
const floors = ref([])
const loading = ref(true)
const error = ref('')

const headers = [
  { title: 'Фамилия', key: 'last_name' },
  { title: 'Имя', key: 'first_name' },
  { title: 'Отчество', key: 'middle_name' },
  { title: 'Принят', key: 'hired_at' },
  { title: 'Уволен', key: 'fired_at' },
  { title: 'Статус', key: 'is_active' },
  { title: '', key: 'actions', sortable: false, align: 'end' }
]
const floorItems = computed(() => floors.value.map(f => ({ title: `Этаж ${f.number}`, value: f.id })))

async function load() {
  loading.value = true
  error.value = ''
  try {
    employees.value = await listAll('/api/employees/')
    floors.value = await listAll('/api/floors/')
  } catch (e) {
    error.value = errorText(e)
  } finally {
    loading.value = false
  }
}
onMounted(load)

// приём на работу
const hireDialog = ref(false)
const hireForm = ref({ last_name: '', first_name: '', middle_name: '', hired_at: '' })
const hireError = ref('')

function openHire() {
  hireForm.value = { last_name: '', first_name: '', middle_name: '', hired_at: new Date().toISOString().slice(0, 10) }
  hireError.value = ''
  hireDialog.value = true
}
async function hire() {
  hireError.value = ''
  try {
    await http.post('/api/employees/', { ...hireForm.value, middle_name: hireForm.value.middle_name || null })
    hireDialog.value = false
    notify.ok('Служащий принят на работу')
    await load()
  } catch (e) {
    hireError.value = errorText(e)
  }
}

// увольнение
const fireDialog = ref(false)
const fireTarget = ref(null)
const fireDate = ref('')
const fireError = ref('')

function openFire(emp) {
  fireTarget.value = emp
  fireDate.value = new Date().toISOString().slice(0, 10)
  fireError.value = ''
  fireDialog.value = true
}
async function fire() {
  fireError.value = ''
  try {
    await http.post(`/api/employees/${fireTarget.value.id}/fire/`, { fired_at: fireDate.value })
    fireDialog.value = false
    notify.ok('Служащий уволен')
    await load()
  } catch (e) {
    fireError.value = errorText(e)
  }
}

// расписание уборки: для каждого дня недели выбирается этаж
const schedDialog = ref(false)
const schedEmp = ref(null)
const schedule = ref({}) // weekday -> { id, floor }
const schedError = ref('')

async function openSchedule(emp) {
  schedEmp.value = emp
  schedError.value = ''
  schedDialog.value = true
  await loadSchedule()
}
async function loadSchedule() {
  try {
    const { data } = await http.get(`/api/employees/${schedEmp.value.id}/schedule/`)
    const map = {}
    for (const row of data) map[row.weekday] = { id: row.id, floor: row.floor.id }
    schedule.value = map
  } catch (e) {
    schedError.value = errorText(e)
  }
}
async function changeFloor(weekday, floorId) {
  schedError.value = ''
  const current = schedule.value[weekday]
  try {
    if (!floorId && current) await http.delete(`/api/cleaning-schedule/${current.id}/`)
    else if (floorId && current) await http.patch(`/api/cleaning-schedule/${current.id}/`, { floor: floorId })
    else if (floorId) await http.post('/api/cleaning-schedule/', { employee: schedEmp.value.id, floor: floorId, weekday })
    notify.ok('Расписание обновлено')
  } catch (e) {
    schedError.value = errorText(e)
  }
  await loadSchedule()
}
</script>

<template>
  <div class="d-flex align-center mb-4">
    <h1 class="text-h5">Служащие</h1>
    <v-spacer />
    <v-btn color="primary" prepend-icon="mdi-account-plus" @click="openHire">Принять на работу</v-btn>
  </div>
  <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
  <v-data-table :headers="headers" :items="employees" :loading="loading" no-data-text="Служащих пока нет">
    <template #item.is_active="{ item }">
      <v-chip :color="item.is_active ? 'success' : 'grey'" size="small">{{ item.is_active ? 'работает' : 'уволен' }}</v-chip>
    </template>
    <template #item.actions="{ item }">
      <v-btn size="small" variant="tonal" prepend-icon="mdi-broom" :disabled="!item.is_active" @click="openSchedule(item)">Расписание</v-btn>
      <v-btn size="small" variant="tonal" color="error" class="ml-2" :disabled="!item.is_active" @click="openFire(item)">Уволить</v-btn>
    </template>
  </v-data-table>

  <v-dialog v-model="hireDialog" max-width="460">
    <v-card>
      <v-card-title>Принять служащего</v-card-title>
      <v-card-text>
        <v-text-field v-model="hireForm.last_name" label="Фамилия" />
        <v-text-field v-model="hireForm.first_name" label="Имя" />
        <v-text-field v-model="hireForm.middle_name" label="Отчество (необязательно)" />
        <v-text-field v-model="hireForm.hired_at" type="date" label="Дата приёма" />
        <v-alert v-if="hireError" type="error" variant="tonal">{{ hireError }}</v-alert>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn @click="hireDialog = false">Отмена</v-btn>
        <v-btn color="primary" @click="hire">Принять</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <v-dialog v-model="fireDialog" max-width="400">
    <v-card>
      <v-card-title>Уволить: {{ fireTarget?.last_name }} {{ fireTarget?.first_name }}</v-card-title>
      <v-card-text>
        <v-text-field v-model="fireDate" type="date" label="Дата увольнения" />
        <v-alert v-if="fireError" type="error" variant="tonal">{{ fireError }}</v-alert>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn @click="fireDialog = false">Отмена</v-btn>
        <v-btn color="error" @click="fire">Уволить</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <v-dialog v-model="schedDialog" max-width="520">
    <v-card>
      <v-card-title>Расписание уборки: {{ schedEmp?.last_name }} {{ schedEmp?.first_name }}</v-card-title>
      <v-card-text>
        <div class="text-medium-emphasis mb-3">Выберите этаж на каждый день недели. Пустое значение — в этот день служащий не убирает.</div>
        <v-select
          v-for="(name, i) in weekdays"
          :key="i"
          :model-value="schedule[i + 1]?.floor ?? null"
          :items="floorItems"
          :label="name"
          clearable
          density="compact"
          @update:model-value="changeFloor(i + 1, $event)"
        />
        <v-alert v-if="schedError" type="error" variant="tonal">{{ schedError }}</v-alert>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn color="primary" @click="schedDialog = false">Закрыть</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
