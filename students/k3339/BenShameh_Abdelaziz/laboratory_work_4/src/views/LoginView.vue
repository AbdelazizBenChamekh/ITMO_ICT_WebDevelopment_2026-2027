<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { errorText } from '@/api/http'

const auth = useAuthStore()
const router = useRouter()
const username = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')

async function submit() {
  loading.value = true
  error.value = ''
  try {
    await auth.login(username.value, password.value)
    router.push('/')
  } catch (e) {
    error.value = e.response?.status === 400
      ? 'Неверный логин или пароль'
      : errorText(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <v-row justify="center" class="mt-8">
    <v-col cols="12" sm="8" md="5" lg="4">
      <v-card class="pa-4">
        <v-card-title>Вход</v-card-title>
        <v-card-text>
          <v-form @submit.prevent="submit">
            <v-text-field v-model="username" label="Логин" autofocus required />
            <v-text-field v-model="password" label="Пароль" type="password" required />
            <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
            <v-btn type="submit" color="primary" block :loading="loading">Войти</v-btn>
          </v-form>
        </v-card-text>
        <v-card-actions class="justify-center">
          <router-link to="/register">Создать учётную запись</router-link>
        </v-card-actions>
      </v-card>
    </v-col>
  </v-row>
</template>
