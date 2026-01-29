import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, ShoppingCart, Check, Tag } from 'lucide-react'

// UI Components
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { NavMenu } from '@/components/NavMenu'

import { getProductByIdFn } from '@/server/products'
import { getCurrentUserFn } from '@/server/auth'
import { getCategoriesFn } from '@/server/categories'

export const Route = createFileRoute('/products/$productId')({
  component: ProductPage,
})

function ProductPage() {
  const { productId } = Route.useParams() 
  console.log('Product id:', productId)

  const productQuery = useQuery({
    queryKey: ['product', productId], 
    queryFn: () => getProductByIdFn({ data: { productId } }),
    retry: 1, 
  })

  // Dane do NavMenu
  const userQuery = useQuery({ queryKey: ['user'], queryFn: () => getCurrentUserFn() })
  const categoriesQuery = useQuery({ queryKey: ['categories'], queryFn: () => getCategoriesFn() })

  // Obsługa ładowania
  if (productQuery.isPending) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-slate-300 gap-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500"></div>
        <p>Ładowanie szczegółów produktu...</p>
      </div>
    )
  }

  // Obsługa błędu (np. nieistniejący ID)
  if (productQuery.isError) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white gap-4">
        <h2 className="text-2xl font-bold text-red-500">Błąd</h2>
        <p className="text-slate-400">Nie udało się znaleźć produktu.</p>
        <Link to="/products">
          <Button variant="outline">Wróć do listy</Button>
        </Link>
      </div>
    )
  }

  const product = productQuery.data

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-slate-100">
      
      {/* NAV MENU */}
      <section className="fixed top-4 left-0 right-0 z-50 flex justify-center px-6 pointer-events-none">
        <div className="pointer-events-auto w-full max-w-7xl">
          <NavMenu 
            user={userQuery.data ?? null} 
            categories={categoriesQuery.data ?? []} 
          />
        </div>
      </section>

      {/* CONTENT */}
      <section className="pt-32 pb-20 px-6 max-w-7xl mx-auto">
        
        {/* Przycisk powrotu */}
        <div className="mb-8">
          <Link to="/products" className="inline-flex items-center text-slate-400 hover:text-cyan-400 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Wróć do listy produktów
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 bg-slate-900/50 border border-slate-800 rounded-3xl p-8 backdrop-blur-sm shadow-2xl">
          
          {/* LEWA KOLUMNA - Obrazek (Placeholder) */}
          <div className="space-y-4">
            <div className="aspect-square bg-slate-800 rounded-2xl border border-slate-700 flex items-center justify-center relative overflow-hidden group">
              {/* Tutaj w przyszłości wstawisz <img> */}
              <div className="text-slate-600 group-hover:scale-105 transition-transform duration-500">
                <Tag className="w-24 h-24 opacity-20" />
              </div>
              
              {/* Badge z ceną na zdjęciu - opcjonalnie */}
              <div className="absolute top-4 right-4 bg-slate-950/80 backdrop-blur-md px-4 py-2 rounded-full border border-slate-700 font-bold text-emerald-400">
                {product.price} PLN
              </div>
            </div>
          </div>

          {/* PRAWA KOLUMNA - Szczegóły */}
          <div className="flex flex-col justify-center space-y-8">
            
            <div>
              <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white mb-4">
                {product.name}
              </h1>
              
              <div className="flex flex-wrap gap-2 mb-6">
                {product.categories?.map((cat) => (
                  <Badge key={cat} variant="secondary" className="bg-slate-800 text-cyan-400 border-slate-700 hover:bg-cyan-900/50">
                    {cat}
                  </Badge>
                ))}
              </div>

              <p className="text-lg text-slate-400 leading-relaxed">
                {product.description}
              </p>
            </div>

            <Separator className="bg-slate-800" />

            {/* Sekcja ceny i akcji */}
            <div className="space-y-6">
              <div className="flex items-end gap-4">
                <span className="text-5xl font-bold text-white">
                  {product.price} <span className="text-2xl text-emerald-500">PLN</span>
                </span>
                <span className="text-slate-500 mb-2 font-medium flex items-center">
                  <Check className="w-4 h-4 mr-1 text-emerald-500" /> Dostępny od ręki
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Button size="lg" className="w-full sm:w-auto bg-blue-600 hover:bg-blue-500 text-white font-bold h-14 px-8 text-lg shadow-lg shadow-blue-900/20">
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  Dodaj do koszyka
                </Button>
                
                {/* Opcjonalny drugi przycisk */}
                <Button size="lg" variant="outline" className="w-full sm:w-auto h-14 border-slate-700 hover:bg-slate-800 text-slate-300">
                  Zapytaj o produkt
                </Button>
              </div>
            </div>

            {/* Dodatkowe info (statyczne) */}
            <div className="bg-slate-800/30 rounded-xl p-4 text-sm text-slate-400 border border-slate-700/50">
              <p>📦 Darmowa dostawa od 300 PLN</p>
              <p className="mt-2">🛡️ 24 miesiące gwarancji producenta</p>
            </div>

          </div>
        </div>
      </section>
    </div>
  )
}