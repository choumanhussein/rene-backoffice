<template>
  <AppLayout>
    <div class="space-y-6">
      <!-- En-tete -->
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-xl font-bold">Clients</h2>
          <p class="text-sm text-muted-foreground mt-0.5">
            {{ meta.from }}–{{ meta.to }} affichés (page {{ meta.current_page }})
          </p>
        </div>
        <button
          @click="fetchCustomers(meta.current_page)"
          class="h-9 px-4 bg-primary text-primary-foreground text-sm font-medium rounded-md hover:bg-primary/90 transition-colors flex items-center gap-2"
        >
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
          placeholder="Rechercher par nom, email, téléphone ou pays..."
          class="w-full h-10 pl-9 pr-4 rounded-md border border-input bg-background text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        />
      </div>
      -->

      <!-- Erreur -->
      <div v-if="error" class="bg-destructive/10 text-destructive text-sm rounded-md px-4 py-3 border border-destructive/20">
        {{ error }}
      </div>

      <!-- Table -->
      <div class="bg-card rounded-lg border overflow-hidden">
        <div v-if="loading" class="divide-y">
          <div v-for="n in 8" :key="n" class="h-12 px-6 flex items-center gap-4">
            <div class="h-3 w-8 bg-muted rounded animate-pulse" />
            <div class="h-3 w-36 bg-muted rounded animate-pulse" />
            <div class="h-3 w-40 bg-muted rounded animate-pulse" />
            <div class="h-3 w-28 bg-muted rounded animate-pulse" />
            <div class="h-3 w-20 bg-muted rounded animate-pulse ml-auto" />
          </div>
        </div>

        <table v-else class="w-full text-sm">
          <thead>
            <tr class="border-b bg-muted/50">
              <th class="text-left font-medium text-muted-foreground px-6 py-3 w-16">#</th>
              <th class="text-left font-medium text-muted-foreground px-6 py-3">Nom</th>
              <th class="text-left font-medium text-muted-foreground px-4 py-3">Email</th>
              <th class="text-left font-medium text-muted-foreground px-4 py-3">Telephone</th>
              <th class="text-left font-medium text-muted-foreground px-4 py-3">Pays</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            <tr v-for="customer in customers" :key="customer.id" class="hover:bg-muted/30 transition-colors">
              <td class="px-6 py-3 font-mono text-muted-foreground text-xs">{{ customer.id }}</td>
              <td class="px-6 py-3 font-medium">{{ customer.name }}</td>
              <td class="px-4 py-3 text-muted-foreground">{{ customer.email }}</td>
              <td class="px-4 py-3 text-muted-foreground">{{ customer.phone }}</td>
              <td class="px-4 py-3">
                <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-secondary text-secondary-foreground">
                  {{ customer.country }}
                </span>
              </td>
            </tr>
            <tr v-if="filteredCustomers.length === 0">
              <td colspan="5" class="px-6 py-10 text-center text-muted-foreground">
                Aucun client trouvé.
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
          <button :disabled="!links.prev" @click="fetchCustomers(meta.current_page - 1)" class="h-8 px-3 rounded-md border text-xs font-medium hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
            ← Précédent
          </button>
          <button :disabled="!links.next" @click="fetchCustomers(meta.current_page + 1)" class="h-8 px-3 rounded-md border text-xs font-medium hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
            Suivant ��
          </button>
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { RefreshCw } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { customersApi } from '@/services/api'
import AppLayout from '@/components/AppLayout.vue'

const authStore = useAuthStore()
const customers = ref([])
const meta = ref({})
const links = ref({})
const loading = ref(false)
const error = ref(null)
// const search = ref('') // TODO: activer quand la route de filtre sera disponible

async function fetchCustomers(page = 1) {
  loading.value = true
  error.value = null
  try {
    const { data } = await customersApi.list(page)
    customers.value = data.data
    meta.value = data.meta
    links.value = data.links
  } catch (err) {
    error.value = err.response?.data?.message || 'Erreur lors du chargement des clients.'
  } finally {
    loading.value = false
  }
}

onMounted(() => fetchCustomers())
</script>
