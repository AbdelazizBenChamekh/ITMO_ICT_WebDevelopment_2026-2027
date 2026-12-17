import { defineStore } from 'pinia'
import { http } from '@/api/http'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('token') || '',
    user: null
  }),
  getters: {
    isAuthenticated: state => !!state.token
  },
  actions: {
    async login(username, password) {
      const { data } = await http.post('/auth/token/login/', { username, password })
      this.token = data.auth_token
      localStorage.setItem('token', this.token)
      await this.fetchUser()
    },
    async register(username, password, email) {
      await http.post('/auth/users/', { username, password, email })
      await this.login(username, password)
    },
    async fetchUser() {
      const { data } = await http.get('/auth/users/me/')
      this.user = data
    },
    async updateProfile(payload) {
      const { data } = await http.patch('/auth/users/me/', payload)
      this.user = data
    },
    async changePassword(current_password, new_password) {
      await http.post('/auth/users/set_password/', { current_password, new_password })
    },
    async logout() {
      try {
        await http.post('/auth/token/logout/')
      } catch (e) {
        // токен мог уже устареть — всё равно выходим
      }
      this.token = ''
      this.user = null
      localStorage.removeItem('token')
    }
  }
})
