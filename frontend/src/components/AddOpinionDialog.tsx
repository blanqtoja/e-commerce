import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useServerFn } from "@tanstack/react-start"
import { Star, MessageSquarePlus, Loader2 } from "lucide-react"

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
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { addOpinionFn } from "@/server/orders"
import { toast } from "sonner"

interface AddOpinionDialogProps {
  orderId: string
  hasOpinion?: boolean // blokowanie dodawania kilku opinii
}

export function AddOpinionDialog({ orderId }: AddOpinionDialogProps) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState("")
  const [stars, setStars] = useState(5)

  const queryClient = useQueryClient()
  const addOpinion = useServerFn(addOpinionFn)

  const mutation = useMutation({
    mutationFn: addOpinion,
    onSuccess: () => {
      toast.success("Thank you for your opinion!")
      setOpen(false)
      setText("")
      setStars(5)
      queryClient.invalidateQueries({ queryKey: ['orders-history'] })
    },
    onError: (err) => toast.error(`Error: ${err.message}`)
  })

  const handleSubmit = () => {
    if (!text.trim()) {
      toast.error("Enter your opinion")
      return
    }
    mutation.mutate({ data: { orderId, text, stars } })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-300 gap-2"
        >
          <Star className="w-4 h-4" />
          Rate Order
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[425px] bg-slate-900 border-slate-800 text-slate-100">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquarePlus className="text-emerald-500" />
            Add Opinion
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            Rate your order. Your feedback is important to us.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">

          <div className="flex flex-col gap-2">
            <Label>Rating</Label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setStars(star)}
                  className="focus:outline-none transition-transform hover:scale-110"
                >
                  <Star
                    className={`w-8 h-8 ${star <= stars ? 'fill-yellow-400 text-yellow-400' : 'text-slate-600'}`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="opinion-text">Comment</Label>
            <Textarea
              id="opinion-text"
              placeholder="Write what you think about the products and service"
              className="bg-slate-800 border-slate-700 min-h-[100px]"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)} className="hover:bg-slate-800 text-slate-400">
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={mutation.isPending} className="bg-emerald-600 hover:bg-emerald-500 text-white">
            {mutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Submit Opinion
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}