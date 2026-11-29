<template>
  <v-dialog :model-value="show" persistent max-width="800px" @update:model-value="!$event && $emit('close')" class="print:hidden">
    <v-card class="rounded-2xl">
      <v-card-title class="d-flex justify-space-between align-center px-6 py-4 border-b border-gray-100 bg-gray-50 dark:bg-gray-900 dark:border-gray-700">
        <h3 class="text-lg font-bold text-gray-900 dark:text-white m-0">{{ form._id ? $t('restaurant.add_dish') : $t('restaurant.add_dish') }}</h3>
        <v-btn icon="mdi-close" variant="text" size="small" @click="$emit('close')" color="grey"></v-btn>
      </v-card-title>
      
      <v-card-text class="p-6">
        <v-form @submit.prevent="saveDish" class="space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <v-text-field
              v-model="form.nameAr"
              :label="$t('restaurant.dish_name_ar')"
              required
              variant="outlined"
              density="comfortable"
              dir="rtl"
            ></v-text-field>
            <v-text-field
              v-model="form.nameEn"
              :label="$t('restaurant.dish_name_en')"
              required
              variant="outlined"
              density="comfortable"
            ></v-text-field>
          </div>
          
          <div class="grid grid-cols-3 gap-4">
            <v-text-field
              v-model.number="form.price"
              type="number"
              min="0"
              step="0.01"
              :label="$t('restaurant.price')"
              required
              variant="outlined"
              density="comfortable"
            ></v-text-field>
            
            <div v-if="categories && categories.length > 0">
              <v-select
                v-model="form.categoryEn"
                :items="categories"
                item-title="nameEn"
                item-value="nameEn"
                :label="$t('restaurant.category_en')"
                required
                variant="outlined"
                density="comfortable"
                @update:model-value="syncCategory"
              ></v-select>
            </div>
            <div v-else class="w-full px-3 py-2 border border-red-300 bg-red-50 text-red-600 rounded-xl text-xs font-bold flex items-center h-[48px]">
              <v-icon icon="mdi-alert-circle" size="small" class="me-1"></v-icon>
              يرجى إنشاء (فئات) للمنيو أولاً
            </div>
            
            <v-text-field
              v-model="form.categoryAr"
              :label="$t('restaurant.category_ar')"
              readonly
              required
              variant="outlined"
              density="comfortable"
              bg-color="grey-lighten-4"
              dir="rtl"
            ></v-text-field>
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <v-textarea
              v-model="form.descriptionAr"
              :label="$t('restaurant.dish_desc_ar')"
              rows="2"
              variant="outlined"
              density="comfortable"
              dir="rtl"
            ></v-textarea>
            <v-textarea
              v-model="form.descriptionEn"
              :label="$t('restaurant.dish_desc_en')"
              rows="2"
              variant="outlined"
              density="comfortable"
            ></v-textarea>
          </div>
          
          <div>
            <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">صورة الوجبة / Image</label>
            <div class="flex items-center gap-3">
              <v-avatar v-if="form.imageUrl" :image="form.imageUrl" rounded="lg" size="48" class="border border-gray-200"></v-avatar>
              <input type="file" accept="image/*" @change="handleImageUpload" class="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg px-2 py-1">
            </div>
          </div>
          
          <v-checkbox
            v-model="form.isAvailable"
            :label="$t('restaurant.available')"
            color="indigo"
            density="comfortable"
            hide-details
            class="mt-2"
          ></v-checkbox>
          
          <div class="flex justify-end gap-3 pt-4 border-t mt-6">
            <v-btn
              variant="outlined"
              color="grey-darken-2"
              class="rounded-xl font-medium px-4 py-2"
              @click="$emit('close')"
              height="44"
            >
              {{ $t('restaurant.cancel') }}
            </v-btn>
            <v-btn
              type="submit"
              color="indigo"
              class="rounded-xl font-bold px-4 py-2 text-white"
              :loading="saving"
              height="44"
            >
              {{ $t('restaurant.save') }}
            </v-btn>
          </div>
        </v-form>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  show: Boolean,
  initialData: Object,
  categories: Array,
  saving: Boolean
})

const emit = defineEmits(['close', 'save'])

const form = ref({
  nameAr: '',
  nameEn: '',
  descriptionAr: '',
  descriptionEn: '',
  price: 0,
  categoryAr: '',
  categoryEn: '',
  imageUrl: '',
  isAvailable: true
})

watch(() => props.show, (newVal) => {
  if (newVal) {
    if (props.initialData && props.initialData._id) {
      form.value = { ...props.initialData }
    } else {
      form.value = {
        nameAr: '', nameEn: '', descriptionAr: '', descriptionEn: '',
        price: 0, categoryAr: '', categoryEn: '', imageUrl: '', isAvailable: true
      }
    }
  }
})

const syncCategory = () => {
  const selectedCat = props.categories.find(c => c.nameEn === form.value.categoryEn)
  if (selectedCat) {
    form.value.categoryAr = selectedCat.nameAr
  }
}

const handleImageUpload = (e) => {
  const file = e.target.files[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = (e) => {
    form.value.imageUrl = e.target.result
  }
  reader.readAsDataURL(file)
}

const saveDish = () => {
  emit('save', form.value)
}
</script>
