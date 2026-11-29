<template>
  <div class="p-6 sm:p-8 space-y-8 bg-gray-50 dark:bg-gray-900/50 min-h-screen">
    <v-card class="rounded-2xl p-6 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 border border-gray-100 dark:border-gray-700" elevation="0">
      <div>
        <h2 class="text-2xl sm:text-3xl font-black tracking-tight flex items-center gap-3">
          <v-icon color="primary" class="bg-indigo-50 p-2 rounded-xl" size="large">mdi-check-circle-outline</v-icon>
          {{ $t('restaurant.completed_orders') }}
        </h2>
        <p class="text-gray-500 text-sm mt-2 font-medium">{{ $t('restaurant.completed_orders_desc') }}</p>
      </div>
      <div class="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
        <v-text-field v-model="filterCustomer" @keyup.enter="fetchOrders" placeholder="بحث باسم الزبون..." prepend-inner-icon="mdi-magnify" density="compact" variant="outlined" hide-details class="w-full sm:w-48" bg-color="transparent"></v-text-field>
        <v-text-field type="date" v-model="filterDate" @change="fetchOrders" :label="$t('attendance_monitor.date')" density="compact" variant="outlined" hide-details class="w-full sm:w-48" bg-color="transparent" clearable @click:clear="filterDate = ''; fetchOrders()"></v-text-field>
      </div>
    </v-card>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      <v-card class="rounded-xl p-6 flex items-center justify-between border border-gray-100 dark:border-gray-700" elevation="0">
        <div>
          <p class="text-sm font-medium text-gray-500 mb-1">إجمالي المبيعات (حسب الفلتر)</p>
          <p class="text-2xl font-black text-emerald-600">{{ totalFilteredAmount.toFixed(2) }} {{ useCookie('erp_currency').value || 'SAR' }}</p>
        </div>
        <v-icon color="success" size="x-large" class="bg-emerald-50 p-3 rounded-lg">mdi-currency-usd</v-icon>
      </v-card>
      <v-card class="rounded-xl p-6 flex items-center justify-between border border-gray-100 dark:border-gray-700" elevation="0">
        <div>
          <p class="text-sm font-medium text-gray-500 mb-1">عدد الطلبات (حسب الفلتر)</p>
          <p class="text-2xl font-black text-indigo-600">{{ orders.length }}</p>
        </div>
        <v-icon color="primary" size="x-large" class="bg-indigo-50 p-3 rounded-lg">mdi-receipt-text</v-icon>
      </v-card>
    </div>

    <div v-if="loading" class="flex justify-center items-center py-12">
      <v-progress-circular indeterminate color="primary" size="64"></v-progress-circular>
    </div>

    <v-card v-else class="rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-700" elevation="0">
      <v-table hover>
        <thead class="bg-gray-50 dark:bg-gray-900">
          <tr>
            <th class="text-start font-black text-xs uppercase text-gray-500">{{ $t('restaurant.order_number') }}</th>
            <th class="text-start font-black text-xs uppercase text-gray-500">الزبون</th>
            <th class="text-start font-black text-xs uppercase text-gray-500">{{ $t('restaurant.time') }}</th>
            <th class="text-start font-black text-xs uppercase text-gray-500">{{ $t('restaurant.order_type') }}</th>
            <th class="text-start font-black text-xs uppercase text-gray-500">{{ $t('restaurant.items') }}</th>
            <th class="text-start font-black text-xs uppercase text-gray-500">{{ $t('restaurant.total_amount') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="order in paginatedOrders" :key="order._id" class="transition-colors">
            <td class="font-bold text-primary text-sm">{{ order.orderNumber }}</td>
            <td class="font-bold text-sm">{{ order.customerName || order.deliveryDetails?.customerName || '-' }}</td>
            <td class="font-medium text-gray-600 dark:text-gray-300 text-sm">{{ formatTime(order.createdAt) }}</td>
            <td>
              <v-chip :color="order.orderType === 'Dine-In' ? 'info' : order.orderType === 'Takeaway' ? 'success' : 'warning'" size="small" class="font-bold" variant="tonal">
                {{ order.orderType }}
              </v-chip>
            </td>
            <td class="text-sm text-gray-500 max-w-xs truncate">{{ order.items.map(i => i.nameAr || i.nameEn).join(', ') }}</td>
            <td class="font-black text-sm">{{ order.financials?.grandTotal?.toFixed(2) }} {{ useCookie('erp_currency').value || 'SAR' }}</td>
          </tr>
          <tr v-if="paginatedOrders.length === 0">
            <td colspan="6" class="text-center py-12 text-gray-500 font-medium text-sm">
              {{ $t('common.no_data') }}
            </td>
          </tr>
        </tbody>
      </v-table>
      <div class="p-4 flex justify-center">
        <Pagination v-if="orders.length > 0" :totalItems="orders.length" :itemsPerPage="itemsPerPage" v-model:currentPage="currentPage" />
      </div>
    </v-card>
  </div>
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
