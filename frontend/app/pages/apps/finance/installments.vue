<template>
  <div class="min-h-screen bg-[#FAFAFA] dark:bg-gray-900 p-4 sm:p-8 font-sans dir-rtl">
    <div class="max-w-7xl mx-auto space-y-6">
      
      <!-- Top Header Area -->
      <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <!-- Title and Subtitle -->
        <div class="flex items-baseline gap-4">
          <h2 class="text-2xl font-black text-gray-900 dark:text-white tracking-tight truncate">{{ $t('installments.title', 'إدارة الأقساط') }}</h2>
          <p class="text-sm font-bold text-gray-400 truncate hidden sm:block">{{ $t('installments.description', 'متابعة مبيعات التقسيط والمبالغ المتبقية') }}</p>
        </div>
        
        <!-- Total Due Badge -->
        <div class="mt-4 sm:mt-0 px-5 py-2.5 bg-blue-50/50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 rounded-full flex items-center font-black text-sm">
          {{ $t('installments.total_due') }} {{ totalRemaining.toFixed(2) }}
        </div>
      </div>

      <!-- Main Card with Tabs and Table -->
      <v-card class="rounded-3xl border border-gray-100 dark:border-gray-700 overflow-hidden flex flex-col" elevation="0">
        
        <!-- Tabs -->
        <v-tabs v-model="activeTab" color="emerald-600" class="border-b border-gray-100 dark:border-gray-700 px-2 pt-2">
          <v-tab value="manage" class="text-none font-black">{{ $t('installments.manage_tabs') }}</v-tab>
          <v-tab value="history" class="text-none font-black">{{ $t('installments.history_tab') }}</v-tab>
        </v-tabs>

        <div v-if="loading" class="flex justify-center p-12">
          <v-progress-circular indeterminate color="emerald-500" size="40"></v-progress-circular>
        </div>

        <v-window v-else v-model="activeTab" class="flex-1">
          <!-- Manage Tab -->
          <v-window-item value="manage">
            <v-table hover class="text-center">
              <thead class="bg-gray-50 dark:bg-gray-900/50">
                <tr>
                  <th class="text-center text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider py-4">{{ $t('installments.customer_name') }}</th>
                  <th class="text-center text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider py-4">{{ $t('installments.total_amount') }}</th>
                  <th class="text-center text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider py-4">{{ $t('installments.paid') }}</th>
                  <th class="text-center text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider py-4">{{ $t('installments.remaining_amount') }}</th>
                  <th class="text-center text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider py-4">{{ $t('installments.due_date') }}</th>
                  <th class="text-center text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider py-4 w-48">{{ $t('installments.progress') }}</th>
                  <th class="text-center text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider py-4">{{ $t('installments.actions') }}</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
                <tr v-for="plan in plans" :key="plan._id">
                  <td class="font-black text-gray-900 dark:text-white py-4">
                    {{ plan.customerId?.name || $t('installments.unknown_customer') }}
                  </td>
                  <td class="font-bold text-gray-600 dark:text-gray-400 py-4">
                    {{ plan.totalAmount.toFixed(2) }} ريال
                  </td>
                  <td class="font-bold text-gray-600 dark:text-gray-400 py-4">
                    {{ Math.max(0, plan.totalAmount - plan.remainingAmount).toFixed(2) }} ريال
                  </td>
                  <td class="font-bold text-gray-600 dark:text-gray-400 py-4">
                    {{ Math.max(0, plan.remainingAmount).toFixed(2) }} ريال
                  </td>
                  <td class="font-bold py-4" :class="isOverdue(getNextDueDateRaw(plan)) ? 'text-rose-500' : 'text-gray-600 dark:text-gray-400'">
                    {{ getNextDueDate(plan) }}
                  </td>
                  <td class="py-4 px-6">
                    <div class="relative w-full h-5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden shadow-inner">
                      <div class="absolute top-0 left-0 h-full bg-blue-500 rounded-full transition-all duration-500"
                           :style="{ width: `${Math.min(100, Math.max(0, Math.round(((plan.totalAmount - Math.max(0, plan.remainingAmount)) / plan.totalAmount) * 100)))}%` }">
                      </div>
                      <span class="absolute inset-0 flex items-center justify-center text-[10px] font-black text-white mix-blend-difference drop-shadow-md">
                        {{ Math.min(100, Math.max(0, Math.round(((plan.totalAmount - Math.max(0, plan.remainingAmount)) / plan.totalAmount) * 100))) }}%
                      </span>
                    </div>
                  </td>
                  <td class="py-4">
                    <v-btn
                      @click="openPaymentModal(plan)"
                      :disabled="plan.remainingAmount <= 0"
                      color="emerald-500"
                      class="text-none font-black text-white"
                      rounded="full"
                      size="small"
                      elevation="0"
                    >
                      {{ $t('installments.pay_installment') }}
                    </v-btn>
                  </td>
                </tr>
                
                <tr v-if="plans.length === 0">
                  <td colspan="7" class="py-16 text-center">
                    <div class="w-16 h-16 bg-gray-50 dark:bg-gray-900 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-gray-100 dark:border-gray-700">
                      <v-icon size="x-large" color="grey-lighten-1">mdi-file-document-outline</v-icon>
                    </div>
                    <p class="font-black text-gray-400">{{ $t('installments.no_plans') }}</p>
                  </td>
                </tr>
              </tbody>
            </v-table>
            
            <!-- Pagination -->
            <div class="p-4 border-t border-gray-100 dark:border-gray-700 flex items-center justify-start gap-2 bg-white dark:bg-gray-800">
              <v-btn icon="mdi-chevron-right" variant="outlined" size="small" color="grey" class="rtl:rotate-180"></v-btn>
              <v-btn variant="flat" color="emerald-50" class="text-emerald-600 font-black" size="small" style="min-width: 32px">1</v-btn>
              <v-btn icon="mdi-chevron-left" variant="outlined" size="small" color="grey" class="rtl:rotate-180"></v-btn>
            </div>
          </v-window-item>

          <!-- History Tab -->
          <v-window-item value="history">
            <div class="p-16 text-center text-gray-400 font-bold">
              <v-icon size="64" color="grey-lighten-2" class="mb-4">mdi-history</v-icon>
              <p>{{ $t('installments.history_dummy') }}</p>
            </div>
          </v-window-item>
        </v-window>
      </v-card>
    </div>

    <!-- Payment Modal -->
    <v-dialog v-model="showPaymentModal" max-width="900" scrollable>
      <v-card class="rounded-3xl shadow-2xl" v-if="selectedPlan">
        <v-card-title class="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900/50">
          <div>
            <h3 class="text-xl font-black text-gray-900 dark:text-white">{{ $t('installments.record_payment') }}</h3>
            <p class="text-sm font-bold text-gray-500 dark:text-gray-400 mt-1">{{ $t('installments.customer') }} {{ selectedPlan.customerId?.name }}</p>
          </div>
          <v-btn icon="mdi-close" variant="outlined" size="small" @click="closePaymentModal" class="border-gray-200 dark:border-gray-700"></v-btn>
        </v-card-title>

        <v-card-text class="p-6 bg-gray-50 dark:bg-gray-900/30" style="max-height: 70vh;">
          <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            <div v-for="(inst, idx) in selectedPlan.installments" :key="inst._id" 
                 class="border-2 rounded-2xl p-4 relative transition-colors flex flex-col h-full bg-white dark:bg-gray-800 shadow-sm hover:border-emerald-200"
                 :class="getInstClass(inst)">
              
              <div class="absolute -top-3 rtl:-right-3 ltr:-left-3 w-8 h-8 font-black text-sm rounded-full flex items-center justify-center border-2 border-white dark:border-gray-800 shadow-sm"
                   :class="inst.status === 'Paid' ? 'bg-emerald-500 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'">
                {{ idx + 1 }}
              </div>
              
              <div class="flex justify-between items-start mb-4">
                <v-chip
                  :color="inst.status === 'Paid' ? 'success' : (isOverdue(inst.dueDate) ? 'error' : 'grey')"
                  size="x-small"
                  variant="tonal"
                  class="font-black uppercase tracking-wider"
                >
                  {{ inst.status === 'Paid' ? $t('installments.status_paid') : (inst.status === 'Pending' ? $t('installments.status_pending') : inst.status) }}
                </v-chip>
              </div>
              
              <h4 class="text-xl font-black text-gray-900 dark:text-white mb-1">{{ inst.amount.toFixed(2) }}</h4>
              <p class="text-xs font-bold mt-1 mb-4 flex items-center gap-1.5" :class="isOverdue(inst.dueDate) && inst.status === 'Pending' ? 'text-rose-500' : 'text-gray-400'">
                <v-icon size="x-small">mdi-calendar-clock</v-icon>
                {{ $t('installments.due_in') }} {{ new Date(inst.dueDate).toLocaleDateString() }}
              </p>
              
              <div class="mt-auto">
                <v-btn
                  v-if="inst.status === 'Pending'"
                  @click="payInstallment(selectedPlan._id, inst._id)"
                  variant="outlined"
                  color="emerald"
                  class="w-full text-none font-black bg-white dark:bg-gray-800"
                  rounded="xl"
                  prepend-icon="mdi-check"
                >
                  {{ $t('installments.confirm_payment') }}
                </v-btn>
                <div v-else class="text-xs text-emerald-600 bg-emerald-50 border border-emerald-100 rounded-xl font-bold py-2.5 text-center flex justify-center items-center gap-1.5">
                  <v-icon size="x-small">mdi-check-circle</v-icon>
                  {{ $t('installments.paid_on') }} {{ new Date(inst.paidDate).toLocaleDateString() }}
                </div>
              </div>
            </div>
          </div>
        </v-card-text>
      </v-card>
    </v-dialog>
    
  </div>
