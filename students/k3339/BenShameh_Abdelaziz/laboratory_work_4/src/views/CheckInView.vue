<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { http, listAll, errorText } from '@/api/http'
import { useNotifyStore } from '@/stores/notify'

const router = useRouter()
const notify = useNotifyStore()

const rooms = ref([])
const guests = ref([])
const freeIds = ref(new Set())
const loading = ref(true)
const loadError = ref('')

const room = ref(null)
const selectedGuests = ref([])
const checkIn = ref(new Date().toISOString().slice(0, 10))
const checkOut = ref('')
const saving = ref(false)
const error = ref('')

const roomItems = computed(() =>
  rooms.value.map(r => ({
    title: `№${r.room_number} — ${r.room_type.name}, ${r.room_type.places} м., этаж ${r.floor.number}`,
    subtitle: freeIds.value.has(r.id) ? 'свободен' : 'занят',
    value: r.id
  }))
)
const guestItems = computed(() =>
  guests.value.map(g => ({ title: `${g.last_name} ${g.first_name} (${g.passport})`, value: g.id }))
)
const places = computed(() => rooms.value.find(r => r.id === room.value)?.room_type.places)

onMounted(async () => {
  try {
    const [r, g, free] = await Promise.all([
      listAll('/api/rooms/'),
      listAll('/api/guests/'),
      http.get('/api/rooms/free/')
    ])
    rooms.value = r
    guests.value = g
    freeIds.value = new Set(free.data.rooms.map(x => x.id))
  } catch (e) {
    loadError.value = errorText(e)
  } finally {
    loading.value = false
  }
})

async function submit() {
  error.value = ''
  saving.value = true
  try {
    const payload = { room: room.value, guests: selectedGuests.value, check_in: checkIn.value }
    if (checkOut.value) payload.check_out = checkOut.value
    await http.post('/api/stays/', payload)
    notify.ok('Клиенты поселены')
    router.push('/stays')
  } catch (e) {
    error.value = errorText(e)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <h1 class="text-h5 mb-4">Поселить клиентов</h1>
  <v-progress-linear v-if="loading" indeterminate />
  <v-alert v-if="loadError" type="error" variant="tonal">{{ loadError }}</v-alert>
  <v-row v-else>
    <v-col cols="12" md="8" lg="6">
      <v-card class="pa-4">
        <v-form @submit.prevent="submit">
          <v-select
            v-model="room"
            :items="roomItems"
            item-title="title"
            item-value="value"
            label="Номер"
            :hint="places ? `В номере мест: ${places}` : ''"
            persistent-hint
          >
            <template #item="{ props, item }">
              <v-list-item v-bind="props" :title="item.raw.title" :subtitle="item.raw.subtitle" />
            </template>
          </v-select>
          <v-autocomplete
            v-model="selectedGuests"
            :items="guestItems"
            label="Клиенты"
            multiple
            chips
            closable-chips
            class="mt-4"
            no-data-text="Клиентов нет — добавьте их в разделе «Клиенты»"
          />
          <v-row>
            <v-col cols="12" sm="6"><v-text-field v-model="checkIn" type="date" label="Дата поселения" /></v-col>
            <v-col cols="12" sm="6"><v-text-field v-model="checkOut" type="date" label="Дата выселения (если известна)" /></v-col>
          </v-row>
          <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
          <v-btn
            type="submit"
            color="primary"
            :loading="saving"
            :disabled="!room || !selectedGuests.length || !checkIn"
          >Поселить</v-btn>
        </v-form>
      </v-card>
    </v-col>
  </v-row>
</template>
