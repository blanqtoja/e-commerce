import { useState, useMemo } from 'react'
import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { ArrowUpDown, Calendar, Package, ShieldAlert } from 'lucide-react'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { NavMenu } from "@/components/NavMenu"

import { getAllOrdersFn } from '@/server/orders'
import { getCurrentUserFn } from '@/server/auth'
import { getCategoriesFn } from '@/server/categories'
import { Order } from '@/components/types'
import { OrderStatusSelect } from '@/components/OrderStatusSelect'
import { OrderDetailsDialog } from '@/components/OrderDetailsDialog'

export const Route = createFileRoute('/_authed/admin/orders')({
  component: AdminOrdersPage,
})

function AdminOrdersPage() {
  const router = useRouter()

  const ordersQuery = useQuery({
    queryKey: ['admin-orders'],
    queryFn: () => getAllOrdersFn(),
  })

  const userQuery = useQuery({ queryKey: ['user'], queryFn: () => getCurrentUserFn() })
  const categoriesQuery = useQuery({ queryKey: ['categories'], queryFn: () => getCategoriesFn() })

  const [searchTerm, setSearchTerm] = useState('')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')

  const processedOrders = useMemo(() => {
    if (!ordersQuery.data) return []

    let result = ordersQuery.data.filter(o => o.status !== 'NOT_APPROVED')

    if (searchTerm) {
      const lowerTerm = searchTerm.toLowerCase()
      result = result.filter(o => 
        o._id.toLowerCase().includes(lowerTerm) || 
        o.email?.toLowerCase().includes(lowerTerm) ||
        o.status.toLowerCase().includes(lowerTerm)
      )
    }

    result.sort((a, b) => {
      const dateA = new Date(a.ack_date || 0).getTime()
      const dateB = new Date(b.ack_date || 0).getTime()
      return sortOrder === 'asc' ? dateA - dateB : dateB - dateA
    })

    return result
  }, [ordersQuery.data, searchTerm, sortOrder])

  if (userQuery.data && userQuery.data.role !== 'ADMIN') {
      return (
          <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white gap-4">
              <ShieldAlert className="w-12 h-12 text-red-500"/>
              <h1 className="text-2xl font-bold">Access Denied</h1>
              <p>You do not have permission to view this page.</p>
          </div>
      )
  }

  const calculateTotal = (order: Order) => {
    return order.products.reduce((acc, item) => acc + (item.product.price * item.amount), 0)
  }

  if (ordersQuery.isPending) return <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">Loading Admin Panel...</div>

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-slate-100">
      
      <section className="fixed top-4 left-0 right-0 z-50 flex justify-center px-6 pointer-events-none">
        <div className="pointer-events-auto w-full max-w-7xl">
          <NavMenu 
            user={userQuery.data ?? null} 
            categories={categoriesQuery.data ?? []} 
          />
        </div>
      </section>

      <section className="relative pt-32 pb-10 px-6">
        <div className="max-w-7xl mx-auto border-b border-slate-700/50 pb-6 flex justify-between items-end">
            <div>
                <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-red-500 to-orange-500">
                Manage Orders
                </h1>
                <p className="text-slate-400 mt-2">Administrative control panel for client orders.</p>
            </div>
            <div className="bg-red-500/10 text-red-400 px-3 py-1 rounded border border-red-500/20 text-xs font-mono uppercase">
                Admin Mode
            </div>
        </div>
      </section>

      <section className="py-8 px-6 max-w-7xl mx-auto">
        
        {/* Pasek narzędzi */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 bg-slate-800/30 p-4 rounded-xl border border-slate-700">
            <div className="flex items-center gap-3 w-full md:w-auto">
                <span className="text-sm font-semibold text-slate-400">Search:</span>
                <Input 
                    placeholder="Search by ID, Status or Email..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full md:w-64 bg-slate-900 border-slate-700 text-white"
                />
            </div>
            <div className="text-sm text-slate-500">
                Total Orders: <span className="text-white font-bold">{processedOrders.length}</span>
            </div>
        </div>

        {/* Tabela */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden backdrop-blur-sm">
          <Table>
            <TableHeader className="bg-slate-800/50">
              <TableRow className="hover:bg-transparent border-slate-700">
                <TableHead className="w-[50px] text-slate-400">#</TableHead>
                <TableHead className="text-slate-300 font-bold">Client / Order ID</TableHead>
                
                <TableHead className="text-slate-300 font-bold cursor-pointer hover:text-white" onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}>
                    <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" /> Date <ArrowUpDown className="w-3 h-3"/>
                    </div>
                </TableHead>
                
                <TableHead className="text-slate-300 font-bold">Items</TableHead>
                <TableHead className="text-slate-300 font-bold">Total</TableHead>
                {/* ZMIANA: Kolumna Status jest teraz "Action" */}
                <TableHead className="text-right text-slate-300 font-bold w-[180px]">Change Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {processedOrders.length > 0 ? (
                processedOrders.map((order, index) => (
                  <TableRow key={order._id} className="border-slate-800/50 hover:bg-slate-800/30">
                    <TableCell className="text-slate-500 font-mono">{index + 1}.</TableCell>
                    
                    <TableCell>
                        <div className="text-slate-200 font-medium">{order.email}</div>
                        <div className="font-mono text-xs text-slate-500">{order._id}</div>
                    </TableCell>

                    <TableCell className="text-slate-400">
                        {order.ack_date ? new Date(order.ack_date).toLocaleDateString() : 'N/A'}
                    </TableCell>

                    <TableCell>
                      <OrderDetailsDialog order={order} />
                    </TableCell>

                    <TableCell className="font-bold text-white">
                        {calculateTotal(order).toLocaleString()} PLN
                    </TableCell>

                    <TableCell className="text-right">
                        {/* TU UŻYWAMY NASZEGO INTELIGENTNEGO SELECTA */}
                        <div className="flex justify-end">
                            <OrderStatusSelect 
                                orderId={order._id} 
                                currentStatus={order.status} 
                            />
                        </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-40 text-center text-slate-500 italic">
                    No orders found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </section>
    </div>
  )
}