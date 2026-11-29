<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 sm:p-6 lg:p-8">
    <div class="max-w-7xl mx-auto">
      <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
        <div>
          <h1 class="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">{{ $t('structure.title') }}</h1>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ $t('structure.description') }}</p>
        </div>
        <div class="flex flex-row flex-nowrap gap-2 w-full lg:w-auto overflow-x-auto pb-2 lg:pb-0 shrink-0">
          <v-btn
            @click="openAddModal()"
            color="indigo-darken-1"
            prepend-icon="mdi-plus"
            class="text-none font-bold shadow-lg shadow-indigo-200"
            rounded="xl"
            height="44"
          >
            {{ $t('structure.add_department') }}
          </v-btn>
        </div>
      </div>

      <!-- Structure Tree Table -->
      <v-card class="rounded-xl border border-gray-100 dark:border-gray-700 overflow-hidden mb-8" elevation="0">
        <v-table hover>
          <thead class="bg-gray-50 dark:bg-gray-900">
            <tr>
              <th class="text-start text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('structure.department_name') }}</th>
              <th class="text-start text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('structure.code') }}</th>
              <th class="text-start text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('structure.manager') }}</th>
              <th class="text-end text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('structure.actions') }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
            <tr v-for="dept in sortedDepartments" :key="dept._id">
              <td>
                <div class="flex items-center py-2" :style="{ paddingInlineStart: `${getDepth(dept._id) * 2}rem` }">
                  <v-icon v-if="getDepth(dept._id) > 0" size="small" class="text-gray-300 me-2 rtl:rotate-180">mdi-chevron-right</v-icon>
                  <div class="text-sm font-bold text-gray-900 dark:text-white">{{ dept.name }}</div>
                </div>
              </td>
              <td class="text-sm font-mono text-gray-500 dark:text-gray-400">
                {{ dept.code }}
              </td>
              <td>
                <div class="flex items-center">
                  <v-avatar v-if="dept.managerId" color="indigo-lighten-4" size="32" class="me-3">
                    <span class="text-indigo-700 font-bold text-xs">{{ dept.managerId.name.charAt(0) }}</span>
                  </v-avatar>
                  <span v-if="dept.managerId" class="text-sm text-gray-700 dark:text-gray-300">{{ dept.managerId.name }}</span>
                  <span v-else class="text-sm text-gray-400 italic">{{ $t('structure.no_manager') }}</span>
                </div>
              </td>
              <td class="text-end font-medium">
                <div class="flex items-center justify-end gap-2">
                  <v-btn variant="tonal" color="indigo" size="small" class="font-bold text-none" @click="openEditModal(dept)">{{ $t('structure.edit') }}</v-btn>
                  <v-btn variant="tonal" color="error" size="small" class="font-bold text-none" @click="deleteDepartment(dept._id)">{{ $t('structure.delete') }}</v-btn>
                </div>
              </td>
            </tr>
            <tr v-if="departments.length === 0 && !loading">
              <td colspan="4" class="py-12 text-center text-sm text-gray-500 dark:text-gray-400 font-bold">
                {{ $t('structure.no_departments_found') }}
              </td>
            </tr>
            <tr v-if="loading">
              <td colspan="4" class="py-12 text-center text-sm text-gray-500 dark:text-gray-400 font-bold">
                <v-progress-circular indeterminate color="indigo-darken-1" size="30"></v-progress-circular>
                <span class="ms-3">{{ $t('structure.loading') }}</span>
              </td>
            </tr>
          </tbody>
        </v-table>
      </v-card>

      <!-- Add/Edit Modal -->
      <v-dialog v-model="showModal" max-width="500">
        <v-card class="rounded-2xl">
          <v-card-title class="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900">
            <span class="text-xl font-bold text-gray-900 dark:text-white">{{ isEditing ? $t('structure.edit_department') : $t('structure.create_department') }}</span>
            <v-btn icon="mdi-close" variant="text" size="small" @click="showModal = false"></v-btn>
          </v-card-title>
          
          <v-card-text class="p-6">
            <v-form @submit.prevent="saveDepartment" class="space-y-4 pt-2">
              <v-text-field
                v-model="form.name"
                :label="$t('structure.department_name_req')"
                required
                variant="outlined"
                density="comfortable"
              ></v-text-field>

              <v-text-field
                v-model="form.code"
                :label="$t('structure.code_req')"
                required
                variant="outlined"
                density="comfortable"
                class="font-mono uppercase"
              ></v-text-field>

              <v-select
                v-model="form.parentDepartmentId"
                :label="$t('structure.parent_department')"
                :items="departments.filter(dep => dep._id !== editingId)"
                item-title="name"
                item-value="_id"
                variant="outlined"
                density="comfortable"
                clearable
                :placeholder="$t('structure.none_top_level')"
              ></v-select>

              <v-select
                v-model="form.managerId"
                :label="$t('structure.manager')"
                :items="employees"
                item-title="name"
                item-value="_id"
                variant="outlined"
                density="comfortable"
                clearable
                :placeholder="$t('structure.unassigned')"
              ></v-select>

              <v-textarea
                v-model="form.description"
                :label="$t('structure.dept_description')"
                rows="3"
                variant="outlined"
                density="comfortable"
              ></v-textarea>

              <div class="pt-4 flex justify-end gap-3">
                <v-btn variant="outlined" color="grey-darken-1" @click="showModal = false" class="text-none font-bold">
                  {{ $t('structure.cancel') }}
                </v-btn>
                <v-btn type="submit" color="indigo-darken-1" variant="flat" class="text-none font-bold">
                  {{ isEditing ? $t('structure.save_changes') : $t('structure.create') }}
                </v-btn>
              </div>
            </v-form>
          </v-card-text>
        </v-card>
      </v-dialog>

    </div>
  </div>
