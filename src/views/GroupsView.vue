<template>
  <AppLayout>
    <div class="space-y-6">
      <!-- En-tête -->
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-xl font-bold">Groupes</h2>
          <p class="text-sm text-muted-foreground mt-0.5">
            <span v-if="groups.length > 0">{{ meta.from }}–{{ meta.to }} affichés (page {{ meta.current_page }})</span>
            <span v-else-if="!loading">Aucun groupe disponible</span>
          </p>
        </div>
        <button
          @click="fetchGroups(meta.current_page || 1)"
          class="h-9 px-4 bg-primary text-primary-foreground text-sm font-medium rounded-md hover:bg-primary/90 transition-colors flex items-center gap-2"
        >
          <RefreshCw :class="['h-4 w-4', loading && 'animate-spin']" />
          Actualiser
        </button>
      </div>

      <!-- Erreur -->
      <div v-if="error" class="bg-destructive/10 text-destructive text-sm rounded-md px-4 py-3 border border-destructive/20">
        {{ error }}
      </div>

      <!-- Table / Empty state -->
      <div class="bg-card rounded-lg border overflow-hidden">
        <!-- Skeleton -->
        <div v-if="loading" class="divide-y">
          <div v-for="n in 6" :key="n" class="h-12 px-6 flex items-center gap-4">
            <div class="h-3 w-8 bg-muted rounded animate-pulse" />
            <div class="h-3 w-40 bg-muted rounded animate-pulse" />
            <div class="h-3 w-28 bg-muted rounded animate-pulse ml-auto" />
          </div>
        </div>

        <!-- Empty state -->
        <div v-else-if="groups.length === 0" class="flex flex-col items-center justify-center py-16 text-center gap-3">
          <UsersRound class="h-10 w-10 text-muted-foreground/40" />
          <p class="text-sm font-medium">Aucun groupe pour le moment</p>
          <p class="text-xs text-muted-foreground">Les données apparaîtront ici dès qu'elles seront disponibles.</p>
        </div>

        <!-- Table -->
        <table v-else class="w-full text-sm">
          <thead>
            <tr class="border-b bg-muted/50">
              <th class="text-left font-medium text-muted-foreground px-6 py-3 w-16">#</th>
              <th class="text-left font-medium text-muted-foreground px-6 py-3">Nom</th>
              <th class="text-left font-medium text-muted-foreground px-4 py-3">Créé le</th>
              <th class="text-left font-medium text-muted-foreground px-4 py-3">Modifié le</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            <tr v-for="group in groups" :key="group.id" class="hover:bg-muted/30 transition-colors">
              <td class="px-6 py-3 font-mono text-muted-foreground text-xs">{{ group.id }}</td>
              <td class="px-6 py-3 font-medium">{{ group.name ?? '—' }}</td>
              <td class="px-4 py-3 text-muted-foreground whitespace-nowrap">{{ formatDate(group.created_at) }}</td>
              <td class="px-4 py-3 text-muted-foreground whitespace-nowrap">{{ formatDate(group.updated_at) }}</td>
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
          <button :disabled="!links.prev" @click="fetchGroups(meta.current_page - 1)" class="h-8 px-3 rounded-md border text-xs font-medium hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
            ← Précédent
          </button>
          <button :disabled="!links.next" @click="fetchGroups(meta.current_page + 1)" class="h-8 px-3 rounded-md border text-xs font-medium hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
            Suivant →
          </button>
        </div>
      </div>
    </div>
  </AppLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { RefreshCw, UsersRound } from 'lucide-vue-next'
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
