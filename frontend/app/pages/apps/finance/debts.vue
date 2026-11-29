<template>
  <div class="p-4 lg:p-8 max-w-7xl mx-auto">
    
    <!-- Header -->
    <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 gap-4 mb-8">
      <div>
        <h1 class="text-2xl font-black text-gray-900 dark:text-white tracking-tight">{{ $t('debts.title') }}</h1>
        <p class="text-gray-500 dark:text-gray-400 mt-1 text-sm">{{ $t('debts.subtitle') }}</p>
      </div>
      <div class="flex items-center gap-3">
        <v-chip color="error" variant="tonal" size="large" class="font-bold">
          <svg class="w-5 h-5 opacity-70 me-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          <span class="text-sm font-bold">{{ $t('debts.balance') }}: ${{ totalOutstanding.toFixed(2) }}</span>
        </v-chip>
      </div>
    </div>

    <!-- Data Table -->
    <v-card rounded="xl" variant="outlined" class="overflow-hidden">
      <v-table hover class="w-full text-start">
        <thead>
          <tr class="bg-gray-50 dark:bg-gray-900 border-b border-gray-100 dark:border-gray-700 text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider font-bold">
            <th class="py-4 px-6 text-start">{{ $t('debts.customer') }}</th>
            <th class="py-4 px-6 text-start">{{ $t('debts.phone') }}</th>
            <th class="py-4 px-6 text-start">{{ $t('debts.balance') }}</th>
            <th class="py-4 px-6 text-start">{{ $t('debts.last_updated') }}</th>
            <th class="py-4 px-6 text-end">{{ $t('debts.actions') }}</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
          <tr v-if="loading" class="animate-pulse">
            <td colspan="5" class="py-12 text-center text-gray-400">
              <v-progress-circular indeterminate color="indigo-darken-1" size="32" />
            </td>
          </tr>
          <tr v-else-if="debtors.length === 0">
            <td colspan="5" class="py-12 text-center text-gray-400">{{ $t('debts.no_debts') }}</td>
          </tr>
          <tr v-for="debtor in debtors" :key="debtor._id" class="hover:bg-gray-50 dark:bg-gray-900/50 transition-colors group">
            <td class="py-4 px-6">
              <div class="font-bold text-gray-900 dark:text-white">{{ debtor.name }}</div>
            </td>
            <td class="py-4 px-6 text-gray-600 dark:text-gray-400 font-mono text-sm">
              {{ debtor.phone || '-' }}
            </td>
            <td class="py-4 px-6">
              <div class="font-bold text-red-600">${{ debtor.totalDebt.toFixed(2) }}</div>
            </td>
            <td class="py-4 px-6 text-gray-500 dark:text-gray-400 text-sm">
              {{ new Date(debtor.updatedAt).toLocaleDateString() }}
            </td>
            <td class="py-4 px-6 text-end">
              <div class="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <v-btn @click="openHistory(debtor)" icon variant="text" color="indigo-darken-1" size="small" :title="$t('debts.view_history')">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                </v-btn>
                <v-btn @click="openPayment(debtor)" icon variant="text" color="success" size="small" :title="$t('debts.record_payment')">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                </v-btn>
              </div>
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card>

    <!-- Record Payment Modal -->
    <v-dialog v-model="paymentModalOpen" max-width="500" persistent>
      <v-card rounded="xl">
        <v-card-title class="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
          <span class="text-lg font-black">{{ $t('debts.record_payment') }} - {{ selectedDebtor?.name }}</span>
          <v-btn @click="paymentModalOpen = false" icon variant="text" size="small">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </v-btn>
        </v-card-title>
        <v-card-text>
          <form @submit.prevent="submitPayment" class="space-y-4">
            
            <div class="bg-red-50 p-4 rounded-xl border border-red-100 flex justify-between items-center">
               <span class="text-sm font-bold text-red-700">{{ $t('debts.balance') }}:</span>
               <span class="text-lg font-black text-red-700">${{ selectedDebtor?.totalDebt.toFixed(2) }}</span>
            </div>

            <v-text-field
              v-model="paymentForm.amount"
              type="number"
              :label="$t('debts.payment_amount')"
              step="0.01"
              min="0.01"
              :max="selectedDebtor?.totalDebt"
              required
              variant="outlined"
              density="comfortable"
              color="indigo-darken-1"
              rounded="xl"
            />
            
            <v-select
              v-model="paymentForm.paymentMethod"
              :label="$t('debts.payment_method')"
              :items="[
                { title: 'Cash', value: 'Cash' },
                { title: 'Card', value: 'Card' },
                { title: 'Check', value: 'Check' },
                { title: 'Transfer', value: 'Transfer' }
              ]"
              variant="outlined"
              density="comfortable"
              color="indigo-darken-1"
              rounded="xl"
            />

            <v-textarea
              v-model="paymentForm.notes"
              :label="$t('debts.notes')"
              rows="2"
              variant="outlined"
              density="comfortable"
              color="indigo-darken-1"
              rounded="xl"
            />

            <div class="pt-2 flex justify-end gap-3">
              <v-btn @click="paymentModalOpen = false" variant="tonal" color="grey" rounded="xl" class="font-bold">
                {{ $t('general.cancel') }}
              </v-btn>
              <v-btn type="submit" :disabled="submitting" :loading="submitting" color="success" rounded="xl" class="font-bold">
                {{ $t('general.save') }}
              </v-btn>
            </div>
          </form>
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- History Modal -->
    <v-dialog v-model="historyModalOpen" max-width="800">
      <v-card rounded="xl" class="overflow-hidden flex flex-col max-h-[85vh]">
        <v-card-title class="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900">
          <div>
             <h3 class="text-lg font-black">{{ $t('debts.history_title') }}</h3>
             <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ selectedDebtor?.name }}</p>
          </div>
          <v-btn @click="historyModalOpen = false" icon variant="flat" size="small" rounded="full" class="shadow-sm">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </v-btn>
        </v-card-title>
        
        <v-card-text class="flex-1 overflow-y-auto p-6">
           <div v-if="historyLoading" class="text-center py-8 text-gray-400">
             <v-progress-circular indeterminate color="indigo-darken-1" size="32" />
           </div>
           <div v-else-if="historyLogs.length === 0" class="text-center py-8 text-gray-400">No records found.</div>
           
           <div v-else class="space-y-4">
              <v-card v-for="log in historyLogs" :key="log._id" variant="flat" rounded="xl" class="p-4 flex items-center justify-between" :class="log.type === 'payment' ? 'bg-emerald-50 border border-emerald-100' : 'bg-red-50 border border-red-100'">
                 <div class="flex items-center gap-4">
                    <v-avatar :color="log.type === 'payment' ? 'success' : 'error'" variant="tonal" size="40">
                       <svg v-if="log.type === 'payment'" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                       <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
                    </v-avatar>
                    <div>
                       <div class="font-bold text-gray-900 dark:text-white">{{ log.type === 'payment' ? $t('debts.payment') : $t('debts.charge') }}</div>
                       <div class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{{ new Date(log.date).toLocaleString() }}</div>
                       <div v-if="log.notes" class="text-sm text-gray-600 dark:text-gray-400 mt-1 italic">{{ log.notes }}</div>
                       <div v-if="log.orderId" class="text-sm text-indigo-600 mt-1 font-mono">Order: {{ log.orderId.orderNumber }}</div>
                    </div>
                 </div>
                 <div class="text-end">
                    <div class="font-black text-lg" :class="log.type === 'payment' ? 'text-emerald-600' : 'text-red-600'">
                       {{ log.type === 'payment' ? '-' : '+' }}${{ log.amount.toFixed(2) }}
                    </div>
                    <div class="text-xs text-gray-500 dark:text-gray-400 font-bold mt-1 uppercase">{{ log.paymentMethod }}</div>
                 </div>
              </v-card>
           </div>
        </v-card-text>
      </v-card>
    </v-dialog>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

