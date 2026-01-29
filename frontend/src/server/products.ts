import { createServerFn } from '@tanstack/react-start'
import { Product } from '../components/types'
import { z } from 'zod'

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