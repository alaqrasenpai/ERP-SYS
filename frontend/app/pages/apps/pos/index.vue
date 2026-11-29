<template>
  <div class="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
    <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
      <div>
        <h1 class="text-2xl font-black tracking-tight">{{ $t('sidebar.dashboard') }} - POS & Restaurant</h1>
        <p class="text-sm text-gray-500 font-medium mt-1">{{ $t('pos_dashboard.overview') }}</p>
      </div>
      <div class="flex items-center gap-2">
        <v-chip color="primary" variant="tonal" class="font-bold">
          {{ $t('pos_dashboard.today') }} {{ new Date().toLocaleDateString() }}
        </v-chip>
      </div>
    </div>

    <div v-if="loading" class="flex justify-center p-8">
      <v-progress-circular indeterminate color="primary" size="64"></v-progress-circular>
    </div>
    
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <v-card class="rounded-2xl p-6 relative overflow-hidden group border border-gray-100 dark:border-gray-700" elevation="0">
        <div class="absolute -right-4 -top-4 w-24 h-24 bg-blue-50 dark:bg-blue-900/20 rounded-full blur-2xl transition-all"></div>
        <div class="flex justify-between items-start relative z-10">
          <div>
            <p class="text-sm font-bold text-gray-500 mb-1">{{ $t('pos_dashboard.todays_sales') }}</p>
            <h3 class="text-2xl font-black whitespace-nowrap">{{ stats.metrics?.todaysSales || 0 }} <span class="text-sm text-gray-400">{{ $t('pos_dashboard.sar') }}</span></h3>
          </div>
          <v-icon color="info" size="x-large" class="bg-blue-50 dark:bg-blue-900/30 p-3 rounded-xl">mdi-cash-multiple</v-icon>
        </div>
        <div class="mt-4 flex items-center text-sm font-bold text-emerald-600 relative z-10">
          <v-icon size="small" class="me-1">mdi-arrow-up</v-icon>
          {{ $t('pos_dashboard.vs_yesterday') }}
        </div>
      </v-card>

      <v-card class="rounded-2xl p-6 relative overflow-hidden group border border-gray-100 dark:border-gray-700" elevation="0">
        <div class="absolute -right-4 -top-4 w-24 h-24 bg-emerald-50 dark:bg-emerald-900/20 rounded-full blur-2xl transition-all"></div>
        <div class="flex justify-between items-start relative z-10">
          <div>
            <p class="text-sm font-bold text-gray-500 mb-1">{{ $t('pos_dashboard.orders') }}</p>
            <h3 class="text-3xl font-black">{{ stats.metrics?.totalOrders || 0 }}</h3>
          </div>
          <v-icon color="success" size="x-large" class="bg-emerald-50 dark:bg-emerald-900/30 p-3 rounded-xl">mdi-shopping-outline</v-icon>
        </div>
        <div class="mt-4 flex items-center text-sm font-bold text-emerald-600 relative z-10">
          <v-icon size="small" class="me-1">mdi-arrow-up</v-icon>
          {{ $t('pos_dashboard.vs_yesterday') }}
        </div>
      </v-card>

      <v-card class="rounded-2xl p-6 relative overflow-hidden group border border-gray-100 dark:border-gray-700" elevation="0">
        <div class="absolute -right-4 -top-4 w-24 h-24 bg-purple-50 dark:bg-purple-900/20 rounded-full blur-2xl transition-all"></div>
        <div class="flex justify-between items-start relative z-10">
          <div>
            <p class="text-sm font-bold text-gray-500 mb-1">{{ $t('pos_dashboard.active_tables') }}</p>
            <h3 class="text-3xl font-black">{{ stats.metrics?.activeTables || 0 }}<span class="text-sm text-gray-400">/{{ Math.max(stats.metrics?.totalTables || 24, 24) }}</span></h3>
          </div>
          <v-icon color="purple" size="x-large" class="bg-purple-50 dark:bg-purple-900/30 p-3 rounded-xl">mdi-table-furniture</v-icon>
        </div>
        <div class="mt-4 flex items-center text-sm font-bold text-purple-600 relative z-10">
          {{ Math.round((stats.metrics?.activeTables || 0) / Math.max(stats.metrics?.totalTables || 24, 1) * 100) }}% {{ $t('pos_dashboard.occupancy') }}
        </div>
      </v-card>

      <v-card class="rounded-2xl p-6 relative overflow-hidden group border border-gray-100 dark:border-gray-700" elevation="0">
        <div class="absolute -right-4 -top-4 w-24 h-24 bg-amber-50 dark:bg-amber-900/20 rounded-full blur-2xl transition-all"></div>
        <div class="flex justify-between items-start relative z-10">
          <div>
            <p class="text-sm font-bold text-gray-500 mb-1">{{ $t('pos_dashboard.pending_kitchen') }}</p>
            <h3 class="text-3xl font-black">{{ stats.metrics?.pendingKitchen || 0 }}</h3>
          </div>
          <v-icon color="warning" size="x-large" class="bg-amber-50 dark:bg-amber-900/30 p-3 rounded-xl">mdi-chef-hat</v-icon>
        </div>
        <div class="mt-4 flex items-center text-sm font-bold text-amber-600 relative z-10">
          {{ $t('pos_dashboard.average_prep') }} {{ stats.metrics?.avgPrepMins || 0 }} {{ $t('pos_dashboard.mins') }}
        </div>
      </v-card>
    </div>

    <div v-if="!loading" class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <v-card class="rounded-2xl p-6 border border-gray-100 dark:border-gray-700" elevation="0">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-lg font-black tracking-tight">{{ $t('pos_dashboard.recent_orders') }}</h2>
          <NuxtLink to="/apps/pos/completed-orders">
            <v-btn variant="text" color="primary" size="small" class="font-bold">{{ $t('pos_dashboard.view_all') }}</v-btn>
          </NuxtLink>
        </div>
        <v-list lines="two" bg-color="transparent" class="p-0">
          <div v-if="!stats.recentOrders?.length" class="text-sm text-gray-500 text-center py-4">No recent orders</div>
          <v-list-item v-for="o in stats.recentOrders" :key="o.id" class="mb-3 bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-gray-100 dark:border-gray-700">
            <template v-slot:prepend>
              <v-avatar color="success" variant="tonal" class="font-bold">#{{ o.orderNumber }}</v-avatar>
            </template>
            <v-list-item-title class="font-bold text-sm">{{ o.type }}</v-list-item-title>
            <v-list-item-subtitle class="text-xs font-medium">{{ o.itemsCount }} items • {{ new Date().toLocaleTimeString() }}</v-list-item-subtitle>
            <template v-slot:append>
              <span class="font-bold text-sm">{{ o.total }} {{ $t('pos_dashboard.sar') }}</span>
            </template>
          </v-list-item>
        </v-list>
      </v-card>

      <v-card class="rounded-2xl p-6 border border-gray-100 dark:border-gray-700" elevation="0">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-lg font-black tracking-tight">{{ $t('pos_dashboard.top_selling_items') }}</h2>
        </div>
        <div class="space-y-5">
          <div v-if="!stats.topSellingItems?.length" class="text-sm text-gray-500 text-center py-4">No items yet</div>
          <div v-for="(item, i) in stats.topSellingItems" :key="item.name || i">
            <div class="flex justify-between mb-1">
              <span class="text-sm font-bold text-gray-700 dark:text-gray-300">{{ item.name }}</span>
              <span class="text-sm font-bold">{{ item.orders }} {{ $t('pos_dashboard.orders').toLowerCase() }}</span>
            </div>
            <v-progress-linear :model-value="Math.min(100, item.orders * 2)" color="primary" height="8" rounded></v-progress-linear>
          </div>
        </div>
      </v-card>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

useHead({ title: 'POS Dashboard' })

definePageMeta({ 
  layout: 'app-layout',
  middleware: ['auth', 'module-guard'],
  requiredModule: 'pos'
})

const { $api } = useNuxtApp()
const loading = ref(true)
const stats = ref({})

const fetchStats = async () => {
  try {
    loading.value = true
    const response = await $api('/pos/dashboard')
    stats.value = response
  } catch (error) {
    console.error('Failed to fetch POS dashboard stats:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchStats()
})
</script>
