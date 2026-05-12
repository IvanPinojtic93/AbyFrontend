<script setup lang="ts">
import { computed } from 'vue';
import { computeVisiblePages } from '../utils/pagination';

const props = defineProps<{
  modelValue: number
  total: number
  pageSize: number
  hasActiveFilters: boolean
}>()

const emit = defineEmits<{ 'update:modelValue': [page: number] }>()

const totalPages = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)))
const visiblePages = computed(() => computeVisiblePages(props.modelValue, totalPages.value))
const firstItem = computed(() => props.total === 0 ? 0 : (props.modelValue - 1) * props.pageSize + 1)
const lastItem = computed(() => Math.min(props.modelValue * props.pageSize, props.total))

function prevPage(): void { if (props.modelValue > 1) emit('update:modelValue', props.modelValue - 1) }
function nextPage(): void { if (props.modelValue < totalPages.value) emit('update:modelValue', props.modelValue + 1) }
function goToPage(page: number): void { emit('update:modelValue', page) }
</script>

<template>
  <div class="pagination-bar">
    <span class="results-count">
      <template v-if="total > 0">Showing {{ firstItem }}–{{ lastItem }} out of {{ total }} product{{ total !== 1 ? 's' : '' }}<template v-if="hasActiveFilters"> found</template></template>
      <template v-else>0 products<template v-if="hasActiveFilters"> found</template></template>
    </span>

    <div v-if="totalPages > 1" class="pagination">
      <button class="page-btn" :disabled="modelValue === 1" aria-label="First page" @click="goToPage(1)">«</button>
      <button class="page-btn" :disabled="modelValue === 1" aria-label="Previous page" @click="prevPage">‹</button>
      <button
        v-for="page in visiblePages"
        :key="page"
        :class="['page-btn', { 'page-btn--active': page === modelValue }]"
        :aria-current="page === modelValue ? 'page' : undefined"
        @click="goToPage(page)"
      >{{ page }}</button>
      <button class="page-btn" :disabled="modelValue === totalPages" aria-label="Next page" @click="nextPage">›</button>
      <button class="page-btn" :disabled="modelValue === totalPages" aria-label="Last page" @click="goToPage(totalPages)">»</button>
    </div>
  </div>
</template>

<style scoped src="../styles/pagination-bar.css" />
