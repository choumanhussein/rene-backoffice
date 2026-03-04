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
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { Users, Package, ShoppingCart, LogOut } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const router = useRouter()

async function handleLogout() {
  await authStore.logout()
  router.push({ name: 'Login' })
}
</script>
