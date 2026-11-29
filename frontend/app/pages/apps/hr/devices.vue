<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 p-4 sm:p-8">
    <div class="max-w-5xl mx-auto space-y-6">

      <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h2 class="text-2xl font-black text-gray-900 dark:text-white tracking-tight truncate">{{ $t('devices.title') }}</h2>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ $t('devices.description') }}</p>
        </div>
        <v-btn color="indigo-darken-1" @click="showModal = true" class="font-bold shadow-lg">
          {{ $t('devices.register_device') }}
        </v-btn>
      </div>

      <div v-if="loading" class="flex justify-center p-12">
        <v-progress-circular indeterminate color="indigo-darken-1" size="40" />
      </div>

      <v-card v-else variant="flat" class="rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
        <v-table hover>
          <thead>
            <tr>
              <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase">{{ $t('devices.device_name') }}</th>
              <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase">{{ $t('devices.serial_number') }}</th>
              <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase">IP Address</th>
              <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase">{{ $t('devices.status') }}</th>
              <th class="text-start text-xs font-black text-gray-500 dark:text-gray-400 uppercase">{{ $t('devices.last_ping') }}</th>
              <th class="text-end text-xs font-black text-gray-500 dark:text-gray-400 uppercase">{{ $t('devices.actions') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="dev in devices" :key="dev._id">
              <td class="text-sm font-bold">{{ dev.deviceName }}</td>
              <td class="text-sm text-gray-500 dark:text-gray-400 font-mono">{{ dev.serialNumber }}</td>
              <td class="text-sm text-gray-500 dark:text-gray-400 font-mono">{{ dev.ipAddress || 'N/A' }}:{{ dev.port || 4370 }}</td>
              <td>
                <v-chip
                  :color="dev.status === 'Online' ? 'success' : 'error'"
                  size="small"
                  variant="tonal"
                  class="font-bold uppercase text-[10px]"
                >
                  {{ dev.status === 'Online' ? $t('devices.online') : (dev.status === 'Offline' ? $t('devices.offline') : dev.status) }}
                </v-chip>
              </td>
              <td class="text-sm text-gray-500 dark:text-gray-400">
                {{ dev.lastPing ? new Date(dev.lastPing).toLocaleString() : $t('devices.never') }}
              </td>
              <td class="text-end">
                <v-btn variant="tonal" color="indigo-darken-1" size="small" class="font-bold me-2" @click="fetchLogs(dev._id)">Fetch Data</v-btn>
                <v-btn variant="tonal" color="error" size="small" class="font-bold" @click="deleteDevice(dev._id)">{{ $t('devices.delete') }}</v-btn>
              </td>
            </tr>
            <tr v-if="devices.length === 0">
              <td colspan="6" class="text-center text-gray-500 dark:text-gray-400 font-bold py-12">{{ $t('devices.no_devices') }}</td>
            </tr>
          </tbody>
        </v-table>
      </v-card>

      <!-- Add Device Modal -->
      <v-dialog v-model="showModal" max-width="480" persistent>
        <v-card class="rounded-2xl overflow-hidden">
          <v-card-title class="flex justify-between items-center bg-gray-50 dark:bg-gray-900 border-b border-gray-100 dark:border-gray-700 px-6 py-4">
            <span class="text-lg font-bold">{{ $t('devices.register_title') }}</span>
            <v-btn icon variant="text" size="small" @click="showModal = false">
              <v-icon>mdi-close</v-icon>
            </v-btn>
          </v-card-title>
          <v-card-text>
            <form @submit.prevent="saveDevice" class="space-y-4 pt-2">
              <v-text-field
                v-model="form.deviceName"
                :label="$t('devices.device_name')"
                :placeholder="$t('devices.name_placeholder')"
                variant="outlined"
                density="comfortable"
                :rules="[v => !!v || 'Required']"
              />
              <div>
                <v-text-field
                  v-model="form.serialNumber"
                  :label="$t('devices.serial_number')"
                  :placeholder="$t('devices.sn_placeholder')"
                  variant="outlined"
                  density="comfortable"
                  class="font-mono"
                  :rules="[v => !!v || 'Required']"
                  :hint="$t('devices.sn_hint')"
                  persistent-hint
                />
              </div>
              <v-text-field
                v-model="form.ipAddress"
                label="IP Address"
                placeholder="192.168.1.201"
                variant="outlined"
                density="comfortable"
                class="font-mono"
                :rules="[v => !!v || 'Required']"
              />
              <v-text-field
                v-model="form.port"
                label="Port"
                placeholder="4370"
                type="number"
                variant="outlined"
                density="comfortable"
                class="font-mono"
                :rules="[v => !!v || 'Required']"
              />
              <div class="flex justify-end gap-3 pt-4">
                <v-btn variant="outlined" @click="showModal = false">{{ $t('devices.cancel') }}</v-btn>
                <v-btn type="submit" color="indigo-darken-1" :loading="saving" :disabled="saving" class="font-bold">
                  {{ saving ? $t('devices.registering') : $t('devices.register_btn') }}
                </v-btn>
              </div>
            </form>
          </v-card-text>
        </v-card>
      </v-dialog>

    </div>
  </div>
</template>

<script setup>
useHead({ title: 'Biometric Devices' })

import { ref, onMounted } from 'vue'

definePageMeta({
  layout: 'app-layout',
  middleware: ['auth']
})

const { $api } = useNuxtApp()

const devices = ref([])
const loading = ref(true)
const showModal = ref(false)
const saving = ref(false)

const form = ref({
  deviceName: '',
  serialNumber: '',
  ipAddress: '',
  port: 4370
})

const fetchDevices = async () => {
  loading.value = true
  try {
    devices.value = await $api('/hr/devices')
  } catch (err) {
    alert(useNuxtApp().$i18n.t('devices.failed_load'))
  } finally {
    loading.value = false
  }
}

const saveDevice = async () => {
  saving.value = true
  try {
    await $api('/hr/devices', {
      method: 'POST',
      body: form.value
    })
    showModal.value = false
    form.value = { deviceName: '', serialNumber: '' }
    await fetchDevices()
  } catch (err) {
    alert(err.response?.data?.message || useNuxtApp().$i18n.t('devices.failed_register'))
  } finally {
    saving.value = false
  }
}

const deleteDevice = async (id) => {
  if (!confirm(useNuxtApp().$i18n.t('devices.delete_confirm'))) return
  try {
    await $api(`/hr/devices/${id}`, { method: 'DELETE' })
    await fetchDevices()
  } catch (err) {
    alert(useNuxtApp().$i18n.t('devices.failed_delete'))
  }
}

const fetchLogs = async (id) => {
  try {
    alert('Fetching data from device... This may take a few seconds.')
    const res = await $api(`/hr/devices/${id}/fetch`, { method: 'POST' })
    alert(`Success: ${res.message}. Added: ${res.addedLogs}, Processed: ${res.processedLogs}`)
  } catch (err) {
    alert(err.response?.data?.message || err.message || 'Failed to fetch data')
  }
}

onMounted(fetchDevices)
</script>
