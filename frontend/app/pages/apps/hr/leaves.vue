<template>
  <div class="min-h-screen bg-gray-100 dark:bg-gray-700 p-4 sm:p-6 lg:p-8">
    <div class="max-w-7xl mx-auto">
      <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
        <div>
          <h1 class="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">{{ $t('leaves.title') }}</h1>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ $t('leaves.description') }}</p>
        </div>
        <div class="flex flex-row flex-nowrap gap-2 w-full lg:w-auto overflow-x-auto pb-2 lg:pb-0 shrink-0">
          <v-btn variant="outlined" @click="showBalancesModal = true" class="font-bold">
            {{ $t('leaves.modify_balances') }}
          </v-btn>
          <v-btn color="indigo-darken-1" @click="openRequestModal" class="font-bold shadow-lg" prepend-icon="mdi-plus">
            {{ $t('leaves.submit_request') }}
          </v-btn>
        </div>
      </div>

      <!-- Tabs -->
      <v-tabs v-model="activeTab" color="indigo-darken-1" class="mb-6">
        <v-tab value="requests" class="font-bold text-sm">{{ $t('leaves.requests_tab') }}</v-tab>
        <v-tab value="types" class="font-bold text-sm">{{ $t('leaves.types_tab') }}</v-tab>
      </v-tabs>

      <div v-if="activeTab === 'requests'">
        <!-- Filters & Stats -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <v-card variant="flat" class="rounded-xl border border-gray-100 dark:border-gray-700 p-6 flex justify-between items-center">
            <div>
              <p class="text-sm font-medium text-gray-500 dark:text-gray-400">{{ $t('leaves.pending_requests') }}</p>
              <p class="text-2xl font-bold text-yellow-600">{{ pendingCount }}</p>
            </div>
            <v-avatar color="amber-lighten-4" size="44" class="rounded-lg">
              <v-icon color="amber-darken-2" size="24">mdi-clock-outline</v-icon>
            </v-avatar>
          </v-card>
        </div>

        <!-- Leaves Table -->
        <v-card variant="flat" class="rounded-xl border border-gray-100 dark:border-gray-700 overflow-hidden">
          <v-table hover>
            <thead>
              <tr>
                <th class="text-start text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('leaves.employee') }}</th>
                <th class="text-start text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('leaves.type_duration') }}</th>
                <th class="text-start text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('leaves.dates') }}</th>
                <th class="text-start text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('leaves.reason') }}</th>
                <th class="text-start text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('leaves.status') }}</th>
                <th class="text-end text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('leaves.actions') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="leave in paginatedLeaves" :key="leave._id">
                <td>
                  <div class="text-sm font-bold text-gray-900 dark:text-white">{{ leave.employeeId?.name || $t('leaves.unknown') }}</div>
                  <div class="text-xs text-gray-500 dark:text-gray-400">{{ leave.employeeId?.position }}</div>
                </td>
                <td>
                  <div class="text-sm text-indigo-700 font-bold">
                    {{ leave.type === 'Hourly Departure' ? $t('leaves.translated_hourly_departure') : (leave.type === 'Annual' ? $t('leaves.annual_leave') : (leave.type === 'Sick' ? $t('leaves.sick_leave') : (leave.type === 'Unpaid' ? $t('leaves.unpaid_leave') : leave.type))) }}
                  </div>
                  <div class="text-xs text-gray-500 dark:text-gray-400" v-if="leave.type === 'Hourly Departure'">{{ leave.totalHours }} {{ $t('leaves.hours') }}</div>
                  <div class="text-xs text-gray-500 dark:text-gray-400" v-else>{{ leave.totalDays }} {{ $t('leaves.days') }}</div>
                </td>
                <td class="text-sm text-gray-600 dark:text-gray-400">
                  <div v-if="leave.type === 'Hourly Departure'">
                    {{ formatDate(leave.startDate) }}<br>
                    <span class="text-xs text-gray-400">{{ leave.startTime }} - {{ leave.endTime }}</span>
                  </div>
                  <div v-else>
                    {{ formatDate(leave.startDate) }} {{ $t('leaves.to') }}<br>{{ formatDate(leave.endDate) }}
                  </div>
                </td>
                <td class="text-sm text-gray-600 dark:text-gray-400 max-w-xs truncate" :title="leave.reason">
                  {{ leave.reason }}
                </td>
                <td>
                  <v-chip
                    v-if="leave.status === 'Pending'"
                    color="warning"
                    variant="tonal"
                    size="small"
                    class="font-bold"
                  >{{ $t('leaves.pending') }}</v-chip>
                  <v-chip
                    v-else-if="leave.status === 'Approved'"
                    color="success"
                    variant="tonal"
                    size="small"
                    class="font-bold"
                  >{{ $t('leaves.approved') }}</v-chip>
                  <v-chip
                    v-else
                    color="error"
                    variant="tonal"
                    size="small"
                    class="font-bold"
                  >{{ $t('leaves.rejected') }}</v-chip>
                </td>
                <td class="text-end text-sm font-medium">
                  <div class="flex items-center justify-end gap-2">
                    <v-btn v-if="leave.status === 'Pending'" variant="tonal" color="indigo-darken-1" size="small" class="font-bold" @click="openApproveModal(leave)">{{ $t('leaves.review') }}</v-btn>
                    <span v-else class="text-xs text-gray-400">{{ leave.approvedBy?.name ? $t('leaves.resolved_by', {name: leave.approvedBy.name}) : $t('leaves.resolved_by_system') }}</span>
                  </div>
                </td>
              </tr>
              <tr v-if="leaves.length === 0">
                <td colspan="6" class="text-center text-sm text-gray-500 dark:text-gray-400 py-12">{{ $t('leaves.no_leave_requests_found') }}</td>
              </tr>
            </tbody>
          </v-table>
          <!-- Pagination -->
          <Pagination 
            v-if="leaves.length > 0"
            :totalItems="leaves.length" 
            :itemsPerPage="itemsPerPage"
            v-model:currentPage="currentPage" 
          />
        </v-card>

        <!-- Submit Request Modal -->
        <v-dialog v-model="showRequestModal" max-width="480" persistent>
          <v-card class="rounded-2xl overflow-hidden">
            <form @submit.prevent="submitRequest" class="flex flex-col">
              <v-card-title class="text-xl font-bold px-6 pt-6">{{ $t('leaves.submit_request') }}</v-card-title>
              <v-card-text class="px-6 pb-2 space-y-4">
                <v-select
                  v-model="form.employeeId"
                  :label="$t('leaves.employee_req')"
                  :items="employees"
                  item-title="name"
                  item-value="_id"
                  variant="outlined"
                  density="comfortable"
                  :rules="[v => !!v || 'Required']"
                />
                <v-select
                  v-model="form.type"
                  :label="$t('leaves.leave_type')"
                  :items="[
                    { title: $t('leaves.annual_leave'), value: 'Annual' },
                    { title: $t('leaves.sick_leave'), value: 'Sick' },
                    { title: $t('leaves.unpaid_leave'), value: 'Unpaid' },
                    { title: $t('leaves.hourly_departure'), value: 'Hourly Departure' },
                    ...leaveTypes.map(lt => ({ title: lt.name, value: lt._id }))
                  ]"
                  variant="outlined"
                  density="comfortable"
                  :rules="[v => !!v || 'Required']"
                />

                <div v-if="form.type === 'Hourly Departure'" class="space-y-4">
                  <v-text-field
                    v-model="form.startDate"
                    :label="$t('leaves.date_req')"
                    type="date"
                    variant="outlined"
                    density="comfortable"
                    :rules="[v => !!v || 'Required']"
                  />
                  <div class="grid grid-cols-2 gap-4">
                    <v-text-field
                      v-model="form.startTime"
                      :label="$t('leaves.start_time')"
                      type="time"
                      variant="outlined"
                      density="comfortable"
                      :rules="[v => !!v || 'Required']"
                    />
                    <v-text-field
                      v-model="form.endTime"
                      :label="$t('leaves.end_time')"
                      type="time"
                      variant="outlined"
                      density="comfortable"
                      :rules="[v => !!v || 'Required']"
                    />
                  </div>
                </div>

                <div v-else class="grid grid-cols-2 gap-4">
                  <v-text-field
                    v-model="form.startDate"
                    :label="$t('leaves.start_date')"
                    type="date"
                    variant="outlined"
                    density="comfortable"
                    :rules="[v => !!v || 'Required']"
                  />
                  <v-text-field
                    v-model="form.endDate"
                    :label="$t('leaves.end_date')"
                    type="date"
                    variant="outlined"
                    density="comfortable"
                    :rules="[v => !!v || 'Required']"
                  />
                </div>

                <v-textarea
                  v-model="form.reason"
                  :label="$t('leaves.reason_notes')"
                  variant="outlined"
                  density="comfortable"
                  rows="3"
                  :rules="[v => !!v || 'Required']"
                />
              </v-card-text>
              <v-card-actions class="bg-gray-50 dark:bg-gray-900 border-t border-gray-100 dark:border-gray-700 px-6 py-4 flex flex-row-reverse gap-3">
                <v-btn type="submit" color="indigo-darken-1" class="font-bold">{{ $t('leaves.submit_btn') }}</v-btn>
                <v-btn variant="outlined" @click="showRequestModal = false">{{ $t('leaves.cancel') }}</v-btn>
              </v-card-actions>
            </form>
          </v-card>
        </v-dialog>

        <!-- Review/Approve Modal -->
        <v-dialog v-model="showReviewModal" max-width="480" persistent>
          <v-card class="rounded-2xl overflow-hidden">
            <v-card-title class="text-xl font-bold px-6 pt-6">{{ $t('leaves.review_leave_request') }}</v-card-title>
            <v-card-text class="px-6 pb-2">
              <div class="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg border border-gray-100 dark:border-gray-700 mb-4 text-sm">
                <p><strong>{{ $t('leaves.employee') }}:</strong> {{ selectedLeave.employeeId?.name }}</p>
                <p><strong>{{ $t('leaves.type') }}</strong> 
                  {{ selectedLeave.type === 'Hourly Departure' ? $t('leaves.translated_hourly_departure') : (selectedLeave.type === 'Annual' ? $t('leaves.annual_leave') : (selectedLeave.type === 'Sick' ? $t('leaves.sick_leave') : (selectedLeave.type === 'Unpaid' ? $t('leaves.unpaid_leave') : selectedLeave.type))) }}
                </p>
                <p v-if="selectedLeave.type !== 'Hourly Departure'"><strong>{{ $t('leaves.duration') }}</strong> {{ selectedLeave.totalDays }} {{ $t('leaves.days_calculated') }}</p>
                <p v-else><strong>{{ $t('leaves.duration') }}</strong> {{ selectedLeave.totalHours }} {{ $t('leaves.hours') }}</p>
                <p><strong>{{ $t('leaves.reason') }}:</strong> {{ selectedLeave.reason }}</p>
              </div>

              <v-textarea
                v-model="reviewForm.managerNotes"
                :label="$t('leaves.manager_notes')"
                :placeholder="$t('leaves.manager_notes_placeholder')"
                variant="outlined"
                density="comfortable"
                rows="3"
              />
            </v-card-text>
            <v-card-actions class="bg-gray-50 dark:bg-gray-900 border-t border-gray-100 dark:border-gray-700 px-6 py-4 flex flex-row-reverse gap-3">
              <v-btn color="success" class="font-bold" @click="processLeave('Approved')">{{ $t('leaves.approve') }}</v-btn>
              <v-btn color="error" class="font-bold" @click="processLeave('Rejected')">{{ $t('leaves.reject') }}</v-btn>
              <v-btn variant="outlined" @click="showReviewModal = false">{{ $t('leaves.cancel') }}</v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>
      </div>

      <div v-if="activeTab === 'types'">
        <HrLeaveTypesManager @changed="fetchData" />
      </div>

      <!-- Leave Balances Modal -->
      <HrLeaveBalancesModal v-if="showBalancesModal" @close="showBalancesModal = false" @saved="handleBalancesSaved" :employees="employees" :leaveTypes="leaveTypes" />
    </div>
  </div>
