<template>
  <div class="min-h-screen p-4 sm:p-8">
    <div class="max-w-7xl mx-auto space-y-6">
      <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <div>
          <h2 class="text-2xl font-black text-gray-900 dark:text-white tracking-tight truncate">{{ $t('reports.title') }}</h2>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ $t('reports.description') }}</p>
        </div>
        <div class="flex gap-3 mt-4 sm:mt-0 print:hidden">
          <v-btn
            @click="printReport"
            variant="outlined"
            color="grey-darken-1"
            class="text-none font-bold"
            height="44"
          >
            <template v-slot:prepend>
              <svg class="w-4 h-4 me-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path></svg>
            </template>
            {{ $t('reports.print_pdf') }}
          </v-btn>
          <v-btn
            @click="exportCSV"
            color="success"
            elevation="0"
            class="text-none font-bold"
            height="44"
          >
            <template v-slot:prepend>
              <svg class="w-4 h-4 me-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
            </template>
            {{ $t('reports.export_excel') }}
          </v-btn>
        </div>
      </div>

      <!-- Navigation Tabs -->
      <v-card class="rounded-2xl print:hidden" elevation="0" border>
        <v-tabs
          v-model="activeReport"
          color="indigo"
          grow
        >
          <v-tab value="pnl" class="text-none font-bold">{{ $t('reports.profit_and_loss') }}</v-tab>
          <v-tab value="debtors" class="text-none font-bold">{{ $t('reports.debtors_collections') }}</v-tab>
          <v-tab value="inventory" class="text-none font-bold">{{ $t('reports.inventory_valuation') }}</v-tab>
        </v-tabs>
      </v-card>

      <div v-if="loading" class="flex justify-center p-12">
        <v-progress-circular indeterminate color="indigo"></v-progress-circular>
      </div>

      <v-window v-else v-model="activeReport">
        <!-- Profit & Loss Report -->
        <v-window-item value="pnl">
          <div class="space-y-6">
            <v-card class="p-6 rounded-2xl print:hidden" elevation="0" border>
              <h3 class="font-bold text-gray-900 dark:text-white mb-4">{{ $t('reports.date_filter') }}</h3>
              <div class="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:gap-4 sm:items-center">
                <div class="flex-1">
                  <v-text-field
                    v-model="dateRange.start"
                    type="date"
                    :label="$t('reports.start_date')"
                    variant="outlined"
                    hide-details
                    density="compact"
                  ></v-text-field>
                </div>
                <div class="flex-1">
                  <v-text-field
                    v-model="dateRange.end"
                    type="date"
                    :label="$t('reports.end_date')"
                    variant="outlined"
                    hide-details
                    density="compact"
                  ></v-text-field>
                </div>
                <v-btn
                  @click="fetchPnL"
                  color="indigo"
                  elevation="0"
                  class="text-none font-bold"
                  height="44"
                >
                  {{ $t('reports.generate') }}
                </v-btn>
              </div>
            </v-card>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <v-card class="p-6 rounded-2xl" elevation="0" border>
                <p class="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase">{{ $t('reports.total_revenue') }}</p>
                <p class="text-3xl font-black text-emerald-600 mt-2">{{ currency }}{{ (pnl.totalRevenue || 0).toLocaleString('en-US', {minimumFractionDigits: 2}) }}</p>
                <p class="text-xs text-gray-400 mt-1">{{ $t('reports.from_sales') }}</p>
              </v-card>
              <v-card class="p-6 rounded-2xl" elevation="0" border>
                <p class="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase">{{ $t('reports.cogs_expenses') }}</p>
                <p class="text-3xl font-black text-rose-600 mt-2">{{ currency }}{{ (pnl.totalCostAndExpenses || 0).toLocaleString('en-US', {minimumFractionDigits: 2}) }}</p>
                <p class="text-xs text-gray-400 mt-1">{{ $t('reports.cogs_desc') }}</p>
              </v-card>
              <v-card class="p-6 rounded-2xl bg-indigo-600 border-indigo-700 text-white" elevation="2">
                <p class="text-sm font-bold text-indigo-200 uppercase">{{ $t('reports.net_profit') }}</p>
                <p class="text-4xl font-black mt-2">{{ currency }}{{ (pnl.netProfit || 0).toLocaleString('en-US', {minimumFractionDigits: 2}) }}</p>
                <p class="text-xs text-indigo-200 mt-1">{{ $t('reports.revenue_minus_expenses') }}</p>
              </v-card>
            </div>
          </div>
        </v-window-item>

        <!-- Debtors & Overdue Report -->
        <v-window-item value="debtors">
          <v-card class="rounded-2xl" elevation="0" border>
            <div class="px-6 py-5 border-b flex justify-between items-center bg-gray-50 dark:bg-gray-900 border-gray-100 dark:border-gray-700">
              <div>
                <h3 class="text-lg font-black tracking-tight">{{ $t('reports.debtors_summary') }}</h3>
                <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ $t('reports.debtors_desc') }}</p>
              </div>
            </div>
            
            <v-data-table
              :headers="[
                { title: $t('reports.customer'), key: 'customerInfo' },
                { title: $t('reports.total_debt'), key: 'totalDebt' },
                { title: $t('reports.alerts'), key: 'alerts' },
                { title: $t('reports.action'), key: 'action', align: 'end' }
              ]"
              :items="debtors"
              class="elevation-0"
              hide-default-footer
            >
              <template v-slot:item.customerInfo="{ item }">
                <div class="text-sm font-bold">{{ item.name }}</div>
                <div class="text-xs text-gray-500">{{ item.phone || $t('reports.no_phone') }}</div>
              </template>
              <template v-slot:item.totalDebt="{ item }">
                <span class="text-lg font-black text-rose-600">{{ currency }}{{ item.totalDebt.toLocaleString('en-US', {minimumFractionDigits: 2}) }}</span>
              </template>
              <template v-slot:item.alerts="{ item }">
                <v-chip v-if="item.hasOverdue" color="error" size="small" class="font-bold">
                  {{ item.overdueInstallmentsCount }} {{ $t('reports.overdue') }} ({{ currency }}{{ item.overdueAmount }})
                </v-chip>
                <v-chip v-else color="success" size="small" class="font-bold">
                  {{ $t('reports.no_overdue') }}
                </v-chip>
              </template>
              <template v-slot:item.action="{ item }">
                <NuxtLink to="/dashboard/customers" class="text-indigo-600 hover:text-indigo-900 font-bold">{{ $t('reports.go_to_crm') }}</NuxtLink>
              </template>
              <template v-slot:no-data>
                <div class="p-8 text-center text-gray-500 font-bold">
                  {{ $t('reports.no_debtors') }}
                </div>
              </template>
            </v-data-table>
          </v-card>
        </v-window-item>

        <!-- Inventory Valuation Report -->
        <v-window-item value="inventory">
          <div class="space-y-6">
            <v-card class="p-8 rounded-2xl text-center max-w-lg mx-auto mt-12" elevation="0" border>
              <div class="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path></svg>
              </div>
              <h3 class="text-lg font-black mb-2">{{ $t('reports.total_inventory_capital') }}</h3>
              <p class="text-sm text-gray-500 dark:text-gray-400 mb-6">{{ $t('reports.inventory_desc') }}</p>
              <p class="text-5xl font-black text-blue-600 tracking-tight">{{ currency }}{{ (inventoryValuation || 0).toLocaleString('en-US', {minimumFractionDigits: 2}) }}</p>
            </v-card>
          </div>
        </v-window-item>
      </v-window>
    </div>
  </div>
