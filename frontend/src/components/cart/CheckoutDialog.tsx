import React from "react"
import { CreditCard, Loader2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

interface CheckoutDialogProps {
  orderId: string | null
  email: string
  phone: string
  username: string
  onSuccess: () => void
}

export function CheckoutDialog({ 
  orderId, 
  email, 
  phone, 
  username,
  onSuccess 
}: CheckoutDialogProps) {
  const [isPending, setIsPending] = React.useState(false)
  const [isOpen, setIsOpen] = React.useState(false)

  const handleOrder = async () => {
    if (!orderId) {
      alert("Brak ID zamówienia")
      return
    }

    setIsPending(true)
    try {
      const response = await fetch(`http://localhost:3000/orders/id/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "APPROVED",
          ack_date: new Date(),
        }),
      })

      if (!response.ok) throw new Error("Błąd serwera")
      
      setIsOpen(false)
      onSuccess()
    } catch (error) {
      console.error("Błąd podczas składania zamówienia:", error)
      alert("Błąd podczas przetwarzania zamówienia")
    } finally {
      setIsPending(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="bg-cyan-600 hover:bg-cyan-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]">
          <CreditCard className="mr-2 h-4 w-4" /> Zatwierdź i Zapłać
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] bg-slate-950 border-cyan-500/30 text-slate-100">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-cyan-400">Podsumowanie zamówienia</DialogTitle>
          <DialogDescription className="text-slate-400">
            Zamówienie nr <span className="text-cyan-500 font-mono">{orderId}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="border-b border-cyan-500/20 pb-4">
            <p className="text-sm text-slate-400">Imię i Nazwisko</p>
            <p className="text-lg font-semibold text-slate-100">{username}</p>
          </div>
          
          <div className="border-b border-cyan-500/20 pb-4">
            <p className="text-sm text-slate-400">Email</p>
            <p className="text-lg font-semibold text-slate-100">{email}</p>
          </div>
          
          <div className="border-b border-cyan-500/20 pb-4">
            <p className="text-sm text-slate-400">Numer telefonu</p>
            <p className="text-lg font-semibold text-slate-100">{phone}</p>
          </div>
        </div>

        <div className="flex gap-3 pt-4">
          <Button 
            variant="outline"
            onClick={() => setIsOpen(false)}
            className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-900"
          >
            <X className="mr-2 h-4 w-4" /> Anuluj
          </Button>
          <Button 
            onClick={handleOrder}
            disabled={isPending}
            className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white"
          >
            {isPending ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Przetwarzanie...</>
            ) : (
              "Zamów"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}