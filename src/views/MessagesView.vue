<template>
  <AppLayout>
    <div class="space-y-6">

      <!-- Header -->
      <div class="flex items-center justify-between pb-1">
        <div>
          <h1 class="text-2xl font-bold text-slate-900">Messages</h1>
          <p v-if="meta" class="text-sm text-slate-500 mt-1">{{ meta.from }}–{{ meta.to }} résultats · page {{ meta.current_page }}</p>
        </div>
        <button @click="load(meta?.current_page ?? 1)" :disabled="loading"
          class="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition-colors shadow-sm shadow-violet-200/60 disabled:opacity-60">
          <RefreshCw class="h-4 w-4" :class="{ 'animate-spin': loading }" />
          Actualiser
        </button>
      </div>

      <!-- Error -->
      <div v-if="error" class="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">{{ error }}</div>

      <!-- Table -->
      <div class="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead>
              <tr class="bg-slate-900 border-b border-slate-700">
                <th class="text-left text-[11px] uppercase tracking-wider font-semibold text-slate-400 px-5 py-3.5 w-14">#</th>
                <th class="text-left text-[11px] uppercase tracking-wider font-semibold text-slate-400 px-5 py-3.5 min-w-[160px]">Titre</th>
                <th class="text-left text-[11px] uppercase tracking-wider font-semibold text-slate-400 px-5 py-3.5 min-w-[220px]">Contenu</th>
                <th class="text-left text-[11px] uppercase tracking-wider font-semibold text-slate-400 px-5 py-3.5">Canaux</th>
                <th class="text-left text-[11px] uppercase tracking-wider font-semibold text-slate-400 px-5 py-3.5">Groupes</th>
                <th class="text-left text-[11px] uppercase tracking-wider font-semibold text-slate-400 px-5 py-3.5 min-w-[140px]">Date d'envoi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <template v-if="loading">
                <tr v-for="n in 8" :key="`sk-${n}`">
                  <td v-for="c in 6" :key="c" class="px-5 py-3.5">
                    <div class="h-4 bg-slate-100 rounded animate-pulse" :style="{ width: c === 3 ? '80%' : c === 2 ? '60%' : '40%' }"></div>
                  </td>
                </tr>
              </template>

              <tr v-else-if="messages.length === 0">
                <td colspan="6" class="px-5 py-16 text-center">
                  <div class="flex flex-col items-center gap-3 text-slate-400">
                    <Mail class="h-12 w-12 opacity-30" />
                    <p class="text-base font-medium">Aucun message</p>
                  </div>
                </td>
              </tr>

              <template v-else>
                <tr v-for="msg in messages" :key="msg.id" class="hover:bg-violet-50/60 transition-colors">
                  <td class="px-5 py-3.5 font-mono text-xs text-slate-400 tabular-nums">{{ msg.id }}</td>
                  <td class="px-5 py-3.5 font-semibold text-slate-900">{{ msg.title }}</td>
                  <td class="px-5 py-3.5 text-slate-500">
                    <span class="line-clamp-2">{{ msg.content }}</span>
                  </td>
                  <td class="px-5 py-3.5">
                    <div class="flex flex-wrap gap-1">
                      <template v-if="msg.channels?.length">
                        <span v-for="ch in msg.channels" :key="ch"
                          class="inline-flex text-[11px] px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-semibold border border-blue-200">
                          {{ ch }}
                        </span>
                      </template>
                      <span v-else class="text-xs text-slate-400">—</span>
                    </div>
                  </td>
                  <td class="px-5 py-3.5">
                    <div class="flex flex-wrap gap-1">
                      <template v-if="msg.groups?.length">
                        <span v-for="gr in msg.groups" :key="gr"
                          class="inline-flex text-[11px] px-2 py-0.5 rounded-md bg-violet-50 text-violet-700 font-semibold border border-violet-200">
                          {{ gr }}
                        </span>
                      </template>
                      <span v-else class="text-xs text-slate-400">—</span>
                    </div>
                  </td>
                  <td class="px-5 py-3.5 text-sm text-slate-500 whitespace-nowrap">{{ formatDate(msg.send_at) }}</td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Pagination -->
      <div v-if="links" class="flex items-center justify-between">
        <span class="text-sm text-slate-500">
          Page <span class="font-semibold text-slate-700">{{ meta?.current_page }}</span>
          &nbsp;·&nbsp; {{ meta?.from }}–{{ meta?.to }} résultats
        </span>
        <div class="flex gap-2">
          <button @click="load(meta.current_page - 1)" :disabled="!links.prev || loading"
            class="h-9 px-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm">
            <ChevronLeft class="h-4 w-4" /> Précédent
          </button>
          <button @click="load(meta.current_page + 1)" :disabled="!links.next || loading"
            class="h-9 px-4 inline-flex items-center gap-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-sm font-semibold text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm">
            Suivant <ChevronRight class="h-4 w-4" />
          </button>
        </div>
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
