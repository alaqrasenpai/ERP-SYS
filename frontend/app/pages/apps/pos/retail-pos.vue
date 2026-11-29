<template>
  <div class="h-[calc(100vh-2rem)] flex flex-col bg-gray-50 dark:bg-gray-900 font-sans" dir="rtl">
    
    <!-- Top Header -->
    <div class="bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 px-6 py-4 flex justify-between items-center shadow-sm z-10 shrink-0">
      <div class="flex items-center gap-4">
        <div>
          <h1 class="text-2xl font-black text-gray-900 dark:text-white tracking-tight">{{ $t('pos.terminal') }}</h1>
          <p class="text-xs font-bold text-gray-400 mt-0.5">{{ $t('pos.open_shift_prompt', 'فتح شاشة البيع') }}</p>
        </div>
        <v-chip v-if="shiftOpen" color="success" size="small" variant="flat" class="font-black">
          {{ $t('pos.shift_active', 'وردية نشطة') }}
        </v-chip>
      </div>
      
      <div class="flex items-center gap-4">
        <div class="w-80">
          <v-text-field
            v-model="searchQuery"
            :placeholder="$t('pos.search_placeholder', 'البحث في المخزن...')"
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            density="compact"
            hide-details
            class="bg-gray-50 dark:bg-gray-900"
          ></v-text-field>
        </div>
        
        <v-btn v-if="!shiftOpen" color="black" variant="flat" class="font-bold rounded-xl text-none" @click="openShift">
          {{ $t('pos.open_shift') }}
        </v-btn>
        <v-btn v-if="shiftOpen" color="error" variant="outlined" class="font-bold rounded-xl text-none" @click="closeShift">
          {{ $t('pos.close_shift') }}
        </v-btn>
      </div>
    </div>

    <!-- Filter / Sub header -->
    <div class="bg-gray-50 dark:bg-gray-900/80 border-b border-gray-100 dark:border-gray-700 px-6 py-2 flex justify-between items-center shrink-0">
      <div class="flex items-center gap-6">
        <div class="flex items-center gap-2">
          <span class="text-xs font-bold text-gray-500 dark:text-gray-400">{{ $t('pos.filter', 'تصفية:') }}</span>
          <v-select
            :items="[$t('pos.all', 'الكل')]"
            variant="outlined"
            density="compact"
            hide-details
            class="w-32 bg-white dark:bg-gray-800"
          ></v-select>
        </div>
        <v-checkbox
          :label="$t('pos.active', 'نشط')"
          color="success"
          density="compact"
          hide-details
          class="text-xs font-bold"
        ></v-checkbox>
      </div>
      <div class="text-xs font-bold text-gray-500 dark:text-gray-400 mt-2">
        {{ $t('pos.total_count', 'الإجمالي:') }} <span class="text-gray-900 dark:text-white">{{ filteredProducts.length }}</span>
      </div>
    </div>

    <!-- Main Content Area -->
    <div class="flex-1 flex overflow-hidden relative">
      
      <!-- Cart Sidebar -->
      <div class="w-[420px] bg-white dark:bg-gray-800 border-s border-gray-100 dark:border-gray-700 shadow-[4px_0_24px_rgba(0,0,0,0.02)] flex flex-col z-10 shrink-0">
        
        <!-- Cart Header -->
        <div class="p-5 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900/50">
          <h2 class="font-black text-gray-900 dark:text-white flex items-center text-lg">
            <v-icon color="success" class="me-2">mdi-cart</v-icon>
            {{ $t('pos.cart', 'سلة البيع') }}
          </h2>
          <v-btn color="success" size="small" class="font-bold rounded-lg text-none shadow-sm shadow-emerald-500/20" @click="showAddCustomerModal = true">
            {{ $t('pos.add_customer', 'إضافة عميل جديد') }}
          </v-btn>
        </div>

        <!-- Customer & Payment Setup -->
        <div class="p-4 border-b border-gray-100 dark:border-gray-700 space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-[10px] font-bold text-gray-400 uppercase mb-1">{{ $t('pos.customer', 'العميل') }}</label>
              <v-select
                v-model="selectedCustomer"
                :items="customers"
                item-title="name"
                item-value="_id"
                :label="$t('pos.search_customer', 'بحث عن عميل...')"
                variant="outlined"
                density="compact"
                hide-details
                clearable
                class="bg-gray-50 dark:bg-gray-900"
              ></v-select>
            </div>
            <div>
              <label class="block text-[10px] font-bold text-gray-400 uppercase mb-1">{{ $t('pos.payment_method', 'وسيلة الدفع') }}</label>
              <v-select
                v-model="paymentMethod"
                :items="[
                  { title: $t('pos.cash', 'دفع نقدي'), value: 'Cash' },
                  { title: $t('pos.card', 'دفع إلكتروني'), value: 'Card' },
                  { title: $t('pos.debt', 'آجل / ذمم'), value: 'Debt' },
                  { title: $t('pos.installment', 'أقساط'), value: 'Installment' },
                  { title: $t('pos.check', 'شيك'), value: 'Check' }
                ]"
                variant="outlined"
                density="compact"
                hide-details
                class="bg-gray-50 dark:bg-gray-900"
              ></v-select>
            </div>
          </div>
          
          <div v-if="paymentMethod === 'Check'" class="bg-gray-50 dark:bg-gray-900 p-3 rounded-xl border border-gray-100 dark:border-gray-700 space-y-2">
            <v-text-field v-model="checkDetails.checkNumber" :label="$t('pos.check_number', 'رقم الشيك')" variant="outlined" density="compact" hide-details class="bg-white dark:bg-gray-800"></v-text-field>
            <v-text-field v-model="checkDetails.bankName" :label="$t('pos.bank_name', 'اسم البنك')" variant="outlined" density="compact" hide-details class="bg-white dark:bg-gray-800"></v-text-field>
            <v-text-field v-model="checkDetails.dueDate" type="date" variant="outlined" density="compact" hide-details class="bg-white dark:bg-gray-800"></v-text-field>
          </div>
          
          <div v-if="paymentMethod === 'Installment'" class="bg-gray-50 dark:bg-gray-900 p-3 rounded-xl border border-gray-100 dark:border-gray-700 space-y-3">
            <div class="grid grid-cols-2 gap-3">
              <v-text-field v-model="installmentDetails.downPayment" type="number" min="0" :label="$t('pos.down_payment')" variant="outlined" density="compact" hide-details class="bg-white dark:bg-gray-800"></v-text-field>
              <v-text-field v-model="installmentDetails.months" type="number" min="1" max="60" :label="$t('pos.number_of_months')" variant="outlined" density="compact" hide-details class="bg-white dark:bg-gray-800"></v-text-field>
            </div>
            <div class="pt-2 border-t border-gray-100 dark:border-gray-700">
              <v-checkbox v-model="installmentDetails.backedByChecks" :label="$t('pos.backed_by_checks', 'تسجيل شيكات للأقساط')" color="success" density="compact" hide-details></v-checkbox>
              <div v-if="installmentDetails.backedByChecks" class="grid grid-cols-2 gap-3 mt-2">
                <v-text-field v-model="installmentDetails.bankName" :label="$t('pos.bank_name')" :placeholder="$t('pos.bank_name_placeholder', 'مثال: الراجحي')" variant="outlined" density="compact" hide-details class="bg-white dark:bg-gray-800"></v-text-field>
                <v-text-field v-model="installmentDetails.firstCheckNumber" :label="$t('pos.first_check_number', 'رقم أول شيك')" placeholder="10001" variant="outlined" density="compact" hide-details class="bg-white dark:bg-gray-800"></v-text-field>
              </div>
            </div>
          </div>
        </div>

        <div class="px-4 py-2 bg-gray-50 dark:bg-gray-900/50 border-b border-gray-100 dark:border-gray-700 text-[10px] font-bold text-gray-400 text-center">
          {{ $t('pos.items_list', 'قائمة الأصناف') }} ({{ cart.length }})
        </div>

        <!-- Cart Items list -->
        <div class="flex-1 overflow-y-auto p-4 bg-gray-50 dark:bg-gray-900/30">
          <div v-if="cart.length === 0" class="h-full flex flex-col items-center justify-center text-gray-300">
            <v-icon size="64" color="grey-lighten-2">mdi-cart-off</v-icon>
            <p class="font-bold text-sm mt-4">{{ $t('pos.cart_empty', 'لم يتم إضافة أصناف بعد') }}</p>
          </div>
          
          <v-list v-else class="bg-transparent space-y-3" density="compact">
            <v-card v-for="(item, index) in cart" :key="item.productId" class="p-3 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col mb-3" elevation="0">
              <div class="flex justify-between items-start mb-2">
                <div>
                  <h4 class="text-sm font-bold text-gray-900 dark:text-white leading-tight">{{ item.name }}</h4>
                  <div class="text-xs text-gray-400 mt-0.5">{{ item.unitPrice.toFixed(2) }} {{ currency }}</div>
                </div>
                <v-btn icon="mdi-close" variant="text" size="x-small" color="error" @click="removeFromCart(index)"></v-btn>
              </div>
              <div class="flex justify-between items-center mt-auto pt-2 border-t border-gray-50">
                <div class="flex items-center bg-gray-50 dark:bg-gray-900 rounded-lg p-0.5 border border-gray-100 dark:border-gray-700">
                  <button @click="updateQuantity(index, -1)" class="w-7 h-7 flex items-center justify-center bg-white dark:bg-gray-800 rounded-md text-gray-500 dark:text-gray-400 font-bold shadow-sm hover:text-emerald-600">-</button>
                  <input type="number" v-model.number="item.quantity" @change="recalculateCart" class="w-10 text-center text-xs font-black bg-transparent border-none focus:ring-0 p-0">
                  <button @click="updateQuantity(index, 1)" class="w-7 h-7 flex items-center justify-center bg-white dark:bg-gray-800 rounded-md text-gray-500 dark:text-gray-400 font-bold shadow-sm hover:text-emerald-600">+</button>
                </div>
                <div class="font-black text-emerald-600 text-sm">
                  {{ item.totalPrice.toFixed(2) }} {{ currency }}
                </div>
              </div>
            </v-card>
          </v-list>
        </div>

        <!-- Totals & Checkout -->
        <div class="bg-white dark:bg-gray-800 p-5 border-t border-gray-100 dark:border-gray-700 shadow-[0_-10px_30px_rgba(0,0,0,0.02)] shrink-0">
          <div class="space-y-3 mb-6">
            <div class="flex justify-between items-center text-sm">
              <span class="text-gray-500 dark:text-gray-400 font-bold">{{ $t('pos.subtotal', 'المجموع:') }}</span>
              <span class="font-bold text-gray-900 dark:text-white">{{ subTotal.toFixed(2) }} {{ currency }}</span>
            </div>
            
            <div class="flex justify-between items-center text-sm">
              <span class="text-gray-500 dark:text-gray-400 font-bold flex items-center">
                {{ $t('pos.discount', 'الخصم:') }}
              </span>
              <div class="w-24 relative">
                <input type="number" v-model.number="discount" @input="recalculateCart" min="0" class="w-full text-end pe-8 ps-2 py-1 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-bold focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-gray-900 dark:text-white">
                <span class="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-gray-400 font-bold">{{ currency }}</span>
              </div>
            </div>

            <div class="flex justify-between items-center text-sm">
              <span class="text-gray-500 dark:text-gray-400 font-bold text-xs">{{ $t('pos.tax', 'الضريبة') }} ({{ taxRate }}%):</span>
              <span class="font-bold text-gray-500 dark:text-gray-400 text-xs">{{ taxAmount.toFixed(2) }} {{ currency }}</span>
            </div>
            
            <div class="pt-4 border-t border-gray-100 dark:border-gray-700 flex justify-between items-end">
              <span class="text-base font-black text-gray-900 dark:text-white">{{ $t('pos.total', 'الإجمالي النهائي') }}</span>
              <span class="text-2xl font-black text-emerald-500">{{ grandTotal.toFixed(2) }} <span class="text-sm text-emerald-600/60">{{ currency }}</span></span>
            </div>
          </div>

          <v-btn
            color="#81C7A1"
            class="w-full font-black text-white rounded-xl py-6 text-none shadow-lg"
            :disabled="cart.length === 0 || !shiftOpen || loading"
            :loading="loading"
            @click="checkout"
            elevation="2"
          >
            <v-icon start>mdi-check-circle</v-icon>
            {{ $t('pos.confirm_delivery', 'تثبيت وعرض الفاتورة') }}
          </v-btn>
        </div>
      </div>

      <!-- Products Grid -->
      <div class="flex-1 overflow-y-auto p-6 relative">
        <div v-if="!shiftOpen" class="absolute inset-0 z-20 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm flex flex-col items-center justify-center text-gray-500 dark:text-gray-400">
          <v-icon size="64" color="grey-lighten-1" class="mb-4">mdi-store-off</v-icon>
          <p class="text-xl font-black text-gray-400">{{ $t('pos.shift_closed_msg', 'الرجاء فتح وردية للبدء بالبيع') }}</p>
        </div>
        
        <div class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-5">
          <v-card
            v-for="product in filteredProducts"
            :key="product._id"
            @click="addToCart(product)"
            class="rounded-2xl border border-gray-200 dark:border-gray-700 p-5 cursor-pointer hover:border-emerald-300 hover:shadow-lg transition-all group flex flex-col relative h-[180px]"
            :class="{ 'opacity-50 pointer-events-none grayscale': product.stockQuantity <= 0 }"
            elevation="0"
          >
            <div class="absolute top-3 left-3">
              <v-icon color="amber" size="x-small">mdi-star</v-icon>
            </div>
            
            <div class="w-12 h-12 mx-auto mb-3 text-emerald-500 group-hover:scale-110 transition-transform">
              <v-icon size="large">mdi-package-variant-closed</v-icon>
            </div>
            
            <div class="text-center flex-1 flex flex-col justify-end">
              <h3 class="text-sm font-black text-gray-900 dark:text-white leading-tight mb-1">{{ product.name }}</h3>
              <p class="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">{{ product.category?.nameEn || product.category?.nameAr || 'General' }}</p>
              
              <div class="text-base font-black text-emerald-600 mb-2">{{ product.unitPrice.toFixed(2) }} {{ currency }}</div>
              
              <div class="mt-auto flex justify-center">
                <v-chip
                  size="x-small"
                  class="font-black px-3"
                  :color="product.stockQuantity > 5 ? 'success' : (product.stockQuantity > 0 ? 'warning' : 'error')"
                  variant="flat"
                >
                  {{ product.stockQuantity > 0 ? product.stockQuantity + ' ' + $t('pos.in_stock', 'في المخزن') : $t('pos.out_of_stock', 'نفذت الكمية') }}
                </v-chip>
              </div>
            </div>
          </v-card>
        </div>
      </div>

    </div>

    <!-- Hidden Receipt for Printing -->
    <div id="receipt-area" class="hidden print:block w-80 mx-auto font-mono text-sm text-black relative bg-white dark:bg-gray-800">
      <div class="text-center mb-4">
        <h2 class="text-xl font-bold">{{ storeName }}</h2>
        <p v-if="address">{{ address }}</p>
        <p v-if="phone">Tel: {{ phone }}</p>
        <p v-if="receiptHeader" class="mt-2 whitespace-pre-line">{{ receiptHeader }}</p>
      </div>
      
      <div v-if="lastOrder" class="border-t border-b border-dashed border-black py-2 mb-2">
        <div class="flex justify-between"><span>Order:</span> <span>{{ lastOrder.orderNumber }}</span></div>
        <div class="flex justify-between"><span>Date:</span> <span>{{ new Date(lastOrder.createdAt).toLocaleString() }}</span></div>
        <div class="flex justify-between"><span>Method:</span> <span>{{ lastOrder.paymentMethod }}</span></div>
      </div>

      <table v-if="lastOrder" class="w-full mb-2">
        <thead>
          <tr class="border-b border-dashed border-black">
            <th class="text-start py-1">Item</th>
            <th class="text-end py-1">Qty</th>
            <th class="text-end py-1">Price</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in lastOrder.items" :key="item.productId">
            <td class="py-1">{{ item.name }}</td>
            <td class="text-end py-1">{{ item.quantity }}</td>
            <td class="text-end py-1">{{ item.totalPrice.toFixed(2) }}</td>
          </tr>
        </tbody>
      </table>

      <div v-if="lastOrder" class="border-t border-dashed border-black pt-2 space-y-1">
        <div class="flex justify-between"><span>Subtotal:</span> <span>{{ currency }}{{ lastOrder.subTotal.toFixed(2) }}</span></div>
        <div v-if="lastOrder.discount > 0" class="flex justify-between"><span>Discount:</span> <span>-{{ currency }}{{ lastOrder.discount.toFixed(2) }}</span></div>
        <div class="flex justify-between"><span>Tax ({{ taxRate }}%):</span> <span>{{ currency }}{{ lastOrder.tax.toFixed(2) }}</span></div>
        <div class="flex justify-between font-bold text-lg mt-2 pt-2 border-t border-dashed border-black">
          <span>TOTAL:</span> <span>{{ currency }}{{ lastOrder.grandTotal.toFixed(2) }}</span>
        </div>
      </div>
      
      <div class="text-center mt-6 text-xs whitespace-pre-line">
        <p>{{ receiptFooter }}</p>
      </div>
    </div>

    <!-- Add Customer Modal -->
    <v-dialog v-model="showAddCustomerModal" max-width="500px">
      <v-card class="rounded-3xl shadow-2xl">
        <v-card-title class="d-flex justify-space-between align-center px-6 py-5 border-b border-gray-100 bg-gray-50">
          <span class="text-lg font-black">{{ $t('pos.add_customer_title', 'إضافة عميل جديد') }}</span>
          <v-btn icon="mdi-close" variant="text" @click="showAddCustomerModal = false"></v-btn>
        </v-card-title>
        <v-card-text class="pa-6">
          <v-form @submit.prevent="quickAddCustomer" class="space-y-4">
            <v-text-field
              v-model="customerForm.name"
              :label="$t('crm.full_name', 'الاسم الكامل')"
              variant="outlined"
              required
              class="font-bold bg-gray-50 dark:bg-gray-900"
            ></v-text-field>
            <div class="grid grid-cols-2 gap-4">
              <v-text-field
                v-model="customerForm.phone"
                :label="$t('crm.phone', 'رقم الهاتف')"
                variant="outlined"
                class="font-bold bg-gray-50 dark:bg-gray-900"
              ></v-text-field>
              <v-text-field
                v-model="customerForm.email"
                :label="$t('crm.email', 'البريد الإلكتروني')"
                type="email"
                variant="outlined"
                class="font-bold bg-gray-50 dark:bg-gray-900"
              ></v-text-field>
            </div>
            <div class="flex justify-end gap-3 pt-6">
              <v-btn variant="outlined" color="grey-darken-1" class="rounded-xl px-5" @click="showAddCustomerModal = false">{{ $t('crm.cancel', 'إلغاء') }}</v-btn>
              <v-btn type="submit" color="success" class="rounded-xl px-5 font-black shadow-lg">{{ $t('crm.save_customer', 'حفظ العميل') }}</v-btn>
            </div>
          </v-form>
        </v-card-text>
      </v-card>
    </v-dialog>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

