<template>
  <main class="login card">
    <div class="logo" style="color:var(--navy);margin:0 0 1rem">Room<span>Rent</span></div>
    <h1>Sign in</h1>
    <p class="muted">Tenants and landlords use the same form.</p>
    <form @submit.prevent="submit">
      <label for="email">Email</label>
      <input id="email" v-model="email" type="email" placeholder="you@example.com" required />
      <label for="password">Password</label>
      <input id="password" v-model="password" type="password" required />

      <p v-if="error" class="login-error" role="alert">{{ error }}</p>
      <button class="btn" type="submit" style="width:100%" :disabled="loading">
        {{ loading ? 'Signing in…' : 'Sign in' }}
      </button>
    </form>
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { api, type User } from '../api'

const emit = defineEmits<{
  login: [session: { accessToken: string; user: User }]
}>()

const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

async function submit() {
  if (!email.value.trim()) {
    error.value = 'Email is required'
    return
  }
  if (!password.value) {
    error.value = 'Password is required'
    return
  }
  loading.value = true
  error.value = ''
  try {
    emit('login', await api.signIn(email.value.trim(), password.value))
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : 'Unable to sign in'
  } finally {
    loading.value = false
  }
}
</script>