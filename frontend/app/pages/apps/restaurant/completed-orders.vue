<template>
  <v-container fluid class="p-6 sm:p-8 space-y-8 min-h-screen bg-gray-50 dark:bg-gray-900/50">
    <v-card class="rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4" elevation="0">
      <div>
        <h2 class="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tight flex items-center gap-3">
          <v-avatar color="indigo-lighten-4" size="48">
            <v-icon color="indigo-darken-2" icon="mdi-check-circle-outline"></v-icon>
          </v-avatar>
          {{ $t('restaurant.completed_orders') }}
        </h2>
        <p class="text-gray-500 dark:text-gray-400 text-sm mt-2 font-medium">{{ $t('restaurant.completed_orders_desc') }}</p>
      </div>
      <div class="flex flex-col sm:flex-row gap-3">
        <v-text-field v-model="filterCustomer" @keyup.enter="fetchOrders" placeholder="بحث باسم الزبون..." prepend-inner-icon="mdi-magnify" variant="outlined" density="compact" hide-details class="w-full sm:w-48 font-bold text-sm bg-gray-50 dark:bg-gray-900 rounded-xl" rounded="lg"></v-text-field>
        <div class="flex items-center gap-2 w-full sm:w-auto">
          <v-text-field v-model="filterDate" @change="fetchOrders" type="date" prepend-inner-icon="mdi-calendar" variant="outlined" density="compact" hide-details class="font-bold text-sm bg-gray-50 dark:bg-gray-900 rounded-xl" rounded="lg">
            <template v-slot:append-inner v-if="filterDate">
              <v-icon color="error" @click="filterDate = ''; fetchOrders()" class="cursor-pointer">mdi-close</v-icon>
            </template>
          </v-text-field>
        </div>
      </div>
    </v-card>

    <v-row class="gap-6 mt-0">
      <v-col cols="12" sm="6" lg="3">
        <v-card class="rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 flex items-center justify-between" elevation="0">
          <div>
            <p class="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">إجمالي المبيعات (حسب الفلتر)</p>
            <p class="text-2xl font-black text-emerald-600">{{ totalFilteredAmount.toFixed(2) }} {{ useCookie('erp_currency').value || 'SAR' }}</p>
          </div>
          <v-avatar color="emerald-lighten-4" size="48" class="text-emerald-600">
            <v-icon icon="mdi-currency-usd"></v-icon>
          </v-avatar>
        </v-card>
      </v-col>
      <v-col cols="12" sm="6" lg="3">
        <v-card class="rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 flex items-center justify-between" elevation="0">
          <div>
            <p class="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">عدد الطلبات (حسب الفلتر)</p>
            <p class="text-2xl font-black text-indigo-600">{{ orders.length }}</p>
          </div>
          <v-avatar color="indigo-lighten-4" size="48" class="text-indigo-600">
            <v-icon icon="mdi-shopping-outline"></v-icon>
          </v-avatar>
        </v-card>
      </v-col>
    </v-row>

    <div v-if="loading" class="flex justify-center items-center py-12">
      <v-progress-circular indeterminate color="indigo" size="48"></v-progress-circular>
    </div>

    <v-card v-else class="rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden" elevation="0">
      <v-table hover>
        <thead class="bg-gray-50 dark:bg-gray-900">
          <tr>
            <th class="text-start font-black text-gray-500 uppercase">{{ $t('restaurant.order_number') }}</th>
            <th class="text-start font-black text-gray-500 uppercase">الزبون</th>
            <th class="text-start font-black text-gray-500 uppercase">{{ $t('restaurant.time') }}</th>
            <th class="text-start font-black text-gray-500 uppercase">{{ $t('restaurant.order_type') }}</th>
            <th class="text-start font-black text-gray-500 uppercase">{{ $t('restaurant.items') }}</th>
            <th class="text-start font-black text-gray-500 uppercase">{{ $t('restaurant.total_amount') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="order in paginatedOrders" :key="order._id" class="transition-colors">
            <td class="font-bold text-indigo-600">{{ order.orderNumber }}</td>
            <td class="font-bold text-gray-900 dark:text-white">{{ order.customerName || order.deliveryDetails?.customerName || '-' }}</td>
            <td class="font-medium text-gray-700 dark:text-gray-300">{{ formatTime(order.createdAt) }}</td>
            <td>
              <v-chip :color="order.orderType === 'Dine-In' ? 'blue' : order.orderType === 'Takeaway' ? 'green' : 'orange'" size="small" class="font-bold">
                {{ order.orderType }}
              </v-chip>
            </td>
            <td class="text-sm text-gray-600 dark:text-gray-400 max-w-xs truncate">{{ order.items.map(i => i.nameAr || i.nameEn).join(', ') }}</td>
            <td class="font-black text-gray-900 dark:text-white">{{ order.financials?.grandTotal?.toFixed(2) }} {{ useCookie('erp_currency').value || 'SAR' }}</td>
          </tr>
          <tr v-if="paginatedOrders.length === 0">
            <td colspan="6" class="px-6 py-12 text-center text-gray-500 dark:text-gray-400 text-sm font-medium">{{ $t('common.no_data') }}</td>
          </tr>
        </tbody>
      </v-table>
      <div class="d-flex justify-center pa-4" v-if="orders.length > 0">
        <v-pagination v-model="currentPage" :length="Math.ceil(orders.length / itemsPerPage)" rounded="circle"></v-pagination>
      </div>
    </v-card>
  </v-container>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useNuxtApp } from '#app'
import Pagination from '~/components/Pagination.vue'

definePageMeta({
  layout: 'app-layout'
})

const { $api } = useNuxtApp()

const filterDate = ref(new Date().toISOString().split('T')[0])
const filterCustomer = ref('')
const orders = ref([])
const loading = ref(true)

const currentPage = ref(1)
const itemsPerPage = 15

const paginatedOrders = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  return orders.value.slice(start, start + itemsPerPage)
})

const totalFilteredAmount = computed(() => {
  return orders.value.reduce((sum, order) => sum + (order.financials?.grandTotal || 0), 0)
})

const formatTime = (isoString) => {
  if (!isoString) return ''
  return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

const fetchOrders = async () => {
  loading.value = true
  try {
    const dateParam = filterDate.value ? `&date=${filterDate.value}` : ''
    const customerParam = filterCustomer.value ? `&customer=${encodeURIComponent(filterCustomer.value)}` : ''
    orders.value = await $api(`/restaurant/orders/completed?${dateParam}${customerParam}`)
    currentPage.value = 1
  } catch (err) {
    console.error('Error fetching completed orders:', err)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchOrders()
})
</script>
