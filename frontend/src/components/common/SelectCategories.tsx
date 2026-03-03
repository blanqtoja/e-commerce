import { useState } from "react"
import { Label } from "../ui/label"
import { Badge } from "../ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { useQuery } from "@tanstack/react-query"
import { getCategoriesFn } from "@/server/categories"
import { Input } from "../ui/input"
import { AlertTriangle, X } from "lucide-react"
import { Button } from "../ui/button"

export interface SelectCategoriesProps {
  selectedCategories: string[]
  onChange: (categories: string[]) => void
}

export function SelectCategories({selectedCategories, onChange}: SelectCategoriesProps) {

  const [newCategoryInput, setNewCategoryInput] = useState("")
  const [showInlineConfirmation, setShowInlineConfirmation] = useState(false)
  const [pendingCategory, setPendingCategory] = useState("")

  const removeCategory = (catToRemove: string) => {
    onChange(selectedCategories.filter(c => c !== catToRemove))
  }
  
  const handleSelectCategory = (value: string) => {
    if (!selectedCategories.includes(value)) {
      onChange([...selectedCategories, value])
    }
  }

  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: () => getCategoriesFn()
  })

  const addCategoryToSelection = (categoryName: string) => {
      onChange([...selectedCategories, categoryName])
      setNewCategoryInput("")
      setPendingCategory("")
      setShowInlineConfirmation(false)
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
        setPendingCategory(categoryName)
        setShowInlineConfirmation(true)
    } else {
        addCategoryToSelection(categoryName)
    }
  }

  const cancelNewCategory = () => {
    setShowInlineConfirmation(false)
    setPendingCategory("")
    setNewCategoryInput("") 
  }

  const confirmNewCategory = () => {
      addCategoryToSelection(pendingCategory)
  }

  return  (
  <div className="grid gap-2">
    <Label className="text-slate-300">Categories *</Label>

    <div className="flex flex-wrap gap-2 mb-1">
      {selectedCategories.map((cat) => (
        <Badge key={cat} variant="secondary" 
          className="bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border-emerald-500/30 pl-2 pr-1 py-1"
          data-testid={`category-badge-${cat}`}
        >
          {cat}
          <button type="button" onClick={() => removeCategory(cat)} className="ml-1 hover:text-white">
            <X className="w-3 h-3" />
          </button>
        </Badge>
      ))}
      {selectedCategories.length === 0 && (
        <span className="text-xs text-slate-500 italic py-1">No categories selected</span>
      )}
    </div>

    <div className="flex flex-col gap-2">
        <div className="flex gap-2">
          <Select onValueChange={handleSelectCategory}>
              <SelectTrigger className="bg-slate-950 border-slate-700 text-slate-300 w-[180px]">
              <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-slate-700 text-slate-300">
              {categoriesQuery.data?.map((cat: any) => (
                  <SelectItem key={cat._id || cat.name} value={cat.name}>{cat.name}</SelectItem>
              ))}
              </SelectContent>
          </Select>

          <div className="flex-1 flex gap-2">
              <Input
              placeholder="Or type new"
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
              Add
              </Button>
          </div>
      </div>

      {showInlineConfirmation && (
          <div className="mt-2 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-md flex flex-col gap-2 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-yellow-500 mt-0.5" />
                  <div>
                      <p className="text-sm text-yellow-200 font-semibold">New Category Detected</p>
                      <p className="text-xs text-yellow-200/70">
                          The category <span className="text-white font-bold">"{pendingCategory}"</span> does not exist yet. Do you want to create it?
                      </p>
                  </div>
              </div>
              <div className="flex justify-end gap-2 mt-1">
                  <Button 
                      type="button" 
                      size="sm" 
                      variant="ghost" 
                      onClick={cancelNewCategory}
                      className="h-7 text-xs text-slate-400 hover:text-white hover:bg-slate-800"
                  >
                      Cancel
                  </Button>
                  <Button 
                      type="button" 
                      size="sm" 
                      className="h-7 text-xs bg-yellow-600 hover:bg-yellow-500 text-white border-0"
                      onClick={confirmNewCategory} 
                  >
                      Yes, Create
                  </Button>
              </div>
          </div>
      )}
    </div>
  </div>
)}