<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
    <div class="max-w-7xl mx-auto">
      <div class="flex justify-between items-center mb-8">
        <div>
          <h1 class="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">{{ $t('sales_history.title') }}</h1>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ $t('sales_history.subtitle') }}</p>
        </div>
        <div class="flex gap-3">
        </div>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <v-card class="rounded-xl border border-gray-100 dark:border-gray-700 p-6 shadow-sm" elevation="0">
           <div class="flex items-center justify-between">
              <div>
                 <p class="text-sm font-medium text-gray-500 dark:text-gray-400">{{ $t('sales_history.total_cash') }}</p>
                 <p class="text-2xl font-bold text-emerald-600">${{ totalCash.toFixed(2) }}</p>
              </div>
              <div class="p-3 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-lg">
                 <v-icon size="large">mdi-cash-multiple</v-icon>
              </div>
           </div>
        </v-card>
        <v-card class="rounded-xl border border-gray-100 dark:border-gray-700 p-6 shadow-sm" elevation="0">
           <div class="flex items-center justify-between">
              <div>
                 <p class="text-sm font-medium text-gray-500 dark:text-gray-400">{{ $t('sales_history.total_card') }}</p>
                 <p class="text-2xl font-bold text-blue-600">${{ totalCard.toFixed(2) }}</p>
              </div>
              <div class="p-3 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg">
                 <v-icon size="large">mdi-credit-card-outline</v-icon>
              </div>
           </div>
        </v-card>
        <v-card class="rounded-xl border border-gray-100 dark:border-gray-700 p-6 shadow-sm" elevation="0">
           <div class="flex items-center justify-between">
              <div>
                 <p class="text-sm font-medium text-gray-500 dark:text-gray-400">{{ $t('sales_history.total_orders') }}</p>
                 <p class="text-2xl font-bold text-gray-900 dark:text-white">{{ orders.length }}</p>
              </div>
              <div class="p-3 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg">
                 <v-icon size="large">mdi-shopping-outline</v-icon>
              </div>
           </div>
        </v-card>
      </div>

      <!-- Orders Table -->
      <v-card class="rounded-xl border border-gray-100 dark:border-gray-700 overflow-hidden shadow-sm" elevation="0">
        <v-table hover>
          <thead class="bg-gray-50 dark:bg-gray-900">
            <tr>
              <th class="text-start text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('sales_history.date') }}</th>
              <th class="text-start text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('sales_history.order_no') }}</th>
              <th class="text-start text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('sales_history.items_count') }}</th>
              <th class="text-start text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('sales_history.payment_method') }}</th>
              <th class="text-end text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('sales_history.total') }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
            <tr v-for="order in orders" :key="order._id">
              <td class="text-sm text-gray-500 dark:text-gray-400">
                {{ new Date(order.createdAt).toLocaleString() }}
              </td>
              <td class="text-sm font-bold text-indigo-600">
                {{ order.orderNumber }}
              </td>
              <td class="text-sm text-gray-500 dark:text-gray-400">
                {{ order.items.length }} {{ $t('sales_history.items') }}
              </td>
              <td>
                <v-chip
                  :color="order.paymentMethod === 'Cash' ? 'emerald' : 'blue'"
                  size="small"
                  variant="tonal"
                  class="font-bold"
                >
                  {{ order.paymentMethod }}
                </v-chip>
              </td>
              <td class="text-sm font-black text-end text-gray-900 dark:text-white">
                ${{ (order.grandTotal || 0).toFixed(2) }}
              </td>
            </tr>
            <tr v-if="orders.length === 0">
              <td colspan="5" class="py-12 text-center text-sm text-gray-500 dark:text-gray-400 font-bold">{{ $t('sales_history.no_history') }}</td>
            </tr>
          </tbody>
        </v-table>
      </v-card>

    </div>
  </div>
</template>

<script setup>
useHead({ title: 'Sales History' })

import { ref, computed, onMounted } from 'vue'

definePageMeta({ layout: 'app-layout', middleware: ['auth'] })

const { $api } = useNuxtApp()
const orders = ref([])

const fetchOrders = async () => {
  try {
    orders.value = await $api('/pos/orders')
  } catch (error) {
    console.error('Failed to fetch orders', error)
  }
}

const totalCash = computed(() => {
  return orders.value.filter(o => o.paymentMethod === 'Cash').reduce((sum, o) => sum + o.grandTotal, 0)
})

const totalCard = computed(() => {
  return orders.value.filter(o => o.paymentMethod === 'Card').reduce((sum, o) => sum + o.grandTotal, 0)
})

onMounted(() => {
  fetchOrders()
})
</script>
