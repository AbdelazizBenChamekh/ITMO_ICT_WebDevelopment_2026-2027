<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { errorText } from '@/api/http'

const auth = useAuthStore()
const router = useRouter()
const username = ref('')
const email = ref('')
const password = ref('')
const password2 = ref('')
const loading = ref(false)
const error = ref('')

async function submit() {
  error.value = ''
  if (password.value !== password2.value) {
    error.value = 'Пароли не совпадают'
    return
  }
  loading.value = true
  try {
    await auth.register(username.value, password.value, email.value)
    router.push('/')
  } catch (e) {
    error.value = errorText(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <v-row justify="center" class="mt-8">
    <v-col cols="12" sm="8" md="5" lg="4">
      <v-card class="pa-4">
        <v-card-title>Регистрация</v-card-title>
        <v-card-text>
          <v-form @submit.prevent="submit">
            <v-text-field v-model="username" label="Логин" required />
            <v-text-field v-model="email" label="E-mail" type="email" />
            <v-text-field v-model="password" label="Пароль" type="password" required />
            <v-text-field v-model="password2" label="Повторите пароль" type="password" required />
            <v-alert v-if="error" type="error" variant="tonal" class="mb-4">{{ error }}</v-alert>
            <v-btn type="submit" color="primary" block :loading="loading">Зарегистрироваться</v-btn>
          </v-form>
        </v-card-text>
        <v-card-actions class="justify-center">
          <router-link to="/login">Уже есть учётная запись</router-link>
        </v-card-actions>
      </v-card>
    </v-col>
  </v-row>
</template>
