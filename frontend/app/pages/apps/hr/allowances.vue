<template>
  <div class="p-4 sm:p-6 lg:p-8">
    <!-- Header -->
    <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">{{ $t('allowances.title') }}</h1>
        <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ $t('allowances.description') }}</p>
      </div>
      <v-btn
        color="indigo-darken-1"
        prepend-icon="mdi-plus"
        class="text-none font-weight-bold shadow-lg shadow-indigo-200"
        rounded="xl"
        @click="openAddModal"
      >
        {{ $t('allowances.add') }}
      </v-btn>
    </div>

    <!-- Table -->
    <v-card class="bg-white dark:bg-gray-800 shadow-sm border border-gray-100 dark:border-gray-700 rounded-xl overflow-hidden" elevation="0">
      <v-table hover>
        <thead class="bg-gray-50 dark:bg-gray-900">
          <tr>
            <th class="text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('allowances.name') }}</th>
            <th class="text-left text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('allowances.desc') }}</th>
            <th class="text-right text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('common.actions') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="allowances.length === 0">
            <td colspan="3" class="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
              No allowance types found.
            </td>
          </tr>
          <tr v-for="type in allowances" :key="type._id">
            <td class="text-sm font-bold text-gray-900 dark:text-white">{{ type.name }}</td>
            <td class="text-sm text-gray-500 dark:text-gray-400">{{ type.description || '-' }}</td>
            <td class="text-right whitespace-nowrap">
              <v-btn
                variant="text"
                color="indigo"
                class="font-weight-bold me-2"
                @click="openEditModal(type)"
              >
                {{ $t('allowances.edit') }}
              </v-btn>
              <v-btn
                variant="text"
                color="error"
                class="font-weight-bold"
                @click="deleteAllowance(type._id)"
              >
                {{ $t('allowances.delete') }}
              </v-btn>
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card>

    <!-- Modal -->
    <v-dialog v-model="showModal" max-width="500px">
      <v-card class="rounded-2xl border border-gray-100 dark:border-gray-700 shadow-2xl">
        <v-form @submit.prevent="saveAllowance">
          <v-card-title class="px-6 py-6 text-xl font-bold text-gray-900 dark:text-white pb-6">
            {{ isEditing ? $t('allowances.edit') : $t('allowances.add') }}
          </v-card-title>
          
          <v-card-text class="px-6 py-0 space-y-4">
            <v-text-field
              v-model="form.name"
              :label="$t('allowances.name')"
              required
              variant="outlined"
              color="indigo"
              density="comfortable"
            ></v-text-field>
            <v-textarea
              v-model="form.description"
              :label="$t('allowances.desc')"
              rows="3"
              variant="outlined"
              color="indigo"
              density="comfortable"
            ></v-textarea>
          </v-card-text>

          <v-card-actions class="bg-gray-50 dark:bg-gray-900 px-6 py-4 flex flex-row-reverse border-t border-gray-100 dark:border-gray-700">
            <v-btn
              type="submit"
              color="indigo-darken-1"
              variant="flat"
              class="ms-3 rounded-lg text-sm font-bold shadow-sm"
              height="44"
            >
              {{ $t('allowances.save') }}
            </v-btn>
            <v-btn
              variant="outlined"
              color="grey-darken-1"
              class="rounded-lg text-sm font-bold shadow-sm bg-white dark:bg-gray-800"
              @click="showModal = false"
              height="44"
            >
              {{ $t('allowances.cancel') }}
            </v-btn>
          </v-card-actions>
        </v-form>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
useHead({ title: 'Allowances Settings' })

import { ref, onMounted } from 'vue'

definePageMeta({ 
  layout: 'app-layout',
  middleware: ['auth', 'module-guard'],
  requiredModule: 'hr'
})

const { $api } = useNuxtApp()
const allowances = ref([])

const showModal = ref(false)
const isEditing = ref(false)
const editingId = ref(null)

const form = ref({
  name: '',
  description: ''
})

const fetchData = async () => {
  try {
    allowances.value = await $api('/hr/allowances')
  } catch (error) {
    console.error('Failed to fetch allowances', error)
  }
}

const openAddModal = () => {
  isEditing.value = false
  editingId.value = null
  form.value = { name: '', description: '' }
  showModal.value = true
}

const openEditModal = (type) => {
  isEditing.value = true
  editingId.value = type._id
  form.value = { name: type.name, description: type.description || '' }
  showModal.value = true
}

const saveAllowance = async () => {
  try {
    if (isEditing.value) {
      await $api(`/hr/allowances/${editingId.value}`, { method: 'PUT', body: form.value })
    } else {
      await $api('/hr/allowances', { method: 'POST', body: form.value })
    }
    showModal.value = false
    fetchData()
  } catch (error) {
    console.error('Failed to save allowance', error)
    alert(error.data?.message || 'Error saving allowance')
  }
}

const deleteAllowance = async (id) => {
  if (!confirm('Are you sure you want to delete this allowance type?')) return
  try {
    await $api(`/hr/allowances/${id}`, { method: 'DELETE' })
    fetchData()
  } catch (error) {
    console.error('Failed to delete', error)
    alert('Failed to delete allowance')
  }
}

onMounted(() => {
  fetchData()
})
</script>
