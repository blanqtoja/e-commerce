import { createServerFn } from '@tanstack/react-start'
import { Product } from '../components/types'
import { z } from 'zod'
import { useAppSession } from '@/utils/session'

// 2. Server Function
export const getProductsFn = createServerFn({ method: 'GET' })
  .handler(async () => {
    const response = await fetch('http://localhost:3000/products')

    if (!response.ok) {
      throw new Error('Failed product fetch')
    }

    const data: Product[] = await response.json()
    return data
  })


export const getProductByIdFn = createServerFn({ method: 'GET' })
  .inputValidator(z.object({ productId: z.string() }))
  .handler(async ({ data }) => {
    const response = await fetch(`http://localhost:3000/products/id/${data.productId}`)

    if (!response.ok) {
        throw new Error('Produkt nie został znaleziony')
    }

    return (await response.json()) as Product
  })

// funkcje dla admina
const updateProductSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Nazwa jest wymagana"),
  price: z.number().min(0.01, "Cena musi być dodatnia"),
  description: z.string().optional(),
  categories: z.array(z.string()).optional()
})

export const updateProductFn = createServerFn({ method: 'POST' }) // post jest we wraperze, w srodku put
  .inputValidator(updateProductSchema)
  .handler(async ({ data }) => {
    const session = await useAppSession()
    
    // todo: dodac sprawdzenie czy jest adminem
    // const isAdmin = userQuery.data?.role === 'ADMIN'
    if (!session.data.authToken || !session.data.authToken) {
       throw new Error("Brak autoryzacji")
    }

    const res = await fetch(`http://localhost:3000/products/id/${data.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.data.authToken}`
      },
      body: JSON.stringify({
        name: data.name,
        price: data.price,
        description: data.description,
        categories: data.categories
      })
    })

    if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.message || 'Nie udało się zaktualizować produktu')
    }

    return { success: true }
  })


  const addProductSchema = z.object({
  name: z.string().min(1, "Nazwa jest wymagana"),
  description: z.string().min(1, "Opis jest wymagany"),
  price: z.number().positive("Cena musi być dodatnia"),
  weight: z.number().positive("Waga musi być dodatnia"),
  categories: z.array(z.string()).optional()
})

export const addProductFn = createServerFn({ method: 'POST' })
  .inputValidator(addProductSchema)
  .handler(async ({ data }) => {
    const session = await useAppSession()
    
    if (!session.data.authToken) {
       throw new Error("Brak autoryzacji")
    }

    const res = await fetch('http://localhost:3000/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.data.authToken}`
      },
      body: JSON.stringify(data)
    })

    if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.message || 'Nie udało się dodać produktu')
    }

    return { success: true }
  })

const generateDescriptionSchema = z.object({
  name: z.string(),
  price: z.any().optional(),
  weight: z.any().optional(),
  categories: z.string().optional()
})

export const generateDescriptionFn = createServerFn({ method: 'POST' })
  .inputValidator(generateDescriptionSchema)
  .handler(async ({ data }) => {
    const session = await useAppSession()
    
    if (!session.data.authToken) {
       throw new Error("Brak autoryzacji")
    }

    const res = await fetch('http://localhost:3000/gemini/generate-description', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.data.authToken}`
      },
      body: JSON.stringify(data)
    })

    console.log('AI description: ', await res.body)
    if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.message || 'Nie udało się wygenerować opisu')
    }

    const result = await res.json()
    return result.description as string
  })