// REMOVED layout: false so it embeds in dashboard
definePageMeta({ 
  middleware: ['auth', 'module-guard'],
  requiredModule: 'pos'
})

const { $api } = useNuxtApp()
const products = ref([])
const searchQuery = ref('')
const loading = ref(false)

const shiftOpen = ref(false)
const currentShiftId = ref(null)

const cart = ref([])
const taxRate = ref(15)
const currency = ref('ريال') // Match UI
const storeName = ref('STORE NAME')
const address = ref('')
const phone = ref('')
const receiptHeader = ref('')
const receiptFooter = ref('Thank you for your purchase!')
const paymentMethod = ref('Cash')

const subTotal = ref(0)
const discount = ref(0)
const taxAmount = ref(0)
const grandTotal = ref(0)

const lastOrder = ref(null)
const customers = ref([])
const selectedCustomer = ref(null)
const checkDetails = ref({ checkNumber: '', bankName: '', dueDate: '' })
const installmentDetails = ref({ downPayment: 0, months: 3 })

const showAddCustomerModal = ref(false)
const customerForm = ref({ name: '', phone: '', email: '' })

const filteredProducts = computed(() => {
  let list = products.value.filter(p => p.isForSale !== false)
  if (!searchQuery.value) return list
  const q = searchQuery.value.toLowerCase()
  return list.filter(p => 
    p.name.toLowerCase().includes(q) || 
    p.sku.toLowerCase().includes(q) || 
    (p.barcode && p.barcode.toLowerCase().includes(q))
  )
})

