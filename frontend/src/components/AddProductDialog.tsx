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
import { toast } from "sonner"
import { SelectCategories } from "./common/SelectCategories"

export function AddProductDialog() {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()

  const [selectedCategories, setSelectedCategories] = useState<string[]>([])

  const addProduct = useServerFn(addProductFn)

  const [formData, setFormData] = useState({
    name: "",
    price: "",
    weight: "",
    description: "",
  })

  const mutation = useMutation({
    mutationFn: addProduct,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['products'] })
      await queryClient.invalidateQueries({ queryKey: ['categories'] })

      toast.success("Product added successfully!")
      setOpen(false)
      setFormData({ name: "", price: "", weight: "", description: "" })
      setSelectedCategories([])
    },
    onError: (err) => toast.error(`Error: ${err.message}`)
  })


  const generateDescription = useServerFn(generateDescriptionFn)

  const generateMutation = useMutation({
    mutationFn: generateDescription,
    onSuccess: (generatedText) => {
      setFormData(prev => ({ ...prev, description: generatedText }))
    },
    onError: (err) => toast.error(`AI Error: ${err.message}`)
  })

  const handleGenerateClick = () => {
    if (!formData.name) {
      toast.error("Enter at least the product name to generate description.")
      return
    }

    generateMutation.mutate({
      data: {
        name: formData.name,
        price: parseFloat(formData.price),
        weight: parseFloat(formData.weight),
        categories: selectedCategories.join(', ')
      }
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (selectedCategories.length === 0) {
      toast.error("Select at least one category.")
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
          Add Product
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[500px] bg-slate-900 border-slate-700 text-slate-100 shadow-2xl shadow-black/50">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl text-emerald-400">
              <PackagePlus className="text-emerald-500" />
              Add New Product
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              Fill the form to add new item to the store.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">

            <div className="grid gap-2">
              <Label htmlFor="add-name" className="text-slate-300">Product Name *</Label>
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
                <Label htmlFor="add-price" className="text-slate-300">Price (PLN) *</Label>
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
                <Label htmlFor="add-weight" className="text-slate-300">Weight (kg) *</Label>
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
                <Label htmlFor="add-description" className="text-slate-300">Description *</Label>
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
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3 h-3 mr-1" />
                      Generate with AI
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
                placeholder="Enter description"
              />
            </div>

            <SelectCategories
              selectedCategories={selectedCategories} 
              onChange={setSelectedCategories} 
            />

          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)} className="hover:bg-slate-800 text-slate-400">
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending} className="bg-emerald-600 hover:bg-emerald-500 text-white">
              {mutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
              Save Product
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}