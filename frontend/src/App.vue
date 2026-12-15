<script setup lang="ts">
import { ref, computed } from 'vue'
import LoginPage from './page/LoginPage.vue'
import MyRoomPage from './page/MyRoomPage.vue'
import InvoicesPage from './page/InvoicesPage.vue'
import ReportIssuePage from './page/ReportIssuePage.vue'
import LandlordDashboardPage from './page/LandlordDashboardPage.vue'

type Role = 'TENANT' | 'LANDLORD'
type Key = 'login' | 'room' | 'invoices' | 'issue' | 'landlord'

const screens = {
  login: { label: 'Login', icon: '⏻', comp: LoginPage },
  room: { label: 'My room', icon: '⌂', comp: MyRoomPage },
  invoices: { label: 'Invoices', icon: '$', comp: InvoicesPage },
  issue: { label: 'Report issue', icon: '✎', comp: ReportIssuePage },
  landlord: { label: 'Dashboard', icon: '▦', comp: LandlordDashboardPage },
} as const

const current = ref<Key>('login')
const role = ref<Role | null>(null)
const tenantKeys: Key[] = ['room', 'invoices', 'issue']
const landlordKeys: Key[] = ['landlord']
const view = computed(() => screens[current.value].comp)

function login(selectedRole: Role) {
  role.value = selectedRole
  current.value = selectedRole === 'LANDLORD' ? 'landlord' : 'room'
}

function signOut() {
  role.value = null
  current.value = 'login'
}
</script>

<template>
  <div v-if="current === 'login'" class="login-bg">
    <LoginPage @login="login" />
  </div>
  <div v-else class="shell">
    <aside class="sidebar">
      <div class="logo">Room<span>Rent</span></div>
      <template v-if="role === 'TENANT'">
        <div class="side-title">Tenant</div>
        <button v-for="k in tenantKeys" :key="k" class="side-btn" :class="{ active: k === current }" @click="current = k">
          <i>{{ screens[k].icon }}</i>{{ screens[k].label }}
        </button>
      </template>
      <template v-else-if="role === 'LANDLORD'">
        <div class="side-title">Landlord</div>
        <button v-for="k in landlordKeys" :key="k" class="side-btn" :class="{ active: k === current }" @click="current = k">
          <i>{{ screens[k].icon }}</i>{{ screens[k].label }}
        </button>
      </template>
      <div class="side-title">Account</div>
      <button class="side-btn" @click="signOut"><i>⏻</i>Sign out</button>
    </aside>
    <div class="main">
      <header class="topbar">
        <input type="search" placeholder="Search rooms, invoices…" aria-label="Search" />
        <div class="user"><span class="avatar">SC</span>Sokha Chan</div>
      </header>
      <component :is="view" />
    </div>
  </div>
</template>