</template>

<script setup>
useHead({ title: 'Leaves' })

import { ref, computed, onMounted } from 'vue'
import Pagination from '~/components/Pagination.vue'

definePageMeta({ 
  layout: 'app-layout',
  middleware: ['auth', 'module-guard'],
  requiredModule: 'hr'
})

const { $api } = useNuxtApp()
const leaves = ref([])
const employees = ref([])
const activeTab = ref('requests')

const currentPage = ref(1)
const itemsPerPage = 15

const paginatedLeaves = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  return leaves.value.slice(start, start + itemsPerPage)
})

const showRequestModal = ref(false)
const showReviewModal = ref(false)
const showBalancesModal = ref(false)
const selectedLeave = ref(null)

const form = ref({
  employeeId: '',
  type: 'Annual',
  startDate: '',
  endDate: '',
  startTime: '',
  endTime: '',
  reason: ''
})

const reviewForm = ref({
  managerNotes: ''
})

const pendingCount = computed(() => leaves.value.filter(l => l.status === 'Pending').length)

const formatDate = (d) => {
  if (!d) return ''
  return new Date(d).toISOString().split('T')[0]
}

const leaveTypes = ref([])

const fetchData = async () => {
  try {
    leaves.value = await $api('/hr/leaves')
    employees.value = await $api('/hr/employees')
    leaveTypes.value = await $api('/settings/leave-types')
  } catch (error) {
    console.error('Failed to fetch data', error)
  }
}

