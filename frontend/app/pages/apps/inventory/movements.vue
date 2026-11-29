<template>
  <div class="min-h-screen bg-gray-100 dark:bg-gray-700 p-4 sm:p-8">
    <div class="max-w-7xl mx-auto space-y-6">
      <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <h2 class="text-2xl font-black text-gray-900 dark:text-white tracking-tight truncate">{{ $t('stock_movements.title') }}</h2>
        <div class="flex flex-wrap gap-3 mt-4 sm:mt-0 flex-row-reverse">
          <v-btn @click="openAddStockModal" color="success" class="font-bold rounded-xl" prepend-icon="mdi-plus">
            {{ $t('stock_movements.restock_in') }}
          </v-btn>
          <v-btn @click="openRemoveStockModal" color="error" class="font-bold rounded-xl" prepend-icon="mdi-minus">
            {{ $t('stock_movements.adjust_out') }}
          </v-btn>
        </div>
      </div>

      <!-- Movements Log -->
      <v-card class="rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm" elevation="0">
        <v-card-title class="px-6 py-4 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 font-bold">
          {{ $t('stock_movements.historical_log') }}
        </v-card-title>
        
        <v-data-table
          :headers="[
            { title: $t('stock_movements.date'), key: 'date' },
            { title: $t('stock_movements.type'), key: 'type' },
            { title: $t('stock_movements.product'), key: 'product' },
            { title: $t('stock_movements.quantity'), key: 'quantity', align: 'end' },
            { title: $t('stock_movements.reason_reference'), key: 'reason' },
            { title: $t('stock_movements.performed_by'), key: 'performed_by' }
          ]"
          :items="movements"
          :loading="loading"
          class="bg-transparent"
        >
          <template v-slot:item.date="{ item }">
            <span class="font-medium">{{ new Date(item.date).toLocaleString() }}</span>
          </template>
          
          <template v-slot:item.type="{ item }">
            <v-chip v-if="item.type === 'in'" color="success" size="small" class="font-bold">
              {{ $t('stock_movements.in_restock') }}
            </v-chip>
            <v-chip v-else-if="item.type === 'out'" color="info" size="small" class="font-bold">
              {{ $t('stock_movements.out_sale') }}
            </v-chip>
            <v-chip v-else color="error" size="small" class="font-bold">
              {{ $t('stock_movements.adjust_loss') }}
            </v-chip>
          </template>

          <template v-slot:item.product="{ item }">
            {{ item.productId?.name || $t('stock_movements.unknown') }}
          </template>

          <template v-slot:item.quantity="{ item }">
            <span class="font-bold" :class="{'text-emerald-600': item.type === 'in', 'text-red-600': item.type !== 'in'}">
              {{ item.type === 'in' ? '+' : '-' }}{{ item.quantity }}
            </span>
          </template>

          <template v-slot:item.reason="{ item }">
            <p>{{ item.reason || $t('stock_movements.n_a') }}</p>
            <p v-if="item.supplierId" class="text-xs text-indigo-600 font-bold mt-1">{{ $t('stock_movements.supplier') }} {{ item.supplierId.name }}</p>
            <p v-if="item.referenceNumber" class="text-xs">{{ $t('stock_movements.ref') }} {{ item.referenceNumber }}</p>
          </template>

          <template v-slot:item.performed_by="{ item }">
            {{ item.performedBy?.name || $t('stock_movements.system') }}
          </template>

          <template v-slot:no-data>
            <div class="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
              {{ $t('stock_movements.no_movements') }}
            </div>
          </template>
        </v-data-table>
      </v-card>

      <!-- Add Stock Modal -->
      <v-dialog v-model="showAddModal" max-width="500px" persistent>
        <v-card class="rounded-2xl">
          <v-card-title class="flex justify-between items-center p-6 pb-2">
            <span class="text-lg font-bold">{{ $t('stock_movements.restock_product') }}</span>
            <v-btn icon="mdi-close" variant="text" @click="showAddModal = false"></v-btn>
          </v-card-title>
          
          <v-card-text class="p-6 pt-2">
            <v-form @submit.prevent="submitAddStock" id="addStockForm">
              <v-select
                v-model="addForm.productId"
                :items="products"
                item-title="name"
                item-value="_id"
                :label="$t('stock_movements.select_product')"
                required
                variant="outlined"
                density="comfortable"
                class="mb-4"
              >
                <template v-slot:item="{ props, item }">
                  <v-list-item v-bind="props" :title="item.raw.name + ' (' + $t('stock_movements.current') + ' ' + item.raw.stockQuantity + ')' "></v-list-item>
                </template>
                <template v-slot:selection="{ item }">
                  {{ item.raw.name }} ({{ $t('stock_movements.current') }} {{ item.raw.stockQuantity }})
                </template>
              </v-select>
              
              <div class="grid grid-cols-2 gap-4 mb-4">
                <v-text-field
                  v-model="addForm.quantity"
                  type="number"
                  min="1"
                  :label="$t('stock_movements.quantity_added')"
                  required
                  variant="outlined"
                  density="comfortable"
                ></v-text-field>
                <v-text-field
                  v-model="addForm.unitCost"
                  type="number"
                  step="0.01"
                  min="0"
                  :label="$t('stock_movements.unit_cost')"
                  required
                  variant="outlined"
                  density="comfortable"
                ></v-text-field>
              </div>

              <v-select
                v-model="addForm.supplierId"
                :items="[{ _id: null, name: $t('stock_movements.none_direct_add') }, ...suppliers]"
                item-title="name"
                item-value="_id"
                :label="$t('stock_movements.supplier_label')"
                variant="outlined"
                density="comfortable"
                class="mb-4"
              ></v-select>

              <div class="grid grid-cols-2 gap-4 mb-4">
                <v-text-field
                  v-model="addForm.referenceNumber"
                  :label="$t('stock_movements.reference_invoice')"
                  variant="outlined"
                  density="comfortable"
                ></v-text-field>
                <v-select
                  v-model="addForm.paymentMethod"
                  :items="[
                    { title: $t('stock_movements.cash_immediate'), value: 'Cash' },
                    { title: $t('stock_movements.credit_accounts_payable'), value: 'Credit', props: { disabled: !addForm.supplierId } }
                  ]"
                  :label="$t('stock_movements.payment_method')"
                  variant="outlined"
                  density="comfortable"
                ></v-select>
              </div>

              <div v-if="addForm.quantity && addForm.unitCost" class="p-3 bg-indigo-50 text-indigo-900 rounded-xl text-sm font-bold border border-indigo-100 flex justify-between">
                <span>{{ $t('stock_movements.total_purchase_cost') }}</span>
                <span>${{ (addForm.quantity * addForm.unitCost).toFixed(2) }}</span>
              </div>
            </v-form>
          </v-card-text>
          
          <v-card-actions class="p-6 pt-0">
            <v-btn color="success" variant="elevated" type="submit" form="addStockForm" class="w-full rounded-xl font-bold" height="48">
              {{ $t('stock_movements.confirm_restock') }}
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <!-- Remove Stock Modal -->
      <v-dialog v-model="showRemoveModal" max-width="500px" persistent>
        <v-card class="rounded-2xl">
          <v-card-title class="flex justify-between items-center p-6 pb-2">
            <span class="text-lg font-bold text-red-600">{{ $t('stock_movements.inventory_adjustment') }}</span>
            <v-btn icon="mdi-close" variant="text" @click="showRemoveModal = false"></v-btn>
          </v-card-title>
          
          <v-card-text class="p-6 pt-2">
            <div class="mb-4 text-xs font-medium text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 p-3 rounded-lg">
              {{ $t('stock_movements.write_off_notice') }}
            </div>
            <v-form @submit.prevent="submitRemoveStock" id="removeStockForm">
              <v-select
                v-model="removeForm.productId"
                :items="products"
                item-title="name"
                item-value="_id"
                :label="$t('stock_movements.select_product')"
                required
                variant="outlined"
                density="comfortable"
                class="mb-4"
              >
                <template v-slot:item="{ props, item }">
                  <v-list-item v-bind="props" :title="item.raw.name + ' (' + $t('stock_movements.available') + ' ' + item.raw.stockQuantity + ')' "></v-list-item>
                </template>
                <template v-slot:selection="{ item }">
                  {{ item.raw.name }} ({{ $t('stock_movements.available') }} {{ item.raw.stockQuantity }})
                </template>
              </v-select>
              
              <v-text-field
                v-model="removeForm.quantity"
                type="number"
                min="1"
                :label="$t('stock_movements.quantity_lost')"
                required
                variant="outlined"
                density="comfortable"
                class="mb-4"
              ></v-text-field>

              <v-select
                v-model="removeForm.reason"
                :items="[
                  { title: $t('stock_movements.damaged_goods'), value: 'Damaged Goods' },
                  { title: $t('stock_movements.expired_stock'), value: 'Expired Stock' },
                  { title: $t('stock_movements.inventory_audit_loss'), value: 'Inventory Audit Loss' },
                  { title: $t('stock_movements.theft'), value: 'Theft' },
                  { title: $t('stock_movements.other'), value: 'Other' }
                ]"
                :label="$t('stock_movements.reason_write_off')"
                required
                variant="outlined"
                density="comfortable"
              ></v-select>
            </v-form>
          </v-card-text>
          
          <v-card-actions class="p-6 pt-0">
            <v-btn color="error" variant="elevated" type="submit" form="removeStockForm" class="w-full rounded-xl font-bold" height="48">
              {{ $t('stock_movements.confirm_write_off') }}
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

    </div>
  </div>
