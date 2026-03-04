<template>
  <div class="flex h-screen bg-[#0f0f11] overflow-hidden">

    <!-- ═══════════════════ SIDEBAR ═══════════════════ -->
    <aside class="w-60 shrink-0 flex flex-col bg-[#111113] border-r border-white/[0.06] h-full animate-slide-in">

      <!-- Branding -->
      <div class="px-5 pt-6 pb-3">
        <div class="flex items-center gap-2.5">
          <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-700 flex items-center justify-center shrink-0 shadow-lg shadow-violet-500/30">
            <LayoutDashboard class="h-4 w-4 text-white" />
          </div>
          <div>
            <p class="text-sm font-semibold text-white leading-tight">René Backoffice</p>
            <p class="text-[10px] text-slate-500 leading-tight">Administration</p>
          </div>
        </div>
      </div>

      <!-- Separator -->
      <div class="mx-5 border-t border-white/[0.05] my-2" />

      <!-- Nav links -->
      <nav class="flex-1 px-3 space-y-0.5 overflow-y-auto py-1">
        <p class="px-2 mb-2 text-[9px] uppercase tracking-widest font-semibold text-slate-600">Menu</p>
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="group flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150"
          :class="$route.path.startsWith(item.to)
            ? 'bg-white/10 text-white shadow-sm'
            : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'"
        >
          <component
            :is="item.icon"
            class="h-4 w-4 shrink-0 transition-colors"
            :class="$route.path.startsWith(item.to)
              ? 'text-violet-400'
              : 'text-slate-500 group-hover:text-slate-300'"
          />
          <span class="flex-1">{{ item.label }}</span>
          <span
            v-if="$route.path.startsWith(item.to)"
            class="w-1.5 h-1.5 rounded-full bg-violet-400 shrink-0"
          />
        </RouterLink>
      </nav>

      <!-- Separator -->
      <div class="mx-5 border-t border-white/[0.05] mt-2" />

      <!-- René card -->
      <div class="px-4 pt-3 pb-2">
        <div class="rounded-xl bg-gradient-to-br from-violet-500/20 via-pink-500/10 to-transparent border border-violet-500/20 p-3">
          <div class="flex items-center gap-2.5">
            <div class="relative shrink-0">
              <img
                src="/rene.png"
                alt="René"
                class="w-9 h-9 rounded-full object-cover border-2 border-violet-400/50 shadow-lg"
              />
              <span class="absolute -bottom-0.5 -right-0.5 text-xs leading-none">🎂</span>
            </div>
            <div class="min-w-0">
              <p class="text-xs font-semibold text-white truncate">René le Marcheur</p>
              <p class="text-[10px] text-slate-400 truncate">Joyeux anniversaire 🎉</p>
            </div>
          </div>
        </div>
      </div>

      <!-- User + Logout -->
      <div class="px-4 pb-5 pt-2 flex items-center justify-between">
        <div class="flex items-center gap-2 min-w-0">
          <div class="w-6 h-6 rounded-full bg-slate-700 flex items-center justify-center shrink-0">
            <User class="h-3 w-3 text-slate-300" />
          </div>
          <span class="text-xs text-slate-400 truncate">{{ authStore.user?.name || authStore.user?.email }}</span>
        </div>
        <button
          @click="handleLogout"
          title="Déconnexion"
          class="p-1.5 rounded-md text-slate-500 hover:text-white hover:bg-white/10 transition-all duration-150 shrink-0"
        >
          <LogOut class="h-3.5 w-3.5" />
        </button>
      </div>
    </aside>

    <!-- ═══════════════════ MAIN ═══════════════════ -->
    <div class="flex-1 flex flex-col min-w-0 bg-[#f6f7f9]">

      <!-- Topbar -->
      <header class="h-14 shrink-0 bg-white border-b border-gray-200/80 flex items-center px-6 gap-3 shadow-sm">
        <!-- Breadcrumb -->
        <div class="flex items-center gap-2 text-sm">
          <span class="text-gray-400 font-medium">Backoffice</span>
          <ChevronRight class="h-3.5 w-3.5 text-gray-300" />
          <span class="font-semibold text-gray-800">{{ currentPageLabel }}</span>
        </div>
        <div class="flex-1" />
        <span class="text-xs text-gray-400 hidden sm:block capitalize">{{ currentDate }}</span>
      </header>

      <!-- Scrollable content -->
      <main class="flex-1 overflow-y-auto">
        <div class="px-6 py-6">
          <Transition name="page" mode="out-in">
            <slot :key="$route.path" />
          </Transition>
        </div>

        <!-- Footer anniversaire -->
        <footer class="mx-6 mb-6 rounded-2xl bg-gradient-to-r from-violet-50 via-pink-50 to-yellow-50 border border-pink-100 shadow-sm">
          <div class="px-6 py-5">
            <div class="flex flex-col md:flex-row items-center gap-5">
              <div class="relative shrink-0">
                <div class="absolute inset-0 rounded-full bg-gradient-to-br from-pink-400 via-yellow-400 to-purple-500 blur-md opacity-50 scale-110"></div>
                <img
                  src="/rene.png"
                  alt="René le Marcheur"
                  class="relative w-20 h-20 rounded-full object-cover border-4 border-white shadow-xl"
                />
                <span class="absolute -bottom-1 -right-1 text-xl animate-bounce">🎂</span>
              </div>
              <div class="flex-1 text-center md:text-left space-y-1.5">
                <p class="text-lg font-black tracking-tight">
                  Joyeux Anniversaire
                  <span class="bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500 bg-clip-text text-transparent">René le Marcheur</span>
                  ! 🎉
                </p>
                <p class="text-sm text-gray-500 leading-relaxed">
                  T'as encore survécu une autre année sans te perdre en chemin 🗺️💀<br class="hidden md:block" />
                  On t'aime quand même (un peu) —
                  <span class="font-bold text-gray-700">Hussein</span> &amp;
                  <span class="font-bold text-gray-700">Yao</span> 🤝
                </p>
                <div class="flex flex-wrap justify-center md:justify-start gap-1.5 pt-0.5">
                  <span class="text-[11px] px-2 py-0.5 rounded-full bg-pink-100 text-pink-700 font-medium">#LégendeDeLaMarche</span>
                  <span class="text-[11px] px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700 font-medium">#UnAnDePlus</span>
                  <span class="text-[11px] px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 font-medium">#OnTAimePapa</span>
                </div>
              </div>
              <div class="hidden lg:flex flex-col items-center gap-1 text-xl">
                <span class="animate-bounce" style="animation-delay:0s">🎊</span>
                <span class="animate-bounce" style="animation-delay:0.2s">🥳</span>
                <span class="animate-bounce" style="animation-delay:0.4s">🎁</span>
                <span class="animate-bounce" style="animation-delay:0.6s">🍾</span>
              </div>
            </div>
          </div>
        </footer>
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { Users, Package, ShoppingCart, UsersRound, Mail, LogOut, LayoutDashboard, ChevronRight, User } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const router    = useRouter()
const route     = useRoute()

const navItems = [
  { to: '/customers', label: 'Clients',  icon: Users },
  { to: '/products',  label: 'Produits', icon: Package },
  { to: '/sales',     label: 'Ventes',   icon: ShoppingCart },
  { to: '/groups',    label: 'Groupes',  icon: UsersRound },
  { to: '/messages',  label: 'Messages', icon: Mail },
]

const currentPageLabel = computed(() => {
  const match = navItems.find(n => route.path.startsWith(n.to))
  return match?.label ?? 'Dashboard'
})

const currentDate = computed(() =>
  new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long', day: '2-digit', month: 'long', year: 'numeric',
  }).format(new Date())
)

async function handleLogout() {
  await authStore.logout()
  router.push({ name: 'Login' })
}
</script>

<style scoped>
/* Page transition */
.page-enter-active,
.page-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}
.page-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.page-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
