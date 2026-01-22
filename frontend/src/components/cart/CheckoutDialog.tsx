import React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { CreditCard, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"

// Schemat walidacji zgodny z Twoim modelem Mongoose
const checkoutSchema = z.object({
  email: z.string().email("Niepoprawny format email"),
  phone: z.string().min(9, "Numer telefonu jest za krótki"),
  username: z.string().min(2, "Nazwa użytkownika jest wymagana"),
})

type CheckoutValues = z.infer<typeof checkoutSchema>

interface CheckoutDialogProps {
  orderId: string
  onSuccess: () => void
}

export function CheckoutDialog({ orderId, onSuccess }: CheckoutDialogProps) {
  const [isPending, setIsPending] = React.useState(false)
  const [isOpen, setIsOpen] = React.useState(false)

  const form = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      email: "",
      phone: "",
      username: "",
    },
  })

  const onSubmit = async (values: CheckoutValues) => {
    setIsPending(true)
    try {
      const response = await fetch(`http://localhost:3000/orders/id/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          status: "APPROVED",
          ack_date: new Date(),
        }),
      })

      if (!response.ok) throw new Error("Błąd serwera")
      
      setIsOpen(false)
      onSuccess()
    } catch (error) {
      console.error("Błąd podczas składania zamówienia:", error)
    } finally {
      setIsPending(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="bg-cyan-600 hover:bg-cyan-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]">
          <CreditCard className="mr-2 h-4 w-4" /> Zatwierdź i Zapłać
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] bg-slate-950 border-cyan-500/30 text-slate-100">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-cyan-400">Finalizacja zamówienia</DialogTitle>
          <DialogDescription className="text-slate-400">
            Wprowadź dane do wysyłki, aby zatwierdzić zamówienie nr <span className="text-cyan-500 font-mono">{orderId}</span>
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Imię i Nazwisko / Nick</FormLabel>
                  <FormControl>
                    <Input {...field} className="bg-white/5 border-cyan-500/20 focus:border-cyan-500" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" {...field} className="bg-white/5 border-cyan-500/20 focus:border-cyan-500" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Numer telefonu</FormLabel>
                  <FormControl>
                    <Input {...field} className="bg-white/5 border-cyan-500/20 focus:border-cyan-500" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="pt-4">
              <Button type="submit" disabled={isPending} className="w-full bg-cyan-600 hover:bg-cyan-500 text-white">
                {isPending ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Przetwarzanie...</>
                ) : (
                  "Potwierdzam zakup"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}