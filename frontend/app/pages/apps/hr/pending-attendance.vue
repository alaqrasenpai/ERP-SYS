<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 sm:p-8">
    <div class="max-w-6xl mx-auto space-y-6">
      
      <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 ">
        <div>
          <h2 class="text-2xl font-black text-gray-900 dark:text-white tracking-tight truncate">{{ $t('hr.pending_attendance_title') }}</h2>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ $t('hr.pending_attendance_desc') }}</p>
        </div>
      </div>

      <div v-if="loading" class="flex justify-center p-12">
        <v-progress-circular indeterminate color="indigo" size="64"></v-progress-circular>
      </div>

      <v-card v-else class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden" elevation="0">
        <v-table hover>
          <thead class="bg-gray-50 dark:bg-gray-900">
            <tr>
              <th class="text-left text-xs font-black text-gray-500 dark:text-gray-400 uppercase">{{ $t('hr.device') }}</th>
              <th class="text-left text-xs font-black text-gray-500 dark:text-gray-400 uppercase">{{ $t('hr.fingerprint_id') }}</th>
              <th class="text-left text-xs font-black text-gray-500 dark:text-gray-400 uppercase">{{ $t('hr.record_time') }}</th>
              <th class="text-right text-xs font-black text-gray-500 dark:text-gray-400 uppercase">{{ $t('debts.actions') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="log in logs" :key="log._id">
              <td class="whitespace-nowrap text-sm font-bold text-gray-900 dark:text-white">{{ log.deviceId?.deviceName || 'Unknown' }}</td>
              <td class="whitespace-nowrap text-sm text-gray-900 dark:text-white font-bold">#{{ log.deviceEmployeeNumber }}</td>
              <td class="whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                {{ new Date(log.recordTime).toLocaleString() }}
              </td>
              <td class="whitespace-nowrap text-right space-x-2 space-x-reverse">
                <v-btn
                  variant="flat"
                  color="indigo-lighten-5"
                  class="text-indigo-darken-3 font-weight-bold rounded-lg"
                  @click="openLinkModal(log)"
                >
                  {{ $t('hr.link_employee') }}
                </v-btn>
              </td>
            </tr>
            <tr v-if="logs.length === 0">
              <td colspan="4" class="px-6 py-12 text-center text-gray-500 dark:text-gray-400 font-bold">{{ $t('hr.no_pending') }}</td>
            </tr>
          </tbody>
        </v-table>
      </v-card>

      <v-dialog v-model="showModal" max-width="450px" :dir="$i18n.locale === 'ar' ? 'rtl' : 'ltr'">
        <v-card class="rounded-2xl shadow-xl w-full text-start" :dir="$i18n.locale === 'ar' ? 'rtl' : 'ltr'">
          <v-card-title class="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900">
            <h3 class="text-lg font-bold text-gray-900 dark:text-white">{{ $t('hr.link_title') }}</h3>
            <v-btn icon="mdi-close" variant="text" size="small" @click="showModal = false" color="grey-darken-1"></v-btn>
          </v-card-title>
          
          <v-form @submit.prevent="linkEmployee">
            <v-card-text class="p-6 space-y-4 pt-6">
              <p class="text-sm text-gray-600 dark:text-gray-400 mb-4">
                {{ $t('hr.link_desc').replace('{id}', selectedLog?.deviceEmployeeNumber) }}
              </p>
              
              <v-select
                v-model="selectedEmployeeId"
                :items="employees"
                item-title="name"
                item-value="_id"
                :label="$t('hr.select_employee_label')"
                required
                variant="outlined"
                color="indigo"
                density="comfortable"
              >
                <template v-slot:item="{ props, item }">
                  <v-list-item v-bind="props" :title="`${item.raw.name} (${item.raw.position || 'بدون منصب'})`"></v-list-item>
                </template>
                <template v-slot:selection="{ item }">
                  {{ item.raw.name }} ({{ item.raw.position || 'بدون منصب' }})
                </template>
              </v-select>
            </v-card-text>
            
            <v-card-actions class="px-6 py-4 flex justify-end gap-3 rtl:space-x-reverse" :dir="$i18n.locale === 'ar' ? 'ltr' : 'rtl'">
              <v-btn
                type="submit"
                :loading="saving"
                :disabled="saving"
                color="indigo-darken-1"
                variant="flat"
                class="rounded-xl font-weight-bold"
              >
                {{ saving ? $t('hr.linking') : $t('hr.confirm_link') }}
              </v-btn>
              <v-btn
                variant="outlined"
                color="grey-darken-1"
                class="rounded-xl font-weight-medium"
                @click="showModal = false"
              >
                {{ $t('common.cancel') }}
              </v-btn>
            </v-card-actions>
          </v-form>
        </v-card>
      </v-dialog>

    </div>
  </div>
</template>

<script setup>
useHead({ title: 'Pending Attendance' })

import { ref, onMounted } from 'vue'

definePageMeta({
  layout: 'app-layout',
  middleware: ['auth']
})

const { $api } = useNuxtApp()

const logs = ref([])
const employees = ref([])
const loading = ref(true)
const showModal = ref(false)
const saving = ref(false)
const selectedLog = ref(null)
const selectedEmployeeId = ref('')

const fetchLogs = async () => {
  loading.value = true
  try {
    logs.value = await $api('/hr/devices/logs/pending')
  } catch (err) {
    alert('Failed to load pending logs')
  } finally {
    loading.value = false
  }
}

const fetchEmployees = async () => {
  try {
    employees.value = await $api('/hr/employees')
  } catch (err) {
    console.error('Failed to load employees')
  }
}

const openLinkModal = (log) => {
  selectedLog.value = log
  selectedEmployeeId.value = ''
  showModal.value = true
}

const linkEmployee = async () => {
  if (!selectedEmployeeId.value) return
  saving.value = true
  try {
    const res = await $api(`/hr/devices/logs/${selectedLog.value._id}/link`, {
      method: 'POST',
      body: { employeeId: selectedEmployeeId.value }
    })
    alert(`تم الربط بنجاح! تم معالجة ${res.linkedCount} سجل(سجلات).`)
    showModal.value = false
    fetchLogs() // refresh
  } catch (err) {
    alert(err.response?.data?.message || 'Failed to link employee')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  fetchLogs()
  fetchEmployees()
})
</script>
