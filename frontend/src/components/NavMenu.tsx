import { Link, useRouter } from "@tanstack/react-router"
import { ClipboardList, LogOut, Package, ShoppingCart } from "lucide-react"
import { Button } from "./ui/button"
import { Category } from "./types"
import LoginDialogForm from "@/components/LoginForm"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useServerFn } from "@tanstack/react-start"
import { getCurrentUserFn, logoutFn } from "@/server/auth"
import RegisterDialogForm from "./RegisterForm"

// user taki sam jak zwracany przez getCurrentUserFn
type User = {
  id: string
  email: string
}

export function NavMenu({
  user,
  categories,
}: {
  user: User | null
  categories: Category[]
}) {

  const router = useRouter()
  const queryClient = useQueryClient()
  const userQuery = useQuery({ queryKey: ['user'], queryFn: () => getCurrentUserFn() })

  const logoutServerFn = useServerFn(logoutFn)

  const logoutMutation = useMutation({
    mutationFn: logoutServerFn,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['user'] })
      await router.invalidate()
    },
    onError: (error) => {
      console.error("Logout error", error)
    }
  })
  
  const handleLogout = () => {
    logoutMutation.mutate()
  }

  const isAdmin = userQuery.data?.role === 'ADMIN'

  return (
    <div className="flex items-center justify-between w-full px-4">
      {/* LEFT */}
      <nav>
        <Link to="/">Home</Link>
        <Link to="/products">Products</Link>
        <div className="hidden md:flex gap-4 text-sm font-medium text-slate-400">
          <Link to="/products" className="hover:text-white transition-colors">
            Wszystkie
          </Link>
          {categories.slice(0, 3).map((cat) => (
            <Link 
              key={cat.id} 
              to="/products" 
              search={{ category: cat.id }} // todo: mozna zmienic na slug
              className="hover:text-white transition-colors capitalize"
            >
              {/* {cat.name} */}
              X
            </Link>
          ))}
        </div>
      </nav>

      {/* RIGHT */}
      <div className="flex items-center gap-4">
        {user ? (
          // STAN ZALOGOWANY
          <>
            <span className="text-xs text-slate-500 hidden sm:inline-block mr-2">
              {user.email}
            </span>


            {isAdmin && (
              <Link to="/admin/orders">
                <Button variant="ghost" size="icon" className="hover:bg-slate-800 rounded-full text-red-400 hover:text-red-300" title="Manage Orders">
                  <ClipboardList className="w-5 h-5" />
                </Button>
              </Link>
            )}

            <Link to="/orders">
              <Button variant="ghost" size="icon" className="hover:bg-slate-800 rounded-full" title="My Orders">
                <Package className="w-5 h-5" />
              </Button>
            </Link>

            <Link to="/cart">
              <Button variant="ghost" size="icon" className="hover:bg-slate-800 rounded-full">
                <ShoppingCart className="w-5 h-5" />
              </Button>
            </Link>

            <Button 
              variant="destructive" 
              size="sm" 
              onClick={handleLogout}
              disabled={logoutMutation.isPending}
              className="rounded-full px-4"
            >
              {logoutMutation.isPending ? (
                '...' 
              ) : (
                <>
                  <LogOut className="w-4 h-4 mr-2"/> Wyloguj
                </>
              )}
            </Button>
          </>
        ) : (
          <>
            <LoginDialogForm />
            <RegisterDialogForm />
          </>
        )}
      </div>
    </div>
  )
}
