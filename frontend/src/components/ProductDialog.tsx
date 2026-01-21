"use client"
import * as React from "react"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Product } from "./types"

interface ProductDialogProps {
    product: Product;
}

export default function ProductDialog({product}: ProductDialogProps) {
  const [open, setOpen] = React.useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
            <div
                className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 hover:border-cyan-500/50 trantion-all duration-300 hover:shadow-lg hover:shadow-cyan-500/10"
                >
                <div className="mb-4">{product.name}</div>
                <h3 className="text-xl font-semibold text-white mb-3">
                    {product.price}
                </h3>
                <p className="text-gray-400 leading-relaxed">
                    {product.description}
                </p>
            </div>   
        </DialogTrigger>
        <DialogContent className="sm:max-w-[600px] bg-slate-900 text-white border-slate-700">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
                <div className="flex flex-col gap-4">
                    <div className="aspect-square w-full relative overflow-hidden rounded-xl border border-slate-700 bg-slate-800">
                        <img 
                        src={product.imageUrl} 
                        alt={product.name}
                        className="object-cover w-full h-full hover:scale-105 transition-transform duration-300"
                        />
                    </div>
                    <div className="text-2xl font-bold text-cyan-400 px-1">
                        {product.price}
                    </div>
                </div>
                <div className="flex flex-col gap-3">
                    <div>
                        <h2 className="text-2xl font-semibold tracking-tight">{product.name}</h2>
                        <div className="h-1 w-12 bg-cyan-500 mt-2 rounded-full" />
                    </div>
                    <p className="text-sm text-gray-400 leading-relaxed overflow-y-auto max-h-[150px] pr-2">
                        {product.description}
                    </p>
                   
                </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
                <DialogClose asChild>
                <Button variant="ghost" className="text-gray-400 hover:text-white">Close</Button>
                </DialogClose>
                <Button className="bg-cyan-600 hover:bg-cyan-500 text-white">
                    Add to cart
                </Button>
            </DialogFooter>
            </DialogContent>
    </Dialog>
  )
}