<script setup>
import { ref, watch, onMounted } from 'vue'
import { http, listAll, errorText } from '@/api/http'
import { useNotifyStore } from '@/stores/notify'
import ConfirmDialog from '@/components/ConfirmDialog.vue'

const notify = useNotifyStore()

const stays = ref([])
const loading = ref(true)
const error = ref('')
const onlyActive = ref(true)

const headers = [
  { title: '№', key: 'id' },
  { title: 'Номер', key: 'room.room_number' },
  { title: 'Клиенты', key: 'guests', sortable: false },
  { title: 'Поселение', key: 'check_in' },
  { title: 'Выселение', key: 'check_out' },
  { title: '', key: 'actions', sortable: false, align: 'end' }
]

async function load() {
  loading.value = true
  error.value = ''
  try {
    stays.value = await listAll('/api/stays/', onlyActive.value ? { active: 1 } : {})
  } catch (e) {
    error.value = errorText(e)
  } finally {
    loading.value = false
  }
}
onMounted(load)
watch(onlyActive, load)

// выселение
const outDialog = ref(false)
const outStay = ref(null)
const outDate = ref('')
const outError = ref('')

function askCheckOut(stay) {
  outStay.value = stay
  outDate.value = new Date().toISOString().slice(0, 10)
  outError.value = ''
  outDialog.value = true
}
async function checkOut() {
  outError.value = ''
  try {
    await http.post(`/api/stays/${outStay.value.id}/check-out/`, { check_out: outDate.value })
    outDialog.value = false
    notify.ok('Клиенты выселены')
    await load()
  } catch (e) {
    outError.value = errorText(e)
  }
}

// удаление записи
const confirm = ref(false)
const toDelete = ref(null)
function askDelete(stay) {
  toDelete.value = stay
  confirm.value = true
}
async function remove() {
  try {
    await http.delete(`/api/stays/${toDelete.value.id}/`)
    notify.ok('Запись удалена')
    await load()
  } catch (e) {
    notify.fail(errorText(e))
  }
}
</script>

<template>
  <div class="d-flex align-center mb-4">
    <h1 class="text-h5">Заселения</h1>
    <v-spacer />
    <v-btn color="primary" prepend-icon="mdi-login" to="/check-in">Поселить</v-btn>
  </div>
  <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
  <v-switch v-model="onlyActive" label="Только проживающие сейчас" color="primary" hide-details class="mb-2" />
  <v-data-table :headers="headers" :items="stays" :loading="loading" no-data-text="Заселений нет">
    <template #item.guests="{ item }">
      <v-chip v-for="g in item.guests" :key="g.id" size="small" class="mr-1" :to="`/guests/${g.id}`">
        {{ g.last_name }} {{ g.first_name }}
      </v-chip>
    </template>
    <template #item.room.room_number="{ item }">
      <router-link :to="`/rooms/${item.room.id}`">{{ item.room.room_number }}</router-link>
    </template>
    <template #item.check_out="{ item }">
      <v-chip v-if="!item.check_out" color="success" size="small">проживают</v-chip>
      <span v-else>{{ item.check_out }}</span>
    </template>
    <template #item.actions="{ item }">
      <v-btn v-if="!item.check_out" size="small" variant="tonal" color="primary" @click="askCheckOut(item)">Выселить</v-btn>
      <v-btn icon="mdi-delete" size="small" variant="text" color="error" @click="askDelete(item)" />
    </template>
  </v-data-table>

  <v-dialog v-model="outDialog" max-width="400">
    <v-card>
      <v-card-title>Выселить из номера {{ outStay?.room.room_number }}</v-card-title>
      <v-card-text>
        <v-text-field v-model="outDate" type="date" label="Дата выселения" />
        <v-alert v-if="outError" type="error" variant="tonal">{{ outError }}</v-alert>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn @click="outDialog = false">Отмена</v-btn>
        <v-btn color="primary" @click="checkOut">Выселить</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <ConfirmDialog v-model="confirm" :text="`Удалить запись о заселении №${toDelete?.id}?`" @confirm="remove" />
</template>
