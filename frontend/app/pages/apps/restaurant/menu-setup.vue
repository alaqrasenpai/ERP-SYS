<template>
  <div class="p-4 sm:p-8">
    <div class="max-w-7xl mx-auto space-y-6">
      <div class="flex justify-between items-center">
        <div>
          <h2 class="text-2xl font-black text-gray-900 dark:text-white">{{ $t('restaurant.menu_setup') }}</h2>
          <p class="text-sm text-gray-500 dark:text-gray-400">{{ $t('restaurant.description') }}</p>
        </div>
        <div class="flex items-center gap-3">
          <v-btn
            to="/apps/restaurant/categories"
            variant="outlined"
            color="grey-darken-1"
            class="font-bold flex items-center gap-2"
            rounded="xl"
          >
            <v-icon start icon="mdi-shape-outline"></v-icon>
            {{ $t('restaurant.menu_categories') }}
          </v-btn>
          <v-btn
            @click="openModal()"
            color="indigo-darken-1"
            class="font-bold flex items-center gap-2"
            rounded="xl"
            elevation="2"
          >
            <v-icon start icon="mdi-plus"></v-icon>
            {{ $t('restaurant.add_dish') }}
          </v-btn>
        </div>
      </div>

      <!-- Menu Grid -->
      <v-row v-if="menu.length || loading" dense>
        <v-col
          v-for="item in menu"
          :key="item._id"
          cols="12" sm="6" md="4" lg="3"
        >
          <v-card class="rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-md transition" elevation="0">
            <div class="h-40 bg-gray-50 dark:bg-gray-900 relative group">
              <v-img
                v-if="item.imageUrl"
                :src="item.imageUrl"
                cover
                class="w-full h-full transition transform group-hover:scale-105"
              ></v-img>
              <div v-else class="w-full h-full flex items-center justify-center text-gray-300">
                <v-icon size="48" icon="mdi-image-outline"></v-icon>
              </div>
              <div class="absolute top-2 end-2 flex gap-1">
                <v-btn
                  icon="mdi-pencil"
                  size="x-small"
                  color="white"
                  class="text-indigo-600 shadow-sm"
                  @click.stop="editDish(item)"
                ></v-btn>
                <v-chip
                  size="small"
                  :color="item.isAvailable ? 'success' : 'error'"
                  class="font-bold shadow-sm"
                >
                  {{ item.isAvailable ? $t('restaurant.available') : $t('restaurant.inactive') }}
                </v-chip>
              </div>
            </div>
            <v-card-text class="p-4">
              <h3 class="font-bold text-gray-900 dark:text-white truncate">{{ locale === 'ar' ? item.nameAr : item.nameEn }}</h3>
              <p class="text-xs text-gray-500 dark:text-gray-400 mb-2 truncate">{{ locale === 'ar' ? item.categoryAr : item.categoryEn }}</p>
              <p class="text-[10px] text-gray-400 mb-3 line-clamp-2 h-7" :title="locale === 'ar' ? item.descriptionAr : item.descriptionEn">
                {{ locale === 'ar' ? item.descriptionAr : item.descriptionEn }}
              </p>
              <div class="flex justify-between items-center border-t border-gray-50 pt-3">
                <span class="font-black text-lg text-indigo-600">{{ item.price }}</span>
                <div class="flex items-center text-xs text-gray-400 font-medium">
                  <v-icon size="small" icon="mdi-clock-outline" class="me-1"></v-icon>
                  {{ item.preparationTimeMinutes }}m
                </div>
              </div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>

      <!-- Empty State -->
      <div v-if="!menu.length && !loading" class="col-span-full p-12 text-center text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 border-dashed">
        <v-icon size="48" icon="mdi-shape-outline" class="text-gray-300 mb-3 mx-auto block"></v-icon>
        {{ $t('restaurant.no_menu') }}
      </div>

      <!-- Dish Form Modal Component -->
      <RestaurantDishFormModal
        :show="showModal"
        :initial-data="dishForm"
        :categories="categories"
        :saving="saving"
        @close="showModal = false"
        @save="saveDish"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useI18n } from 'vue-i18n'

definePageMeta({
  layout: 'app-layout'
})

const { t, locale } = useI18n()
const { $api } = useNuxtApp()
const menu = ref([])
const categories = ref([])
const loading = ref(true)

const showModal = ref(false)
const saving = ref(false)
const dishForm = ref({
  nameAr: '',
  nameEn: '',
  descriptionAr: '',
  descriptionEn: '',
  categoryAr: '',
  categoryEn: '',
  price: 0,
  isAvailable: true
})

const fetchMenu = async () => {
  loading.value = true
  try {
    menu.value = await $api('/restaurant/menu')
    categories.value = await $api('/restaurant/categories')
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const openModal = () => {
  dishForm.value = {
    nameAr: '', nameEn: '', descriptionAr: '', descriptionEn: '',
    price: 0, categoryAr: '', categoryEn: '', imageUrl: '', isAvailable: true
  }
  showModal.value = true
}

const editDish = (item) => {
  dishForm.value = { ...item }
  showModal.value = true
}

const saveDish = async (formData) => {
  saving.value = true
  try {
    if (formData._id) {
      await $api(`/restaurant/menu/${formData._id}`, {
        method: 'PUT',
        body: formData
      })
    } else {
      await $api('/restaurant/menu', {
        method: 'POST',
        body: formData
      })
    }
    showModal.value = false
    fetchMenu()
  } catch (error) {
    alert(error.data?.message || 'Error saving dish')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  fetchMenu()
})
</script>
