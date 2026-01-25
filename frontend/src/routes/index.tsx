import { createFileRoute } from '@tanstack/react-router'
import { Button } from "@/components/ui/button"
import RegisterDialogForm from '@/components/RegisterForm'
import LoginDialogForm from '@/components/LoginForm'
import { NavMenu } from '@/components/NavMenu'
import ProductDialog from '@/components/ProductDialog'
import { Category, Product } from '@/components/types'
import { Route as RootRoute } from './__root'


export const Route = createFileRoute('/')({
  component: App,
})

function App() {
  const { user, categories, products } = RootRoute.useLoaderData()


  return (
    <div id="top" className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900">

      <section className="fixed top-4 left-0 right-0 z-50 flex justify-center px-6 pointer-events-none">
        <div className="pointer-events-auto">
          <NavMenu user={user} categories={categories} />
        </div>
      </section>

      <section className="py-16 px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product: Product, index) => (
            <ProductDialog
              key={product.id || index}
              product={product} />
          ))}
        </div>
      </section>
    </div>
  )
}
