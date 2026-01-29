import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Minus, Plus } from "lucide-react"

interface CartItemQuantityProps {
  itemId: string
  initialAmount: number
  isLoading: boolean
  onUpdate: (productId: string, newAmount: number) => void
}

export function CartItemQuantity({ 
  itemId, 
  initialAmount, 
  isLoading, 
  onUpdate 
}: CartItemQuantityProps) {
  
  // lokalnie sprawdza ilosc
  const [localAmount, setLocalAmount] = useState<string>(initialAmount.toString())

  // synchronizacja z innymi kompo
  useEffect(() => {
    setLocalAmount(initialAmount.toString())
  }, [initialAmount])

  const handleBlur = () => {
    const val = parseInt(localAmount)
    if (isNaN(val) || val < 1) {
      setLocalAmount(initialAmount.toString())
    } else if (val !== initialAmount) {
      onUpdate(itemId, val) // wysyla update tylko gdy wartosc sie zmienila
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.currentTarget.blur()
    }
  }

  const increment = () => onUpdate(itemId, initialAmount + 1)
  const decrement = () => {
    if (initialAmount > 1) onUpdate(itemId, initialAmount - 1)
  }

  return (
    <div className="flex items-center justify-center gap-2">
      <Button 
        variant="outline" 
        size="icon" 
        className="h-8 w-8 border-slate-700 bg-slate-800 hover:bg-slate-700"
        onClick={decrement}
        disabled={initialAmount <= 1 || isLoading}
        type="button"
      >
        <Minus className="w-3 h-3" />
      </Button>

      <Input 
        type="number" 
        className="h-8 w-16 text-center bg-slate-900 border-slate-700 text-white [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
        value={localAmount}
        onChange={(e) => setLocalAmount(e.target.value)} // aktualizacja tylko lokalna
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        disabled={isLoading}
      />

      <Button 
        variant="outline" 
        size="icon" 
        className="h-8 w-8 border-slate-700 bg-slate-800 hover:bg-slate-700"
        onClick={increment}
        disabled={isLoading}
        type="button"
      >
        <Plus className="w-3 h-3" />
      </Button>
    </div>
  )
}