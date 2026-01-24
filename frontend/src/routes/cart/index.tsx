import { createFileRoute } from '@tanstack/react-router'

export interface Order {
  _id: string
  status: 'NOT_APPROVED'
  products: {
    _id: string
    amount: number
    product: {
      _id: string
      name: string
      price: number
    }
  }[]
}


export const Route = createFileRoute('/cart/')({
  loader: async (): Promise<Order[]> => {
    const token = localStorage.getItem('token')

    if (!token) {
      throw new Error('User not authenticated')
    }

    const res = await fetch('http://localhost:3000/orders/user/not-approved', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    if (!res.ok) {
      throw new Error('Failed to fetch cart')
    }

    return res.json()
  },
  component: CartComponent,
})

function CartComponent() {
  const orders = Route.useLoaderData()

  if (!Array.isArray(orders) || orders.length === 0) {
    return <p>Koszyk jest pusty 🛒</p>
  }

  return (
    <div>
      <h1>Twój koszyk</h1>

      {orders.map(order => (
        <div
          key={order._id}
          style={{ border: '1px solid #ccc', padding: 12, marginBottom: 16 }}
        >
          <h3>Zamówienie #{order._id}</h3>

          <ul>
            {order.products.map(p => (
              <li key={p._id}>
                {p.product.name} – {p.amount} × {p.product.price} zł
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}
