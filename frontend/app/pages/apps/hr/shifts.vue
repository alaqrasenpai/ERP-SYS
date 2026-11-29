<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 sm:p-6 lg:p-8">
    <div class="max-w-7xl mx-auto">
      <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
        <div>
          <h1 class="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">{{ $t('shifts.title') }}</h1>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ $t('shifts.description') }}</p>
        </div>
        <div class="flex flex-row flex-nowrap gap-2 w-full lg:w-auto overflow-x-auto pb-2 lg:pb-0 shrink-0">
          <v-btn
            v-if="activeTab === 'shifts'"
            @click="openShiftModal()"
            color="indigo-darken-1"
            prepend-icon="mdi-plus"
            class="text-none font-bold shadow-lg shadow-indigo-200"
            rounded="xl"
            height="44"
          >
            {{ $t('shifts.add_shift') }}
          </v-btn>
          <v-btn
            v-if="activeTab === 'holidays'"
            @click="openHolidayModal()"
            color="indigo-darken-1"
            prepend-icon="mdi-plus"
            class="text-none font-bold shadow-lg shadow-indigo-200"
            rounded="xl"
            height="44"
          >
            {{ $t('shifts.add_holiday') }}
          </v-btn>
        </div>
      </div>

      <!-- Tabs -->
      <v-tabs v-model="activeTab" color="indigo-darken-1" class="mb-6">
        <v-tab value="shifts" class="text-none font-bold">{{ $t('shifts.working_shifts') }}</v-tab>
        <v-tab value="holidays" class="text-none font-bold">{{ $t('shifts.public_holidays') }}</v-tab>
      </v-tabs>

      <v-window v-model="activeTab">
        <!-- Shifts Tab -->
        <v-window-item value="shifts">
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <v-card v-for="shift in shifts" :key="shift._id" class="rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm p-6 relative" elevation="0">
              <div class="absolute top-6 rtl:left-6 ltr:right-6 rtl:right-auto gap-2 flex">
                <v-btn icon="mdi-pencil" variant="text" color="indigo" size="small" @click="openShiftModal(shift)"></v-btn>
                <v-btn icon="mdi-delete" variant="text" color="error" size="small" @click="deleteShift(shift._id)"></v-btn>
              </div>
              
              <h3 class="text-xl font-bold text-gray-900 dark:text-white">{{ shift.name }}</h3>
              <div class="mt-4 flex items-center text-sm text-gray-600 dark:text-gray-400 font-mono">
                 <v-icon size="small" class="me-2 text-gray-400">mdi-clock-outline</v-icon>
                 {{ shift.startTime }} - {{ shift.endTime }}
              </div>
              <div class="mt-4">
                <span class="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase">{{ $t('shifts.weekends') }}</span>
                <div class="flex flex-wrap gap-2 mt-2">
                  <v-chip
                    v-for="day in ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']"
                    :key="day"
                    :color="shift.weekendDays.includes(day) ? 'error' : 'success'"
                    variant="tonal"
                    size="small"
                    class="font-bold"
                  >
                    {{ $t(`shifts.${day.toLowerCase()}`) }}
                  </v-chip>
                </div>
              </div>
            </v-card>
          </div>
          <v-card v-if="shifts.length === 0" class="text-center py-12 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 mt-4" elevation="0">
            <p class="text-gray-500 dark:text-gray-400 font-bold">{{ $t('hr.no_shifts_available') }}</p>
          </v-card>
        </v-window-item>

        <!-- Holidays Tab -->
        <v-window-item value="holidays">
          <v-card class="rounded-xl border border-gray-100 dark:border-gray-700 overflow-hidden" elevation="0">
            <v-table hover>
              <thead class="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th class="text-start text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('shifts.holiday_name') }}</th>
                  <th class="text-start text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('shifts.dates') }}</th>
                  <th class="text-start text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('shifts.type') }}</th>
                  <th class="text-end text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">{{ $t('shifts.actions') }}</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
                <tr v-for="holiday in holidays" :key="holiday._id">
                  <td class="text-sm font-bold text-gray-900 dark:text-white">{{ holiday.name }}</td>
                  <td class="text-sm text-gray-500 dark:text-gray-400">
                    {{ formatDate(holiday.fromDate) }} - {{ formatDate(holiday.toDate) }}
                  </td>
                  <td>
                    <v-chip v-if="holiday.isRecurringYearly" color="indigo" size="small" variant="tonal" class="font-bold">{{ $t('shifts.yearly') }}</v-chip>
                    <v-chip v-else color="grey" size="small" variant="tonal" class="font-bold">{{ $t('shifts.one_time') }}</v-chip>
                  </td>
                  <td class="text-end text-sm font-medium">
                    <div class="flex items-center justify-end gap-2">
                      <v-btn variant="tonal" color="indigo" size="small" class="font-bold" @click="openHolidayModal(holiday)">{{ $t('shifts.edit') }}</v-btn>
                      <v-btn variant="tonal" color="error" size="small" class="font-bold" @click="deleteHoliday(holiday._id)">{{ $t('shifts.delete') }}</v-btn>
                    </div>
                  </td>
                </tr>
                <tr v-if="holidays.length === 0">
                  <td colspan="4" class="text-center py-8 text-gray-500 dark:text-gray-400 text-sm font-bold">No public holidays found.</td>
                </tr>
              </tbody>
            </v-table>
          </v-card>
        </v-window-item>
      </v-window>

      <!-- Add/Edit Shift Modal -->
      <v-dialog v-model="showShiftModal" max-width="500">
        <v-card class="rounded-2xl">
          <v-card-title class="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900">
            <span class="text-xl font-bold text-gray-900 dark:text-white">{{ shiftForm._id ? $t('shifts.edit_shift') : $t('shifts.create_shift') }}</span>
            <v-btn icon="mdi-close" variant="text" size="small" @click="showShiftModal = false"></v-btn>
          </v-card-title>
          
          <v-card-text class="p-6">
            <v-form @submit.prevent="saveShift" class="space-y-4 pt-2">
              <v-text-field
                v-model="shiftForm.name"
                :label="$t('shifts.shift_name')"
                required
                variant="outlined"
                density="comfortable"
              ></v-text-field>
              
              <div class="grid grid-cols-2 gap-4">
                <v-text-field
                  v-model="shiftForm.startTime"
                  :label="$t('shifts.start_time')"
                  type="time"
                  required
                  variant="outlined"
                  density="comfortable"
                ></v-text-field>
                <v-text-field
                  v-model="shiftForm.endTime"
                  :label="$t('shifts.end_time')"
                  type="time"
                  required
                  variant="outlined"
                  density="comfortable"
                ></v-text-field>
              </div>
              
              <div>
                <label class="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">{{ $t('shifts.weekend_days') }}</label>
                <div class="grid grid-cols-4 gap-2">
                  <div
                    v-for="day in ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']"
                    :key="day"
                    class="flex items-center"
                  >
                    <v-checkbox
                      v-model="shiftForm.weekendDays"
                      :value="day"
                      :label="$t(`shifts.${day.toLowerCase()}`)"
                      color="indigo"
                      density="compact"
                      hide-details
                      class="mt-0 font-bold"
                    ></v-checkbox>
                  </div>
                </div>
              </div>

              <div class="pt-4 flex justify-end gap-3">
                <v-btn variant="outlined" color="grey-darken-1" @click="showShiftModal = false" class="text-none font-bold">
                  {{ $t('shifts.cancel') }}
                </v-btn>
                <v-btn type="submit" color="indigo-darken-1" variant="flat" class="text-none font-bold">
                  {{ $t('shifts.save') }}
                </v-btn>
              </div>
            </v-form>
          </v-card-text>
        </v-card>
      </v-dialog>

      <!-- Add/Edit Holiday Modal -->
      <v-dialog v-model="showHolidayModal" max-width="500">
        <v-card class="rounded-2xl">
          <v-card-title class="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900">
            <span class="text-xl font-bold text-gray-900 dark:text-white">{{ holidayForm._id ? $t('shifts.edit_holiday') : $t('shifts.create_holiday') }}</span>
            <v-btn icon="mdi-close" variant="text" size="small" @click="showHolidayModal = false"></v-btn>
          </v-card-title>
          
          <v-card-text class="p-6">
            <v-form @submit.prevent="saveHoliday" class="space-y-4 pt-2">
              <v-text-field
                v-model="holidayForm.name"
                :label="$t('shifts.holiday_name_req')"
                required
                variant="outlined"
                density="comfortable"
              ></v-text-field>
              
              <div class="grid grid-cols-2 gap-4">
                <v-text-field
                  v-model="holidayForm.fromDate"
                  :label="$t('shifts.from_date')"
                  type="date"
                  required
                  variant="outlined"
                  density="comfortable"
                ></v-text-field>
                <v-text-field
                  v-model="holidayForm.toDate"
                  :label="$t('shifts.to_date')"
                  type="date"
                  required
                  variant="outlined"
                  density="comfortable"
                ></v-text-field>
              </div>
              
              <v-checkbox
                v-model="holidayForm.isRecurringYearly"
                :label="$t('shifts.repeats_yearly')"
                color="indigo"
                density="comfortable"
                hide-details
                class="font-bold"
              ></v-checkbox>

              <div class="pt-4 flex justify-end gap-3">
                <v-btn variant="outlined" color="grey-darken-1" @click="showHolidayModal = false" class="text-none font-bold">
                  {{ $t('shifts.cancel') }}
                </v-btn>
                <v-btn type="submit" color="indigo-darken-1" variant="flat" class="text-none font-bold">
                  {{ $t('shifts.save') }}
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
useHead({ title: 'Shifts' })

