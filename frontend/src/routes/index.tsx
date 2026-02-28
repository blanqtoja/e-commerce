import { useRef, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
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
import { Badge } from "@/components/ui/badge"
import { NavMenu } from '@/components/NavMenu'
import { getProductsFn } from '@/server/products'
import { getCurrentUserFn } from '@/server/auth'
import { getCategoriesFn } from '@/server/categories'
import type { Product } from '@/components/types'
import { AddProductDialog } from '@/components/AddProductDialog'
import DOMPurify from "isomorphic-dompurify";
import { predictCategoryFn } from '@/server/searchEngine'

export const Route = createFileRoute('/')({
  component: ProductsComponent,
})

function ProductsComponent() {
  const productsQuery = useQuery({
    queryKey: ['products'],
    queryFn: () => getProductsFn(),
  })

  const userQuery = useQuery({
    queryKey: ['user'],
    queryFn: () => getCurrentUserFn(),
  })

  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: () => getCategoriesFn(),
  })

  const [priceLimit, setPriceLimit] = useState<string>('')
  const [operator, setOperator] = useState<'above' | 'below'>('above')
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL')

  const [searchInput, setSearchInput] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null)

  const predictQuery = useQuery({
    queryKey: ['predict', debouncedQuery],
    queryFn: () => predictCategoryFn({ data: { keyWords: debouncedQuery } }),
    enabled: debouncedQuery.length > 2, 
    gcTime: 1000 * 60 * 5,
  })

  if (predictQuery.data && predictQuery.data !== selectedCategory) {
    setSelectedCategory(predictQuery.data);
  }

  const effectiveCategory = (debouncedQuery.length > 2 && predictQuery.data) 
    ? predictQuery.data 
    : selectedCategory;

  const allProducts = productsQuery.data || [];
  const filteredProducts = allProducts.filter((p: Product) => {
    if (effectiveCategory !== 'ALL') {
      if (!p.categories || !p.categories.includes(effectiveCategory)) {
        return false;
      }
    }

    if (!priceLimit || isNaN(Number(priceLimit))) return true;
    const limit = Number(priceLimit);
    const price = typeof p.price === 'string' ? parseFloat(p.price) : p.price;

    return operator === 'above' ? price > limit : price < limit;
  });

  // category was choosen by user
  const handleCategoryChange = (val: string) => {
    setSelectedCategory(val)
    setSearchInput('')
    setDebouncedQuery('')
  }

  const handleSearchChange = (val: string) => {
    setSearchInput(val)

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current)
    }

    debounceTimerRef.current = setTimeout(() => {
      setDebouncedQuery(val)
      
      if (val.length > 0 && selectedCategory !== 'ALL') {
        setSelectedCategory('ALL')
      }
    }, 500)
  }

  const resetFilters = () => {
    setPriceLimit('')
    setOperator('above')
    setSelectedCategory('ALL')
    setSearchInput('')
    setDebouncedQuery('')
  }

  if (productsQuery.isPending || userQuery.isPending) {
    return <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">Loading panel...</div>
  }

  if (productsQuery.isError) {
    return <div className="text-red-500 p-10">Error: {productsQuery.error.message}</div>
  }

  const isAdmin = userQuery.data?.role === 'ADMIN'

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-slate-100">

      <section className="fixed top-4 left-0 right-0 z-50 flex justify-center px-6 pointer-events-none">
        <div className="pointer-events-auto w-full max-w-7xl">
          <NavMenu
            user={userQuery.data ?? null}
            categories={categoriesQuery.data ?? []}
          />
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
          {isAdmin && (
            <div className="mb-2">
              <AddProductDialog />
            </div>
          )}
        </div>
      </section>

      <section className="py-8 px-6 max-w-7xl mx-auto">
        <div className="flex flex-wrap items-center gap-4 mb-8 p-4 bg-slate-800/30 border border-slate-700 rounded-xl backdrop-blur-sm">

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-slate-400 uppercase ml-1">Search & Predict</span>
            <div className="relative">
              <Input
                placeholder="Type to predict category..."
                value={searchInput}
                onChange={(e) => handleSearchChange(e.target.value)}
                className={`w-64 bg-slate-900/50 border-slate-700 text-white focus:ring-cyan-500 ${predictQuery.isFetching ? 'border-cyan-500' : ''}`}
              />
              {predictQuery.isFetching && (
                <div className="absolute right-3 top-2.5 animate-spin h-4 w-4 border-2 border-cyan-500 border-t-transparent rounded-full" />
              )}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-slate-400 uppercase ml-1">Category</span>
            <Select value={selectedCategory} onValueChange={handleCategoryChange}>              <SelectTrigger className="w-48 bg-slate-900/50 border-slate-700 text-white">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700 text-white">
                <SelectItem value="ALL">All Categories</SelectItem>
                {categoriesQuery.data?.map((cat: any) => (
                  <SelectItem key={cat._id || cat.name} value={cat.name}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="w-px h-10 bg-slate-700 mx-2 hidden md:block"></div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-slate-400 uppercase ml-1">Price value</span>
            <Input
              type="number"
              placeholder="Enter price"
              value={priceLimit}
              onChange={(e) => setPriceLimit(e.target.value)}
              className="w-40 bg-slate-900/50 border-slate-700 text-white focus:ring-cyan-500"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-slate-400 uppercase ml-1">Condition</span>
            <Select onValueChange={(value: 'above' | 'below') => setOperator(value)} defaultValue="above">
              <SelectTrigger className="w-32 bg-slate-900/50 border-slate-700 text-white">
                <SelectValue placeholder="Select..." />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700 text-white">
                <SelectItem value="above">Above ( &gt; )</SelectItem>
                <SelectItem value="below">Below ( &lt; )</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            variant="ghost"
            onClick={resetFilters}
            className="mt-5 text-slate-400 hover:text-white"
          >
            Reset Filters
          </Button>
        </div>

        <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden backdrop-blur-sm">
          <Table>
            <TableHeader className="bg-slate-800/50">
              <TableRow className="hover:bg-transparent border-slate-700">
                <TableHead className="text-slate-300 font-bold w-[100px]">No.</TableHead>
                <TableHead className="text-slate-300 font-bold">Product name</TableHead>
                <TableHead className="text-slate-300 font-bold">Price</TableHead>
                <TableHead className="text-slate-300 font-bold">Description</TableHead>
                <TableHead className="text-right text-slate-300 font-bold">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product, index) => (
                  <TableRow key={product._id}>
                    <TableCell className="font-mono text-cyan-500 w-12">{index + 1}.</TableCell>
                    <TableCell>
                      <div className="font-medium text-slate-200">{product.name}</div>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {product.categories?.map((cat) => (
                          <Badge
                            key={cat._id}
                            variant="secondary"
                            className="bg-slate-800 text-cyan-400 border-slate-700 text-[10px] uppercase transition-colors hover:bg-cyan-500 hover:text-white"
                          >
                            {cat.name}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="px-2 py-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
                        {product.price} PLN
                      </span>
                    </TableCell>
                    <TableCell className="max-w-xs py-4">
                      <div
                        className="text-sm text-slate-400 line-clamp-2 overflow-hidden text-ellipsis"
                        dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(product.description) }}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <Link
                        to="/products/$productId"
                        params={{ productId: product._id }}
                      >
                        <Button variant="ghost" size="sm" className="hover:text-cyan-400">
                          Show
                        </Button>
                      </Link>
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