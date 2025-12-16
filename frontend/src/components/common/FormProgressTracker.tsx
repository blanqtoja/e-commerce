// src/components/common/FormProgressTracker.tsx
"use client"
import * as React from "react"
import { ProgressDisplay } from "@/components/ui/progress-display" // Używamy komponentu z punktu 1

// Typ, który akceptuje dowolny obiekt, o ile jego wartości są typu string (dane formularza)
type FormData = Record<string, string | number | boolean | null | undefined>;

interface FormProgressTrackerProps {
  formData: FormData;
  // Opcjonalna tablica kluczy, które powinny być ignorowane (np. przycisk 'submit' w stanie)
  ignoreKeys?: string[];
}

export function FormProgressTracker({ formData, ignoreKeys = [] }: FormProgressTrackerProps) {
  
  // Całkowita liczba kluczy w obiekcie, z ignorowaniem wybranych
  const allKeys = React.useMemo(() => 
    Object.keys(formData).filter(key => !ignoreKeys.includes(key)), 
    [formData, ignoreKeys]
  );
  
  const TOTAL_FIELDS = allKeys.length;

  // Obliczanie postępu
  const { progressValue, filledFields } = React.useMemo(() => {
    if (TOTAL_FIELDS === 0) {
      return { progressValue: 0, filledFields: 0 };
    }

    // Licznik wypełnionych pól
    let filledCount = 0;
    
    // Przechodzimy tylko przez klucze, które mają być liczone
    allKeys.forEach(key => {
      const value = formData[key];
      
      // Definicja "wypełnionego": 
      // 1. Musi istnieć (nie może być null/undefined).
      // 2. Jeśli jest typu string, nie może być pusty po usunięciu białych znaków.
      // 3. Jeśli jest typu number, 0 może być uznane za wypełnione (zależy od logiki, ale tu zakładamy, że tak).
      // 4. Jeśli jest typu boolean (np. checkbox), true jest uznawane za wypełnione.
      
      if (value !== null && value !== undefined) {
        if (typeof value === 'string' && value.trim() !== "") {
          filledCount++;
        } else if (typeof value === 'number') {
           // Możesz dodać warunek: value !== 0, jeśli 0 ma być ignorowane
          filledCount++;
        } else if (typeof value === 'boolean' && value === true) {
          filledCount++;
        }
      }
    });

    const newProgress = (filledCount / TOTAL_FIELDS) * 100;
    
    return { 
        progressValue: Math.round(newProgress), 
        filledFields: filledCount 
    };
    
  }, [formData, TOTAL_FIELDS, allKeys]); // Przeliczamy tylko, gdy zmienia się 'formData'

  return (
    <ProgressDisplay 
      value={progressValue} 
      totalFields={TOTAL_FIELDS} 
      filledFields={filledFields}
    />
  )
}