import { createFileRoute } from '@tanstack/react-router'
import { ShoppingBag, Trash2, CreditCard } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Product } from '@/components/types'
import React from 'react'

interface CartItem {
    product: Product;
    amount: number;
}

export const Route = createFileRoute('/cart/$userId')({
  component: RouteComponent,
})
function RouteComponent() {
  const { orderId } = Route.useParams()
  const [cartItems, setCartItems] = React.useState<CartItem[]>([])
  const [isLoading, setIsLoading] = React.useState(true)

  React.useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await fetch(`http://localhost:3000/orders/products/${orderId}`)
        if (!response.ok) throw new Error("Błąd pobierania danych")
        const data = await response.json()
        setCartItems(data) // data to tablica obiektów { product, amount }
      } catch (error) {
        console.error("Error fetching products from order", error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchOrder()
  }, [orderId])

  // Obliczanie sumy całkowitej
  const total = cartItems.reduce((acc, item) => {
    return acc + (item.product.price * item.amount)
  }, 0)

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64 text-cyan-500 animate-pulse">
        Inicjalizacja systemów...
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      {/* ... nagłówek koszyka ... */}

      <div className="rounded-md border border-cyan-500/20 bg-black/40">
        <Table>
          <TableHeader>
            <TableRow className="border-cyan-500/20">
              <TableHead className="text-cyan-400">Produkt</TableHead>
              <TableHead className="text-center text-cyan-400">Ilość</TableHead>
              <TableHead className="text-right text-cyan-400">Cena jdn.</TableHead>
              <TableHead className="text-right text-cyan-400">Suma</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cartItems.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-10 text-muted-foreground">
                  Koszyk jest pusty
                </TableCell>
              </TableRow>
            ) : (
              cartItems.map((item) => (
                <TableRow key={item.product._id} className="border-cyan-500/10">
                  <TableCell className="font-medium text-slate-200">
                    {item.product.name}
                  </TableCell>
                  <TableCell className="text-center font-mono">
                    {item.amount}
                  </TableCell>
                  <TableCell className="text-right">
                    ${item.product.price.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-right font-bold text-cyan-100">
                    ${(item.amount * item.product.price).toFixed(2)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
          <TableFooter className="bg-cyan-950/20">
            <TableRow>
              <TableCell colSpan={3} className="text-lg font-semibold text-white">Łączna kwota</TableCell>
              <TableCell className="text-right text-xl font-bold text-cyan-400">
                ${total.toFixed(2)}
              </TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </div>
    </div>
  )
}