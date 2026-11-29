<template>
  <div class="p-4 sm:p-6 lg:p-8">
    <!-- Header -->
    <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
      <div>
        <h1 class="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">{{ $t('departments.title') }}</h1>
        <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ $t('departments.description') }}</p>
      </div>
      <v-btn color="indigo-darken-1" prepend-icon="mdi-plus" class="text-none font-weight-bold shadow-lg shadow-indigo-200" rounded="xl" @click="openAddModal">
        {{ $t('departments.add') }}
      </v-btn>
    </div>

    <!-- Table -->
    <v-card class="rounded-xl border border-gray-100 dark:border-gray-700 overflow-hidden" elevation="0">
      <v-table hover>
        <thead class="bg-gray-50 dark:bg-gray-900">
          <tr>
            <th class="text-start text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('departments.name') }}</th>
            <th class="text-start text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('departments.code') }}</th>
            <th class="text-start text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('departments.manager') }}</th>
            <th class="text-start text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('departments.parent') }}</th>
            <th class="text-end text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('departments.actions') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="dept in hierarchicalDepartments" :key="dept._id" class="hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors">
            <td>
              <div class="flex items-center" :style="{ 'padding-inline-start': dept.level > 0 ? `${dept.level * 2.5}rem` : '0' }">
                <div v-if="dept.level > 0" class="text-gray-300 dark:text-gray-600 me-3 flex-shrink-0 flex items-center justify-center">
                  <v-icon size="small" class="rtl:-scale-x-100">mdi-chevron-right</v-icon>
                </div>
                <v-avatar :color="dept.level === 0 ? 'indigo-darken-1' : 'indigo-lighten-5'" size="40" class="me-3 font-weight-bold" :class="dept.level === 0 ? 'text-white' : 'text-indigo-700'">
                  {{ dept.name.charAt(0) }}
                </v-avatar>
                <div>
                  <div class="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    {{ dept.name }}
                    <v-chip v-if="dept.level === 0" size="x-small" color="amber" variant="tonal" class="font-weight-bold uppercase">Main</v-chip>
                  </div>
                  <div class="text-xs text-gray-500">{{ dept.description || '' }}</div>
                </div>
              </div>
            </td>
            <td class="text-sm text-gray-500 dark:text-gray-400 font-mono">{{ dept.code }}</td>
            <td class="text-sm text-gray-500 dark:text-gray-400">
              <v-chip v-if="dept.managerId" size="small" color="success" variant="tonal" class="font-weight-medium">{{ dept.managerId.name }}</v-chip>
              <span v-else class="text-xs text-gray-400">{{ $t('departments.no_manager') }}</span>
            </td>
            <td class="text-sm text-gray-500 dark:text-gray-400">
              {{ dept.parentDepartmentId ? dept.parentDepartmentId.name : $t('departments.no_parent') }}
            </td>
            <td class="text-end whitespace-nowrap">
              <v-btn variant="text" color="indigo" class="font-weight-bold me-2" @click="openEditModal(dept)">{{ $t('departments.edit') }}</v-btn>
              <v-btn variant="text" color="error" class="font-weight-bold" @click="deleteDepartment(dept._id)">{{ $t('departments.delete') }}</v-btn>
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card>

    <!-- Modal -->
    <v-dialog v-model="showModal" max-width="600px">
      <v-card class="rounded-2xl border border-gray-100 dark:border-gray-700 shadow-2xl">
        <v-form @submit.prevent="saveDepartment">
          <v-card-title class="px-6 py-6 text-xl font-bold text-gray-900 dark:text-white">
            {{ isEditing ? $t('departments.edit') : $t('departments.add') }}
          </v-card-title>

          <v-card-text class="px-6 py-0 space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <v-text-field v-model="form.name" :label="$t('departments.name')" required variant="outlined" color="indigo" density="comfortable"></v-text-field>
              <v-text-field v-model="form.code" :label="$t('departments.code')" required variant="outlined" color="indigo" density="comfortable"></v-text-field>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <v-select v-model="form.managerId" :label="$t('departments.manager')" :items="employees" item-title="name" item-value="_id" variant="outlined" color="indigo" density="comfortable" clearable></v-select>
              <v-select v-model="form.parentDepartmentId" :label="$t('departments.parent')" :items="availableParentDepartments" item-title="name" item-value="_id" variant="outlined" color="indigo" density="comfortable" clearable></v-select>
            </div>
            <v-textarea v-model="form.description" :label="$t('departments.desc')" rows="2" variant="outlined" color="indigo" density="comfortable"></v-textarea>
          </v-card-text>

          <v-card-actions class="bg-gray-50 dark:bg-gray-900 px-6 py-4 flex flex-row-reverse border-t border-gray-100 dark:border-gray-700">
            <v-btn type="submit" color="indigo-darken-1" variant="flat" class="ms-3 rounded-lg text-sm font-bold shadow-sm" height="44">{{ $t('departments.save') }}</v-btn>
            <v-btn variant="outlined" color="grey-darken-1" class="rounded-lg text-sm font-bold shadow-sm bg-white dark:bg-gray-800" @click="showModal = false" height="44">{{ $t('departments.cancel') }}</v-btn>
          </v-card-actions>
        </v-form>
      </v-card>
    </v-dialog>

  </div>
