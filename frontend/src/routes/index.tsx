import { createFileRoute } from '@tanstack/react-router'
import { NavMenu } from '@/components/NavMenu'
import ProductDialog from '@/components/ProductDialog'
import { Product } from '@/components/types'
import { useQuery } from '@tanstack/react-query'
import { getProductsFn } from '@/server/products'
import { getCategoriesFn } from '@/server/categories'
import { getCurrentUserFn } from '@/server/auth'

export const Route = createFileRoute('/')({
  component: App,
})

function App() {
  const productsQuery = useQuery({
    queryKey: ['products'], // caching produktow - pod kluczem beda dostepne
    queryFn: () => getProductsFn(),
  })
  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: () => getCategoriesFn(),
  })

  const userQuery = useQuery({
    queryKey: ['user'],
    queryFn: () => getCurrentUserFn(),
  })

  if (productsQuery.isPending || categoriesQuery.isPending || userQuery.isPending) {
    return <div className="p-10 text-center text-white">Ładowanie aplikacji...</div>
  }

  if (productsQuery.isError) {
    return (
      <div className="p-4 text-red-500">
        Error: {productsQuery.error ? productsQuery.error.message : 'Wystąpił błąd'}
      </div>
    )
  }
  if (userQuery.isError) {
    return (
      <div className="p-4 text-red-500">
        Error: {userQuery.error ? userQuery.error.message : 'Wystąpił błąd'}
      </div>
    )
  }
  if (categoriesQuery.isError) {
    return (
      <div className="p-4 text-red-500">
        Error: {categoriesQuery.error ? categoriesQuery.error.message : 'Wystąpił błąd'}
      </div>
    )
  }

  return (
    <div id="top" className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900">

      <section className="fixed top-4 left-0 right-0 z-50 flex justify-center px-6 pointer-events-none">
        <div className="pointer-events-auto">
          <NavMenu user={userQuery.data ?? null} categories={categoriesQuery.data ?? []} />
        </div>
      </section>

      <section className="py-16 px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {productsQuery.data.map((product: Product) => (
            <ProductDialog
              key={product._id}
              product={product} />
          ))}
        </div>
      </section>
    </div>
  )
}
