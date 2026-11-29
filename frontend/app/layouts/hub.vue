<template>
  <v-app class="min-h-[100dvh] bg-gray-50 dark:bg-gray-900 font-sans flex flex-col">
    <!-- Hub Header -->
    <v-app-bar class="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 h-16 flex items-center px-6 z-30 sticky top-0" :elevation="0" height="64">
      <div class="flex items-center gap-3">
        <div class="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-sm">
          <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>
        </div>
        <v-toolbar-title class="text-xl font-black text-gray-900 dark:text-white tracking-tight">Alaqra ERP <span class="font-normal opacity-70 text-sm">Hub</span></v-toolbar-title>
      </div>
      
      <v-spacer></v-spacer>

      <div class="flex items-center gap-4">
        <v-btn variant="text" @click="setLocale($i18n.locale === 'en' ? 'ar' : 'en')" class="text-sm font-bold text-gray-600 dark:text-gray-400 hover:text-indigo-600 transition-colors px-2 flex items-center gap-1.5">
          {{ $i18n.locale === 'en' ? 'عربي' : 'English' }}
        </v-btn>
        <v-btn icon variant="text" @click="$colorMode.preference = $colorMode.value === 'dark' ? 'light' : 'dark'" class="p-2 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
          <svg v-if="$colorMode.value === 'dark'" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
          <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path></svg>
        </v-btn>
        <!-- Profile / Logout -->
        <div class="flex items-center gap-3 border-s border-gray-200 dark:border-gray-700 ps-4">
          <div class="text-end hidden sm:block">
            <div class="text-sm font-bold text-gray-900 dark:text-white">{{ user?.name || 'User' }}</div>
            <div class="text-xs text-gray-500 dark:text-gray-400">{{ user?.role?.name || 'Staff' }}</div>
          </div>
          <v-btn icon variant="text" @click="handleLogout" class="p-2 text-gray-400 hover:text-rose-600 dark:hover:text-rose-400 bg-gray-50 hover:bg-rose-50 dark:bg-gray-700 dark:hover:bg-rose-900/30 rounded-xl transition-all">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
          </v-btn>
        </div>
      </div>
    </v-app-bar>

    <!-- Main Content -->
    <v-main class="flex-1 p-6 lg:p-10 w-full max-w-7xl mx-auto">
      <slot />
    </v-main>
  </v-app>
</template>

<script setup>
import { useAuth } from '~/composables/useAuth'
import { useRouter } from 'vue-router'

const { user, tenantId, logout } = useAuth()
const { setLocale } = useI18n()
const router = useRouter()

const handleLogout = async () => {
  await logout()
}
</script>
