<template>
  <div class="p-4 sm:p-8">
    <div class="max-w-4xl mx-auto space-y-6">
      <div class="flex justify-between items-center">
        <div>
          <h2 class="text-2xl font-black text-gray-900 dark:text-white">{{ $t('restaurant.sections_management') }}</h2>
          <p class="text-sm text-gray-500 dark:text-gray-400">{{ $t('restaurant.sections_desc') }}</p>
        </div>
        <v-btn color="grey-darken-4" variant="flat" class="text-none font-bold rounded-xl" @click="openAddModal">
          <v-icon start>mdi-plus</v-icon>
          {{ $t('restaurant.add_section') }}
        </v-btn>
      </div>

      <v-card class="rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm" elevation="0">
        <v-data-table
          :headers="[
            { title: $t('restaurant.section_name'), key: 'name' },
            { title: $t('restaurant.section_description'), key: 'description' },
            { title: $t('general.actions'), key: 'actions', sortable: false, align: 'end' }
          ]"
          :items="sections"
          :loading="loading"
          hover
          class="bg-transparent"
        >
          <template v-slot:item.name="{ item }">
            <span class="font-bold">{{ item.name }}</span>
          </template>
          <template v-slot:item.description="{ item }">
            <span class="text-gray-500 truncate max-w-xs d-inline-block">{{ item.description || '--' }}</span>
          </template>
          <template v-slot:item.actions="{ item }">
            <v-btn icon="mdi-pencil" variant="text" color="indigo" size="small" @click="openEditModal(item)"></v-btn>
            <v-btn icon="mdi-delete" variant="text" color="error" size="small" @click="deleteSection(item._id)"></v-btn>
          </template>
          <template v-slot:no-data>
            <div class="py-12 text-center text-gray-400">
              {{ $t('restaurant.no_sections') }}
            </div>
          </template>
        </v-data-table>
      </v-card>
    </div>
    
    <RestaurantSectionFormModal 
      :is-open="isModalOpen"
      :editing-section="editingSection"
      @close="isModalOpen = false"
      @saved="fetchSections"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

definePageMeta({
  layout: 'app-layout'
})

const { $api } = useNuxtApp()
const sections = ref([])
const loading = ref(true)

const isModalOpen = ref(false)
const editingSection = ref(null)

const fetchSections = async () => {
  loading.value = true
  try {
    const data = await $api('/restaurant/sections')
    sections.value = data
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const openAddModal = () => {
  editingSection.value = null
  isModalOpen.value = true
}

const openEditModal = (section) => {
  editingSection.value = section
  isModalOpen.value = true
}

const deleteSection = async (id) => {
  if (!confirm('Are you sure you want to delete this section?')) return
  try {
    await $api(`/restaurant/sections/${id}`, { method: 'DELETE' })
    fetchSections()
  } catch (error) {
    alert('Error deleting section')
  }
}

onMounted(() => {
  fetchSections()
})
</script>
