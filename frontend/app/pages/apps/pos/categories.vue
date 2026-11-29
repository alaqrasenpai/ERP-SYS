<template>
  <div class="p-4 sm:p-8">
    <div class="max-w-4xl mx-auto space-y-6">
      <div class="flex justify-between items-center">
        <div>
          <h2 class="text-2xl font-black text-gray-900 dark:text-white">{{ $t('restaurant.menu_categories') }}</h2>
          <p class="text-sm text-gray-500 dark:text-gray-400">{{ $t('restaurant.categories_description') }}</p>
        </div>
        <v-btn color="primary" @click="openModal()" prepend-icon="mdi-plus" class="font-bold rounded-xl" elevation="1">
          {{ $t('restaurant.add_category') }}
        </v-btn>
      </div>

      <v-card elevation="1" class="rounded-2xl border border-gray-100 dark:border-gray-700">
        <v-table hover>
          <thead class="bg-gray-50 dark:bg-gray-900">
            <tr>
              <th class="text-start font-black text-xs uppercase text-gray-500">{{ $t('restaurant.category_en') }}</th>
              <th class="text-start font-black text-xs uppercase text-gray-500">{{ $t('restaurant.category_ar') }}</th>
              <th class="text-start font-black text-xs uppercase text-gray-500">{{ $t('restaurant.status') }}</th>
              <th class="text-end font-black text-xs uppercase text-gray-500"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="cat in categories" :key="cat._id" class="transition">
              <td class="font-bold text-sm">{{ cat.nameEn }}</td>
              <td class="font-medium text-sm text-gray-600 dark:text-gray-400" dir="rtl">{{ cat.nameAr }}</td>
              <td>
                <v-chip :color="cat.isActive ? 'success' : 'error'" size="small" class="font-bold" variant="tonal">
                  {{ cat.isActive ? $t('restaurant.active') : $t('restaurant.inactive') }}
                </v-chip>
              </td>
              <td class="text-end">
                <v-btn icon="mdi-pencil" variant="text" color="primary" @click="editCategory(cat)"></v-btn>
              </td>
            </tr>
            <tr v-if="!categories.length && !loading">
              <td colspan="4" class="text-center py-8 text-gray-500 text-sm">
                {{ $t('restaurant.no_recent_activity') }}
              </td>
            </tr>
          </tbody>
        </v-table>
      </v-card>
    </div>

    <!-- Add/Edit Category Modal -->
    <v-dialog v-model="showModal" max-width="400">
      <v-card class="rounded-2xl overflow-hidden">
        <v-card-title class="flex justify-between items-center px-6 py-4 bg-gray-50 dark:bg-gray-900 border-b border-gray-100 dark:border-gray-700">
          <span class="text-lg font-bold">{{ form._id ? $t('restaurant.add_category') : $t('restaurant.add_category') }}</span>
          <v-btn icon="mdi-close" variant="text" density="compact" @click="showModal = false"></v-btn>
        </v-card-title>
        <v-card-text class="p-6">
          <form @submit.prevent="saveCategory" class="space-y-4">
            <div>
              <label class="block text-sm font-bold mb-1">{{ $t('restaurant.category_ar') }}</label>
              <v-text-field v-model="form.nameAr" required density="compact" variant="outlined" dir="rtl" hide-details class="rounded-xl"></v-text-field>
            </div>
            <div>
              <label class="block text-sm font-bold mb-1">{{ $t('restaurant.category_en') }}</label>
              <v-text-field v-model="form.nameEn" required density="compact" variant="outlined" hide-details class="rounded-xl"></v-text-field>
            </div>
            <v-checkbox v-model="form.isActive" :label="$t('restaurant.active')" color="primary" density="compact" hide-details class="mt-2 font-bold"></v-checkbox>
            <div class="flex justify-end gap-3 pt-4 border-t mt-6 border-gray-100 dark:border-gray-700">
              <v-btn variant="outlined" @click="showModal = false" class="rounded-xl font-medium border-gray-300">{{ $t('restaurant.cancel') }}</v-btn>
              <v-btn type="submit" color="primary" :loading="saving" class="rounded-xl font-bold" elevation="0">
                {{ $t('restaurant.save') }}
              </v-btn>
            </div>
          </form>
        </v-card-text>
      </v-card>
    </v-dialog>
  </div>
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