import { ref, onMounted } from 'vue'

definePageMeta({ 
  layout: 'app-layout',
  middleware: ['auth', 'module-guard'],
  requiredModule: 'hr'
})

const { $api } = useNuxtApp()
const activeTab = ref('shifts')

const shifts = ref([])
const holidays = ref([])

const showShiftModal = ref(false)
const showHolidayModal = ref(false)

const shiftForm = ref({ name: '', startTime: '', endTime: '', weekendDays: [] })
const holidayForm = ref({ name: '', fromDate: '', toDate: '', isRecurringYearly: false })

const fetchData = async () => {
  shifts.value = await $api('/hr/shifts')
  holidays.value = await $api('/hr/holidays')
}

const formatDate = (d) => {
  if (!d) return ''
  return new Date(d).toISOString().split('T')[0]
}

const openShiftModal = (shift = null) => {
  if (shift) {
    shiftForm.value = { ...shift }
  } else {
    shiftForm.value = { name: '', startTime: '09:00', endTime: '17:00', weekendDays: ['Fri', 'Sat'] }
  }
  showShiftModal.value = true
}

const openHolidayModal = (holiday = null) => {
  if (holiday) {
    holidayForm.value = { 
      ...holiday, 
      fromDate: formatDate(holiday.fromDate),
      toDate: formatDate(holiday.toDate)
    }
  } else {
    holidayForm.value = { name: '', fromDate: '', toDate: '', isRecurringYearly: false }
  }
  showHolidayModal.value = true
}

