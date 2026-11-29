<template>
  <div v-if="totalPages > 1" class="flex items-center justify-between border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 sm:px-6 mt-4 rounded-b-xl">
    <div class="flex flex-1 justify-between sm:hidden">
      <v-btn @click="prevPage" :disabled="currentPage === 1" variant="outlined" class="bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300">{{ $t('pagination.previous', 'السابق') }}</v-btn>
      <v-btn @click="nextPage" :disabled="currentPage === totalPages" variant="outlined" class="ml-3 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300">{{ $t('pagination.next', 'التالي') }}</v-btn>
    </div>
    <div class="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
      <div>
        <p class="text-sm text-gray-700 dark:text-gray-300 font-bold">
          {{ $t('pagination.showing', 'عرض') }} <span class="font-bold">{{ startIndex + 1 }}</span> {{ $t('pagination.to', 'إلى') }} <span class="font-bold">{{ endIndex }}</span> {{ $t('pagination.of', 'من أصل') }} <span class="font-bold">{{ totalItems }}</span> {{ $t('pagination.results', 'نتيجة') }}
        </p>
      </div>
      <div>
        <v-pagination
          :model-value="currentPage"
          @update:model-value="goToPage"
          :length="totalPages"
          :total-visible="7"
          active-color="indigo-600"
          rounded="circle"
          density="comfortable"
        ></v-pagination>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  totalItems: { type: Number, required: true },
  currentPage: { type: Number, required: true },
  itemsPerPage: { type: Number, default: 15 }
})

const emit = defineEmits(['update:currentPage'])

const totalPages = computed(() => Math.ceil(props.totalItems / props.itemsPerPage))
const startIndex = computed(() => (props.currentPage - 1) * props.itemsPerPage)
const endIndex = computed(() => Math.min(startIndex.value + props.itemsPerPage, props.totalItems))

const pages = computed(() => {
  const range = []
  for (let i = 1; i <= totalPages.value; i++) {
    if (i === 1 || i === totalPages.value || (i >= props.currentPage - 1 && i <= props.currentPage + 1)) {
      range.push(i)
    } else if (range[range.length - 1] !== '...') {
      range.push('...')
    }
  }
  return range
})

const goToPage = (page) => {
  emit('update:currentPage', page)
}

const prevPage = () => {
  if (props.currentPage > 1) {
    emit('update:currentPage', props.currentPage - 1)
  }
}

const nextPage = () => {
  if (props.currentPage < totalPages.value) {
    emit('update:currentPage', props.currentPage + 1)
  }
}
</script>
