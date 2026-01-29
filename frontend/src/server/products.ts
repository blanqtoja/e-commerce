import { createServerFn } from '@tanstack/react-start'
import { Product } from '../components/types'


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