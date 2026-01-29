import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { useAppSession } from '@/utils/session'
import { Order, CartItem} from '@/components/types'

export const getCartFn = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await useAppSession()
  const token = session.data.authToken

  const res = await fetch('http://localhost:3000/orders/user/not-approved', {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  })

  if (!res.ok) return []
  return (await res.json()) as Order[]
})

export const approveOrderFn = createServerFn({ method: 'POST' })
  .inputValidator(z.object({ orderId: z.string() }))
  .handler(async ({ data }) => {
    const session = await useAppSession()
    
    const res = await fetch(`http://localhost:3000/orders/id/${data.orderId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.data.authToken}`
      },
      body: JSON.stringify({ status: 'APPROVED' })
    })

    if (!res.ok) throw new Error('Nie udało się zatwierdzić zamówienia')
    
    return { success: true }
  })