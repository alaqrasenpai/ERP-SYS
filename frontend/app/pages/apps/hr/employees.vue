<template>
  <div class="min-h-screen bg-gray-100 dark:bg-gray-700 p-4 sm:p-6 lg:p-8">
    <div class="max-w-7xl mx-auto">
      <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
        <div>
          <h1 class="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">{{ $t('employees.title') }}</h1>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ $t('employees.description') }}</p>
        </div>
        <div class="flex flex-row flex-nowrap gap-2 w-full lg:w-auto overflow-x-auto pb-2 lg:pb-0 shrink-0">
          <v-btn-toggle v-model="filterStatus" mandatory class="me-2" density="comfortable" rounded="lg" color="indigo-darken-1">
            <v-btn value="all" variant="text" size="small">{{ $t('employees.all') }}</v-btn>
            <v-btn value="active" variant="text" size="small">{{ $t('employees.active') }}</v-btn>
            <v-btn value="inactive" variant="text" size="small">{{ $t('employees.inactive') }}</v-btn>
          </v-btn-toggle>
          <v-btn @click="openAddModal" color="indigo-darken-1" prepend-icon="mdi-plus" class="shadow-lg shadow-indigo-200">
            {{ $t('employees.add_employee') }}
          </v-btn>
        </div>
      </div>

      <!-- Employees Table -->
      <v-card rounded="xl" elevation="0" border>
        <v-table hover>
          <thead>
            <tr>
              <th class="text-start text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('employees.employee') }}</th>
              <th class="text-start text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('employees.job_department') }}</th>
              <th class="text-start text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('employees.shift') }}</th>
              <th class="text-start text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('employees.leave_balances') }}</th>
              <th class="text-end text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('employees.actions') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="emp in paginatedEmployees" :key="emp._id">
              <td>
                <div class="flex items-center py-2">
                  <v-avatar color="indigo-lighten-4" size="40" class="me-3">
                    <span class="text-indigo-700 font-bold">{{ emp.name ? emp.name.charAt(0) : '?' }}</span>
                  </v-avatar>
                  <div>
                    <div class="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                      {{ emp.name }}
                      <v-chip v-if="emp.isActive !== false" color="green" size="x-small" variant="tonal" label>{{ $t('employees.active_status') }}</v-chip>
                      <v-chip v-else color="grey" size="x-small" variant="tonal" label>{{ $t('employees.inactive_status') }}</v-chip>
                    </div>
                    <div class="text-xs text-gray-500 dark:text-gray-400">{{ emp.nationalId || $t('employees.no_id') }} • #{{ emp.employeeNumber || 'N/A' }}</div>
                  </div>
                </div>
              </td>
              <td>
                <div class="text-sm text-gray-900 dark:text-white font-bold">{{ emp.jobTitleId?.name || emp.position || $t('employees.unassigned_job') }}</div>
                <div class="text-xs text-indigo-600">{{ emp.departmentId?.name || $t('employees.unassigned_dept') }}</div>
              </td>
              <td>
                <div class="text-sm text-gray-900 dark:text-white">{{ emp.shiftId?.name || $t('employees.no_shift') }}</div>
                <div class="text-xs text-gray-500 dark:text-gray-400" v-if="emp.shiftId">{{ emp.shiftId.startTime }} - {{ emp.shiftId.endTime }}</div>
              </td>
              <td>
                <div class="text-xs text-gray-700 dark:text-gray-300">{{ $t('employees.annual') }} <span class="font-bold">{{ emp.annualLeaveBalance }}</span> {{ $t('employees.days') }}</div>
                <div class="text-xs text-gray-700 dark:text-gray-300">{{ $t('employees.sick') }} <span class="font-bold">{{ emp.sickLeaveBalance }}</span> {{ $t('employees.days') }}</div>
              </td>
              <td class="text-end">
                <div class="flex items-center justify-end gap-2">
                  <v-btn @click="openEditModal(emp)" color="indigo-darken-1" variant="tonal" size="small">{{ $t('employees.profile') }}</v-btn>
                  <v-btn @click="deleteEmployee(emp._id)" color="red" variant="tonal" size="small">{{ $t('employees.delete') }}</v-btn>
                </div>
              </td>
            </tr>
            <tr v-if="employees.length === 0">
              <td colspan="5" class="px-6 py-12 text-center text-sm text-gray-500 dark:text-gray-400">{{ $t('employees.no_employees_found') }}</td>
            </tr>
          </tbody>
        </v-table>
        <!-- Pagination -->
        <Pagination 
          v-if="employees.length > 0"
          :totalItems="employees.length" 
          :itemsPerPage="itemsPerPage"
          v-model:currentPage="currentPage" 
        />
      </v-card>

      <!-- Add/Edit Employee Modal -->
      <v-dialog v-model="showModal" max-width="900" scrollable>
        <v-card rounded="xl">
          <v-card-title class="flex justify-between items-center bg-gray-50 dark:bg-gray-900 px-6 py-4 border-b border-gray-100 dark:border-gray-700">
            <span class="text-xl font-bold">{{ isEditing ? $t('employees.edit_hr_profile') : $t('employees.new_employee_profile') }}</span>
            <v-btn icon="mdi-close" variant="text" size="small" @click="showModal = false" />
          </v-card-title>

          <!-- Tabs -->
          <v-tabs v-model="activeModalTab" color="indigo-darken-1" class="px-2">
            <v-tab value="personal">{{ $t('employees.personal_info') }}</v-tab>
            <v-tab value="job">{{ $t('employees.job_shift') }}</v-tab>
            <v-tab value="leaves">{{ $t('employees.leave_balances') }}</v-tab>
          </v-tabs>
          <v-divider />

          <form @submit.prevent="saveEmployee" class="flex flex-col flex-1 overflow-hidden">
            <v-card-text class="overflow-y-auto" style="max-height: 60vh;">

              <!-- Personal Tab -->
              <div v-if="activeModalTab === 'personal'" class="space-y-4">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <v-text-field v-model="form.name" :label="$t('employees.full_name')" variant="outlined" density="comfortable" :rules="[v => !!v || 'Required']" />
                  <v-text-field v-model="form.nationalId" :label="$t('employees.national_id')" variant="outlined" density="comfortable" />
                  <v-text-field v-model="form.employeeNumber" :label="$t('employees.employee_number') + ' (رقم البصمة)'" variant="outlined" density="comfortable" />
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <v-text-field v-model="form.email" :label="$t('employees.email')" type="email" variant="outlined" density="comfortable" :rules="[v => !!v || 'Required']" />
                  <v-text-field v-model="form.phone" :label="$t('employees.phone')" variant="outlined" density="comfortable" />
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <v-select v-model="form.gender" :label="$t('employees.gender')" :items="[{ title: $t('employees.male'), value: 'Male' }, { title: $t('employees.female'), value: 'Female' }]" variant="outlined" density="comfortable" />
                  <v-text-field v-model="form.birthDate" :label="$t('employees.birth_date')" type="date" variant="outlined" density="comfortable" />
                </div>
                <v-textarea v-model="form.address" :label="$t('employees.address')" rows="2" variant="outlined" density="comfortable" />

                <h4 class="text-sm font-bold text-gray-900 dark:text-white border-b pb-1 mt-4">{{ $t('employees.emergency_contact') }}</h4>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <v-text-field v-model="form.emergencyContact.name" :placeholder="$t('employees.name')" variant="outlined" density="comfortable" />
                  <v-text-field v-model="form.emergencyContact.phone" :placeholder="$t('employees.phone')" variant="outlined" density="comfortable" />
                  <v-text-field v-model="form.emergencyContact.relationship" :placeholder="$t('employees.relationship')" variant="outlined" density="comfortable" />
                </div>
              </div>

              <!-- Job Tab -->
              <div v-if="activeModalTab === 'job'" class="space-y-4">
                <div class="flex items-center justify-between bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg border border-gray-100 dark:border-gray-600 mb-4">
                  <div>
                    <h4 class="text-sm font-bold text-gray-900 dark:text-white">{{ $t('employees.is_working') }}</h4>
                    <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{{ $t('employees.is_working_note') }}</p>
                  </div>
                  <v-switch v-model="form.isActive" color="green" hide-details density="comfortable" />
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <v-select v-model="form.jobTitleId" :label="$t('employees.job_position')" :items="jobTitles" item-title="name" item-value="_id" variant="outlined" density="comfortable" clearable :placeholder="$t('employees.unassigned')" />
                  <v-select v-model="form.departmentId" :label="$t('employees.department')" :items="departments" item-title="name" item-value="_id" variant="outlined" density="comfortable" clearable :placeholder="$t('employees.unassigned')" />
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <v-select v-model="form.shiftId" :label="$t('employees.working_shift')" :items="shifts" :item-title="s => `${s.name} (${s.startTime}-${s.endTime})`" item-value="_id" variant="outlined" density="comfortable" clearable :placeholder="$t('employees.default_flexible')" />
                  <v-text-field v-model="form.joinedAt" :label="$t('employees.join_date')" type="date" variant="outlined" density="comfortable" />
                </div>

                <h4 class="text-sm font-bold text-gray-900 dark:text-white border-b pb-1 mt-6">{{ $t('employees.payroll_details') }}</h4>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-5 mt-2">
                  <v-text-field v-model="form.basicSalary" :label="$t('employees.basic_salary')" type="number" step="0.01" variant="outlined" density="comfortable" :rules="[v => !!v || 'Required']" />
                  <v-text-field v-model="form.allowance" :label="$t('employees.monthly_allowance') + ' (Legacy)'" type="number" step="0.01" variant="outlined" density="comfortable" />
                </div>

                <h4 class="text-sm font-bold text-gray-900 dark:text-white border-b pb-1 mt-6">{{ $t('employees.bank_details') }}</h4>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-5 mt-2">
                  <v-text-field v-model="form.bankDetails.bankName" :label="$t('employees.bank_name')" variant="outlined" density="comfortable" />
                  <v-text-field v-model="form.bankDetails.iban" :label="$t('employees.iban')" variant="outlined" density="comfortable" />
                </div>

                <h4 class="text-sm font-bold text-gray-900 dark:text-white border-b pb-1 mt-6 flex justify-between items-center">
                  {{ $t('employees.allowances') }}
                  <v-btn variant="text" color="indigo-darken-1" size="small" @click="addAllowance">{{ $t('employees.add_allowance') }}</v-btn>
                </h4>
                <div class="space-y-2 mt-3">
                  <div v-for="(allowance, idx) in form.assignedAllowances" :key="idx" class="flex gap-2 items-center bg-gray-50 dark:bg-gray-700 p-2 rounded-lg">
                    <v-select v-model="allowance.allowanceTypeId" @update:modelValue="updateAllowanceName(idx)" :items="allowanceTypes" item-title="name" item-value="_id" :placeholder="$t('employees.select_allowance')" variant="outlined" density="compact" class="flex-1" hide-details />
                    <v-text-field v-model="allowance.amount" type="number" step="0.01" :placeholder="$t('employees.amount')" variant="outlined" density="compact" class="w-24" hide-details />
                    <v-btn icon="mdi-delete" variant="text" color="red" size="small" @click="removeAllowance(idx)" />
                  </div>
                  <div v-if="form.assignedAllowances.length === 0" class="text-xs text-gray-500 text-center py-2">No allowances assigned</div>
                </div>

                <h4 class="text-sm font-bold text-gray-900 dark:text-white border-b pb-1 mt-6">{{ $t('employees.delegation') }}</h4>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-5 mt-2">
                  <v-select v-model="form.delegatedTo" :label="$t('employees.delegate_to')" :items="employees" item-title="name" item-value="_id" variant="outlined" density="comfortable" clearable :placeholder="$t('employees.no_delegation')" />
                  <v-text-field v-model="form.delegationEnd" :label="$t('employees.delegation_end')" type="date" variant="outlined" density="comfortable" />
                </div>

                <h4 class="text-sm font-bold text-gray-900 dark:text-white border-b pb-1 mt-6">{{ $t('employees.system_user') }}</h4>
                <div class="mt-2">
                  <v-select v-model="form.userId" :label="$t('employees.link_system_user')" :items="users" :item-title="u => `${u.name} (${u.email})`" item-value="_id" variant="outlined" density="comfortable" clearable :placeholder="$t('employees.no_linked_user')" />
                </div>
              </div>

              <!-- Leaves Tab -->
              <div v-if="activeModalTab === 'leaves'" class="space-y-4">
                <v-alert type="info" variant="tonal" color="indigo" class="mb-4">
                  {{ $t('employees.leave_balances_notice') }}
                </v-alert>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <v-text-field v-model="form.annualLeaveBalance" :label="$t('employees.annual_leave_balance')" type="number" variant="outlined" density="comfortable" />
                  <v-text-field v-model="form.sickLeaveBalance" :label="$t('employees.sick_leave_balance')" type="number" variant="outlined" density="comfortable" />
                </div>
              </div>

            </v-card-text>
            <v-divider />
            <v-card-actions class="bg-gray-50 dark:bg-gray-900 px-6 py-4 flex flex-row-reverse gap-3">
              <v-btn type="submit" color="indigo-darken-1" variant="elevated">
                {{ isEditing ? $t('employees.save_profile') : $t('employees.add_employee') }}
              </v-btn>
              <v-btn variant="outlined" @click="showModal = false">
                {{ $t('employees.cancel') }}
              </v-btn>
            </v-card-actions>
          </form>
        </v-card>
      </v-dialog>

    </div>
  </div>
