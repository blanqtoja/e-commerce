import { useState } from 'react'
import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query'
import { useServerFn } from '@tanstack/react-start'
import { Database, Trash2, Upload, FileJson, AlertTriangle, CheckCircle, XCircle } from 'lucide-react'
import { z } from 'zod' // Import Zod

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NavMenu } from "@/components/NavMenu"
import { getCurrentUserFn } from '@/server/auth'
import { getCategoriesFn } from '@/server/categories'
import { clearDatabaseFn, seedDatabaseFn } from '@/server/admin'
import { toast } from 'sonner'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'

export const Route = createFileRoute('/_authed/admin/database')({
  component: AdminDatabasePage,
})

const seedFileSchema = z.object({
  users: z.array(z.object({
    email: z.string().email(),
    username: z.string().min(1),
    password: z.string().min(1),
    role: z.enum(['ADMIN', 'CLIENT']).optional()
  })).optional(),
  
  categories: z.array(z.object({
    name: z.string().min(1)
  })).optional(),
  
  products: z.array(z.object({
    name: z.string().min(1),
    price: z.number().positive(),
    description: z.string().optional(),
    weight: z.number().positive().optional(),
    category: z.union([z.string(), z.object({ name: z.string() })]).optional(),
    categories: z.array(z.string()).optional()
  })).optional(),
  
  orders: z.array(z.any()).optional()
}).refine(data => {
    return data.users?.length || data.categories?.length || data.products?.length || data.orders?.length;
}, {
    message: "Plik JSON musi zawierać przynajmniej jedną niepustą tablicę: users, categories, products lub orders."
});


