<template>
  <div class="min-h-screen p-4 sm:p-8">
    <div class="max-w-4xl mx-auto space-y-6">
      <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <div>
          <h2 class="text-2xl font-black text-gray-900 dark:text-white tracking-tight truncate">{{ $t('settings.title') }}</h2>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ $t('settings.description') }}</p>
        </div>
        <div class="flex items-center gap-3 mt-4 sm:mt-0 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0">
          <v-btn
            @click="saveSettings"
            color="indigo"
            :loading="saving"
            elevation="0"
            class="text-none font-bold"
            rounded="xl"
          >
            <template v-slot:prepend>
              <svg class="w-4 h-4 me-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"></path></svg>
            </template>
            {{ $t('settings.save_changes') }}
          </v-btn>
        </div>
      </div>

      <div v-if="loading" class="flex justify-center p-12">
        <v-progress-circular indeterminate color="indigo"></v-progress-circular>
      </div>

      <v-card v-else class="rounded-2xl" elevation="0" border>
        <!-- Tabs -->
        <v-tabs
          v-model="activeTab"
          color="indigo"
          class="px-6 border-b"
        >
          <v-tab value="general" class="text-none font-bold">{{ $t('settings.general_branding') }}</v-tab>
          <v-tab value="financial" class="text-none font-bold">{{ $t('settings.financial_settings') }}</v-tab>
          <v-tab value="localization" class="text-none font-bold">{{ $t('settings.localization') }}</v-tab>
          <v-tab value="pos" class="text-none font-bold">{{ $t('settings.pos_configuration') }}</v-tab>
          <v-tab value="qrmenu" class="text-none font-bold">{{ $t('settings.digital_menu') }}</v-tab>
        </v-tabs>

        <div class="p-6">
          <v-window v-model="activeTab">
            <!-- General Tab -->
            <v-window-item value="general">
              <div class="space-y-6">
                <v-text-field
                  v-model="settings.storeName"
                  :label="$t('settings.store_name')"
                  variant="outlined"
                  hide-details
                ></v-text-field>
                
                <v-text-field
                  v-model="settings.logoUrl"
                  :label="$t('settings.logo_url')"
                  placeholder="https://..."
                  variant="outlined"
                  hide-details
                ></v-text-field>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <v-text-field
                    v-model="settings.phone"
                    :label="$t('settings.primary_phone')"
                    variant="outlined"
                    hide-details
                  ></v-text-field>
                  
                  <v-textarea
                    v-model="settings.address"
                    :label="$t('settings.business_address')"
                    rows="2"
                    variant="outlined"
                    hide-details
                  ></v-textarea>
                </div>
              </div>
            </v-window-item>

            <!-- Financial Tab -->
            <v-window-item value="financial">
              <div class="space-y-6">
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <v-select
                    v-model="settings.currency"
                    :label="$t('settings.currency_symbol')"
                    :items="[{title:'USD ($)', value:'$'}, {title:'EUR (€)', value:'€'}, {title:'GBP (£)', value:'£'}, {title:'JOD (JD)', value:'JD'}, {title:'SAR', value:'SAR'}, {title:'AED', value:'AED'}]"
                    item-title="title"
                    item-value="value"
                    variant="outlined"
                    hide-details
                  ></v-select>
                  
                  <v-text-field
                    v-model.number="settings.taxRate"
                    type="number"
                    step="0.1"
                    min="0"
                    :label="$t('settings.default_tax_rate')"
                    variant="outlined"
                    hide-details
                  ></v-text-field>
                  
                  <v-text-field
                    v-model="settings.fiscalYearStart"
                    :label="$t('settings.fiscal_year_start')"
                    placeholder="01-01"
                    variant="outlined"
                    hide-details
                  ></v-text-field>
                </div>
                
                <v-alert
                  type="warning"
                  variant="tonal"
                  class="rounded-xl mt-6"
                >
                  <p class="text-sm font-medium">{{ $t('settings.tax_warning') }}</p>
                </v-alert>
              </div>
            </v-window-item>

            <!-- Localization Tab -->
            <v-window-item value="localization">
              <div class="space-y-6">
                <v-select
                  v-model="settings.defaultLanguage"
                  :label="$t('settings.default_language') || 'Default Language'"
                  :items="[{title:'العربية (Arabic - RTL)', value:'ar'}, {title:'English (LTR)', value:'en'}]"
                  item-title="title"
                  item-value="value"
                  variant="outlined"
                  hide-details
                ></v-select>
                
                <div>
                  <label class="block text-sm font-bold mb-2">{{ $t('settings.allowed_languages') || 'Allowed Languages' }}</label>
                  <div class="space-y-2">
                    <v-checkbox
                      v-model="settings.allowedLanguages"
                      value="ar"
                      label="العربية (Arabic)"
                      color="indigo"
                      hide-details
                      class="mt-0"
                    ></v-checkbox>
                    <v-checkbox
                      v-model="settings.allowedLanguages"
                      value="en"
                      label="English"
                      color="indigo"
                      hide-details
                      class="mt-0"
                    ></v-checkbox>
                  </div>
                </div>
              </div>
            </v-window-item>

            <!-- POS Tab -->
            <v-window-item value="pos">
              <div class="space-y-6">
                <v-textarea
                  v-model="settings.receiptHeader"
                  :label="$t('settings.receipt_header')"
                  :placeholder="$t('settings.receipt_header_placeholder')"
                  rows="2"
                  variant="outlined"
                  hide-details
                ></v-textarea>
                
                <v-textarea
                  v-model="settings.receiptFooter"
                  :label="$t('settings.receipt_footer')"
                  :placeholder="$t('settings.receipt_footer_placeholder')"
                  rows="3"
                  variant="outlined"
                  hide-details
                ></v-textarea>
                
                <v-card class="mt-8 p-6 rounded-xl bg-gray-50 dark:bg-gray-900 border-2 border-dashed border-gray-100 dark:border-gray-700" elevation="0">
                  <h4 class="text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4 text-center">{{ $t('settings.receipt_preview') }}</h4>
                  <v-card class="max-w-xs mx-auto p-4 rounded-b border-t-8 border-gray-800" elevation="1">
                    <div class="font-mono text-xs text-center">
                      <p v-if="settings.storeName" class="font-bold text-base mb-1">{{ settings.storeName }}</p>
                      <p v-if="settings.address" class="text-gray-500 dark:text-gray-400 mb-1">{{ settings.address }}</p>
                      <p v-if="settings.phone" class="text-gray-500 dark:text-gray-400 mb-3">{{ settings.phone }}</p>
                      <p class="mb-4 whitespace-pre-line">{{ settings.receiptHeader }}</p>
                      
                      <div class="border-t border-dashed border-gray-300 dark:border-gray-600 py-2 my-2 flex justify-between">
                        <span>{{ $t('settings.item_a') }}</span>
                        <span>{{ settings.currency }}100.00</span>
                      </div>
                      <div class="border-t border-dashed border-gray-300 dark:border-gray-600 py-2 my-2 flex justify-between font-bold">
                        <span>{{ $t('settings.total_incl') }} {{ settings.taxRate }}{{ $t('settings.tax') }}</span>
                        <span>{{ settings.currency }}115.00</span>
                      </div>
                      
                      <p class="mt-4 whitespace-pre-line text-gray-500 dark:text-gray-400">{{ settings.receiptFooter }}</p>
                    </div>
                  </v-card>
                </v-card>
              </div>
            </v-window-item>

            <!-- QR Menu Tab -->
            <v-window-item value="qrmenu">
              <div class="space-y-6">
                <v-card class="p-8 rounded-xl bg-gray-50 dark:bg-gray-900 flex flex-col items-center" elevation="0" border>
                  <h3 class="text-xl font-black mb-2">{{ $t('settings.digital_menu_title') }}</h3>
                  <p class="text-sm text-gray-500 dark:text-gray-400 text-center mb-6 max-w-md">{{ $t('settings.digital_menu_desc') }}</p>
                  
                  <v-card v-if="publicMenuUrl" class="p-4 rounded-xl mb-6" elevation="1" border>
                    <v-img :src="`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(publicMenuUrl)}`" alt="QR Code" width="192" height="192" />
                  </v-card>
                  
                  <v-text-field
                    v-if="publicMenuUrl"
                    :model-value="publicMenuUrl"
                    readonly
                    variant="outlined"
                    class="w-full max-w-md"
                    hide-details
                  >
                    <template v-slot:append-inner>
                      <v-btn
                        :href="publicMenuUrl"
                        target="_blank"
                        color="grey-lighten-2"
                        variant="flat"
                        class="text-none font-bold ml-2"
                        height="100%"
                      >
                        {{ $t('settings.open_link') }}
                      </v-btn>
                    </template>
                  </v-text-field>
                </v-card>
              </div>
            </v-window-item>

          </v-window>
        </div>
      </v-card>
    </div>
  </div>