</template>

<script setup>
useHead({ title: 'Stock Movements' })

import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'

definePageMeta({ 
  layout: 'app-layout',
  middleware: ['auth', 'module-guard'],
  requiredModule: 'inventory'
})

const route = useRoute()
const { $api } = useNuxtApp()
const movements = ref([])
const products = ref([])
const suppliers = ref([])
const loading = ref(true)

const showAddModal = ref(false)
const showRemoveModal = ref(false)

const addForm = ref({ productId: '', quantity: '', unitCost: '', supplierId: null, referenceNumber: '', paymentMethod: 'Cash' })
const removeForm = ref({ productId: '', quantity: '', reason: 'Damaged Goods' })

const fetchData = async () => {
  loading.value = true
  try {
    const [movData, prodData, supData] = await Promise.all([
      $api('/inventory/movements'),
      $api('/inventory/products'),
      $api('/suppliers')
    ])
    movements.value = movData
    products.value = prodData
    suppliers.value = supData
  } catch (error) {
    alert(useNuxtApp().$i18n.t('stock_movements.failed_load'))
  } finally {
    loading.value = false
  }
}

// Auto-fill unit cost when product is selected in Add Modal
watch(() => addForm.value.productId, (newId) => {
  if (newId) {
    const prod = products.value.find(p => p._id === newId)
    if (prod) {
      addForm.value.unitCost = prod.purchasePrice || 0
    }
  }
})