</template>

<script setup>
useHead({ title: 'Employees' })

import { ref, computed, onMounted } from 'vue'
import Pagination from '~/components/Pagination.vue'

definePageMeta({ 
  layout: 'app-layout',
  middleware: ['auth', 'module-guard'],
  requiredModule: 'hr'
})

const { $api } = useNuxtApp()
const employees = ref([])
const departments = ref([])
const shifts = ref([])
const users = ref([])
const allowanceTypes = ref([])
const jobTitles = ref([])

const currentPage = ref(1)
const itemsPerPage = 15
const filterStatus = ref('all') // 'all', 'active', 'inactive'

const filteredEmployees = computed(() => {
  let list = employees.value
  if (filterStatus.value === 'active') {
    list = list.filter(e => e.isActive !== false)
  } else if (filterStatus.value === 'inactive') {
    list = list.filter(e => e.isActive === false)
  }
  return list
})

const paginatedEmployees = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  return filteredEmployees.value.slice(start, start + itemsPerPage)
})

const showModal = ref(false)
const activeModalTab = ref('personal')
const isEditing = ref(false)
const editingId = ref(null)

const form = ref({
  name: '', email: '', phone: '', nationalId: '', employeeNumber: '', gender: 'Male', birthDate: '', address: '',
  emergencyContact: { name: '', phone: '', relationship: '' },
  jobTitleId: null, position: '', departmentId: null, shiftId: null, joinedAt: '',
  basicSalary: '', allowance: 0, 
  bankDetails: { bankName: '', iban: '' },
  assignedAllowances: [],
  annualLeaveBalance: 21, sickLeaveBalance: 14,
  delegatedTo: null, delegationEnd: '',
  isActive: true, userId: null
})

