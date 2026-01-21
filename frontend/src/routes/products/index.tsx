import { createFileRoute } from '@tanstack/react-router'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { NavMenu } from '@/components/NavMenu'
import { useAuth } from '@/hooks/useAuth'
import { Product } from '@/components/types'

export const Route = createFileRoute('/products/')({
  loader: async (): Promise<Product[]> => {
    const res = await fetch('http://localhost:3000/products')
    if (!res.ok) throw new Error('Failed to fetch products')
    return res.json()
  },
  component: ProductsComponent,
})

function ProductsComponent() {
  const products = Route.useLoaderData()
  const { isAuthenticated, user, logout, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl animate-pulse">Ładowanie produktów...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-slate-100">

      {/* Nawigacja */}
      <section className="fixed top-4 left-0 right-0 z-50 flex justify-center px-6 pointer-events-none">
        <div className="pointer-events-auto">
          <NavMenu />
        </div>
      </section>

      {/* Header / Auth Status */}
      <section className="relative pt-32 pb-10 px-6">
        <div className="max-w-7xl mx-auto flex justify-between items-end border-b border-slate-700/50 pb-6">
          <div>
            <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500">
              Panel Produktów
            </h1>
            <p className="text-slate-400 mt-2">Zarządzaj swoją listą produktów w czasie rzeczywistym.</p>
          </div>

          {isAuthenticated && (
            <div className="flex items-center gap-4 bg-slate-800/40 p-2 rounded-lg border border-slate-700">
              <span className="text-sm px-3">
                Zalogowany jako: <b className="text-cyan-400">{user?.username}</b>
              </span>
              <Button onClick={logout} variant="destructive" size="sm">
                Wyloguj
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Sekcja z Tabelą */}
      <section className="py-8 px-6 max-w-7xl mx-auto">
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden backdrop-blur-sm">
          <Table>
            <TableHeader className="bg-slate-800/50">
              <TableRow className="hover:bg-transparent border-slate-700">
                <TableHead className="text-slate-300 font-bold w-[100px]">ID</TableHead>
                <TableHead className="text-slate-300 font-bold">Nazwa produktu</TableHead>
                <TableHead className="text-slate-300 font-bold">Cena</TableHead>
                <TableHead className="text-slate-300 font-bold">Opis</TableHead>
                <TableHead className="text-right text-slate-300 font-bold">Akcja</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.length > 0 ? (
                products.map((product, index) => (
                  // Klucz (key) zostawiamy jako product.id dla wydajności Reacta
                  <TableRow key={product.id} className="border-slate-800 hover:bg-slate-800/30 transition-colors">

                    {/* Tutaj zmieniamy wyświetlanie na numerację od 1 do n */}
                    <TableCell className="font-mono text-cyan-500 w-12">
                      {index + 1}.
                    </TableCell>

                    <TableCell className="font-medium text-slate-200">
                      {product.name}
                    </TableCell>

                    <TableCell>
                      <span className="px-2 py-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {product.price} PLN
                      </span>
                    </TableCell>

                    <TableCell className="text-slate-400 max-w-xs truncate">
                      {product.description}
                    </TableCell>

                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" className="hover:text-cyan-400">
                        Szczegóły
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-slate-500">
                    Brak dostępnych produktów.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </section>
    </div>
  )
}