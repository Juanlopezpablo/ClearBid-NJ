<template>
  <div class="relative shrink-0 xl:flex-1 xl:max-w-xs">
    <button ref="toggle" type="button" @click="toggleSearch" :aria-expanded="expanded" aria-controls="header-search-form" aria-label="Abrir búsqueda" class="xl:hidden p-2 rounded-lg hover:bg-[var(--bg-panel)] text-[var(--text-primary)]">
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10.5" cy="10.5" r="7" /><path d="m16 16 5 5" /></svg>
    </button>
    <form id="header-search-form" role="search" aria-label="Buscar en CoreStream" @submit.prevent="submit" @keydown.esc.prevent="close" :class="[expanded ? 'flex fixed left-4 right-4 top-16 shadow-lg' : 'hidden', 'xl:flex xl:static xl:mt-0 xl:w-full xl:shadow-none items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-2']">
      <input ref="input" v-model="text" type="search" aria-label="Buscar en CoreStream" placeholder="Buscar en CoreStream…" minlength="2" maxlength="200" required @input="error = ''" class="w-full min-w-0 bg-transparent text-sm text-[var(--text-primary)] outline-none focus:ring-2 focus:ring-[var(--teal)] rounded px-2 py-1" />
      <button type="submit" aria-label="Buscar" class="p-1 rounded text-[var(--teal)] hover:bg-[var(--bg-app)]"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10.5" cy="10.5" r="7" /><path d="m16 16 5 5" /></svg></button>
      <p v-if="error" role="alert" class="absolute top-full right-0 text-xs bg-[var(--bg-panel)] p-2 rounded shadow">{{ error }}</p>
    </form>
  </div>
</template>
<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
const route = useRoute(), router = useRouter()
const expanded = ref(false), text = ref(''), error = ref('')
const input = ref<HTMLInputElement | null>(null), toggle = ref<HTMLButtonElement | null>(null)
watch(() => route.query.q, value => { text.value = route.path === '/search' && typeof value === 'string' ? value.slice(0, 200) : '' }, { immediate: true })
watch(() => route.fullPath, () => { expanded.value = false; error.value = '' })
async function toggleSearch() { expanded.value = !expanded.value; if (expanded.value) { await nextTick(); input.value?.focus() } }
function close() { expanded.value = false; toggle.value?.focus() }
async function submit() {
  const q = text.value.trim()
  if (q.length < 2 || q.length > 200) { error.value = 'Escribe entre 2 y 200 caracteres.'; return }
  await router.push({ path: '/search', query: { q } })
  expanded.value = false
}
</script>
