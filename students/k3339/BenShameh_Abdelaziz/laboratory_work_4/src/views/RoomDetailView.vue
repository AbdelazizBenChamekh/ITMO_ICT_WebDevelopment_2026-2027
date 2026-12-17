<script setup>
import { ref, onMounted } from 'vue'
import { http, errorText } from '@/api/http'

const props = defineProps({ id: String })

const room = ref(null)
const stays = ref([])
const loading = ref(true)
const error = ref('')

const dateFrom = ref('')
const dateTo = ref('')
const periodGuests = ref(null)
const periodError = ref('')

const stayHeaders = [
  { title: 'Заселение', key: 'id' },
  { title: 'Клиенты', key: 'guests', sortable: false },
  { title: 'Поселение', key: 'check_in' },
  { title: 'Выселение', key: 'check_out' }
]

async function load() {
  try {
    const [r, s] = await Promise.all([
      http.get(`/api/rooms/${props.id}/`),
      http.get(`/api/rooms/${props.id}/stays/`)
    ])
    room.value = r.data
    stays.value = s.data
  } catch (e) {
    error.value = e.response?.status === 404 ? 'Номер не найден' : errorText(e)
  } finally {
    loading.value = false
  }
}
onMounted(load)

async function loadPeriod() {
  periodError.value = ''
  periodGuests.value = null
  try {
    const params = {}
    if (dateFrom.value) params.date_from = dateFrom.value
    if (dateTo.value) params.date_to = dateTo.value
    const { data } = await http.get(`/api/rooms/${props.id}/guests/`, { params })
    periodGuests.value = data
  } catch (e) {
    periodError.value = errorText(e)
  }
}
</script>

<template>
  <v-btn variant="text" prepend-icon="mdi-arrow-left" to="/rooms" class="mb-2">К номерам</v-btn>
  <v-progress-linear v-if="loading" indeterminate />
  <v-alert v-if="error" type="error" variant="tonal">{{ error }}</v-alert>

  <template v-if="room">
    <h1 class="text-h5 mb-4">Номер {{ room.room_number }}</h1>
    <v-card class="mb-6">
      <v-card-text>
        <v-row>
          <v-col cols="6" md="3"><div class="text-medium-emphasis">Этаж</div>{{ room.floor.number }}</v-col>
          <v-col cols="6" md="3"><div class="text-medium-emphasis">Тип</div>{{ room.room_type.name }}</v-col>
          <v-col cols="6" md="3"><div class="text-medium-emphasis">Цена в сутки</div>{{ room.room_type.price_per_day }} ₽</v-col>
          <v-col cols="6" md="3"><div class="text-medium-emphasis">Телефон</div>{{ room.phone }}</v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <h2 class="text-h6 mb-2">История проживаний</h2>
    <v-data-table :headers="stayHeaders" :items="stays" no-data-text="В этом номере ещё никто не жил" class="mb-6">
      <template #item.guests="{ item }">
        <v-chip v-for="g in item.guests" :key="g.id" size="small" class="mr-1" :to="`/guests/${g.id}`">
          {{ g.last_name }} {{ g.first_name }}
        </v-chip>
      </template>
      <template #item.check_out="{ item }">
        <v-chip v-if="!item.check_out" color="success" size="small">проживают</v-chip>
        <span v-else>{{ item.check_out }}</span>
      </template>
    </v-data-table>

    <h2 class="text-h6 mb-2">Кто жил в номере в период</h2>
    <v-row>
      <v-col cols="12" sm="4"><v-text-field v-model="dateFrom" type="date" label="С" /></v-col>
      <v-col cols="12" sm="4"><v-text-field v-model="dateTo" type="date" label="По" /></v-col>
      <v-col cols="12" sm="4"><v-btn color="primary" @click="loadPeriod">Показать</v-btn></v-col>
    </v-row>
    <v-alert v-if="periodError" type="error" variant="tonal">{{ periodError }}</v-alert>
    <template v-if="periodGuests">
      <div v-if="!periodGuests.length" class="text-medium-emphasis">В этот период в номере никто не жил</div>
      <v-list v-else>
        <v-list-item
          v-for="g in periodGuests"
          :key="g.id"
          :title="`${g.last_name} ${g.first_name} ${g.middle_name || ''}`"
          :subtitle="`${g.city}, паспорт ${g.passport}`"
          :to="`/guests/${g.id}`"
        />
      </v-list>
    </template>
  </template>
</template>
