<template>
  <div class="min-h-screen bg-[#FAFAFA] p-4 sm:p-8 font-sans dir-rtl">
    <div class="max-w-7xl mx-auto space-y-6">
      
      <!-- Top Header Area -->
      <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <!-- Title and Subtitle -->
        <div class="flex items-baseline gap-3 shrink-0 overflow-hidden">
          <h2 class="text-2xl font-black text-gray-900 dark:text-white tracking-tight truncate">{{ $t('checks.title', 'إدارة الشيكات') }}</h2>
          <p class="text-xs font-bold text-gray-400 truncate hidden sm:block">{{ $t('checks.description', 'متابعة الشيكات المستحقة، المحصلة، والمرتجعة') }}</p>
        </div>
        
        <!-- Stats Badges -->
        <div class="flex flex-row flex-nowrap gap-2 w-full lg:w-auto overflow-x-auto pb-2 lg:pb-0 shrink-0">
          <v-chip color="success" variant="tonal" class="flex-none font-black">
            <span class="text-[10px] font-black uppercase tracking-wider opacity-80 me-2">{{ $t('checks.collected_total', 'إجمالي المحصل') }}</span>
            <span class="text-base font-black">{{ collectedTotal.toFixed(2) }} ريال</span>
          </v-chip>
          <v-chip color="warning" variant="tonal" class="flex-none font-black">
            <span class="text-[10px] font-black uppercase tracking-wider opacity-80 me-2">{{ $t('checks.pending_checks', 'شيكات تحت التحصيل') }}</span>
            <span class="text-base font-black">{{ pendingCount }}</span>
          </v-chip>
          <v-chip color="error" variant="tonal" class="flex-none font-black">
            <span class="text-[10px] font-black uppercase tracking-wider opacity-80 me-2">{{ $t('checks.bounced_count', 'شيكات مرتجعة') }}</span>
            <span class="text-base font-black">{{ bouncedCount }}</span>
          </v-chip>
        </div>
      </div>

      <!-- Main Card with Table -->
      <v-card rounded="xl" variant="outlined" class="overflow-hidden flex flex-col">
        
        <div v-if="loading" class="flex justify-center p-12">
          <v-progress-circular indeterminate color="success" size="40" />
        </div>

        <div v-else class="flex-1 overflow-x-auto">
          <v-table hover class="w-full text-sm text-center">
            <thead class="text-xs text-gray-500 dark:text-gray-400 font-bold bg-gray-50 dark:bg-gray-900/50 border-b border-gray-100 dark:border-gray-700">
              <tr>
                <th scope="col" class="px-6 py-5">{{ $t('checks.customer_name') }}</th>
                <th scope="col" class="px-6 py-5">{{ $t('checks.total_amount') }}</th>
                <th scope="col" class="px-6 py-5">{{ $t('checks.check_number') }}</th>
                <th scope="col" class="px-6 py-5">{{ $t('checks.bank') }}</th>
                <th scope="col" class="px-6 py-5">{{ $t('checks.reference') }}</th>
                <th scope="col" class="px-6 py-5">{{ $t('checks.due_date') }}</th>
                <th scope="col" class="px-6 py-5">{{ $t('checks.status') }}</th>
                <th scope="col" class="px-6 py-5">{{ $t('checks.actions') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="check in checks" :key="check._id" class="border-b border-gray-50 hover:bg-gray-50 dark:bg-gray-900/30 transition-colors">
                <td class="px-6 py-5 font-black text-gray-900 dark:text-white">
                  {{ check.customerId?.name || $t('checks.unknown_customer', 'عميل غير معروف') }}
                </td>
                <td class="px-6 py-5 font-black text-emerald-600">
                  {{ check.amount.toFixed(2) }} ريال
                </td>
                <td class="px-6 py-5 font-bold text-gray-600 dark:text-gray-400">
                  {{ check.checkNumber }}
                </td>
                <td class="px-6 py-5 font-bold text-gray-600 dark:text-gray-400">
                  {{ check.bankName }}
                </td>
                <td class="px-6 py-5 text-xs font-bold text-gray-400">
                  {{ check.orderId?.orderNumber || $t('checks.manual', 'يدوي') }}
                </td>
                <td class="px-6 py-5 font-bold" :class="isOverdue(check.dueDate) && check.status === 'Pending' ? 'text-rose-500' : 'text-gray-600 dark:text-gray-400'">
                  {{ new Date(check.dueDate).toLocaleDateString() }}
                </td>
                <td class="px-6 py-5">
                  <v-chip v-if="check.status === 'Pending'" color="warning" variant="tonal" size="small" class="text-[10px] font-black uppercase tracking-wider">{{ $t('checks.pending', 'تحت التحصيل') }}</v-chip>
                  <v-chip v-else-if="check.status === 'Collected'" color="success" variant="tonal" size="small" class="text-[10px] font-black uppercase tracking-wider">{{ $t('checks.collected', 'مُحصل') }}</v-chip>
                  <v-chip v-else color="error" variant="tonal" size="small" class="text-[10px] font-black uppercase tracking-wider">{{ $t('checks.bounced', 'مرتجع') }}</v-chip>
                </td>
                <td class="px-6 py-5">
                  <div class="flex items-center justify-center gap-2" v-if="check.status === 'Pending'">
                    <v-btn @click="updateStatus(check._id, 'Collected')" color="success" variant="tonal" size="small" rounded="xl" class="text-xs font-black">
                      {{ $t('checks.mark_collected', 'تحصيل') }}
                    </v-btn>
                    <v-btn @click="updateStatus(check._id, 'Bounced')" color="error" variant="tonal" size="small" rounded="xl" class="text-xs font-black">
                      {{ $t('checks.mark_bounced', 'مرتجع') }}
                    </v-btn>
                  </div>
                  <div v-else class="text-gray-400 font-bold text-xs">-</div>
                </td>
              </tr>
              
              <tr v-if="checks.length === 0">
                <td colspan="8" class="px-6 py-16 text-center">
                  <div class="w-16 h-16 bg-gray-50 dark:bg-gray-900 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-gray-100 dark:border-gray-700">
                    <svg class="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg>
                  </div>
                  <p class="font-black text-gray-400">{{ $t('checks.no_checks', 'لا توجد شيكات مسجلة') }}</p>
                </td>
              </tr>
            </tbody>
          </v-table>
        </div>

        <!-- Pagination -->
        <div class="p-4 border-t border-gray-50 flex items-center justify-start gap-2 bg-white dark:bg-gray-800">
          <v-btn icon variant="outlined" size="small" rounded="full" class="text-gray-400">
            <svg class="w-4 h-4 rtl:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path></svg>
          </v-btn>
          <v-btn icon variant="tonal" size="small" rounded="full" color="success" class="font-black">1</v-btn>
          <v-btn icon variant="outlined" size="small" rounded="full" class="text-gray-400">
            <svg class="w-4 h-4 rtl:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
          </v-btn>
        </div>
      </v-card>
    </div>
  </div>
</template>

<script setup>
useHead({ title: 'إدارة الشيكات' })

import { ref, computed, onMounted } from 'vue'
const { t } = useI18n()

definePageMeta({
  layout: 'app-layout',
  middleware: ['auth']
})

const { $api } = useNuxtApp()
const checks = ref([])
const loading = ref(true)

const pendingCount = computed(() => checks.value.filter(c => c.status === 'Pending').length)
const bouncedCount = computed(() => checks.value.filter(c => c.status === 'Bounced').length)
const collectedTotal = computed(() => checks.value.filter(c => c.status === 'Collected').reduce((acc, c) => acc + c.amount, 0))

const fetchChecks = async () => {
  loading.value = true
  try {
    checks.value = await $api('/finance/checks')
  } catch (error) {
    alert('Failed to load checks')
  } finally {
    loading.value = false
  }
}

const isOverdue = (dateString) => {
  return new Date(dateString) < new Date()
}

const updateStatus = async (checkId, status) => {
  const transStatus = status === 'Collected' ? t('checks.status_collected_msg', 'تم تحصيل الشيك') : t('checks.status_bounced_msg', 'شيك مرتجع')
  if (!confirm(t('checks.confirm_status', `هل أنت متأكد من تغيير حالة الشيك إلى: {status}؟`).replace('{status}', transStatus))) return

  try {
    await $api(`/finance/checks/${checkId}/status`, {
      method: 'POST',
      body: { status }
    })
    await fetchChecks()
  } catch (error) {
    alert('Failed to update status')
  }
}

onMounted(fetchChecks)
</script>

<style scoped>
.font-sans {
  font-family: 'Cairo', 'Inter', sans-serif;
}
</style>
