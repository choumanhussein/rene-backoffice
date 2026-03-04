<template>
  <AppLayout>
    <div class="space-y-6">
      <!-- En-tête -->
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-xl font-bold">Produits</h2>
          <p class="text-sm text-muted-foreground mt-0.5">
            {{ meta.from }}–{{ meta.to }} affichés (page {{ meta.current_page }})
          </p>
        </div>
        <button
          @click="fetchProducts(meta.current_page)"
          class="h-9 px-4 bg-primary text-primary-foreground text-sm font-medium rounded-md
                 hover:bg-primary/90 transition-colors flex items-center gap-2"
        >
          <RefreshCw :class="['h-4 w-4', loading && 'animate-spin']" />
          Actualiser
        </button>
      </div>

      <!-- Barre de recherche -->
      <div class="relative">
        <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        <input
          v-model="search"
          type="text"
          placeholder="Rechercher par nom ou description..."
          class="w-full h-10 pl-9 pr-4 rounded-md border border-input bg-background text-sm
                 placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2
                 focus-visible:ring-ring focus-visible:ring-offset-2"
        />
      </div>

      <!-- Erreur -->
      <div
        v-if="error"
        class="bg-destructive/10 text-destructive text-sm rounded-md px-4 py-3 border border-destructive/20"
      >
        {{ error }}
      </div>

      <!-- Table -->
      <div class="bg-card rounded-lg border overflow-hidden">
        <!-- Loading skeleton -->
        <div v-if="loading" class="divide-y">
          <div v-for="n in 8" :key="n" class="h-14 px-6 flex items-center gap-4">
            <div class="h-3 w-8 bg-muted rounded animate-pulse" />
            <div class="h-3 w-36 bg-muted rounded animate-pulse" />
            <div class="h-3 w-64 bg-muted rounded animate-pulse" />
            <div class="h-3 w-20 bg-muted rounded animate-pulse ml-auto" />
          </div>
        </div>

        <!-- Table remplie -->
        <table v-else class="w-full text-sm">
          <thead>
            <tr class="border-b bg-muted/50">
              <th class="text-left font-medium text-muted-foreground px-6 py-3 w-16">#</th>
              <th class="text-left font-medium text-muted-foreground px-6 py-3">Nom</th>
              <th class="text-left font-medium text-muted-foreground px-4 py-3">Description</th>
              <th class="text-right font-medium text-muted-foreground px-6 py-3">Prix</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            <tr
              v-for="product in products"
              :key="product.id"
              class="hover:bg-muted/30 transition-colors"
            >
              <td class="px-6 py-3 font-mono text-muted-foreground text-xs">{{ product.id }}</td>
              <td class="px-6 py-3 font-medium whitespace-nowrap">{{ product.name }}</td>
              <td class="px-4 py-3 text-muted-foreground max-w-xs">
                <span class="line-clamp-2">{{ product.description }}</span>
              </td>
              <td class="px-6 py-3 text-right whitespace-nowrap">
                <span class="font-medium tabular-nums">
                  {{ formatPrice(product.price) }}
                </span>
              </td>
            </tr>

            <tr v-if="products.length === 0">
              <td colspan="4" class="px-6 py-10 text-center text-muted-foreground">
                Aucun produit trouvé.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div v-if="links.prev || links.next" class="flex items-center justify-between text-sm">
        <span class="text-muted-foreground">
          Page {{ meta.current_page }} &nbsp;·&nbsp; {{ meta.from }}–{{ meta.to }} affichés
        </span>
        <div class="flex gap-2">
          <button :disabled="!links.prev" @click="fetchProducts(meta.current_page - 1)" class="h-8 px-3 rounded-md border text-xs font-medium hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
            ← Précédent
          </button>
          <button :disabled="!links.next" @click="fetchProducts(meta.current_page + 1)" class="h-8 px-3 rounded-md border text-xs font-medium hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
            Suivant →
          </button>
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { RefreshCw } from 'lucide-vue-next'
import { productsApi } from '@/services/api'
import AppLayout from '@/components/AppLayout.vue'

const products = ref([])
const meta = ref({})
const links = ref({})
const loading = ref(false)
const error = ref(null)
// const search = ref('') // TODO: activer quand la route de filtre sera disponible

function formatPrice(value) {
  if (value === null || value === undefined) return '—'
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(value)
}

async function fetchProducts(page = 1) {
  loading.value = true
  error.value = null
  try {
    const { data } = await productsApi.list(page)
    products.value = data.data
    meta.value = data.meta
    links.value = data.links
  } catch (err) {
    error.value = err.response?.data?.message || 'Erreur lors du chargement des produits.'
  } finally {
    loading.value = false
  }
}

onMounted(() => fetchProducts())
</script>
