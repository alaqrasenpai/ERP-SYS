<template>
  <v-dialog :model-value="isOpen" persistent max-width="500px" @update:model-value="!$event && close()">
    <v-card class="rounded-3xl shadow-2xl">
      <!-- Header -->
      <v-card-title class="d-flex justify-space-between align-center p-6 border-b border-gray-100 bg-gray-50 dark:bg-gray-900/50">
        <h3 class="text-xl font-black text-gray-900 dark:text-white m-0">{{ isEditing ? $t('restaurant.edit_section') : $t('restaurant.add_section') }}</h3>
        <v-btn icon="mdi-close" variant="text" @click="close" color="grey-darken-1" size="small"></v-btn>
      </v-card-title>

      <!-- Form -->
      <v-card-text class="p-6">
        <v-form @submit.prevent="submit" class="space-y-5">
          <v-text-field
            v-model="form.name"
            :label="$t('restaurant.section_name')"
            placeholder="e.g. Terrace, Family Room..."
            required
            variant="outlined"
            density="comfortable"
            hide-details
            class="font-medium"
          ></v-text-field>

          <v-textarea
            v-model="form.description"
            :label="$t('restaurant.section_description')"
            rows="3"
            variant="outlined"
            density="comfortable"
            hide-details
            class="font-medium"
          ></v-textarea>

          <!-- Footer -->
          <div class="pt-4 flex justify-end space-x-3 rtl:space-x-reverse">
            <v-btn
              variant="outlined"
              color="grey-darken-2"
              class="rounded-xl font-bold px-5"
              @click="close"
              height="44"
            >
              {{ $t('restaurant.cancel') }}
            </v-btn>
            <v-btn
              type="submit"
              color="grey-darken-4"
              class="rounded-xl font-bold text-white px-5"
              :loading="loading"
              height="44"
              prepend-icon="mdi-check"
            >
              {{ loading ? $t('restaurant.saving') : $t('restaurant.save') }}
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
  isOpen: Boolean,
  editingSection: Object
})

const emit = defineEmits(['close', 'saved'])
const { $api } = useNuxtApp()

const loading = ref(false)
const isEditing = ref(false)

const form = ref({
  name: '',
  description: ''
})

watch(() => props.isOpen, (newVal) => {
  if (newVal) {
    if (props.editingSection) {
      isEditing.value = true
      form.value = { ...props.editingSection }
    } else {
      isEditing.value = false
      form.value = { name: '', description: '' }
    }
  }
})

const close = () => {
  emit('close')
}

const submit = async () => {
  loading.value = true
  try {
    if (isEditing.value) {
      await $api(`/restaurant/sections/${form.value._id}`, {
        method: 'PUT',
        body: form.value
      })
    } else {
      await $api('/restaurant/sections', {
        method: 'POST',
        body: form.value
      })
    }
    emit('saved')
    close()
  } catch (error) {
    console.error('Error saving section:', error)
    alert('Error saving section')
  } finally {
    loading.value = false
  }
}
</script>
