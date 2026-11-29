<template>
  <div class="min-h-screen bg-gray-100 dark:bg-gray-700 p-8">
    <div class="max-w-7xl mx-auto">
      <div class="flex justify-between items-center mb-8">
        <div>
          <h1 class="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">{{ $t('payroll.title') }}</h1>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ $t('payroll.description') }}</p>
        </div>
        <div class="flex gap-3">
        </div>
      </div>

      <!-- Action Area -->
      <v-card rounded="xl" elevation="0" border class="mb-8">
        <v-card-text class="flex flex-col md:flex-row items-end justify-between gap-4">
          <v-text-field
            v-model="targetMonth"
            :label="$t('payroll.target_month')"
            type="month"
            variant="outlined"
            density="comfortable"
            class="w-full md:w-64"
            hide-details
          />
          <div class="flex gap-3 w-full md:w-auto">
            <v-btn @click="runPayroll" color="indigo-darken-1" prepend-icon="mdi-currency-usd" class="flex-1 md:flex-none">
              {{ $t('payroll.generate') }}
            </v-btn>
            <v-btn @click="printPayroll" variant="outlined" class="flex-1 md:flex-none">
              {{ $t('payroll.print_sheet') }}
            </v-btn>
          </div>
        </v-card-text>
      </v-card>

      <!-- Payroll Table -->
      <v-card id="payroll-printable-area" rounded="xl" elevation="0" border>
        <div class="p-4 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 hidden print:block">
           <h2 class="text-2xl font-bold text-gray-900 dark:text-white text-center">{{ $t('payroll.sheet_title') }} {{ targetMonth }}</h2>
        </div>
        <v-table hover>
          <thead>
            <tr>
              <th class="text-start text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('payroll.month') }}</th>
              <th class="text-start text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('payroll.employee') }}</th>
              <th class="text-end text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('payroll.basic') }}</th>
              <th class="text-end text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('payroll.allowances') }}</th>
              <th class="text-end text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('payroll.overtime') }}</th>
              <th class="text-end text-xs font-bold text-red-600 uppercase tracking-wider">{{ $t('payroll.deductions') }}</th>
              <th class="text-end text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">{{ $t('payroll.net_salary') }}</th>
              <th class="text-center text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider print:hidden">{{ $t('payroll.status') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="run in filteredPayroll" :key="run._id">
              <td class="text-sm font-bold text-gray-900 dark:text-white">{{ run.month }}</td>
              <td>
                <div class="text-sm font-bold text-gray-900 dark:text-white">{{ run.employeeId?.name || $t('payroll.unknown') }}</div>
                <div class="text-xs text-gray-500 dark:text-gray-400">{{ run.employeeId?.position }}</div>
              </td>
              <td class="text-sm text-end font-medium text-gray-600 dark:text-gray-400">{{ run.basicSalary.toFixed(2) }}</td>
              <td class="text-sm text-end font-medium text-green-600">+ {{ run.totalAllowances.toFixed(2) }}</td>
              <td class="text-sm text-end font-medium text-green-600">
                <span :title="$t('payroll.overtime_hours')" class="cursor-help">+ {{ run.totalOvertimePay.toFixed(2) }}</span>
              </td>
              <td class="text-sm text-end font-medium text-red-600">- {{ run.deductions.toFixed(2) }}</td>
              <td class="text-sm text-end font-black text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-900">${{ run.netSalary.toFixed(2) }}</td>
              <td class="text-center print:hidden">
                <v-btn v-if="!run.isPaid" @click="markAsPaid(run._id)" color="indigo-darken-1" variant="tonal" size="small">{{ $t('payroll.mark_paid') }}</v-btn>
                <v-chip v-else color="green" size="small" variant="tonal" prepend-icon="mdi-check" label>
                  {{ $t('payroll.paid') }}
                </v-chip>
              </td>
            </tr>
            <tr v-if="filteredPayroll.length === 0">
              <td colspan="8" class="px-6 py-12 text-center text-sm text-gray-500 dark:text-gray-400">{{ $t('payroll.no_data') }} {{ targetMonth }}{{ $t('payroll.no_data_click') }}</td>
            </tr>
          </tbody>
          <tfoot class="bg-gray-50 dark:bg-gray-900 font-bold" v-if="filteredPayroll.length > 0">
            <tr>
              <td colspan="6" class="px-6 py-4 text-end text-sm text-gray-900 dark:text-white uppercase">{{ $t('payroll.total_cost') }}</td>
              <td class="px-6 py-4 text-end text-lg text-indigo-700">${{ totalNetPayroll.toFixed(2) }}</td>
              <td class="print:hidden"></td>
            </tr>
          </tfoot>
        </v-table>
      </v-card>

    </div>
  </div>
</template>

<script setup>
useHead({ title: 'Payroll' })

import { ref, computed, onMounted } from 'vue'

definePageMeta({ 
  layout: 'app-layout',
  middleware: ['auth', 'module-guard'],
  requiredModule: 'hr'
})

const { $api } = useNuxtApp()
const payrollRuns = ref([])

const now = new Date()
const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
const targetMonth = ref(currentMonth)

const filteredPayroll = computed(() => {
  return payrollRuns.value.filter(run => run.month === targetMonth.value)
})

const totalNetPayroll = computed(() => {
  return filteredPayroll.value.reduce((sum, run) => sum + run.netSalary, 0)
})

const fetchPayroll = async () => {
  try {
    payrollRuns.value = await $api('/hr/payroll')
  } catch (error) {
    console.error('Failed to fetch payroll', error)
  }
}

const runPayroll = async () => {
  if (!confirm(`${useNuxtApp().$i18n.t('payroll.confirm_generate')} ${targetMonth.value}?`)) return
  
  try {
    await $api('/hr/payroll/calculate', {
      method: 'POST',
      body: { month: targetMonth.value }
    })
    alert(useNuxtApp().$i18n.t('payroll.success_generate'))
    fetchPayroll()
  } catch (error) {
    alert(error.data?.message || useNuxtApp().$i18n.t('payroll.failed_generate'))
  }
}

const markAsPaid = async (id) => {
  try {
    await $api(`/hr/payroll/pay/${id}`, { method: 'PUT' })
    fetchPayroll()
  } catch (error) {
    alert(error.data?.message || useNuxtApp().$i18n.t('payroll.failed_update'))
  }
}

const printPayroll = () => {
  window.print()
}

onMounted(() => {
  fetchPayroll()
})
</script>

<style>
@media print {
  body * {
    visibility: hidden;
  }
  #payroll-printable-area, #payroll-printable-area * {
    visibility: visible;
  }
  #payroll-printable-area {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
  }
}
</style>
