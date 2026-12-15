export type UserRole = 'TENANT' | 'LANDLORD'

export interface User {
  id: number
  name: string
  email: string
  role: UserRole
}

export interface Room {
  id: number
  title: string
  address: string
  monthlyPrice: number
  isAvailable: boolean
  landlordId: number
}

export interface Rental {
  id: number
  roomId: number
  tenantId: number
  status: 'PENDING' | 'APPROVED' | 'REJECTED'
  createdAt: string
  room: Room
  tenant: User
}

export interface Invoice {
  id: number
  rentalId: number
  month: string
  rent: number
  utilities: number
  status: 'UNPAID' | 'PAID' | 'OVERDUE'
  rental: Rental
}

export interface Issue {
  id: number
  roomId: number
  tenantId: number
  title: string
  category: 'PLUMBING' | 'ELECTRICAL' | 'FURNITURE' | 'OTHER'
  description: string
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED'
  createdAt: string
  room: Room
  tenant: User
}

interface LoginResponse {
  accessToken: string
  user: User
}

const apiBaseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/+$/, '')
let accessToken: string | null = null

export function setAccessToken(token: string | null) {
  accessToken = token
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  if (init.body) headers.set('Content-Type', 'application/json')
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`)

  const response = await fetch(`${apiBaseUrl}${path}`, { ...init, headers })
  if (!response.ok) {
    let message = `Request failed (${response.status})`
    try {
      const body: unknown = await response.json()
      if (typeof body === 'object' && body !== null && 'message' in body) {
        const detail = body.message
        if (typeof detail === 'string') message = detail
        else if (Array.isArray(detail)) message = detail.join(', ')
      }
    } catch {
      // Keep the HTTP status message when the server does not return JSON.
    }
    throw new Error(message)
  }
  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

export const api = {
  signIn(email: string, password: string) {
    return request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
  },
  rooms() {
    return request<Room[]>('/rooms')
  },
  rentals() {
    return request<Rental[]>('/rentals')
  },
  invoices() {
    return request<Invoice[]>('/invoices')
  },
  issues() {
    return request<Issue[]>('/issues')
  },
  createIssue(issue: Pick<Issue, 'roomId' | 'title' | 'category' | 'description'>) {
    return request<Issue>('/issues', {
      method: 'POST',
      body: JSON.stringify(issue),
    })
  },
  createRoom(room: Pick<Room, 'title' | 'address' | 'monthlyPrice'>) {
    return request<Room>('/rooms', {
      method: 'POST',
      body: JSON.stringify(room),
    })
  },
  updateRental(id: number, status: 'APPROVED' | 'REJECTED') {
    return request<Rental>(`/rentals/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    })
  },
}
