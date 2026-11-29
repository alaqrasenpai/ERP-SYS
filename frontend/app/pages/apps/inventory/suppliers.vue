<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 sm:p-8">
    <div class="max-w-7xl mx-auto space-y-6">
      <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <h2 class="text-2xl font-black text-gray-900 dark:text-white tracking-tight truncate">{{ $t('suppliers.title') }}</h2>
        <div class="flex flex-row flex-nowrap gap-2 w-full lg:w-auto overflow-x-auto pb-2 lg:pb-0 shrink-0">
          <v-btn
            @click="openAddModal"
            color="indigo-darken-1"
            prepend-icon="mdi-plus"
            class="text-none font-bold shadow-lg shadow-indigo-200"
            rounded="xl"
            height="44"
          >
            {{ $t('suppliers.add_supplier') }}
          </v-btn>
        </div>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <v-card class="rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm flex items-center p-4" elevation="0">
          <div class="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center me-4">
            <v-icon>mdi-truck</v-icon>
          </div>
          <div>
            <p class="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase">{{ $t('suppliers.total_suppliers') }}</p>
            <p class="text-2xl font-black text-gray-900 dark:text-white">{{ suppliers.length }}</p>
          </div>
        </v-card>
        <v-card class="rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm flex items-center p-4" elevation="0">
          <div class="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center me-4">
            <v-icon>mdi-cash-multiple</v-icon>
          </div>
          <div>
            <p class="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase">{{ $t('suppliers.total_payable') }}</p>
            <p class="text-2xl font-black text-red-600">${{ totalPayable.toFixed(2) }}</p>
          </div>
        </v-card>
      </div>

      <!-- Search -->
      <v-card class="p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700" elevation="0">
        <v-text-field
          v-model="searchQuery"
          :placeholder="$t('suppliers.search_placeholder')"
          prepend-inner-icon="mdi-magnify"
          variant="outlined"
          density="comfortable"
          hide-details
          class="bg-gray-50 dark:bg-gray-900 rounded-xl"
        ></v-text-field>
      </v-card>

      <!-- Suppliers Grid -->
      <div v-if="loading" class="flex justify-center p-12">
        <v-progress-circular indeterminate color="indigo-darken-1" size="40"></v-progress-circular>
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <v-card
          v-for="supplier in filteredSuppliers"
          :key="supplier._id"
          class="rounded-2xl border border-gray-100 dark:border-gray-700 p-6 flex flex-col h-full hover:border-indigo-300 hover:shadow-lg transition-all"
          elevation="0"
        >
          <div class="flex justify-between items-start mb-4">
            <div class="flex items-center gap-3">
              <v-avatar color="indigo-lighten-4" size="48" class="text-indigo-darken-2 font-black text-xl rounded-xl">
                {{ supplier.name.charAt(0) }}
              </v-avatar>
              <div>
                <h3 class="font-bold text-gray-900 dark:text-white text-lg leading-tight">{{ supplier.name }}</h3>
                <p class="text-sm text-gray-500 dark:text-gray-400 font-medium">{{ supplier.contactPerson || $t('suppliers.no_contact') }}</p>
              </div>
            </div>
            <v-btn
              @click="openEditModal(supplier)"
              icon="mdi-pencil"
              variant="text"
              color="indigo"
              size="small"
            ></v-btn>
          </div>
          
          <div class="space-y-2 mb-6 pt-2 border-t border-gray-100 dark:border-gray-700 flex-1">
            <p class="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
              <v-icon size="small" color="grey">mdi-phone</v-icon>
              {{ supplier.phone || $t('suppliers.n_a') }}
            </p>
            <p class="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
              <v-icon size="small" color="grey">mdi-email</v-icon>
              {{ supplier.email || $t('suppliers.n_a') }}
            </p>
            <p class="text-sm text-gray-600 dark:text-gray-400 flex items-start gap-2">
              <v-icon size="small" color="grey" class="mt-0.5">mdi-map-marker</v-icon>
              <span class="truncate">{{ supplier.address || $t('suppliers.n_a') }}</span>
            </p>
          </div>

          <div class="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4 border border-gray-100 dark:border-gray-700 flex justify-between items-center mt-auto">
            <div>
              <p class="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase">{{ $t('suppliers.balance_due') }}</p>
              <p class="text-xl font-black" :class="supplier.balanceDue > 0 ? 'text-red-600' : 'text-emerald-600'">
                ${{ supplier.balanceDue.toFixed(2) }}
              </p>
            </div>
            <v-btn
              v-if="supplier.balanceDue > 0"
              @click="openPayModal(supplier)"
              variant="outlined"
              color="grey-darken-1"
              class="text-none font-bold bg-white dark:bg-gray-800"
              size="small"
              rounded="lg"
            >
              {{ $t('suppliers.make_payment') }}
            </v-btn>
          </div>
        </v-card>
        
        <div v-if="filteredSuppliers.length === 0" class="col-span-full bg-white dark:bg-gray-800 p-8 text-center rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm text-gray-500 dark:text-gray-400 font-bold">
          {{ $t('suppliers.no_suppliers_found') }}
        </div>
      </div>

      <!-- Supplier Add/Edit Modal -->
      <v-dialog v-model="showModal" max-width="500" scrollable>
        <v-card class="rounded-2xl border border-gray-100 dark:border-gray-700">
          <v-card-title class="bg-gray-50 dark:bg-gray-900 px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
            <span class="text-lg font-bold text-gray-900 dark:text-white">{{ isEditing ? $t('suppliers.edit_supplier') : $t('suppliers.add_supplier') }}</span>
            <v-btn icon="mdi-close" variant="text" size="small" @click="showModal = false"></v-btn>
          </v-card-title>
          
          <v-card-text class="p-6" style="max-height: 70vh;">
            <v-form @submit.prevent="saveSupplier" class="space-y-4 pt-2">
              <v-text-field
                v-model="form.name"
                :label="$t('suppliers.company_name')"
                required
                variant="outlined"
                density="comfortable"
              ></v-text-field>
              
              <v-text-field
                v-model="form.contactPerson"
                :label="$t('suppliers.contact_person')"
                variant="outlined"
                density="comfortable"
              ></v-text-field>
              
              <div class="grid grid-cols-2 gap-4">
                <v-text-field
                  v-model="form.phone"
                  :label="$t('suppliers.phone')"
                  variant="outlined"
                  density="comfortable"
                ></v-text-field>
                <v-text-field
                  v-model="form.email"
                  :label="$t('suppliers.email')"
                  type="email"
                  variant="outlined"
                  density="comfortable"
                ></v-text-field>
              </div>
              
              <v-textarea
                v-model="form.address"
                :label="$t('suppliers.address')"
                rows="2"
                variant="outlined"
                density="comfortable"
              ></v-textarea>
              
              <div class="pt-4 flex justify-end gap-3 mt-4">
                <v-btn variant="outlined" color="grey-darken-1" @click="showModal = false" class="text-none font-bold">
                  {{ $t('suppliers.cancel') }}
                </v-btn>
                <v-btn type="submit" color="indigo-darken-1" variant="flat" class="text-none font-bold">
                  {{ $t('suppliers.save_supplier') }}
                </v-btn>
              </div>
            </v-form>
          </v-card-text>
        </v-card>
      </v-dialog>

      <!-- Pay Balance Modal -->
      <v-dialog v-model="showPayModal" max-width="400">
        <v-card class="rounded-2xl border border-gray-100 dark:border-gray-700">
          <v-card-title class="bg-gray-50 dark:bg-gray-900 px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
            <span class="text-lg font-bold text-gray-900 dark:text-white">{{ $t('suppliers.make_payment') }}</span>
            <v-btn icon="mdi-close" variant="text" size="small" @click="showPayModal = false"></v-btn>
          </v-card-title>
          
          <v-card-text class="p-6">
            <div class="mb-6 text-center">
              <p class="text-sm text-gray-500 dark:text-gray-400 font-bold uppercase">{{ activeSupplier?.name }}</p>
              <p class="text-4xl font-black text-red-600 my-2">${{ activeSupplier?.balanceDue.toFixed(2) }}</p>
              <p class="text-xs text-gray-400 mt-1 font-bold">{{ $t('suppliers.current_balance_due') }}</p>
            </div>
            
            <v-form @submit.prevent="submitPayment" class="space-y-4">
              <v-text-field
                v-model="payForm.amount"
                type="number"
                step="0.01"
                min="0.01"
                :max="activeSupplier?.balanceDue"
                :label="$t('suppliers.payment_amount')"
                required
                variant="outlined"
                density="comfortable"
                class="text-center font-bold text-lg"
              ></v-text-field>
              
              <v-text-field
                v-model="payForm.notes"
                :label="$t('suppliers.notes_reference')"
                :placeholder="$t('suppliers.e_g_wire_transfer')"
                variant="outlined"
                density="comfortable"
              ></v-text-field>
              
              <div class="pt-2">
                <v-btn
                  type="submit"
                  color="emerald-darken-1"
                  variant="flat"
                  block
                  class="text-none font-bold rounded-xl h-[48px]"
                >
                  {{ $t('suppliers.submit_payment') }}
                </v-btn>
              </div>
            </v-form>
          </v-card-text>
        </v-card>
      </v-dialog>
    </div>
  </div>
