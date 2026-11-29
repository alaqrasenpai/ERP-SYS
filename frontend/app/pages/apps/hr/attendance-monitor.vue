<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 sm:p-8">
    <div class="max-w-7xl mx-auto space-y-6">
      
      <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h2 class="text-2xl font-black text-gray-900 dark:text-white tracking-tight truncate">{{ $t('attendance_monitor.title') }}</h2>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ $t('attendance_monitor.description') }}</p>
        </div>
        <div class="flex flex-wrap gap-3 mt-4 sm:mt-0 justify-end items-center">
          <v-text-field
            v-model="searchName"
            @input="fetchGrid"
            :placeholder="$t('attendance_monitor.search_employee')"
            variant="outlined"
            density="compact"
            hide-details
            class="w-40 sm:w-48 font-bold text-sm"
          ></v-text-field>
          
          <div class="flex items-center gap-2 bg-white dark:bg-gray-800 px-3 border border-gray-300 dark:border-gray-600 rounded-xl" style="height: 40px">
            <span class="text-xs font-bold text-gray-500 dark:text-gray-400">{{ $t('attendance_monitor.start_date') }}:</span>
            <input type="date" v-model="filterStartDate" @change="fetchGrid" class="border-none focus:ring-0 p-0 font-bold text-sm text-gray-700 dark:text-gray-300 bg-transparent outline-none">
          </div>

          <div class="flex items-center gap-2 bg-white dark:bg-gray-800 px-3 border border-gray-300 dark:border-gray-600 rounded-xl" style="height: 40px">
            <span class="text-xs font-bold text-gray-500 dark:text-gray-400">{{ $t('attendance_monitor.end_date') }}:</span>
            <input type="date" v-model="filterEndDate" @change="fetchGrid" class="border-none focus:ring-0 p-0 font-bold text-sm text-gray-700 dark:text-gray-300 bg-transparent outline-none">
          </div>
          <v-btn
            color="indigo-darken-1"
            prepend-icon="mdi-plus"
            @click="openAddModal"
            class="text-none font-bold"
            height="40"
          >
            <span class="hidden sm:inline">{{ $t('attendance_monitor.add_attendance') }}</span>
          </v-btn>
        </div>
      </div>

      <div v-if="loading" class="flex justify-center p-12">
        <v-progress-circular indeterminate color="indigo-darken-1" size="40" />
      </div>

      <v-card v-else class="rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden flex flex-col" elevation="0">
        <!-- Tabs -->
        <v-tabs v-model="activeTab" color="indigo-darken-1">
          <v-tab value="grid" class="text-none font-bold">{{ $t('attendance_monitor.daily_grid') }}</v-tab>
          <v-tab value="overtime" class="text-none font-bold">{{ $t('attendance_monitor.overtime_approval') }}</v-tab>
        </v-tabs>
        <v-divider></v-divider>

        <v-window v-model="activeTab">
          <!-- Grid Tab -->
          <v-window-item value="grid">
            <v-table hover>
              <thead class="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase">{{ $t('attendance_monitor.date') }}</th>
                  <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase">{{ $t('attendance_monitor.employee') }}</th>
                  <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase">{{ $t('attendance_monitor.shift_dept') }}</th>
                  <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase">{{ $t('attendance_monitor.status') }}</th>
                  <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase">{{ $t('attendance_monitor.clock_in') }}</th>
                  <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase">{{ $t('attendance_monitor.clock_out') }}</th>
                  <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase">{{ $t('attendance_monitor.total_hrs') }}</th>
                  <th class="text-end text-xs font-black text-gray-500 dark:text-gray-400 uppercase">{{ $t('attendance_monitor.actions') }}</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
                <tr v-for="row in grid" :key="row.employee._id + row.date">
                  <td class="text-sm font-bold text-gray-900 dark:text-white">
                    {{ row.date }}
                  </td>
                  <td class="text-sm font-bold text-gray-900 dark:text-white">
                    {{ row.employee.name }}
                    <div class="text-xs text-gray-500 dark:text-gray-400 font-medium">{{ row.employee.code || $t('attendance_monitor.n_a') }}</div>
                  </td>
                  <td class="text-sm text-gray-700 dark:text-gray-300 font-medium">
                    {{ row.shift }} <br>
                    <span class="text-xs text-gray-500 dark:text-gray-400">{{ row.department }}</span>
                  </td>
                  <td>
                    <div class="flex flex-col gap-1 items-start">
                      <v-chip
                        :color="
                          row.status === 'Present' ? 'success' :
                          (row.status === 'Absent' || row.status === 'Absent Without Permission' ? 'error' :
                          (row.status === 'Late' || row.isAnomalous ? 'warning' : 'info'))
                        "
                        size="small"
                        variant="tonal"
                        class="text-[10px] font-bold uppercase rounded-md"
                      >
                        {{ row.status === 'Present' ? $t('attendance_monitor.present') : (row.status === 'Absent' ? $t('attendance_monitor.absent') : (row.status === 'Absent Without Permission' ? $t('attendance_monitor.absent_no_perm') : row.status)) }}
                      </v-chip>
                      <v-chip v-if="row.lateMinutes > 0" color="orange" size="x-small" variant="outlined" class="text-[9px] font-bold">
                        {{ $t('attendance_monitor.late') }}: {{ row.lateMinutes }}m
                      </v-chip>
                      <v-chip v-if="row.earlyExitMinutes > 0" color="error" size="x-small" variant="outlined" class="text-[9px] font-bold">
                        {{ $t('attendance_monitor.early_exit') }}: {{ row.earlyExitMinutes }}m
                      </v-chip>
                    </div>
                  </td>
                  <td class="text-sm font-bold text-gray-700 dark:text-gray-300">
                    {{ formatTime(row.clockIn) }}
                    <div v-if="row.punchInType" class="text-[10px] text-gray-500 dark:text-gray-400 uppercase">{{ row.punchInType }}</div>
                  </td>
                  <td class="text-sm font-bold text-gray-700 dark:text-gray-300">
                    {{ formatTime(row.clockOut) }}
                    <div v-if="row.punchOutType" class="text-[10px] text-gray-500 dark:text-gray-400 uppercase">{{ row.punchOutType }}</div>
                  </td>
                  <td class="text-sm font-bold text-indigo-600">
                    {{ row.totalHours }}{{ $t('attendance_monitor.hrs_abbrev') }}
                  </td>
                  <td class="text-end">
                    <v-btn
                      color="indigo"
                      variant="tonal"
                      size="small"
                      class="font-bold text-none"
                      @click="openOverride(row)"
                    >
                      {{ $t('attendance_monitor.override') }}
                    </v-btn>
                  </td>
                </tr>
              </tbody>
            </v-table>
          </v-window-item>

          <!-- Overtime Tab -->
          <v-window-item value="overtime">
            <v-table hover>
              <thead class="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase">{{ $t('attendance_monitor.employee') }}</th>
                  <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase">{{ $t('attendance_monitor.overtime_hrs') }}</th>
                  <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase">{{ $t('attendance_monitor.status') }}</th>
                  <th class="text-end text-xs font-black text-gray-500 dark:text-gray-400 uppercase">{{ $t('attendance_monitor.actions') }}</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
                <tr v-for="row in overtimeRequests" :key="row.attendanceId">
                  <td class="text-sm font-bold text-gray-900 dark:text-white">
                    {{ row.employee.name }}
                  </td>
                  <td class="text-sm font-bold text-orange-600">
                    {{ row.overtimeHours }}{{ $t('attendance_monitor.hrs_abbrev') }}
                  </td>
                  <td>
                    <v-chip color="warning" size="small" variant="tonal" class="text-[10px] font-bold uppercase rounded-md">
                      {{ row.overtimeStatus }}
                    </v-chip>
                  </td>
                  <td class="text-end">
                    <div class="flex items-center justify-end gap-2">
                      <v-btn
                        color="success"
                        variant="tonal"
                        size="small"
                        class="font-bold text-none"
                        @click="handleOvertime(row.attendanceId, 'Approved')"
                      >
                        {{ $t('attendance_monitor.approve') }}
                      </v-btn>
                      <v-btn
                        color="error"
                        variant="tonal"
                        size="small"
                        class="font-bold text-none"
                        @click="handleOvertime(row.attendanceId, 'Rejected')"
                      >
                        {{ $t('attendance_monitor.reject') }}
                      </v-btn>
                    </div>
                  </td>
                </tr>
                <tr v-if="overtimeRequests.length === 0">
                  <td colspan="4" class="py-12 text-center text-gray-500 dark:text-gray-400 text-sm font-bold">{{ $t('attendance_monitor.no_overtime_requests') }}</td>
                </tr>
              </tbody>
            </v-table>
          </v-window-item>
        </v-window>
      </v-card>

      <!-- Add Attendance Modal -->
      <v-dialog v-model="showAddModal" max-width="500">
        <v-card class="rounded-2xl">
          <v-card-title class="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900">
            <span class="text-lg font-bold text-gray-900 dark:text-white">{{ $t('attendance_monitor.add_attendance') }}</span>
            <v-btn icon="mdi-close" variant="text" size="small" @click="showAddModal = false"></v-btn>
          </v-card-title>
          <v-card-text class="p-6">
            <v-form @submit.prevent="submitAddAttendance" class="space-y-4 pt-2">
              <v-select
                v-model="addForm.employeeId"
                :label="$t('attendance_monitor.select_employee')"
                :items="employeesList"
                item-title="name"
                item-value="_id"
                required
                variant="outlined"
                density="comfortable"
              ></v-select>

              <v-text-field
                v-model="addForm.clockIn"
                :label="$t('attendance_monitor.clock_in_time')"
                type="datetime-local"
                variant="outlined"
                density="comfortable"
              ></v-text-field>

              <v-text-field
                v-model="addForm.clockOut"
                :label="$t('attendance_monitor.clock_out_time')"
                type="datetime-local"
                variant="outlined"
                density="comfortable"
              ></v-text-field>

              <v-textarea
                v-model="addForm.reason"
                :label="$t('attendance_monitor.reason_required')"
                :placeholder="$t('attendance_monitor.reason_placeholder')"
                required
                rows="3"
                variant="outlined"
                density="comfortable"
              ></v-textarea>

              <div class="pt-4 flex justify-end gap-3">
                <v-btn variant="outlined" color="grey-darken-1" @click="showAddModal = false" class="text-none font-bold">
                  {{ $t('attendance_monitor.cancel') }}
                </v-btn>
                <v-btn type="submit" color="indigo-darken-1" variant="flat" :loading="saving" :disabled="saving" class="text-none font-bold">
                  {{ $t('attendance_monitor.add_attendance') }}
                </v-btn>
              </div>
            </v-form>
          </v-card-text>
        </v-card>
      </v-dialog>
      
      <!-- Override Modal -->
      <v-dialog v-model="showOverrideModal" max-width="500">
        <v-card class="rounded-2xl">
          <v-card-title class="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900">
            <span class="text-lg font-bold text-gray-900 dark:text-white">{{ $t('attendance_monitor.manual_override') }}</span>
            <v-btn icon="mdi-close" variant="text" size="small" @click="showOverrideModal = false"></v-btn>
          </v-card-title>
          <v-card-text class="p-6">
            <v-form @submit.prevent="submitOverride" class="space-y-4 pt-2">
              <v-text-field
                v-model="overrideForm.newClockIn"
                :label="$t('attendance_monitor.clock_in_time')"
                type="datetime-local"
                variant="outlined"
                density="comfortable"
              ></v-text-field>

              <v-text-field
                v-model="overrideForm.newClockOut"
                :label="$t('attendance_monitor.clock_out_time')"
                type="datetime-local"
                variant="outlined"
                density="comfortable"
              ></v-text-field>

              <v-textarea
                v-model="overrideForm.reason"
                :label="$t('attendance_monitor.reason_required')"
                :placeholder="$t('attendance_monitor.reason_placeholder')"
                required
                rows="3"
                variant="outlined"
                density="comfortable"
              ></v-textarea>

              <div class="pt-4 flex justify-end gap-3">
                <v-btn variant="outlined" color="grey-darken-1" @click="showOverrideModal = false" class="text-none font-bold">
                  {{ $t('attendance_monitor.cancel') }}
                </v-btn>
                <v-btn type="submit" color="indigo-darken-1" variant="flat" :loading="saving" :disabled="saving" class="text-none font-bold">
                  {{ $t('attendance_monitor.save_override') }}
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
useHead({ title: 'Attendance Monitor' })

