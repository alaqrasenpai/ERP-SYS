<template>
  <div class="min-h-screen bg-gray-100 dark:bg-gray-700 p-8">
    <div class="max-w-7xl mx-auto">
      <div class="flex justify-between items-center mb-8">
        <div>
          <h1 class="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">{{ $t('users_page.title') }}</h1>
          <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ $t('users_page.description') }}</p>
        </div>
        <div class="flex gap-4">
          <v-btn
            @click="openAddModal"
            color="indigo-darken-1"
            prepend-icon="mdi-plus"
            class="text-none font-bold shadow-sm"
            rounded="lg"
            height="44"
          >
            {{ $t('users_page.add_new_user') }}
          </v-btn>
        </div>
      </div>

      <v-card class="bg-white dark:bg-gray-800 shadow-sm border border-gray-100 dark:border-gray-700 rounded-xl overflow-hidden" elevation="0">
        <v-table hover>
          <thead class="bg-gray-50 dark:bg-gray-900">
            <tr>
              <th class="text-start text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider py-4">{{ $t('users_page.name') }}</th>
              <th class="text-start text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider py-4">{{ $t('users_page.email') }}</th>
              <th class="text-start text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider py-4">{{ $t('users_page.role') }}</th>
              <th class="text-start text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider py-4">{{ $t('users_page.status') }}</th>
              <th class="text-start text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider py-4">{{ $t('users_page.actions') }}</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
            <tr v-for="user in users" :key="user._id">
              <td class="text-sm font-semibold text-gray-900 dark:text-white py-4">{{ user.name }}</td>
              <td class="text-sm text-gray-500 dark:text-gray-400 py-4">{{ user.email }}</td>
              <td class="text-sm text-gray-500 dark:text-gray-400 py-4">
                <v-chip color="indigo" size="small" variant="tonal" class="font-medium">
                  {{ user.role?.name || 'User' }}
                </v-chip>
              </td>
              <td class="py-4">
                <v-chip
                  :color="user.isActive ? 'success' : 'error'"
                  size="small"
                  variant="outlined"
                  class="font-bold"
                >
                  {{ user.isActive ? $t('users_page.active') : $t('users_page.inactive') }}
                </v-chip>
              </td>
              <td class="text-start font-medium py-4">
                <v-btn
                  @click="openEditModal(user)"
                  icon="mdi-pencil"
                  variant="text"
                  color="indigo"
                  size="small"
                ></v-btn>
              </td>
            </tr>
          </tbody>
        </v-table>
      </v-card>

      <!-- Add User Modal -->
      <v-dialog v-model="showModal" max-width="500">
        <v-card class="rounded-2xl border border-gray-100 dark:border-gray-700">
          <v-card-title class="bg-gray-50 dark:bg-gray-900 flex justify-between items-center px-6 py-4 border-b border-gray-100 dark:border-gray-700">
            <span class="text-xl font-bold text-gray-900 dark:text-white">{{ isEditMode ? $t('users_page.edit_user') : $t('users_page.add_new_user') }}</span>
            <v-btn icon="mdi-close" variant="text" size="small" @click="showModal = false"></v-btn>
          </v-card-title>
          
          <v-card-text class="p-6">
            <v-form @submit.prevent="addUser" class="space-y-4 pt-2">
              <v-text-field
                v-model="form.name"
                :label="$t('users_page.name')"
                required
                variant="outlined"
                density="comfortable"
              ></v-text-field>
              
              <v-text-field
                v-model="form.email"
                :label="$t('users_page.email')"
                type="email"
                required
                variant="outlined"
                density="comfortable"
              ></v-text-field>

              <v-text-field
                v-model="form.password"
                :label="$t('users_page.password')"
                type="password"
                :required="!isEditMode"
                :placeholder="isEditMode ? 'Leave blank to keep current password' : ''"
                variant="outlined"
                density="comfortable"
              ></v-text-field>

              <v-select
                v-model="form.roleId"
                :label="$t('users_page.role')"
                :items="roles"
                item-title="name"
                item-value="_id"
                variant="outlined"
                density="comfortable"
              ></v-select>

              <v-checkbox
                v-if="isEditMode"
                v-model="form.isActive"
                :label="$t('users_page.active')"
                color="indigo"
                density="compact"
                hide-details
                class="font-medium"
              ></v-checkbox>

              <div class="pt-4 flex justify-end gap-3 mt-4">
                <v-btn variant="outlined" color="grey-darken-1" @click="showModal = false" class="text-none font-bold">
                  {{ $t('users_page.cancel') }}
                </v-btn>
                <v-btn type="submit" color="indigo-darken-1" variant="flat" class="text-none font-bold">
                  {{ $t('users_page.save') }}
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
useHead({ title: 'Users' })

import { ref, onMounted } from 'vue'

definePageMeta({ layout: 'app-layout', middleware: ['auth'] })

const { $api } = useNuxtApp()
const users = ref([])
const roles = ref([])
const showModal = ref(false)
const isEditMode = ref(false)
const editUserId = ref(null)
const form = ref({ name: '', email: '', password: '', roleId: null, isActive: true })

const fetchUsers = async () => {
  try {
    users.value = await $api('/team/users')
    roles.value = await $api('/team/roles')
  } catch (err) {
    console.error(err)
  }
}

const openAddModal = () => {
  isEditMode.value = false
  editUserId.value = null
  form.value = { name: '', email: '', password: '', roleId: roles.value.length ? roles.value[0]._id : null, isActive: true }
  showModal.value = true
}

const openEditModal = (user) => {
  isEditMode.value = true
  editUserId.value = user._id
  form.value = {
    name: user.name,
    email: user.email,
    password: '',
    roleId: user.role?._id || null,
    isActive: user.isActive !== false
  }
  showModal.value = true
}

const addUser = async () => {
  try {
    if (isEditMode.value) {
      await $api(`/team/users/${editUserId.value}`, { method: 'PUT', body: form.value })
    } else {
      await $api('/team/users', { method: 'POST', body: form.value })
    }
    showModal.value = false
    isEditMode.value = false
    form.value = { name: '', email: '', password: '', roleId: null, isActive: true }
    fetchUsers()
  } catch (err) {
    alert(err.data?.message || 'Error saving user')
  }
}
onMounted(() => fetchUsers())
</script>
