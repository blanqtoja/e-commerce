import { createFileRoute, Outlet } from '@tanstack/react-router'

// This file is intentionally a no-op to avoid route conflicts.
// Use the root route (__root.tsx) for global loader data.

export const Route = createFileRoute('/_layout')({
  component: function Layout() {
    return <Outlet />
  },
})
