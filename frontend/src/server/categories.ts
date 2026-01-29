import { createServerFn } from '@tanstack/react-start'
import { Category } from '@/components/types'

export const getCategoriesFn = createServerFn({ method: 'GET' }).handler(async () => {
  const response = await fetch('http://localhost:3000/categories')
  if (!response.ok) return []
  return (await response.json()) as Category[]
})