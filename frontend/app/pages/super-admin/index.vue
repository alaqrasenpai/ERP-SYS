<template>
  <div class="p-4 sm:p-8">
    <div class="max-w-7xl mx-auto space-y-6">
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
        <div>
          <h2 class="text-3xl font-black text-gray-900 dark:text-white tracking-tight">SaaS Control Panel</h2>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage all tenant stores and sub-accounts.</p>
        </div>
        <NuxtLink to="/super-admin/onboard" class="mt-4 sm:mt-0">
          <v-btn
            color="red-darken-1"
            prepend-icon="mdi-plus"
            class="text-none font-bold shadow-lg shadow-red-200"
            rounded="xl"
            height="44"
          >
            Onboard New Store
          </v-btn>
        </NuxtLink>
      </div>

      <div v-if="loading" class="flex justify-center p-12">
        <v-progress-circular indeterminate color="red-darken-1" size="40"></v-progress-circular>
      </div>

      <v-card v-else class="rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm" elevation="0">
        <v-table hover>
          <thead class="bg-gray-50 dark:bg-gray-900">
            <tr>
              <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider py-4">Store Details</th>
              <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider py-4">Tenant ID / DB</th>
              <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider py-4">Modules</th>
              <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider py-4">Status</th>
              <th class="text-end text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider py-4">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
            <tr v-for="tenant in tenants" :key="tenant._id">
              <td class="whitespace-nowrap py-4">
                <div class="text-sm font-bold text-gray-900 dark:text-white">{{ tenant.name }}</div>
                <div class="text-xs text-gray-500 dark:text-gray-400 mt-1">Created: {{ new Date(tenant.createdAt).toLocaleDateString() }}</div>
              </td>
              <td class="whitespace-nowrap py-4">
                <v-chip color="grey" size="small" variant="tonal" class="font-mono">
                  {{ tenant.tenantId }}
                </v-chip>
                <div class="text-xs text-gray-500 dark:text-gray-400 mt-1 font-medium">DB: {{ tenant.dbName }}</div>
              </td>
              <td class="py-4">
                <div class="flex flex-wrap gap-1 max-w-[200px]">
                  <v-chip
                    v-for="mod in tenant.enabledModules"
                    :key="mod"
                    color="blue"
                    size="x-small"
                    variant="tonal"
                    class="font-bold uppercase"
                  >
                    {{ mod }}
                  </v-chip>
                  <span v-if="!tenant.enabledModules || tenant.enabledModules.length === 0" class="text-xs text-gray-400 font-medium">None</span>
                </div>
              </td>
              <td class="whitespace-nowrap py-4">
                <v-chip
                  :color="tenant.status === 'active' ? 'success' : 'error'"
                  size="small"
                  variant="outlined"
                  class="font-bold"
                >
                  {{ tenant.status === 'active' ? 'Active' : 'Suspended' }}
                </v-chip>
              </td>
              <td class="whitespace-nowrap text-end font-medium py-4">
                <div class="flex items-center justify-end gap-2">
                  <v-btn
                    @click="openUsersModal(tenant)"
                    variant="tonal"
                    color="purple"
                    size="small"
                    class="text-none font-bold"
                  >
                    Users
                  </v-btn>
                  <v-btn
                    @click="openModulesModal(tenant)"
                    variant="tonal"
                    color="blue"
                    size="small"
                    class="text-none font-bold"
                  >
                    Modules
                  </v-btn>
                  <v-btn
                    @click="copyLoginLink(tenant.tenantId)"
                    variant="tonal"
                    color="indigo"
                    size="small"
                    class="text-none font-bold"
                  >
                    Copy Link
                  </v-btn>
                  <v-btn
                    @click="toggleStatus(tenant)"
                    variant="outlined"
                    :color="tenant.status === 'active' ? 'error' : 'success'"
                    size="small"
                    class="text-none font-bold"
                  >
                    {{ tenant.status === 'active' ? 'Suspend' : 'Activate' }}
                  </v-btn>
                </div>
              </td>
            </tr>
            <tr v-if="tenants.length === 0">
              <td colspan="5" class="py-12 text-center text-gray-500 dark:text-gray-400 text-sm font-bold">
                No stores found. Start by onboarding one.
              </td>
            </tr>
          </tbody>
        </v-table>
      </v-card>
    </div>

    <!-- Manage Modules Modal -->
    <v-dialog v-model="showModulesModal" max-width="500" scrollable>
      <v-card class="rounded-2xl border border-gray-100 dark:border-gray-700">
        <v-card-title class="bg-gray-50 dark:bg-gray-900 px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
          <span class="text-lg font-bold text-gray-900 dark:text-white">Manage Modules: {{ selectedTenant?.name }}</span>
          <v-btn icon="mdi-close" variant="text" size="small" @click="showModulesModal = false"></v-btn>
        </v-card-title>
        
        <v-card-text class="p-6" style="max-height: 70vh;">
          <div class="space-y-3">
            <v-card
              v-for="mod in availableModules"
              :key="mod.id"
              class="border rounded-xl"
              :class="editingModules.includes(mod.id) ? 'border-indigo-500 bg-indigo-50/30' : 'border-gray-100 dark:border-gray-700'"
              elevation="0"
            >
              <v-checkbox
                v-model="editingModules"
                :value="mod.id"
                :label="mod.label"
                color="indigo"
                density="compact"
                hide-details
                class="px-4 py-1 font-bold text-sm"
              ></v-checkbox>
            </v-card>
          </div>
          <div class="mt-6 flex justify-end gap-3">
            <v-btn variant="outlined" color="grey-darken-1" @click="showModulesModal = false" class="text-none font-bold">
              Cancel
            </v-btn>
            <v-btn @click="saveModules" :loading="savingModules" :disabled="savingModules" color="indigo-darken-1" variant="flat" class="text-none font-bold">
              {{ savingModules ? 'Saving...' : 'Save Modules' }}
            </v-btn>
          </div>
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- Manage Users Modal -->
    <v-dialog v-model="showUsersModal" max-width="800" scrollable>
      <v-card class="rounded-2xl border border-gray-100 dark:border-gray-700">
        <v-card-title class="bg-gray-50 dark:bg-gray-900 px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
          <span class="text-lg font-bold text-gray-900 dark:text-white">Manage Users: {{ selectedTenant?.name }}</span>
          <v-btn icon="mdi-close" variant="text" size="small" @click="showUsersModal = false"></v-btn>
        </v-card-title>
        
        <v-card-text class="p-0" style="max-height: 70vh;">
          <div v-if="loadingUsers" class="flex justify-center p-12">
            <v-progress-circular indeterminate color="purple-darken-1" size="40"></v-progress-circular>
          </div>
          <v-table v-else hover class="bg-transparent">
            <thead class="bg-gray-50 dark:bg-gray-900">
              <tr>
                <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider">Name</th>
                <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider">Email</th>
                <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider">Role</th>
                <th class="text-end text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
              <tr v-for="u in tenantUsers" :key="u._id">
                <td class="text-sm font-bold text-gray-900 dark:text-white py-3 px-4">{{ u.name }}</td>
                <td class="text-sm text-gray-500 dark:text-gray-400 py-3 px-4">{{ u.email }}</td>
                <td class="text-sm text-gray-500 dark:text-gray-400 py-3 px-4">
                  <v-chip color="blue" size="x-small" variant="tonal" class="font-bold uppercase">
                    {{ u.role?.name || 'Unknown' }}
                  </v-chip>
                </td>
                <td class="text-end font-medium py-3 px-4">
                  <v-btn
                    @click="openEditUserModal(u)"
                    variant="tonal"
                    color="purple"
                    size="small"
                    class="text-none font-bold"
                  >
                    Edit
                  </v-btn>
                </td>
              </tr>
              <tr v-if="tenantUsers.length === 0">
                <td colspan="4" class="py-12 text-center text-gray-500 dark:text-gray-400 text-sm font-bold">No users found.</td>
              </tr>
            </tbody>
          </v-table>
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- Edit User Modal -->
    <v-dialog v-model="showEditUserModal" max-width="400">
      <v-card class="rounded-2xl border border-gray-100 dark:border-gray-700">
        <v-card-title class="bg-gray-50 dark:bg-gray-900 px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
          <span class="text-lg font-bold text-gray-900 dark:text-white">Edit User</span>
          <v-btn icon="mdi-close" variant="text" size="small" @click="showEditUserModal = false"></v-btn>
        </v-card-title>
        
        <v-card-text class="p-6">
          <v-form @submit.prevent="saveUser" class="space-y-4 pt-2">
            <v-text-field
              v-model="editUserForm.name"
              label="Name"
              required
              variant="outlined"
              density="comfortable"
            ></v-text-field>

            <v-text-field
              v-model="editUserForm.password"
              label="New Password (leave blank to keep current)"
              type="password"
              placeholder="••••••••"
              variant="outlined"
              density="comfortable"
            ></v-text-field>

            <div class="mt-6 flex justify-end gap-3">
              <v-btn variant="outlined" color="grey-darken-1" @click="showEditUserModal = false" class="text-none font-bold">
                Cancel
              </v-btn>
              <v-btn type="submit" color="purple-darken-1" variant="flat" :loading="savingUser" :disabled="savingUser" class="text-none font-bold">
                {{ savingUser ? 'Saving...' : 'Save Changes' }}
              </v-btn>
            </div>
          </v-form>
        </v-card-text>
      </v-card>
    </v-dialog>

  </div>
