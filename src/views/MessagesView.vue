<template>
  <AppLayout>
    <div class="space-y-6">

      <!-- Header -->
      <div class="flex items-center justify-between pb-1">
        <div>
          <h1 class="text-2xl font-bold text-slate-900">Messages</h1>
          <p v-if="meta" class="text-sm text-slate-500 mt-1">{{ meta.from }}–{{ meta.to }} résultats · page {{ meta.current_page }}</p>
        </div>
        <button @click="openModal"
          class="h-9 px-4 inline-flex items-center gap-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-sm font-semibold text-white transition-all shadow-sm">
          <Plus class="h-4 w-4" /> Nouveau message
        </button>
      </div>

      <!-- Creation Modal -->
      <Teleport to="body">
        <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div class="absolute inset-0 bg-black/50" @click="closeModal" />
          <div class="relative bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div class="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
              <h2 class="text-lg font-bold text-slate-900">Nouveau message</h2>
              <button @click="closeModal" class="text-slate-400 hover:text-slate-600 transition-colors">
                <X class="h-5 w-5" />
              </button>
            </div>

            <form @submit.prevent="submitMessage" class="px-6 py-5 space-y-5">
              <!-- Form error -->
              <div v-if="formError" class="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">{{ formError }}</div>

              <!-- Title -->
              <div class="space-y-1.5">
                <label class="block text-sm font-semibold text-slate-700">Titre <span class="text-red-500">*</span></label>
                <input v-model="form.title" type="text" required placeholder="Ex: Promotion Weekend"
                  class="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent" />
              </div>

              <!-- Content -->
              <div class="space-y-1.5">
                <label class="block text-sm font-semibold text-slate-700">Contenu <span class="text-red-500">*</span></label>
                <textarea v-model="form.content" required rows="4" placeholder="Corps du message..."
                  class="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent" />
              </div>

              <!-- Channels -->
              <div class="space-y-1.5">
                <label class="block text-sm font-semibold text-slate-700">Canaux <span class="text-red-500">*</span></label>
                <div class="flex flex-wrap gap-3">
                  <label v-for="ch in availableChannels" :key="ch"
                    class="flex items-center gap-2 cursor-pointer select-none text-sm text-slate-700">
                    <input type="checkbox" :value="ch" v-model="form.channels"
                      class="rounded border-slate-300 text-violet-600 focus:ring-violet-500" />
                    {{ ch }}
                  </label>
                </div>
                <p v-if="form.channels.length === 0 && formSubmitted" class="text-xs text-red-500">Sélectionnez au moins un canal.</p>
              </div>

              <!-- Groups -->
              <div class="space-y-1.5">
                <label class="block text-sm font-semibold text-slate-700">Groupes <span class="text-red-500">*</span></label>
                <div v-if="groupsLoading" class="text-sm text-slate-400 animate-pulse">Chargement des groupes…</div>
                <div v-else class="max-h-40 overflow-y-auto rounded-lg border border-slate-200 divide-y divide-slate-100">
                  <label v-for="g in allGroups" :key="g.id"
                    class="flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-violet-50 transition-colors select-none text-sm text-slate-700">
                    <input type="checkbox" :value="g.id" v-model="form.groups"
                      class="rounded border-slate-300 text-violet-600 focus:ring-violet-500" />
                    {{ g.name }}
                  </label>
                </div>
                <p v-if="form.groups.length === 0 && formSubmitted" class="text-xs text-red-500">Sélectionnez au moins un groupe.</p>
              </div>

              <!-- Send at (optional) -->
              <div class="space-y-1.5">
                <label class="block text-sm font-semibold text-slate-700">Date d'envoi <span class="text-slate-400 font-normal">(optionnel)</span></label>
                <input v-model="form.send_at" type="datetime-local"
                  class="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent" />
              </div>

              <!-- Actions -->
              <div class="flex justify-end gap-3 pt-2">
                <button type="button" @click="closeModal"
                  class="h-9 px-4 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-all">
                  Annuler
                </button>
                <button type="submit" :disabled="formLoading"
                  class="h-9 px-5 rounded-lg bg-violet-600 hover:bg-violet-700 text-sm font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm">
                  <span v-if="formLoading">Envoi…</span>
                  <span v-else>Envoyer</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </Teleport>

      <!-- Error -->
      <div v-if="error" class="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">{{ error }}</div>

      <!-- Table -->
      <div class="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead>
              <tr class="bg-slate-900 border-b border-slate-700">
                <th class="text-left text-[11px] uppercase tracking-wider font-semibold text-white px-5 py-3.5 w-14">#</th>
                <th class="text-left text-[11px] uppercase tracking-wider font-semibold text-white px-5 py-3.5 min-w-[160px]">Titre</th>
                <th class="text-left text-[11px] uppercase tracking-wider font-semibold text-white px-5 py-3.5 min-w-[220px]">Contenu</th>
                <th class="text-left text-[11px] uppercase tracking-wider font-semibold text-white px-5 py-3.5">Canaux</th>
                <th class="text-left text-[11px] uppercase tracking-wider font-semibold text-white px-5 py-3.5">Groupes</th>
                <th class="text-left text-[11px] uppercase tracking-wider font-semibold text-white px-5 py-3.5 min-w-[140px]">Date d'envoi</th>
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
import { Mail, ChevronLeft, ChevronRight, Plus, X } from 'lucide-vue-next'
import AppLayout from '@/components/AppLayout.vue'
import { messagesApi, groupsApi } from '@/services/api'

const messages = ref([])
const links    = ref(null)
const meta     = ref(null)
const loading  = ref(false)
const error    = ref(null)

// ─── Modal state ────────────────────────────────────────────────────────────
const showModal     = ref(false)
const formLoading   = ref(false)
const formError     = ref(null)
const formSubmitted = ref(false)

const availableChannels = ['email', 'whatsapp', 'sms']

const defaultForm = () => ({ title: '', content: '', channels: [], groups: [], send_at: '' })
const form = ref(defaultForm())

// Groups for the picker
const allGroups    = ref([])
const groupsLoading = ref(false)
let groupsLoaded   = false

async function loadAllGroups() {
  if (groupsLoaded) return
  groupsLoading.value = true
  try {
    let page = 1
    let hasMore = true
    while (hasMore) {
      const res = await groupsApi.list(page)
      allGroups.value.push(...(res.data.data ?? []))
      hasMore = !!res.data.links?.next
      page++
    }
    groupsLoaded = true
  } finally {
    groupsLoading.value = false
  }
}

function openModal() {
  form.value = defaultForm()
  formError.value = null
  formSubmitted.value = false
  showModal.value = true
  loadAllGroups()
}

function closeModal() {
  showModal.value = false
}

async function submitMessage() {
  formSubmitted.value = true
  if (!form.value.channels.length || !form.value.groups.length) return

  formLoading.value = true
  formError.value = null
  try {
    const payload = {
      title: form.value.title,
      content: form.value.content,
      channels: form.value.channels,
      groups: form.value.groups,
    }
    if (form.value.send_at) {
      payload.send_at = new Date(form.value.send_at).toISOString()
    }
    await messagesApi.create(payload)
    closeModal()
    load(1)
  } catch (e) {
    formError.value = e.response?.data?.message ?? 'Erreur lors de l\'envoi du message.'
  } finally {
    formLoading.value = false
  }
}

// ─── List ────────────────────────────────────────────────────────────────────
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
