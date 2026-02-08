import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { AddProductDialog } from './AddProductDialog'
import { describe, it, vi, expect, afterEach } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

vi.mock('@/server/products', () => ({
  addProductFn: vi.fn(),
  generateDescriptionFn: vi.fn().mockResolvedValue('')
}))

vi.mock('@/server/categories', () => ({
  getCategoriesFn: vi.fn().mockResolvedValue([])
}))

vi.mock('@tanstack/react-start', () => ({
  useServerFn: (fn: any) => fn
}))

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn() }
}))

vi.mock('lucide-react', () => ({
  Plus: () => <span data-testid="icon-plus">Plus</span>,
  Loader2: () => <span data-testid="icon-loader">Loading</span>,
  Save: () => <span data-testid="icon-save">Save</span>,
  PackagePlus: () => <span data-testid="icon-package">Package</span>,
  Sparkles: () => <span data-testid="icon-sparkles">AI</span>,
  XIcon: () => <span data-testid="icon-x-icon">XIcon</span>,
  X: () => <span data-testid="icon-x">X</span>,
  ChevronDownIcon: () => <span data-testid="icon-chevron-down">Chevron-down</span>,
  ChevronUpIcon: () => <span data-testid="icon-chevron-up">Chevron-up</span>,
  CheckIcon: () => <span data-testid="icon-check">Check</span>,
  AlertTriangle: () => <span data-testid="icon-alert">Alert</span>
}))

const createTestQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: { 
      retry: false,
      gcTime: 0
    },
  },
})

const renderWithClient = (ui: React.ReactElement) => {
  const testQueryClient = createTestQueryClient()
  
  testQueryClient.setQueryData(['categories'], [
    { name: 'Electronics', _id: '1' }, 
    { name: 'Books', _id: '2' }
  ])

  return render(
    <QueryClientProvider client={testQueryClient}>
      {ui}
    </QueryClientProvider>
  )
}

describe('AddProductDialog Logic', () => {
  
  afterEach(() => {
    vi.clearAllMocks()
  })

  it('powinien otworzyć dialog po kliknięciu przycisku', () => {
    renderWithClient(<AddProductDialog />)

    const triggerBtn = screen.getByText(/Add Product/i)

    fireEvent.click(triggerBtn)

    expect(screen.getByText('Add New Product')).toBeInTheDocument()
  })

  it('powinien pokazać Inline Confirmation gdy wpiszemy nową kategorię', async () => {
    renderWithClient(<AddProductDialog />)
    
    fireEvent.click(screen.getByText(/Add Product/i))

    const input = screen.getByPlaceholderText(/Or type new/i)
    const addBtn = screen.getByText('Add')

    fireEvent.change(input, { target: { value: 'Kosmos' } })
    fireEvent.click(addBtn)

    await waitFor(() => {
       expect(screen.getByText(/New Category Detected/i)).toBeInTheDocument()
       expect(screen.getByText(/"Kosmos"/)).toBeInTheDocument()
    })
  })

  it('nie powinien pokazać ostrzeżenia dla istniejącej kategorii', async () => {
    renderWithClient(<AddProductDialog />)
    fireEvent.click(screen.getByText(/Add Product/i))

    const input = screen.getByPlaceholderText(/Or type new/i)
    const addBtn = screen.getByText('Add')

    fireEvent.change(input, { target: { value: 'Electronics' } })
    fireEvent.click(addBtn)

    expect(screen.queryByText(/New Category Detected/i)).not.toBeInTheDocument()
    
    expect(screen.getByTestId('category-badge-Electronics')).toBeInTheDocument()  })
})