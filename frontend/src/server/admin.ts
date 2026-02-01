import { createServerFn } from '@tanstack/react-start'
import { useAppSession } from '@/utils/session'
import z from 'zod'

export const clearDatabaseFn = createServerFn({ method: 'POST' }).handler(async () => {
  const session = await useAppSession()
  
  if (session.data.role !== 'ADMIN') {
      throw new Error("Brak uprawnień")
  }

  const res = await fetch('http://localhost:3000/init/clear', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session.data.authToken}`
    }
  })

  if (!res.ok) {
      throw new Error("Nie udało się wyczyścić bazy danych")
  }

  return { success: true }
})

export const seedDatabaseFn = createServerFn({ method: 'POST' })
  .inputValidator(z.any()) 
  .handler(async ({ data }) => {
    console.log('data', data)
    const session = await useAppSession()
    console.log('data json', JSON.stringify(data))
    
    console.log('ssesion data role', session.data.authToken)
    if (session.data.role !== 'ADMIN') {
        throw new Error("Brak uprawnień")
    }
    
    const res = await fetch('http://localhost:3000/init/seed', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.data.authToken}`
      },
      body: JSON.stringify(data)
    })

    console.log('flaga 1')
    console.log('response: ', res.status)
    if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.message || "Nie udało się zaimportować danych")
    }
    console.log('flaga 2')

    return await res.json()
  })