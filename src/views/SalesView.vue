<template>
  <AppLayout>
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex items-center justify-between pb-1">
        <div>
          <h1 class="text-2xl font-bold text-slate-900">Ventes</h1>
          <p class="text-sm text-slate-500 mt-1">{{ meta.from }}–{{ meta.to }} résultats · page {{ meta.current_page }}</p>
        </div>
        <button @click="fetchSales(meta.current_page)"
          class="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold transition-colors shadow-sm shadow-violet-200/60">
          <RefreshCw :class="['h-4 w-4', loading && 'animate-spin']" />
          Actualiser
        </button>
      </div>

      <!-- TODO: décommenter quand la route de filtre sera disponible côté API
      <div class="relative">
        <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        <input
          v-model="search"
          type="text"
          placeholder="Rechercher par client ou produit..."
          class="w-full h-10 pl-9 pr-4 rounded-md border border-input bg-background text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        />
      </div>
      -->

      <!-- Erreur -->
      <div v-if="error" class="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">{{ error }}</div>

      <!-- Table -->
      <div class="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div v-if="loading" class="divide-y divide-slate-100">
          <div v-for="n in 8" :key="n" class="h-12 px-5 flex items-center gap-4">
            <div class="h-3 w-8 bg-slate-100 rounded animate-pulse" />
            <div class="h-3 w-32 bg-slate-100 rounded animate-pulse" />
            <div class="h-3 w-32 bg-slate-100 rounded animate-pulse" />
            <div class="h-3 w-24 bg-slate-100 rounded animate-pulse" />
            <div class="h-3 w-20 bg-slate-100 rounded animate-pulse ml-auto" />
          </div>
        </div>

        <table v-else class="w-full text-sm">
          <thead>
            <tr class="bg-slate-900 border-b border-slate-700">
              <th class="text-left text-[11px] uppercase tracking-wider font-semibold text-slate-400 px-5 py-3.5 w-14">#</th>
              <th class="text-left text-[11px] uppercase tracking-wider font-semibold text-slate-400 px-5 py-3.5">Client</th>
              <th class="text-left text-[11px] uppercase tracking-wider font-semibold text-slate-400 px-5 py-3.5">Produit</th>
              <th class="text-left text-[11px] uppercase tracking-wider font-semibold text-slate-400 px-5 py-3.5">Date</th>
              <th class="text-right text-[11px] uppercase tracking-wider font-semibold text-slate-400 px-5 py-3.5">Montant</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-if="sales.length === 0">
              <td colspan="5" class="px-5 py-14 text-center text-slate-400">Aucune vente trouvée.</td>
            </tr>
            <tr v-for="sale in sales" :key="sale.id" class="hover:bg-violet-50/60 transition-colors">
              <td class="px-5 py-3.5 font-mono text-xs text-slate-400 tabular-nums">{{ sale.id }}</td>
              <td class="px-5 py-3.5 font-semibold text-slate-900">{{ sale.customer?.name ?? '—' }}</td>
              <td class="px-5 py-3.5 text-slate-600">{{ sale.product?.name ?? '—' }}</td>
              <td class="px-5 py-3.5 text-slate-500 whitespace-nowrap">{{ formatDate(sale.date) }}</td>
              <td class="px-5 py-3.5 text-right">
                <span class="font-bold tabular-nums text-emerald-700">{{ formatAmount(sale.amount) }}</span>
              </td>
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
          <button :disabled="!links.prev" @click="fetchSales(meta.current_page - 1)"
            class="h-9 px-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm">
            <ChevronLeft class="h-4 w-4" /> Précédent
          </button>
          <button :disabled="!links.next" @click="fetchSales(meta.current_page + 1)"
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
import { RefreshCw, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { salesApi } from '@/services/api'
import AppLayout from '@/components/AppLayout.vue'

const sales = ref([])
const meta = ref({})
const links = ref({})
const loading = ref(false)
const error = ref(null)
// const search = ref('') // TODO: activer quand la route de filtre sera disponible

function formatDate(dateStr) {
  if (!dateStr) return '—'
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(dateStr))
}

function formatAmount(value) {
  if (value === null || value === undefined) return '—'
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(value)
}

async function fetchSales(page = 1) {
  loading.value = true
  error.value = null
  try {
    const { data } = await salesApi.list(page)
    sales.value = data.data
    meta.value = data.meta
    links.value = data.links
  } catch (err) {
    error.value = err.response?.data?.message || 'Erreur lors du chargement des ventes.'
  } finally {
    loading.value = false
  }
}

onMounted(() => fetchSales())
</script>
