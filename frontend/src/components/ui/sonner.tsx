"use client"

import { Toaster as Sonner } from "sonner"

type ToasterProps = React.ComponentProps<typeof Sonner>

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="dark"
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-slate-900 group-[.toaster]:text-slate-100 group-[.toaster]:border-slate-800 group-[.toaster]:shadow-lg",
          description: "group-[.toast]:text-slate-400",
          actionButton:
            "group-[.toast]:bg-emerald-600 group-[.toast]:text-white",
          cancelButton:
            "group-[.toast]:bg-slate-800 group-[.toast]:text-slate-400",
          error: "group-[.toaster]:!bg-red-950/20 group-[.toaster]:!border-red-900 group-[.toaster]:!text-red-400",
          success: "group-[.toaster]:!bg-emerald-950/20 group-[.toaster]:!border-emerald-900 group-[.toaster]:!text-emerald-400",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }