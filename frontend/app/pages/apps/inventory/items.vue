<template>
  <div class="min-h-screen bg-gray-100 dark:bg-gray-700 p-4 sm:p-6 lg:p-8">
    <div class="max-w-7xl mx-auto">
      <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
        <div>
          <h1 class="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">{{ $t('inventory.title') }}</h1>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ $t('inventory.description') }}</p>
        </div>
        <div class="flex flex-row flex-nowrap gap-2 w-full lg:w-auto overflow-x-auto pb-2 lg:pb-0 shrink-0">
          <div class="flex items-center gap-3" v-if="hasPermission('inventory:write')">
            <v-btn @click="showCategoryModal = true" variant="outlined" color="primary" class="font-bold rounded-xl" prepend-icon="mdi-format-list-bulleted">
              {{ $t('inventory.categories') }}
            </v-btn>
            <v-btn @click="openAddModal" color="primary" class="font-bold rounded-xl" prepend-icon="mdi-plus">
              {{ $t('inventory.add_product') }}
            </v-btn>
          </div>
        </div>
      </div>

      <!-- WMS Summary Widget -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <v-card class="rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm" elevation="0">
          <v-card-text class="flex items-center justify-between p-6">
            <div>
              <p class="text-sm font-medium text-gray-500 dark:text-gray-400">{{ $t('inventory.total_products') }}</p>
              <p class="text-2xl font-bold text-gray-900 dark:text-white">{{ products.length }}</p>
            </div>
            <v-avatar color="indigo-lighten-5" class="text-indigo">
              <v-icon>mdi-package-variant</v-icon>
            </v-avatar>
          </v-card-text>
        </v-card>

        <v-card class="rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm" elevation="0">
          <v-card-text class="flex items-center justify-between p-6">
            <div>
              <p class="text-sm font-medium text-gray-500 dark:text-gray-400">{{ $t('inventory.low_stock_items') }}</p>
              <p class="text-2xl font-bold" :class="lowStockCount > 0 ? 'text-red-600' : 'text-green-600'">{{ lowStockCount }}</p>
            </div>
            <v-avatar :color="lowStockCount > 0 ? 'red-lighten-5' : 'green-lighten-5'" :class="lowStockCount > 0 ? 'text-red' : 'text-green'">
              <v-icon>mdi-alert-circle-outline</v-icon>
            </v-avatar>
          </v-card-text>
        </v-card>

        <v-card class="rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm" elevation="0">
          <v-card-text class="flex items-center justify-between p-6">
            <div>
              <p class="text-sm font-medium text-gray-500 dark:text-gray-400">{{ $t('inventory.total_inventory_value') }}</p>
              <p class="text-2xl font-bold text-gray-900 dark:text-white">${{ totalInventoryValue.toFixed(2) }}</p>
            </div>
            <v-avatar color="green-lighten-5" class="text-green">
              <v-icon>mdi-cash-multiple</v-icon>
            </v-avatar>
          </v-card-text>
        </v-card>
      </div>

      <!-- Products Table -->
      <v-card class="rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm" elevation="0">
        <v-card-title class="flex justify-between items-center p-4">
          <v-text-field
            v-model="searchQuery"
            :placeholder="$t('inventory.search_placeholder')"
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            density="compact"
            hide-details
            class="max-w-md"
            rounded="lg"
          ></v-text-field>
          <div class="text-sm text-gray-500 dark:text-gray-400 font-medium ms-4">
            {{ $t('inventory.showing_products', { count: filteredProducts.length }) }}
          </div>
        </v-card-title>

        <v-data-table
          :headers="[ { title: $t('inventory.product_info'), key: 'product_info' }, { title: $t('inventory.sku_barcode'), key: 'sku_barcode' }, { title: $t('inventory.price_buy_sell'), key: 'price' }, { title: $t('inventory.stock_uom'), key: 'stock' }, { title: $t('inventory.actions'), key: 'actions', align: 'end' } ]"
          :items="filteredProducts"
          :loading="loading"
          class="bg-transparent"
        >
          <template v-slot:item.product_info="{ item }">
            <div class="text-sm font-semibold text-gray-900 dark:text-white">{{ item.name }}</div>
            <div class="text-xs text-indigo-600 font-medium">{{ item.category || $t('inventory.uncategorized') }}</div>
          </template>
          
          <template v-slot:item.sku_barcode="{ item }">
            <div class="font-mono text-sm">SKU: {{ item.sku }}</div>
            <div v-if="item.barcode" class="text-xs text-gray-400 font-mono">BC: {{ item.barcode }}</div>
          </template>

          <template v-slot:item.price="{ item }">
            <div class="text-sm font-bold text-gray-900 dark:text-white">${{ item.unitPrice.toFixed(2) }}</div>
            <div class="text-xs text-gray-500 dark:text-gray-400">{{ $t('inventory.buy') }} ${{ (item.purchasePrice || 0).toFixed(2) }}</div>
          </template>

          <template v-slot:item.stock="{ item }">
            <v-chip
              v-if="item.stockQuantity === 0"
              color="error"
              size="small"
              class="font-weight-bold"
            >
              {{ $t('inventory.out_of_stock') }}
            </v-chip>
            <v-chip
              v-else
              :color="item.stockQuantity > (item.alertQuantity || 10) ? 'success' : 'error'"
              size="small"
              class="font-weight-bold"
            >
              {{ item.stockQuantity }} {{ $t(`inventory.${(item.uom || 'Piece').toLowerCase()}`) }}
            </v-chip>
            <v-icon
              v-if="item.stockQuantity > 0 && item.stockQuantity <= (item.alertQuantity || 10)"
              color="error"
              size="small"
              class="ms-2"
              title="Low Stock Warning"
            >
              mdi-alert
            </v-icon>
          </template>

          <template v-slot:item.actions="{ item }">
            <div class="flex items-center justify-end gap-2" v-if="hasPermission('inventory:write')">
              <v-btn icon="mdi-pencil" variant="text" color="primary" size="small" @click="openEditModal(item)"></v-btn>
              <v-btn icon="mdi-delete" variant="text" color="error" size="small" @click="deleteProduct(item._id)"></v-btn>
            </div>
          </template>

          <template v-slot:no-data>
            <div class="px-6 py-12 text-center text-sm text-gray-500 dark:text-gray-400">
              <v-icon size="48" color="grey-lighten-1" class="mb-4">mdi-package-variant</v-icon>
              <div>{{ $t('inventory.no_products_found') }} {{ searchQuery ? $t('inventory.try_adjusting_search') : $t('inventory.start_adding_product') }}</div>
            </div>
          </template>
        </v-data-table>
      </v-card>

      <!-- Add/Edit Product Modal -->
      <v-dialog v-model="showAddModal" max-width="800px" persistent>
        <v-card class="rounded-2xl">
          <v-card-title class="text-xl font-bold p-6 pb-2">
            {{ isEditing ? $t('inventory.edit_product') : $t('inventory.create_new_product') }}
          </v-card-title>
          
          <v-card-text class="p-6 pt-2">
            <v-form @submit.prevent="saveProduct" id="productForm">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-5 mb-2">
                <v-text-field
                  v-model="form.name"
                  :label="$t('inventory.product_name')"
                  required
                  variant="outlined"
                  density="comfortable"
                ></v-text-field>
                
                <div class="flex gap-2">
                  <v-select
                    v-model="form.category"
                    :items="categories"
                    item-title="name"
                    item-value="name"
                    :label="$t('inventory.category')"
                    variant="outlined"
                    density="comfortable"
                    class="flex-grow-1"
                  ></v-select>
                  <v-btn
                    icon="mdi-format-list-bulleted"
                    variant="outlined"
                    color="grey"
                    class="mt-1"
                    @click="showCategoryModal = true"
                  ></v-btn>
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-5 mb-2">
                <v-text-field
                  v-model="form.sku"
                  :label="$t('inventory.sku_label')"
                  required
                  variant="outlined"
                  density="comfortable"
                  class="font-mono uppercase"
                ></v-text-field>
                
                <v-text-field
                  v-model="form.barcode"
                  :label="$t('inventory.barcode')"
                  variant="outlined"
                  density="comfortable"
                  class="font-mono"
                ></v-text-field>
              </div>

              <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-2">
                <v-select
                  v-model="form.uom"
                  :items="['Piece', 'Box', 'KG', 'Liter']"
                  :label="$t('inventory.unit_of_measure')"
                  variant="outlined"
                  density="comfortable"
                  class="col-span-2 md:col-span-1"
                ></v-select>
                
                <v-text-field
                  v-model="form.stockQuantity"
                  type="number"
                  :label="$t('inventory.stock')"
                  required
                  variant="outlined"
                  density="comfortable"
                  class="col-span-2 md:col-span-1"
                ></v-text-field>
                
                <v-text-field
                  v-model="form.alertQuantity"
                  type="number"
                  :label="$t('inventory.alert_quantity')"
                  variant="outlined"
                  density="comfortable"
                  class="col-span-2 md:col-span-1"
                ></v-text-field>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                <v-text-field
                  v-model="form.purchasePrice"
                  type="number"
                  step="0.01"
                  :label="$t('inventory.purchase_price')"
                  variant="outlined"
                  density="comfortable"
                ></v-text-field>
                
                <v-text-field
                  v-model="form.unitPrice"
                  type="number"
                  step="0.01"
                  :label="$t('inventory.selling_unit_price')"
                  required
                  variant="outlined"
                  density="comfortable"
                ></v-text-field>
              </div>
            </v-form>
          </v-card-text>
          
          <v-card-actions class="p-6 pt-0 flex justify-end gap-2">
            <v-btn variant="outlined" color="grey" @click="showAddModal = false" class="rounded-lg">
              {{ $t('inventory.cancel') }}
            </v-btn>
            <v-btn color="primary" type="submit" form="productForm" class="rounded-lg" variant="elevated">
              {{ isEditing ? $t('inventory.save_changes') : $t('inventory.save_product') }}
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

      <!-- Manage Categories Modal -->
      <v-dialog v-model="showCategoryModal" max-width="500px">
        <v-card class="rounded-2xl">
          <v-card-title class="flex justify-between items-center p-6 pb-2">
            <span class="text-xl font-bold">{{ $t('inventory.manage_categories') }}</span>
            <v-btn icon="mdi-close" variant="text" @click="showCategoryModal = false"></v-btn>
          </v-card-title>
          
          <v-card-text class="p-6 pt-2">
            <v-form @submit.prevent="addCategory" class="flex gap-2 mb-4">
              <v-text-field
                v-model="categoryForm.name"
                :label="$t('inventory.new_category_name')"
                required
                variant="outlined"
                density="compact"
                hide-details
              ></v-text-field>
              <v-btn color="primary" type="submit" height="40" class="rounded-lg">
                {{ $t('inventory.add') }}
              </v-btn>
            </v-form>

            <v-list class="border border-gray-100 dark:border-gray-700 rounded-lg max-h-64 overflow-y-auto">
              <v-list-item
                v-for="cat in categories"
                :key="cat._id"
                class="border-b border-gray-100 dark:border-gray-700 last:border-0"
              >
                <v-list-item-title class="text-sm font-medium">{{ cat.name }}</v-list-item-title>
              </v-list-item>
              <v-list-item v-if="categories.length === 0">
                <v-list-item-title class="text-center text-gray-500">{{ $t('inventory.no_categories_found') }}</v-list-item-title>
              </v-list-item>
            </v-list>
          </v-card-text>
          
          <v-card-actions class="p-6 pt-0 flex justify-end">
            <v-btn color="primary" variant="elevated" @click="showCategoryModal = false" class="rounded-lg">
              {{ $t('inventory.done') }}
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>
    </div>
  </div>
</template>

<script setup>
useHead({ title: 'Inventory' })

import { computed, ref, onMounted } from 'vue'
import { usePermissions } from '~/composables/usePermissions'

definePageMeta({ 
  layout: 'app-layout',
  middleware: ['auth', 'module-guard'],
  requiredModule: 'inventory'
})

const { $api } = useNuxtApp()
const { hasPermission } = usePermissions()
const products = ref([])
const categories = ref([])
const loading = ref(true)

const showAddModal = ref(false)
const showCategoryModal = ref(false)
const isEditing = ref(false)
const editingId = ref(null)
const searchQuery = ref('')

const form = ref({
  name: '',
  sku: '',
  barcode: '',
  category: '',
  uom: 'Piece',
  purchasePrice: 0,
  unitPrice: '',
  isForSale: true,
  hasExpiry: false,
  stockQuantity: '',
  alertQuantity: 10
})

const categoryForm = ref({ name: '' })

const filteredProducts = computed(() => {
  let result = products.value
  
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    result = result.filter(p => 
      p.name.toLowerCase().includes(q) || 
      p.sku.toLowerCase().includes(q) || 
      (p.barcode && p.barcode.toLowerCase().includes(q))
    )
  }
  
  return result
})

const lowStockCount = computed(() => {
  return products.value.filter(p => p.stockQuantity <= (p.alertQuantity || 10)).length
})

const totalInventoryValue = computed(() => {
  return products.value.reduce((total, p) => total + (p.stockQuantity * (p.purchasePrice || p.unitPrice || 0)), 0)
})

const fetchData = async () => {
  loading.value = true
  try {
    const [productsData, categoriesData] = await Promise.all([
      $api('/inventory/products'),
      $api('/inventory/categories')
    ])
    products.value = productsData
    categories.value = categoriesData
  } catch (error) {
    console.error('Failed to fetch data', error)
  } finally {
    loading.value = false
  }
}

const fetchCategories = async () => {
  try {
    categories.value = await $api('/inventory/categories')
  } catch (error) {
    console.error('Failed to fetch categories', error)
  }
}

const openAddModal = () => {
  isEditing.value = false
  editingId.value = null
  form.value = { name: '', sku: '', barcode: '', category: '', uom: 'Piece', purchasePrice: 0, unitPrice: '', isForSale: true, hasExpiry: false, stockQuantity: '', alertQuantity: 10 }
  showAddModal.value = true
}

const openEditModal = (product) => {
  isEditing.value = true
  editingId.value = product._id
  form.value = { 
    name: product.name || '', 
    sku: product.sku || '', 
    barcode: product.barcode || '', 
    category: product.category || '', 
    uom: product.uom || 'Piece', 
    purchasePrice: product.purchasePrice || 0, 
    unitPrice: product.unitPrice || 0, 
    isForSale: product.isForSale !== false,
    hasExpiry: product.hasExpiry || false,
    stockQuantity: product.stockQuantity || 0, 
    alertQuantity: product.alertQuantity || 10 
  }
  showAddModal.value = true
}

const saveProduct = async () => {
  try {
    const payload = { ...form.value }
    if (!payload.barcode) delete payload.barcode 
    
    if (isEditing.value) {
      await $api(`/inventory/products/${editingId.value}`, {
        method: 'PUT',
        body: payload
      })
    } else {
      await $api('/inventory/products', {
        method: 'POST',
        body: payload
      })
    }
    
    showAddModal.value = false
    fetchData()
  } catch (error) {
    alert(error.data?.message || 'Failed to save product')
  }
}

const deleteProduct = async (id) => {
  if (!confirm('Are you sure you want to delete this product?')) return
  
  try {
    await $api(`/inventory/products/${id}`, {
      method: 'DELETE'
    })
    fetchData()
  } catch (error) {
    alert(error.data?.message || 'Failed to delete product')
  }
}

const addCategory = async () => {
  try {
    if (!categoryForm.value.name.trim()) return
    
    await $api('/inventory/categories', {
      method: 'POST',
      body: categoryForm.value
    })
    categoryForm.value.name = ''
    await fetchCategories()
  } catch (error) {
    alert(error.data?.message || 'Failed to add category')
  }
}

onMounted(() => {
  fetchData()
})
</script>
