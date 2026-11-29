<template>
  <div class="p-4 sm:p-8">
    <div class="max-w-7xl mx-auto space-y-6">
      <div class="flex justify-between items-center">
        <div>
          <h2 class="text-2xl font-black text-gray-900 dark:text-white">{{ $t('restaurant.tables_grid') }}</h2>
          <p class="text-sm text-gray-500 dark:text-gray-400">{{ $t('restaurant.description') }}</p>
        </div>
        <div class="flex space-x-3 rtl:space-x-reverse">
          <v-btn
            to="/apps/restaurant/sections"
            variant="outlined"
            color="grey-darken-1"
            class="font-bold flex items-center gap-2"
            rounded="xl"
          >
            <v-icon start icon="mdi-shape-outline"></v-icon>
            {{ $t('restaurant.sections_management') }}
          </v-btn>
          <v-btn
            @click="openAddModal"
            color="black"
            rounded="xl"
            class="font-bold flex items-center gap-2"
            elevation="2"
          >
            <v-icon start icon="mdi-plus"></v-icon>
            {{ $t('restaurant.add_table') }}
          </v-btn>
        </div>
      </div>

      <v-row v-if="tables.length || loading" dense>
        <v-col
          v-for="table in tables"
          :key="table._id"
          cols="6" sm="4" md="3" lg="2" xl="2"
        >
          <v-card
            @click="openTable(table)"
            class="relative aspect-square rounded-3xl p-4 flex flex-col items-center justify-center transition-all transform hover:-translate-y-1 hover:shadow-lg border-2 group"
            :class="table.status === 'Available' ? 'bg-white dark:bg-gray-800 border-green-100 hover:border-green-300' : 'bg-indigo-50 border-indigo-200 hover:border-indigo-400'"
            elevation="0"
          >
            <div class="absolute top-3 end-3 w-3 h-3 rounded-full"
                 :class="table.status === 'Available' ? 'bg-green-500' : 'bg-indigo-600 animate-pulse'"></div>
            
            <v-icon
              size="48"
              class="mb-2"
              :color="table.status === 'Available' ? 'grey-lighten-1' : 'indigo-darken-1'"
            >
              mdi-account-group-outline
            </v-icon>
            
            <h3 class="text-2xl font-black text-gray-900 dark:text-white">{{ table.tableNumber }}</h3>
            <p class="text-xs font-bold text-gray-500 dark:text-gray-400 mt-1">{{ table.capacity }} {{ $t('restaurant.capacity') }}</p>
            
            <v-btn
              icon="mdi-pencil"
              size="x-small"
              class="absolute top-3 start-3 opacity-0 group-hover:opacity-100 transition shadow-sm"
              color="white"
              variant="flat"
              @click.stop="openEditModal(table)"
            ></v-btn>
            
            <div class="mt-auto pt-2 text-xs font-bold w-full text-center" :class="table.status === 'Available' ? 'text-green-600' : 'text-indigo-600'">
              {{ table.status === 'Available' ? $t('restaurant.available') : $t('restaurant.occupied') }}
            </div>
          </v-card>
        </v-col>
      </v-row>
      
      <!-- Empty State -->
      <div v-if="!tables.length && !loading" class="col-span-full py-20 text-center bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm">
        <v-icon size="48" color="grey-lighten-2" class="mb-3 mx-auto block">mdi-shape-outline</v-icon>
        <h3 class="text-lg font-bold text-gray-900 dark:text-white mb-1">{{ $t('restaurant.no_tables') }}</h3>
      </div>
    </div>
    
    <RestaurantTableFormModal 
      :is-open="isModalOpen"
      :editing-table="editingTable"
      @close="isModalOpen = false"
      @saved="fetchTables"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

definePageMeta({
  layout: 'app-layout'
})

const { $api } = useNuxtApp()
const router = useRouter()
const tables = ref([])
const loading = ref(true)

const isModalOpen = ref(false)
const editingTable = ref(null)

const fetchTables = async () => {
  loading.value = true
  try {
    const data = await $api('/restaurant/tables')
    tables.value = data
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const openTable = (table) => {
  router.push({ path: '/apps/restaurant/pos-terminal', query: { tableId: table._id } })
}

const openAddModal = () => {
  editingTable.value = null
  isModalOpen.value = true
}

const openEditModal = (table) => {
  editingTable.value = table
  isModalOpen.value = true
}

onMounted(() => {
  fetchTables()
})
</script>
