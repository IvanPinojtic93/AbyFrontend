<script setup lang="ts">
import { ref } from 'vue';

defineProps<{
  availableTags: string[]
  selectedTags: Set<string>
  hasActiveFilters: boolean
}>()

type SortKey = 'name-asc' | 'name-desc' | 'price-asc' | 'price-desc'

const emit = defineEmits<{
  'toggle-tag': [tag: string]
  'sort-change': [params: { sortBy: string; sortDesc: boolean }]
  'clear-filters': []
}>()

const sortKey = ref<SortKey>('name-asc')

function getSortParams(key: SortKey): { sortBy: string; sortDesc: boolean } {
  switch (key) {
    case 'name-desc':  return { sortBy: 'name',  sortDesc: true }
    case 'price-asc':  return { sortBy: 'price', sortDesc: false }
    case 'price-desc': return { sortBy: 'price', sortDesc: true }
    default:           return { sortBy: 'name',  sortDesc: false }
  }
}

function onSortChange(event: Event): void {
  sortKey.value = (event.target as HTMLSelectElement).value as SortKey
  emit('sort-change', getSortParams(sortKey.value))
}
</script>

<template>
  <aside class="sidebar">
    <div class="sidebar-section">
      <span class="sidebar-label">Sort</span>
      <select
        id="sort-select"
        :value="sortKey"
        class="sort-select"
        @change="onSortChange"
      >
        <option value="name-asc">Name A–Z</option>
        <option value="name-desc">Name Z–A</option>
        <option value="price-asc">Price ↑</option>
        <option value="price-desc">Price ↓</option>
      </select>
    </div>

    <div class="sidebar-section">
      <span class="sidebar-label">Filter</span>
      <div class="tag-list">
        <button
          v-for="tag in availableTags"
          :key="tag"
          :class="['tag-btn', { active: selectedTags.has(tag) }]"
          @click="$emit('toggle-tag', tag)"
        >{{ tag }}</button>
      </div>
    </div>

    <button v-if="hasActiveFilters" class="clear-btn" @click="$emit('clear-filters')">
      ✕ Clear filters
    </button>
  </aside>
</template>

<style scoped src="../styles/filters-sidebar.css" />
