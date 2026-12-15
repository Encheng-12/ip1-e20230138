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

      <fieldset class="role-picker">
        <legend>Sign in as</legend>
        <label>
          <input v-model="role" type="radio" value="TENANT" />
          Tenant
        </label>
        <label>
          <input v-model="role" type="radio" value="LANDLORD" />
          Landlord
        </label>
      </fieldset>

      <p v-if="error" class="login-error" role="alert">{{ error }}</p>
      <button class="btn" type="submit" style="width:100%">Sign in</button>
    </form>
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue'

type Role = 'TENANT' | 'LANDLORD'

const emit = defineEmits<{
  login: [role: Role]
}>()

const email = ref('')
const password = ref('')
const role = ref<Role>('TENANT')
const error = ref('')

function submit() {
  if (!email.value.trim()) {
    error.value = 'Email is required'
    return
  }
  if (!password.value) {
    error.value = 'Password is required'
    return
  }
  error.value = ''
  emit('login', role.value)
}
</script>