<template>
  <div class="min-h-screen bg-muted">
    <!-- Navbar -->
    <header class="bg-card border-b sticky top-0 z-10">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        <!-- Logo + Nav -->
        <div class="flex items-center gap-6">
          <span class="font-semibold text-sm">Rene Backoffice</span>
          <nav class="flex items-center gap-1">
            <RouterLink
              to="/customers"
              class="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors"
              :class="$route.path.startsWith('/customers')
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted'"
            >
              <Users class="h-4 w-4" />
              Clients
            </RouterLink>
            <RouterLink
              to="/products"
              class="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors"
              :class="$route.path.startsWith('/products')
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted'"
            >
              <Package class="h-4 w-4" />
              Produits
            </RouterLink>
            <RouterLink
              to="/sales"
              class="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors"
              :class="$route.path.startsWith('/sales')
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted'"
            >
              <ShoppingCart class="h-4 w-4" />
              Ventes
            </RouterLink>
            <RouterLink
              to="/groups"
              class="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors"
              :class="$route.path.startsWith('/groups')
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted'"
            >
              <UsersRound class="h-4 w-4" />
              Groupes
            </RouterLink>
          </nav>
        </div>

        <!-- User + Logout -->
        <div class="flex items-center gap-3">
          <span class="text-sm text-muted-foreground">{{ authStore.user?.name || authStore.user?.email }}</span>
          <button
            @click="handleLogout"
            class="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5"
          >
            <LogOut class="h-4 w-4" />
            Déconnexion
          </button>
        </div>
      </div>
    </header>

    <!-- Page content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <slot />
    </main>

    <!-- Footer anniversaire -->
    <footer class="mt-auto border-t">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col items-center gap-3">
        <!-- Bougies animées -->
        <div class="flex items-end gap-1.5">
          <span v-for="(c, i) in candles" :key="i"
            class="flex flex-col items-center"
            :style="{ animationDelay: `${i * 0.15}s` }"
          >
            <span class="text-lg animate-flicker" :style="{ animationDelay: `${i * 0.2}s` }">🕯</span>
            <span class="block w-2 rounded-sm" :class="c.color" style="height:14px"></span>
          </span>
        </div>

        <!-- Message principal -->
        <div class="text-center space-y-1">
          <p class="text-base font-bold tracking-wide animate-pulse">
            🎂 Joyeux Anniversaire, <span class="text-primary">René le Marcheur</span> ! 🎂
          </p>
          <p class="text-sm text-muted-foreground">
            Avec tout notre amour — <span class="font-medium text-foreground">Yao</span> &amp; <span class="font-medium text-foreground">Hussein</span> ❤️
          </p>
        </div>

        <!-- Confettis texte -->
        <p class="text-xs text-muted-foreground tracking-widest uppercase">
          ✨ Que cette année soit remplie de succès ✨
        </p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { Users, Package, ShoppingCart, UsersRound, LogOut } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const router = useRouter()

const candles = [
  { color: 'bg-red-400' },
  { color: 'bg-yellow-400' },
  { color: 'bg-green-400' },
  { color: 'bg-blue-400' },
  { color: 'bg-purple-400' },
  { color: 'bg-pink-400' },
  { color: 'bg-orange-400' },
]

async function handleLogout() {
  await authStore.logout()
  router.push({ name: 'Login' })
}
</script>
