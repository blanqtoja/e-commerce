import { createFileRoute, redirect, Outlet } from '@tanstack/react-router'
import { getCurrentUserFn } from '../server/auth'

export const Route = createFileRoute('/_authed')({
  beforeLoad: async ({ location }) => {
    // czy mamy aktywna sesje
    const user = await getCurrentUserFn()
    
    // brak sesji
    if (!user) {
      throw redirect({
        to: '/login',
        search: {
          redirect: location.href,
        },
      })
    }

    return { user } // zwracamy usera do kontekstu - bedzie dostepny w kompo podrzednych 
  },
  component: AuthLayout,
})

function AuthLayout() {
  return (
    <div className="p-2">
      <nav>Nawigacja dla zalogowanych</nav>
      <hr />
      <Outlet /> 
    </div>
  )
}