const fetchProducts = async () => {
  try {
    const settings = await $api('/settings')
    if (settings) {
      taxRate.value = settings.taxRate !== undefined ? settings.taxRate : 15
      currency.value = settings.currency || 'ريال'
      storeName.value = settings.storeName || 'STORE NAME'
      address.value = settings.address || ''
      phone.value = settings.phone || ''
      receiptHeader.value = settings.receiptHeader || ''
      receiptFooter.value = settings.receiptFooter || 'Thank you for your purchase!'
    }
    products.value = await $api('/inventory/products')
    customers.value = await $api('/customers')
  } catch (error) {
    console.error('Failed to fetch data', error)
  }
}

const quickAddCustomer = async () => {
  try {
    const newCustomer = await $api('/customers', {
      method: 'POST',
      body: customerForm.value
    })
    customers.value = await $api('/customers')
    selectedCustomer.value = newCustomer._id
    customerForm.value = { name: '', phone: '', email: '' }
    showAddCustomerModal.value = false
  } catch (error) {
    alert('Failed to add customer')
  }
}

const checkShiftStatus = async () => {
  try {
    const shift = await $api('/pos/shifts/current');
    if (shift) {
      shiftOpen.value = true;
      currentShiftId.value = shift._id;
    } else {
      shiftOpen.value = false;
      currentShiftId.value = null;
    }
  } catch (error) {
    console.error('Failed to check shift status', error);
  }
}

