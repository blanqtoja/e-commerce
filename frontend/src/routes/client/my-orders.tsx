import { createFileRoute } from '@tanstack/react-router'
import React from 'react'
import { useAuth } from '@/hooks/useAuth'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

export const Route = createFileRoute('/client/my-orders')({
  component: RouteComponent,
})

interface OrderItem {
  _id: string
  status: 'NEW' | 'APPROVED' | 'NOT_APPROVED' | 'COMPLETED' | 'CANCELED'
  email: string
  phone: string
  username: string
  ack_date?: string
  products: Array<{
    product: {
      _id: string
      name: string
      price: number
    }
    amount: number
  }>
}

function RouteComponent() {
  const { user, isLoading: isAuthLoading } = useAuth()
  const [orders, setOrders] = React.useState<OrderItem[]>([])
  const [isLoading, setIsLoading] = React.useState(true)

  React.useEffect(() => {
    if (isAuthLoading || !user?.id) return

    const fetchOrders = async () => {
      try {
        console.log('Fetching orders for user:', user.id)
        const response = await fetch(`http://localhost:3000/orders/user/${user.id}`)

        if (!response.ok) {
          console.error('Orders fetch failed:', response.status)
          setIsLoading(false)
          return
        }

        const data = await response.json()
        console.log('Orders data:', data)
        setOrders(Array.isArray(data) ? data : [])
      } catch (error) {
        console.error('Orders fetch error:', error)
        setOrders([])
      } finally {
        setIsLoading(false)
      }
    }

    fetchOrders()
  }, [user?.id, isAuthLoading])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-green-500/20 text-green-400'
      case 'APPROVED':
        return 'bg-blue-500/20 text-blue-400'
      case 'NOT_APPROVED':
        return 'bg-yellow-500/20 text-yellow-400'
      case 'CANCELED':
        return 'bg-red-500/20 text-red-400'
      default:
        return 'bg-slate-500/20 text-slate-400'
    }
  }

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      'NEW': 'Nowe',
      'APPROVED': 'Zatwierdzone',
      'NOT_APPROVED': 'Oczekujące',
      'COMPLETED': 'Ukończone',
      'CANCELED': 'Anulowane',
    }
    return labels[status] || status
  }

  if (isAuthLoading) {
    return <div className="flex justify-center items-center h-screen text-cyan-500">Inicjalizacja systemów...</div>
  }

  if (isLoading) {
    return <div className="flex justify-center items-center h-screen text-cyan-500 animate-pulse">Pobieranie zamówień...</div>
  }

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-cyan-400 mb-2">Moje zamówienia</h1>
        <p className="text-slate-400">Przegląd wszystkich Twoich zamówień</p>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-slate-400 text-lg">Nie masz jeszcze żadnych zamówień</p>
        </div>
      ) : (
        <div className="rounded-md border border-cyan-500/20 bg-black/40 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-cyan-500/20">
                <TableHead className="text-cyan-400">ID Zamówienia</TableHead>
                <TableHead className="text-cyan-400">Status</TableHead>
                <TableHead className="text-cyan-400">Produkty</TableHead>
                <TableHead className="text-cyan-400">Email</TableHead>
                <TableHead className="text-cyan-400">Telefon</TableHead>
                <TableHead className="text-right text-cyan-400">Wartość</TableHead>
                <TableHead className="text-cyan-400">Data zatwierdzenia</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => {
                const total = order.products.reduce(
                  (sum, item) => sum + (item.product.price * item.amount),
                  0
                )
                return (
                  <TableRow key={order._id} className="border-cyan-500/10 hover:bg-cyan-500/5 transition-colors">
                    <TableCell className="font-mono text-sm text-slate-300">
                      {order._id.slice(-6).toUpperCase()}
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(order.status)}>
                        {getStatusLabel(order.status)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        {order.products.map((item) => (
                          <div key={item.product._id} className="text-sm text-slate-300">
                            {item.product.name} × {item.amount}
                          </div>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="text-slate-300">{order.email}</TableCell>
                    <TableCell className="text-slate-300">{order.phone}</TableCell>
                    <TableCell className="text-right font-bold text-cyan-400">
                      ${total.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-slate-400 text-sm">
                      {order.ack_date
                        ? new Date(order.ack_date).toLocaleDateString('pl-PL')
                        : '—'}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
