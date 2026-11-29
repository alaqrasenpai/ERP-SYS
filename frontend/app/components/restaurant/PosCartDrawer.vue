<template>
  <div class="w-[420px] bg-white dark:bg-gray-800 border-s border-gray-100 dark:border-gray-700 shadow-[-4px_0_24px_rgba(0,0,0,0.02)] flex flex-col z-10 shrink-0">
    
    <!-- Cart Header -->
    <div class="p-5 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900/50">
      <h2 class="font-black text-gray-900 dark:text-white flex items-center text-lg m-0">
        <v-icon icon="mdi-cart" color="emerald-600" class="me-2"></v-icon>
        {{ t('pos.cart') }}
      </h2>
      <v-btn
        color="emerald-500"
        class="text-white font-bold rounded-lg shadow-sm"
        size="small"
        elevation="0"
      >
        {{ t('pos.add_customer') }}
      </v-btn>
    </div>

    <!-- Order Details Setup -->
    <div class="p-4 border-b border-gray-100 dark:border-gray-700 space-y-4">
      <div v-if="orderType === 'Delivery'" class="space-y-3">
        <v-select
          :model-value="deliveryDetails.providerId"
          :items="providers"
          item-value="_id"
          :label="t('restaurant.delivery_provider')"
          variant="outlined"
          density="compact"
          hide-details
          class="text-sm font-bold"
          @update:model-value="$emit('update:provider', $event)"
        >
          <template v-slot:item="{ props, item }">
            <v-list-item v-bind="props" :title="`${locale === 'ar' ? item.raw.nameAr : item.raw.nameEn} (${item.raw.commissionRate}%)`"></v-list-item>
          </template>
          <template v-slot:selection="{ item }">
            {{ locale === 'ar' ? item.raw.nameAr : item.raw.nameEn }} ({{ item.raw.commissionRate }}%)
          </template>
        </v-select>
        
        <v-text-field
          :model-value="deliveryDetails.externalOrderId"
          :label="t('restaurant.external_order_id')"
          :placeholder="t('restaurant.external_id_placeholder')"
          variant="outlined"
          density="compact"
          hide-details
          class="text-sm font-bold"
          @update:model-value="$emit('update:externalId', $event)"
        ></v-text-field>
      </div>

      <div v-if="orderType === 'Dine-In'" class="space-y-3">
        <v-select
          :model-value="tableId"
          :items="tables"
          item-value="_id"
          :label="t('restaurant.table_number')"
          variant="outlined"
          density="compact"
          hide-details
          class="text-sm font-bold"
          @update:model-value="$emit('update:table', $event)"
        >
          <template v-slot:item="{ props, item }">
            <v-list-item v-bind="props" :title="`${t('restaurant.table')} ${item.raw.tableNumber} (${item.raw.section})`"></v-list-item>
          </template>
          <template v-slot:selection="{ item }">
            {{ t('restaurant.table') }} {{ item.raw.tableNumber }} ({{ item.raw.section }})
          </template>
        </v-select>
      </div>
      <div v-if="orderType !== 'Delivery'" class="space-y-3">
        <v-text-field
          :model-value="customerName"
          :label="t('restaurant.customer_name_optional')"
          :placeholder="t('restaurant.customer_name_placeholder')"
          variant="outlined"
          density="compact"
          hide-details
          class="text-sm font-bold"
          @update:model-value="$emit('update:customerName', $event)"
        ></v-text-field>
      </div>
      <div v-if="orderType === 'Takeaway'" class="text-xs text-center text-gray-500 dark:text-gray-400 font-bold py-2 bg-gray-50 dark:bg-gray-900 rounded-lg">
        {{ t('restaurant.takeaway_order') }}
      </div>
    </div>

    <div class="px-4 py-2 bg-gray-50 dark:bg-gray-900/50 border-b border-gray-100 dark:border-gray-700 text-[10px] font-bold text-gray-400 text-center">
      {{ t('restaurant.items_list') }} ({{ cart.length }})
    </div>

    <!-- Cart Items list -->
    <div class="flex-1 overflow-y-auto p-4 bg-gray-50 dark:bg-gray-900/30">
      <div v-if="cart.length === 0" class="h-full flex flex-col items-center justify-center text-gray-300">
        <div class="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4 border border-gray-200 dark:border-gray-700 border-dashed">
          <v-icon icon="mdi-cart-off" size="x-large" color="grey-lighten-2"></v-icon>
        </div>
        <p class="font-bold text-sm">{{ t('pos.cart_empty') }}</p>
      </div>
      
      <ul v-else class="space-y-3">
        <li v-for="(item, index) in cart" :key="index" class="bg-white dark:bg-gray-800 p-3 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col">
          <div class="flex justify-between items-start mb-2">
            <div>
              <h4 class="text-sm font-bold text-gray-900 dark:text-white leading-tight">{{ locale === 'ar' ? item.nameAr : item.nameEn }}</h4>
              <div class="text-xs text-gray-400 mt-0.5">{{ item.price.toFixed(2) }} {{ useCookie('erp_currency').value || 'SAR' }}</div>
            </div>
            <v-btn icon="mdi-close" variant="text" size="x-small" color="grey-lighten-1" class="hover:text-rose-500" @click="$emit('update:qty', index, -1000)"></v-btn>
          </div>
          
          <v-text-field
            v-model="item.notes"
            :placeholder="t('restaurant.add_notes')"
            variant="outlined"
            density="compact"
            hide-details
            class="mb-2 text-xs"
          ></v-text-field>

          <div class="flex justify-between items-center mt-auto pt-2 border-t border-gray-50">
            <div class="flex items-center bg-gray-50 dark:bg-gray-900 rounded-lg p-0.5 border border-gray-100 dark:border-gray-700">
              <v-btn variant="text" size="x-small" min-width="28" height="28" class="bg-white dark:bg-gray-800 rounded-md font-bold shadow-sm" @click="$emit('update:qty', index, -1)">-</v-btn>
              <span class="w-10 text-center text-xs font-black">{{ item.quantity }}</span>
              <v-btn variant="text" size="x-small" min-width="28" height="28" class="bg-white dark:bg-gray-800 rounded-md font-bold shadow-sm" @click="$emit('update:qty', index, 1)">+</v-btn>
            </div>
            <div class="font-black text-emerald-600 text-sm">
              {{ (item.price * item.quantity).toFixed(2) }} {{ useCookie('erp_currency').value || 'SAR' }}
            </div>
          </div>
        </li>
      </ul>
    </div>

    <!-- Totals & Checkout -->
    <div class="bg-white dark:bg-gray-800 p-5 border-t border-gray-100 dark:border-gray-700 shadow-[0_-10px_30px_rgba(0,0,0,0.02)] shrink-0">
      <div class="space-y-3 mb-6">
        <div class="flex justify-between items-center text-sm">
          <span class="text-gray-500 dark:text-gray-400 font-bold">{{ t('pos.subtotal') }}:</span>
          <span class="font-bold text-gray-900 dark:text-white">{{ subTotal.toFixed(2) }} {{ useCookie('erp_currency').value || 'SAR' }}</span>
        </div>
        
        <div class="flex justify-between items-center text-sm">
          <span class="text-gray-500 dark:text-gray-400 font-bold flex items-center">
            {{ t('pos.discount') }}:
          </span>
          <div class="w-24">
            <v-text-field
              :model-value="discount"
              type="number"
              min="0"
              variant="outlined"
              density="compact"
              hide-details
              class="text-sm font-bold text-end"
              :prefix="useCookie('erp_currency').value || 'SAR'"
              @update:model-value="$emit('update:discount', Number($event))"
            ></v-text-field>
          </div>
        </div>

        <div class="flex justify-between items-center text-sm">
          <span class="text-gray-500 dark:text-gray-400 font-bold text-xs">{{ t('pos.tax') }} ({{ taxRate }}%):</span>
          <span class="font-bold text-gray-500 dark:text-gray-400 text-xs">{{ tax.toFixed(2) }} {{ useCookie('erp_currency').value || 'SAR' }}</span>
        </div>
        
        <div class="pt-4 border-t border-gray-100 dark:border-gray-700 flex justify-between items-end">
          <span class="text-base font-black text-gray-900 dark:text-white">{{ t('pos.total') }}</span>
          <span class="text-2xl font-black text-emerald-500">{{ grandTotal.toFixed(2) }} <span class="text-sm text-emerald-600/60">{{ useCookie('erp_currency').value || 'SAR' }}</span></span>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-3 mb-3" v-if="orderType !== 'Delivery'">
        <v-btn
          color="emerald-500"
          :disabled="cart.length === 0"
          class="rounded-xl font-black text-white shadow-sm h-[52px]"
          elevation="0"
          @click="$emit('checkout', 'Cash')"
        >
          {{ t('pos.cash') }}
        </v-btn>
        <v-btn
          color="indigo-500"
          :disabled="cart.length === 0"
          class="rounded-xl font-black text-white shadow-sm h-[52px]"
          elevation="0"
          @click="$emit('checkout', 'Card')"
        >
          {{ t('pos.card') }}
        </v-btn>
      </div>
      <v-btn
        v-if="orderType === 'Delivery'"
        color="#81C7A1"
        :disabled="cart.length === 0"
        class="w-full rounded-xl font-black text-white shadow-lg h-[52px]"
        elevation="0"
        @click="$emit('checkout', 'Aggregator Credit')"
      >
        {{ t('restaurant.confirm_delivery') }}
      </v-btn>
    </div>
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
const { t, locale } = useI18n()

defineProps({
  cart: Array,
  orderType: String,
  tableId: String,
  customerName: String,
  deliveryDetails: Object,
  tables: Array,
  providers: Array,
  subTotal: Number,
  discount: Number,
  tax: Number,
  taxRate: Number,
  grandTotal: Number
})

defineEmits(['checkout', 'update:qty', 'update:table', 'update:customerName', 'update:provider', 'update:externalId', 'update:discount'])
</script>
