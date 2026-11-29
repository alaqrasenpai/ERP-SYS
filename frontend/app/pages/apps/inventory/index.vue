<template>
  <div class="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
    <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
      <div>
        <h1 class="text-2xl font-black text-gray-900 dark:text-white tracking-tight">{{ $t('sidebar.dashboard') }} - Inventory</h1>
        <p class="text-sm text-gray-500 dark:text-gray-400 font-medium mt-1">{{ $t('inventory_dashboard.overview') }}</p>
      </div>
      <div class="flex items-center gap-2">
        <span class="text-sm font-bold px-3 py-1.5 bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400 rounded-lg">{{ $t('inventory_dashboard.today') }} {{ new Date().toLocaleDateString() }}</span>
      </div>
    </div>

    <!-- Stats Grid -->
    <div v-if="loading" class="flex justify-center p-8">
      <v-progress-circular indeterminate color="indigo"></v-progress-circular>
    </div>
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <v-card elevation="0" class="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 relative overflow-hidden group">
        <div class="absolute -right-4 -top-4 w-24 h-24 bg-blue-50 dark:bg-blue-900/20 rounded-full blur-2xl group-hover:bg-blue-100 dark:group-hover:bg-blue-900/30 transition-all"></div>
        <div class="flex justify-between items-start relative z-10">
          <div>
            <p class="text-sm font-bold text-gray-500 dark:text-gray-400 mb-1">{{ $t('inventory_dashboard.total_items') }}</p>
            <h3 class="text-3xl font-black text-gray-900 dark:text-white">{{ stats.metrics?.totalItems || 0 }}</h3>
          </div>
          <div class="p-3 bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 rounded-xl">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path></svg>
          </div>
        </div>
        <div class="mt-4 flex items-center text-sm font-bold text-emerald-600 relative z-10">
          {{ $t('inventory_dashboard.in_categories') }} {{ stats.metrics?.totalCategories || 0 }}
        </div>
      </v-card>

      <v-card elevation="0" class="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 relative overflow-hidden group">
        <div class="absolute -right-4 -top-4 w-24 h-24 bg-rose-50 dark:bg-rose-900/20 rounded-full blur-2xl group-hover:bg-rose-100 dark:group-hover:bg-rose-900/30 transition-all"></div>
        <div class="flex justify-between items-start relative z-10">
          <div>
            <p class="text-sm font-bold text-gray-500 dark:text-gray-400 mb-1">{{ $t('inventory_dashboard.low_stock_alerts') }}</p>
            <h3 class="text-3xl font-black text-rose-600 dark:text-rose-500">{{ stats.metrics?.lowStockAlerts || 0 }}</h3>
          </div>
          <div class="p-3 bg-rose-50 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400 rounded-xl">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
          </div>
        </div>
        <div class="mt-4 flex items-center text-sm font-bold text-rose-600 relative z-10">
          {{ $t('inventory_dashboard.require_reorder') }}
        </div>
      </v-card>

      <v-card elevation="0" class="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 relative overflow-hidden group">
        <div class="absolute -right-4 -top-4 w-24 h-24 bg-emerald-50 dark:bg-emerald-900/20 rounded-full blur-2xl group-hover:bg-emerald-100 dark:group-hover:bg-emerald-900/30 transition-all"></div>
        <div class="flex justify-between items-start relative z-10">
          <div>
            <p class="text-sm font-bold text-gray-500 dark:text-gray-400 mb-1">{{ $t('inventory_dashboard.inventory_value') }}</p>
            <h3 class="text-2xl font-black text-gray-900 dark:text-white whitespace-nowrap">{{ stats.metrics?.inventoryValue || 0 }} <span class="text-sm text-gray-400">{{ $t('inventory_dashboard.sar') }}</span></h3>
          </div>
          <div class="p-3 bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400 rounded-xl">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
        </div>
        <div class="mt-4 flex items-center text-sm font-bold text-emerald-600 relative z-10">
          {{ $t('inventory_dashboard.estimated_retail_value') }}
        </div>
      </v-card>

      <v-card elevation="0" class="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 relative overflow-hidden group">
        <div class="absolute -right-4 -top-4 w-24 h-24 bg-amber-50 dark:bg-amber-900/20 rounded-full blur-2xl group-hover:bg-amber-100 dark:group-hover:bg-amber-900/30 transition-all"></div>
        <div class="flex justify-between items-start relative z-10">
          <div>
            <p class="text-sm font-bold text-gray-500 dark:text-gray-400 mb-1">{{ $t('inventory_dashboard.pending_movements') }}</p>
            <h3 class="text-3xl font-black text-gray-900 dark:text-white">{{ stats.metrics?.pendingMovements || 0 }}</h3>
          </div>
          <div class="p-3 bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400 rounded-xl">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg>
          </div>
        </div>
        <div class="mt-4 flex items-center text-sm font-bold text-gray-500 dark:text-gray-400 relative z-10">
          {{ $t('inventory_dashboard.incoming_shipments') }}
        </div>
      </v-card>
    </div>

    <div v-if="!loading" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <v-card elevation="0" class="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-lg font-black text-gray-900 dark:text-white tracking-tight">{{ $t('inventory_dashboard.recent_stock_movements') }}</h2>
          <NuxtLink to="/apps/inventory/movements" class="text-sm font-bold text-indigo-600 hover:text-indigo-700">{{ $t('inventory_dashboard.view_all') }}</NuxtLink>
        </div>
        
        <v-data-table
          :headers="[
            { title: $t('inventory_dashboard.item'), key: 'itemName', align: 'start' },
            { title: $t('inventory_dashboard.type'), key: 'type', align: 'start' },
            { title: $t('inventory_dashboard.qty'), key: 'quantity', align: 'start' },
            { title: $t('inventory_dashboard.date'), key: 'date', align: 'start' }
          ]"
          :items="stats.recentMovements || []"
          :items-per-page="5"
          hide-default-footer
          class="bg-transparent"
        >
          <template v-slot:item.itemName="{ item }">
            <span class="font-bold text-gray-900 dark:text-white">{{ item.itemName }}</span>
          </template>
          <template v-slot:item.type="{ item }">
            <v-chip :color="item.type === 'IN' ? 'success' : 'primary'" size="small" class="font-bold">
              {{ item.type }}
            </v-chip>
          </template>
          <template v-slot:item.quantity="{ item }">
            <span class="font-mono">{{ item.type === 'IN' ? '+' : '-' }}{{ item.quantity }}</span>
          </template>
          <template v-slot:item.date>
            <span class="text-gray-500">{{ new Date().toLocaleDateString() }}</span>
          </template>
          <template v-slot:no-data>
            <div class="p-4 text-center text-gray-500">No recent movements</div>
          </template>
        </v-data-table>
      </v-card>

      <v-card elevation="0" class="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-lg font-black text-gray-900 dark:text-white tracking-tight">{{ $t('inventory_dashboard.top_categories') }}</h2>
        </div>
        <div class="space-y-5">
          <div v-if="!stats.topCategories?.length" class="text-sm text-gray-500 text-center py-4">
            No categories
          </div>
          <div v-for="(c, i) in stats.topCategories" :key="c.name || i">
            <div class="flex justify-between mb-1">
              <span class="text-sm font-bold text-gray-700 dark:text-gray-300">{{ c.name }}</span>
              <span class="text-sm font-bold text-gray-900 dark:text-white">{{ 45 - (i * 10) }}%</span>
            </div>
            <v-progress-linear
              :model-value="45 - (i * 10)"
              :color="i === 0 ? 'indigo-darken-1' : i === 1 ? 'indigo' : i === 2 ? 'indigo-lighten-1' : 'grey'"
              height="8"
              rounded
            ></v-progress-linear>
          </div>
        </div>
      </v-card>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

useHead({ title: 'Inventory Dashboard' })

definePageMeta({ 
  layout: 'app-layout',
  middleware: ['auth', 'module-guard'],
  requiredModule: 'inventory'
})

const { $api } = useNuxtApp()
const loading = ref(true)
const stats = ref({})

const fetchStats = async () => {
  try {
    loading.value = true
    const response = await $api('/inventory/dashboard')
    stats.value = response
  } catch (error) {
    console.error('Failed to fetch Inventory dashboard stats:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchStats()
})
</script>
