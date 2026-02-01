import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Loader2, ShoppingBag } from "lucide-react"
import { Order } from "./types"

interface CheckoutDialogProps {
  order: Order
  totalValue: number
  isLoading: boolean
  onConfirm: (data: { email: string; phone: string }) => void
  children: React.ReactNode // dzieki - przyciski
}

export function CheckoutDialog({ 
  order, 
  totalValue, 
  isLoading, 
  onConfirm, 
  children 
}: CheckoutDialogProps) {
  const [open, setOpen] = useState(false)
  
  const [formData, setFormData] = useState({
    email: "",
    phone: ""
  })

  useEffect(() => {
    if (open && order) {
      setFormData({
        email: order.email || "",
        phone: order.phone || ""
      })
    }
  }, [open, order])

  const handleSubmit = () => {
    // nie zamykamy modal, bo zamnie go nadrzedny komponent lub blad
    onConfirm(formData)
    if (!isLoading) setOpen(false) 
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-[500px] bg-slate-900 border-slate-700 text-slate-100">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            <ShoppingBag className="text-emerald-500" />
            Finalize Order
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            Verify your contact details and order summary before confirming.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 py-4">
          <div className="grid gap-4">
            <h3 className="font-semibold text-slate-200">Contact Details</h3>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="email" className="text-right text-slate-400">
                Email
              </Label>
              <Input
                id="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                className="col-span-3 bg-slate-800 border-slate-700 text-white"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="phone" className="text-right text-slate-400">
                Phone
              </Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                placeholder="+48 000 000 000"
                className="col-span-3 bg-slate-800 border-slate-700 text-white"
              />
            </div>
          </div>

          <Separator className="bg-slate-700" />

          <div className="space-y-3">
            <h3 className="font-semibold text-slate-200">Order Summary</h3>
            <div className="max-h-[150px] overflow-y-auto pr-2 space-y-2 scrollbar-thin scrollbar-thumb-slate-700">
              {order.products.map((item) => (
                <div key={item._id} className="flex justify-between text-sm">
                  <span className="text-slate-300">
                    <span className="text-emerald-500 font-mono mr-2">{item.amount}x</span>
                    {item.product.name}
                  </span>
                  <span className="text-slate-400">
                    {(item.product.price * item.amount).toLocaleString()} PLN
                  </span>
                </div>
              ))}
            </div>
          </div>

          <Separator className="bg-slate-700" />

          <div className="flex justify-between items-center bg-slate-800/50 p-3 rounded-lg border border-slate-700">
            <span className="font-bold text-slate-300 uppercase tracking-wide text-sm">Total Cost</span>
            <span className="text-2xl font-bold text-white">
              {totalValue.toLocaleString()} <span className="text-emerald-500 text-lg">PLN</span>
            </span>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => setOpen(false)} className="border-slate-700 hover:bg-slate-800 text-slate-300">
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={isLoading}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-8"
          >
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Confirm Order
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}