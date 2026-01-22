import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/client/my-profile')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/client/my-profile"!</div>
}