const saveShift = async () => {
  try {
    const payload = { ...shiftForm.value }
    if (payload._id) {
      await $api(`/hr/shifts/${payload._id}`, { method: 'PUT', body: payload })
    } else {
      await $api('/hr/shifts', { method: 'POST', body: payload })
    }
    showShiftModal.value = false
    fetchData()
  } catch (err) { alert(useNuxtApp().$i18n.t('shifts.error_saving_shift')) }
}

const deleteShift = async (id) => {
  if (!confirm(useNuxtApp().$i18n.t('shifts.delete_shift_prompt'))) return
  await $api(`/hr/shifts/${id}`, { method: 'DELETE' })
  fetchData()
}

const saveHoliday = async () => {
  try {
    const payload = { ...holidayForm.value }
    if (payload._id) {
      await $api(`/hr/holidays/${payload._id}`, { method: 'PUT', body: payload })
    } else {
      await $api('/hr/holidays', { method: 'POST', body: payload })
    }
    showHolidayModal.value = false
    fetchData()
  } catch (err) { alert(useNuxtApp().$i18n.t('shifts.error_saving_holiday')) }
}

const deleteHoliday = async (id) => {
  if (!confirm(useNuxtApp().$i18n.t('shifts.delete_holiday_prompt'))) return
  await $api(`/hr/holidays/${id}`, { method: 'DELETE' })
  fetchData()
}

onMounted(() => {
  fetchData()
})
</script>
