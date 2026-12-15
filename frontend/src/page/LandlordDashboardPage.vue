<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { api, type Invoice, type Issue, type Rental, type Room, type User } from '../api'

const props = defineProps<{ user: User }>()
const rooms = ref<Room[]>([])
const rentals = ref<Rental[]>([])
const invoices = ref<Invoice[]>([])
const issues = ref<Issue[]>([])
const loading = ref(true)
const submittingRoom = ref(false)
const error = ref('')
const showRoomForm = ref(false)
const roomTitle = ref('')
const roomAddress = ref('')
const roomPrice = ref<number | null>(null)
const pendingRentalIds = ref<number[]>([])
const ownedRooms = computed(() => rooms.value.filter((room) => room.landlordId === props.user.id))
const pendingRentals = computed(() => rentals.value.filter((rental) => rental.status === 'PENDING'))
const openIssues = computed(() => issues.value.filter((issue) => issue.status !== 'RESOLVED'))
const unpaidInvoices = computed(() => invoices.value.filter((invoice) => invoice.status === 'UNPAID'))
const overdueInvoices = computed(() => invoices.value.filter((invoice) => invoice.status === 'OVERDUE'))
const received = computed(() =>
  invoices.value
    .filter((invoice) => invoice.status === 'PAID')
    .reduce((sum, invoice) => sum + invoice.rent + invoice.utilities, 0),
)
const totalInvoiced = computed(() =>
  invoices.value.reduce((sum, invoice) => sum + invoice.rent + invoice.utilities, 0),
)
const occupancy = computed(() => {
  const occupied = ownedRooms.value.filter((room) =>
    rentals.value.some((rental) => rental.roomId === room.id && rental.status === 'APPROVED'),
  ).length
  return {
    occupied,
    total: ownedRooms.value.length,
    percent: ownedRooms.value.length ? Math.round((occupied / ownedRooms.value.length) * 100) : 0,
  }
})

const money = (value: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)
const issueStatus = (status: Issue['status']) =>
  status === 'IN_PROGRESS' ? 'In progress' : status === 'OPEN' ? 'Open' : 'Resolved'
const activeRental = (roomId: number) =>
  rentals.value.find((rental) => rental.roomId === roomId && rental.status === 'APPROVED')
const latestInvoice = (roomId: number) => {
  const rental = activeRental(roomId)
  return rental && invoices.value.find((invoice) => invoice.rentalId === rental.id)
}

async function loadDashboard() {
  const [allRooms, allRentals, allInvoices, allIssues] = await Promise.all([
    api.rooms(),
    api.rentals(),
    api.invoices(),
    api.issues(),
  ])
  rooms.value = allRooms
  rentals.value = allRentals
  invoices.value = allInvoices
  issues.value = allIssues
}

onMounted(async () => {
  try {
    await loadDashboard()
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : 'Unable to load the dashboard'
  } finally {
    loading.value = false
  }
})

async function decideRental(id: number, status: 'APPROVED' | 'REJECTED') {
  pendingRentalIds.value = [...pendingRentalIds.value, id]
  error.value = ''
  try {
    await api.updateRental(id, status)
    await loadDashboard()
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : 'Unable to update the rental request'
  } finally {
    pendingRentalIds.value = pendingRentalIds.value.filter((pendingId) => pendingId !== id)
  }
}

async function addRoom() {
  if (roomPrice.value === null) return
  submittingRoom.value = true
  error.value = ''
  try {
    await api.createRoom({
      title: roomTitle.value.trim(),
      address: roomAddress.value.trim(),
      monthlyPrice: roomPrice.value,
    })
    roomTitle.value = ''
    roomAddress.value = ''
    roomPrice.value = null
    showRoomForm.value = false
    await loadDashboard()
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : 'Unable to add the room'
  } finally {
    submittingRoom.value = false
  }
}
</script>