function AdminDatabasePage() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [file, setFile] = useState<File | null>(null)
  const [validationError, setValidationError] = useState<string | null>(null)

  const userQuery = useQuery({ queryKey: ['user'], queryFn: () => getCurrentUserFn() })
  const categoriesQuery = useQuery({ queryKey: ['categories'], queryFn: () => getCategoriesFn() })

  const clearMutation = useMutation({
    mutationFn: useServerFn(clearDatabaseFn),
    onSuccess: () => {
        toast.success("Baza danych została wyczyszczona.")
        queryClient.invalidateQueries()
    },
    onError: (err) => toast.error(`Błąd: ${err.message}`)
  })

  const seedMutation = useMutation({
    mutationFn: useServerFn(seedDatabaseFn),
    onSuccess: (data: any) => {
        toast.success(`Zaimportowano:\nUsers: ${data.users || 0}\nProducts: ${data.products || 0}\nOrders: ${data.orders || 0}`)
        queryClient.invalidateQueries()
        setFile(null)
        setValidationError(null)
        const input = document.getElementById('file-upload') as HTMLInputElement
        if(input) input.value = ''
    },
    onError: (err) => toast.error(`Błąd importu: ${err.message}`)
  })

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValidationError(null)
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
    }
  }

  const handleSeed = () => {
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const textContent = e.target?.result as string
        

        // walidacja struktury i schematu
        const jsonContent = JSON.parse(textContent)
        const validationResult = seedFileSchema.safeParse(jsonContent)

        if (!validationResult.success) {
            const errorMessages = validationResult.error.errors.map(err => {
                const path = err.path.join('.')
                return `- ${path}: ${err.message}`
            }).join('\n')
            
            setValidationError(`Plik ma nieprawidłową strukturę:\n${errorMessages}`)
            return
        }

        // zwalidowane, wyslij do serwera
        setValidationError(null)
        console.log('validation data:', validationResult.data)
        seedMutation.mutate({'data': validationResult.data})

      } catch (error) {
        if (error instanceof SyntaxError) {
             setValidationError("Plik nie jest poprawnym formatem JSON.")
        } else {
             setValidationError("Wystąpił nieoczekiwany błąd podczas odczytu pliku.")
        }
      }
    }
    reader.readAsText(file)
  }

  const handleClear = () => {
      if (confirm("UWAGA! To usunie WSZYSTKIE dane. Czy na pewno?")) {
          clearMutation.mutate()
      }
  }

  if (userQuery.data && userQuery.data.role !== 'ADMIN') {
      return <div className="p-10 text-center text-red-500">Access Denied</div>
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-slate-100">
      
      <section className="fixed top-4 left-0 right-0 z-50 flex justify-center px-6 pointer-events-none">
        <div className="pointer-events-auto w-full max-w-7xl">
          <NavMenu 
            user={userQuery.data ?? null} 
            categories={categoriesQuery.data ?? []} 
          />
        </div>
      </section>

      <section className="relative pt-32 pb-10 px-6">
        <div className="max-w-7xl mx-auto border-b border-slate-700/50 pb-6 flex justify-between items-end">
            <div>
                <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-yellow-400 to-orange-600">
                Database Management
                </h1>
                <p className="text-slate-400 mt-2">Manage data seeding and clearing.</p>
            </div>
            <div className="bg-red-500/10 text-red-400 px-3 py-1 rounded border border-red-500/20 text-xs font-mono uppercase">
                Danger Zone
            </div>
        </div>
      </section>

      <section className="py-8 px-6 max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 backdrop-blur-sm">
            <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-blue-500/10 rounded-lg text-blue-400">
                    <Database className="w-6 h-6" />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-white">Import Data (Seed)</h2>
                    <p className="text-sm text-slate-400">Load users, products, and orders from JSON.</p>
                </div>
            </div>

            <div className="space-y-4">
                <div className={`border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center text-center transition-colors bg-slate-900/50 ${validationError ? 'border-red-500/50 bg-red-500/5' : 'border-slate-700 hover:border-blue-500/50'}`}>
                    
                    {validationError ? (
                        <XCircle className="w-10 h-10 text-red-500 mb-2" />
                    ) : (
                        <FileJson className="w-10 h-10 text-slate-500 mb-2" />
                    )}

                    <Input 
                        id="file-upload"
                        type="file" 
                        accept=".json"
                        onChange={handleFileChange}
                        className="file:bg-blue-600 file:text-white file:border-0 file:rounded-md file:px-4 file:py-1 file:mr-4 file:hover:bg-blue-500 bg-transparent border-0 text-slate-300 w-full max-w-xs"
                    />
                    
                    {validationError ? (
                        <div className="mt-4 text-left w-full bg-red-950/30 p-2 rounded border border-red-500/20">
                            <p className="text-xs font-bold text-red-400 mb-1">Validation Error:</p>
                            <pre className="text-[10px] text-red-300 whitespace-pre-wrap font-mono">{validationError}</pre>
                        </div>
                    ) : (
                        <p className="text-xs text-slate-500 mt-2">Select a valid .json file.</p>
                    )}
                </div>

                <Button 
                    onClick={handleSeed}
                    disabled={!file || seedMutation.isPending || !!validationError}
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-6 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {seedMutation.isPending ? "Validating & Importing..." : (
                        <>
                            <Upload className="w-4 h-4 mr-2" /> 
                            Validate & Import Data
                        </>
                    )}
                </Button>
            </div>
        </div>

        <div className="bg-slate-900/50 border border-red-900/30 rounded-xl p-6 backdrop-blur-sm">
            <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-red-500/10 rounded-lg text-red-400">
                    <Trash2 className="w-6 h-6" />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-white">Clear Database</h2>
                    <p className="text-sm text-slate-400">Remove all data permanently.</p>
                </div>
            </div>

            <div className="bg-red-500/5 border border-red-500/10 rounded-lg p-4 mb-6">
                <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5" />
                    <div>
                        <h3 className="text-red-400 font-bold text-sm">Warning</h3>
                        <p className="text-red-300/70 text-xs mt-1">
                            This action cannot be undone. All users, products, categories, and orders will be deleted from the database.
                        </p>
                    </div>
                </div>
            </div>

            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button 
                    disabled={clearMutation.isPending}
                    variant="destructive"
                    className="w-full font-bold py-6"
                    >
                    {clearMutation.isPending ? "Clearing..." : "Clear All Data"}
                    </Button>
                </AlertDialogTrigger>
                
                <AlertDialogContent className="bg-slate-900 border-slate-800 text-slate-100">
                    <AlertDialogHeader>
                    <AlertDialogTitle className="text-red-500 flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5" />
                        Czy na pewno?
                    </AlertDialogTitle>
                    <AlertDialogDescription className="text-slate-400">
                        Ta operacja jest nieodwracalna. Spowoduje ona trwałę usunięcie 
                        <strong> wszystkich </strong> użytkowników, produktów i zamówień z bazy danych.
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    
                    <AlertDialogFooter>
                    <AlertDialogCancel className="bg-transparent border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white">
                        Anuluj
                    </AlertDialogCancel>
                    
                    <AlertDialogAction 
                        onClick={() => clearMutation.mutate()} 
                        className="bg-red-600 hover:bg-red-700 text-white border-0"
                    >
                        Tak, usuń wszystko
                    </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>

      </section>
    </div>
  )
}