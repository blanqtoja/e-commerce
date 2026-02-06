import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useServerFn } from "@tanstack/react-start"
import { Loader2 } from "lucide-react"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { updateOrderStatusFn } from "@/server/orders"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"

interface OrderStatusSelectProps {
  orderId: string
  currentStatus: string
}

export function OrderStatusSelect({ orderId, currentStatus }: OrderStatusSelectProps) {
  const queryClient = useQueryClient()
  const updateStatus = useServerFn(updateOrderStatusFn)

  const mutation = useMutation({
    mutationFn: updateStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] })
      toast.success("Status zaktualizowany") 
    },
    onError: (err) => toast.error(`Błąd: ${err.message}`)
  })

  // logika biznesowa, to samo co w backend
  const isOptionDisabled = (option: string) => {
    if (option === currentStatus) return true;

    if (currentStatus === 'CANCELED') return true;

    if (currentStatus === 'COMPLETED' && ['APPROVED', 'NOT_APPROVED'].includes(option)) return true;

    if (currentStatus === 'APPROVED' && option === 'NOT_APPROVED') return true;

    return false;
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'APPROVED': return 'text-blue-400'
      case 'COMPLETED': return 'text-emerald-400'
      case 'CANCELED': return 'text-red-400'
      case 'NEW': return 'text-yellow-400'
      default: return 'text-slate-400'
    }
  }

  return (
    <div className="flex items-center gap-2">
      {mutation.isPending && <Loader2 className="w-4 h-4 animate-spin text-slate-500" />}
      
      <Select 
        defaultValue={currentStatus} 
        onValueChange={(val) => mutation.mutate({ data: { orderId, newStatus: val as any } })}
        disabled={mutation.isPending || currentStatus === 'CANCELED'}
      >
        <SelectTrigger className="w-[140px] h-8 bg-slate-900 border-slate-700 text-white text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="bg-slate-800 border-slate-700 text-white">
          {['NEW', 'APPROVED', 'COMPLETED', 'CANCELED'].map((status) => (
            <SelectItem 
                key={status} 
                value={status} 
                disabled={isOptionDisabled(status)}
                className="focus:bg-slate-700 focus:text-white"
            >
                <span className={getStatusColor(status)}>{status}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}