import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/cart/')({
  loader: async (): Promise<Product[]> => {
      const res = await fetch('http://localhost:3000/products')
      if (!res.ok) throw new Error('Failed to fetch products')
      return res.json()
    },
    component: CartComponent,
})

function CartComponent() {
  return <div>Hello "/cart/"!</div>
}
