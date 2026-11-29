<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 sm:p-8">
    <div class="max-w-6xl mx-auto space-y-6">
      
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 class="text-2xl font-black text-gray-900 dark:text-white tracking-tight">{{ $t('my_leaves.title') }}</h2>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ $t('my_leaves.description') }}</p>
        </div>
        <v-btn
          @click="showModal = true"
          color="indigo-darken-1"
          prepend-icon="mdi-plus"
          class="text-none font-bold shadow-lg shadow-indigo-200"
          rounded="xl"
          height="44"
        >
          {{ $t('my_leaves.new_request') }}
        </v-btn>
      </div>

      <div v-if="loading" class="flex justify-center p-12">
        <v-progress-circular indeterminate color="indigo-darken-1" size="40"></v-progress-circular>
      </div>

      <v-card v-else class="rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm" elevation="0">
        <v-table hover>
          <thead class="bg-gray-50 dark:bg-gray-900">
            <tr>
              <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase py-4">{{ $t('my_leaves.type') }}</th>
              <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase py-4">{{ $t('my_leaves.duration') }}</th>
              <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase py-4">{{ $t('my_leaves.deduction') }}</th>
              <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase py-4">{{ $t('my_leaves.reason') }}</th>
              <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase py-4">{{ $t('my_leaves.status') }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
            <tr v-for="req in requests" :key="req._id">
              <td class="whitespace-nowrap text-sm font-bold text-gray-900 dark:text-white py-4">{{ req.type === 'Hourly Departure' ? $t('my_leaves.hourly_departure') : (req.type === 'Annual' ? $t('my_leaves.annual_leave') : (req.type === 'Sick' ? $t('my_leaves.sick_leave') : (req.type === 'Unpaid' ? $t('my_leaves.unpaid_leave') : req.type))) }}</td>
              <td class="whitespace-nowrap text-sm text-gray-700 dark:text-gray-300 py-4">
                <span v-if="req.type === 'Hourly Departure'">{{ req.startTime }} - {{ req.endTime }}<br><span class="text-xs text-gray-500 dark:text-gray-400">{{ new Date(req.startDate).toLocaleDateString() }}</span></span>
                <span v-else>{{ new Date(req.startDate).toLocaleDateString() }} {{ $t('leaves.to') || 'to' }} <br>{{ new Date(req.endDate).toLocaleDateString() }}</span>
              </td>
              <td class="whitespace-nowrap text-sm font-bold text-gray-900 dark:text-white py-4">
                <span v-if="req.type === 'Hourly Departure'">{{ req.totalHours }} {{ $t('my_leaves.hours') }}</span>
                <span v-else>{{ req.totalDays }} {{ $t('my_leaves.days') }}</span>
              </td>
              <td class="text-sm text-gray-600 dark:text-gray-400 max-w-xs truncate py-4" :title="req.reason">{{ req.reason }}</td>
              <td class="whitespace-nowrap py-4">
                <div class="flex flex-col items-start">
                  <v-chip
                    :color="req.status === 'Approved' ? 'success' : (req.status === 'Rejected' ? 'error' : 'warning')"
                    size="small"
                    variant="tonal"
                    class="font-bold uppercase"
                  >
                    {{ req.status === 'Approved' ? $t('my_leaves.approved') : (req.status === 'Rejected' ? $t('my_leaves.rejected') : (req.status === 'Pending' ? $t('my_leaves.pending') : req.status)) }}
                  </v-chip>
                  <p v-if="req.status === 'Rejected' && req.managerNotes" class="text-xs text-red-600 font-bold mt-1 max-w-[150px] truncate" :title="req.managerNotes">{{ $t('my_leaves.note') }} {{ req.managerNotes }}</p>
                </div>
              </td>
            </tr>
            <tr v-if="requests.length === 0">
              <td colspan="5" class="py-12 text-center text-gray-500 dark:text-gray-400 font-bold">{{ $t('my_leaves.no_requests') }}</td>
            </tr>
          </tbody>
        </v-table>
      </v-card>

      <!-- New Request Modal -->
      <v-dialog v-model="showModal" max-width="500" scrollable>
        <v-card class="rounded-2xl border border-gray-100 dark:border-gray-700">
          <v-card-title class="bg-gray-50 dark:bg-gray-900 flex justify-between items-center px-6 py-4 border-b border-gray-100 dark:border-gray-700">
            <span class="text-lg font-bold text-gray-900 dark:text-white">{{ $t('my_leaves.submit_request') }}</span>
            <v-btn icon="mdi-close" variant="text" size="small" @click="showModal = false"></v-btn>
          </v-card-title>
          
          <v-card-text class="p-6" style="max-height: 70vh;">
            <v-form @submit.prevent="submitRequest" class="space-y-4 pt-2">
              <v-select
                v-model="form.type"
                :label="$t('my_leaves.request_type')"
                :items="[
                  { title: $t('my_leaves.annual_leave'), value: 'Annual' },
                  { title: $t('my_leaves.sick_leave'), value: 'Sick' },
                  { title: $t('my_leaves.unpaid_leave'), value: 'Unpaid' },
                  { title: $t('my_leaves.hourly_departure'), value: 'Hourly Departure' }
                ]"
                required
                variant="outlined"
                density="comfortable"
              ></v-select>

              <template v-if="form.type !== 'Hourly Departure'">
                <v-text-field
                  v-model="form.startDate"
                  type="date"
                  :label="$t('my_leaves.start_date')"
                  required
                  variant="outlined"
                  density="comfortable"
                ></v-text-field>
                <v-text-field
                  v-model="form.endDate"
                  type="date"
                  :label="$t('my_leaves.end_date')"
                  required
                  variant="outlined"
                  density="comfortable"
                ></v-text-field>
                <p class="text-xs text-gray-500 dark:text-gray-400 font-medium">{{ $t('my_leaves.business_days_hint') }}</p>
              </template>
              
              <template v-else>
                <v-text-field
                  v-model="form.startDate"
                  type="date"
                  :label="$t('my_leaves.date')"
                  required
                  variant="outlined"
                  density="comfortable"
                ></v-text-field>
                <div class="grid grid-cols-2 gap-4">
                  <v-text-field
                    v-model="form.startTime"
                    type="time"
                    :label="$t('my_leaves.start_time')"
                    required
                    variant="outlined"
                    density="comfortable"
                  ></v-text-field>
                  <v-text-field
                    v-model="form.endTime"
                    type="time"
                    :label="$t('my_leaves.end_time')"
                    required
                    variant="outlined"
                    density="comfortable"
                  ></v-text-field>
                </div>
              </template>
              
              <v-textarea
                v-model="form.reason"
                :label="$t('my_leaves.reason')"
                required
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
                <v-btn variant="outlined" color="grey-darken-1" @click="showModal = false" class="text-none font-bold">
                  {{ $t('my_leaves.cancel') }}
                </v-btn>
                <v-btn type="submit" color="indigo-darken-1" variant="flat" :loading="saving" :disabled="saving" class="text-none font-bold">
                  {{ saving ? $t('my_leaves.submitting') : $t('my_leaves.submit_request') }}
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
useHead({ title: 'My Leaves' })

