<template>
  <AppLayout>
    <div class="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">

      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold">Messages</h1>
          <p v-if="meta" class="text-sm text-muted-foreground mt-0.5">
            {{ meta.from }}–{{ meta.to }} affichés
          </p>
        </div>
        <button
          @click="load(meta?.current_page ?? 1)"
          :disabled="loading"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-sm font-medium hover:bg-muted transition-colors disabled:opacity-50"
        >
          <RefreshCw class="h-4 w-4" :class="{ 'animate-spin': loading }" />
          Actualiser
        </button>
      </div>

      <!-- Error -->
      <div v-if="error" class="rounded-md bg-destructive/10 border border-destructive/30 p-4 text-sm text-destructive">
        {{ error }}
      </div>

      <!-- Table -->
      <div class="rounded-lg border bg-card shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead class="bg-muted/50">
              <tr>
                <th class="px-4 py-3 text-left font-semibold text-muted-foreground w-12">#</th>
                <th class="px-4 py-3 text-left font-semibold text-muted-foreground min-w-[160px]">Titre</th>
                <th class="px-4 py-3 text-left font-semibold text-muted-foreground min-w-[240px]">Contenu</th>
                <th class="px-4 py-3 text-left font-semibold text-muted-foreground">Canaux</th>
                <th class="px-4 py-3 text-left font-semibold text-muted-foreground">Groupes</th>
                <th class="px-4 py-3 text-left font-semibold text-muted-foreground min-w-[140px]">Date d'envoi</th>
              </tr>
            </thead>
            <tbody>
              <!-- Skeleton -->
              <template v-if="loading">
                <tr v-for="n in 8" :key="`sk-${n}`" class="border-t">
                  <td v-for="c in 6" :key="c" class="px-4 py-3">
                    <div class="h-4 bg-muted rounded animate-pulse" :style="{ width: c === 3 ? '80%' : c === 2 ? '60%' : '40%' }"></div>
                  </td>
                </tr>
              </template>

              <!-- Empty -->
              <tr v-else-if="messages.length === 0">
                <td colspan="6" class="px-4 py-16 text-center">
                  <div class="flex flex-col items-center gap-3 text-muted-foreground">
                    <Mail class="h-12 w-12 opacity-30" />
                    <p class="text-base font-medium">Aucun message</p>
                  </div>
                </td>
              </tr>

              <!-- Rows -->
              <template v-else>
              <tr
                v-for="msg in messages"
                :key="msg.id"
                class="border-t hover:bg-muted/30 transition-colors"
              >
                <td class="px-4 py-3 font-mono text-xs text-muted-foreground">{{ msg.id }}</td>
                <td class="px-4 py-3 font-medium">{{ msg.title }}</td>
                <td class="px-4 py-3 text-muted-foreground">
                  <span class="line-clamp-2">{{ msg.content }}</span>
                </td>
                <td class="px-4 py-3">
                  <div class="flex flex-wrap gap-1">
                    <template v-if="msg.channels?.length">
                      <span
                        v-for="ch in msg.channels"
                        :key="ch"
                        class="inline-flex text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-medium"
                      >{{ ch }}</span>
                    </template>
                    <span v-else class="text-xs text-muted-foreground">—</span>
                  </div>
                </td>
                <td class="px-4 py-3">
                  <div class="flex flex-wrap gap-1">
                    <template v-if="msg.groups?.length">
                      <span
                        v-for="gr in msg.groups"
                        :key="gr"
                        class="inline-flex text-xs px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 font-medium"
                      >{{ gr }}</span>
                    </template>
                    <span v-else class="text-xs text-muted-foreground">—</span>
                  </div>
                </td>
                <td class="px-4 py-3 text-sm text-muted-foreground whitespace-nowrap">{{ formatDate(msg.send_at) }}</td>
              </tr>
              </template>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Pagination -->
      <div v-if="links" class="flex items-center justify-between">
        <button
          @click="load(meta.current_page - 1)"
          :disabled="!links.prev || loading"
          class="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border text-sm font-medium hover:bg-muted transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ChevronLeft class="h-4 w-4" />
          Précédent
        </button>
        <span class="text-sm text-muted-foreground">Page {{ meta?.current_page }}</span>
        <button
          @click="load(meta.current_page + 1)"
          :disabled="!links.next || loading"
          class="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border text-sm font-medium hover:bg-muted transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Suivant
          <ChevronRight class="h-4 w-4" />
        </button>
      </div>
    </div>
  </AppLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Mail, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import AppLayout from '@/components/AppLayout.vue'
import { messagesApi } from '@/services/api'

const messages = ref([])
const links    = ref(null)
const meta     = ref(null)
const loading  = ref(false)
const error    = ref(null)

async function load(page = 1) {
  loading.value = true
  error.value   = null
  try {
    const res      = await messagesApi.list(page)
    messages.value = res.data.data   ?? []
    links.value    = res.data.links  ?? null
    meta.value     = res.data.meta   ?? null
  } catch (e) {
    error.value = e.response?.data?.message ?? 'Erreur lors du chargement des messages.'
  } finally {
    loading.value = false
  }
}

function formatDate(dateStr) {
  if (!dateStr) return '—'
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(dateStr))
}

onMounted(() => load(1))
</script>
