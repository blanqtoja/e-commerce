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
import { useAuth } from '@/hooks/useAuth'

interface CartItem {
    product: Product;
    amount: number;
}

export const Route = createFileRoute('/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const [cartItems, setCartItems] = React.useState<CartItem[]>([]);
  const [isCartLoading, setIsCartLoading] = React.useState(true);
  const [orderId, setOrderId] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (isAuthLoading || !user?.id) return;

    const fetchOrder = async () => {
      try {
        const response = await fetch(`http://localhost:3000/cart/${user.id}`);
        const data = await response.json();
        
        const activeOrder = Array.isArray(data) ? data[0] : data;
        
        if (activeOrder) {
          setCartItems(activeOrder.products || []);
          setOrderId(activeOrder._id); // Zapisujemy ID zamówienia do PATCH
        }
      } catch (error) {
        console.error(error);
      } finally {
        setIsCartLoading(false);
      }
    };
    fetchOrder();
  }, [user?.id, isAuthLoading]);
 

  const handleDeleteProduct = async (productId: string) => {
    // 1. Znajdź aktualne zamówienie (zakładamy, że masz do niego ID lub pobieramy je z pierwszego fetchu)
    // Jeśli Twój endpoint /cart/:userid zwraca obiekt z _id zamówienia:
    const orderId = (cartItems as any)._originalOrderId; // Musisz zapisać ID zamówienia podczas fetchu

    // 2. Przygotuj nową listę produktów bez usuwanego elementu
    const updatedProducts = cartItems
      .filter(item => item.product._id !== productId)
      .map(item => ({
        product: item.product._id, // Backend oczekuje ID produktu
        amount: item.amount
      }));

    try {
      const response = await fetch(`http://localhost:3000/orders/id/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ products: updatedProducts })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Błąd podczas usuwania");
      }

      // 3. Aktualizuj stan lokalny po sukcesie
      setCartItems(prev => prev.filter(item => item.product._id !== productId));
    } catch (error) {
      console.error("Delete error:", error);
      alert("Nie można usunąć produktu (prawdopodobnie zamówienie jest już zatwierdzone)");
    }
  };

  

  const total = cartItems.reduce((acc, item) => acc + (item.product.price * item.amount), 0);

  if (isAuthLoading) {
    return <div className="flex justify-center items-center h-screen text-cyan-500">Inicjalizacja systemów...</div>;
  }

  if (isCartLoading) {
    return <div className="flex justify-center items-center h-screen text-cyan-500 animate-pulse">Pobieranie zawartości kontenera...</div>;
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
              <TableHead className="w-[50px]"></TableHead>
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
                  <TableCell>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => handleDeleteProduct(item.product._id)}
                      className="text-slate-500 hover:text-red-400 hover:bg-red-400/10 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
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