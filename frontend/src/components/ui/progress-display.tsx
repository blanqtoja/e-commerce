// src/components/ui/progress-display.tsx (lub nazwa, której używasz)
"use client"
import { Progress } from "@/components/ui/progress" // Zmień ścieżkę jeśli inna

interface ProgressDisplayProps {
  value: number; // Wartość procentowa (0-100)
  totalFields: number;
  filledFields: number;
}

export function ProgressDisplay({ value, totalFields, filledFields }: ProgressDisplayProps) {
  return (
    <div className="w-full">
      <Progress value={value} className="h-2 bg-gray-200" />
    </div>
  )
}