</template>

<script setup>
useHead({ title: 'إدارة الأقساط' })

import { ref, computed, onMounted } from 'vue'
const { t } = useI18n()

definePageMeta({
  layout: 'app-layout',
  middleware: ['auth']
})

const { $api } = useNuxtApp()
const plans = ref([])
const loading = ref(true)
const activeTab = ref('manage')

const showPaymentModal = ref(false)
const selectedPlan = ref(null)

const totalRemaining = computed(() => {
  return plans.value.reduce((sum, plan) => sum + plan.remainingAmount, 0)
})

const fetchPlans = async () => {
  loading.value = true
  try {
    plans.value = await $api('/finance/installments')
  } catch (error) {
    alert('Failed to load installment plans')
  } finally {
    loading.value = false
  }
}

const openPaymentModal = (plan) => {
  selectedPlan.value = plan
  showPaymentModal.value = true
}

const closePaymentModal = () => {
  showPaymentModal.value = false
  selectedPlan.value = null
}

const isOverdue = (dateString) => {
  if (!dateString) return false
  return new Date(dateString) < new Date()
}

const getNextDueDateRaw = (plan) => {
  const pending = plan.installments.find(i => i.status === 'Pending')
  return pending ? pending.dueDate : null
}

const getNextDueDate = (plan) => {
  const raw = getNextDueDateRaw(plan)
  return raw ? new Date(raw).toLocaleDateString() : '-'
}

const getInstClass = (inst) => {
  if (inst.status === 'Paid') return 'border-emerald-100 bg-emerald-50/30'
  if (isOverdue(inst.dueDate)) return 'border-rose-200 bg-rose-50/50'
  return 'border-gray-100 dark:border-gray-700'
}

const payInstallment = async (planId, instId) => {
  if (!confirm(t('installments.confirm_msg', 'هل أنت متأكد من تأكيد استلام هذه الدفعة؟'))) return

  try {
    await $api(`/finance/installments/${planId}/pay/${instId}`, {
      method: 'POST'
    })
    await fetchPlans()
    
    // Update the selected plan in the modal
    const updatedPlan = plans.value.find(p => p._id === planId)
    if (updatedPlan) {
      selectedPlan.value = updatedPlan
    }
    
    // Check if fully paid, close modal
    if (updatedPlan && updatedPlan.remainingAmount <= 0) {
      closePaymentModal()
    }
  } catch (error) {
    alert('Failed to process payment')
  }
}

onMounted(fetchPlans)
</script>

<style scoped>
.font-sans {
  font-family: 'Cairo', 'Inter', sans-serif;
}
</style>
