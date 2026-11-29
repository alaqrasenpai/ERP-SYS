<template>
  <v-dialog model-value persistent max-width="800px" scrollable>
    <v-card class="rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
      <div class="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900 flex-shrink-0">
        <h3 class="font-bold text-gray-900 dark:text-white text-lg m-0">{{ $t('leaves.modify_leave_balances') }}</h3>
        <v-btn icon="mdi-close" variant="text" size="small" @click="$emit('close')" color="grey"></v-btn>
      </div>
      
      <v-card-text class="p-6 space-y-6">
        <div>
          <v-select
            v-model="selectedEmployeeId"
            :items="employees"
            item-title="name"
            item-value="_id"
            :label="$t('leaves.select_employee')"
            variant="outlined"
            density="comfortable"
            hide-details
            @update:model-value="loadEmployeeData"
          >
            <template v-slot:item="{ props, item }">
              <v-list-item v-bind="props" :title="`${item.raw.name} - ${item.raw.position}`"></v-list-item>
            </template>
            <template v-slot:selection="{ item }">
              {{ item.raw.name }} - {{ item.raw.position }}
            </template>
          </v-select>
        </div>

        <div v-if="selectedEmployeeId && form" class="space-y-6">
          <div>
            <h4 class="font-bold text-indigo-900 dark:text-indigo-300 mb-4 border-b pb-2">{{ $t('leaves.basic_balances') }}</h4>
            <div class="grid grid-cols-2 gap-4">
              <v-text-field
                v-model.number="form.annualLeaveBalance"
                type="number"
                :label="$t('leaves.annual_balance_days')"
                variant="outlined"
                density="comfortable"
                hide-details
              ></v-text-field>
              <v-text-field
                v-model.number="form.sickLeaveBalance"
                type="number"
                :label="$t('leaves.sick_balance_days')"
                variant="outlined"
                density="comfortable"
                hide-details
              ></v-text-field>
            </div>
          </div>

          <div>
            <div class="flex justify-between items-center border-b pb-2 mb-4">
              <h4 class="font-bold text-indigo-900 dark:text-indigo-300 m-0">{{ $t('leaves.custom_balances') }}</h4>
              <div class="flex gap-2">
                <v-select
                  v-model="newCustomType"
                  :items="availableCustomTypes"
                  item-title="name"
                  item-value="_id"
                  :label="$t('leaves.select_type_to_add')"
                  variant="outlined"
                  density="compact"
                  hide-details
                  class="w-48"
                ></v-select>
                <v-btn
                  color="indigo"
                  variant="tonal"
                  :disabled="!newCustomType"
                  @click="addCustomLeave"
                  height="40"
                  class="rounded-lg font-bold"
                >
                  {{ $t('leaves.add') }}
                </v-btn>
              </div>
            </div>

            <div v-if="form.activeLeaveBalances.length === 0" class="text-sm text-gray-500 dark:text-gray-400 text-center py-4 bg-gray-50 dark:bg-gray-900 rounded-xl border border-dashed border-gray-200 dark:border-gray-700">
              {{ $t('leaves.no_active_custom_leaves') }}
            </div>
            <div v-else class="space-y-3">
              <div v-for="(leave, index) in form.activeLeaveBalances" :key="index" class="flex items-center gap-4 bg-gray-50 dark:bg-gray-900 p-3 rounded-xl border border-gray-100 dark:border-gray-700">
                <div class="flex-1">
                  <span class="font-bold text-gray-700 dark:text-gray-300 block">{{ leave.name }}</span>
                  <span class="text-xs text-gray-500 dark:text-gray-400">{{ $t('leaves.remaining_balance') }}</span>
                </div>
                <div class="w-32">
                  <v-text-field
                    v-model.number="leave.balance"
                    type="number"
                    variant="outlined"
                    density="compact"
                    hide-details
                  ></v-text-field>
                </div>
                <v-btn
                  icon="mdi-delete"
                  variant="text"
                  color="error"
                  size="small"
                  @click="removeCustomLeave(index)"
                ></v-btn>
              </div>
            </div>
          </div>
        </div>
      </v-card-text>
      
      <div class="p-6 bg-gray-50 dark:bg-gray-900 border-t border-gray-100 dark:border-gray-700 flex justify-end gap-3 flex-shrink-0">
        <v-btn
          variant="outlined"
          color="grey-darken-2"
          class="rounded-xl font-bold"
          @click="$emit('close')"
          height="44"
        >
          {{ $t('leaves.cancel') }}
        </v-btn>
        <v-btn
          color="indigo"
          variant="flat"
          class="rounded-xl font-bold text-white"
          :disabled="!selectedEmployeeId || saving"
          :loading="saving"
          @click="saveBalances"
          height="44"
        >
          {{ $t('leaves.save_changes') }}
        </v-btn>
      </div>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  employees: Array,
  leaveTypes: Array
})

const emit = defineEmits(['close', 'saved'])
const { $api } = useNuxtApp()

const selectedEmployeeId = ref('')
const form = ref(null)
const newCustomType = ref('')
const saving = ref(false)

const loadEmployeeData = () => {
  const emp = props.employees.find(e => e._id === selectedEmployeeId.value)
  if (emp) {
    form.value = {
      annualLeaveBalance: emp.annualLeaveBalance || 0,
      sickLeaveBalance: emp.sickLeaveBalance || 0,
      activeLeaveBalances: JSON.parse(JSON.stringify(emp.activeLeaveBalances || []))
    }
  }
}

const availableCustomTypes = computed(() => {
  if (!form.value) return []
  const activeIds = form.value.activeLeaveBalances.map(l => l.leaveTypeId)
  return props.leaveTypes.filter(lt => !activeIds.includes(lt._id))
})

const addCustomLeave = () => {
  const type = props.leaveTypes.find(lt => lt._id === newCustomType.value)
  if (type) {
    form.value.activeLeaveBalances.push({
      leaveTypeId: type._id,
      name: type.name,
      balance: type.defaultBalance || 0
    })
    newCustomType.value = ''
  }
}

const removeCustomLeave = (index) => {
  form.value.activeLeaveBalances.splice(index, 1)
}

const saveBalances = async () => {
  if (!selectedEmployeeId.value) return
  saving.value = true
  try {
    await $api(`/hr/employees/${selectedEmployeeId.value}/leave-balances`, {
      method: 'PUT',
      body: form.value
    })
    emit('saved')
  } catch (error) {
    console.error('Failed to save balances', error)
    alert(useNuxtApp().$i18n.t('leaves.error_saving'))
  } finally {
    saving.value = false
  }
}
</script>
