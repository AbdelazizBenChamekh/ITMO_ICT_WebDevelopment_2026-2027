<script setup>
import { ref, onMounted } from 'vue'
import { http, errorText } from '@/api/http'

const props = defineProps({ id: String })

const guest = ref(null)
const stays = ref([])
const loading = ref(true)
const error = ref('')

onMounted(async () => {
  try {
    const [g, s] = await Promise.all([
      http.get(`/api/guests/${props.id}/`),
      http.get(`/api/guests/${props.id}/stays/`)
    ])
    guest.value = g.data
    stays.value = s.data
  } catch (e) {
    error.value = e.response?.status === 404 ? 'Клиент не найден' : errorText(e)
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <v-btn variant="text" prepend-icon="mdi-arrow-left" to="/guests" class="mb-2">К клиентам</v-btn>
  <v-progress-linear v-if="loading" indeterminate />
  <v-alert v-if="error" type="error" variant="tonal">{{ error }}</v-alert>

  <template v-if="guest">
    <h1 class="text-h5 mb-4">{{ guest.last_name }} {{ guest.first_name }} {{ guest.middle_name }}</h1>
    <v-card class="mb-6">
      <v-card-text>
        <v-row>
          <v-col cols="6" md="3"><div class="text-medium-emphasis">Паспорт</div>{{ guest.passport }}</v-col>
          <v-col cols="6" md="3"><div class="text-medium-emphasis">Город</div>{{ guest.city }}</v-col>
        </v-row>
      </v-card-text>
    </v-card>

    <h2 class="text-h6 mb-2">Проживания</h2>
    <div v-if="!stays.length" class="text-medium-emphasis">Этот клиент ещё не проживал в гостинице</div>
    <v-row>
      <v-col v-for="s in stays" :key="s.id" cols="12" md="6">
        <v-card>
          <v-card-title class="d-flex align-center">
            <router-link :to="`/rooms/${s.room.id}`">Номер {{ s.room.room_number }}</router-link>
            <v-spacer />
            <v-chip v-if="!s.check_out" color="success" size="small">проживает</v-chip>
          </v-card-title>
          <v-card-text>
            <div>{{ s.room.room_type.name }}, этаж {{ s.room.floor.number }}</div>
            <div>{{ s.check_in }} — {{ s.check_out || 'по настоящее время' }}</div>
            <div class="mt-2 text-medium-emphasis">Вместе с клиентом:</div>
            <template v-for="g in s.guests.filter(x => x.id !== guest.id)" :key="g.id">
              <v-chip size="small" class="mr-1" :to="`/guests/${g.id}`">{{ g.last_name }} {{ g.first_name }}</v-chip>
            </template>
            <span v-if="s.guests.length === 1" class="text-medium-emphasis">один</span>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </template>
</template>
