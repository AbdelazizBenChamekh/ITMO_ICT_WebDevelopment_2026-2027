<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { http, listAll, errorText } from '@/api/http'
import { useNotifyStore } from '@/stores/notify'
import ConfirmDialog from '@/components/ConfirmDialog.vue'

const router = useRouter()
const notify = useNotifyStore()

const rooms = ref([])
const freeIds = ref(new Set())
const types = ref([])
const floors = ref([])
const loading = ref(true)
const error = ref('')
const search = ref('')

const headers = [
  { title: 'Номер', key: 'room_number' },
  { title: 'Этаж', key: 'floor.number' },
  { title: 'Тип', key: 'room_type.name' },
  { title: 'Мест', key: 'room_type.places' },
  { title: 'Цена в сутки', key: 'room_type.price_per_day' },
  { title: 'Телефон', key: 'phone' },
  { title: 'Статус', key: 'status', sortable: false },
  { title: '', key: 'actions', sortable: false, align: 'end' }
]

const typeItems = computed(() => types.value.map(t => ({ title: `${t.name} (${t.places} м.)`, value: t.id })))
const floorItems = computed(() => floors.value.map(f => ({ title: `Этаж ${f.number}`, value: f.id })))

async function load() {
  loading.value = true
  error.value = ''
  try {
    const [r, free, t, f] = await Promise.all([
      listAll('/api/rooms/'),
      http.get('/api/rooms/free/'),
      listAll('/api/room-types/'),
      listAll('/api/floors/')
    ])
    rooms.value = r
    freeIds.value = new Set(free.data.rooms.map(x => x.id))
    types.value = t
    floors.value = f
  } catch (e) {
    error.value = errorText(e)
  } finally {
    loading.value = false
  }
}
onMounted(load)

// форма добавления / изменения
const dialog = ref(false)
const editingId = ref(null)
const form = ref({ room_number: '', phone: '', room_type: null, floor: null })
const formError = ref('')

function openCreate() {
  editingId.value = null
  form.value = { room_number: '', phone: '', room_type: null, floor: null }
  formError.value = ''
  dialog.value = true
}
function openEdit(room) {
  editingId.value = room.id
  form.value = {
    room_number: room.room_number,
    phone: room.phone,
    room_type: room.room_type.id,
    floor: room.floor.id
  }
  formError.value = ''
  dialog.value = true
}
async function save() {
  formError.value = ''
  try {
    if (editingId.value) await http.put(`/api/rooms/${editingId.value}/`, form.value)
    else await http.post('/api/rooms/', form.value)
    dialog.value = false
    notify.ok(editingId.value ? 'Номер изменён' : 'Номер добавлен')
    await load()
  } catch (e) {
    formError.value = errorText(e)
  }
}

// удаление
const confirm = ref(false)
const toDelete = ref(null)
function askDelete(room) {
  toDelete.value = room
  confirm.value = true
}
async function remove() {
  try {
    await http.delete(`/api/rooms/${toDelete.value.id}/`)
    notify.ok('Номер удалён')
    await load()
  } catch (e) {
    notify.fail(errorText(e))
  }
}
</script>

<template>
  <div class="d-flex align-center mb-4">
    <h1 class="text-h5">Номера</h1>
    <v-spacer />
    <v-btn color="primary" prepend-icon="mdi-plus" @click="openCreate">Добавить номер</v-btn>
  </div>
  <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
  <v-text-field v-model="search" label="Поиск" prepend-inner-icon="mdi-magnify" clearable />
  <v-data-table
    :headers="headers"
    :items="rooms"
    :search="search"
    :loading="loading"
    no-data-text="Номеров пока нет"
    hover
    @click:row="(_, { item }) => router.push(`/rooms/${item.id}`)"
  >
    <template #item.room_type.price_per_day="{ item }">{{ item.room_type.price_per_day }} ₽</template>
    <template #item.status="{ item }">
      <v-chip :color="freeIds.has(item.id) ? 'success' : 'warning'" size="small">
        {{ freeIds.has(item.id) ? 'свободен' : 'занят' }}
      </v-chip>
    </template>
    <template #item.actions="{ item }">
      <v-btn icon="mdi-pencil" size="small" variant="text" @click.stop="openEdit(item)" />
      <v-btn icon="mdi-delete" size="small" variant="text" color="error" @click.stop="askDelete(item)" />
    </template>
  </v-data-table>

  <v-dialog v-model="dialog" max-width="480">
    <v-card>
      <v-card-title>{{ editingId ? 'Изменить номер' : 'Новый номер' }}</v-card-title>
      <v-card-text>
        <v-form @submit.prevent="save">
          <v-text-field v-model="form.room_number" label="Номер комнаты" required />
          <v-text-field v-model="form.phone" label="Телефон в номере" required />
          <v-select v-model="form.room_type" :items="typeItems" label="Тип номера" required />
          <v-select v-model="form.floor" :items="floorItems" label="Этаж" required />
          <v-alert v-if="formError" type="error" variant="tonal">{{ formError }}</v-alert>
        </v-form>
        <div v-if="!types.length || !floors.length" class="text-medium-emphasis mt-2">
          Сначала добавьте типы номеров и этажи в разделе «Справочники».
        </div>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn @click="dialog = false">Отмена</v-btn>
        <v-btn color="primary" @click="save">Сохранить</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <ConfirmDialog
    v-model="confirm"
    :text="`Удалить номер ${toDelete?.room_number}?`"
    @confirm="remove"
  />
</template>
