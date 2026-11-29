<template>
  <div class="p-4 sm:p-8">
    <div class="max-w-7xl mx-auto space-y-6">
      <div class="flex justify-between items-center">
        <div>
          <h2 class="text-2xl font-black text-gray-900 dark:text-white">{{ $t('restaurant.delivery_providers') }}</h2>
          <p class="text-sm text-gray-500 dark:text-gray-400">{{ $t('restaurant.description') }}</p>
        </div>
        <v-btn color="indigo-darken-1" variant="flat" class="text-none font-bold rounded-xl" @click="openModal()">
          <v-icon start>mdi-plus</v-icon>
          {{ $t('restaurant.add_provider') }}
        </v-btn>
      </div>

      <v-card class="rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700" elevation="0">
        <v-data-table
          :headers="[
            { title: $t('restaurant.provider_name_en'), key: 'nameEn' },
            { title: $t('restaurant.provider_name_ar'), key: 'nameAr' },
            { title: $t('restaurant.commission_rate'), key: 'commissionRate' },
            { title: $t('restaurant.account_balance'), key: 'accountBalance' },
            { title: $t('restaurant.status'), key: 'isActive' },
            { title: '', key: 'actions', sortable: false, align: 'end' }
          ]"
          :items="providers"
          :loading="loading"
          hover
          class="bg-transparent"
        >
          <template v-slot:item.nameAr="{ item }">
            <span dir="rtl" class="font-medium">{{ item.nameAr }}</span>
          </template>
          <template v-slot:item.commissionRate="{ item }">
            <span class="font-mono">{{ item.commissionRate }}%</span>
          </template>
          <template v-slot:item.accountBalance="{ item }">
            <span class="font-black" :class="item.accountBalance < 0 ? 'text-red-600' : 'text-green-600'">
              {{ item.accountBalance.toFixed(2) }}
            </span>
          </template>
          <template v-slot:item.isActive="{ item }">
            <v-chip
              :color="item.isActive ? 'green-darken-2' : 'red-darken-2'"
              size="small"
              class="font-bold"
            >
              {{ item.isActive ? $t('restaurant.active') : $t('restaurant.inactive') }}
            </v-chip>
          </template>
          <template v-slot:item.actions="{ item }">
            <v-btn icon="mdi-pencil" variant="text" color="indigo" size="small" @click="editProvider(item)"></v-btn>
          </template>
          <template v-slot:no-data>
            <div class="py-4 text-center text-gray-500 text-sm">
              {{ $t('restaurant.no_recent_activity') }}
            </div>
          </template>
        </v-data-table>
      </v-card>
    </div>

    <!-- Add Provider Modal -->
    <v-dialog v-model="showModal" max-width="500px">
      <v-card class="rounded-2xl shadow-xl">
        <v-card-title class="d-flex justify-space-between align-center px-6 py-4 border-b border-gray-100 bg-gray-50">
          <span class="text-lg font-bold">{{ $t('restaurant.add_provider') }}</span>
          <v-btn icon="mdi-close" variant="text" @click="showModal = false"></v-btn>
        </v-card-title>
        <v-card-text class="pa-6">
          <v-form @submit.prevent="saveProvider" class="space-y-4">
            <v-text-field
              v-model="form.nameAr"
              :label="$t('restaurant.provider_name_ar')"
              variant="outlined"
              density="compact"
              required
              dir="rtl"
            ></v-text-field>
            <v-text-field
              v-model="form.nameEn"
              :label="$t('restaurant.provider_name_en')"
              variant="outlined"
              density="compact"
              required
            ></v-text-field>
            <v-text-field
              v-model="form.commissionRate"
              :label="`${$t('restaurant.commission_rate')} (%)`"
              type="number"
              min="0"
              max="100"
              step="0.1"
              variant="outlined"
              density="compact"
              required
            ></v-text-field>
            <v-checkbox
              v-model="form.isActive"
              :label="$t('restaurant.active')"
              color="indigo"
              density="compact"
              hide-details
            ></v-checkbox>
            <div class="flex justify-end gap-3 pt-4 border-t mt-6">
              <v-btn variant="outlined" color="grey-darken-1" class="rounded-xl" @click="showModal = false">{{ $t('restaurant.cancel') }}</v-btn>
              <v-btn type="submit" color="indigo-darken-1" class="rounded-xl" :loading="saving">{{ $t('restaurant.save') }}</v-btn>
            </div>
          </v-form>
        </v-card-text>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'

definePageMeta({
  layout: 'app-layout'
})

const { t, locale } = useI18n()
const { $api } = useNuxtApp()
const providers = ref([])
const loading = ref(true)

const showModal = ref(false)
const saving = ref(false)
const form = ref({
  nameAr: '',
  nameEn: '',
  commissionRate: 0,
  isActive: true
})

const fetchProviders = async () => {
  loading.value = true
  try {
    const data = await $api('/restaurant/providers')
    providers.value = data
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const openModal = () => {
  form.value = { nameAr: '', nameEn: '', commissionRate: 0, isActive: true }
  showModal.value = true
}

const editProvider = (provider) => {
  form.value = { ...provider }
  showModal.value = true
}

const saveProvider = async () => {
  saving.value = true
  try {
    if (form.value._id) {
      await $api(`/restaurant/providers/${form.value._id}`, {
        method: 'PUT',
        body: form.value
      })
    } else {
      await $api('/restaurant/providers', {
        method: 'POST',
        body: form.value
      })
    }
    showModal.value = false
    fetchProviders()
  } catch (error) {
    alert(error.data?.message || 'Error saving provider')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  fetchProviders()
})
</script>
