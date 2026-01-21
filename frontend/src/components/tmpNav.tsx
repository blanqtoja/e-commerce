"use client"
import * as React from "react"
import { Link } from "@tanstack/react-router"
import { ShoppingCart } from "lucide-react" // Import ikony koszyka
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/useAuth" // Zakładam, że masz taki hook
import { Category } from "./types"

// --- Sub-komponenty dla lepszej czytelności ---

const CategoryList = ({ categories, isLoading }: { categories: Category[], isLoading: boolean }) => {
  const createSlug = (name: string) => name.toLowerCase().replace(/\s+/g, '-')
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-6 w-[400px]">
        <span className="animate-pulse text-muted-foreground">Loading...</span>
      </div>
    )
  }

  return (
    <ul className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2 lg:w-[600px]">
      {categories.map((category) => (
        <ListItem
          key={category._id}
          title={category.name}
          to={`/category/${createSlug(category.name)}`}
        >
          {category.description}
        </ListItem>
      ))}
    </ul>
  )
}

// --- Główny komponent ---

export function NavigationMenuDemo() {
  const { user } = useAuth() // Pobieramy dane użytkownika
  const [categories, setCategories] = React.useState<Category[]>([])
  const [isLoading, setIsLoading] = React.useState(true)

  React.useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch("http://localhost:3000/categories")
        const data = await response.json()
        setCategories(data)
      } catch (error) {
        console.error("Error fetching categories:", error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchCategories()
  }, [])

  return (
    <div className="flex items-center justify-between w-full px-4">
      <NavigationMenu>
        <NavigationMenuList className="gap-2">
          
          {/* 1. HOME */}
          <NavigationMenuItem>
            <NavigationMenuLink asChild className={navigationMenuTriggerStyle()}>
              <Link to="/">Home</Link>
            </NavigationMenuLink>
          </NavigationMenuItem>

          {/* 2. CATEGORIES (Wspólne) */}
          <NavigationMenuItem>
            <NavigationMenuTrigger>Categories</NavigationMenuTrigger>
            <NavigationMenuContent>
              <CategoryList categories={categories} isLoading={isLoading} />
            </NavigationMenuContent>
          </NavigationMenuItem>

          {/* 3. PRODUCTS (Wspólne) */}
          <NavigationMenuItem>
            <NavigationMenuLink asChild className={navigationMenuTriggerStyle()}>
              <Link to="/products">Products</Link>
            </NavigationMenuLink>
          </NavigationMenuItem>

        </NavigationMenuList>
      </NavigationMenu>

      {/* 4. PRAWA STRONA - KOSZYK (Tylko dla zalogowanych) */}
      <div className="flex items-center gap-4">
        {user && (
          /* Tu w przyszłości wstawisz <CartDialog /> */
          <Button variant="outline" size="icon" className="relative border-cyan-500/50 hover:bg-cyan-500/10">
            <ShoppingCart className="h-5 w-5 text-cyan-400" />
            <span className="absolute -top-2 -right-2 bg-cyan-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
              0
            </span>
          </Button>
        )}
      </div>
    </div>
  )
}

function ListItem({ title, children, to }: { title: string; children: React.ReactNode; to: string }) {
  return (
    <li>
      <NavigationMenuLink asChild>
        <Link
          to={to}
          className="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          <div className="text-sm font-medium leading-none text-cyan-400">{title}</div>
          <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
            {children}
          </p>
        </Link>
      </NavigationMenuLink>
    </li>
  )
}