const openShift = async () => {
  const amount = prompt("Enter opening cash balance:", "0")
  if (amount === null) return
  
  try {
    const shift = await $api('/pos/shifts/open', {
      method: 'POST',
      body: { openingBalance: Number(amount) }
    })
    currentShiftId.value = shift._id
    shiftOpen.value = true
  } catch (error) {
    alert(error.data?.message || 'Failed to open shift')
  }
}

const closeShift = async () => {
  const amount = prompt("Enter closing cash balance:", "0")
  if (amount === null) return
  
  if(!currentShiftId.value) {
    alert("No shift ID found.")
    return
  }
  
  try {
    await $api(`/pos/shifts/close/${currentShiftId.value}`, {
      method: 'POST',
      body: { closingBalance: Number(amount) }
    })
    shiftOpen.value = false
    currentShiftId.value = null
  } catch (error) {
    alert(error.data?.message || 'Failed to close shift')
  }
}

const addToCart = (product) => {
  if (product.stockQuantity <= 0) return
  
  const existing = cart.value.find(item => item.productId === product._id)
  if (existing) {
    if (existing.quantity >= product.stockQuantity) {
      return
    }
    existing.quantity++
    existing.totalPrice = existing.quantity * existing.unitPrice
  } else {
    cart.value.push({
      productId: product._id,
      name: product.name,
      unitPrice: product.unitPrice,
      quantity: 1,
      totalPrice: product.unitPrice,
      stockLimit: product.stockQuantity // For validation
    })
  }
  recalculateCart()
}