</template>

<script setup>
useHead({ title: 'Departments' })

import { ref, computed, onMounted } from 'vue'

definePageMeta({ 
  layout: 'app-layout',
  middleware: ['auth', 'module-guard'],
  requiredModule: 'hr'
})

const { $api } = useNuxtApp()
const departments = ref([])
const employees = ref([])

const showModal = ref(false)
const isEditing = ref(false)
const editingId = ref(null)

const form = ref({
  name: '',
  code: '',
  managerId: null,
  parentDepartmentId: null,
  description: ''
})

const availableParentDepartments = computed(() => {
  if (!isEditing.value) return departments.value
  return departments.value.filter(d => d._id !== editingId.value && d.parentDepartmentId?._id !== editingId.value)
})

const hierarchicalDepartments = computed(() => {
  if (!departments.value || departments.value.length === 0) return []
  
  const result = []
  const visited = new Set()
  
  const traverse = (parentId, level) => {
    const children = departments.value.filter(d => {
      const pId = d.parentDepartmentId?._id || d.parentDepartmentId || null;
      return pId === parentId;
    })
    
    for (const child of children) {
      if (visited.has(child._id)) continue;
      visited.add(child._id)
      result.push({ ...child, level })
      traverse(child._id, level + 1)
    }
  }
  
  // start with roots (no parent)
  traverse(null, 0)
  
  // catch any disconnected parts (if a parent was deleted but reference kept, or bad data)
  const unvisited = departments.value.filter(d => !visited.has(d._id))
  for (const child of unvisited) {
    if (visited.has(child._id)) continue;
    visited.add(child._id)
    result.push({ ...child, level: 0 })
    traverse(child._id, 1)
  }
  
  return result
})

const fetchData = async () => {
  try {
    departments.value = await $api('/hr/departments')
    employees.value = await $api('/hr/employees')
  } catch (error) {
    console.error('Failed to fetch data', error)
  }
}

const openAddModal = () => {
  isEditing.value = false
  editingId.value = null
  form.value = {
    name: '', code: '', managerId: null, parentDepartmentId: null, description: ''
  }
  showModal.value = true
}

const openEditModal = (dept) => {
  isEditing.value = true
  editingId.value = dept._id
  form.value = { 
    name: dept.name, 
    code: dept.code, 
    managerId: dept.managerId?._id || dept.managerId || null, 
    parentDepartmentId: dept.parentDepartmentId?._id || dept.parentDepartmentId || null, 
    description: dept.description || '' 
  }
  showModal.value = true
}

const saveDepartment = async () => {
  try {
    const payload = { ...form.value }
    if (!payload.managerId) payload.managerId = null
    if (!payload.parentDepartmentId) payload.parentDepartmentId = null

    if (isEditing.value) {
      await $api(`/hr/departments/${editingId.value}`, { method: 'PUT', body: payload })
    } else {
      await $api('/hr/departments', { method: 'POST', body: payload })
    }
    showModal.value = false
    fetchData()
  } catch (error) {
    console.error('Failed to save department', error)
    alert(error.data?.message || 'Error saving department')
  }
}

const deleteDepartment = async (id) => {
  if (!confirm('Are you sure you want to delete this department?')) return
  try {
    await $api(`/hr/departments/${id}`, { method: 'DELETE' })
    fetchData()
  } catch (error) {
    console.error('Failed to delete', error)
    alert('Failed to delete department')
  }
}

onMounted(() => {
  fetchData()
})
</script>
