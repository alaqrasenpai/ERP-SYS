<template>
  <div class="h-[calc(100vh-2rem)] flex flex-col bg-gray-50 dark:bg-gray-900 font-sans" dir="rtl">
    
    <!-- Top Header -->
    <div class="bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 px-6 py-4 flex justify-between items-center shadow-sm z-10 shrink-0">
      <!-- Title Area (Right in RTL) -->
      <div class="flex items-center gap-4">
        <div>
          <h1 class="text-2xl font-black text-gray-900 dark:text-white tracking-tight">{{ $t('pos.terminal') }}</h1>
          <p class="text-xs font-bold text-gray-400 mt-0.5">{{ $t('pos.open_shift_prompt', 'فتح شاشة البيع') }}</p>
        </div>
        <v-chip v-if="shiftOpen" color="success" class="font-black" size="small">
          {{ $t('pos.shift_active', 'وردية نشطة') }}
        </v-chip>
      </div>
      
      <!-- Actions Area (Left in RTL) -->
      <div class="flex items-center gap-4">
        <!-- Search -->
        <div class="w-80">
          <v-text-field
            v-model="searchQuery"
            :placeholder="$t('pos.search_placeholder', 'البحث في المخزن...')"
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            density="compact"
            hide-details
            rounded="xl"
            bg-color="grey-lighten-4"
          ></v-text-field>
        </div>
        
        <!-- Shift Actions -->
        <v-btn v-if="!shiftOpen" @click="openShift" color="black" rounded="xl" class="font-bold">
          {{ $t('pos.open_shift') }}
        </v-btn>
        <v-btn v-if="shiftOpen" @click="closeShift" color="error" variant="outlined" rounded="xl" class="font-bold">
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
            density="compact"
            variant="outlined"
            hide-details
            rounded="lg"
            class="w-32 text-sm font-bold"
          ></v-select>
        </div>
        <v-checkbox
          label="نشط"
          color="success"
          density="compact"
          hide-details
          class="font-bold text-xs"
          model-value="true"
        ></v-checkbox>
      </div>
      <div class="text-xs font-bold text-gray-500 dark:text-gray-400">
        {{ $t('pos.total_count', 'الإجمالي:') }} <span class="text-gray-900 dark:text-white">{{ filteredProducts.length }}</span>
      </div>
    </div>

    <!-- Main Content Area -->
    <div class="flex-1 flex overflow-hidden relative">
      
      <!-- Cart Sidebar (Right side in RTL) -->
      <div class="w-[420px] bg-white dark:bg-gray-800 border-e border-gray-100 dark:border-gray-700 shadow-[4px_0_24px_rgba(0,0,0,0.02)] flex flex-col z-10 shrink-0">
        
        <!-- Cart Header -->
        <div class="p-5 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900/50">
          <h2 class="font-black text-gray-900 dark:text-white flex items-center text-lg">
            <v-icon color="success" class="me-2">mdi-cart-outline</v-icon>
            {{ $t('pos.cart', 'سلة البيع') }}
          </h2>
          <v-btn @click="showAddCustomerModal = true" color="success" size="small" rounded="lg" class="font-bold" elevation="2">
            {{ $t('pos.add_customer', 'إضافة عميل جديد') }}
          </v-btn>
        </div>

        <!-- Customer & Payment Setup -->
        <div class="p-4 border-b border-gray-100 dark:border-gray-700 space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-[10px] font-bold text-gray-400 uppercase mb-1">{{ $t('pos.customer', 'العميل') }}</label>
              <select v-model="selectedCustomer" class="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm font-bold text-gray-700 dark:text-gray-300 focus:ring-emerald-500 focus:border-emerald-500">
                <option :value="null">{{ $t('pos.search_customer', 'بحث عن عميل...') }}</option>
                <option v-for="c in customers" :key="c._id" :value="c._id">{{ c.name }}</option>
              </select>
            </div>
            <div>
              <label class="block text-[10px] font-bold text-gray-400 uppercase mb-1">{{ $t('pos.payment_method', 'وسيلة الدفع') }}</label>
              <select v-model="paymentMethod" class="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm font-bold text-gray-700 dark:text-gray-300 focus:ring-emerald-500 focus:border-emerald-500">
                <option value="Cash">{{ $t('pos.cash', 'دفع نقدي') }}</option>
                <option value="Card">{{ $t('pos.card', 'دفع إلكتروني') }}</option>
                <option value="Debt">{{ $t('pos.debt', 'آجل / ذمم') }}</option>
                <option value="Installment">{{ $t('pos.installment', 'أقساط') }}</option>
                <option value="Check">{{ $t('pos.check', 'شيك') }}</option>
              </select>
            </div>
          </div>
          
          <!-- Conditional Details -->
          <div v-if="paymentMethod === 'Check'" class="bg-gray-50 dark:bg-gray-900 p-3 rounded-xl border border-gray-100 dark:border-gray-700 space-y-2">
            <input v-model="checkDetails.checkNumber" type="text" :placeholder="$t('pos.check_number', 'رقم الشيك')" class="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-800">
            <input v-model="checkDetails.bankName" type="text" :placeholder="$t('pos.bank_name', 'اسم البنك')" class="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-800">
            <input v-model="checkDetails.dueDate" type="date" class="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-800">
          </div>
          <div v-if="paymentMethod === 'Installment'" class="bg-gray-50 dark:bg-gray-900 p-3 rounded-xl border border-gray-100 dark:border-gray-700 space-y-3">
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="text-[10px] font-bold text-gray-400">{{ $t('pos.down_payment') }}</label>
                <input v-model="installmentDetails.downPayment" type="number" min="0" class="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-800">
              </div>
              <div>
                <label class="text-[10px] font-bold text-gray-400">{{ $t('pos.number_of_months') }}</label>
                <input v-model="installmentDetails.months" type="number" min="1" max="60" class="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-800">
              </div>
            </div>
            <div class="pt-2 border-t border-gray-100 dark:border-gray-700">
              <label class="flex items-center gap-2 cursor-pointer mb-2">
                <input type="checkbox" v-model="installmentDetails.backedByChecks" class="rounded border-gray-300 dark:border-gray-600 text-emerald-500 focus:ring-emerald-500 w-4 h-4">
                <span class="text-xs font-bold text-gray-600 dark:text-gray-400">{{ $t('pos.backed_by_checks', 'تسجيل شيكات للأقساط') }}</span>
              </label>
              <div v-if="installmentDetails.backedByChecks" class="grid grid-cols-2 gap-3 mt-2">
                <div>
                  <label class="text-[10px] font-bold text-gray-400">{{ $t('pos.bank_name') }}</label>
                  <input v-model="installmentDetails.bankName" type="text" :placeholder="$t('pos.bank_name_placeholder', 'مثال: الراجحي')" class="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-800">
                </div>
                <div>
                  <label class="text-[10px] font-bold text-gray-400">{{ $t('pos.first_check_number', 'رقم أول شيك') }}</label>
                  <input v-model="installmentDetails.firstCheckNumber" type="text" placeholder="10001" class="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm bg-white dark:bg-gray-800">
                </div>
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
            <v-icon size="64" color="grey-lighten-2" class="mb-4">mdi-cart-remove</v-icon>
            <p class="font-bold text-sm">{{ $t('pos.cart_empty', 'لم يتم إضافة أصناف بعد') }}</p>
          </div>
          
          <v-list v-else lines="two" bg-color="transparent" class="p-0">
            <v-list-item
              v-for="(item, index) in cart" :key="item.productId"
              class="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm mb-3 p-3"
            >
              <div class="flex justify-between items-start mb-2 w-full">
                <div>
                  <h4 class="text-sm font-bold text-gray-900 dark:text-white leading-tight">{{ item.nameAr || item.nameEn }}</h4>
                  <div class="text-xs text-gray-400 mt-0.5">{{ item.price.toFixed(2) }} {{ currency }}</div>
                </div>
                <v-btn icon="mdi-close" variant="text" color="error" size="small" @click="removeFromCart(index)"></v-btn>
              </div>
              <div class="flex justify-between items-center mt-auto pt-2 border-t border-gray-50 w-full">
                <div class="flex items-center bg-gray-50 dark:bg-gray-900 rounded-lg p-0.5 border border-gray-100 dark:border-gray-700">
                  <v-btn size="x-small" variant="flat" color="white" class="text-grey-darken-1 shadow-sm font-bold" @click="updateQuantity(index, -1)">-</v-btn>
                  <input type="number" v-model.number="item.quantity" @change="recalculateCart" class="w-10 text-center text-xs font-black bg-transparent border-none focus:ring-0 p-0">
                  <v-btn size="x-small" variant="flat" color="white" class="text-grey-darken-1 shadow-sm font-bold" @click="updateQuantity(index, 1)">+</v-btn>
                </div>
                <div class="font-black text-emerald-600 text-sm">
                  {{ item.totalPrice.toFixed(2) }} {{ currency }}
                </div>
              </div>
            </v-list-item>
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
            @click="checkout"
            :disabled="cart.length === 0 || !shiftOpen || loading" 
            :loading="loading"
            color="#81C7A1"
            size="x-large"
            block
            class="text-white font-black tracking-wide shadow-lg rounded-xl"
          >
            <v-icon start>mdi-check-circle-outline</v-icon>
            {{ $t('pos.confirm_delivery', 'تثبيت وعرض الفاتورة') }}
          </v-btn>
        </div>
      </div>

      <!-- Products Grid (Left side in RTL) -->
      <div class="flex-1 overflow-y-auto p-6 relative">
        <div v-if="!shiftOpen" class="absolute inset-0 z-20 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm flex flex-col items-center justify-center text-gray-500 dark:text-gray-400">
          <v-icon size="64" color="grey-lighten-1" class="mb-4">mdi-store-alert</v-icon>
          <p class="text-xl font-black text-gray-400">{{ $t('pos.shift_closed_msg', 'الرجاء فتح وردية للبدء بالبيع') }}</p>
        </div>
        
        <v-row dense>
          <v-col
            v-for="product in filteredProducts"
            :key="product._id"
            cols="6" sm="4" md="3" lg="2" xl="2"
          >
            <v-card
              @click="addToCart(product)"
              :disabled="product.stockQuantity <= 0"
              class="rounded-2xl border border-gray-200 dark:border-gray-700 cursor-pointer hover:border-emerald-300 hover:shadow-lg transition-all group flex flex-col relative h-[180px] p-5"
              elevation="0"
            >
              <!-- Top star icon -->
              <div class="absolute top-3 left-3">
                <v-icon size="small" color="amber-accent-3">mdi-star</v-icon>
              </div>
              
              <!-- 3D Box Icon -->
              <div class="mx-auto mb-3 text-emerald-500 group-hover:scale-110 transition-transform">
                <v-icon size="48">mdi-package-variant-closed</v-icon>
              </div>
              
              <div class="text-center flex-1 flex flex-col justify-end">
                <h3 class="text-sm font-black text-gray-900 dark:text-white leading-tight mb-1">{{ product.nameAr || product.nameEn }}</h3>
                <p class="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">{{ product.category?.nameEn || product.category?.nameAr || 'General' }}</p>
                
                <div class="text-base font-black text-emerald-600 mb-2">{{ product.price.toFixed(2) }} {{ currency }}</div>
                
                <div class="mt-auto flex justify-center">
                  <v-chip
                    size="x-small"
                    :color="product.stockQuantity > 5 ? 'success' : (product.stockQuantity > 0 ? 'warning' : 'error')"
                    class="font-black"
                  >
                    {{ product.stockQuantity > 0 ? product.stockQuantity + ' ' + $t('pos.in_stock', 'في المخزن') : $t('pos.out_of_stock', 'نفذت الكمية') }}
                  </v-chip>
                </div>
              </div>
            </v-card>
          </v-col>
        </v-row>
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
            <td class="py-1">{{ item.nameAr || item.nameEn }}</td>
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
    <v-dialog v-model="showAddCustomerModal" max-width="500">
      <v-card class="rounded-xl">
        <v-card-title class="bg-gray-50 dark:bg-gray-900/50 flex justify-between items-center py-4 border-b border-gray-100 dark:border-gray-700">
          <span class="text-lg font-black">{{ $t('pos.add_customer_title', 'إضافة عميل جديد') }}</span>
          <v-btn icon="mdi-close" variant="text" @click="showAddCustomerModal = false"></v-btn>
        </v-card-title>
        <v-card-text class="pt-6">
          <form @submit.prevent="quickAddCustomer" class="space-y-4">
            <v-text-field
              v-model="customerForm.name"
              :label="$t('crm.full_name', 'الاسم الكامل')"
              required
              variant="outlined"
            ></v-text-field>
            <div class="grid grid-cols-2 gap-4">
              <v-text-field
                v-model="customerForm.phone"
                :label="$t('crm.phone', 'رقم الهاتف')"
                variant="outlined"
              ></v-text-field>
              <v-text-field
                v-model="customerForm.email"
                type="email"
                :label="$t('crm.email', 'البريد الإلكتروني')"
                variant="outlined"
              ></v-text-field>
            </div>
          </form>
        </v-card-text>
        <v-card-actions class="p-4 pt-0">
          <v-spacer></v-spacer>
          <v-btn variant="text" @click="showAddCustomerModal = false" class="font-bold">
            {{ $t('crm.cancel', 'إلغاء') }}
          </v-btn>
          <v-btn color="success" variant="flat" @click="quickAddCustomer" class="font-black px-6">
            {{ $t('crm.save_customer', 'حفظ العميل') }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'

// REMOVED layout: false so it embeds in dashboard
definePageMeta({ 
  middleware: ['auth', 'module-guard'],
  requiredModule: 'pos'
})

const { $api } = useNuxtApp()
const route = useRoute()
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
    (p.nameAr && p.nameAr.toLowerCase().includes(q)) || 
    (p.nameEn && p.nameEn.toLowerCase().includes(q)) || 
    (p.sku && p.sku.toLowerCase().includes(q)) || 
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
    products.value = await $api('/restaurant/menu')
    // Transform menu items to match POS product structure
    products.value = products.value.map(p => ({
      _id: p._id,
      nameEn: p.nameEn,
      nameAr: p.nameAr,
      barcode: p.barcode || '',
      price: p.price,
      stockQuantity: 999, // Restaurant items don't have stock quantity in POS view usually
      category: p.category
    }))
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
    existing.totalPrice = existing.quantity * existing.price
  } else {
    cart.value.push({
      productId: product._id,
      nameEn: product.nameEn,
      nameAr: product.nameAr,
      price: product.price,
      quantity: 1,
      totalPrice: product.price,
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
  item.totalPrice = item.quantity * item.price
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
    item.totalPrice = item.quantity * item.price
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
    // For restaurant, we post to /restaurant/orders
    const orderType = route.query.tableId ? 'Dine-In' : 'Takeaway';
    const payload = {
      orderType,
      tableId: route.query.tableId || null,
      customerName: 'Walk-in Customer',
      items: cart.value.map(i => ({
        menuItemId: i.productId,
        nameEn: i.nameEn,
        nameAr: i.nameAr,
        quantity: i.quantity,
        price: i.price,
        notes: ''
      })),
      paymentMethod: paymentMethod.value,
      customerId: selectedCustomer.value
    }
    
    lastOrder.value = await $api('/restaurant/orders', {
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
