<template>
  <div class="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
    <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
      <div>
        <h1 class="text-2xl font-black text-gray-900 dark:text-white tracking-tight">{{ $t('sidebar.dashboard') }} - HR &amp; Payroll</h1>
        <p class="text-sm text-gray-500 dark:text-gray-400 font-medium mt-1">{{ $t('hr_dashboard.overview') }}</p>
      </div>
      <div class="flex items-center gap-2">
        <v-chip color="indigo" variant="tonal" class="font-bold">{{ $t('hr_dashboard.today') }} {{ new Date().toLocaleDateString() }}</v-chip>
      </div>
    </div>

    <!-- Stats Grid -->
    <div v-if="loading" class="flex justify-center p-8">
      <v-progress-circular indeterminate color="indigo-darken-1" size="40" />
    </div>
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <!-- Total Employees -->
      <v-card variant="flat" class="p-6 rounded-2xl border border-gray-100 dark:border-gray-700 relative overflow-hidden group">
        <div class="absolute -right-4 -top-4 w-24 h-24 bg-blue-50 dark:bg-blue-900/20 rounded-full blur-2xl group-hover:bg-blue-100 dark:group-hover:bg-blue-900/30 transition-all"></div>
        <div class="flex justify-between items-start relative z-10">
          <div>
            <p class="text-sm font-bold text-gray-500 dark:text-gray-400 mb-1">{{ $t('hr_dashboard.total_employees') }}</p>
            <h3 class="text-3xl font-black text-gray-900 dark:text-white">{{ stats.metrics?.totalEmployees || 0 }}</h3>
          </div>
          <v-avatar color="blue-lighten-4" size="44" class="rounded-xl">
            <v-icon color="blue-darken-1" size="24">mdi-account-group</v-icon>
          </v-avatar>
        </div>
        <div class="mt-4 flex items-center text-sm font-bold text-emerald-600 relative z-10">
          <v-icon size="16" class="me-1">mdi-arrow-up</v-icon>
          +{{ stats.metrics?.newEmployeesThisMonth || 0 }} {{ $t('hr_dashboard.this_month') }}
        </div>
      </v-card>

      <!-- Present Today -->
      <v-card variant="flat" class="p-6 rounded-2xl border border-gray-100 dark:border-gray-700 relative overflow-hidden group">
        <div class="absolute -right-4 -top-4 w-24 h-24 bg-emerald-50 dark:bg-emerald-900/20 rounded-full blur-2xl group-hover:bg-emerald-100 dark:group-hover:bg-emerald-900/30 transition-all"></div>
        <div class="flex justify-between items-start relative z-10">
          <div>
            <p class="text-sm font-bold text-gray-500 dark:text-gray-400 mb-1">{{ $t('hr_dashboard.present_today') }}</p>
            <h3 class="text-3xl font-black text-gray-900 dark:text-white">{{ stats.metrics?.presentToday || 0 }}</h3>
          </div>
          <v-avatar color="green-lighten-4" size="44" class="rounded-xl">
            <v-icon color="green-darken-1" size="24">mdi-check-circle-outline</v-icon>
          </v-avatar>
        </div>
        <div class="mt-4 flex items-center text-sm font-bold text-emerald-600 relative z-10">
          {{ stats.metrics?.attendanceRate || 0 }}% {{ $t('hr_dashboard.attendance_rate') }}
        </div>
      </v-card>

      <!-- On Leave -->
      <v-card variant="flat" class="p-6 rounded-2xl border border-gray-100 dark:border-gray-700 relative overflow-hidden group">
        <div class="absolute -right-4 -top-4 w-24 h-24 bg-rose-50 dark:bg-rose-900/20 rounded-full blur-2xl group-hover:bg-rose-100 dark:group-hover:bg-rose-900/30 transition-all"></div>
        <div class="flex justify-between items-start relative z-10">
          <div>
            <p class="text-sm font-bold text-gray-500 dark:text-gray-400 mb-1">{{ $t('hr_dashboard.on_leave') }}</p>
            <h3 class="text-3xl font-black text-gray-900 dark:text-white">{{ stats.metrics?.onLeaveToday || 0 }}</h3>
          </div>
          <v-avatar color="red-lighten-4" size="44" class="rounded-xl">
            <v-icon color="red-darken-1" size="24">mdi-calendar-remove</v-icon>
          </v-avatar>
        </div>
        <div class="mt-4 flex items-center text-sm font-bold text-gray-500 dark:text-gray-400 relative z-10">
          {{ stats.metrics?.pendingLeaveRequests || 0 }} {{ $t('hr_dashboard.pending_requests') }}
        </div>
      </v-card>

      <!-- Active Shifts -->
      <v-card variant="flat" class="p-6 rounded-2xl border border-gray-100 dark:border-gray-700 relative overflow-hidden group">
        <div class="absolute -right-4 -top-4 w-24 h-24 bg-amber-50 dark:bg-amber-900/20 rounded-full blur-2xl group-hover:bg-amber-100 dark:group-hover:bg-amber-900/30 transition-all"></div>
        <div class="flex justify-between items-start relative z-10">
          <div>
            <p class="text-sm font-bold text-gray-500 dark:text-gray-400 mb-1">{{ $t('hr_dashboard.active_shifts') }}</p>
            <h3 class="text-3xl font-black text-gray-900 dark:text-white">{{ stats.metrics?.activeShifts || 0 }}</h3>
          </div>
          <v-avatar color="amber-lighten-4" size="44" class="rounded-xl">
            <v-icon color="amber-darken-2" size="24">mdi-clock-outline</v-icon>
          </v-avatar>
        </div>
        <div class="mt-4 flex items-center text-sm font-bold text-gray-500 dark:text-gray-400 relative z-10">
          {{ $t('hr_dashboard.running_today') }}
        </div>
      </v-card>
    </div>

    <div v-if="!loading" class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Recent Leave Requests -->
      <v-card variant="flat" class="rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-lg font-black text-gray-900 dark:text-white tracking-tight">{{ $t('hr_dashboard.recent_leave_requests') }}</h2>
          <NuxtLink to="/apps/hr/leaves" class="text-sm font-bold text-indigo-600 hover:text-indigo-700">{{ $t('hr_dashboard.view_all') }}</NuxtLink>
        </div>
        <div class="space-y-4">
          <div v-if="!stats.recentLeaveRequests?.length" class="text-sm text-gray-500 text-center py-4">
            No recent requests
          </div>
          <div v-for="lr in stats.recentLeaveRequests" :key="lr.id" class="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-gray-100 dark:border-gray-700">
            <div class="flex items-center gap-3">
              <v-avatar color="indigo-lighten-4" size="40">
                <span class="text-indigo-600 font-bold text-sm">{{ lr.employeeName.substring(0, 2).toUpperCase() }}</span>
              </v-avatar>
              <div>
                <p class="font-bold text-gray-900 dark:text-white text-sm">{{ lr.employeeName }}</p>
                <p class="text-xs text-gray-500 font-medium">{{ lr.type || 'Leave' }} • {{ lr.days }} {{ $t('hr_dashboard.days') }}</p>
              </div>
            </div>
            <v-chip color="warning" variant="tonal" size="small" class="font-bold">{{ $t('hr_dashboard.pending') }}</v-chip>
          </div>
        </div>
      </v-card>

      <!-- Today's Attendance -->
      <v-card variant="flat" class="rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-lg font-black text-gray-900 dark:text-white tracking-tight">{{ $t('hr_dashboard.todays_attendance') }}</h2>
          <NuxtLink to="/apps/hr/attendance-monitor" class="text-sm font-bold text-indigo-600 hover:text-indigo-700">{{ $t('hr_dashboard.monitor') }}</NuxtLink>
        </div>
        <div class="space-y-4">
          <div class="flex items-center gap-4">
            <div class="flex-1">
              <div class="flex justify-between mb-1">
                <span class="text-sm font-bold text-gray-700 dark:text-gray-300">{{ $t('hr_dashboard.on_time') }}</span>
                <span class="text-sm font-bold text-gray-900 dark:text-white">{{ stats.attendanceStats?.onTimePercent || 0 }}%</span>
              </div>
              <v-progress-linear :model-value="stats.attendanceStats?.onTimePercent || 0" color="green" bg-color="grey-lighten-3" rounded height="8" />
            </div>
          </div>
          <div class="flex items-center gap-4">
            <div class="flex-1">
              <div class="flex justify-between mb-1">
                <span class="text-sm font-bold text-gray-700 dark:text-gray-300">{{ $t('hr_dashboard.late') }}</span>
                <span class="text-sm font-bold text-gray-900 dark:text-white">{{ stats.attendanceStats?.latePercent || 0 }}%</span>
              </div>
              <v-progress-linear :model-value="stats.attendanceStats?.latePercent || 0" color="amber" bg-color="grey-lighten-3" rounded height="8" />
            </div>
          </div>
          <div class="flex items-center gap-4">
            <div class="flex-1">
              <div class="flex justify-between mb-1">
                <span class="text-sm font-bold text-gray-700 dark:text-gray-300">{{ $t('hr_dashboard.absent') }}</span>
                <span class="text-sm font-bold text-gray-900 dark:text-white">{{ stats.attendanceStats?.absentPercent || 0 }}%</span>
              </div>
              <v-progress-linear :model-value="stats.attendanceStats?.absentPercent || 0" color="red" bg-color="grey-lighten-3" rounded height="8" />
            </div>
          </div>
        </div>
      </v-card>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

useHead({ title: 'HR Dashboard' })

definePageMeta({ 
  layout: 'app-layout',
  middleware: ['auth', 'module-guard'],
  requiredModule: 'hr'
})

const { $api } = useNuxtApp()
const loading = ref(true)
const stats = ref({})

const fetchStats = async () => {
  try {
    loading.value = true
    const response = await $api('/hr/dashboard')
    stats.value = response
  } catch (error) {
    console.error('Failed to fetch HR dashboard stats:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchStats()
})
</script>
