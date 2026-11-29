<template>
  <v-container fluid class="p-4 sm:p-8">
    <v-card class="max-w-4xl mx-auto rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden" elevation="0">
      <v-card-title class="flex justify-between items-center px-6 py-4">
        <div>
          <h2 class="text-2xl font-black text-gray-900 dark:text-white">{{ $t('restaurant.menu_categories') }}</h2>
          <p class="text-sm text-gray-500 dark:text-gray-400">{{ $t('restaurant.categories_description') }}</p>
        </div>
        <v-btn color="indigo-darken-1" variant="flat" rounded="lg" class="font-bold" @click="openModal">
          <v-icon start icon="mdi-plus"></v-icon>
          {{ $t('restaurant.add_category') }}
        </v-btn>
      </v-card-title>
      <v-card-text class="p-0">
        <v-table hover>
          <thead class="bg-gray-50 dark:bg-gray-900">
            <tr>
              <th class="text-start font-black text-gray-500 uppercase">{{ $t('restaurant.category_en') }}</th>
              <th class="text-start font-black text-gray-500 uppercase">{{ $t('restaurant.category_ar') }}</th>
              <th class="text-start font-black text-gray-500 uppercase">{{ $t('restaurant.status') }}</th>
              <th class="text-end font-black text-gray-500 uppercase"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="cat in categories" :key="cat._id" class="transition">
              <td class="font-bold">{{ cat.nameEn }}</td>
              <td class="font-medium text-gray-600 dark:text-gray-400" dir="rtl">{{ cat.nameAr }}</td>
              <td>
                <v-chip :color="cat.isActive ? 'success' : 'error'" size="small" class="font-bold">
                  {{ cat.isActive ? $t('restaurant.active') : $t('restaurant.inactive') }}
                </v-chip>
              </td>
              <td class="text-end">
                <v-btn icon="mdi-pencil" variant="text" color="indigo" size="small" @click="editCategory(cat)"></v-btn>
              </td>
            </tr>
          </tbody>
        </v-table>
        <div v-if="!categories.length && !loading" class="p-8 text-center text-gray-500 text-sm">
          {{ $t('restaurant.no_recent_activity') }}
        </div>
      </v-card-text>
    </v-card>

    <v-dialog v-model="showModal" max-width="500px" persistent>
      <v-card class="rounded-2xl">
        <v-card-title class="flex justify-between items-center px-6 py-4 bg-gray-50 dark:bg-gray-900 border-b border-gray-100 dark:border-gray-700">
          <span class="text-lg font-bold">{{ form._id ? $t('restaurant.add_category') : $t('restaurant.add_category') }}</span>
          <v-btn icon="mdi-close" variant="text" size="small" @click="showModal = false"></v-btn>
        </v-card-title>
        <v-card-text class="p-6">
          <v-form @submit.prevent="saveCategory" class="space-y-4">
            <div>
              <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">{{ $t('restaurant.category_ar') }}</label>
              <v-text-field v-model="form.nameAr" required variant="outlined" density="compact" hide-details dir="rtl"></v-text-field>
            </div>
            <div>
              <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">{{ $t('restaurant.category_en') }}</label>
              <v-text-field v-model="form.nameEn" required variant="outlined" density="compact" hide-details></v-text-field>
            </div>
            <v-checkbox v-model="form.isActive" :label="$t('restaurant.active')" color="indigo" hide-details class="mt-2 font-bold text-gray-700"></v-checkbox>
            <div class="flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-700 mt-6">
              <v-btn variant="outlined" color="grey-darken-1" rounded="lg" class="font-medium" @click="showModal = false">{{ $t('restaurant.cancel') }}</v-btn>
              <v-btn type="submit" color="indigo-darken-1" rounded="lg" class="font-bold" :loading="saving">{{ $t('restaurant.save') }}</v-btn>
            </div>
          </v-form>
        </v-card-text>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'

definePageMeta({
  layout: 'app-layout'
})

const { t, locale } = useI18n()
const { $api } = useNuxtApp()
const categories = ref([])
const loading = ref(true)

const showModal = ref(false)
const saving = ref(false)
const form = ref({
  nameAr: '',
  nameEn: '',
  isActive: true
})

const fetchCategories = async () => {
  loading.value = true
  try {
    const data = await $api('/restaurant/categories')
    categories.value = data
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const openModal = () => {
  form.value = { nameAr: '', nameEn: '', isActive: true }
  showModal.value = true
}

const editCategory = (cat) => {
  form.value = { ...cat }
  showModal.value = true
}

const saveCategory = async () => {
  saving.value = true
  try {
    if (form.value._id) {
      await $api(`/restaurant/categories/${form.value._id}`, {
        method: 'PUT',
        body: form.value
      })
    } else {
      await $api('/restaurant/categories', {
        method: 'POST',
        body: form.value
      })
    }
    showModal.value = false
    fetchCategories()
  } catch (error) {
    alert(error.data?.message || 'Error saving category')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  fetchCategories()
})
</script>