const handleBalancesSaved = () => {
  showBalancesModal.value = false
  fetchData()
}

const openRequestModal = () => {
  form.value = {
    employeeId: employees.value[0]?._id || '',
    type: 'Annual',
    startDate: formatDate(new Date()),
    endDate: formatDate(new Date()),
    startTime: '08:00',
    endTime: '10:00',
    reason: ''
  }
  showRequestModal.value = true
}

const submitRequest = async () => {
  try {
    const payload = { ...form.value }
    if (payload.type === 'Hourly Departure') {
      payload.endDate = payload.startDate // same day
    }
    await $api('/hr/leaves/request', { method: 'POST', body: payload })
    showRequestModal.value = false
    fetchData()
  } catch (error) {
    alert(error.data?.message || useNuxtApp().$i18n.t('leaves.error_submitting'))
  }
}

const openApproveModal = (leave) => {
  selectedLeave.value = leave
  reviewForm.value.managerNotes = ''
  showReviewModal.value = true
}

const processLeave = async (status) => {
  try {
    await $api(`/hr/leaves/${selectedLeave.value._id}/approve`, {
      method: 'PUT',
      body: { status, managerNotes: reviewForm.value.managerNotes }
    })
    showReviewModal.value = false
    fetchData()
  } catch (error) {
    alert(error.data?.message || useNuxtApp().$i18n.t('leaves.error_processing'))
  }
}

onMounted(() => {
  fetchData()
})
</script>
