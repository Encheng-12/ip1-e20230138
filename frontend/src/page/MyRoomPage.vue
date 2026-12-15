<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { api, type Invoice, type Issue, type Rental } from '../api'

const emit = defineEmits<{ report: [] }>()
const rentals = ref<Rental[]>([])
const invoices = ref<Invoice[]>([])
const issues = ref<Issue[]>([])
const loading = ref(true)
const error = ref('')
const rental = computed(() => rentals.value.find((item) => item.status === 'APPROVED'))
const room = computed(() => rental.value?.room)
const nextInvoice = computed(() =>
  invoices.value.find((item) => item.status !== 'PAID' && item.rentalId === rental.value?.id),
)

const money = (value: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)
const dateLabel = (date: string) => new Date(date).toLocaleDateString()
const issueStatus = (status: Issue['status']) =>
  status === 'RESOLVED' ? 'Resolved' : status === 'IN_PROGRESS' ? 'In progress' : 'Open'

onMounted(async () => {
  try {
    ;[rentals.value, invoices.value, issues.value] = await Promise.all([
      api.rentals(),
      api.invoices(),
      api.issues(),
    ])
    if (rental.value) {
      issues.value = issues.value.filter((issue) => issue.roomId === rental.value?.roomId)
    }
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : 'Unable to load your room'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <main class="wrap">
    <h1>My room</h1>
    <p class="muted">{{ room ? `${room.title} · ${room.address}` : 'Your rental information' }}</p>
    <p v-if="error" class="notice error" role="alert">{{ error }}</p>
    <p v-else-if="loading" class="notice" role="status">Loading your rental information…</p>
    <template v-else-if="rental && room">
      <div class="grid">
        <section class="card">
          <h2>Monthly rent</h2>
          <p class="price">{{ money(room.monthlyPrice) }}</p>
        </section>
        <section class="card">
          <h2>Rental status</h2>
          <p class="price">Active</p>
        </section>
        <section class="card">
          <h2>Next invoice</h2>
          <p v-if="nextInvoice" class="price">{{ money(nextInvoice.rent + nextInvoice.utilities) }}</p>
          <p v-else class="price">None</p>
          <span v-if="nextInvoice" class="badge" :class="{ unpaid: nextInvoice.status === 'UNPAID', overdue: nextInvoice.status === 'OVERDUE' }">
            {{ nextInvoice.status }}
          </span>
        </section>
      </div>
      <section class="card">
        <div class="row">
          <h2>Recent issues</h2>
          <button class="btn ghost" type="button" @click="emit('report')">Report an issue</button>
        </div>
        <p v-if="!issues.length" class="empty">No issues have been reported for this room.</p>
        <div v-else class="table-wrap">
          <table>
            <thead><tr><th>Title</th><th>Reported</th><th>Status</th></tr></thead>
            <tbody>
              <tr v-for="issue in issues" :key="issue.id">
                <td>{{ issue.title }}</td>
                <td>{{ dateLabel(issue.createdAt) }}</td>
                <td><span class="badge" :class="{ unpaid: issue.status !== 'RESOLVED' }">{{ issueStatus(issue.status) }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>
    <section v-else-if="!loading" class="card empty">
      No active room rental is linked to your account yet.
    </section>
  </main>
</template>
