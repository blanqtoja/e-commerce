import { createServerFn } from '@tanstack/react-start'
import { useAppSession } from '@/utils/session'
import { Order } from '@/components/types'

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