const addAllowance = () => {
  form.value.assignedAllowances.push({ allowanceTypeId: null, name: '', amount: 0 })
}
const removeAllowance = (index) => {
  form.value.assignedAllowances.splice(index, 1)
}
const updateAllowanceName = (index) => {
  const typeId = form.value.assignedAllowances[index].allowanceTypeId
  const type = allowanceTypes.value.find(t => t._id === typeId)
  if (type) {
    form.value.assignedAllowances[index].name = type.name
  }
}

const formatDate = (d) => d ? new Date(d).toISOString().split('T')[0] : ''

const fetchData = async () => {
  try {
    employees.value = await $api('/hr/employees')
    departments.value = await $api('/hr/departments')
    shifts.value = await $api('/hr/shifts')
    users.value = await $api('/team/users')
    allowanceTypes.value = await $api('/hr/allowances')
    jobTitles.value = await $api('/hr/job-titles')
  } catch (error) {
    console.error('Failed to fetch HR data', error)
    alert('Failed to load some data: ' + (error.data?.message || error.message))
  }
}

const openAddModal = () => {
  isEditing.value = false
  editingId.value = null
  activeModalTab.value = 'personal'
  form.value = {
    name: '', email: '', phone: '', nationalId: '', employeeNumber: '', gender: 'Male', birthDate: '', address: '',
    emergencyContact: { name: '', phone: '', relationship: '' },
    jobTitleId: null, position: '', departmentId: null, shiftId: null, joinedAt: formatDate(new Date()),
    basicSalary: '', allowance: 0, 
    bankDetails: { bankName: '', iban: '' },
    assignedAllowances: [],
    annualLeaveBalance: 21, sickLeaveBalance: 14,
    delegatedTo: null, delegationEnd: '',
    isActive: true, userId: null
  }
  showModal.value = true
}

