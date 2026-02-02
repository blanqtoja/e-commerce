import { Link, useRouter } from "@tanstack/react-router"
import { 
  ClipboardList, 
  Database, 
  LogOut, 
  Package, 
  ShoppingCart, 
  Store, 
  User as UserIcon 
} from "lucide-react"
import { Button } from "./ui/button"
import { Category } from "./types"
import LoginDialogForm from "@/components/LoginForm"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useServerFn } from "@tanstack/react-start"
import { getCurrentUserFn, logoutFn } from "@/server/auth"
import RegisterDialogForm from "./RegisterForm"
import { Separator } from "@/components/ui/separator" // Zakładam, że masz ten komponent, jeśli nie - użyj zwykłego div

// Definicja typu User
type User = {
  id: string
  email: string
  role?: string // Dodano role do typu, bo używasz go w kodzie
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
  
  // Pobieramy usera z cache (lub serwera), aby mieć pewność co do roli
  const userQuery = useQuery({ 
    queryKey: ['user'], 
    queryFn: () => getCurrentUserFn(),
    initialData: user // Używamy propsa jako dane startowe
  })

  const currentUser = userQuery.data || user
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

  const isAdmin = currentUser?.role === 'ADMIN'

  return (
    <nav className="w-full flex items-center justify-between px-6 py-3 bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-2xl shadow-xl shadow-black/20">
      
      <div className="flex items-center gap-8">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="p-2 bg-gradient-to-tr from-cyan-600 to-blue-600 rounded-lg group-hover:scale-105 transition-transform duration-200">
            <Store className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
            StoreApp
          </span>
        </Link>
      </div>

      <div className="flex items-center gap-3">
        
        {currentUser ? (
          <>
            {isAdmin && (
              <div className="flex items-center gap-1 pr-3 border-r border-slate-700/50 mr-1">
                <Link to="/admin/orders">
                  <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full text-red-400 hover:text-red-300 hover:bg-red-500/10" title="Manage Orders">
                    <ClipboardList className="w-4 h-4" />
                  </Button>
                </Link>

                <Link to="/admin/database">
                  <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full text-yellow-400 hover:text-yellow-300 hover:bg-yellow-500/10" title="Database Tools">
                    <Database className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            )}

            {/* Sekcja Klienta */}
            <div className="flex items-center gap-2">
              <Link to="/orders">
                <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full hover:bg-slate-800 text-slate-300 hover:text-white" title="My Orders">
                  <Package className="w-5 h-5" />
                </Button>
              </Link>

              <Link to="/cart">
                <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full hover:bg-slate-800 text-slate-300 hover:text-white relative" title="Shopping Cart">
                  <ShoppingCart className="w-5 h-5" />
                </Button>
              </Link>
            </div>

            {/* Profil i Wylogowanie */}
            <div className="flex items-center gap-3 pl-3 border-l border-slate-700/50 ml-1">
              <div className="hidden lg:flex flex-col items-end">
                <span className="text-xs font-medium text-slate-200 leading-none">
                  {currentUser.email.split('@')[0]}
                </span>
                <span className="text-[10px] text-slate-500 leading-none mt-1 uppercase">
                  {isAdmin ? 'Admin' : 'Customer'}
                </span>
              </div>

              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleLogout}
                disabled={logoutMutation.isPending}
                className="h-9 w-9 rounded-full text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                title="Wyloguj się"
              >
                 <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <LoginDialogForm />
            <RegisterDialogForm />
          </div>
        )}
      </div>
    </nav>
  )
}