</template>

<script setup>
useHead({ title: 'Super Admin' })

import { ref, onMounted } from 'vue'
const router = useRouter()

definePageMeta({
  layout: 'super-admin'
})

const tenants = ref([])
const loading = ref(true)

const availableModules = [
  { id: 'inventory', label: 'Inventory & Warehouse' },
  { id: 'pos', label: 'Point of Sale (POS)' },
  { id: 'hr', label: 'Human Resources (HR)' },
  { id: 'accounting', label: 'Accounting & Finance' },
  { id: 'archive', label: 'Digital Archive' },
  { id: 'ess', label: 'Self Service (ESS)' },
  { id: 'restaurant', label: 'Restaurant & F&B' }
]

const showModulesModal = ref(false)
const selectedTenant = ref(null)
const editingModules = ref([])
const savingModules = ref(false)

const copyLoginLink = (tenantId) => {
  const url = `${window.location.origin}/${tenantId}/login`
  navigator.clipboard.writeText(url)
  alert(`Login link copied: ${url}`)
}

// User Management State
const showUsersModal = ref(false)
const loadingUsers = ref(false)
const tenantUsers = ref([])

const showEditUserModal = ref(false)
const selectedUser = ref(null)
const editUserForm = ref({ name: '', password: '' })
const savingUser = ref(false)
const superAdminToken = useCookie('super_admin_token')
const API_BASE = process.env.NODE_ENV === 'production' ? 'https://erp-sys-71b6.onrender.com/api' : 'http://localhost:5000/api'

