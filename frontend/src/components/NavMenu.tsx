"use client"
import * as React from "react"
import { Link } from "@tanstack/react-router"
import { CircleCheckIcon, CircleHelpIcon, CircleIcon, ShoppingCart } from "lucide-react"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu"
import { Category, Order } from "./types"
import { useAuth } from "@/hooks/useAuth"
import { Button } from "./ui/button"

const scrollToSection = (id: string) => { 
  const element = document.getElementById(id);
  if (element) {
    const offset = 100;
    const elementPosition = element.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.scrollY - offset;

    window.scrollTo({
      top: offsetPosition,
      behavior: "smooth",
    });
  }
};

const CategoryList = ({categories, isLoading}: {categories:Category[], isLoading: boolean}) => {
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

export function NavMenu() {
  
  const {user} = useAuth()
  const [categories, setCategories] = React.useState<Category[]>([])
  const [cart, setCart] = React.useState<Order[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [isCart, setIsCart] = React.useState(false)

  React.useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch("http://localhost:3000/categories")
        const data = await response.json()
        setCategories(data)
      } catch (error) {
        console.error("Error fetching categories", error)
      } finally {
        setIsLoading(false)
      }
    }
    // if(user){
    //   const fetchCart = async () => {
    //     try {
    //       const response = await fetch(`http://localhost:3000/cart/${user.id}`)
    //       const data = await response.json()
    //       setCart(data)
    //       setIsCart(true)
    //     } catch (error) {
    //       console.error("Error fetching carts", error)
    //     } finally {
    //       setIsLoading(false)
    //       setIsCart(false)
    //     }
    //   }
      
    //   fetchCart()
    // }
    
    fetchCategories()
  }, [])
    
  return (
    <div className="flex items-center justify-between w-full px-4">
      <NavigationMenu>
        <NavigationMenuList className="flex-wrap gap-5 ">
          {/* Home */}
          <NavigationMenuItem>
            <NavigationMenuLink asChild className={navigationMenuTriggerStyle()}>
              <Link 
                to="/" 
                hash="top"
                onClick={(e) => {
                  if (window.location.pathname === "/") {
                    e.preventDefault();
                    scrollToSection("top");
                  }
                }}
              >
                Home
              </Link>
            </NavigationMenuLink>
          </NavigationMenuItem>

          {/* Categories */}
          <NavigationMenuItem>
            <NavigationMenuTrigger>Categories</NavigationMenuTrigger>
            <NavigationMenuContent>
              <CategoryList categories={categories} isLoading={isLoading} />
            </NavigationMenuContent>
          </NavigationMenuItem>

          {/* Products */}
          <NavigationMenuItem>
            <NavigationMenuLink asChild className={navigationMenuTriggerStyle()}>
              <Link href="/products">Products</Link>
            </NavigationMenuLink>
          </NavigationMenuItem>
         
        </NavigationMenuList>
      </NavigationMenu>

      {/* Cart only for logged */}
      <div className="flex items-center gap-4">
        {user && (
          <Link href={`/cart/${user.id}`}>
            <Button variant="outline" size="icon" className="relative border-cyan-500/50 hover:bg-cyan-500/10">
              <ShoppingCart className="h-5 w-5 text-cyan-400" />
                
              <span className="absolute -top-2 -right-2 bg-cyan-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                0
              </span>
            </Button>
          </Link>
        )}
      </div>
    </div>
  )
}

function ListItem({
  title,
  children,
  to,
}: {
  title: string;
  children: React.ReactNode;
  to: string;
}) {
  return (
    <li>
      <Link
        to={to}
        className="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground"
      >
        <div className="text-sm font-medium leading-none">{title}</div>
        <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
          {children}
        </p>
      </Link>
    </li>
  )
}