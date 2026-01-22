import { createFileRoute } from '@tanstack/react-router'
import { Button } from "@/components/ui/button"
import RegisterDialogForm from '@/components/RegisterForm'
import LoginDialogForm from '@/components/LoginForm'
import { useAuth } from '@/hooks/useAuth'
import { NavMenu } from '@/components/NavMenu'
import ProductDialog from '@/components/productDialog'
import { Product } from '@/components/types'
import { TableFooterExample } from '@/components/TableDemo'
import { TableActions } from '@/components/actionTable'
import { Link } from '@tanstack/react-router'
import { History } from 'lucide-react'


export const Route = createFileRoute('/')({ 
  component: App,
  loader: async ({}) => {
    const res = await fetch('http://localhost:3000/products');
    if (!res.ok) {
      throw new Error('Failed to fetch products');
    }

    const products: Product[] = await res.json();

    if (products.length === 0) {
      console.log('products empty');
    }
    return products;
  }

})

function App() {
  const data = Route.useLoaderData();
  const { isAuthenticated, user, logout, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Ładowanie...</div>
      </div>
    );
  }

  return (
    <div id="top" className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900">


      <section className="fixed top-4 left-0 right-0 z-50 flex justify-center px-6 pointer-events-none">
        <div className="pointer-events-auto">
          <NavMenu />
        </div>
      </section>

      {/* authentication buttons */}
      {!isAuthenticated && (
        <section className="relative py-20 px-6 text-center overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-purple-500/10"></div>
          <div className="relative max-w-5xl mx-auto">
            <div className="flex items-center justify-center gap-6 mb-6">
              <div className='flex items-center justify-center gap-6'>
                <LoginDialogForm></LoginDialogForm>
                <RegisterDialogForm></RegisterDialogForm>
              </div>
            </div>
          </div>
        </section>
      )}
      
      {isAuthenticated && (
        <section className="relative py-20 px-6 text-center">
          <div className="flex justify-between items-center gap-4 max-w-7xl mx-auto">
            <div className="text-white">
              Witaj, <span className="font-semibold">{user?.username}</span>
              {user?.role && <span className="text-cyan-400 ml-2">({user.role})</span>}
            </div>
            <div className="flex gap-3">
              <Link to="/client/my-orders">
                <Button className="bg-cyan-600 hover:bg-cyan-500 text-white">
                  <History className="mr-2 h-4 w-4" /> Moje zamówienia
                </Button>
              </Link>
              <Button onClick={logout} variant="outline">
                Wyloguj się
              </Button>
            </div>
          </div>
        </section>
      )}

      <section className="py-16 px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.map((product: Product, index) => (
            <ProductDialog 
              key={product.id || index} 
              product={product}/>
          ))}
        </div>
      </section>
          
          

      <TableFooterExample></TableFooterExample>
<TableActions></TableActions>
    </div>
  )
}
