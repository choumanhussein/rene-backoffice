<template>
  <AppLayout>
    <div class="space-y-5">
      <!-- Header -->
      <div class="flex items-center justify-between pb-1">
        <div>
          <h1 class="text-2xl font-bold text-slate-900">Groupes</h1>
          <p class="text-sm text-slate-500 mt-1">
            <span v-if="groups.length > 0">{{ meta.from }}–{{ meta.to }} résultats · page {{ meta.current_page }}</span>
            <span v-else-if="!loading">Aucun groupe disponible</span>
          </p>
        </div>
        <button @click="fetchGroups(meta.current_page || 1)"
          class="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition-colors shadow-sm shadow-violet-200/60">
          <RefreshCw :class="['h-4 w-4', loading && 'animate-spin']" />
          Actualiser
        </button>
      </div>

      <!-- Erreur -->
      <div v-if="error" class="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">{{ error }}</div>

      <!-- Table -->
      <div class="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div v-if="loading" class="divide-y divide-slate-100">
          <div v-for="n in 6" :key="n" class="h-12 px-5 flex items-center gap-4">
            <div class="h-3 w-8 bg-slate-100 rounded animate-pulse" />
            <div class="h-3 w-40 bg-slate-100 rounded animate-pulse" />
            <div class="h-3 w-28 bg-slate-100 rounded animate-pulse ml-auto" />
          </div>
        </div>

        <div v-else-if="groups.length === 0" class="flex flex-col items-center justify-center py-16 text-center gap-3">
          <UsersRound class="h-10 w-10 text-slate-300" />
          <p class="text-sm font-semibold text-slate-500">Aucun groupe pour le moment</p>
          <p class="text-xs text-slate-400">Les données apparaîtront ici dès qu'elles seront disponibles.</p>
        </div>

        <table v-else class="w-full text-sm">
          <thead>
            <tr class="bg-slate-900 border-b border-slate-700">
              <th class="text-left text-[11px] uppercase tracking-wider font-semibold text-slate-400 px-5 py-3.5 w-14">#</th>
              <th class="text-left text-[11px] uppercase tracking-wider font-semibold text-slate-400 px-5 py-3.5">Nom</th>
              <th class="text-left text-[11px] uppercase tracking-wider font-semibold text-slate-400 px-5 py-3.5">Créé le</th>
              <th class="text-left text-[11px] uppercase tracking-wider font-semibold text-slate-400 px-5 py-3.5">Modifié le</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="group in groups" :key="group.id" class="hover:bg-violet-50/60 transition-colors">
              <td class="px-5 py-3.5 font-mono text-xs text-slate-400 tabular-nums">{{ group.id }}</td>
              <td class="px-5 py-3.5 font-semibold text-slate-900">{{ group.name ?? '—' }}</td>
              <td class="px-5 py-3.5 text-slate-500 whitespace-nowrap">{{ formatDate(group.created_at) }}</td>
              <td class="px-5 py-3.5 text-slate-500 whitespace-nowrap">{{ formatDate(group.updated_at) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div v-if="links.prev || links.next" class="flex items-center justify-between">
        <span class="text-sm text-slate-500">
          Page <span class="font-semibold text-slate-700">{{ meta.current_page }}</span>
          &nbsp;·&nbsp; {{ meta.from }}–{{ meta.to }} résultats
        </span>
        <div class="flex gap-2">
          <button :disabled="!links.prev" @click="fetchGroups(meta.current_page - 1)"
            class="h-9 px-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm">
            <ChevronLeft class="h-4 w-4" /> Précédent
          </button>
          <button :disabled="!links.next" @click="fetchGroups(meta.current_page + 1)"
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
import { RefreshCw, UsersRound, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { groupsApi } from '@/services/api'
import AppLayout from '@/components/AppLayout.vue'

const groups = ref([])
const meta = ref({})
const links = ref({})
const loading = ref(false)
const error = ref(null)

function formatDate(dateStr) {
  if (!dateStr) return '—'
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(dateStr))
}

async function fetchGroups(page = 1) {
  loading.value = true
  error.value = null
  try {
    const { data } = await groupsApi.list(page)
    groups.value = data.data ?? []
    meta.value = data.meta ?? {}
    links.value = data.links ?? {}
  } catch (err) {
    error.value = err.response?.data?.message || 'Erreur lors du chargement des groupes.'
  } finally {
    loading.value = false
  }
}

onMounted(() => fetchGroups())
</script>