const openEditModal = (emp) => {
  isEditing.value = true
  editingId.value = emp._id
  activeModalTab.value = 'personal'
  form.value = { 
    name: emp.name, email: emp.email, phone: emp.phone || '', nationalId: emp.nationalId || '', employeeNumber: emp.employeeNumber || '',
    gender: emp.gender || 'Male', birthDate: formatDate(emp.birthDate), address: emp.address || '',
    emergencyContact: { 
      name: emp.emergencyContact?.name || '', 
      phone: emp.emergencyContact?.phone || '', 
      relationship: emp.emergencyContact?.relationship || '' 
    },
    jobTitleId: emp.jobTitleId?._id || emp.jobTitleId || null, 
    position: emp.position || '', 
    departmentId: emp.departmentId?._id || emp.departmentId || null, 
    shiftId: emp.shiftId?._id || emp.shiftId || null, 
    joinedAt: formatDate(emp.joinedAt),
    basicSalary: emp.basicSalary || '', allowance: emp.allowance || 0,
    bankDetails: { bankName: emp.bankDetails?.bankName || '', iban: emp.bankDetails?.iban || '' },
    assignedAllowances: (emp.assignedAllowances || []).map(a => ({
      allowanceTypeId: a.allowanceTypeId?._id || a.allowanceTypeId,
      name: a.name || '',
      amount: a.amount || 0
    })),
    annualLeaveBalance: emp.annualLeaveBalance || 21, sickLeaveBalance: emp.sickLeaveBalance || 14,
    delegatedTo: emp.delegatedTo || null, delegationEnd: formatDate(emp.delegationEnd),
    isActive: emp.isActive !== false,
    userId: emp.userId ? (typeof emp.userId === 'object' ? emp.userId._id : emp.userId) : null
  }
  showModal.value = true
}

const saveEmployee = async () => {
  try {
    const payload = { ...form.value }
    if (!payload.departmentId) delete payload.departmentId
    if (!payload.shiftId) delete payload.shiftId
    if (!payload.jobTitleId) delete payload.jobTitleId
    if (!payload.nationalId) delete payload.nationalId
    if (!payload.employeeNumber) delete payload.employeeNumber
    if (!payload.birthDate) delete payload.birthDate
    if (!payload.joinedAt) delete payload.joinedAt

    if (isEditing.value) {
      await $api(`/hr/employees/${editingId.value}`, { method: 'PUT', body: payload })
    } else {
      await $api('/hr/employees', { method: 'POST', body: payload })
    }
    showModal.value = false
    fetchData()
  } catch (error) {
    alert(error.data?.message || error.data?.error || useNuxtApp().$i18n.t('employees.failed_save'))
  }
}

const deleteEmployee = async (id) => {
  if (!confirm(useNuxtApp().$i18n.t('employees.delete_prompt'))) return
  try {
    await $api(`/hr/employees/${id}`, { method: 'DELETE' })
    fetchData()
  } catch (error) {
    alert(useNuxtApp().$i18n.t('employees.failed_delete'))
  }
}

onMounted(() => {
  fetchData()
})
</script>
