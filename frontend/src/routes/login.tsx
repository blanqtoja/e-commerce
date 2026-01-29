import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { loginFn } from '../server/auth'
import { useState } from 'react'

export const Route = createFileRoute('/login')({
  component: LoginComponent,
})

function LoginComponent() {
  
  const login = useServerFn(loginFn) 
  const [error, setError] = useState<string | null>(null)
  
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const email = formData.get('email') as string
    const password = formData.get('password') as string

    try {
      const result = await login.mutate({ data: { email, password } })
      if (result?.error) {
        setError(result.error)
      }
    } catch (err) {
      console.error(err)
      setError('Server error' + err)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2 max-w-md mx-auto mt-10">
      <h1 className="text-xl font-bold">Zaloguj się</h1>
      {error && <div className="text-red-500">{error}</div>}
      
      <input name="email" type="email" placeholder="Email" required className="border p-2" />
      <input name="password" type="password" placeholder="Hasło" required className="border p-2" />
      
      <button type="submit" disabled={login.isPending} className="bg-blue-500 text-white p-2">
        {login.isPending ? 'Logowanie...' : 'Zaloguj'}
      </button>
    </form>
  )
}