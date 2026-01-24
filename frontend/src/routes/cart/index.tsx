import { createFileRoute } from '@tanstack/react-router'
import { useAuth } from '@/hooks/useAuth' 
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { NavMenu } from "@/components/NavMenu"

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

export function CartComponent() {
  const orders = Route.useLoaderData()
  const { isAuthenticated, user, logout, isLoading } = useAuth()
  
  // Zakładamy, że bierzemy pierwsze zamówienie o statusie 'NOT_APPROVED' jako aktualny koszyk
  const activeOrder = orders[0]

  // Obliczanie sumy całkowitej koszyka
  const totalCartValue = activeOrder?.products.reduce((acc, item) => {
    return acc + (item.product.price * item.amount)
  }, 0) || 0

  const handleApproveOrder = async () => {
    // Miejsce na Twoją logikę API (np. PATCH /orders/:id z nowym statusem)
    console.log('Approve order:', activeOrder?._id)
    alert('Order submitted for approval!')
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl animate-pulse">Loading your cart...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-slate-100">
      <section className="fixed top-4 left-0 right-0 z-50 flex justify-center px-6 pointer-events-none">
        <div className="pointer-events-auto">
          <NavMenu />
        </div>
      </section>

      <section className="relative pt-32 pb-10 px-6">
        <div className="max-w-7xl mx-auto flex justify-between items-end border-b border-slate-700/50 pb-6">
          <div>
            <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-500">
              Your Shopping Cart
            </h1>
            <p className="text-slate-400 mt-2">Review your items before final approval.</p>
          </div>

          {isAuthenticated && (
            <div className="flex items-center gap-4 bg-slate-800/40 p-2 rounded-lg border border-slate-700">
              <span className="text-sm px-3 text-slate-300">
                User: <b className="text-emerald-400">{user?.username}</b>
              </span>
              <Button onClick={logout} variant="destructive" size="sm">
                Logout
              </Button>
            </div>
          )}
        </div>
      </section>

      <section className="py-8 px-6 max-w-7xl mx-auto">
        {!activeOrder || activeOrder.products.length === 0 ? (
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-20 text-center">
            <p className="text-slate-500 text-xl italic">Your cart is currently empty.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* CART TABLE */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden backdrop-blur-sm">
              <Table>
                <TableHeader className="bg-slate-800/50">
                  <TableRow className="hover:bg-transparent border-slate-700">
                    <TableHead className="text-slate-300 font-bold w-[80px]">Item</TableHead>
                    <TableHead className="text-slate-300 font-bold">Product Name</TableHead>
                    <TableHead className="text-center text-slate-300 font-bold">Quantity</TableHead>
                    <TableHead className="text-slate-300 font-bold">Unit Price</TableHead>
                    <TableHead className="text-right text-slate-300 font-bold">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activeOrder.products.map((item, index) => (
                    <TableRow key={item._id} className="border-slate-800/50">
                      <TableCell className="font-mono text-emerald-500">{index + 1}.</TableCell>
                      <TableCell>
                        <div className="font-medium text-slate-200">{item.product.name}</div>
                        <Badge variant="outline" className="text-[10px] border-slate-700 text-slate-500 mt-1">
                          ID: {item.product._id}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <span className="bg-slate-800 px-3 py-1 rounded-md border border-slate-700 text-white font-mono">
                          {item.amount}
                        </span>
                      </TableCell>
                      <TableCell className="text-slate-300">
                        {item.product.price.toLocaleString()} PLN
                      </TableCell>
                      <TableCell className="text-right font-bold text-emerald-400">
                        {(item.product.price * item.amount).toLocaleString()} PLN
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* SUMMARY PANEL */}
            <div className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-center p-8 bg-slate-800/30 border border-slate-700 rounded-xl backdrop-blur-sm">
              <div>
                <h3 className="text-lg font-semibold text-slate-200">Order Summary</h3>
                <p className="text-sm text-slate-400">Status: <span className="text-orange-400 font-mono text-xs">{activeOrder.status}</span></p>
              </div>
              
              <div className="flex flex-col md:flex-row items-center gap-8 w-full md:w-auto">
                <div className="text-right">
                  <span className="text-slate-400 block text-sm uppercase tracking-wider font-semibold">Total Amount</span>
                  <span className="text-3xl font-black text-white italic">
                    {totalCartValue.toLocaleString()} <small className="text-emerald-400 not-italic">PLN</small>
                  </span>
                </div>

                <Button 
                  onClick={handleApproveOrder}
                  className="w-full md:w-auto bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-12 py-6 text-lg transition-all shadow-lg shadow-emerald-500/20"
                >
                  Approve Order
                </Button>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}