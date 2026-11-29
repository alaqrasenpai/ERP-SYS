<template>
  <v-container fluid class="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
    <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
      <div>
        <h1 class="text-2xl font-black text-gray-900 dark:text-white tracking-tight">{{ $t('sidebar.dashboard') }} - POS & Restaurant</h1>
        <p class="text-sm text-gray-500 dark:text-gray-400 font-medium mt-1">{{ $t('pos_dashboard.overview') }}</p>
      </div>
      <v-chip color="indigo-darken-1" variant="tonal" class="font-bold">
        {{ $t('pos_dashboard.today') }} {{ new Date().toLocaleDateString() }}
      </v-chip>
    </div>

    <div v-if="loading" class="flex justify-center p-8">
      <v-progress-circular indeterminate color="indigo" size="48"></v-progress-circular>
    </div>

    <v-row v-else class="gap-y-6">
      <v-col cols="12" md="6" lg="3">
        <v-card class="p-6 rounded-2xl border border-gray-100 dark:border-gray-700 relative overflow-hidden group h-full" elevation="0">
          <div class="absolute -right-4 -top-4 w-24 h-24 bg-blue-50 dark:bg-blue-900/20 rounded-full blur-2xl group-hover:bg-blue-100 dark:group-hover:bg-blue-900/30 transition-all"></div>
          <div class="flex justify-between items-start relative z-10">
            <div>
              <p class="text-sm font-bold text-gray-500 dark:text-gray-400 mb-1">{{ $t('pos_dashboard.todays_sales') }}</p>
              <h3 class="text-2xl font-black text-gray-900 dark:text-white whitespace-nowrap">{{ stats.metrics?.todaysSales || 0 }} <span class="text-sm text-gray-400">{{ $t('pos_dashboard.sar') }}</span></h3>
            </div>
            <v-avatar color="blue-lighten-4" size="48" class="text-blue-600 rounded-xl">
              <v-icon icon="mdi-currency-usd"></v-icon>
            </v-avatar>
          </div>
          <div class="mt-4 flex items-center text-sm font-bold text-emerald-600 relative z-10">
            <v-icon start size="16" icon="mdi-arrow-up-right"></v-icon>
            {{ $t('pos_dashboard.vs_yesterday') }}
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" md="6" lg="3">
        <v-card class="p-6 rounded-2xl border border-gray-100 dark:border-gray-700 relative overflow-hidden group h-full" elevation="0">
          <div class="absolute -right-4 -top-4 w-24 h-24 bg-emerald-50 dark:bg-emerald-900/20 rounded-full blur-2xl group-hover:bg-emerald-100 dark:group-hover:bg-emerald-900/30 transition-all"></div>
          <div class="flex justify-between items-start relative z-10">
            <div>
              <p class="text-sm font-bold text-gray-500 dark:text-gray-400 mb-1">{{ $t('pos_dashboard.orders') }}</p>
              <h3 class="text-3xl font-black text-gray-900 dark:text-white">{{ stats.metrics?.totalOrders || 0 }}</h3>
            </div>
            <v-avatar color="emerald-lighten-4" size="48" class="text-emerald-600 rounded-xl">
              <v-icon icon="mdi-shopping-outline"></v-icon>
            </v-avatar>
          </div>
          <div class="mt-4 flex items-center text-sm font-bold text-emerald-600 relative z-10">
            <v-icon start size="16" icon="mdi-arrow-up-right"></v-icon>
            {{ $t('pos_dashboard.vs_yesterday') }}
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" md="6" lg="3">
        <v-card class="p-6 rounded-2xl border border-gray-100 dark:border-gray-700 relative overflow-hidden group h-full" elevation="0">
          <div class="absolute -right-4 -top-4 w-24 h-24 bg-purple-50 dark:bg-purple-900/20 rounded-full blur-2xl group-hover:bg-purple-100 dark:group-hover:bg-purple-900/30 transition-all"></div>
          <div class="flex justify-between items-start relative z-10">
            <div>
              <p class="text-sm font-bold text-gray-500 dark:text-gray-400 mb-1">{{ $t('pos_dashboard.active_tables') }}</p>
              <h3 class="text-3xl font-black text-gray-900 dark:text-white">{{ stats.metrics?.activeTables || 0 }}<span class="text-sm text-gray-400">/{{ Math.max(stats.metrics?.totalTables || 24, 24) }}</span></h3>
            </div>
            <v-avatar color="purple-lighten-4" size="48" class="text-purple-600 rounded-xl">
              <v-icon icon="mdi-table-furniture"></v-icon>
            </v-avatar>
          </div>
          <div class="mt-4 flex items-center text-sm font-bold text-purple-600 relative z-10">
            {{ Math.round((stats.metrics?.activeTables || 0) / Math.max(stats.metrics?.totalTables || 24, 1) * 100) }}% {{ $t('pos_dashboard.occupancy') }}
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" md="6" lg="3">
        <v-card class="p-6 rounded-2xl border border-gray-100 dark:border-gray-700 relative overflow-hidden group h-full" elevation="0">
          <div class="absolute -right-4 -top-4 w-24 h-24 bg-amber-50 dark:bg-amber-900/20 rounded-full blur-2xl group-hover:bg-amber-100 dark:group-hover:bg-amber-900/30 transition-all"></div>
          <div class="flex justify-between items-start relative z-10">
            <div>
              <p class="text-sm font-bold text-gray-500 dark:text-gray-400 mb-1">{{ $t('pos_dashboard.pending_kitchen') }}</p>
              <h3 class="text-3xl font-black text-gray-900 dark:text-white">{{ stats.metrics?.pendingKitchen || 0 }}</h3>
            </div>
            <v-avatar color="amber-lighten-4" size="48" class="text-amber-600 rounded-xl">
              <v-icon icon="mdi-silverware-fork-knife"></v-icon>
            </v-avatar>
          </div>
          <div class="mt-4 flex items-center text-sm font-bold text-amber-600 relative z-10">
            {{ $t('pos_dashboard.average_prep') }} {{ stats.metrics?.avgPrepMins || 0 }} {{ $t('pos_dashboard.mins') }}
          </div>
        </v-card>
      </v-col>
    </v-row>

    <v-row v-if="!loading" class="gap-y-6">
      <v-col cols="12" lg="6">
        <v-card class="rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 h-full" elevation="0">
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-lg font-black text-gray-900 dark:text-white tracking-tight">{{ $t('pos_dashboard.recent_orders') }}</h2>
            <NuxtLink to="/apps/restaurant/completed-orders" class="text-sm font-bold text-indigo-600 hover:text-indigo-700">{{ $t('pos_dashboard.view_all') }}</NuxtLink>
          </div>
          <v-list v-if="stats.recentOrders?.length" lines="two" bg-color="transparent" class="space-y-4">
            <v-list-item v-for="o in stats.recentOrders" :key="o.id" class="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-gray-100 dark:border-gray-700">
              <template v-slot:prepend>
                <v-avatar color="emerald-lighten-4" class="text-emerald-600 font-bold">#{{ o.orderNumber }}</v-avatar>
              </template>
              <v-list-item-title class="font-bold text-gray-900 dark:text-white text-sm">{{ o.type }}</v-list-item-title>
              <v-list-item-subtitle class="text-xs text-gray-500 font-medium">{{ o.itemsCount }} items • {{ new Date().toLocaleTimeString() }}</v-list-item-subtitle>
              <template v-slot:append>
                <span class="font-bold text-sm text-gray-900 dark:text-white">{{ o.total }} {{ $t('pos_dashboard.sar') }}</span>
              </template>
            </v-list-item>
          </v-list>
          <div v-else class="text-sm text-gray-500 text-center py-4">No recent orders</div>
        </v-card>
      </v-col>

      <v-col cols="12" lg="6">
        <v-card class="rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 h-full" elevation="0">
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-lg font-black text-gray-900 dark:text-white tracking-tight">{{ $t('pos_dashboard.top_selling_items') }}</h2>
          </div>
          <div class="space-y-5">
            <div v-if="!stats.topSellingItems?.length" class="text-sm text-gray-500 text-center py-4">
              No items yet
            </div>
            <div v-for="(item, i) in stats.topSellingItems" :key="item.name || i">
              <div class="flex justify-between mb-1">
                <span class="text-sm font-bold text-gray-700 dark:text-gray-300">{{ item.name }}</span>
                <span class="text-sm font-bold text-gray-900 dark:text-white">{{ item.orders }} {{ $t('pos_dashboard.orders').toLowerCase() }}</span>
              </div>
              <v-progress-linear :model-value="Math.min(100, item.orders * 2)" color="indigo-lighten-1" height="8" rounded></v-progress-linear>
            </div>
          </div>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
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
