import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useServerFn } from '@tanstack/react-start'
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
import { getCartFn, approveOrderFn, updateCartItemQuantityFn, removeCartItemFn } from '@/server/cart'
import { logoutFn } from '@/server/auth'
import { getCategoriesFn } from '@/server/categories'
import { Loader2, Trash2 } from 'lucide-react'
import { CartItemQuantity } from '@/components/CartItemQuantity'
import { CheckoutDialog } from '@/components/CheckoutDialog'

export const Route = createFileRoute('/_authed/cart')({
  component: CartComponent,
})

function CartComponent() {
  const router = useRouter()
  const queryClient = useQueryClient()

  const { user } = Route.useRouteContext() // dane z kontekstu layoutu

  const cartQuery = useQuery({
    queryKey: ['cart'],
    queryFn: () => getCartFn(),
    retry: 1, 
  })

  const categoriesQuery = useQuery({ 
    queryKey: ['categories'], 
    queryFn: () => getCategoriesFn() 
  })

  // zatwierdzanie zamowienia
  const approveOrderServerFn = useServerFn(approveOrderFn)
  const approveMutation = useMutation({
    mutationFn: approveOrderServerFn,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['cart'] })
      alert('Zamówienie zostało wysłane do realizacji')
    },
    onError: (err) => alert(`Wystąpił błąd: ${err.message}`)
  })

  // wylogowanie
  const logoutServerFn = useServerFn(logoutFn)
  const logoutMutation = useMutation({
    mutationFn: logoutServerFn,
    onSuccess: async () => {
        await queryClient.invalidateQueries()
        await router.invalidate()
    }
  })

  // update ilosci
  const updateQuantityMutation = useMutation({
    mutationFn: useServerFn(updateCartItemQuantityFn),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
    onError: (err) => console.error("Błąd aktualizacji ilości", err)
  })

  // usuwanie produktu
  const removeMutation = useMutation({
    mutationFn: useServerFn(removeCartItemFn),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
    onError: (err) => console.error("Błąd usuwania", err)
  })

  const activeOrder = cartQuery.data?.[0] // zabezpieczenie przed wieloma koszykami - sztuczny przypadek

  const totalCartValue = activeOrder?.products.reduce((acc, item) => {
    return acc + (item.product.price * item.amount)
  }, 0) || 0

  const handleCheckoutConfirm = (contactData: { email: string; phone: string }) => {
    if (activeOrder?._id) {
        approveMutation.mutate({ 
            data: { 
                orderId: activeOrder._id,
                email: contactData.email,
                phone: contactData.phone
            } 
        })
    }
  }

  const handleQuantityUpdate = (productId: string, newAmount: number) => {
    updateQuantityMutation.mutate({ data: { productId, newAmount } })
  }

  const handleRemove = (productId: string) => {
    if(confirm("Czy na pewno chcesz usunąć ten produkt?")) {
        removeMutation.mutate({ data: { productId } })
    }
  }
  
  const handleApprove = () => {
    if (activeOrder?._id) {
      approveMutation.mutate({ data: { orderId: activeOrder._id } })
    }
  }

  if (cartQuery.isPending) {
    return <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">Ładowanie koszyka...</div>
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-slate-100">
      
      <section className="fixed top-4 left-0 right-0 z-50 flex justify-center px-6 pointer-events-none">
        <div className="pointer-events-auto w-full max-w-7xl">
          <NavMenu 
            user={user} 
            categories={categoriesQuery.data ?? []} 
          />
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

          <div className="flex items-center gap-4 bg-slate-800/40 p-2 rounded-lg border border-slate-700">
            <span className="text-sm px-3 text-slate-300">
              User: <b className="text-emerald-400">{user.email}</b>
            </span>
            <Button 
                onClick={() => logoutMutation.mutate()} 
                disabled={logoutMutation.isPending}
                variant="destructive" 
                size="sm"
            >
              Logout
            </Button>
          </div>
        </div>
      </section>

      {/* TABELA KOSZYKA */}
      <section className="py-8 px-6 max-w-7xl mx-auto">
        {!activeOrder || activeOrder.products.length === 0 ? (
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-20 text-center backdrop-blur-sm">
             
            <p className="text-slate-500 text-xl italic mt-4">Your cart is currently empty.</p>
            <Button className="mt-6" variant="outline" onClick={() => router.navigate({ to: '/products'})}>
                Go to Products
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden backdrop-blur-sm">
              <Table>
                <TableHeader className="bg-slate-800/50">
                  <TableRow className="hover:bg-transparent border-slate-700">
                    <TableHead className="text-slate-300 font-bold w-[80px]">Item</TableHead>
                    <TableHead className="text-slate-300 font-bold">Product Name</TableHead>
                    <TableHead className="text-center text-slate-300 font-bold w-[180px]">Quantity</TableHead>
                    <TableHead className="text-slate-300 font-bold">Unit Price</TableHead>
                    <TableHead className="text-right text-slate-300 font-bold">Total</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activeOrder.products.map((item, index) => {
                    const isProcessing = updateQuantityMutation.isPending || removeMutation.isPending
                    
                    return (
                    <TableRow key={item._id} className="border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                      <TableCell className="font-mono text-emerald-500">{index + 1}.</TableCell>
                      
                      <TableCell>
                        <div className="font-medium text-slate-200">{item.product.name}</div>
                        <Badge variant="outline" className="text-[10px] border-slate-700 text-slate-500 mt-1">
                          ID: {item.product._id}
                        </Badge>
                      </TableCell>

                      {/* KOLUMNA ILOŚCI */}
                      <TableCell>
                        <div className="flex items-center justify-center gap-2">
                          <CartItemQuantity 
                            itemId={item.product._id}
                            initialAmount={item.amount}
                            isLoading={isProcessing}
                            onUpdate={handleQuantityUpdate}
                          />
                        </div>
                      </TableCell>

                      <TableCell className="text-slate-300">
                        {item.product.price.toLocaleString()} PLN
                      </TableCell>
                      
                      <TableCell className="text-right font-bold text-emerald-400">
                        {(item.product.price * item.amount).toLocaleString()} PLN
                      </TableCell>

                      {/* KOLUMNA USUWANIA */}
                      <TableCell>
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-slate-500 hover:text-red-500 hover:bg-red-500/10"
                            onClick={() => handleRemove(item.product._id)}
                            disabled={isProcessing}
                        >
                            {removeMutation.isPending && removeMutation.variables?.data.productId === item.product._id 
                                ? <Loader2 className="w-4 h-4 animate-spin" /> 
                                : <Trash2 className="w-4 h-4" />
                            }
                        </Button>
                      </TableCell>
                    </TableRow>
                  )})}
                </TableBody>
              </Table>
            </div>

            <div className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-center p-8 bg-slate-800/30 border border-slate-700 rounded-xl backdrop-blur-sm shadow-xl">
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

                <CheckoutDialog
                    order={activeOrder}
                    totalValue={totalCartValue}
                    isLoading={approveMutation.isPending}
                    onConfirm={handleCheckoutConfirm}
                >
                    <Button 
                      className="w-full md:w-auto bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-12 py-6 text-lg transition-all shadow-lg shadow-emerald-500/20"
                    >
                      Process Order
                    </Button>
                </CheckoutDialog>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}