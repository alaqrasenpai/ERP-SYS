<template>
  <div class="space-y-6">
    <div class="flex justify-between items-center">
      <h3 class="text-lg font-bold text-gray-900 dark:text-white">إدارة أنواع الإجازات</h3>
      <v-btn
        color="indigo"
        class="rounded-xl font-bold text-white"
        @click="openModal()"
        height="40"
      >
        + نوع جديد
      </v-btn>
    </div>

    <v-card variant="outlined" class="rounded-xl border-gray-200 dark:border-gray-700">
      <v-table hover>
        <thead class="bg-gray-50 dark:bg-gray-900">
          <tr>
            <th class="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase text-right">اسم الإجازة</th>
            <th class="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase text-right">مدفوعة؟</th>
            <th class="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase text-right">الرصيد الافتراضي (أيام)</th>
            <th class="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase text-right w-24">إجراءات</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading" class="text-center">
            <td colspan="4" class="py-8 text-gray-400">جاري التحميل...</td>
          </tr>
          <tr v-else-if="leaveTypes.length === 0" class="text-center">
            <td colspan="4" class="py-8 text-gray-400">لا يوجد أنواع إجازات مضافة</td>
          </tr>
          <tr v-for="type in leaveTypes" :key="type._id">
            <td class="py-3 font-bold text-gray-900 dark:text-white">{{ type.name }}</td>
            <td class="py-3">
              <v-chip
                size="small"
                :color="type.isPaid ? 'success' : 'error'"
                variant="tonal"
              >
                {{ type.isPaid ? 'نعم' : 'لا' }}
              </v-chip>
            </td>
            <td class="py-3 text-gray-600 dark:text-gray-400">{{ type.defaultBalance || 0 }}</td>
            <td class="py-3 flex gap-2">
              <v-btn icon="mdi-pencil" variant="text" size="small" color="blue" @click="openModal(type)"></v-btn>
              <v-btn icon="mdi-delete" variant="text" size="small" color="error" @click="deleteType(type._id)"></v-btn>
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card>

    <!-- Modal -->
    <v-dialog v-model="showModal" persistent max-width="500px">
      <v-card class="rounded-2xl">
        <v-card-title class="d-flex justify-space-between align-center px-5 py-4 border-b border-gray-100 bg-gray-50 dark:bg-gray-900 dark:border-gray-700">
          <h3 class="font-bold text-gray-900 dark:text-white m-0 text-base">{{ editingId ? 'تعديل نوع إجازة' : 'إضافة نوع إجازة جديد' }}</h3>
          <v-btn icon="mdi-close" variant="text" size="small" @click="closeModal" color="grey"></v-btn>
        </v-card-title>
        
        <v-form @submit.prevent="saveType" class="p-6 space-y-4">
          <v-text-field
            v-model="form.name"
            label="اسم الإجازة"
            required
            variant="outlined"
            density="comfortable"
          ></v-text-field>

          <div>
            <v-text-field
              v-model.number="form.defaultBalance"
              type="number"
              min="0"
              label="الرصيد الافتراضي المسموح (أيام)"
              variant="outlined"
              density="comfortable"
              hide-details
            ></v-text-field>
            <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">يمكن تعيين الرصيد لكل موظف لاحقاً من صفحة الإجازات.</p>
          </div>
          
          <v-checkbox
            v-model="form.isPaid"
            label="هذه الإجازة مدفوعة الراتب (تغطي الراتب)"
            color="indigo"
            density="comfortable"
            hide-details
            class="mt-2"
          ></v-checkbox>

          <div class="pt-4 flex gap-3">
            <v-btn
              type="submit"
              color="indigo"
              class="flex-1 rounded-xl font-bold text-white"
              :loading="saving"
              height="44"
            >
              حفظ
            </v-btn>
            <v-btn
              variant="outlined"
              color="grey-darken-2"
              class="flex-1 rounded-xl font-bold"
              @click="closeModal"
              height="44"
            >
              إلغاء
            </v-btn>
          </div>
        </v-form>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
const { $api } = useNuxtApp()
const emit = defineEmits(['changed'])

const leaveTypes = ref([])
const loading = ref(true)
const showModal = ref(false)
const saving = ref(false)
const editingId = ref(null)

const form = ref({
  name: '',
  isPaid: false,
  defaultBalance: 0
})

const fetchTypes = async () => {
  try {
    loading.value = true
    const data = await $api('/settings/leave-types')
    leaveTypes.value = data
  } catch (error) {
    console.error('Failed to load leave types', error)
  } finally {
    loading.value = false
  }
}

const openModal = (type = null) => {
  if (type) {
    editingId.value = type._id
    form.value = { ...type }
  } else {
    editingId.value = null
    form.value = { name: '', isPaid: false, defaultBalance: 0 }
  }
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
}

const saveType = async () => {
  saving.value = true
  try {
    if (editingId.value) {
      await $api(`/settings/leave-types/${editingId.value}`, {
        method: 'PUT',
        body: form.value
      })
    } else {
      await $api('/settings/leave-types', {
        method: 'POST',
        body: form.value
      })
    }
    await fetchTypes()
    emit('changed')
    closeModal()
  } catch (error) {
    console.error('Failed to save', error)
    alert('حدث خطأ أثناء الحفظ')
  } finally {
    saving.value = false
  }
}

const deleteType = async (id) => {
  if (!confirm('هل أنت متأكد من حذف نوع الإجازة؟')) return
  try {
    await $api(`/settings/leave-types/${id}`, { method: 'DELETE' })
    await fetchTypes()
    emit('changed')
  } catch (error) {
    console.error('Failed to delete', error)
    alert('حدث خطأ أثناء الحذف')
  }
}

onMounted(() => {
  fetchTypes()
})
</script>
