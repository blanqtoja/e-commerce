import { createServerFn } from '@tanstack/react-start'
import { redirect } from '@tanstack/react-router'
import { useAppSession } from '../utils/session'
import { z } from 'zod'

const registerSchema = z.object({
  username: z.string()
    .min(3, "Username must be at least 3 characters long")
    .max(20, "Username can be up to 20 characters long"),
  email: z.string()
    .email("Incorrect email address format"),
  password: z.string()
    .min(8, "Password must be at least 8 characters long")
    .regex(/[A-Z]/, "The password must contain at least one uppercase letter")
    .regex(/[0-9]/, "The password must contain at least one number"),
})
export type RegisterInput = z.infer<typeof registerSchema>

export const loginFn = createServerFn({ method: 'POST' })
  .inputValidator((data: { email: string; password: string }) => data)
  .handler(async ({ data }) => {
    const response = await fetch('http://localhost:3000/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      return { error: 'Incorrect login details' }
    }

    const userData = await response.json() 

    console.log("Response api after login", userData) 

    const session = await useAppSession()
    
    await session.update({
       authToken: userData.token,
       email: userData.user.email,
       userId: userData.user.id,
       role: userData.user.role
     })

    return { success: true }
  })

export const logoutFn = createServerFn({ method: 'POST' }).handler(async () => {
  const session = await useAppSession()
  await session.clear()
  throw redirect({ to: '/' })
})

// funkcja do sprawdzania aktualnej sesji
export const getCurrentUserFn = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await useAppSession()
  const { userId, email, role } = session.data

  console.log("Data in the session:", session.data)
  console.log('role: ', role)

  if (!userId || !email) {
    console.log("no userId or email")
    return null
  }

  return { id: userId, email, role }
})


export const registerFn = createServerFn({ method: 'POST' })
  .inputValidator((data: unknown) => {
    return registerSchema.parse(data) // parse rzuci blad jesli dane sa niepoprawne
  })
  .handler(async ({ data }) => {    
    const response = await fetch('http://localhost:3000/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      return { error: errorData.message || 'Registration failed' }
    }

    const userData = await response.json()

    if (userData.accessToken || userData.token) {
        const session = await useAppSession()
        await session.update({
          authToken: userData.accessToken || userData.token,
          email: data.email,
          userId: userData.id
        })
    }

    return { success: true }
  })