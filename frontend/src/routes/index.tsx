import { createFileRoute } from '@tanstack/react-router'
import {
  Zap,
  Server,
  Route as RouteIcon,
  Shield,
  Waves,
  Sparkles,
} from 'lucide-react'
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowUpRightIcon } from "lucide-react"
import RegisterDialogForm from '@/components/RegisterForm'
import LoginDialogForm from '@/components/LoginForm'
import { useAuth } from '@/hooks/useAuth'
import { NavigationMenuDemo } from '@/components/NavMenu'


export const Route = createFileRoute('/')({ 
  component: App,
  loader: async ({}) => {
    const res = await fetch('http://localhost:3000/products');
    if (!res.ok) {
      throw new Error('Failed to fetch products');
    }

    const products = await res.json();

    if(!products) {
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
      
      {/* nav menu */}
      {/* <section className="flex py-6 px-6  items-center justify-center gap-6 mb-6">
        <NavigationMenuDemo/>

      </section> */}
      <section className="fixed top-4 left-0 right-0 z-50 flex justify-center px-6 pointer-events-none">
        {/* Dodajemy pointer-events-none na kontenerze, aby można było klikać pod paskiem, 
            ale musimy przywrócić pointer-events-auto na samym menu */}
        <div className="pointer-events-auto">
          <NavigationMenuDemo />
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
            <Button onClick={logout} variant="outline">
              Wyloguj się
            </Button>
          </div>
        </section>
      )}

      <section className="py-16 px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.map((product, index) => (


            <Dialog>
              <form>
                <DialogTrigger asChild>
                  <div
                    key={index}
                    className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 hover:border-cyan-500/50 trantion-all duration-300 hover:shadow-lg hover:shadow-cyan-500/10"
                    >
                    <div className="mb-4">{product.name}</div>
                    <h3 className="text-xl font-semibold text-white mb-3">
                      {product.price}
                    </h3>
                    <p className="text-gray-400 leading-relaxed">
                      {product.description}
                    </p>
                  </div>                
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>Edit profile</DialogTitle>
                    <DialogDescription>
                      Make changes to your profile here. Click save when you&apos;re
                      done.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4">
                    <div className="grid gap-3">
                      <Label htmlFor="name-1">Name</Label>
                      <Input id="name-1" name="name" defaultValue="Pedro Duarte" />
                    </div>
                    <div className="grid gap-3">
                      <Label htmlFor="username-1">Username</Label>
                      <Input id="username-1" name="username" defaultValue="@peduarte" />
                    </div>
                  </div>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="outline">Cancel</Button>
                    </DialogClose>
                    <Button type="submit">Save changes</Button>
                  </DialogFooter>
                </DialogContent>
              </form>
            </Dialog>


            
          ))}
        </div>
      </section>
    </div>
  )
}
