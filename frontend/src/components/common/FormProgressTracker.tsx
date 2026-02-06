"use client"
import * as React from "react"
import { ProgressDisplay } from "@/components/ui/progress-display"

type FormData = Record<string, string | number | boolean | null | undefined>;

interface FormProgressTrackerProps {
  formData: FormData;
  ignoreKeys?: string[];
}

export function FormProgressTracker({ formData, ignoreKeys = [] }: FormProgressTrackerProps) {
  
  const allKeys = React.useMemo(() => 
    Object.keys(formData).filter(key => !ignoreKeys.includes(key)), 
    [formData, ignoreKeys]
  );
  
  const TOTAL_FIELDS = allKeys.length;

  const { progressValue, filledFields } = React.useMemo(() => {
    if (TOTAL_FIELDS === 0) {
      return { progressValue: 0, filledFields: 0 };
    }

    let filledCount = 0;
    
    allKeys.forEach(key => {
      const value = formData[key];
      
      if (value !== null && value !== undefined) {
        if (typeof value === 'string' && value.trim() !== "") {
          filledCount++;
        } else if (typeof value === 'number') {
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
    
  }, [formData, TOTAL_FIELDS, allKeys]);

  return (
    <ProgressDisplay 
      value={progressValue} 
      totalFields={TOTAL_FIELDS} 
      filledFields={filledFields}
    />
  )
}