<script setup lang="ts">
import { ref, watch } from 'vue';

const emit = defineEmits<{ search: [value: string] }>()

const query = ref('')

function clearSearch(): void {
  query.value = ''
  emit('search', '')
}

let debounceTimer: ReturnType<typeof setTimeout> | null = null
watch(query, (value) => {
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => emit('search', value.trim()), 300)
})
</script>

<template>
  <div class="search-bar">
    <input
      v-model="query"
      type="search"
      class="search-input"
      placeholder="Search products..."
      aria-label="Search products"
    />
    <button
      v-if="query"
      class="search-clear-btn"
      aria-label="Clear search"
      @click="clearSearch"
    >✕</button>
  </div>
</template>

<style scoped src="../styles/search-bar.css" />
