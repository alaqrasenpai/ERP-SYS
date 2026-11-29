<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 sm:p-8">
    <div class="max-w-7xl mx-auto space-y-6">
      <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <h2 class="text-2xl font-black text-gray-900 dark:text-white tracking-tight truncate">{{ $t('crm.title') }}</h2>
        <div class="flex flex-row flex-nowrap gap-2 w-full lg:w-auto overflow-x-auto pb-2 lg:pb-0 shrink-0">
          <v-btn
            @click="openAddModal"
            color="indigo-darken-1"
            prepend-icon="mdi-account-plus"
            class="text-none font-bold shadow-lg shadow-indigo-200"
            rounded="xl"
            height="44"
          >
            {{ $t('crm.add_customer') }}
          </v-btn>
        </div>
      </div>

      <!-- Search -->
      <v-card class="p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700" elevation="0">
        <v-text-field
          v-model="searchQuery"
          :placeholder="$t('crm.search_placeholder')"
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          density="comfortable"
          hide-details
          class="bg-gray-50 dark:bg-gray-900 rounded-xl"
        ></v-text-field>
      </v-card>

      <!-- Customers Grid -->
      <div v-if="loading" class="flex justify-center p-12">
        <v-progress-circular indeterminate color="indigo-darken-1" size="40"></v-progress-circular>
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <v-card
          v-for="customer in filteredCustomers"
          :key="customer._id"
          class="rounded-2xl border border-gray-100 dark:border-gray-700 p-6 flex flex-col h-full hover:border-indigo-300 hover:shadow-lg transition-all"
          elevation="0"
        >
          <div class="flex justify-between items-start mb-4">
            <div class="flex items-center gap-3">
              <v-avatar color="indigo-lighten-4" size="48" class="text-indigo-darken-2 font-black text-xl">
                {{ customer.name ? customer.name.charAt(0) : '?' }}
              </v-avatar>
              <div>
                <h3 class="font-bold text-gray-900 dark:text-white text-lg leading-tight">{{ customer.name }}</h3>
                <p class="text-sm text-gray-500 dark:text-gray-400">{{ customer.phone || $t('crm.no_phone') }}</p>
              </div>
            </div>
            <v-btn
              @click="openEditModal(customer)"
              icon="mdi-pencil"
              variant="text"
              color="indigo"
              size="small"
            ></v-btn>
          </div>
          
          <div class="space-y-2 mb-6 flex-1">
            <p class="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
              <v-icon size="small" color="grey">mdi-email</v-icon>
              {{ customer.email || $t('crm.no_email') }}
            </p>
            <p class="text-sm text-gray-600 dark:text-gray-400 flex items-start gap-2">
              <v-icon size="small" color="grey" class="mt-0.5">mdi-map-marker</v-icon>
              <span class="truncate">{{ customer.address || $t('crm.no_address') }}</span>
            </p>
          </div>

          <div class="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4 border border-gray-100 dark:border-gray-700 flex justify-between items-center mt-auto">
            <div>
              <p class="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase">{{ $t('crm.outstanding_debt') }}</p>
              <p class="text-xl font-black" :class="(customer.totalDebt || 0) > 0 ? 'text-red-600' : 'text-emerald-600'">
                ${{ (customer.totalDebt || 0).toFixed(2) }}
              </p>
            </div>
            <v-btn
              @click="openDebtModal(customer)"
              variant="outlined"
              color="grey-darken-1"
              class="text-none font-bold bg-white dark:bg-gray-800"
              size="small"
              rounded="lg"
            >
              {{ $t('crm.settle') }}
            </v-btn>
          </div>
        </v-card>
      </div>

      <!-- Customer Add/Edit Modal -->
      <v-dialog v-model="showModal" max-width="500" scrollable>
        <v-card class="rounded-2xl border border-gray-100 dark:border-gray-700">
          <v-card-title class="bg-gray-50 dark:bg-gray-900 px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
            <span class="text-lg font-bold text-gray-900 dark:text-white">{{ isEditing ? $t('crm.edit_customer') : $t('crm.add_customer') }}</span>
            <v-btn icon="mdi-close" variant="text" size="small" @click="showModal = false"></v-btn>
          </v-card-title>
          
          <v-card-text class="p-6" style="max-height: 70vh;">
            <v-form @submit.prevent="saveCustomer" class="space-y-4 pt-2">
              <v-text-field
                v-model="form.name"
                :label="$t('crm.full_name')"
                required
                variant="outlined"
                density="comfortable"
              ></v-text-field>
              
              <div class="grid grid-cols-2 gap-4">
                <v-text-field
                  v-model="form.phone"
                  :label="$t('crm.phone')"
                  variant="outlined"
                  density="comfortable"
                ></v-text-field>
                <v-text-field
                  v-model="form.email"
                  :label="$t('crm.email')"
                  type="email"
                  variant="outlined"
                  density="comfortable"
                ></v-text-field>
              </div>
              
              <v-textarea
                v-model="form.address"
                :label="$t('crm.address')"
                rows="2"
                variant="outlined"
                density="comfortable"
              ></v-textarea>
              
              <div class="pt-4 flex justify-end gap-3 mt-4">
                <v-btn variant="outlined" color="grey-darken-1" @click="showModal = false" class="text-none font-bold">
                  {{ $t('crm.cancel') }}
                </v-btn>
                <v-btn type="submit" color="indigo-darken-1" variant="flat" class="text-none font-bold">
                  {{ $t('crm.save_customer') }}
                </v-btn>
              </div>
            </v-form>
          </v-card-text>
        </v-card>
      </v-dialog>

      <!-- Debt Settlement Modal -->
      <v-dialog v-model="showDebtModal" max-width="700" scrollable>
        <v-card class="rounded-2xl border border-gray-100 dark:border-gray-700">
          <v-card-title class="bg-gray-50 dark:bg-gray-900 px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
            <div>
              <span class="text-lg font-bold text-gray-900 dark:text-white">{{ $t('crm.manage_debt') }} {{ activeCustomer?.name }}</span>
              <p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{{ $t('crm.current_balance') }} <span class="font-bold text-red-600">${{ (activeCustomer?.totalDebt || 0).toFixed(2) }}</span></p>
            </div>
            <v-btn icon="mdi-close" variant="text" size="small" @click="showDebtModal = false"></v-btn>
          </v-card-title>
          
          <v-card-text class="p-0 bg-gray-50 dark:bg-gray-900/30 flex flex-col h-[50vh]">
            <div class="flex-1 overflow-y-auto p-6">
              <h4 class="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase mb-4">{{ $t('crm.ledger_history') }}</h4>
              <div v-if="debtLogs.length === 0" class="text-center p-4 text-gray-500 dark:text-gray-400 text-sm">{{ $t('crm.no_debt_records') }}</div>
              <div class="space-y-3">
                <v-card
                  v-for="log in debtLogs"
                  :key="log._id"
                  class="rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm p-4 flex justify-between items-center"
                  elevation="0"
                >
                  <div>
                    <p class="font-bold text-gray-900 dark:text-white text-sm flex items-center">
                      <span v-if="log.type === 'charge'" class="w-2 h-2 rounded-full bg-red-500 me-2"></span>
                      <span v-else class="w-2 h-2 rounded-full bg-emerald-500 me-2"></span>
                      {{ log.type === 'charge' ? $t('crm.debt_added') : $t('crm.payment_received') }}
                    </p>
                    <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">{{ new Date(log.date).toLocaleString() }} &bull; {{ log.notes || (log.orderId ? `Order ${log.orderId.orderNumber}` : $t('crm.manual_entry')) }}</p>
                    <p class="text-xs font-medium text-gray-500 dark:text-gray-400 mt-0.5">{{ $t('crm.method') }} {{ log.paymentMethod }}</p>
                  </div>
                  <div class="text-end">
                    <span class="font-black text-lg" :class="log.type === 'charge' ? 'text-red-600' : 'text-emerald-600'">
                      {{ log.type === 'charge' ? '+' : '-' }}${{ log.amount.toFixed(2) }}
                    </span>
                  </div>
                </v-card>
              </div>
            </div>

            <div class="p-6 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 shrink-0">
              <v-form @submit.prevent="submitDebtAdjustment" class="space-y-4">
                <div class="grid grid-cols-2 gap-4">
                  <v-select
                    v-model="debtForm.type"
                    :label="$t('crm.transaction_type')"
                    :items="[
                      { title: $t('crm.receive_payment'), value: 'payment' },
                      { title: $t('crm.manual_charge'), value: 'charge' }
                    ]"
                    variant="outlined"
                    density="comfortable"
                  ></v-select>
                  <v-text-field
                    v-model="debtForm.amount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    :label="$t('crm.amount')"
                    required
                    variant="outlined"
                    density="comfortable"
                  ></v-text-field>
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <v-select
                    v-model="debtForm.paymentMethod"
                    :label="$t('crm.payment_method')"
                    :items="[
                      { title: $t('crm.cash'), value: 'Cash' },
                      { title: $t('crm.bank_transfer'), value: 'Card' }
                    ]"
                    variant="outlined"
                    density="comfortable"
                  ></v-select>
                  <v-text-field
                    v-model="debtForm.notes"
                    :label="$t('crm.notes')"
                    :placeholder="$t('crm.notes_placeholder')"
                    required
                    variant="outlined"
                    density="comfortable"
                  ></v-text-field>
                </div>
                
                <div class="flex justify-end pt-2">
                  <v-btn
                    type="submit"
                    :color="debtForm.type === 'payment' ? 'emerald-darken-1' : 'red-darken-1'"
                    variant="flat"
                    block
                    class="text-none font-bold rounded-xl h-[44px]"
                  >
                    {{ debtForm.type === 'payment' ? $t('crm.process_payment') : $t('crm.add_debt_charge') }}
                  </v-btn>
                </div>
              </v-form>
            </div>
          </v-card-text>
        </v-card>
      </v-dialog>
    </div>
  </div>