const fetchTenants = async () => {
  const token = localStorage.getItem('super_token')
  if (!token) {
    router.push('/super-admin/login')
    return
  }

  try {
    tenants.value = await $fetch(`${API_BASE}/super/tenants`, {
      headers: { Authorization: `Bearer ${token}` }
    })
  } catch (error) {
    if (error.response?.status === 401 || error.response?.status === 403) {
      localStorage.removeItem('super_token')
      router.push('/super-admin/login')
    } else {
      alert('Failed to load tenants')
    }
  } finally {
    loading.value = false
  }
}

const toggleStatus = async (tenant) => {
  const token = localStorage.getItem('super_token')
  const newStatus = tenant.status === 'active' ? 'suspended' : 'active'
  const confirmMsg = newStatus === 'suspended' ? `Are you sure you want to SUSPEND ${tenant.name}? They will lose all access.` : `Reactivate ${tenant.name}?`
  
  if (!confirm(confirmMsg)) return

  try {
    await $fetch(`${API_BASE}/super/tenants/${tenant._id}/status`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: { status: newStatus }
    })
    tenant.status = newStatus
  } catch (error) {
    alert('Failed to update status')
  }
}

const openModulesModal = (tenant) => {
  selectedTenant.value = tenant
  editingModules.value = [...(tenant.enabledModules || [])]
  showModulesModal.value = true
}

const saveModules = async () => {
  const token = localStorage.getItem('super_token')
  savingModules.value = true
  try {
    const res = await $fetch(`${API_BASE}/super/tenants/${selectedTenant.value._id}/modules`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: { enabledModules: editingModules.value }
    })
    selectedTenant.value.enabledModules = [...editingModules.value]
    showModulesModal.value = false
  } catch (error) {
    alert('Failed to update modules')
  } finally {
    savingModules.value = false
  }
}

const fetchTenantUsers = async (tenant) => {
  const token = localStorage.getItem('super_token')
  loadingUsers.value = true
  try {
    tenantUsers.value = await $fetch(`${API_BASE}/super/tenants/${tenant._id}/users`, {
      headers: { Authorization: `Bearer ${token}` }
    })
  } catch (error) {
    alert('Failed to fetch users')
  } finally {
    loadingUsers.value = false
  }
}

const openUsersModal = (tenant) => {
  selectedTenant.value = tenant
  showUsersModal.value = true
  fetchTenantUsers(tenant)
}

const openEditUserModal = (user) => {
  selectedUser.value = user
  editUserForm.value = { name: user.name, password: '' }
  showEditUserModal.value = true
}

const saveUser = async () => {
  const token = localStorage.getItem('super_token')
  savingUser.value = true
  try {
    const payload = { name: editUserForm.value.name }
    if (editUserForm.value.password) {
      payload.password = editUserForm.value.password
    }
    
    await $fetch(`${API_BASE}/super/tenants/${selectedTenant.value._id}/users/${selectedUser.value._id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: payload
    })
    
    // Update local state
    selectedUser.value.name = payload.name
    showEditUserModal.value = false
    
    if (payload.password) {
      alert('تم حفظ كلمة السر الجديدة بنجاح')
    } else {
      alert('User updated successfully')
    }
  } catch (error) {
    alert('Failed to update user')
  } finally {
    savingUser.value = false
  }
}

onMounted(fetchTenants)
</script>