const updateQuantity = (index, delta) => {
  const item = cart.value[index]
  const newQty = item.quantity + delta
  
  if (newQty <= 0) {
    removeFromCart(index)
    return
  }
  
  if (newQty > item.stockLimit) {
    return
  }
  
  item.quantity = newQty
  item.totalPrice = item.quantity * item.unitPrice
  recalculateCart()
}

const removeFromCart = (index) => {
  cart.value.splice(index, 1)
  recalculateCart()
}

const recalculateCart = () => {
  cart.value.forEach(item => {
    if (item.quantity < 1) item.quantity = 1
    if (item.quantity > item.stockLimit) item.quantity = item.stockLimit
    item.totalPrice = item.quantity * item.unitPrice
  })
  
  subTotal.value = cart.value.reduce((sum, item) => sum + item.totalPrice, 0)
  const discounted = Math.max(0, subTotal.value - (discount.value || 0))
  taxAmount.value = discounted * (taxRate.value / 100)
  grandTotal.value = discounted + taxAmount.value
}

const checkout = async () => {
  if (cart.value.length === 0) return
  
  if (['Debt', 'Installment', 'Check'].includes(paymentMethod.value) && !selectedCustomer.value) {
    alert(`الرجاء تحديد عميل لطريقة الدفع هذه.`)
    return
  }
  
  loading.value = true
  try {
    const payload = {
      items: cart.value.map(i => ({
        productId: i.productId,
        name: i.name,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
        totalPrice: i.totalPrice
      })),
      subTotal: subTotal.value,
      discount: discount.value || 0,
      tax: taxAmount.value,
      grandTotal: grandTotal.value,
      paymentMethod: paymentMethod.value,
      customerId: selectedCustomer.value
    }
    
    if (paymentMethod.value === 'Check') payload.checkDetails = checkDetails.value
    if (paymentMethod.value === 'Installment') payload.installmentDetails = installmentDetails.value

    lastOrder.value = await $api('/pos/orders', {
      method: 'POST',
      body: payload
    })
    
    // Clear Cart
    cart.value = []
    discount.value = 0
    recalculateCart()
    
    // Refresh products to get updated stock
    await fetchProducts()
    
    // Print Receipt
    setTimeout(() => {
      window.print()
    }, 500)
    
  } catch (error) {
    alert(error.data?.message || 'Checkout failed')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchProducts()
  checkShiftStatus()
})
</script>

<style>
@media print {
  body * {
    visibility: hidden;
  }
  #receipt-area, #receipt-area * {
    visibility: visible;
  }
  #receipt-area {
    position: absolute;
    left: 0;
    top: 0;
  }
}
</style>
