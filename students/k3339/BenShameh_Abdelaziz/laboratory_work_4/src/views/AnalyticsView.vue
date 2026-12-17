<script setup>
import { ref, computed, onMounted } from 'vue'
import { http, listAll, errorText } from '@/api/http'

const weekdays = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье']

const rooms = ref([])
const guests = ref([])
const loadError = ref('')

const roomItems = computed(() => rooms.value.map(r => ({ title: `№${r.room_number}`, value: r.id })))
const guestItems = computed(() => guests.value.map(g => ({ title: `${g.last_name} ${g.first_name}`, value: g.id })))
const weekdayItems = weekdays.map((title, i) => ({ title, value: i + 1 }))

onMounted(async () => {
  try {
    rooms.value = await listAll('/api/rooms/')
    guests.value = await listAll('/api/guests/')
  } catch (e) {
    loadError.value = errorText(e)
  }
})

// небольшая обёртка: запрос, результат, ошибка
function makeQuery(fn) {
  const state = ref({ loading: false, error: '', data: null })
  async function run() {
    state.value = { loading: true, error: '', data: null }
    try {
      state.value.data = await fn()
    } catch (e) {
      state.value.error = errorText(e)
    } finally {
      state.value.loading = false
    }
  }
  return { state, run }
}

// 1. клиенты номера за период
const q1 = { room: ref(null), from: ref(''), to: ref('') }
const r1 = makeQuery(async () => {
  const params = {}
  if (q1.from.value) params.date_from = q1.from.value
  if (q1.to.value) params.date_to = q1.to.value
  return (await http.get(`/api/rooms/${q1.room.value}/guests/`, { params })).data
})

// 2. клиенты из города
const q2 = { city: ref('') }
const r2 = makeQuery(async () => {
  const params = q2.city.value ? { city: q2.city.value } : {}
  return (await http.get('/api/analytics/guests-by-city/', { params })).data
})

// 3. кто убирал номер клиента
const q3 = { guest: ref(null), weekday: ref(null) }
const r3 = makeQuery(async () =>
  (await http.get('/api/analytics/cleaners/', { params: { guest: q3.guest.value, weekday: q3.weekday.value } })).data
)

// 4. жившие в те же дни
const q4 = { guest: ref(null), from: ref(''), to: ref('') }
const r4 = makeQuery(async () => {
  const params = { guest: q4.guest.value }
  if (q4.from.value) params.date_from = q4.from.value
  if (q4.to.value) params.date_to = q4.to.value
  return (await http.get('/api/analytics/cohabitants/', { params })).data
})
</script>

