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
            <RouterLink
              to="/messages"
              class="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors"
              :class="$route.path.startsWith('/messages')
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted'"
            >
              <Mail class="h-4 w-4" />
              Messages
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
    <footer class="mt-auto border-t bg-gradient-to-r from-violet-50 via-pink-50 to-yellow-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div class="flex flex-col md:flex-row items-center gap-6">

          <!-- Photo de Rene -->
          <div class="relative shrink-0">
            <div class="absolute inset-0 rounded-full bg-gradient-to-br from-pink-400 via-yellow-400 to-purple-500 blur-md opacity-60 scale-110"></div>
            <img
              src="/rene.png"
              alt="René le Marcheur"
              class="relative w-24 h-24 rounded-full object-cover border-4 border-white shadow-xl"
            />
            <span class="absolute -bottom-1 -right-1 text-2xl animate-bounce">🎂</span>
          </div>

          <!-- Message -->
          <div class="flex-1 text-center md:text-left space-y-2">
            <p class="text-xl font-black tracking-tight">
              Joyeux Anniversaire
              <span class="bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500 bg-clip-text text-transparent">
                René le Marcheur
              </span>
              ! 🎉
            </p>
            <p class="text-sm text-gray-600 leading-relaxed">
              T'as encore survécu une autre année sans te perdre en chemin 🗺️💀<br class="hidden md:block" />
              On t'aime quand même (un peu) — <span class="font-bold text-gray-800">Yao</span> &amp; <span class="font-bold text-gray-800">Hussein</span> 🤝
            </p>
            <div class="flex flex-wrap justify-center md:justify-start gap-2 pt-1">
              <span class="text-xs px-2 py-0.5 rounded-full bg-pink-100 text-pink-700 font-medium">#LégendeDeLaMarche</span>
              <span class="text-xs px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700 font-medium">#UnAnDePlus</span>
              <span class="text-xs px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 font-medium">#OnTAimePapa</span>
            </div>
          </div>

          <!-- Emojis anim​és -->
          <div class="hidden lg:flex flex-col items-center gap-1 text-2xl">
            <span class="animate-bounce" style="animation-delay:0s">🎊</span>
            <span class="animate-bounce" style="animation-delay:0.2s">🥳</span>
            <span class="animate-bounce" style="animation-delay:0.4s">🎁</span>
            <span class="animate-bounce" style="animation-delay:0.6s">🍾</span>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { Users, Package, ShoppingCart, UsersRound, Mail, LogOut } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const router = useRouter()

async function handleLogout() {
  await authStore.logout()
  router.push({ name: 'Login' })
}
</script>
