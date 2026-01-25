import { Link } from "@tanstack/react-router"
import { ShoppingCart } from "lucide-react"
import { Button } from "./ui/button"
import { Category } from "./types"
import LoginDialogForm from "@/components/LoginForm"

export function NavMenu({
  user,
  categories,
}: {
  user: { username: string } | null
  categories: Category[]
}) {
  return (
    <div className="flex items-center justify-between w-full px-4">
      {/* LEFT */}
      <nav>
        <Link to="/">Home</Link>
        <Link to="/products">Products</Link>
      </nav>

      {/* RIGHT */}
      <div className="flex items-center gap-4">
        {!user && (
          <LoginDialogForm />
        )}


        {user && (
          <>
            <Link to="/cart">
              <Button variant="outline" size="icon">
                <ShoppingCart />
              </Button>
            </Link>

            <Link to="/logout">
              <Button variant="destructive">
                Wyloguj
              </Button>
            </Link>
          </>
        )}
      </div>
    </div>
  )
}