</template>

<script setup>
useHead({ title: 'Suppliers' })

import { ref, computed, onMounted } from 'vue'

definePageMeta({ 
  layout: 'app-layout',
  middleware: ['auth', 'module-guard'],
  requiredModule: 'inventory'
})

const { $api } = useNuxtApp()
const suppliers = ref([])
const loading = ref(true)
const searchQuery = ref('')

const showModal = ref(false)
const isEditing = ref(false)
const editingId = ref(null)
const form = ref({ name: '', contactPerson: '', phone: '', email: '', address: '' })

const showPayModal = ref(false)
const activeSupplier = ref(null)
const payForm = ref({ amount: '', notes: '' })

const fetchSuppliers = async () => {
  loading.value = true
  try {
    suppliers.value = await $api('/suppliers')
  } catch (error) {
    alert('Failed to load suppliers')
  } finally {
    loading.value = false
  }
}

const filteredSuppliers = computed(() => {
  if (!searchQuery.value) return suppliers.value
  const q = searchQuery.value.toLowerCase()
  return suppliers.value.filter(s => 
    s.name.toLowerCase().includes(q) || 
    (s.contactPerson && s.contactPerson.toLowerCase().includes(q))
  )
})

const totalPayable = computed(() => suppliers.value.reduce((sum, s) => sum + s.balanceDue, 0))

