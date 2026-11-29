<template>
  <div class="flex space-x-2 rtl:space-x-reverse mb-6 overflow-x-auto pb-2 hide-scrollbar">
    <v-btn @click="$emit('select', 'All')"
            class="rounded-xl font-bold text-sm mx-1"
            :variant="selectedCategory === 'All' ? 'flat' : 'outlined'"
            :color="selectedCategory === 'All' ? 'emerald-500' : ''"
            :class="selectedCategory === 'All' ? 'text-white shadow-md shadow-emerald-500/20' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:bg-gray-900 hover:text-emerald-600 hover:border-emerald-200'">
      {{ $t('restaurant.all_categories') }}
    </v-btn>
    <v-btn v-for="cat in categories" :key="cat._id"
            @click="$emit('select', cat.nameEn)"
            class="rounded-xl font-bold text-sm mx-1"
            :variant="selectedCategory === cat.nameEn ? 'flat' : 'outlined'"
            :color="selectedCategory === cat.nameEn ? 'emerald-500' : ''"
            :class="selectedCategory === cat.nameEn ? 'text-white shadow-md shadow-emerald-500/20' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:bg-gray-900 hover:text-emerald-600 hover:border-emerald-200'">
      {{ locale === 'ar' ? cat.nameAr : cat.nameEn }}
    </v-btn>
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
const { locale } = useI18n()

defineProps({
  categories: Array,
  selectedCategory: String
})
defineEmits(['select'])
</script>

<style scoped>
.hide-scrollbar::-webkit-scrollbar {
  display: none;
}
.hide-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
