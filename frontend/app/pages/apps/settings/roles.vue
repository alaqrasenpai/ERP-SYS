<template>
  <div class="min-h-screen p-4 sm:p-8">
    <div class="max-w-7xl mx-auto">
      <div class="flex justify-between items-center mb-8">
        <div>
          <h1 class="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">{{ $t('roles.title', 'Roles & Permissions') }}</h1>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ $t('roles.description', 'Manage system roles and their access levels') }}</p>
        </div>
        <div class="flex gap-4">
          <v-btn
            @click="openAddModal"
            color="indigo"
            elevation="0"
            class="text-none font-bold"
            height="44"
          >
            <template v-slot:prepend>
              <svg class="w-4 h-4 me-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
            </template>
            {{ $t('roles.add_role', 'Add New Role') }}
          </v-btn>
        </div>
      </div>

      <v-card class="rounded-xl" elevation="0" border>
        <v-table hover>
          <thead>
            <tr>
              <th class="text-start text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('roles.name', 'Role Name') }}</th>
              <th class="text-start text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('roles.permissions', 'Permissions Count') }}</th>
              <th class="text-start text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('roles.actions', 'Actions') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="roles.length === 0">
              <td colspan="3" class="px-6 py-8 text-center text-sm text-gray-500 dark:text-gray-400">No roles found.</td>
            </tr>
            <tr v-for="role in roles" :key="role._id">
              <td class="text-sm font-semibold text-gray-900 dark:text-white">{{ role.name }}</td>
              <td class="text-sm text-gray-500 dark:text-gray-400">
                <v-chip v-if="role.permissions.includes('*')" color="error" size="small" variant="tonal" class="font-bold">Full Access (Super)</v-chip>
                <span v-else>{{ role.permissions.length }} permissions</span>
              </td>
              <td class="text-sm text-start font-medium">
                <v-btn
                  @click="openEditModal(role)"
                  variant="text"
                  color="indigo"
                  size="small"
                  class="text-none font-bold me-2"
                >
                  {{ $t('roles.edit', 'Edit') }}
                </v-btn>
                <v-btn
                  v-if="role.name !== 'Admin' && role.name !== 'Store Admin'"
                  @click="deleteRole(role._id)"
                  variant="text"
                  color="error"
                  size="small"
                  class="text-none font-bold"
                >
                  {{ $t('roles.delete', 'Delete') }}
                </v-btn>
              </td>
            </tr>
          </tbody>
        </v-table>
      </v-card>

      <!-- Add/Edit Role Modal -->
      <v-dialog v-model="showModal" max-width="900" scrollable>
        <v-card class="rounded-2xl">
          <v-form @submit.prevent="saveRole">
            <v-card-title class="px-6 py-5 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
              <span class="text-xl font-bold text-gray-900 dark:text-white">{{ isEditMode ? $t('roles.edit_role', 'Edit Role') : $t('roles.add_new_role', 'Add New Role') }}</span>
              <v-btn icon variant="text" size="small" @click="showModal = false">
                <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </v-btn>
            </v-card-title>

            <v-card-text class="px-6 py-6 bg-gray-50 dark:bg-gray-800/50">
              <div class="mb-6">
                <v-text-field
                  v-model="form.name"
                  :label="$t('roles.role_name', 'Role Name')"
                  variant="outlined"
                  required
                  hide-details
                ></v-text-field>
              </div>

              <v-alert
                v-if="form.name === 'Admin' || form.name === 'Store Admin'"
                type="warning"
                variant="tonal"
                class="rounded-xl mb-6"
              >
                <p class="text-sm font-medium">{{ $t('roles.system_role_warning', 'This is a system role. It automatically has full access to all features.') }}</p>
              </v-alert>

              <div v-else>
                <h4 class="text-lg font-bold text-gray-900 dark:text-white mb-4">{{ $t('roles.module_permissions', 'Module Permissions') }}</h4>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <v-card v-for="(perms, moduleName) in availablePermissions" :key="moduleName" variant="outlined" class="p-4 rounded-xl">
                    <h5 class="font-bold text-gray-800 dark:text-gray-200 mb-3 capitalize">{{ $t(`permissions.module_${moduleName}`, moduleName.replace(/_/g, ' ')) }}</h5>
                    <div class="space-y-1">
                      <v-checkbox
                        v-for="p in perms"
                        :key="p.value"
                        :value="p.value"
                        v-model="form.permissions"
                        :label="$t(p.labelKey, p.fallback)"
                        color="indigo"
                        density="compact"
                        hide-details
                        class="mt-0"
                      ></v-checkbox>
                    </div>
                  </v-card>
                </div>
              </div>
            </v-card-text>

            <v-card-actions class="bg-white dark:bg-gray-900 px-6 py-4 flex flex-row-reverse border-t border-gray-100 dark:border-gray-700">
              <v-btn
                type="submit"
                color="indigo"
                variant="flat"
                class="text-none font-bold ms-3"
              >
                {{ $t('roles.save', 'Save Role') }}
              </v-btn>
              <v-btn
                @click="showModal = false"
                color="grey-darken-1"
                variant="outlined"
                class="text-none font-bold"
              >
                {{ $t('roles.cancel', 'Cancel') }}
              </v-btn>
            </v-card-actions>
          </v-form>
        </v-card>
      </v-dialog>
    </div>
  </div>
</template>

<script setup>
useHead({ title: 'Roles & Permissions' })
definePageMeta({ layout: 'app-layout', middleware: ['auth'] })

import { ref, onMounted } from 'vue'