const openAddModal = () => {
  isEditing.value = false
  editingId.value = null
  form.value = { name: '', contactPerson: '', phone: '', email: '', address: '' }
  showModal.value = true
}

const openEditModal = (supplier) => {
  isEditing.value = true
  editingId.value = supplier._id
  form.value = { 
    name: supplier.name, 
    contactPerson: supplier.contactPerson, 
    phone: supplier.phone, 
    email: supplier.email, 
    address: supplier.address 
  }
  showModal.value = true
}

const saveSupplier = async () => {
  try {
    if (isEditing.value) {
      await $api(`/suppliers/${editingId.value}`, {
        method: 'PUT',
        body: form.value
      })
    } else {
      await $api('/suppliers', {
        method: 'POST',
        body: form.value
      })
    }
    showModal.value = false
    fetchSuppliers()
  } catch (error) {
    alert('Failed to save supplier')
  }
}

const openPayModal = (supplier) => {
  activeSupplier.value = supplier
  payForm.value = { amount: supplier.balanceDue, notes: '' }
  showPayModal.value = true
}

const submitPayment = async () => {
  try {
    await $api(`/suppliers/${activeSupplier.value._id}/pay`, {
      method: 'POST',
      body: payForm.value
    })
    showPayModal.value = false
    fetchSuppliers()
    alert(useNuxtApp().$i18n.t('suppliers.payment_success'))
  } catch (error) {
    alert(useNuxtApp().$i18n.t('suppliers.failed_payment'))
  }
}

onMounted(fetchSuppliers)
</script>
