<template>
  <div class="min-h-screen bg-gray-100 dark:bg-gray-700 p-4 sm:p-6 lg:p-8">
    <div class="max-w-7xl mx-auto">
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 class="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">{{ $t('jobs.title', 'Job Titles') }}</h1>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ $t('jobs.description', 'Manage employee job positions and titles') }}</p>
        </div>
        <v-btn
          color="indigo-darken-1"
          prepend-icon="mdi-plus"
          class="text-none font-weight-bold shadow-lg shadow-indigo-200"
          rounded="xl"
          @click="openAddModal"
        >
          {{ $t('jobs.add_job', 'Add Job Title') }}
        </v-btn>
      </div>

      <!-- Jobs Table -->
      <v-card class="bg-white dark:bg-gray-800 shadow-sm border border-gray-100 dark:border-gray-700 rounded-xl overflow-hidden" elevation="0">
        <v-table hover>
          <thead class="bg-gray-50 dark:bg-gray-900">
            <tr>
              <th class="text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('jobs.name', 'Job Title') }}</th>
              <th class="text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('jobs.status', 'Status') }}</th>
              <th class="text-right text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('jobs.actions', 'Actions') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="job in jobs" :key="job._id">
              <td class="whitespace-nowrap">
                <div class="text-sm font-bold text-gray-900 dark:text-white">{{ job.name }}</div>
                <div class="text-xs text-gray-500 dark:text-gray-400" v-if="job.description">{{ job.description }}</div>
              </td>
              <td class="whitespace-nowrap">
                <v-chip
                  v-if="job.isActive !== false"
                  color="success"
                  size="small"
                  class="font-weight-bold"
                >
                  {{ $t('jobs.active', 'Active') }}
                </v-chip>
                <v-chip
                  v-else
                  color="grey"
                  size="small"
                  class="font-weight-bold"
                >
                  {{ $t('jobs.inactive', 'Inactive') }}
                </v-chip>
              </td>
              <td class="whitespace-nowrap text-right text-sm font-medium">
                <v-btn
                  variant="text"
                  color="indigo"
                  class="font-weight-bold"
                  @click="openEditModal(job)"
                >
                  {{ $t('jobs.edit', 'Edit') }}
                </v-btn>
                <v-btn
                  variant="text"
                  color="error"
                  class="font-weight-bold ms-2"
                  @click="deleteJob(job._id)"
                >
                  {{ $t('jobs.delete', 'Delete') }}
                </v-btn>
              </td>
            </tr>
            <tr v-if="jobs.length === 0">
              <td colspan="3" class="px-6 py-12 text-center text-sm text-gray-500 dark:text-gray-400">{{ $t('jobs.no_data', 'No job titles found') }}</td>
            </tr>
          </tbody>
        </v-table>
      </v-card>

      <!-- Add/Edit Modal -->
      <v-dialog v-model="showModal" max-width="450px" persistent>
        <v-card class="rounded-2xl border border-gray-100 dark:border-gray-700 shadow-2xl">
          <v-card-title class="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900">
            <h3 class="text-xl font-bold text-gray-900 dark:text-white">
              {{ isEditing ? $t('jobs.edit_job', 'Edit Job Title') : $t('jobs.new_job', 'New Job Title') }}
            </h3>
            <v-btn icon="mdi-close" variant="text" size="small" @click="showModal = false" color="grey-darken-1"></v-btn>
          </v-card-title>
          
          <v-form @submit.prevent="saveJob">
            <v-card-text class="p-6 space-y-4 pt-6">
              <v-text-field
                v-model="form.name"
                :label="$t('jobs.name', 'Job Title')"
                required
                variant="outlined"
                color="indigo"
                density="comfortable"
              ></v-text-field>
              
              <v-textarea
                v-model="form.description"
                :label="$t('jobs.desc_label', 'Description')"
                rows="3"
                variant="outlined"
                color="indigo"
                density="comfortable"
              ></v-textarea>
              
              <v-checkbox
                v-model="form.isActive"
                :label="$t('jobs.active_status', 'Active')"
                color="indigo"
                hide-details
                class="font-weight-bold"
              ></v-checkbox>
            </v-card-text>
            
            <v-card-actions class="bg-gray-50 dark:bg-gray-900 px-6 py-4 flex justify-end gap-3 border-t border-gray-100 dark:border-gray-700">
              <v-btn
                type="submit"
                color="indigo-darken-1"
                variant="flat"
                class="rounded-lg font-weight-bold"
              >
                {{ $t('jobs.save', 'Save') }}
              </v-btn>
              <v-btn
                variant="outlined"
                color="grey-darken-1"
                class="rounded-lg font-weight-bold bg-white dark:bg-gray-800"
                @click="showModal = false"
              >
                {{ $t('jobs.cancel', 'Cancel') }}
              </v-btn>
            </v-card-actions>
          </v-form>
        </v-card>
      </v-dialog>

    </div>
  </div>
</template>

<script setup>
useHead({ title: 'Job Titles' })
import { ref, onMounted } from 'vue'

definePageMeta({ 
  layout: 'app-layout',
  middleware: ['auth', 'module-guard'],
  requiredModule: 'hr'
})

const { $api } = useNuxtApp()
const jobs = ref([])

const showModal = ref(false)
const isEditing = ref(false)
const editingId = ref(null)

const form = ref({
  name: '',
  description: '',
  isActive: true
})

const fetchData = async () => {
  try {
    jobs.value = await $api('/hr/job-titles')
  } catch (error) {
    console.error('Failed to fetch job titles', error)
  }
}

const openAddModal = () => {
  isEditing.value = false
  editingId.value = null
  form.value = { name: '', description: '', isActive: true }
  showModal.value = true
}

const openEditModal = (job) => {
  isEditing.value = true
  editingId.value = job._id
  form.value = { 
    name: job.name, 
    description: job.description || '', 
    isActive: job.isActive !== false 
  }
  showModal.value = true
}

const saveJob = async () => {
  try {
    if (isEditing.value) {
      await $api(`/hr/job-titles/${editingId.value}`, { method: 'PUT', body: form.value })
    } else {
      await $api('/hr/job-titles', { method: 'POST', body: form.value })
    }
    showModal.value = false
    fetchData()
  } catch (error) {
    alert(error.data?.message || 'Failed to save job title')
  }
}

const deleteJob = async (id) => {
  if (!confirm('Are you sure you want to delete this job title?')) return
  try {
    await $api(`/hr/job-titles/${id}`, { method: 'DELETE' })
    fetchData()
  } catch (error) {
    alert(error.data?.message || 'Failed to delete job title')
  }
}

onMounted(() => {
  fetchData()
})
</script>
