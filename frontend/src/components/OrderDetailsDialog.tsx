import { Eye, Package } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Order } from "@/components/types"

interface OrderDetailsDialogProps {
  order: Order
}

export function OrderDetailsDialog({ order }: OrderDetailsDialogProps) {
  const calculateTotal = () => {
    return order.products.reduce((acc, item) => acc + (item.product.price * item.amount), 0)
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button 
            variant="ghost" 
            size="sm" 
            className="text-cyan-400 hover:text-cyan-300 hover:bg-cyan-950/30 flex items-center gap-2"
        >
          <Package className="w-4 h-4" />
          {order.products.length} items
        </Button>
      </DialogTrigger>
      
      <DialogContent className="max-w-3xl bg-slate-900 border-slate-800 text-slate-100 max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            Order Details <span className="text-slate-500 font-mono text-base">#{order._id}</span>
          </DialogTitle>
          <DialogDescription className="text-slate-400">
             Purchased by: <span className="text-white font-medium">{order.email}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 border rounded-md border-slate-800">
          <Table>
            <TableHeader className="bg-slate-800/50">
              <TableRow className="border-slate-800 hover:bg-transparent">
                <TableHead className="text-slate-300">Product Name</TableHead>
                <TableHead className="text-right text-slate-300">Price</TableHead>
                <TableHead className="text-center text-slate-300">Qty</TableHead>
                <TableHead className="text-right text-slate-300">Subtotal</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {order.products.map((item, index) => (
                <TableRow key={index} className="border-slate-800 hover:bg-slate-800/30">
                  <TableCell>
                    <div className="font-medium text-slate-200">{item.product.name}</div>
                    <div className="text-xs text-slate-500 font-mono">{item.product._id}</div>
                  </TableCell>
                  <TableCell className="text-right text-slate-400">
                    {item.product.price.toLocaleString()} PLN
                  </TableCell>
                  <TableCell className="text-center font-bold text-white">
                    x{item.amount}
                  </TableCell>
                  <TableCell className="text-right font-medium text-emerald-400">
                    {(item.product.price * item.amount).toLocaleString()} PLN
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="flex justify-end mt-4 pt-4 border-t border-slate-800">
            <div className="text-right">
                <span className="text-slate-400 text-sm uppercase mr-4">Total Amount:</span>
                <span className="text-2xl font-bold text-white">
                    {calculateTotal().toLocaleString()} <span className="text-emerald-500 text-lg">PLN</span>
                </span>
            </div>
        </div>

      </DialogContent>
    </Dialog>
  )
}