const { $api } = useNuxtApp()
const roles = ref([])
const showModal = ref(false)
const isEditMode = ref(false)
const editRoleId = ref(null)

const form = ref({ name: '', permissions: [] })

const availablePermissions = {
  hr_dashboard: [
    { labelKey: 'permissions.hr_dashboard_view', fallback: 'View HR Dashboard', value: 'hr:dashboard:read' }
  ],
  hr_employees: [
    { labelKey: 'permissions.hr_employees_view', fallback: 'View Employees', value: 'hr:employees:read' },
    { labelKey: 'permissions.hr_employees_manage', fallback: 'Manage Employees', value: 'hr:employees:manage' }
  ],
  hr_departments: [
    { labelKey: 'permissions.hr_departments_view', fallback: 'View Departments', value: 'hr:departments:read' },
    { labelKey: 'permissions.hr_departments_manage', fallback: 'Manage Departments', value: 'hr:departments:manage' }
  ],
  hr_attendance: [
    { labelKey: 'permissions.hr_attendance_view', fallback: 'View Attendance', value: 'hr:attendance:read' },
    { labelKey: 'permissions.hr_attendance_manage', fallback: 'Manage Attendance & Overtime', value: 'hr:attendance:manage' }
  ],
  hr_shifts_leaves: [
    { labelKey: 'permissions.hr_shifts_view', fallback: 'View Shifts & Holidays', value: 'hr:shifts:read' },
    { labelKey: 'permissions.hr_shifts_manage', fallback: 'Manage Shifts & Holidays', value: 'hr:shifts:manage' },
    { labelKey: 'permissions.hr_leaves_view', fallback: 'View Leaves', value: 'hr:leaves:read' },
    { labelKey: 'permissions.hr_leaves_manage', fallback: 'Manage Leaves', value: 'hr:leaves:manage' }
  ],
  hr_payroll_financials: [
    { labelKey: 'permissions.hr_payroll_view', fallback: 'View Payroll', value: 'hr:payroll:read' },
    { labelKey: 'permissions.hr_payroll_manage', fallback: 'Manage Payroll', value: 'hr:payroll:manage' },
    { labelKey: 'permissions.hr_allowances_view', fallback: 'View Allowances', value: 'hr:allowances:read' },
    { labelKey: 'permissions.hr_allowances_manage', fallback: 'Manage Allowances', value: 'hr:allowances:manage' }
  ],
  hr_devices: [
    { labelKey: 'permissions.hr_devices_view', fallback: 'View Devices & Logs', value: 'hr:devices:read' },
    { labelKey: 'permissions.hr_devices_manage', fallback: 'Manage Devices', value: 'hr:devices:manage' }
  ],
  inventory: [
    { labelKey: 'permissions.inventory_read', fallback: 'Read Inventory (Items, Stock)', value: 'inventory:read' },
    { labelKey: 'permissions.inventory_manage', fallback: 'Manage Inventory', value: 'inventory:manage' }
  ],
  finance: [
    { labelKey: 'permissions.finance_read', fallback: 'Read Finance (Accounts)', value: 'finance:read' },
    { labelKey: 'permissions.finance_manage', fallback: 'Manage Finance', value: 'finance:manage' }
  ],
  store_pos: [
    { labelKey: 'permissions.store_pos_use', fallback: 'Use Retail POS', value: 'store_pos:use' },
    { labelKey: 'permissions.store_pos_manage', fallback: 'Manage Retail POS (Categories, Setup)', value: 'store_pos:manage' }
  ],
  restaurant: [
    { labelKey: 'permissions.restaurant_use', fallback: 'Use Restaurant (Orders, Tables, Kitchen)', value: 'restaurant:use' },
    { labelKey: 'permissions.restaurant_manage', fallback: 'Manage Restaurant (Sections, Menu Setup)', value: 'restaurant:manage' }
  ],
  crm: [
    { labelKey: 'permissions.crm_read', fallback: 'Read CRM', value: 'crm:read' },
    { labelKey: 'permissions.crm_manage', fallback: 'Manage CRM', value: 'crm:manage' }
  ],
  settings: [
    { labelKey: 'permissions.settings_manage', fallback: 'Manage System Settings', value: 'settings:manage' }
  ],
  team: [
    { labelKey: 'permissions.team_manage', fallback: 'Manage Users and Roles', value: 'team:manage' }
  ]
}

const fetchRoles = async () => {
  try {
    roles.value = await $api('/team/roles')
  } catch (err) {
    console.error(err)
  }
}

const openAddModal = () => {
  isEditMode.value = false
  editRoleId.value = null
  form.value = { name: '', permissions: [] }
  showModal.value = true
}

const openEditModal = (role) => {
  isEditMode.value = true
  editRoleId.value = role._id
  form.value = {
    name: role.name,
    permissions: [...role.permissions]
  }
  showModal.value = true
}

const saveRole = async () => {
  try {
    if (isEditMode.value) {
      await $api(`/team/roles/${editRoleId.value}`, { method: 'PUT', body: form.value })
    } else {
      await $api('/team/roles', { method: 'POST', body: form.value })
    }
    showModal.value = false
    fetchRoles()
  } catch (err) {
    alert(err.data?.message || 'Error saving role')
  }
}

const deleteRole = async (id) => {
  if (!confirm('Are you sure you want to delete this role?')) return
  try {
    await $api(`/team/roles/${id}`, { method: 'DELETE' })
    fetchRoles()
  } catch (err) {
    alert(err.data?.message || 'Error deleting role')
  }
}

onMounted(() => fetchRoles())
</script>
