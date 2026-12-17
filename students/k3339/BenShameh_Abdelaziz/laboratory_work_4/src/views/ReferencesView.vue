<script setup>
import { ref, onMounted } from 'vue'
import { http, listAll, errorText } from '@/api/http'
import { useNotifyStore } from '@/stores/notify'
import ConfirmDialog from '@/components/ConfirmDialog.vue'

const notify = useNotifyStore()
const types = ref([])
const floors = ref([])
const loading = ref(true)
const error = ref('')

async function load() {
  loading.value = true
  try {
    types.value = await listAll('/api/room-types/')
    floors.value = await listAll('/api/floors/')
  } catch (e) {
    error.value = errorText(e)
  } finally {
    loading.value = false
  }
}
onMounted(load)

// типы номеров
const typeHeaders = [
  { title: 'Название', key: 'name' },
  { title: 'Мест', key: 'places' },
  { title: 'Цена в сутки', key: 'price_per_day' },
  { title: '', key: 'actions', sortable: false, align: 'end' }
]
const typeDialog = ref(false)
const typeId = ref(null)
const typeForm = ref({ name: '', places: 1, price_per_day: '' })
const typeError = ref('')

function openType(t) {
  typeId.value = t ? t.id : null
  typeForm.value = t ? { name: t.name, places: t.places, price_per_day: t.price_per_day } : { name: '', places: 1, price_per_day: '' }
  typeError.value = ''
  typeDialog.value = true
}
async function saveType() {
  typeError.value = ''
  try {
    if (typeId.value) await http.put(`/api/room-types/${typeId.value}/`, typeForm.value)
    else await http.post('/api/room-types/', typeForm.value)
    typeDialog.value = false
    notify.ok('Тип номера сохранён')
    await load()
  } catch (e) {
    typeError.value = errorText(e)
  }
}

// этажи
const floorHeaders = [
  { title: 'Этаж', key: 'number' },
  { title: '', key: 'actions', sortable: false, align: 'end' }
]
const floorDialog = ref(false)
const floorNumber = ref(null)
const floorError = ref('')

function openFloor() {
  floorNumber.value = null
  floorError.value = ''
  floorDialog.value = true
}
async function saveFloor() {
  floorError.value = ''
  try {
    await http.post('/api/floors/', { number: floorNumber.value })
    floorDialog.value = false
    notify.ok('Этаж добавлен')
    await load()
  } catch (e) {
    floorError.value = errorText(e)
  }
}

// удаление
const confirm = ref(false)
const deleteInfo = ref({ url: '', text: '' })
function askDelete(url, text) {
  deleteInfo.value = { url, text }
  confirm.value = true
}
async function remove() {
  try {
    await http.delete(deleteInfo.value.url)
    notify.ok('Запись удалена')
    await load()
  } catch (e) {
    notify.fail(errorText(e))
  }
}
</script>

<template>
  <h1 class="text-h5 mb-4">Справочники</h1>
  <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
  <v-row>
    <v-col cols="12" md="7">
      <div class="d-flex align-center mb-2">
        <h2 class="text-h6">Типы номеров</h2>
        <v-spacer />
        <v-btn color="primary" size="small" prepend-icon="mdi-plus" @click="openType(null)">Добавить</v-btn>
      </div>
      <v-data-table :headers="typeHeaders" :items="types" :loading="loading" no-data-text="Типов пока нет">
        <template #item.price_per_day="{ item }">{{ item.price_per_day }} ₽</template>
        <template #item.actions="{ item }">
          <v-btn icon="mdi-pencil" size="small" variant="text" @click="openType(item)" />
          <v-btn icon="mdi-delete" size="small" variant="text" color="error"
                 @click="askDelete(`/api/room-types/${item.id}/`, `Удалить тип «${item.name}»?`)" />
        </template>
      </v-data-table>
    </v-col>
    <v-col cols="12" md="5">
      <div class="d-flex align-center mb-2">
        <h2 class="text-h6">Этажи</h2>
        <v-spacer />
        <v-btn color="primary" size="small" prepend-icon="mdi-plus" @click="openFloor">Добавить</v-btn>
      </div>
      <v-data-table :headers="floorHeaders" :items="floors" :loading="loading" no-data-text="Этажей пока нет">
        <template #item.actions="{ item }">
          <v-btn icon="mdi-delete" size="small" variant="text" color="error"
                 @click="askDelete(`/api/floors/${item.id}/`, `Удалить этаж ${item.number}?`)" />
        </template>
      </v-data-table>
    </v-col>
  </v-row>

  <v-dialog v-model="typeDialog" max-width="440">
    <v-card>
      <v-card-title>{{ typeId ? 'Изменить тип' : 'Новый тип номера' }}</v-card-title>
      <v-card-text>
        <v-text-field v-model="typeForm.name" label="Название (например, двухместный)" />
        <v-text-field v-model.number="typeForm.places" type="number" min="1" max="3" label="Число мест (1–3)" />
        <v-text-field v-model="typeForm.price_per_day" type="number" min="0" label="Стоимость в сутки" />
        <v-alert v-if="typeError" type="error" variant="tonal">{{ typeError }}</v-alert>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn @click="typeDialog = false">Отмена</v-btn>
        <v-btn color="primary" @click="saveType">Сохранить</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <v-dialog v-model="floorDialog" max-width="360">
    <v-card>
      <v-card-title>Новый этаж</v-card-title>
      <v-card-text>
        <v-text-field v-model.number="floorNumber" type="number" label="Номер этажа" />
        <v-alert v-if="floorError" type="error" variant="tonal">{{ floorError }}</v-alert>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn @click="floorDialog = false">Отмена</v-btn>
        <v-btn color="primary" @click="saveFloor">Сохранить</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <ConfirmDialog v-model="confirm" :text="deleteInfo.text" @confirm="remove" />
</template>
