<template>
  <v-dialog :model-value="isOpen" persistent max-width="500px" @update:model-value="!$event && close()">
    <v-card class="rounded-3xl shadow-2xl">
      <!-- Header -->
      <v-card-title class="d-flex justify-space-between align-center p-6 border-b border-gray-100 bg-gray-50 dark:bg-gray-900/50">
        <h3 class="text-xl font-black text-gray-900 dark:text-white m-0">{{ isEditing ? $t('restaurant.edit_table') : $t('restaurant.add_table') }}</h3>
        <v-btn icon="mdi-close" variant="text" @click="close" color="grey-darken-1" size="small"></v-btn>
      </v-card-title>

      <!-- Form -->
      <v-card-text class="p-6">
        <v-form @submit.prevent="submit" class="space-y-5">
          <v-text-field
            v-model="form.tableNumber"
            :label="$t('restaurant.table_number')"
            required
            variant="outlined"
            density="comfortable"
            hide-details
            class="font-medium"
          ></v-text-field>

          <v-text-field
            v-model.number="form.capacity"
            type="number"
            :label="$t('restaurant.capacity')"
            required
            variant="outlined"
            density="comfortable"
            hide-details
            class="font-medium"
          ></v-text-field>

          <v-select
            v-model="form.section"
            :items="sections"
            item-title="name"
            item-value="name"
            :label="$t('restaurant.section')"
            required
            variant="outlined"
            density="comfortable"
            hide-details
            class="font-medium"
          >
            <template v-slot:prepend-item>
              <v-list-item disabled :title="$t('restaurant.select_section')"></v-list-item>
            </template>
          </v-select>

          <v-select
            v-model="form.status"
            :items="[
              { title: $t('restaurant.available'), value: 'Available' },
              { title: $t('restaurant.occupied'), value: 'Occupied' },
              { title: $t('restaurant.reserved'), value: 'Reserved' }
            ]"
            :label="$t('restaurant.status')"
            required
            variant="outlined"
            density="comfortable"
            hide-details
            class="font-medium"
          ></v-select>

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
  editingTable: Object
})

const emit = defineEmits(['close', 'saved'])
const { $api } = useNuxtApp()

const loading = ref(false)
const isEditing = ref(false)
const sections = ref([])

const form = ref({
  tableNumber: '',
  capacity: 4,
  section: '',
  status: 'Available'
})

watch(() => props.isOpen, (newVal) => {
  if (newVal) {
    fetchSections()
    if (props.editingTable) {
      isEditing.value = true
      form.value = { ...props.editingTable }
    } else {
      isEditing.value = false
      form.value = { tableNumber: '', capacity: 4, section: sections.value.length ? sections.value[0].name : '', status: 'Available' }
    }
  }
})

const fetchSections = async () => {
  try {
    const data = await $api('/restaurant/sections')
    sections.value = data
  } catch (error) {
    console.error('Error fetching sections:', error)
  }
}

const close = () => {
  emit('close')
}

const submit = async () => {
  loading.value = true
  try {
    if (isEditing.value) {
      await $api(`/restaurant/tables/${form.value._id}`, {
        method: 'PUT',
        body: form.value
      })
    } else {
      await $api('/restaurant/tables', {
        method: 'POST',
        body: form.value
      })
    }
    emit('saved')
    close()
  } catch (error) {
    console.error('Error saving table:', error)
    alert('Error saving table')
  } finally {
    loading.value = false
  }
}
</script>