</template>

<script setup>
useHead({ title: 'Reports' })

import { ref, onMounted, watch } from 'vue'

definePageMeta({
  layout: 'app-layout',
  middleware: ['auth']
})

const { $api } = useNuxtApp()
const loading = ref(false)
const activeReport = ref('pnl')

const currency = ref('$')
const pnl = ref({})
const debtors = ref([])
const inventoryValuation = ref(0)

const dateRange = ref({
  start: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
  end: new Date().toISOString().split('T')[0]
})

const fetchGlobalSettings = async () => {
  try {
    const settings = await $api('/settings')
    if (settings && settings.currency) {
      currency.value = settings.currency
    }
  } catch(e) {}
}

const fetchPnL = async () => {
  loading.value = true
  try {
    pnl.value = await $api(`/reports/profit-and-loss?startDate=${dateRange.value.start}&endDate=${dateRange.value.end}`)
  } catch (e) {
    alert(useNuxtApp().$i18n.t('reports.failed_pnl'))
  } finally {
    loading.value = false
  }
}

const fetchDebtors = async () => {
  loading.value = true
  try {
    debtors.value = await $api('/reports/debtors-summary')
  } catch (e) {
    alert(useNuxtApp().$i18n.t('reports.failed_debtors'))
  } finally {
    loading.value = false
  }
}

const fetchInventoryValuation = async () => {
  loading.value = true
  try {
    const res = await $api('/reports/inventory-valuation')
    inventoryValuation.value = res.totalInventoryValue
  } catch (e) {
    alert(useNuxtApp().$i18n.t('reports.failed_inventory'))
  } finally {
    loading.value = false
  }
}

const printReport = () => {
  window.print()
}

const exportCSV = () => {
  const i18n = useNuxtApp().$i18n;
  let csvContent = "data:text/csv;charset=utf-8,";
  if (activeReport.value === 'pnl') {
    csvContent += `${i18n.t('reports.report_pnl')}\n`;
    csvContent += `${i18n.t('reports.csv_start_date')},${dateRange.value.start}\n`;
    csvContent += `${i18n.t('reports.csv_end_date')},${dateRange.value.end}\n\n`;
    csvContent += `${i18n.t('reports.csv_category_amount')}\n`;
    csvContent += `${i18n.t('reports.total_revenue')},${pnl.value.totalRevenue || 0}\n`;
    csvContent += `${i18n.t('reports.cogs_expenses')},${pnl.value.totalCostAndExpenses || 0}\n`;
    csvContent += `${i18n.t('reports.net_profit')},${pnl.value.netProfit || 0}\n`;
  } else if (activeReport.value === 'debtors') {
    csvContent += `${i18n.t('reports.csv_customer_info')}\n`;
    debtors.value.forEach(c => {
      csvContent += `"${c.name}","${c.phone||''}","${c.totalDebt}","${c.overdueInstallmentsCount}","${c.overdueAmount}"\n`;
    });
  } else if (activeReport.value === 'inventory') {
    csvContent += `${i18n.t('reports.report_inventory')}\n`;
    csvContent += `${i18n.t('reports.csv_inventory_capital')},${inventoryValuation.value || 0}\n`;
  }

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `${activeReport.value}_report.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

watch(activeReport, (newVal) => {
  if (newVal === 'pnl') fetchPnL()
  else if (newVal === 'debtors') fetchDebtors()
  else if (newVal === 'inventory') fetchInventoryValuation()
})

onMounted(async () => {
  await fetchGlobalSettings()
  fetchPnL() // Default active report
})
</script>

<style>
@media print {
  body {
    background-color: white !important;
  }
  .print\:hidden {
    display: none !important;
  }
  .shadow-sm, .shadow-md {
    box-shadow: none !important;
  }
}
</style>
