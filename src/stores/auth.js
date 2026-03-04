import { defineStore } from 'pinia'
import { ref } from 'vue'
import { authApi } from '@/services/api'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(JSON.parse(localStorage.getItem('user') || 'null'))
  const loading = ref(false)
  const error = ref(null)

  const isAuthenticated = () => !!user.value

  async function login(email, password) {
    loading.value = true
    error.value = null
    try {
      const { data } = await authApi.login(email, password)
      user.value = data
      localStorage.setItem('user', JSON.stringify(data))
      return true
    } catch (err) {
      error.value =
        err.response?.data?.message ||
        err.response?.data?.errors?.email?.[0] ||
        'Identifiants invalides'
      return false
    } finally {
      loading.value = false
    }
  }

  async function logout() {
    try {
      await authApi.logout()
    } catch (_) {
      // ignore
    } finally {
      user.value = null
      localStorage.removeItem('user')
    }
  }

  return { user, loading, error, isAuthenticated, login, logout }
})
