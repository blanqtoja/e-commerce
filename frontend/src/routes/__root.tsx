import {
  HeadContent,
  Scripts,
  createRootRouteWithContext,
  Outlet,
} from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'
import TanStackQueryDevtools from '../integrations/tanstack-query/devtools'
import appCss from '../styles.css?url'
import type { QueryClient } from '@tanstack/react-query'

import { getCurrentUserFn } from '@/server/auth'

type User = {
  id: string
  email: string
}

interface MyRouterContext {
  queryClient: QueryClient
  user: User | null // dodanie usera do kontekstu routera
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  // pobierz usera globalnie
  beforeLoad: async () => {
    const user = await getCurrentUserFn()
    return { user }
  },

  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Moja Aplikacja Shop' },
    ],
    links: [{ rel: 'stylesheet', href: appCss }],
  }),

  // glowny layout app
  component: RootComponent,
})

function RootComponent() {
  return (
    <RootDocument>
      {/* wstrzykiwanie podstron */}
      <Outlet /> 
    </RootDocument>
  )
}

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pl">
      <head>
        <HeadContent />
      </head>
      <body>
        
        {children}

        <TanStackDevtools
          config={{ position: 'bottom-right' }}
          plugins={[
            {
              name: 'Tanstack Router',
              render: <TanStackRouterDevtoolsPanel />,
            },
            TanStackQueryDevtools,
          ]}
        />
        <Scripts />
      </body>
    </html>
  )
}