<template>
  <h1 class="text-h5 mb-4">Аналитика</h1>
  <v-alert v-if="loadError" type="error" variant="tonal" class="mb-4">{{ loadError }}</v-alert>

  <v-expansion-panels multiple variant="accordion">
    <!-- 1 -->
    <v-expansion-panel title="Клиенты, жившие в номере в заданный период">
      <v-expansion-panel-text>
        <v-row>
          <v-col cols="12" sm="3"><v-select v-model="q1.room.value" :items="roomItems" label="Номер" /></v-col>
          <v-col cols="6" sm="3"><v-text-field v-model="q1.from.value" type="date" label="С" /></v-col>
          <v-col cols="6" sm="3"><v-text-field v-model="q1.to.value" type="date" label="По" /></v-col>
          <v-col cols="12" sm="3"><v-btn color="primary" :disabled="!q1.room.value" :loading="r1.state.value.loading" @click="r1.run">Показать</v-btn></v-col>
        </v-row>
        <v-alert v-if="r1.state.value.error" type="error" variant="tonal">{{ r1.state.value.error }}</v-alert>
        <template v-if="r1.state.value.data">
          <div v-if="!r1.state.value.data.length" class="text-medium-emphasis">Никого не найдено</div>
          <v-list v-else>
            <v-list-item
              v-for="g in r1.state.value.data" :key="g.id"
              :title="`${g.last_name} ${g.first_name}`" :subtitle="`${g.city}, паспорт ${g.passport}`" :to="`/guests/${g.id}`"
            />
          </v-list>
        </template>
      </v-expansion-panel-text>
    </v-expansion-panel>

    <!-- 2 -->
    <v-expansion-panel title="Количество клиентов из города">
      <v-expansion-panel-text>
        <v-row>
          <v-col cols="12" sm="6"><v-text-field v-model="q2.city.value" label="Город (пусто — по всем городам)" /></v-col>
          <v-col cols="12" sm="3"><v-btn color="primary" :loading="r2.state.value.loading" @click="r2.run">Посчитать</v-btn></v-col>
        </v-row>
        <v-alert v-if="r2.state.value.error" type="error" variant="tonal">{{ r2.state.value.error }}</v-alert>
        <template v-if="r2.state.value.data">
          <div v-if="!Array.isArray(r2.state.value.data)" class="text-h6">
            Из города «{{ r2.state.value.data.city }}»: {{ r2.state.value.data.count }}
          </div>
          <v-table v-else>
            <thead><tr><th>Город</th><th>Клиентов</th></tr></thead>
            <tbody>
              <tr v-for="row in r2.state.value.data" :key="row.city"><td>{{ row.city }}</td><td>{{ row.count }}</td></tr>
            </tbody>
          </v-table>
        </template>
      </v-expansion-panel-text>
    </v-expansion-panel>

    <!-- 3 -->
    <v-expansion-panel title="Кто из служащих убирал номер клиента в заданный день недели">
      <v-expansion-panel-text>
        <v-row>
          <v-col cols="12" sm="4"><v-autocomplete v-model="q3.guest.value" :items="guestItems" label="Клиент" /></v-col>
          <v-col cols="12" sm="4"><v-select v-model="q3.weekday.value" :items="weekdayItems" label="День недели" /></v-col>
          <v-col cols="12" sm="3"><v-btn color="primary" :disabled="!q3.guest.value || !q3.weekday.value" :loading="r3.state.value.loading" @click="r3.run">Показать</v-btn></v-col>
        </v-row>
        <v-alert v-if="r3.state.value.error" type="error" variant="tonal">{{ r3.state.value.error }}</v-alert>
        <template v-if="r3.state.value.data">
          <div v-if="!r3.state.value.data.length" class="text-medium-emphasis">У клиента нет проживаний</div>
          <v-card v-for="s in r3.state.value.data" :key="s.stay" variant="outlined" class="mb-2">
            <v-card-text>
              Заселение №{{ s.stay }}, номер {{ s.room }}, этаж {{ s.floor }}:
              <b v-if="s.employees.length">
                {{ s.employees.map(e => `${e.last_name} ${e.first_name}`).join(', ') }}
              </b>
              <span v-else class="text-medium-emphasis">в этот день уборки нет</span>
            </v-card-text>
          </v-card>
        </template>
      </v-expansion-panel-text>
    </v-expansion-panel>

    <!-- 4 -->
    <v-expansion-panel title="Клиенты, жившие в те же дни, что и заданный клиент">
      <v-expansion-panel-text>
        <v-row>
          <v-col cols="12" sm="3"><v-autocomplete v-model="q4.guest.value" :items="guestItems" label="Клиент" /></v-col>
          <v-col cols="6" sm="3"><v-text-field v-model="q4.from.value" type="date" label="С" /></v-col>
          <v-col cols="6" sm="3"><v-text-field v-model="q4.to.value" type="date" label="По" /></v-col>
          <v-col cols="12" sm="3"><v-btn color="primary" :disabled="!q4.guest.value" :loading="r4.state.value.loading" @click="r4.run">Показать</v-btn></v-col>
        </v-row>
        <v-alert v-if="r4.state.value.error" type="error" variant="tonal">{{ r4.state.value.error }}</v-alert>
        <template v-if="r4.state.value.data">
          <div v-if="!r4.state.value.data.length" class="text-medium-emphasis">Таких клиентов нет</div>
          <v-list v-else>
            <v-list-item
              v-for="g in r4.state.value.data" :key="g.id"
              :title="`${g.last_name} ${g.first_name}`" :subtitle="g.city" :to="`/guests/${g.id}`"
            />
          </v-list>
        </template>
      </v-expansion-panel-text>
    </v-expansion-panel>
  </v-expansion-panels>
</template>
