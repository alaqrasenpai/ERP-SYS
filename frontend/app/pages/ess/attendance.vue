<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 sm:p-8">
    <div class="max-w-6xl mx-auto space-y-6">
      
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h2 class="text-2xl font-black text-gray-900 dark:text-white tracking-tight">{{ $t('my_attendance.title') }}</h2>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ $t('my_attendance.description') }}</p>
        </div>
        <div class="flex flex-wrap items-center gap-4">
          <div class="text-end me-4">
            <p class="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase">{{ $t('my_attendance.current_time') }}</p>
            <p class="text-xl font-black text-indigo-600">{{ currentTime }}</p>
          </div>
          <v-btn
            @click="punch('in')"
            :disabled="loadingPunch"
            :loading="loadingPunch"
            color="emerald"
            class="text-none font-black shadow-lg shadow-emerald-200"
            rounded="xl"
            height="44"
          >
            {{ $t('my_attendance.clock_in') }}
          </v-btn>
          <v-btn
            @click="punch('out')"
            :disabled="loadingPunch"
            :loading="loadingPunch"
            color="orange"
            class="text-none font-black shadow-lg shadow-orange-200"
            rounded="xl"
            height="44"
          >
            {{ $t('my_attendance.clock_out') }}
          </v-btn>
        </div>
      </div>

      <!-- Filters -->
      <v-card class="p-4 rounded-2xl border border-gray-100 dark:border-gray-700 flex items-center gap-4 shadow-sm" elevation="0">
        <label class="text-sm font-bold text-gray-700 dark:text-gray-300">{{ $t('my_attendance.filter_month') }}</label>
        <input type="month" v-model="filterMonth" @change="fetchAttendance" class="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 font-bold text-sm bg-transparent text-gray-900 dark:text-white">
      </v-card>

      <div v-if="loading" class="flex justify-center p-12">
        <v-progress-circular indeterminate color="indigo-darken-1" size="40"></v-progress-circular>
      </div>
      
      <v-card v-else class="rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm" elevation="0">
        <v-table hover>
          <thead class="bg-gray-50 dark:bg-gray-900">
            <tr>
              <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase py-4">{{ $t('my_attendance.date') }}</th>
              <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase py-4">{{ $t('my_attendance.status') }}</th>
              <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase py-4">{{ $t('my_attendance.clock_in') }}</th>
              <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase py-4">{{ $t('my_attendance.clock_out') }}</th>
              <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase py-4">{{ $t('my_attendance.total_hrs') }}</th>
              <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase py-4">{{ $t('my_attendance.overtime') }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
            <tr v-for="row in attendance" :key="row._id">
              <td class="whitespace-nowrap text-sm font-bold text-gray-900 dark:text-white py-4">{{ row.date }}</td>
              <td class="whitespace-nowrap py-4">
                <v-chip
                  :color="row.isAnomalous ? 'warning' : (row.status === 'Present' ? 'success' : (row.status === 'Late' ? 'warning' : 'error'))"
                  size="small"
                  variant="tonal"
                  class="font-bold uppercase"
                >
                  {{ row.isAnomalous ? $t('my_attendance.anomaly') : (row.status === 'Present' ? $t('my_attendance.present') : (row.status === 'Late' ? $t('my_attendance.late') : (row.status === 'Absent' ? $t('my_attendance.absent') : row.status))) }}
                </v-chip>
              </td>
              <td class="whitespace-nowrap text-sm font-bold text-gray-700 dark:text-gray-300 py-4">
                {{ formatTime(row.clockIn) }}
                <div v-if="row.punchInType" class="text-[10px] text-gray-500 dark:text-gray-400 uppercase mt-0.5">{{ row.punchInType }}</div>
              </td>
              <td class="whitespace-nowrap text-sm font-bold text-gray-700 dark:text-gray-300 py-4">
                {{ formatTime(row.clockOut) }}
                <div v-if="row.punchOutType" class="text-[10px] text-gray-500 dark:text-gray-400 uppercase mt-0.5">{{ row.punchOutType }}</div>
              </td>
              <td class="whitespace-nowrap text-sm font-bold text-indigo-600 py-4">{{ row.totalHours }}{{ $t('my_attendance.hrs_abbrev') }}</td>
              <td class="whitespace-nowrap text-sm font-bold text-orange-600 py-4">
                <span v-if="row.overtimeHours > 0">{{ row.overtimeHours }}{{ $t('my_attendance.hrs_abbrev') }} <span class="text-[10px] uppercase text-gray-500 dark:text-gray-400 ms-1">({{row.overtimeStatus}})</span></span>
                <span v-else class="text-gray-400">-</span>
              </td>
            </tr>
            <tr v-if="attendance.length === 0">
              <td colspan="6" class="py-12 text-center text-gray-500 dark:text-gray-400 font-bold">{{ $t('my_attendance.no_records') }}</td>
            </tr>
          </tbody>
        </v-table>
      </v-card>

    </div>
  </div>
</template>

<script setup>
useHead({ title: 'My Attendance' })

import { ref, onMounted, onUnmounted } from 'vue'

definePageMeta({
  layout: 'ess',
  middleware: ['auth']
})

const { $api } = useNuxtApp()

const attendance = ref([])
const loading = ref(true)
const loadingPunch = ref(false)

const d = new Date()
const currentMonthStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
const filterMonth = ref(currentMonthStr)

const currentTime = ref(new Date().toLocaleTimeString())
let timer = null

onMounted(() => {
  timer = setInterval(() => { currentTime.value = new Date().toLocaleTimeString() }, 1000)
  fetchAttendance()
})

onUnmounted(() => { if (timer) clearInterval(timer) })

const formatTime = (isoString) => {
  if (!isoString) return '--:--'
  return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

const fetchAttendance = async () => {
  loading.value = true
  try {
    attendance.value = await $api(`/ess/my-attendance?month=${filterMonth.value}`)
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}

const punch = async (type) => {
  loadingPunch.value = true
  try {
    await $api('/ess/my-attendance/punch', { method: 'POST', body: { type } })
    await fetchAttendance()
  } catch (err) {
    alert(err.response?.data?.message || useNuxtApp().$i18n.t('my_attendance.punch_failed'))
  } finally {
    loadingPunch.value = false
  }
}
</script>