</template>

<script setup>
useHead({ title: 'Settings' })

import { ref, onMounted } from 'vue'

definePageMeta({
  layout: 'app-layout',
  middleware: ['auth']
})

const { $api } = useNuxtApp()
const loading = ref(true)
const saving = ref(false)
const activeTab = ref('general')
const publicMenuUrl = ref('')
const { tenantId } = useAuth()

const settings = ref({
  storeName: '',
  logoUrl: '',
  currency: '$',
  taxRate: 15,
  receiptHeader: '',
  receiptFooter: '',
  address: '',
  phone: '',
  fiscalYearStart: '01-01',
  allowedLanguages: ['ar', 'en'],
  defaultLanguage: 'ar'
})

const fetchSettings = async () => {
  loading.value = true
  try {
    const data = await $api('/settings')
    if (data) {
      settings.value = data
    }
  } catch (error) {
    console.error('Failed to load settings', error)
  } finally {
    loading.value = false
  }
}

const saveSettings = async () => {
  saving.value = true
  try {
    const data = await $api('/settings', {
      method: 'PUT',
      body: settings.value
    })
    settings.value = data
    alert(useNuxtApp().$i18n.t('settings.saved_successfully'))
  } catch (error) {
    console.error('Failed to save settings', error)
    alert(useNuxtApp().$i18n.t('settings.failed_save'))
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  fetchSettings()
  if (process.client && tenantId.value) {
    publicMenuUrl.value = `${window.location.origin}/menu/${tenantId.value}`
  }
})
</script>
