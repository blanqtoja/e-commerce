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

async function App() {

  const data = Route.useLoaderData();
  console.log(data);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900">
      <section className="relative py-20 px-6 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-purple-500/10"></div>
        <div className="relative max-w-5xl mx-auto">
          <div className="flex items-center justify-center gap-6 mb-6">
           







           <div className='flex items-center justify-center gap-6'>
            {/* log button */}
              {/* <Dialog>
                <form>
                  <DialogTrigger asChild>
                      <Button size="lg" className="w-40 h-16 md:w-40 md:h-16" variant="outline">Log in</Button>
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
              </Dialog> */}

              <RegisterDialogForm></RegisterDialogForm>

              {/* signup button */}
              <Dialog>
                <form>
                  <DialogTrigger asChild>
                    <Button size="lg" className="w-30 h-16 md:w-30 md:h-16" variant="outline">Sign up</Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle>Sign up to shop</DialogTitle>
                      <DialogDescription>
                        We need some information about you
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4">
                      <div className="grid gap-3">
                        <Label htmlFor="username-1">Username</Label>
                        <Input id="username-1" name="name" placeholder="yourUsername" type='text'/>
                      </div>
                      <div className="grid gap-3">
                        <Label htmlFor="email-1">Email</Label>
                        <Input id="email-1" name="email" placeholder="example@example.com" type='email'/>
                      </div>
                      <div className="grid gap-3">
                        <Label htmlFor="password-1">Password</Label>
                        <Input id="password-1" name="password" placeholder="********" type='password' />
                      </div>
                    </div>
                    <DialogFooter>
                      <DialogClose asChild>
                        <Button variant="outline">Cancel</Button>
                      </DialogClose>
                      <Button type="submit">Register</Button>
                    </DialogFooter>
                  </DialogContent>
                </form>
              </Dialog>
            </div>



            <img
              src="/tanstack-circle-logo.png"
              alt="TanStack Logo"
              className="w-24 h-24 md:w-32 md:h-32"
            />
            

            
          </div>
          
        </div>
      </section>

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
