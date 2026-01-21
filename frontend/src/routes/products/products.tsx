import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/products/products')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/Products"!</div>
}
