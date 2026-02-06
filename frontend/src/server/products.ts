import { createServerFn } from '@tanstack/react-start'
import { Product } from '../components/types'
import { z } from 'zod'
import { useAppSession } from '@/utils/session'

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
        throw new Error('Product not found')
    }

    return (await response.json()) as Product
  })

// funkcje dla admina
const updateProductSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Name is required"),
  price: z.number().min(0.01, "The price must be positive"),
  description: z.string().optional(),
  categories: z.array(z.string()).optional()
})

export const updateProductFn = createServerFn({ method: 'POST' }) // post jest we wraperze, w srodku put
  .inputValidator(updateProductSchema)
  .handler(async ({ data }) => {
    const session = await useAppSession()

    if (!session.data.authToken || !session.data.authToken) {
       throw new Error("No authorization")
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
        throw new Error(err.message || 'Failed to update product')
    }

    return { success: true }
  })


  const addProductSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().min(1, "Description is required"),
  price: z.number().positive("The price must be positive"),
  weight: z.number().positive("The weight must be positive"),
  categories: z.array(z.string()).optional()
})

export const addProductFn = createServerFn({ method: 'POST' })
  .inputValidator(addProductSchema)
  .handler(async ({ data }) => {
    const session = await useAppSession()
    
    if (!session.data.authToken) {
       throw new Error("No authorization")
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
        throw new Error(err.message || 'Failed to add product')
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
        throw new Error(err.message || 'Could not generate description')
    }

    const result = await res.json()
    return result.description as string
  })