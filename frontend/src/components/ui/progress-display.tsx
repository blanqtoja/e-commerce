"use client"
import { Progress } from "@/components/ui/progress"

interface ProgressDisplayProps {
  value: number
  totalFields: number
  filledFields: number
}

export function ProgressDisplay({ value, totalFields, filledFields }: ProgressDisplayProps) {
  return (
    <div className="w-full space-y-2">
      <div className="flex justify-between items-center text-xs">
        <span className="text-slate-400 font-semibold uppercase tracking-wider">
            Completion
        </span>
        <span className={`font-mono font-bold transition-colors ${value === 100 ? 'text-emerald-400' : 'text-slate-500'}`}>
          {filledFields} / {totalFields}
        </span>
      </div>
      
      <Progress 
        value={value} 
        className="h-1.5 bg-slate-950 border border-slate-800 [&>div]:bg-gradient-to-r [&>div]:from-emerald-500 [&>div]:to-cyan-500" 
      />
    </div>
  )
}