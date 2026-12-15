<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api, type Rental } from '../api'

const rentals = ref<Rental[]>([])
const roomId = ref<number | null>(null)
const title = ref('')
const category = ref<'PLUMBING' | 'ELECTRICAL' | 'FURNITURE' | 'OTHER'>('PLUMBING')
const description = ref('')
const loading = ref(true)
const submitting = ref(false)
const error = ref('')
const success = ref('')

onMounted(async () => {
  try {
    rentals.value = (await api.rentals()).filter((rental) => rental.status === 'APPROVED')
    roomId.value = rentals.value[0]?.roomId ?? null
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : 'Unable to load your rooms'
  } finally {
    loading.value = false
  }
})

async function submit() {
  if (roomId.value === null) return
  submitting.value = true
  error.value = ''
  success.value = ''
  try {
    await api.createIssue({
      roomId: roomId.value,
      title: title.value.trim(),
      category: category.value,
      description: description.value.trim(),
    })
    title.value = ''
    description.value = ''
    success.value = 'Your issue report has been sent.'
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : 'Unable to send your issue report'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <main class="wrap">
    <h1>Report an issue</h1>
    <p class="muted">Tell your landlord what needs fixing.</p>
    <p v-if="error" class="notice error" role="alert">{{ error }}</p>
    <p v-if="success" class="notice success" role="status">{{ success }}</p>
    <p v-if="loading" class="notice" role="status">Loading your rooms…</p>
    <section v-else-if="rentals.length" class="card">
      <form @submit.prevent="submit">
        <label for="room">Room</label>
        <select id="room" v-model.number="roomId" required>
          <option v-for="rental in rentals" :key="rental.id" :value="rental.roomId">
            {{ rental.room.title }}
          </option>
        </select>
        <label for="title">Title</label>
        <input id="title" v-model="title" placeholder="Leaking tap in bathroom" minlength="3" maxlength="80" required />
        <label for="category">Category</label>
        <select id="category" v-model="category">
          <option value="PLUMBING">Plumbing</option>
          <option value="ELECTRICAL">Electrical</option>
          <option value="FURNITURE">Furniture</option>
          <option value="OTHER">Other</option>
        </select>
        <label for="desc">Description</label>
        <textarea id="desc" v-model="description" rows="4" placeholder="What happened and when?" minlength="5" maxlength="500" required></textarea>
        <button class="btn" type="submit" :disabled="submitting">
          {{ submitting ? 'Sending…' : 'Send report' }}
        </button>
      </form>
    </section>
    <section v-else-if="!loading" class="card empty">
      An active room rental is required before reporting an issue.
    </section>
  </main>
</template>
