import { createServerFn } from '@tanstack/react-start'
import { useAppSession } from '@/utils/session'
import z from 'zod'

export const clearDatabaseFn = createServerFn({ method: 'POST' }).handler(async () => {
  const session = await useAppSession()
  
  if (session.data.role !== 'ADMIN') {
      throw new Error("No permissions")
  }

  const res = await fetch('http://localhost:3000/init/clear', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session.data.authToken}`
    }
  })

  if (!res.ok) {
      throw new Error("Failed to clear the database")
  }

  return { success: true }
})

export const seedDatabaseFn = createServerFn({ method: 'POST' })
  .inputValidator(z.any()) 
  .handler(async ({ data }) => {
    const session = await useAppSession()
    console.log('data json', JSON.stringify(data))
    
    console.log('ssesion data role', session.data.authToken)
    if (session.data.role !== 'ADMIN') {
        throw new Error("No permissions")
    }
    
    const res = await fetch('http://localhost:3000/init/seed', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.data.authToken}`
      },
      body: JSON.stringify(data)
    })

    if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.message || "Failed to import data")
    }
    
    const responseBody = await res.json()
    return responseBody.result
  })