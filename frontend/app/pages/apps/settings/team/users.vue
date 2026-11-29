<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 sm:bg-gray-100 dark:bg-gray-700 p-4 sm:p-8">
    <div class="max-w-6xl mx-auto space-y-6">
      <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h2 class="text-2xl font-black text-gray-900 dark:text-white tracking-tight truncate">{{ $t('users.title') }}</h2>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ $t('users.description') }}</p>
        </div>
        <v-btn
          @click="openCreateModal"
          color="indigo-darken-1"
          prepend-icon="mdi-plus"
          class="text-none font-bold shadow-lg shadow-indigo-200"
          rounded="xl"
          height="44"
        >
          {{ $t('users.new_staff') }}
        </v-btn>
      </div>

      <div v-if="loading" class="flex justify-center p-12">
        <v-progress-circular indeterminate color="indigo-darken-1" size="40"></v-progress-circular>
      </div>

      <v-card v-else class="rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm" elevation="0">
        <v-table hover>
          <thead class="bg-gray-50 dark:bg-gray-900">
            <tr>
              <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider py-4">{{ $t('users.staff_details') }}</th>
              <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider py-4">{{ $t('users.assigned_role') }}</th>
              <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider py-4">{{ $t('users.linked_employee') }}</th>
              <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider py-4">{{ $t('users.status') }}</th>
              <th class="text-end text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider py-4">{{ $t('users.actions') }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
            <tr v-for="user in users" :key="user._id">
              <td class="whitespace-nowrap py-4">
                <div class="text-sm font-bold text-gray-900 dark:text-white">{{ user.name }}</div>
                <div class="text-xs text-gray-500 dark:text-gray-400 mt-1">{{ user.email }}</div>
              </td>
              <td class="whitespace-nowrap py-4">
                <v-chip color="indigo" size="small" variant="outlined" class="font-bold uppercase">
                  {{ user.role?.name || $t('users.no_role') }}
                </v-chip>
              </td>
              <td class="whitespace-nowrap py-4">
                <span v-if="user.employeeId" class="text-sm font-bold text-gray-900 dark:text-white flex items-center">
                  <v-icon size="small" color="indigo" class="me-1">mdi-account-tie</v-icon>
                  {{ user.employeeId.name }}
                </span>
                <span v-else class="text-sm text-gray-400 italic">
                  {{ $t('users.unassigned') }}
                </span>
              </td>
              <td class="whitespace-nowrap py-4">
                <v-chip
                  :color="user.isActive ? 'success' : 'error'"
                  size="small"
                  variant="tonal"
                  class="font-bold"
                >
                  {{ user.isActive ? $t('users.active') : $t('users.suspended') }}
                </v-chip>
              </td>
              <td class="whitespace-nowrap text-end font-medium py-4">
                <div class="flex items-center justify-end gap-2">
                  <v-btn
                    @click="openEditModal(user)"
                    variant="tonal"
                    color="indigo"
                    size="small"
                    class="font-bold text-none"
                  >
                    {{ $t('users.edit') }}
                  </v-btn>
                  <v-btn
                    @click="toggleStatus(user)"
                    variant="tonal"
                    :color="user.isActive ? 'error' : 'success'"
                    size="small"
                    class="font-bold text-none"
                  >
                    {{ user.isActive ? $t('users.suspend') : $t('users.activate') }}
                  </v-btn>
                </div>
              </td>
            </tr>
            <tr v-if="users.length === 0">
              <td colspan="5" class="py-12 text-center text-gray-500 dark:text-gray-400 text-sm font-bold">{{ $t('users.no_staff_found') }}</td>
            </tr>
          </tbody>
        </v-table>
      </v-card>

      <!-- Create/Edit Staff Modal -->
      <v-dialog v-model="showModal" max-width="500">
        <v-card class="rounded-2xl">
          <v-card-title class="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900">
            <span class="text-lg font-bold text-gray-900 dark:text-white">{{ editingUser ? $t('users.edit_staff') : $t('users.add_staff') }}</span>
            <v-btn icon="mdi-close" variant="text" size="small" @click="showModal = false"></v-btn>
          </v-card-title>
          
          <v-card-text class="p-6">
            <v-form @submit.prevent="saveUser" class="space-y-4 pt-2">
              <v-text-field
                v-model="form.name"
                :label="$t('users.full_name')"
                required
                variant="outlined"
                density="comfortable"
              ></v-text-field>

              <v-text-field
                v-model="form.email"
                :label="$t('users.email_address')"
                type="email"
                required
                variant="outlined"
                density="comfortable"
              ></v-text-field>

              <v-text-field
                v-model="form.password"
                :label="$t('users.password') + (editingUser ? ` (${$t('users.leave_blank')})` : '')"
                type="password"
                :required="!editingUser"
                variant="outlined"
                density="comfortable"
              ></v-text-field>

              <v-select
                v-model="form.roleId"
                :label="$t('users.assigned_role')"
                :items="roles"
                item-title="name"
                item-value="_id"
                required
                variant="outlined"
                density="comfortable"
              ></v-select>

              <v-select
                v-model="form.employeeId"
                :label="$t('users.linked_employee')"
                :items="employees"
                :item-title="item => `${item.name} (${item.position || $t('users.n_a')})`"
                item-value="_id"
                variant="outlined"
                density="comfortable"
                clearable
                :placeholder="$t('users.unassigned')"
              ></v-select>

              <div class="pt-4 flex justify-end gap-3 mt-4">
                <v-btn variant="outlined" color="grey-darken-1" @click="showModal = false" class="text-none font-bold">
                  {{ $t('users.cancel') }}
                </v-btn>
                <v-btn type="submit" color="indigo-darken-1" variant="flat" :loading="saving" :disabled="saving" class="text-none font-bold">
                  {{ saving ? $t('users.saving') : $t('users.save_staff') }}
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
useHead({ title: 'Users' })

import { ref, onMounted } from 'vue'

definePageMeta({
  layout: 'app-layout',
  middleware: ['auth']
})

const { $api } = useNuxtApp()

const users = ref([])
const roles = ref([])
const employees = ref([])
const loading = ref(true)

const showModal = ref(false)
const editingUser = ref(null)
const form = ref({ name: '', email: '', password: '', roleId: '', employeeId: '' })
const saving = ref(false)

const fetchData = async () => {
  try {
    const [usersRes, rolesRes, employeesRes] = await Promise.all([
      $api('/team/users'),
      $api('/team/roles'),
      $api('/team/employees')
    ])
    users.value = usersRes
    roles.value = rolesRes
    employees.value = employeesRes
  } catch (error) {
    console.error('Failed to load team data', error)
  } finally {
    loading.value = false
  }
}

const openCreateModal = () => {
  editingUser.value = null
  form.value = { name: '', email: '', password: '', roleId: '', employeeId: '' }
  showModal.value = true
}

const openEditModal = (user) => {
  editingUser.value = user
  form.value = { 
    name: user.name, 
    email: user.email, 
    password: '', 
    roleId: user.role?._id || '',
    employeeId: user.employeeId?._id || ''
  }
  showModal.value = true
}

const saveUser = async () => {
  saving.value = true
  try {
    if (editingUser.value) {
      const payload = { ...form.value }
      if (!payload.password) delete payload.password // Don't send empty password
      
      await $api(`/team/users/${editingUser.value._id}`, {
        method: 'PUT',
        body: payload
      })
    } else {
      await $api('/team/users', {
        method: 'POST',
        body: form.value
      })
    }
    await fetchData()
    showModal.value = false
  } catch (error) {
    alert(useNuxtApp().$i18n.t('users.failed_save') + ' ' + (error.response?.data?.message || error.message))
  } finally {
    saving.value = false
  }
}

const toggleStatus = async (user) => {
  const newStatus = !user.isActive
  const msg = newStatus ? useNuxtApp().$i18n.t('users.activate_prompt', { name: user.name }) : useNuxtApp().$i18n.t('users.suspend_prompt', { name: user.name })
  if (!confirm(msg)) return
  
  try {
    await $api(`/team/users/${user._id}/status`, {
      method: 'PUT',
      body: { isActive: newStatus }
    })
    user.isActive = newStatus
  } catch (error) {
    alert(useNuxtApp().$i18n.t('users.failed_status'))
  }
}

onMounted(fetchData)
</script>