</template>

<script setup>
useHead({ title: 'Structure' })

import { ref, computed, onMounted } from 'vue'

definePageMeta({ 
  layout: 'app-layout',
  middleware: ['auth', 'module-guard'],
  requiredModule: 'hr'
})

const { $api } = useNuxtApp()
const departments = ref([])
const employees = ref([])
const loading = ref(true)

const showModal = ref(false)
const isEditing = ref(false)
const editingId = ref(null)

const form = ref({
  name: '',
  code: '',
  parentDepartmentId: null,
  managerId: null,
  description: ''
})

const fetchDepartments = async () => {
  loading.value = true
  try {
    departments.value = await $api('/hr/departments')
    employees.value = await $api('/hr/employees')
  } catch (error) {
    console.error('Failed to fetch data', error)
  } finally {
    loading.value = false
  }
}

// Simple logic to order departments hierarchically
const sortedDepartments = computed(() => {
  const map = {}
  const roots = []
  
  departments.value.forEach(d => {
    map[d._id] = { ...d, children: [] }
  })
  
  departments.value.forEach(d => {
    if (d.parentDepartmentId && d.parentDepartmentId._id && map[d.parentDepartmentId._id]) {
      map[d.parentDepartmentId._id].children.push(map[d._id])
    } else if (d.parentDepartmentId && map[d.parentDepartmentId]) {
      map[d.parentDepartmentId].children.push(map[d._id])
    } else {
      roots.push(map[d._id])
    }
  })
  
  const flat = []
  const traverse = (node, depth) => {
    node.depth = depth
    flat.push(node)
    node.children.forEach(c => traverse(c, depth + 1))
  }
  
  roots.forEach(r => traverse(r, 0))
  return flat
})

const getDepth = (id) => {
  const d = sortedDepartments.value.find(dep => dep._id === id)
  return d ? d.depth : 0
}

const openAddModal = () => {
  isEditing.value = false
  editingId.value = null
  form.value = { name: '', code: '', parentDepartmentId: null, managerId: null, description: '' }
  showModal.value = true
}

const openEditModal = (dept) => {
  isEditing.value = true
  editingId.value = dept._id
  form.value = {
    name: dept.name,
    code: dept.code,
    parentDepartmentId: dept.parentDepartmentId?._id || dept.parentDepartmentId || null,
    managerId: dept.managerId?._id || dept.managerId || null,
    description: dept.description || ''
  }
  showModal.value = true
}

const saveDepartment = async () => {
  try {
    const payload = { ...form.value }
    if (!payload.parentDepartmentId) delete payload.parentDepartmentId
    if (!payload.managerId) delete payload.managerId
    
    if (isEditing.value) {
      await $api(`/hr/departments/${editingId.value}`, { method: 'PUT', body: payload })
    } else {
      await $api('/hr/departments', { method: 'POST', body: payload })
    }
    
    showModal.value = false
    fetchDepartments()
  } catch (error) {
    alert(error.data?.message || useNuxtApp().$i18n.t('structure.failed_save'))
  }
}

const deleteDepartment = async (id) => {
  if (!confirm(useNuxtApp().$i18n.t('structure.delete_prompt'))) return
  try {
    await $api(`/hr/departments/${id}`, { method: 'DELETE' })
    fetchDepartments()
  } catch (error) {
    alert(error.data?.message || useNuxtApp().$i18n.t('structure.failed_delete'))
  }
}

onMounted(() => {
  fetchDepartments()
})
</script>
