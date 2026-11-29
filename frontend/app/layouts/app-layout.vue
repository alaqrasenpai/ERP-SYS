<template>
  <v-app class="min-h-[100dvh] bg-gray-50 dark:bg-gray-900 font-sans flex flex-col md:flex-row">
    
    <!-- Mobile Header (Hidden on Desktop) -->
    <v-app-bar class="md:hidden bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 z-40 sticky top-0" :elevation="0" height="64" v-if="$vuetify.display.smAndDown">
      <div class="flex items-center gap-2">
        <v-app-bar-nav-icon @click="mobileMenuOpen = !mobileMenuOpen" class="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"></v-app-bar-nav-icon>
        <span class="font-bold text-gray-900 dark:text-white">{{ appTitle }}</span>
      </div>
      <v-spacer></v-spacer>
      <div class="flex items-center gap-3 pr-4">
        <v-btn variant="text" @click="setLocale($i18n.locale === 'en' ? 'ar' : 'en')" class="text-sm font-bold text-gray-600 dark:text-gray-400">
          {{ $i18n.locale === 'en' ? 'عربي' : 'EN' }}
        </v-btn>
        <v-btn icon to="/hub" class="text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>
        </v-btn>
      </div>
    </v-app-bar>

    <!-- Slim Sidebar Navigation (App Specific) -->
    <v-navigation-drawer v-model="mobileMenuOpen" :permanent="$vuetify.display.mdAndUp" :rail="!mobileMenuOpen && $vuetify.display.mdAndUp" class="bg-white dark:bg-gray-800 border-e border-gray-200 dark:border-gray-700 h-[100dvh]" width="256">
      <!-- App Header & Hub Button -->
      <div class="h-16 flex items-center px-4 border-b border-gray-200 dark:border-gray-700 flex-shrink-0 justify-between md:justify-center lg:justify-between">
        <NuxtLink to="/hub" class="flex items-center gap-2 group" title="Back to Hub">
          <div class="w-8 h-8 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>
          </div>
          <span class="font-black text-gray-900 dark:text-white md:hidden lg:block">Hub</span>
        </NuxtLink>
        <v-btn icon variant="text" @click="mobileMenuOpen = false" class="md:hidden text-gray-400 hover:text-gray-900">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
        </v-btn>
      </div>

      <!-- App Specific Links -->
      <v-list class="flex-1 overflow-y-auto py-4 px-3 space-y-1" density="compact" nav>
        <v-list-subheader class="px-2 mb-2 text-[10px] font-bold text-gray-400 uppercase tracking-wider md:hidden lg:block">{{ appTitle }}</v-list-subheader>
        
        <v-list-item v-for="link in appLinks" :key="link.path" :to="link.path" class="rounded-xl text-sm font-bold transition-all group" :class="[
          $route.path.startsWith(link.path) && link.path !== appBase || $route.path === link.path 
            ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-400' 
            : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50 hover:text-gray-900 dark:hover:text-white'
        ]" :title="link.name">
          <template v-slot:prepend>
            <svg class="w-5 h-5 flex-shrink-0 transition-transform group-hover:scale-110" :class="[
              $route.path.startsWith(link.path) && link.path !== appBase || $route.path === link.path ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400 dark:text-gray-500'
            ]" fill="none" stroke="currentColor" viewBox="0 0 24 24" v-html="link.icon"></svg>
          </template>
          <v-list-item-title class="md:hidden lg:block whitespace-nowrap">{{ $t(link.name) }}</v-list-item-title>
        </v-list-item>
      </v-list>

      <template v-slot:append>
        <!-- Profile -->
        <div class="p-4 border-t border-gray-200 dark:border-gray-700 flex flex-col gap-3">
          <!-- User Info Row -->
          <div class="flex items-center md:justify-center lg:justify-start gap-3">
            <v-avatar color="indigo-100 dark:bg-indigo-900/50" size="32" class="text-indigo-700 dark:text-indigo-300 font-bold">
              {{ user?.name?.charAt(0) || 'U' }}
            </v-avatar>
            <div class="flex-1 truncate md:hidden lg:block">
              <div class="text-sm font-bold text-gray-900 dark:text-white truncate">{{ user?.name }}</div>
              <div class="text-xs text-gray-500 dark:text-gray-400 truncate">{{ user?.role?.name || 'Staff' }}</div>
            </div>
          </div>
          
          <!-- Actions Row (Hidden on slim sidebar) -->
          <div class="flex items-center justify-between md:hidden lg:flex mt-1 pt-3 border-t border-gray-100 dark:border-gray-700/50">
            <v-btn size="small" variant="text" @click="setLocale($i18n.locale === 'en' ? 'ar' : 'en')" class="text-xs font-bold text-gray-500 hover:text-indigo-600 transition-colors bg-gray-50 dark:bg-gray-800 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-md">
              {{ $i18n.locale === 'en' ? 'عربي' : 'EN' }}
            </v-btn>
            
            <div class="flex items-center gap-1">
              <v-btn icon size="x-small" variant="text" @click="$colorMode.preference = $colorMode.value === 'dark' ? 'light' : 'dark'" class="text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 bg-gray-50 dark:bg-gray-800 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-lg transition-colors">
                <svg v-if="$colorMode.value === 'dark'" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path></svg>
              </v-btn>
              <v-btn icon size="x-small" variant="text" @click="handleLogout" class="text-gray-400 hover:text-rose-600 dark:hover:text-rose-400 bg-gray-50 dark:bg-gray-800 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-lg transition-colors" :title="$t('common.logout_confirm') || 'Logout'">
                <svg class="w-4 h-4 rtl:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
              </v-btn>
            </div>
          </div>
        </div>
      </template>
    </v-navigation-drawer>

    <!-- Main Content -->
    <v-main class="flex-1 flex flex-col min-w-0 h-[100dvh] overflow-hidden bg-gray-50 dark:bg-gray-900">
      <div class="flex-1 overflow-y-auto">
        <slot />
      </div>
    </v-main>
    
  </v-app>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAuth } from '~/composables/useAuth'
import { usePermissions } from '~/composables/usePermissions'
import { navConfig } from '~/utils/navConfig'

const route = useRoute()
const { user, logout } = useAuth()
const { hasPermission } = usePermissions()
const { setLocale, t } = useI18n()
const mobileMenuOpen = ref(false)

const handleLogout = async () => {
  if (confirm(t('common.logout_confirm') || 'Are you sure you want to log out?')) {
    await logout()
  }
}

// Determine which app we are in based on route
const appBase = computed(() => {
  const parts = route.path.split('/')
  if (parts.length >= 3 && parts[1] === 'apps') {
    return `/apps/${parts[2]}`
  }
  return ''
})

const appTitle = computed(() => {
  const base = appBase.value
  if (base.includes('/hr')) return 'HR & Payroll'
  if (base.includes('/inventory')) return 'Inventory'
  if (base.includes('/finance')) return 'Finance'
  if (base.includes('/crm')) return 'CRM & Sales'
  if (base.includes('/settings')) return 'Settings'
  if (base.includes('/pos')) return 'Restaurant & POS'
  return 'App'
})

const appLinks = computed(() => {
  const base = appBase.value
  return navConfig.filter(link => {
    if (!link.path.startsWith(base)) return false
    if (link.requiredPermission && !hasPermission(link.requiredPermission)) return false
    return true
  })
})
</script>
