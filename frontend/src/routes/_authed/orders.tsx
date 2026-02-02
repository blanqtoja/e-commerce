import { useState, useMemo } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { ArrowUpDown, Calendar, Package, Info, Star } from 'lucide-react'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { NavMenu } from "@/components/NavMenu"

import { getUserOrdersHistoryFn } from '@/server/orders'
import { getCurrentUserFn } from '@/server/auth'
import { getCategoriesFn } from '@/server/categories'
import { Order } from '@/components/types'
import { AddOpinionDialog } from '@/components/AddOpinionDialog'

export const Route = createFileRoute('/_authed/orders')({
  component: OrdersHistoryPage,
})

function OrdersHistoryPage() {
  const ordersQuery = useQuery({
    queryKey: ['orders-history'],
    queryFn: () => getUserOrdersHistoryFn(),
  })

  const userQuery = useQuery({ queryKey: ['user'], queryFn: () => getCurrentUserFn() })
  const categoriesQuery = useQuery({ queryKey: ['categories'], queryFn: () => getCategoriesFn() })

  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')

  const processedOrders = useMemo(() => {
    if (!ordersQuery.data) return []

    let result = [...ordersQuery.data]

    // filtry
    if (statusFilter !== 'ALL') {
      result = result.filter(order => order.status === statusFilter)
    }

    // sortowanie
    result.sort((a, b) => {
      const dateA = new Date(a.ack_date || 0).getTime()
      const dateB = new Date(b.ack_date || 0).getTime()
      return sortOrder === 'asc' ? dateA - dateB : dateB - dateA
    })

    return result
  }, [ordersQuery.data, statusFilter, sortOrder])

  const calculateTotal = (order: Order) => {
    return order.products.reduce((acc, item) => acc + (item.product.price * item.amount), 0)
  }

  // kolory statusow
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'APPROVED': return 'bg-blue-500/10 text-blue-400 border-blue-500/20'
      case 'COMPLETED': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
      case 'CANCELED': return 'bg-red-500/10 text-red-400 border-red-500/20'
      default: return 'bg-slate-800 text-slate-400'
    }
  }

  if (ordersQuery.isPending) {
    return <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">Ładowanie historii...</div>
  }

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
        <div className="max-w-7xl mx-auto border-b border-slate-700/50 pb-6">
            <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600">
              Order History
            </h1>
            <p className="text-slate-400 mt-2">Track your past purchases and check their status.</p>
        </div>
      </section>

      <section className="py-8 px-6 max-w-7xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 bg-slate-800/30 p-4 rounded-xl border border-slate-700">
            <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-slate-400">Filter by Status:</span>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[180px] bg-slate-900 border-slate-700 text-white">
                        <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-slate-700 text-white">
                        <SelectItem value="ALL">All Orders</SelectItem>
                        <SelectItem value="APPROVED">Approved</SelectItem>
                        <SelectItem value="COMPLETED">Completed</SelectItem>
                        <SelectItem value="CANCELED">Canceled</SelectItem>
                        <SelectItem value="NEW">New</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div className="text-sm text-slate-500">
                Found: <span className="text-white font-bold">{processedOrders.length}</span> orders
            </div>
        </div>

        <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden backdrop-blur-sm">
          <Table>
            <TableHeader className="bg-slate-800/50">
              <TableRow className="hover:bg-transparent border-slate-700">
                <TableHead className="w-[50px] text-slate-400">#</TableHead>
                <TableHead className="text-slate-300 font-bold">Order ID</TableHead>
                
                <TableHead className="text-slate-300 font-bold cursor-pointer hover:text-white transition-colors" onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}>
                    <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Date
                        <ArrowUpDown className={`w-3 h-3 ${sortOrder === 'asc' ? 'rotate-180' : ''} transition-transform`} />
                    </div>
                </TableHead>
                
                <TableHead className="text-slate-300 font-bold">Status</TableHead>
                <TableHead className="text-slate-300 font-bold">Items</TableHead>
                <TableHead className="text-right text-slate-300 font-bold">Total Amount</TableHead>
                <TableHead className="text-right text-slate-300 font-bold w-[140px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {processedOrders.length > 0 ? (
                processedOrders.map((order, index) => (
                  <TableRow key={order._id} className="border-slate-800/50 hover:bg-slate-800/30">
                    <TableCell className="text-slate-500 font-mono">{index + 1}.</TableCell>
                    <TableCell className="font-mono text-xs text-slate-400">
                        {order._id}
                    </TableCell>
                    <TableCell className="text-slate-200">
                        {order.ack_date ? new Date(order.ack_date).toLocaleDateString() : '-'}
                        <span className="text-xs text-slate-500 block">
                            {order.ack_date ? new Date(order.ack_date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ''}
                        </span>
                    </TableCell>
                    <TableCell>
                        <Badge variant="outline" className={`${getStatusColor(order.status)} border px-2 py-0.5`}>
                            {order.status}
                        </Badge>
                    </TableCell>
                    <TableCell className="text-slate-400 text-sm">
                        <div className="flex flex-col">
                            {order.products.slice(0, 2).map((item, i) => (
                                <span key={i} className="truncate max-w-[200px] flex items-center gap-1">
                                    <span className="text-slate-500 font-mono text-xs">x{item.amount}</span> {item.product.name}
                                </span>
                            ))}
                            {order.products.length > 2 && (
                                <span className="text-xs text-slate-600 italic">
                                    + {order.products.length - 2} more items...
                                </span>
                            )}
                        </div>
                    </TableCell>
                    <TableCell className="text-right font-bold text-white text-lg">
                        {calculateTotal(order).toLocaleString()} <span className="text-sm text-emerald-500 font-normal">PLN</span>
                    </TableCell>
                    <TableCell className="text-right">
                        {order.status === 'COMPLETED' && (!order.opinions || order.opinions.length === 0) && (
                            <AddOpinionDialog orderId={order._id} />
                        )}
                        {order.opinions && order.opinions.length > 0 && (
                            <div className="flex flex-col items-end justify-center h-full">
                                <div className="flex items-center gap-1 text-yellow-400 bg-yellow-400/10 px-2 py-1 rounded border border-yellow-400/20">
                                      <Star 
                                        className={'w-3 h-3'} 
                                      />
                                    <span className="font-bold">{order.opinions[0].stars}</span>
                                    <span className="text-yellow-400/50">/5</span>
                                </div>
                            </div>
                        )}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="h-40 text-center text-slate-500 italic">
                    <Package className="w-10 h-10 mx-auto mb-2 opacity-20" />
                    No orders found in history.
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