<template>
  <main class="wrap">
    <h1>Hello, {{ user.name }}</h1>
    <p class="muted">Here is an overview of your properties.</p>
    <p v-if="error" class="notice error" role="alert">{{ error }}</p>
    <p v-if="loading" class="notice" role="status">Loading dashboard data…</p>
    <template v-else>
      <div class="grid">
        <section class="card">
          <h2>Rent received</h2>
          <p class="price">{{ money(received) }}</p>
          <div class="bar"><div :style="{ width: `${totalInvoiced ? Math.round((received / totalInvoiced) * 100) : 0}%` }"></div></div>
        </section>
        <section class="card">
          <h2>Unpaid invoices</h2>
          <p class="price">{{ unpaidInvoices.length }}</p>
          <span class="badge unpaid">{{ unpaidInvoices.length }} unpaid</span>
        </section>
        <section class="card">
          <h2>Overdue rent</h2>
          <p class="price">{{ money(overdueInvoices.reduce((sum, invoice) => sum + invoice.rent + invoice.utilities, 0)) }}</p>
          <span class="badge overdue">{{ overdueInvoices.length }} overdue</span>
        </section>
        <section class="card">
          <h2>Open issues</h2>
          <p class="price">{{ openIssues.length }}</p>
          <span class="badge unpaid">Needs attention</span>
        </section>
      </div>
      <div class="cols">
        <section class="card">
          <div class="row">
            <h2>Rooms</h2>
            <button class="btn ghost" type="button" @click="showRoomForm = !showRoomForm">
              {{ showRoomForm ? 'Cancel' : 'Add room' }}
            </button>
          </div>
          <form v-if="showRoomForm" class="room-form" @submit.prevent="addRoom">
            <label for="room-title">Room name</label>
            <input id="room-title" v-model="roomTitle" minlength="3" maxlength="80" required />
            <label for="room-address">Address</label>
            <input id="room-address" v-model="roomAddress" minlength="3" maxlength="200" required />
            <label for="room-price">Monthly rent</label>
            <input id="room-price" v-model.number="roomPrice" type="number" min="1" max="10000" step="0.01" required />
            <button class="btn" type="submit" :disabled="submittingRoom">
              {{ submittingRoom ? 'Adding…' : 'Save room' }}
            </button>
          </form>
          <p v-if="!ownedRooms.length" class="empty">You have not added any rooms yet.</p>
          <div v-else class="table-wrap">
            <table>
              <thead><tr><th>Room</th><th>Tenant</th><th>Rent</th><th>Payment</th></tr></thead>
              <tbody>
                <tr v-for="room in ownedRooms" :key="room.id">
                  <td>{{ room.title }}</td>
                  <td>{{ activeRental(room.id)?.tenant.name ?? 'Vacant' }}</td>
                  <td>{{ money(room.monthlyPrice) }}</td>
                  <td>
                    <template v-if="activeRental(room.id)">
                      <span class="badge"
                        :class="{
                          unpaid: latestInvoice(room.id)?.status === 'UNPAID',
                          overdue: latestInvoice(room.id)?.status === 'OVERDUE',
                        }">
                        {{ latestInvoice(room.id)?.status ?? 'No invoice' }}
                      </span>
                    </template>
                    <span v-else class="badge">Available</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
        <section class="card">
          <h2>Occupancy rate</h2>
          <div class="donut" :style="{ '--p': occupancy.percent }"><span>{{ occupancy.percent }}%</span></div>
          <p class="muted centered">{{ occupancy.occupied }} of {{ occupancy.total }} rooms occupied</p>
        </section>
      </div>
      <section class="card">
        <h2>Tenant requests</h2>
        <p v-if="!pendingRentals.length" class="empty">There are no pending rental requests.</p>
        <div v-for="rental in pendingRentals" :key="rental.id" class="req">
          <div>{{ rental.room.title }} · {{ rental.tenant.name }}<small>{{ new Date(rental.createdAt).toLocaleDateString() }}</small></div>
          <div class="actions">
            <button class="btn ghost" type="button" :disabled="pendingRentalIds.includes(rental.id)" @click="decideRental(rental.id, 'APPROVED')">Approve</button>
            <button class="btn danger" type="button" :disabled="pendingRentalIds.includes(rental.id)" @click="decideRental(rental.id, 'REJECTED')">Reject</button>
          </div>
        </div>
      </section>
      <section class="card">
        <h2>Issue reports</h2>
        <p v-if="!issues.length" class="empty">There are no issue reports.</p>
        <div v-for="issue in issues" :key="issue.id" class="req">
          <div>{{ issue.room.title }} · {{ issue.title }}<small>{{ issue.tenant.name }} · {{ new Date(issue.createdAt).toLocaleDateString() }}</small></div>
          <span class="badge" :class="{ unpaid: issue.status !== 'RESOLVED' }">{{ issueStatus(issue.status) }}</span>
        </div>
      </section>
    </template>
  </main>
</template>
