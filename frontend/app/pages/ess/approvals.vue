<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 sm:p-8">
    <div class="max-w-6xl mx-auto space-y-6">
      
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 class="text-2xl font-black text-gray-900 dark:text-white tracking-tight">{{ $t('ess.manager_approvals') }}</h2>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ $t('ess.approvals_desc') }}</p>
        </div>
        <div class="bg-gray-100 dark:bg-gray-800 rounded-xl p-1 flex">
          <v-btn
            @click="showHistory = false; fetchRequests()"
            :variant="!showHistory ? 'flat' : 'text'"
            :color="!showHistory ? 'white' : 'grey'"
            class="text-none font-bold rounded-lg"
            :class="!showHistory ? 'text-gray-900' : ''"
            size="small"
          >
            الطلبات المعلقة
          </v-btn>
          <v-btn
            @click="showHistory = true; fetchRequests()"
            :variant="showHistory ? 'flat' : 'text'"
            :color="showHistory ? 'white' : 'grey'"
            class="text-none font-bold rounded-lg"
            :class="showHistory ? 'text-gray-900' : ''"
            size="small"
          >
            سجل الطلبات السابقة
          </v-btn>
        </div>
      </div>

      <div v-if="loading" class="flex justify-center p-12">
        <v-progress-circular indeterminate color="indigo-darken-1" size="40"></v-progress-circular>
      </div>

      <v-card v-else class="rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm" elevation="0">
        <v-table hover>
          <thead class="bg-gray-50 dark:bg-gray-900">
            <tr>
              <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase py-4">{{ $t('attendance_monitor.employee') }}</th>
              <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase py-4">{{ $t('my_leaves.type') }}</th>
              <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase py-4">{{ $t('my_leaves.duration') }}</th>
              <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase py-4">{{ $t('my_leaves.deduction') }}</th>
              <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase py-4">{{ $t('my_leaves.reason') }}</th>
              <th v-if="showHistory" class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase py-4">الحالة</th>
              <th v-if="!showHistory" class="text-end text-xs font-black text-gray-500 dark:text-gray-400 uppercase py-4">{{ $t('general.actions') }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
            <tr v-for="req in requests" :key="req._id">
              <td class="whitespace-nowrap py-4">
                <div class="text-sm font-bold text-gray-900 dark:text-white">{{ req.employeeId?.name || 'Unknown' }}</div>
                <div class="text-xs text-gray-500 dark:text-gray-400">{{ req.employeeId?.position || '' }}</div>
              </td>
              <td class="whitespace-nowrap text-sm font-bold text-gray-900 dark:text-white py-4">
                {{ req.type === 'Hourly Departure' ? $t('my_leaves.hourly_departure') : (req.type === 'Annual' ? $t('my_leaves.annual_leave') : (req.type === 'Sick' ? $t('my_leaves.sick_leave') : (req.type === 'Unpaid' ? $t('my_leaves.unpaid_leave') : req.type))) }}
              </td>
              <td class="whitespace-nowrap text-sm text-gray-700 dark:text-gray-300 py-4">
                <span v-if="req.type === 'Hourly Departure'">{{ req.startTime }} - {{ req.endTime }}<br><span class="text-xs text-gray-500 dark:text-gray-400">{{ new Date(req.startDate).toLocaleDateString() }}</span></span>
                <span v-else>{{ new Date(req.startDate).toLocaleDateString() }} <br>{{ new Date(req.endDate).toLocaleDateString() }}</span>
              </td>
              <td class="whitespace-nowrap text-sm font-bold text-gray-900 dark:text-white py-4">
                <span v-if="req.type === 'Hourly Departure'">{{ req.totalHours }} {{ $t('my_leaves.hours') }}</span>
                <span v-else>{{ req.totalDays }} {{ $t('my_leaves.days') }}</span>
              </td>
              <td class="text-sm text-gray-600 dark:text-gray-400 max-w-xs truncate py-4" :title="req.reason">{{ req.reason }}</td>
              <td v-if="showHistory" class="whitespace-nowrap py-4">
                <v-chip
                  :color="req.status === 'Approved' ? 'success' : (req.status === 'Rejected' ? 'error' : 'grey')"
                  size="small"
                  variant="tonal"
                  class="font-bold"
                >
                  {{ req.status === 'Approved' ? $t('my_leaves.approved') : $t('my_leaves.rejected') }}
                </v-chip>
              </td>
              <td v-if="!showHistory" class="whitespace-nowrap text-end py-4">
                <div class="flex justify-end gap-2">
                  <v-btn
                    @click="openActionModal(req, 'Approved')"
                    icon="mdi-check"
                    variant="tonal"
                    color="emerald"
                    size="small"
                    :title="$t('my_leaves.approved')"
                  ></v-btn>
                  <v-btn
                    @click="openActionModal(req, 'Rejected')"
                    icon="mdi-close"
                    variant="tonal"
                    color="error"
                    size="small"
                    :title="$t('my_leaves.rejected')"
                  ></v-btn>
                </div>
              </td>
            </tr>
            <tr v-if="requests.length === 0">
              <td :colspan="showHistory ? 6 : 6" class="py-12 text-center text-gray-500 dark:text-gray-400 font-bold">لا يوجد طلبات</td>
            </tr>
          </tbody>
        </v-table>
      </v-card>

      <!-- Action Modal -->
      <v-dialog v-model="showActionModal" max-width="500">
        <v-card class="rounded-2xl border border-gray-100 dark:border-gray-700" v-if="selectedRequest">
          <v-card-title class="bg-gray-50 dark:bg-gray-900 px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
            <span class="text-lg font-bold text-gray-900 dark:text-white">{{ actionType === 'Approved' ? $t('ess.approve_request') : $t('ess.reject_request') }}</span>
            <v-btn icon="mdi-close" variant="text" size="small" @click="closeActionModal"></v-btn>
          </v-card-title>
          
          <v-card-text class="p-6">
            <v-form @submit.prevent="submitAction" class="space-y-4 pt-2">
              <p class="text-sm text-gray-600 dark:text-gray-400 mb-4">{{ $t('ess.confirm_action_desc', { action: actionType === 'Approved' ? $t('my_leaves.approved') : $t('my_leaves.rejected'), employee: selectedRequest.employeeId?.name }) }}</p>
              
              <v-textarea
                v-model="managerNotes"
                :label="`${$t('my_leaves.note')} (${$t('common.optional')})`"
                rows="3"
                variant="outlined"
                density="comfortable"
              ></v-textarea>

              <v-alert
                v-if="errorMsg"
                type="error"
                variant="tonal"
                class="font-bold text-sm"
              >
                {{ errorMsg }}
              </v-alert>

              <div class="pt-4 flex justify-end gap-3 mt-4">
                <v-btn variant="outlined" color="grey-darken-1" @click="closeActionModal" class="text-none font-bold">
                  {{ $t('common.cancel') }}
                </v-btn>
                <v-btn type="submit" :color="actionType === 'Approved' ? 'emerald-darken-1' : 'error'" variant="flat" :loading="saving" :disabled="saving" class="text-none font-bold">
                  {{ saving ? $t('common.saving') : $t('common.confirm') }}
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
useHead({ title: 'Manager Approvals' })

import { ref, onMounted } from 'vue'

definePageMeta({
  layout: 'ess',
  middleware: ['auth']
})

const { $api } = useNuxtApp()
const { t } = useI18n()

const requests = ref([])
const loading = ref(true)
const selectedRequest = ref(null)
const showActionModal = ref(false)
const actionType = ref('')
const managerNotes = ref('')
const saving = ref(false)
const errorMsg = ref('')
const showHistory = ref(false)

const fetchRequests = async () => {
  loading.value = true
  try {
    requests.value = await $api(`/ess/approvals?history=${showHistory.value}`)
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}

const openActionModal = (req, type) => {
  selectedRequest.value = req
  actionType.value = type
  managerNotes.value = ''
  errorMsg.value = ''
  showActionModal.value = true
}

const closeActionModal = () => {
  showActionModal.value = false
  selectedRequest.value = null
}

const submitAction = async () => {
  errorMsg.value = ''
  saving.value = true
  try {
    await $api(`/ess/approvals/${selectedRequest.value._id}`, {
      method: 'POST',
      body: {
        status: actionType.value,
        managerNotes: managerNotes.value
      }
    })
    closeActionModal()
    await fetchRequests()
  } catch (err) {
    errorMsg.value = err.data?.message || 'Error processing request'
  } finally {
    saving.value = false
  }
}

onMounted(fetchRequests)
</script>
