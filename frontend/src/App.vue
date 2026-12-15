<script setup lang="ts">
import { ref } from 'vue'
import LoginPage from './page/LoginPage.vue'
import MyRoomPage from './page/MyRoomPage.vue'
import InvoicesPage from './page/InvoicesPage.vue'
import ReportIssuePage from './page/ReportIssuePage.vue'
import LandlordDashboardPage from './page/LandlordDashboardPage.vue'
import { setAccessToken, type User } from './api'

type Key = 'login' | 'room' | 'invoices' | 'issue' | 'landlord'

const screens = {
  login: { label: 'Login', icon: '⏻' },
  room: { label: 'My room', icon: '⌂' },
  invoices: { label: 'Invoices', icon: '$' },
  issue: { label: 'Report issue', icon: '✎' },
  landlord: { label: 'Dashboard', icon: '▦' },
} as const

const current = ref<Key>('login')
const user = ref<User | null>(null)
const tenantKeys: Key[] = ['room', 'invoices', 'issue']
const landlordKeys: Key[] = ['landlord']

function login(session: { accessToken: string; user: User }) {
  setAccessToken(session.accessToken)
  user.value = session.user
  current.value = session.user.role === 'LANDLORD' ? 'landlord' : 'room'
}

function signOut() {
  setAccessToken(null)
  user.value = null
  current.value = 'login'
}

function openIssueReport() {
  current.value = 'issue'
}
</script>

<template>
  <div v-if="current === 'login'" class="login-bg">
    <LoginPage @login="login" />
  </div>
  <div v-else class="shell">
    <aside class="sidebar">
      <div class="logo">Room<span>Rent</span></div>
      <template v-if="user?.role === 'TENANT'">
        <div class="side-title">Tenant</div>
        <button v-for="k in tenantKeys" :key="k" class="side-btn" :class="{ active: k === current }" @click="current = k">
          <i>{{ screens[k].icon }}</i>{{ screens[k].label }}
        </button>
      </template>
      <template v-else-if="user?.role === 'LANDLORD'">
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
        <div class="user">
          <span class="avatar">{{ user?.name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase() }}</span>
          {{ user?.name }}
        </div>
      </header>
      <LandlordDashboardPage v-if="current === 'landlord' && user" :user="user" />
      <MyRoomPage v-else-if="current === 'room'" @report="openIssueReport" />
      <InvoicesPage v-else-if="current === 'invoices'" />
      <ReportIssuePage v-else-if="current === 'issue'" />
    </div>
  </div>
</template>