<template>
  <div class="min-h-screen bg-[#FAFAFA] p-4 sm:p-8 font-sans dir-rtl">
    <div class="max-w-7xl mx-auto space-y-8">
      
      <!-- Header -->
      <div class="text-center pt-4 pb-2">
        <h2 class="text-3xl font-black text-gray-900 dark:text-white tracking-tight">{{ $t('cash_shifts_page.title', 'إدارة الورديات والقاصة') }}</h2>
        <p class="text-sm font-bold text-gray-400 mt-2">{{ $t('cash_shifts_page.description', 'تتبع المبالغ النقدية وفتح وإغلاق الورديات اليومية') }}</p>
      </div>

      <!-- Main Content Layout -->
      <div class="flex flex-col lg:flex-row gap-8 items-start justify-center">
        
        <!-- Right Column: Shift Details & Actions -->
        <v-card class="w-full lg:w-[400px] rounded-3xl shrink-0" elevation="0" border>
          <div class="p-6 text-center border-b border-gray-50 bg-gray-50 dark:bg-gray-900/50">
            <h3 class="text-base font-black text-gray-900 dark:text-white">{{ $t('cash_shifts_page.shift_details', 'تفاصيل الوردية') }}</h3>
          </div>
          
          <div class="p-6 space-y-6">
            <div v-if="loading" class="flex justify-center p-8">
              <v-progress-circular indeterminate color="success"></v-progress-circular>
            </div>
            
            <template v-else-if="currentOpenShift">
              <!-- Info List -->
              <div class="space-y-4">
                <div class="flex justify-between items-center text-sm">
                  <span class="text-gray-500 dark:text-gray-400 font-bold">{{ $t('cash_shifts_page.identifier', 'المعرف') }}</span>
                  <span class="font-bold text-gray-900 dark:text-white">{{ currentOpenShift._id.substring(0, 12) }}</span>
                </div>
                <div class="flex justify-between items-center text-sm">
                  <span class="text-gray-500 dark:text-gray-400 font-bold">{{ $t('cash_shifts_page.start_time', 'وقت البدء') }}</span>
                  <span class="font-bold text-gray-900 dark:text-white">{{ new Date(currentOpenShift.openedAt).toLocaleString() }}</span>
                </div>
                <div class="flex justify-between items-center text-sm pt-2">
                  <span class="text-gray-500 dark:text-gray-400 font-bold">{{ $t('cash_shifts_page.starting_cash', 'كاش البداية') }}</span>
                  <v-chip color="info" variant="tonal" size="small" class="font-black">
                    {{ currentOpenShift.openingBalance?.toFixed(2) }} {{ useCookie('erp_currency').value || 'SAR' }}
                  </v-chip>
                </div>
                <div class="flex justify-between items-center text-sm pt-2 pb-4 border-b border-gray-100 dark:border-gray-700">
                  <span class="text-gray-500 dark:text-gray-400 font-bold">{{ $t('cash_shifts_page.expected_in_safe', 'المتوقع في القاصة') }}</span>
                  <v-chip color="success" variant="tonal" size="small" class="font-black">
                    {{ currentOpenShift.expectedBalance !== undefined ? currentOpenShift.expectedBalance?.toFixed(2) : currentOpenShift.openingBalance?.toFixed(2) }} {{ useCookie('erp_currency').value || 'SAR' }}
                  </v-chip>
                </div>
              </div>

              <!-- Cash Actions -->
              <div class="grid grid-cols-2 gap-4">
                <v-btn
                  @click="depositCash"
                  variant="outlined"
                  color="info"
                  class="text-none font-black rounded-2xl py-3"
                  height="auto"
                >
                  {{ $t('cash_shifts_page.deposit_cash', 'إيداع نقدي (+)') }}
                </v-btn>
                <v-btn
                  @click="withdrawCash"
                  variant="outlined"
                  color="warning"
                  class="text-none font-black rounded-2xl py-3"
                  height="auto"
                >
                  {{ $t('cash_shifts_page.withdraw_cash', 'سحب نقدي (-)') }}
                </v-btn>
              </div>

              <!-- Closing Section -->
              <div class="pt-6 mt-6 border-t border-gray-100 dark:border-gray-700">
                <h4 class="text-rose-500 font-black text-sm mb-4">{{ $t('cash_shifts_page.z_report', 'تقرير Z-Report') }}</h4>
                
                <v-text-field
                  v-model.number="actualCash"
                  type="number"
                  :label="$t('cash_shifts_page.actual_cash', 'الموجود فعلياً')"
                  :placeholder="$t('cash_shifts_page.count_cash_placeholder', 'قم بعد النقدية وأدخل المبلغ هنا...')"
                  :suffix="useCookie('erp_currency').value || 'SAR'"
                  variant="outlined"
                  density="comfortable"
                  hide-details
                  class="mb-4"
                ></v-text-field>

                <v-btn
                  @click="closeShift"
                  :disabled="actualCash === null || actualCash === ''"
                  color="error"
                  variant="flat"
                  block
                  class="text-none font-black text-base rounded-xl py-4"
                  height="auto"
                >
                  {{ $t('cash_shifts_page.close_current_shift', 'إغلاق الوردية الحالية') }}
                </v-btn>
              </div>
            </template>
            
            <!-- Open Shift State -->
            <template v-else>
              <div class="text-center py-8">
                <div class="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-200 dark:border-gray-700 border-dashed">
                  <svg class="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
                </div>
                <h4 class="text-gray-900 dark:text-white font-black mb-2">{{ $t('cash_shifts_page.no_active_shift', 'لا توجد وردية نشطة') }}</h4>
                <p class="text-xs text-gray-500 dark:text-gray-400 font-bold mb-6">{{ $t('cash_shifts_page.open_shift_to_start', 'الرجاء فتح وردية جديدة للبدء باستقبال الطلبات والمبيعات.') }}</p>
                
                <div class="space-y-4">
                  <v-text-field
                    v-model.number="openingCash"
                    type="number"
                    :label="$t('cash_shifts_page.starting_cash_drawer', 'كاش البداية (الموجود في الدرج)')"
                    :placeholder="$t('cash_shifts_page.example_100', 'مثال: 100')"
                    :suffix="useCookie('erp_currency').value || 'SAR'"
                    variant="outlined"
                    density="comfortable"
                    hide-details
                  ></v-text-field>
                  <v-btn
                    @click="openShift"
                    color="success"
                    variant="flat"
                    block
                    class="text-none font-black text-base rounded-xl py-4"
                    height="auto"
                  >
                    {{ $t('cash_shifts_page.open_new_shift', 'فتح وردية جديدة') }}
                  </v-btn>
                </div>
              </div>
            </template>

          </div>
        </v-card>

        <!-- Left Column: Shift History -->
        <v-card class="flex-1 w-full rounded-3xl" elevation="0" border>
          <div class="p-6 text-center border-b border-gray-50 bg-gray-50 dark:bg-gray-900/50">
            <h3 class="text-base font-black text-gray-900 dark:text-white">{{ $t('cash_shifts_page.shifts_history', 'سجل الورديات') }}</h3>
          </div>
          
          <v-table hover>
            <thead>
              <tr>
                <th class="text-xs font-bold text-gray-400 uppercase">{{ $t('cash_shifts_page.shifts_history', 'سجل الورديات') }}</th>
                <th class="text-xs font-bold text-gray-400 uppercase">{{ $t('cash_shifts_page.end_time', 'وقت الانتهاء') }}</th>
                <th class="text-xs font-bold text-gray-400 uppercase">{{ $t('cash_shifts_page.difference', 'الفرق') }}</th>
                <th class="text-xs font-bold text-gray-400 uppercase">{{ $t('cash_shifts_page.actions', 'الإجراءات') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="shift in closedShifts" :key="shift._id">
                <td>
                  <div class="font-black text-gray-900 dark:text-white">{{ shift._id.substring(0, 10) }}</div>
                  <div class="text-xs text-gray-400 mt-0.5">{{ new Date(shift.openedAt).toLocaleString() }}</div>
                </td>
                <td class="font-bold text-gray-600 dark:text-gray-400">
                  {{ shift.closedAt ? new Date(shift.closedAt).toLocaleString() : '-' }}
                </td>
                <td>
                  <v-chip
                    v-if="shift.closingBalance !== undefined"
                    :color="(shift.closingBalance >= (shift.expectedBalance || shift.openingBalance)) ? 'success' : 'error'"
                    variant="tonal"
                    size="small"
                    class="font-black"
                  >
                    {{ (shift.closingBalance - (shift.expectedBalance || shift.openingBalance)).toFixed(2) }} {{ useCookie('erp_currency').value || 'SAR' }}
                  </v-chip>
                  <span v-else class="text-gray-400 font-bold">-</span>
                </td>
                <td>
                  <v-btn
                    variant="tonal"
                    color="success"
                    size="small"
                    class="text-none font-bold"
                  >
                    {{ $t('cash_shifts_page.view_report', 'عرض التقرير') }}
                  </v-btn>
                </td>
              </tr>
              
              <tr v-if="!loading && closedShifts.length === 0">
                <td colspan="4" class="px-6 py-20 text-center">
                  <div class="w-16 h-16 bg-gray-50 dark:bg-gray-900 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-gray-100 dark:border-gray-700">
                    <svg class="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
                  </div>
                  <p class="font-black text-gray-400">{{ $t('cash_shifts_page.no_data', 'لا توجد بيانات') }}</p>
                </td>
              </tr>
            </tbody>
          </v-table>
          
          <!-- Pagination -->
          <div v-if="closedShifts.length > 0" class="p-4 border-t border-gray-50 flex items-center justify-start gap-2">
            <v-btn icon variant="outlined" size="x-small" color="grey">
              <svg class="w-4 h-4 rtl:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path></svg>
            </v-btn>
            <v-btn icon variant="tonal" size="x-small" color="success" class="font-black">1</v-btn>
            <v-btn icon variant="outlined" size="x-small" color="grey">
              <svg class="w-4 h-4 rtl:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
            </v-btn>
          </div>
        </v-card>

      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n()

useHead({ title: t('cash_shifts_page.title', 'إدارة الورديات والقاصة') })

definePageMeta({
  layout: 'app-layout',
  middleware: ['auth']
})

const { $api } = useNuxtApp()
const loading = ref(true)
const shifts = ref([])

const currentOpenShift = computed(() => shifts.value.find(s => s.status === 'Open'))
const closedShifts = computed(() => shifts.value.filter(s => s.status !== 'Open'))

const openingCash = ref('')
const actualCash = ref('')

const fetchShifts = async () => {
  loading.value = true
  try {
    shifts.value = await $api('/pos/shifts')
  } catch (error) {
    console.error('Failed to load shifts', error)
  } finally {
    loading.value = false
  }
}

const openShift = async () => {
  if (openingCash.value === '') return alert(t('cash_shifts_page.enter_opening_cash', 'الرجاء إدخال كاش البداية'))
  try {
    await $api('/pos/shifts/open', {
      method: 'POST',
      body: { openingBalance: Number(openingCash.value) }
    })
    openingCash.value = ''
    await fetchShifts()
  } catch (error) {
    alert(error.data?.message || 'Failed to open shift')
  }
}

const closeShift = async () => {
  if (actualCash.value === '') return alert(t('cash_shifts_page.enter_actual_cash', 'الرجاء إدخال الكاش الفعلي'))
  if (!currentOpenShift.value) return
  
  try {
    await $api(`/pos/shifts/close/${currentOpenShift.value._id}`, {
      method: 'POST',
      body: { closingBalance: Number(actualCash.value) }
    })
    actualCash.value = ''
    await fetchShifts()
  } catch (error) {
    alert(error.data?.message || 'Failed to close shift')
  }
}

const depositCash = () => {
  const amount = prompt(t('cash_shifts_page.enter_deposit_amount', "أدخل مبلغ الإيداع:"), "0")
  if (!amount || isNaN(Number(amount))) return
  // NOTE: Requires backend implementation to log transactions inside a shift
  // For now, updating expectedBalance if supported, or just showing toast
  alert(t('cash_shifts_page.deposit_success', `تم إضافة ${amount} إيداع نقدي (يتطلب دعم من الواجهة الخلفية)`).replace('{amount}', amount))
}

const withdrawCash = () => {
  const amount = prompt(t('cash_shifts_page.enter_withdraw_amount', "أدخل مبلغ السحب:"), "0")
  if (!amount || isNaN(Number(amount))) return
  alert(t('cash_shifts_page.withdraw_success', `تم سحب ${amount} (يتطلب دعم من الواجهة الخلفية)`).replace('{amount}', amount))
}

onMounted(() => {
  fetchShifts()
})
</script>

<style scoped>
/* To match the font weight from the mockup */
.font-sans {
  font-family: 'Cairo', 'Inter', sans-serif;
}
</style>
