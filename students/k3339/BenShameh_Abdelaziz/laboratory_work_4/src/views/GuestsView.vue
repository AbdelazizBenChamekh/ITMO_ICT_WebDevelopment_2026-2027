<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { http, listAll, errorText } from '@/api/http'
import { useNotifyStore } from '@/stores/notify'
import ConfirmDialog from '@/components/ConfirmDialog.vue'

const router = useRouter()
const notify = useNotifyStore()

const guests = ref([])
const loading = ref(true)
const error = ref('')
const search = ref('')

const headers = [
  { title: 'Фамилия', key: 'last_name' },
  { title: 'Имя', key: 'first_name' },
  { title: 'Отчество', key: 'middle_name' },
  { title: 'Паспорт', key: 'passport' },
  { title: 'Город', key: 'city' },
  { title: '', key: 'actions', sortable: false, align: 'end' }
]

async function load() {
  loading.value = true
  error.value = ''
  try {
    guests.value = await listAll('/api/guests/')
  } catch (e) {
    error.value = errorText(e)
  } finally {
    loading.value = false
  }
}
onMounted(load)

const dialog = ref(false)
const editingId = ref(null)
const empty = () => ({ passport: '', last_name: '', first_name: '', middle_name: '', city: '' })
const form = ref(empty())
const formError = ref('')

function openCreate() {
  editingId.value = null
  form.value = empty()
  formError.value = ''
  dialog.value = true
}
function openEdit(g) {
  editingId.value = g.id
  form.value = { ...empty(), ...g, middle_name: g.middle_name || '' }
  formError.value = ''
  dialog.value = true
}
async function save() {
  formError.value = ''
  const payload = { ...form.value, middle_name: form.value.middle_name || null }
  try {
    if (editingId.value) await http.put(`/api/guests/${editingId.value}/`, payload)
    else await http.post('/api/guests/', payload)
    dialog.value = false
    notify.ok(editingId.value ? 'Данные клиента изменены' : 'Клиент добавлен')
    await load()
  } catch (e) {
    formError.value = errorText(e)
  }
}

const confirm = ref(false)
const toDelete = ref(null)
function askDelete(g) {
  toDelete.value = g
  confirm.value = true
}
async function remove() {
  try {
    await http.delete(`/api/guests/${toDelete.value.id}/`)
    notify.ok('Клиент удалён')
    await load()
  } catch (e) {
    notify.fail(errorText(e))
  }
}
</script>

<template>
  <div class="d-flex align-center mb-4">
    <h1 class="text-h5">Клиенты</h1>
    <v-spacer />
    <v-btn color="primary" prepend-icon="mdi-plus" @click="openCreate">Добавить клиента</v-btn>
  </div>
  <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
  <v-text-field v-model="search" label="Поиск по ФИО, паспорту, городу" prepend-inner-icon="mdi-magnify" clearable />
  <v-data-table
    :headers="headers"
    :items="guests"
    :search="search"
    :loading="loading"
    no-data-text="Клиентов пока нет"
    hover
    @click:row="(_, { item }) => router.push(`/guests/${item.id}`)"
  >
    <template #item.actions="{ item }">
      <v-btn icon="mdi-pencil" size="small" variant="text" @click.stop="openEdit(item)" />
      <v-btn icon="mdi-delete" size="small" variant="text" color="error" @click.stop="askDelete(item)" />
    </template>
  </v-data-table>

  <v-dialog v-model="dialog" max-width="480">
    <v-card>
      <v-card-title>{{ editingId ? 'Изменить клиента' : 'Новый клиент' }}</v-card-title>
      <v-card-text>
        <v-text-field v-model="form.passport" label="Номер паспорта" />
        <v-text-field v-model="form.last_name" label="Фамилия" />
        <v-text-field v-model="form.first_name" label="Имя" />
        <v-text-field v-model="form.middle_name" label="Отчество (необязательно)" />
        <v-text-field v-model="form.city" label="Город, из которого прибыл" />
        <v-alert v-if="formError" type="error" variant="tonal">{{ formError }}</v-alert>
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
    :text="`Удалить клиента ${toDelete?.last_name} ${toDelete?.first_name}?`"
    @confirm="remove"
  />
</template>
