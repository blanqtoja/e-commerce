import {
  HeadContent,
  Scripts,
  createRootRouteWithContext,
} from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'

import TanStackQueryDevtools from '../integrations/tanstack-query/devtools'

import appCss from '../styles.css?url'

import type { QueryClient } from '@tanstack/react-query'
import { AuthProvider } from '../contexts/AuthContext'
import type { Category, Product } from '@/components/types'

type RootLoaderData = {
  user: { username: string; role?: string } | null
  categories: Category[]
  products: Product[]
}

interface MyRouterContext {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  loader: async (): Promise<RootLoaderData> => {
    const userRes = await fetch('http://localhost:3000/auth/me', { credentials: 'include' })
    const user = userRes.ok ? await userRes.json() : null

    const catRes = await fetch('http://localhost:3000/categories')
    const categories = catRes.ok ? await catRes.json() : []

    const res = await fetch('http://localhost:3000/products')
    const products: Product[] = res.ok ? await res.json() : []

    return { user, categories, products }
  },
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: 'TanStack Start Starter',
      },
    ],
    links: [
      {
        rel: 'stylesheet',
        href: appCss,
      },
    ],
  }),

  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <AuthProvider>
          {/* <Header /> */}
          {children}
          <TanStackDevtools
            config={{
              position: 'bottom-right',
            }}
            plugins={[
              {
                name: 'Tanstack Router',
                render: <TanStackRouterDevtoolsPanel />,
              },
              TanStackQueryDevtools,
            ]}
          />
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  )
}
