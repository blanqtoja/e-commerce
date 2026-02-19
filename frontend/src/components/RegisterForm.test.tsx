import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { registerFn } from "@/server/auth";
import userEvent from '@testing-library/user-event';
import RegisterDialogForm from "./RegisterForm";
import { UserPlus } from "lucide-react";
import { email } from "zod";

vi.mock('@/server/auth', () => ({
  registerFn: vi.fn()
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
  UserPlus: () => <span data-testid="icon-user-plus">User-Plus</span>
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

describe('RegisterForm Integration', ()=>{
	afterEach(() => {
		vi.clearAllMocks()
	})

	it('Happy Path: should open a dialogue, register and show success', async () => {
    const user = userEvent.setup()
    
    vi.mocked(registerFn).mockResolvedValue({ success: true })

    renderWithClient(<RegisterDialogForm />)

    // open the dialog
    const triggerBtn = screen.getByRole('button', { name: /Sign up/i })
    await user.click(triggerBtn)

    const dialog = await screen.findByRole('dialog')
    
    // search within modal
    const modalScope = within(dialog)
    
    const usernameInput = modalScope.getByLabelText(/Username/i)
    const emailInput = modalScope.getByLabelText(/Email/i)
    const passwordInput = modalScope.getByLabelText(/Password/i)
    const submitBtn = modalScope.getByRole('button', { name: /Register/i })

    await user.type(usernameInput, 'test')
    await user.type(emailInput, 'test@test.com')
    await user.type(passwordInput, 'zaq1@WSX')

    await user.click(submitBtn)

    await waitFor(() => {
      expect(registerFn).toHaveBeenCalledWith(
        {
          data: {
            username: 'test',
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
      expect(screen.queryByRole('dialog', { name: /Create an account/i })).not.toBeInTheDocument()
    })
  })


  // all invalid cases are tested in src/test/schemas.test.ts
  const invalidTestCases = [
    {
      scenario: 'invalid email format',
      username: 'test',
      email: 'not-an-email',
      password: 'zaq1@WSX',
    },
    {
      scenario: 'too short password',
      username: 'test',
      email: 'test@test.com',
      password: 'zaq',
    },
    {
      scenario: 'too short username',
      username: 'te',
      email: 'test@test.com',
      password: 'zaq1@WSX',
    }
  ]

  it.each(invalidTestCases)('should reject sending form due to: $scenario', async({username, email, password}) => {
    const user = userEvent.setup();
    
    renderWithClient(<RegisterDialogForm/>);

    await user.click(screen.getByRole('button', {name: /Sign up/i}));
    const dialog = screen.getByRole('dialog');
    const modalScope = within(dialog);

    if(username) await user.type(modalScope.getByLabelText(/Username/i), username);
    if(email) await user.type(modalScope.getByLabelText(/Email/i), email);
    if(password) await user.type(modalScope.getByLabelText(/Password/i), password);

    await user.click(modalScope.getByRole('button', { name: /Register/i }));

    expect(registerFn).not.toHaveBeenCalled();
    expect(screen.getAllByRole('dialog', {name: /Create an account/i})).to

  })



  it('should reject sending form', async () => {
    const user = userEvent.setup()
    
    renderWithClient(<RegisterDialogForm />)

    await user.click(screen.getByRole('button', { name: /Sign up/i }))
    const dialog = await screen.findByRole('dialog')
    const modalScope = within(dialog)

    await user.type(modalScope.getByLabelText(/Username/i), 'test')
    await user.type(modalScope.getByLabelText(/Email/i), 'not-an-email')
    await user.type(modalScope.getByLabelText(/Password/i), 'zaq1@WSX')

    await user.click(modalScope.getByRole('button', { name: /Register/i }))

    expect(registerFn).not.toHaveBeenCalled()

    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: /Create an account/i })).toBeInTheDocument()
    })
  })
})