import { ref, onMounted } from 'vue'

definePageMeta({
  layout: 'ess',
  middleware: ['auth']
})

const { $api } = useNuxtApp()

const requests = ref([])
const loading = ref(true)
const showModal = ref(false)
const saving = ref(false)
const errorMsg = ref('')

const form = ref({
  type: 'Annual',
  startDate: '',
  endDate: '',
  startTime: '',
  endTime: '',
  reason: ''
})

const fetchLeaves = async () => {
  loading.value = true
  try {
    requests.value = await $api('/ess/my-leaves')
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}

const submitRequest = async () => {
  errorMsg.value = ''
  saving.value = true
  try {
    const payload = { ...form.value }
    if (payload.type === 'Hourly Departure') {
      payload.endDate = payload.startDate // sync dates
    }
    
    await $api('/ess/my-leaves/request', {
      method: 'POST',
      body: payload
    })
    
    showModal.value = false
    form.value = { type: 'Annual', startDate: '', endDate: '', startTime: '', endTime: '', reason: '' }
    await fetchLeaves()
  } catch (err) {
    errorMsg.value = err.response?.data?.message || useNuxtApp().$i18n.t('my_leaves.failed_submit')
  } finally {
    saving.value = false
  }
}

onMounted(fetchLeaves)
</script>
