<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api, type Invoice } from '../api'

const invoices = ref<Invoice[]>([])
const loading = ref(true)
const error = ref('')
const money = (value: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)
const monthLabel = (month: string) =>
  new Date(`${month}-01T00:00:00`).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

onMounted(async () => {
  try {
    invoices.value = await api.invoices()
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : 'Unable to load invoices'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <main class="wrap">
    <h1>Invoices</h1>
    <p class="muted">Your rent and utility charges.</p>
    <p v-if="error" class="notice error" role="alert">{{ error }}</p>
    <p v-else-if="loading" class="notice" role="status">Loading invoices…</p>
    <section v-else class="card">
      <p v-if="!invoices.length" class="empty">You do not have any invoices yet.</p>
      <div v-else class="table-wrap">
        <table>
          <thead><tr><th>Month</th><th>Room</th><th>Rent</th><th>Utilities</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>
            <tr v-for="invoice in invoices" :key="invoice.id">
              <td>{{ monthLabel(invoice.month) }}</td>
              <td>{{ invoice.rental.room.title }}</td>
              <td>{{ money(invoice.rent) }}</td>
              <td>{{ money(invoice.utilities) }}</td>
              <td>{{ money(invoice.rent + invoice.utilities) }}</td>
              <td>
                <span class="badge" :class="{ unpaid: invoice.status === 'UNPAID', overdue: invoice.status === 'OVERDUE' }">
                  {{ invoice.status }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </main>
</template>
