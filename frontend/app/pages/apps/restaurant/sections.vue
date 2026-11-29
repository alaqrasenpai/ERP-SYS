<template>
  <div class="p-4 sm:p-8">
    <div class="max-w-4xl mx-auto space-y-6">
      <div class="flex justify-between items-center">
        <div>
          <h2 class="text-2xl font-black text-gray-900 dark:text-white">{{ $t('restaurant.sections_management') }}</h2>
          <p class="text-sm text-gray-500 dark:text-gray-400">{{ $t('restaurant.sections_desc') }}</p>
        </div>
        <v-btn
          @click="openAddModal"
          color="black"
          rounded="xl"
          class="font-bold"
          elevation="2"
        >
          <v-icon start icon="mdi-plus"></v-icon>
          {{ $t('restaurant.add_section') }}
        </v-btn>
      </div>

      <v-card class="rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden" elevation="0">
        <div v-if="loading" class="p-8 text-center text-gray-400">Loading...</div>
        
        <v-table v-else hover class="bg-transparent text-sm">
          <thead class="bg-gray-50 dark:bg-gray-900/50">
            <tr>
              <th class="px-6 py-4 font-bold text-gray-500 dark:text-gray-400 text-left">{{ $t('restaurant.section_name') }}</th>
              <th class="px-6 py-4 font-bold text-gray-500 dark:text-gray-400 text-left">{{ $t('restaurant.section_description') }}</th>
              <th class="px-6 py-4 font-bold text-gray-500 dark:text-gray-400 text-end">{{ $t('general.actions') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="section in sections" :key="section._id" class="transition-colors">
              <td class="px-6 py-4 font-bold text-gray-900 dark:text-white">{{ section.name }}</td>
              <td class="px-6 py-4 text-gray-500 dark:text-gray-400 truncate max-w-xs">{{ section.description || '--' }}</td>
              <td class="px-6 py-4 text-end">
                <v-btn
                  icon="mdi-pencil"
                  variant="text"
                  color="indigo"
                  class="me-2"
                  size="small"
                  @click="openEditModal(section)"
                ></v-btn>
                <v-btn
                  icon="mdi-delete"
                  variant="text"
                  color="error"
                  size="small"
                  @click="deleteSection(section._id)"
                ></v-btn>
              </td>
            </tr>
            <tr v-if="!sections.length">
              <td colspan="3" class="px-6 py-12 text-center text-gray-400">
                {{ $t('restaurant.no_sections') }}
              </td>
            </tr>
          </tbody>
        </v-table>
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
