import { useState } from "react"
import { useRouter } from "@tanstack/react-router"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useServerFn } from "@tanstack/react-start"
import { Pencil, Loader2, Save } from "lucide-react"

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
import { Textarea } from "@/components/ui/textarea"
import { updateProductFn } from "@/server/products"
import { Product } from "@/components/types"

interface EditProductDialogProps {
  product: Product
}

export function EditProductDialog({ product }: EditProductDialogProps) {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const router = useRouter()

  const [formData, setFormData] = useState({
    name: product.name,
    price: product.price.toString(),
    description: product.description || "",
    categories: product.categories?.join(", ") || ""
  })

  const updateProduct = useServerFn(updateProductFn)

  const mutation = useMutation({
    mutationFn: updateProduct,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['product', product._id] })
      await queryClient.invalidateQueries({ queryKey: ['products'] })
      
      alert("Produkt zaktualizowany!")
      setOpen(false)
    },
    onError: (err) => alert(`Błąd: ${err.message}`)
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    const categoriesArray = formData.categories
      .split(',')
      .map(cat => cat.trim())
      .filter(cat => cat.length > 0)

    mutation.mutate({
      data: {
        id: product._id,
        name: formData.name,
        price: parseFloat(formData.price),
        description: formData.description,
        categories: categoriesArray
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="bg-slate-800 border-slate-700 hover:bg-slate-700 text-cyan-400">
          <Pencil className="w-4 h-4 mr-2" />
          Edytuj Produkt
        </Button>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-[500px] bg-slate-900 border-slate-700 text-slate-100">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Edycja Produktu</DialogTitle>
            <DialogDescription className="text-slate-400">
              ID: <span className="font-mono text-xs text-slate-500">{product.id}</span> (nieedytowalne)
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            {/* Nazwa */}
            <div className="grid gap-2">
              <Label htmlFor="name">Nazwa produktu</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))}
                className="bg-slate-800 border-slate-700"
              />
            </div>

            {/* Cena */}
            <div className="grid gap-2">
              <Label htmlFor="price">Cena (PLN)</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                value={formData.price}
                onChange={(e) => setFormData(p => ({ ...p, price: e.target.value }))}
                className="bg-slate-800 border-slate-700"
              />
            </div>

            {/* Opis */}
            <div className="grid gap-2">
              <Label htmlFor="description">Opis</Label>
              <Textarea
                id="description"
                rows={4}
                value={formData.description}
                onChange={(e) => setFormData(p => ({ ...p, description: e.target.value }))}
                className="bg-slate-800 border-slate-700"
              />
            </div>

            {/* Kategorie */}
            <div className="grid gap-2">
              <Label htmlFor="categories">Kategorie (oddzielone przecinkami)</Label>
              <Input
                id="categories"
                placeholder="np. elektronika, promocja, nowość"
                value={formData.categories}
                onChange={(e) => setFormData(p => ({ ...p, categories: e.target.value }))}
                className="bg-slate-800 border-slate-700"
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)} className="hover:bg-slate-800 text-slate-400">
              Anuluj
            </Button>
            <Button type="submit" disabled={mutation.isPending} className="bg-cyan-600 hover:bg-cyan-500">
              {mutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
              Zapisz zmiany
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}