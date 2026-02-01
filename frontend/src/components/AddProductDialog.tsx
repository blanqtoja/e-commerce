import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useServerFn } from "@tanstack/react-start"
import { Plus, Loader2, Save, PackagePlus, Sparkles } from "lucide-react"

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
import { addProductFn, generateDescriptionFn } from "@/server/products"

export function AddProductDialog() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const addProduct = useServerFn(addProductFn)

  const [formData, setFormData] = useState({
    name: "",
    price: "",
    weight: "",
    description: "",
    categories: ""
  })

  const mutation = useMutation({
    mutationFn: addProduct,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['products'] })
      
      alert("Produkt został dodany pomyślnie!")
      setOpen(false)
      setFormData({ name: "", price: "", weight: "", description: "", categories: "" })
    },
    onError: (err) => alert(`Błąd: ${err.message}`)
  })

  const generateDescription = useServerFn(generateDescriptionFn)

  const generateMutation = useMutation({
    mutationFn: generateDescription,
    onSuccess: (generatedText) => {
      // Wpisz wygenerowany tekst do formularza
      setFormData(prev => ({ ...prev, description: generatedText }))
    },
    onError: (err) => alert(`Błąd AI: ${err.message}`)
  })

  const handleGenerateClick = () => {
    if (!formData.name) {
      alert("Wpisz przynajmniej nazwę produktu, aby wygenerować opis.")
      return
    }

    generateMutation.mutate({
      data: {
        name: formData.name,
        price: formData.price,
        weight: formData.weight,
        categories: formData.categories
      }
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    const categoriesArray = formData.categories
      .split(',')
      .map(cat => cat.trim())
      .filter(cat => cat.length > 0)

    mutation.mutate({
      data: {
        name: formData.name,
        price: parseFloat(formData.price),
        weight: parseFloat(formData.weight),
        description: formData.description,
        categories: categoriesArray
      }
    })
  }

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-lg shadow-emerald-500/20 transition-all">
          <Plus className="w-5 h-5 mr-2" />
          Dodaj Produkt
        </Button>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-[500px] bg-slate-900 border-slate-700 text-slate-100">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
                <PackagePlus className="text-emerald-500"/> 
                Dodaj Nowy Produkt
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              Wypełnij formularz, aby dodać nowy asortyment do sklepu.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="add-name">Nazwa produktu *</Label>
              <Input
                id="add-name"
                required
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className="bg-slate-800 border-slate-700 focus:border-emerald-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                <Label htmlFor="add-price">Cena (PLN) *</Label>
                <Input
                    id="add-price"
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={formData.price}
                    onChange={(e) => handleChange('price', e.target.value)}
                    className="bg-slate-800 border-slate-700 focus:border-emerald-500"
                />
                </div>

                <div className="grid gap-2">
                <Label htmlFor="add-weight">Waga (kg) *</Label>
                <Input
                    id="add-weight"
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={formData.weight}
                    onChange={(e) => handleChange('weight', e.target.value)}
                    className="bg-slate-800 border-slate-700 focus:border-emerald-500"
                />
                </div>
            </div>

            <div className="grid gap-2">
              <div className="flex justify-between items-center">
                <Label htmlFor="add-description">Opis *</Label>
                <Button 
                    type="button" // button nie wysyla formualrza
                    variant="ghost" 
                    size="sm"
                    onClick={handleGenerateClick}
                    disabled={generateMutation.isPending || !formData.name}
                    className="h-6 text-xs text-purple-400 hover:text-purple-300 hover:bg-purple-900/20"
                >
                    {generateMutation.isPending ? (
                        <>
                            <Loader2 className="w-3 h-3 mr-1 animate-spin" /> 
                            Generowanie...
                        </>
                    ) : (
                        <>
                            <Sparkles className="w-3 h-3 mr-1" /> 
                            Generuj z AI
                        </>
                    )}
                </Button>
              </div>
              <Textarea
                id="add-description"
                rows={5}
                required
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                className="bg-slate-800 border-slate-700 focus:border-emerald-500 font-mono text-sm max-h-60 overflow-y-auto resize-y"
                placeholder="Wpisz opis ręcznie lub wygeneruj przyciskiem powyżej..."
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="add-categories">Kategorie (oddzielone przecinkami)</Label>
              <Input
                id="add-categories"
                placeholder="np. lato, promocja, wyprzedaż"
                value={formData.categories}
                onChange={(e) => handleChange('categories', e.target.value)}
                className="bg-slate-800 border-slate-700 focus:border-emerald-500"
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)} className="hover:bg-slate-800 text-slate-400">
              Anuluj
            </Button>
            <Button type="submit" disabled={mutation.isPending} className="bg-emerald-600 hover:bg-emerald-500 text-white">
              {mutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
              Zapisz produkt
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}