import { ref, onMounted, computed } from 'vue'

definePageMeta({
  layout: 'app-layout',
  middleware: ['auth']
})

const { $api } = useNuxtApp()

const filterStartDate = ref(new Date().toISOString().split('T')[0])
const filterEndDate = ref(new Date().toISOString().split('T')[0])
const searchName = ref('')
const grid = ref([])
const loading = ref(true)
const activeTab = ref('grid')

const overtimeRequests = computed(() => {
  return grid.value.filter(r => r.overtimeStatus === 'Pending Approval')
})

const showOverrideModal = ref(false)
const showAddModal = ref(false)
const saving = ref(false)
const employeesList = ref([])

const overrideForm = ref({
  attendanceId: null,
  employeeId: null,
  date: '',
  newClockIn: '',
  newClockOut: '',
  reason: ''
})

const addForm = ref({
  employeeId: '',
  clockIn: '',
  clockOut: '',
  reason: ''
})

const formatTime = (isoString) => {
  if (!isoString) return '--:--'
  return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

const formatDateTimeLocal = (isoString) => {
  if (!isoString) return ''
  const d = new Date(isoString)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

const fetchGrid = async () => {
  loading.value = true
  try {
    grid.value = await $api(`/hr/attendance/daily-grid?startDate=${filterStartDate.value}&endDate=${filterEndDate.value}&searchName=${encodeURIComponent(searchName.value)}`)
  } catch (err) {
    alert(useNuxtApp().$i18n.t('attendance_monitor.failed_load_grid') + err.message)
  } finally {
    loading.value = false
  }
}

const fetchEmployees = async () => {
  try {
    employeesList.value = await $api('/hr/employees')
  } catch (err) {
    console.error(err)
  }
}

const openAddModal = () => {
  addForm.value = {
    employeeId: '',
    clockIn: '',
    clockOut: '',
    reason: useNuxtApp().$i18n.t('attendance_monitor.default_manual_reason')
  }
  showAddModal.value = true
}

const submitAddAttendance = async () => {
  if (!addForm.value.reason || !addForm.value.employeeId) return alert(useNuxtApp().$i18n.t('attendance_monitor.reason_is_required'))
  saving.value = true
  try {
    await $api('/hr/attendance/manual', {
      method: 'POST',
      body: {
        employeeId: addForm.value.employeeId,
        date: addForm.value.clockIn ? addForm.value.clockIn.split('T')[0] : filterStartDate.value,
        clockIn: addForm.value.clockIn ? new Date(addForm.value.clockIn).toISOString() : null,
        clockOut: addForm.value.clockOut ? new Date(addForm.value.clockOut).toISOString() : null,
        reason: addForm.value.reason
      }
    })
    showAddModal.value = false
    await fetchGrid()
  } catch (err) {
    alert(err.response?.data?.message || useNuxtApp().$i18n.t('attendance_monitor.override_failed'))
  } finally {
    saving.value = false
  }
}

const openOverride = (row) => {
  overrideForm.value = {
    attendanceId: row.attendanceId || null,
    employeeId: row.employee._id,
    date: row.date,
    newClockIn: row.clockIn ? formatDateTimeLocal(row.clockIn) : '',
    newClockOut: row.clockOut ? formatDateTimeLocal(row.clockOut) : '',
    reason: ''
  }
  showOverrideModal.value = true
}

const submitOverride = async () => {
  if (!overrideForm.value.reason) return alert(useNuxtApp().$i18n.t('attendance_monitor.reason_is_required'))
  saving.value = true
  try {
    if (overrideForm.value.attendanceId) {
      await $api(`/hr/attendance/override/${overrideForm.value.attendanceId}`, {
        method: 'PUT',
        body: {
          newClockIn: overrideForm.value.newClockIn ? new Date(overrideForm.value.newClockIn).toISOString() : null,
          newClockOut: overrideForm.value.newClockOut ? new Date(overrideForm.value.newClockOut).toISOString() : null,
          reason: overrideForm.value.reason
        }
      })
    } else {
      await $api('/hr/attendance/manual', {
        method: 'POST',
        body: {
          employeeId: overrideForm.value.employeeId,
          date: overrideForm.value.date,
          clockIn: overrideForm.value.newClockIn ? new Date(overrideForm.value.newClockIn).toISOString() : null,
          clockOut: overrideForm.value.newClockOut ? new Date(overrideForm.value.newClockOut).toISOString() : null,
          reason: overrideForm.value.reason
        }
      })
    }
    showOverrideModal.value = false
    await fetchGrid()
  } catch (err) {
    alert(err.response?.data?.message || useNuxtApp().$i18n.t('attendance_monitor.override_failed'))
  } finally {
    saving.value = false
  }
}

const handleOvertime = async (attendanceId, status) => {
  try {
    await $api(`/hr/attendance/overtime/approve/${attendanceId}`, {
      method: 'PUT',
      body: { status }
    })
    await fetchGrid()
  } catch (err) {
    alert(useNuxtApp().$i18n.t('attendance_monitor.failed_update_overtime'))
  }
}

onMounted(() => {
  fetchGrid()
  fetchEmployees()
})
</script>
