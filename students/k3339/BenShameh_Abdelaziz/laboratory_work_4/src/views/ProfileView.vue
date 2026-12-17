<script setup>
import { ref, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useNotifyStore } from '@/stores/notify'
import { errorText } from '@/api/http'

const auth = useAuthStore()
const notify = useNotifyStore()

const username = ref('')
const email = ref('')
watch(() => auth.user, u => {
  if (u) {
    username.value = u.username
    email.value = u.email || ''
  }
}, { immediate: true })

const current = ref('')
const next = ref('')
const next2 = ref('')
const profileError = ref('')
const passwordError = ref('')

async function saveProfile() {
  profileError.value = ''
  try {
    await auth.updateProfile({ username: username.value, email: email.value })
    notify.ok('Данные сохранены')
  } catch (e) {
    profileError.value = errorText(e)
  }
}

async function savePassword() {
  passwordError.value = ''
  if (next.value !== next2.value) {
    passwordError.value = 'Новые пароли не совпадают'
    return
  }
  try {
    await auth.changePassword(current.value, next.value)
    current.value = next.value = next2.value = ''
    notify.ok('Пароль изменён')
  } catch (e) {
    passwordError.value = errorText(e)
  }
}
</script>

<template>
  <h1 class="text-h5 mb-4">Профиль</h1>
  <v-row>
    <v-col cols="12" md="6">
      <v-card class="pa-4">
        <v-card-title>Учётные данные</v-card-title>
        <v-card-text>
          <v-form @submit.prevent="saveProfile">
            <v-text-field v-model="username" label="Логин" required />
            <v-text-field v-model="email" label="E-mail" type="email" />
            <v-alert v-if="profileError" type="error" variant="tonal" class="mb-4">{{ profileError }}</v-alert>
            <v-btn type="submit" color="primary">Сохранить</v-btn>
          </v-form>
        </v-card-text>
      </v-card>
    </v-col>
    <v-col cols="12" md="6">
      <v-card class="pa-4">
        <v-card-title>Смена пароля</v-card-title>
        <v-card-text>
          <v-form @submit.prevent="savePassword">
            <v-text-field v-model="current" label="Текущий пароль" type="password" required />
            <v-text-field v-model="next" label="Новый пароль" type="password" required />
            <v-text-field v-model="next2" label="Повторите новый пароль" type="password" required />
            <v-alert v-if="passwordError" type="error" variant="tonal" class="mb-4">{{ passwordError }}</v-alert>
            <v-btn type="submit" color="primary">Изменить пароль</v-btn>
          </v-form>
        </v-card-text>
      </v-card>
    </v-col>
  </v-row>
</template>
