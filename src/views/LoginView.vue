<template>
  <div class="min-h-screen bg-muted flex items-center justify-center p-4">
    <div class="w-full max-w-md bg-card rounded-lg border shadow-sm p-8 space-y-6">
      <!-- Logo / Titre -->
      <div class="text-center space-y-1">
        <h1 class="text-2xl font-bold tracking-tight">Rene Backoffice</h1>
        <p class="text-sm text-muted-foreground">Connectez-vous à votre compte</p>
      </div>

      <!-- Erreur -->
      <div
        v-if="authStore.error"
        class="bg-destructive/10 text-destructive text-sm rounded-md px-4 py-3 border border-destructive/20"
      >
        {{ authStore.error }}
      </div>

      <!-- Formulaire -->
      <form @submit.prevent="handleLogin" class="space-y-4">
        <div class="space-y-1.5">
          <label for="email" class="text-sm font-medium">Email</label>
          <input
            id="email"
            v-model="form.email"
            type="email"
            placeholder="admin@example.com"
            autocomplete="email"
            required
            class="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm
                   ring-offset-background placeholder:text-muted-foreground
                   focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          />
        </div>

        <div class="space-y-1.5">
          <label for="password" class="text-sm font-medium">Mot de passe</label>
          <input
            id="password"
            v-model="form.password"
            type="password"
            placeholder="••••••••"
            autocomplete="current-password"
            required
            class="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm
                   ring-offset-background placeholder:text-muted-foreground
                   focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          />
        </div>

        <button
          type="submit"
          :disabled="authStore.loading"
          class="w-full h-10 bg-primary text-primary-foreground text-sm font-medium rounded-md
                 hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <span v-if="authStore.loading" class="flex items-center justify-center gap-2">
            <LoaderCircle class="h-4 w-4 animate-spin" />
            Connexion...
          </span>
          <span v-else>Se connecter</span>
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import { LoaderCircle } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const router = useRouter()

const form = reactive({ email: '', password: '' })

async function handleLogin() {
  const ok = await authStore.login(form.email, form.password)
  if (ok) {
    router.push({ name: 'Customers' })
  }
}
</script>
