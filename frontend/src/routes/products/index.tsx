import { useState, useEffect } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { NavMenu } from '@/components/NavMenu'
import { useAuth } from '@/hooks/useAuth'
import { Product } from '@/components/types'
import { Badge } from "@/components/ui/badge"

export const Route = createFileRoute('/products/')({
  loader: async (): Promise<Product[]> => {
    const res = await fetch('http://localhost:3000/products')
    if (!res.ok) throw new Error('Failed to fetch products')
    return res.json()
  },
  component: ProductsComponent,
})

function ProductsComponent() {
  const allProducts = Route.useLoaderData()
  const { isAuthenticated, user, logout, isLoading } = useAuth()

  // filter state
  const [filteredProducts, setFilteredProducts] = useState<Product[]>(allProducts)
  const [priceLimit, setPriceLimit] = useState<string>('')
  const [operator, setOperator] = useState<'above' | 'below'>('above')

  // sync state with loader (if data in API changes)
  useEffect(() => {
    setFilteredProducts(allProducts)
  }, [allProducts])

  const handleFilter = () => {
    if (!priceLimit || isNaN(Number(priceLimit))) {
      setFilteredProducts(allProducts)
      return
    }

    const limit = Number(priceLimit)
    const result = allProducts.filter((p) => {
      const price = typeof p.price === 'string' ? parseFloat(p.price) : p.price
      return operator === 'above' ? price > limit : price < limit
    })

    setFilteredProducts(result)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl animate-pulse">Loading products...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-slate-100">
      <section className="fixed top-4 left-0 right-0 z-50 flex justify-center px-6 pointer-events-none">
        <div className="pointer-events-auto">
          <NavMenu />
        </div>
      </section>

      <section className="relative pt-32 pb-10 px-6">
        <div className="max-w-7xl mx-auto flex justify-between items-end border-b border-slate-700/50 pb-6">
          <div>
            <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500">
              Products Panel
            </h1>
            <p className="text-slate-400 mt-2">Manage your products list in real time.</p>
          </div>

          {isAuthenticated && (
            <div className="flex items-center gap-4 bg-slate-800/40 p-2 rounded-lg border border-slate-700">
              <span className="text-sm px-3 text-slate-300">
                Logged in as: <b className="text-cyan-400">{user?.username}</b>
              </span>
              <Button onClick={logout} variant="destructive" size="sm">
                Logout
              </Button>
            </div>
          )}
        </div>
      </section>

      <section className="py-8 px-6 max-w-7xl mx-auto">
        {/* FILTERING BAR */}
        <div className="flex flex-wrap items-center gap-4 mb-8 p-4 bg-slate-800/30 border border-slate-700 rounded-xl backdrop-blur-sm">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-slate-400 uppercase ml-1">Price value</span>
            <Input
              type="number"
              placeholder="Enter amount..."
              value={priceLimit}
              onChange={(e) => setPriceLimit(e.target.value)}
              className="w-48 bg-slate-900/50 border-slate-700 text-white focus:ring-cyan-500"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-slate-400 uppercase ml-1">Condition</span>
            <Select onValueChange={(value: 'above' | 'below') => setOperator(value)} defaultValue="above">
              <SelectTrigger className="w-40 bg-slate-900/50 border-slate-700 text-white">
                <SelectValue placeholder="Select..." />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700 text-white">
                <SelectItem value="above">Above ( &gt; )</SelectItem>
                <SelectItem value="below">Below ( &lt; )</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            onClick={handleFilter}
            className="mt-5 bg-blue-600 hover:bg-blue-500 text-white font-bold px-8 transition-all shadow-lg shadow-blue-500/20"
          >
            Filter
          </Button>

          <Button
            variant="ghost"
            onClick={() => { setPriceLimit(''); setFilteredProducts(allProducts); }}
            className="mt-5 text-slate-400 hover:text-white"
          >
            Reset
          </Button>
        </div>

        {/* TABLE */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden backdrop-blur-sm">
          <Table>
            <TableHeader className="bg-slate-800/50">
              <TableRow className="hover:bg-transparent border-slate-700">
                <TableHead className="text-slate-300 font-bold w-[100px]">Lp.</TableHead>
                <TableHead className="text-slate-300 font-bold">Product name</TableHead>
                <TableHead className="text-slate-300 font-bold">Price</TableHead>
                <TableHead className="text-slate-300 font-bold">Description</TableHead>
                <TableHead className="text-right text-slate-300 font-bold">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product, index) => (
                  <TableRow key={product.id}>
                    <TableCell className="font-mono text-cyan-500 w-12">{index + 1}.</TableCell>
                    <TableCell>
                      <div className="font-medium text-slate-200">{product.name}</div>
                      {/* Wyświetlanie tagów pod nazwą lub w nowej kolumnie */}
                      <div className="flex flex-wrap gap-1 mt-1">
                        {product.categories.map((cat) => (
                          <Badge
                            key={cat}
                            variant="secondary"
                            className="bg-slate-800 text-cyan-400 border-slate-700 text-[10px] uppercase transition-colors hover:bg-cyan-500 hover:text-white"
                          >
                            {cat}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="px-2 py-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
                        {product.price} PLN
                      </span>
                    </TableCell>
                    <TableCell className="text-slate-400 max-w-xs truncate">
                      {product.description}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" className="hover:text-cyan-400">
                        Show
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-slate-500 italic">
                    No products found matching the criteria.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </section>
    </div>
  )
}