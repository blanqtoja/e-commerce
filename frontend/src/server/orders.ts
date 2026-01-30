import { createServerFn } from '@tanstack/react-start'
import { useAppSession } from '@/utils/session'
import { Order } from '@/components/types'
import z from 'zod'

export const getUserOrdersHistoryFn = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await useAppSession()
  
  if (!session.data.authToken) {
      throw new Error("Brak autoryzacji")
  }

  const res = await fetch('http://localhost:3000/orders/user/history', {
    headers: {
      'Authorization': `Bearer ${session.data.authToken}`,
      'Content-Type': 'application/json',
    },
  })

  if (!res.ok) {
      return [] 
  }

  return (await res.json()) as Order[]
})


export const getAllOrdersFn = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await useAppSession()
  
  if (session.data.role !== 'ADMIN') {
      throw new Error("Brak uprawnień administratora")
  }

  const res = await fetch('http://localhost:3000/orders', {
    headers: {
      'Authorization': `Bearer ${session.data.authToken}`,
      'Content-Type': 'application/json',
    },
  })

  if (!res.ok) return []
  return (await res.json()) as Order[]
})

export const updateOrderStatusFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({
    orderId: z.string(),
    newStatus: z.enum(['APPROVED', 'COMPLETED', 'CANCELED', 'NOT_APPROVED', 'NEW'])
  }))
  .handler(async ({ data }) => {
    const session = await useAppSession()

    const res = await fetch(`http://localhost:3000/orders/id/${data.orderId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.data.authToken}`
      },
      body: JSON.stringify({ status: data.newStatus })
    })

    if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.message || 'Błąd aktualizacji statusu')
    }

    return { success: true }
  })