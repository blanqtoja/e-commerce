import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useServerFn } from "@tanstack/react-start"
import { Plus, Loader2, Save, PackagePlus, Sparkles, X } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { addProductFn, generateDescriptionFn } from "@/server/products"
import { getCategoriesFn } from "@/server/categories"
import { toast } from "sonner"

export function AddProductDialog() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  
  const categoriesQuery = useQuery({ 
    queryKey: ['categories'], 
    queryFn: () => getCategoriesFn() 
  })
  
  const addProduct = useServerFn(addProductFn)

  const [formData, setFormData] = useState({
    name: "",
    price: "",
    weight: "",
    description: "",
  })

  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [newCategoryInput, setNewCategoryInput] = useState("")

  const mutation = useMutation({
    mutationFn: addProduct,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['products'] })
      await queryClient.invalidateQueries({ queryKey: ['categories'] })
      
      toast.success("Produkt został dodany pomyślnie!")
      setOpen(false)
      setFormData({ name: "", price: "", weight: "", description: "" })
      setSelectedCategories([])
      setNewCategoryInput("")
    },
    onError: (err) => toast.error(`Błąd: ${err.message}`)
  })

  const generateDescription = useServerFn(generateDescriptionFn)

  const generateMutation = useMutation({
    mutationFn: generateDescription,
    onSuccess: (generatedText) => {
      setFormData(prev => ({ ...prev, description: generatedText }))
    },
    onError: (err) => toast.error(`Błąd AI: ${err.message}`)
  })

  const handleSelectCategory = (value: string) => {
    if (!selectedCategories.includes(value)) {
      setSelectedCategories(prev => [...prev, value])
    }
  }

  const handleAddCustomCategory = () => {
    const categoryName = newCategoryInput.trim()
    if (!categoryName) return

    if (selectedCategories.includes(categoryName)) {
        setNewCategoryInput("")
        return
    }

    const existingCategoryNames = categoriesQuery.data?.map((c: any) => c.name) || []
    
    const isNew = !existingCategoryNames.includes(categoryName)

    if (isNew) {
        const confirmAdd = window.confirm(`Kategoria "${categoryName}" nie istnieje w bazie. Czy chcesz dodać nową kategorię?`)
        if (!confirmAdd) {
            return
        }
    }

    setSelectedCategories(prev => [...prev, categoryName])
    setNewCategoryInput("")
  }

  const removeCategory = (catToRemove: string) => {
    setSelectedCategories(prev => prev.filter(c => c !== catToRemove))
  }


  const handleGenerateClick = () => {
    if (!formData.name) {
      toast.error("Wpisz przynajmniej nazwę produktu, aby wygenerować opis.")
      return
    }

    generateMutation.mutate({
      data: {
        name: formData.name,
        price: formData.price,
        weight: formData.weight,
        categories: selectedCategories.join(', ')
      }
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (selectedCategories.length === 0) {
        toast.error("Wybierz przynajmniej jedną kategorię.")
        return
    }

    mutation.mutate({
      data: {
        name: formData.name,
        price: parseFloat(formData.price),
        weight: parseFloat(formData.weight),
        description: formData.description,
        categories: selectedCategories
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
      
      <DialogContent className="sm:max-w-[500px] bg-slate-900 border-slate-700 text-slate-100 shadow-2xl shadow-black/50">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl text-emerald-400">
                <PackagePlus className="text-emerald-500"/> 
                Dodaj Nowy Produkt
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              Wypełnij formularz, aby dodać nowy asortyment do sklepu.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            
            <div className="grid gap-2">
              <Label htmlFor="add-name" className="text-slate-300">Nazwa produktu *</Label>
              <Input
                id="add-name"
                required
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className="bg-slate-950 border-slate-700 focus:border-emerald-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                <Label htmlFor="add-price" className="text-slate-300">Cena (PLN) *</Label>
                <Input
                    id="add-price"
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={formData.price}
                    onChange={(e) => handleChange('price', e.target.value)}
                    className="bg-slate-950 border-slate-700 focus:border-emerald-500"
                />
                </div>

                <div className="grid gap-2">
                <Label htmlFor="add-weight" className="text-slate-300">Waga (kg) *</Label>
                <Input
                    id="add-weight"
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={formData.weight}
                    onChange={(e) => handleChange('weight', e.target.value)}
                    className="bg-slate-950 border-slate-700 focus:border-emerald-500"
                />
                </div>
            </div>

            <div className="grid gap-2">
              <div className="flex justify-between items-center">
                <Label htmlFor="add-description" className="text-slate-300">Opis *</Label>
                <Button 
                    type="button" 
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
                rows={4}
                required
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                className="bg-slate-950 border-slate-700 focus:border-emerald-500 font-mono text-sm max-h-60 overflow-y-auto resize-y"
                placeholder="Wpisz opis..."
              />
            </div>

            <div className="grid gap-2">
              <Label className="text-slate-300">Kategorie *</Label>
              
              <div className="flex flex-wrap gap-2 mb-1">
                {selectedCategories.map((cat) => (
                    <Badge key={cat} variant="secondary" className="bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border-emerald-500/30 pl-2 pr-1 py-1">
                        {cat}
                        <button type="button" onClick={() => removeCategory(cat)} className="ml-1 hover:text-white">
                            <X className="w-3 h-3" />
                        </button>
                    </Badge>
                ))}
                {selectedCategories.length === 0 && (
                    <span className="text-xs text-slate-500 italic py-1">Brak wybranych kategorii</span>
                )}
              </div>

              <div className="flex gap-2">
                 <Select onValueChange={handleSelectCategory}>
                    <SelectTrigger className="bg-slate-950 border-slate-700 text-slate-300 w-[180px]">
                        <SelectValue placeholder="Wybierz..." />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-slate-700 text-slate-300">
                        {categoriesQuery.data?.map((cat: any) => (
                             <SelectItem key={cat._id || cat.name} value={cat.name}>{cat.name}</SelectItem>
                        ))}
                    </SelectContent>
                 </Select>

                 <div className="flex-1 flex gap-2">
                    <Input 
                        placeholder="Lub wpisz nową..."
                        value={newCategoryInput}
                        onChange={(e) => setNewCategoryInput(e.target.value)}
                        className="bg-slate-950 border-slate-700 focus:border-emerald-500"
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                e.preventDefault()
                                handleAddCustomCategory()
                            }
                        }}
                    />
                    <Button 
                        type="button" 
                        variant="secondary" 
                        onClick={handleAddCustomCategory}
                        disabled={!newCategoryInput}
                        className="bg-slate-800 text-slate-300 hover:text-white"
                    >
                        Dodaj
                    </Button>
                 </div>
              </div>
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