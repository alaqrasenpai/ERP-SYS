<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 sm:p-8">
    <div class="max-w-5xl mx-auto space-y-6">
      <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h2 class="text-2xl font-black text-gray-900 dark:text-white tracking-tight truncate">{{ $t('roles.title') }}</h2>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ $t('roles.description') }}</p>
        </div>
        <v-btn
          @click="openCreateModal"
          color="indigo-darken-1"
          prepend-icon="mdi-plus"
          class="text-none font-bold shadow-lg shadow-indigo-200"
          rounded="xl"
          height="44"
        >
          {{ $t('roles.new_role') }}
        </v-btn>
      </div>

      <div v-if="loading" class="flex justify-center p-12">
        <v-progress-circular indeterminate color="indigo-darken-1" size="40"></v-progress-circular>
      </div>

      <v-card v-else class="rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm" elevation="0">
        <v-table hover>
          <thead class="bg-gray-50 dark:bg-gray-900">
            <tr>
              <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider py-4">{{ $t('roles.role_name') }}</th>
              <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider py-4">{{ $t('roles.permissions') }}</th>
              <th class="text-end text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider py-4">{{ $t('roles.actions') }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
            <tr v-for="role in roles" :key="role._id">
              <td class="whitespace-nowrap text-sm font-bold text-gray-900 dark:text-white py-4">
                {{ role.name }}
                <v-chip v-if="role.permissions.includes('*')" color="success" size="x-small" variant="tonal" class="ms-2 font-bold uppercase">
                  {{ $t('roles.super_admin') }}
                </v-chip>
              </td>
              <td class="py-4">
                <div class="flex flex-wrap gap-1 max-w-lg">
                  <v-chip v-if="role.permissions.includes('*')" color="grey" size="x-small" variant="tonal" class="font-bold uppercase">
                    {{ $t('roles.all_access') }}
                  </v-chip>
                  <v-chip v-else v-for="perm in role.permissions" :key="perm" color="indigo" size="x-small" variant="outlined" class="font-bold">
                    {{ perm }}
                  </v-chip>
                  <span v-if="!role.permissions.includes('*') && role.permissions.length === 0" class="text-xs text-gray-400">{{ $t('roles.no_permissions') }}</span>
                </div>
              </td>
              <td class="whitespace-nowrap text-end font-medium py-4">
                <div class="flex items-center justify-end gap-2">
                  <v-btn
                    @click="openEditModal(role)"
                    :disabled="role.name === 'Admin' || role.name === 'Store Admin'"
                    variant="tonal"
                    color="indigo"
                    size="small"
                    class="font-bold text-none"
                  >
                    {{ $t('roles.edit') }}
                  </v-btn>
                  <v-btn
                    @click="deleteRole(role)"
                    :disabled="role.name === 'Admin' || role.name === 'Store Admin'"
                    variant="tonal"
                    color="error"
                    size="small"
                    class="font-bold text-none"
                  >
                    {{ $t('roles.delete') }}
                  </v-btn>
                </div>
              </td>
            </tr>
            <tr v-if="roles.length === 0">
              <td colspan="3" class="py-12 text-center text-gray-500 dark:text-gray-400 text-sm font-bold">{{ $t('roles.no_roles_found') }}</td>
            </tr>
          </tbody>
        </v-table>
      </v-card>

      <!-- Create/Edit Role Modal -->
      <v-dialog v-model="showModal" max-width="800" scrollable>
        <v-card class="rounded-2xl">
          <v-card-title class="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900">
            <span class="text-lg font-bold text-gray-900 dark:text-white">{{ editingRole ? $t('roles.edit_role') : $t('roles.create_new_role') }}</span>
            <v-btn icon="mdi-close" variant="text" size="small" @click="showModal = false"></v-btn>
          </v-card-title>
          
          <v-card-text class="p-6" style="max-height: 70vh;">
            <v-form @submit.prevent="saveRole" class="space-y-6 pt-2">
              <!-- Role Name -->
              <v-text-field
                v-model="form.name"
                :label="$t('roles.role_name')"
                :placeholder="$t('roles.role_name_placeholder')"
                required
                variant="outlined"
                density="comfortable"
              ></v-text-field>

              <!-- Permissions Grid -->
              <div>
                <div class="flex justify-between items-end mb-3">
                  <label class="block text-sm font-bold text-gray-700 dark:text-gray-300">{{ $t('roles.granular_permissions') }}</label>
                  <div class="flex items-center gap-3">
                    <v-btn variant="text" color="indigo" size="small" class="text-none font-bold" @click="selectAll">{{ $t('roles.select_all') }}</v-btn>
                    <v-btn variant="text" color="grey" size="small" class="text-none font-bold" @click="form.permissions = []">{{ $t('roles.clear_all') }}</v-btn>
                  </div>
                </div>
                
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <v-card v-for="group in permissionGroups" :key="group.group" class="border border-gray-100 dark:border-gray-700 rounded-xl" elevation="0">
                    <div class="bg-gray-50 dark:bg-gray-900 px-4 py-3 border-b border-gray-100 dark:border-gray-700 font-bold text-xs text-gray-700 dark:text-gray-300 uppercase tracking-wide">
                      {{ $t(`roles.groups.${group.group}`) }}
                    </div>
                    <div class="p-4 space-y-1">
                      <v-checkbox
                        v-for="perm in group.perms"
                        :key="perm.id"
                        v-model="form.permissions"
                        :value="perm.id"
                        :label="$t(`roles.groups.${perm.label}`)"
                        color="indigo"
                        density="compact"
                        hide-details
                        class="mt-0 font-medium text-sm"
                      ></v-checkbox>
                    </div>
                  </v-card>
                </div>
              </div>

              <div class="pt-4 flex justify-end gap-3 mt-8">
                <v-btn variant="outlined" color="grey-darken-1" @click="showModal = false" class="text-none font-bold">
                  {{ $t('roles.cancel') }}
                </v-btn>
                <v-btn type="submit" color="indigo-darken-1" variant="flat" :loading="saving" :disabled="saving" class="text-none font-bold">
                  {{ saving ? $t('roles.saving') : $t('roles.save_role') }}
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
useHead({ title: 'Roles' })

import { ref, onMounted } from 'vue'

definePageMeta({
  layout: 'app-layout',
  middleware: ['auth']
})

const { $api } = useNuxtApp()

const roles = ref([])
const loading = ref(true)

const showModal = ref(false)
const editingRole = ref(null)
const form = ref({ name: '', permissions: [] })
const saving = ref(false)

const permissionGroups = [
  { group: 'inventory_supply_chain', perms: [{ id: 'inventory:read', label: 'read_products_stock' }, { id: 'inventory:write', label: 'manage_products_stock' }] },
  { group: 'pos', perms: [{ id: 'pos:create', label: 'create_orders' }, { id: 'pos:write', label: 'manage_shifts' }] },
  { group: 'finance_accounting', perms: [{ id: 'accounting:read', label: 'read_ledgers_transactions' }, { id: 'accounting:write', label: 'manage_accounting' }] },
  { group: 'hr_payroll', perms: [{ id: 'hr:read', label: 'read_employee_data' }, { id: 'hr:write', label: 'manage_employees_payroll' }] },
  { group: 'ess', perms: [{ id: 'ess:read', label: 'access_ess_portal' }] },
  { group: 'digital_archive', perms: [{ id: 'archive:read', label: 'read_files' }, { id: 'archive:write', label: 'upload_delete_files' }] },
  { group: 'team_access', perms: [{ id: 'team:manage', label: 'manage_users_roles' }] },
]

const fetchRoles = async () => {
  try {
    roles.value = await $api('/team/roles')
  } catch (error) {
    console.error('Failed to load roles', error)
  } finally {
    loading.value = false
  }
}

const openCreateModal = () => {
  editingRole.value = null
  form.value = { name: '', permissions: [] }
  showModal.value = true
}

const openEditModal = (role) => {
  editingRole.value = role
  form.value = { name: role.name, permissions: [...role.permissions] }
  showModal.value = true
}

const selectAll = () => {
  form.value.permissions = permissionGroups.flatMap(g => g.perms.map(p => p.id))
}

const saveRole = async () => {
  saving.value = true
  try {
    if (editingRole.value) {
      await $api(`/team/roles/${editingRole.value._id}`, {
        method: 'PUT',
        body: form.value
      })
    } else {
      await $api('/team/roles', {
        method: 'POST',
        body: form.value
      })
    }
    await fetchRoles()
    showModal.value = false
  } catch (error) {
    alert(useNuxtApp().$i18n.t('roles.failed_save') + ' ' + (error.response?.data?.message || error.message))
  } finally {
    saving.value = false
  }
}

const deleteRole = async (role) => {
  if (!confirm(`${useNuxtApp().$i18n.t('roles.confirm_delete')} "${role.name}"?`)) return
  try {
    await $api(`/team/roles/${role._id}`, { method: 'DELETE' })
    await fetchRoles()
  } catch (error) {
    alert(error.response?.data?.message || useNuxtApp().$i18n.t('roles.failed_delete'))
  }
}

onMounted(fetchRoles)
</script>