</template>

<script setup>
useHead({ title: 'Customers' })

import { ref, computed, onMounted } from 'vue'

definePageMeta({
  layout: 'app-layout',
  middleware: ['auth']
})

const { $api } = useNuxtApp()
const customers = ref([])
const loading = ref(true)
const searchQuery = ref('')

const showModal = ref(false)
const isEditing = ref(false)
const editingId = ref(null)
const form = ref({ name: '', phone: '', email: '', address: '' })

const showDebtModal = ref(false)
const activeCustomer = ref(null)
const debtLogs = ref([])
const debtForm = ref({ type: 'payment', amount: '', notes: '', paymentMethod: 'Cash' })

const fetchCustomers = async () => {
  loading.value = true
  try {
    customers.value = await $api('/customers')
  } catch (error) {
    alert('Failed to load customers')
  } finally {
    loading.value = false
  }
}

const filteredCustomers = computed(() => {
  if (!searchQuery.value) return customers.value
  const q = searchQuery.value.toLowerCase()
  return customers.value.filter(c => 
    c.name.toLowerCase().includes(q) || 
    (c.phone && c.phone.includes(q)) || 
    (c.email && c.email.toLowerCase().includes(q))
  )
})

const openAddModal = () => {
  isEditing.value = false
  editingId.value = null
  form.value = { name: '', phone: '', email: '', address: '' }
  showModal.value = true
}