definePageMeta({
  layout: 'app-layout',
  middleware: ['auth']
})

const { $api } = useNuxtApp()
const debtors = ref([])
const loading = ref(true)

const paymentModalOpen = ref(false)
const selectedDebtor = ref(null)
const submitting = ref(false)
const paymentForm = ref({
  amount: 0,
  paymentMethod: 'Cash',
  notes: ''
})

const historyModalOpen = ref(false)
const historyLoading = ref(false)
const historyLogs = ref([])

onMounted(() => {
  fetchDebtors()
})

const fetchDebtors = async () => {
  loading.value = true
  try {
    const res = await $api('/customers')
    // Filter out customers with 0 or negative debt
    debtors.value = res.filter(c => (c.totalDebt || 0) > 0)
  } catch (error) {
    console.error('Error fetching debtors:', error)
  } finally {
    loading.value = false
  }
}

const totalOutstanding = computed(() => {
  return debtors.value.reduce((sum, d) => sum + (d.totalDebt || 0), 0)
})

const openPayment = (debtor) => {
  selectedDebtor.value = debtor
  paymentForm.value = {
    amount: debtor.totalDebt,
    paymentMethod: 'Cash',
    notes: ''
  }
  paymentModalOpen.value = true
}

const submitPayment = async () => {
  if (!selectedDebtor.value || paymentForm.value.amount <= 0) return
  submitting.value = true
  try {
    await $api.post('/customers/debt-adjust', {
      customerId: selectedDebtor.value._id,
      type: 'payment',
      amount: paymentForm.value.amount,
      paymentMethod: paymentForm.value.paymentMethod,
      notes: paymentForm.value.notes
    })
    paymentModalOpen.value = false
    await fetchDebtors()
  } catch (error) {
    console.error('Error recording payment:', error)
    alert('Error recording payment')
  } finally {
    submitting.value = false
  }
}

const openHistory = async (debtor) => {
  selectedDebtor.value = debtor
  historyModalOpen.value = true
  historyLoading.value = true
  try {
    const res = await $api(`/customers/${debtor._id}/debt-logs`)
    historyLogs.value = res
  } catch (error) {
    console.error('Error fetching history:', error)
  } finally {
    historyLoading.value = false
  }
}
</script>
