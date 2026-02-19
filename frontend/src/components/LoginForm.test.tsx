import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import LoginDialogForm from "./LoginForm";
import { loginFn } from "@/server/auth";
import userEvent from '@testing-library/user-event';

vi.mock('@/server/auth', () => ({
  loginFn: vi.fn()
}))

vi.mock('@/tanstack/react-start', () => ({
  useServerFn: (fn: any) => fn
}))

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>()
  return {
    ...actual,
    useRouter: () => ({
      invalidate: vi.fn(),
      navigate: vi.fn(),
    }),
  }
})

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn() }
}))

vi.mock('lucide-react', () => ({
  Loader2: () => <span data-testid="icon-loader">Loading</span>,
  LogIn: () => <span data-testid="icon-log-in">Log-in</span>,
  XIcon: () => <span data-testid="icon-x-icon">XIcon</span>,
}))

const createTestQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: { 
      retry: false,
      gcTime: 0
    },
    mutations: { retry: false }, 
  },
})

const renderWithClient = (ui: React.ReactElement) => {
  const testQueryClient = createTestQueryClient()

  return render(
    <QueryClientProvider client={testQueryClient}>
      {ui}
    </QueryClientProvider>
  )
}

describe('LoginDialogForm Integration', ()=>{
	afterEach(() => {
		vi.clearAllMocks()
	})

	it('Happy Path: should open a dialogue, log in and show success', async () => {
    const user = userEvent.setup()
    
    vi.mocked(loginFn).mockResolvedValue({ success: true })

    renderWithClient(<LoginDialogForm />)

    // open the dialog
    const triggerBtn = screen.getByRole('button', { name: /Log in/i })
    await user.click(triggerBtn)

    const dialog = await screen.findByRole('dialog')
    
    // search within modal
    const modalScope = within(dialog)
    
    const emailInput = modalScope.getByLabelText(/Email/i)
    const passwordInput = modalScope.getByLabelText(/Password/i)
    const submitBtn = modalScope.getByRole('button', { name: /Log in/i })

    await user.type(emailInput, 'test@test.com')
    await user.type(passwordInput, 'zaq1@WSX')

    await user.click(submitBtn)

    await waitFor(() => {
      expect(loginFn).toHaveBeenCalledWith(
        {
          data: {
            email: 'test@test.com',
            password: 'zaq1@WSX',
          }
        },
        // igronore tanstack's metadata
        expect.anything() 
      )
    })

    // is dialog closed
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: /welcome back/i })).not.toBeInTheDocument()
    })
  })

  it('Error Path: should reject login and display error message', async () => {
    const user = userEvent.setup()
    
    vi.mocked(loginFn).mockResolvedValue({ error: 'Incorrect login details' })

    renderWithClient(<LoginDialogForm />)

    const triggerBtn = screen.getByRole('button', { name: /Log in/i })
    await user.click(triggerBtn)

    const dialog = await screen.findByRole('dialog')
    const modalScope = within(dialog)
    
    const emailInput = modalScope.getByLabelText(/Email/i)
    const passwordInput = modalScope.getByLabelText(/Password/i)
    const submitBtn = modalScope.getByRole('button', { name: /Log in/i })

    await user.type(emailInput, 'wrong@test.com')
    await user.type(passwordInput, 'badpassword')

    await user.click(submitBtn)

    await waitFor(() => {
      expect(loginFn).toHaveBeenCalledWith(
        {
          data: {
            email: 'wrong@test.com',
            password: 'badpassword',
          }
        },
        expect.anything() 
      )
    })

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/Incorrect login details/i)
    })

    expect(screen.getByRole('dialog', { name: /welcome back/i })).toBeInTheDocument()
  })
})