const openEditModal = (customer) => {
  isEditing.value = true
  editingId.value = customer._id
  form.value = { name: customer.name, phone: customer.phone, email: customer.email, address: customer.address }
  showModal.value = true
}

const saveCustomer = async () => {
  try {
    if (isEditing.value) {
      await $api(`/customers/${editingId.value}`, {
        method: 'PUT',
        body: form.value
      })
    } else {
      await $api('/customers', {
        method: 'POST',
        body: form.value
      })
    }
    showModal.value = false
    fetchCustomers()
  } catch (error) {
    alert('Failed to save customer')
  }
}

const fetchDebtLogs = async (customerId) => {
  try {
    debtLogs.value = await $api(`/customers/${customerId}/debt-logs`)
  } catch (error) {
    console.error('Failed to load debt logs')
  }
}

const openDebtModal = (customer) => {
  activeCustomer.value = customer
  debtForm.value = { type: 'payment', amount: '', notes: '', paymentMethod: 'Cash' }
  fetchDebtLogs(customer._id)
  showDebtModal.value = true
}

const submitDebtAdjustment = async () => {
  try {
    await $api('/customers/debt-adjust', {
      method: 'POST',
      body: {
        customerId: activeCustomer.value._id,
        ...debtForm.value
      }
    })
    
    // Refresh
    await fetchCustomers()
    // Update active customer reference from the fresh list
    activeCustomer.value = customers.value.find(c => c._id === activeCustomer.value._id)
    await fetchDebtLogs(activeCustomer.value._id)
    
    debtForm.value = { type: 'payment', amount: '', notes: '', paymentMethod: 'Cash' }
    alert('Debt adjustment processed successfully!')
  } catch (error) {
    alert('Failed to process debt adjustment')
  }
}

onMounted(fetchCustomers)
</script>