const openAddStockModal = () => {
  addForm.value = { productId: '', quantity: '', unitCost: '', supplierId: null, referenceNumber: '', paymentMethod: 'Cash' }
  
  // If we came from Inventory quick restock
  if (route.query.restockProductId) {
    addForm.value.productId = route.query.restockProductId
  }
  
  showAddModal.value = true
}

const openRemoveStockModal = () => {
  removeForm.value = { productId: '', quantity: '', reason: 'Damaged Goods' }
  showRemoveModal.value = true
}

const submitAddStock = async () => {
  try {
    await $api('/inventory/movements/add', {
      method: 'POST',
      body: addForm.value
    })
    showAddModal.value = false
    fetchData() // Refresh logs and stock
    alert(useNuxtApp().$i18n.t('stock_movements.restock_success'))
  } catch (error) {
    alert(useNuxtApp().$i18n.t('stock_movements.failed_add') + ' ' + (error.data?.message || 'Unknown error'))
  }
}

const submitRemoveStock = async () => {
  try {
    await $api('/inventory/movements/remove', {
      method: 'POST',
      body: removeForm.value
    })
    showRemoveModal.value = false
    fetchData()
    alert(useNuxtApp().$i18n.t('stock_movements.write_off_success'))
  } catch (error) {
    alert(useNuxtApp().$i18n.t('stock_movements.failed_remove') + ' ' + (error.data?.message || 'Unknown error'))
  }
}

onMounted(() => {
  fetchData().then(() => {
    // If navigated via Quick Restock, open modal automatically
    if (route.query.restockProductId) {
      openAddStockModal()
    }
  })
})
</script>
