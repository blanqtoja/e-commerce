import { createServerFn } from '@tanstack/react-start'
import { redirect } from '@tanstack/react-router'
import { useAppSession } from '../utils/session'
import { z } from 'zod'

// walidacja wejscia z ui
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

const registerSchema = z.object({
  username: z.string()
    .min(3, "Nazwa użytkownika musi mieć co najmniej 3 znaki")
    .max(20, "Nazwa użytkownika może mieć maksymalnie 20 znaków"),
  email: z.string()
    .email("Nieprawidłowy format adresu email"),
  password: z.string()
    .min(8, "Hasło musi mieć co najmniej 8 znaków")
    .regex(/[A-Z]/, "Hasło musi zawierać przynajmniej jedną dużą literę")
    .regex(/[0-9]/, "Hasło musi zawierać przynajmniej jedną cyfrę"),
})
export type RegisterInput = z.infer<typeof registerSchema>


// export const loginFn = createServerFn({ method: 'POST' })
//   .inputValidator((data) => loginSchema.parse(data))
//   .handler(async ({ data }) => {
//     const apiResponse = await fetch('http://localhost:3000/auth/login', {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify(data),
//     })

//     if (!apiResponse.ok) {
//       return { error: 'Incorrect data' }
//     }

//     const userData = await apiResponse.json()

//     // sesja tanstack
//     const session = await useAppSession()
//     await session.update({
//       userId: userData.id,
//       email: userData.email,
//       authToken: userData.token, //zapisujemy token
//     })

//     throw redirect({ to: '/' })
//   })

export const loginFn = createServerFn({ method: 'POST' })
  .inputValidator((data: { email: string; password: string }) => data) // (lub Zod)
  .handler(async ({ data }) => {
    // 1. Fetch do API
    const response = await fetch('http://localhost:3000/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      return { error: 'Błędne dane logowania' }
    }

    const userData = await response.json() 

    console.log("Response api po logowaniu", userData) 

    const session = await useAppSession()
    
    await session.update({
      authToken: userData.accessToken || userData.token,
      
      email: data.email,
  
      userId: userData.user?.id
    })

    return { success: true }
  })

export const logoutFn = createServerFn({ method: 'POST' }).handler(async () => {
  const session = await useAppSession()
  await session.clear()
  throw redirect({ to: '/' })
})

// funkcja do sprawdzania aktualnej sesji
// export const getCurrentUserFn = createServerFn({ method: 'GET' }).handler(async () => {
//   const session = await useAppSession()
//   const { userId, email } = session.data

//   if (!userId || !email) {
//     return null
//   }
  
//   return { id: userId, email }
// })
export const getCurrentUserFn = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await useAppSession()
  const { userId, email } = session.data
  
  // --- DODAJ TE LOGI ---
  console.log("--> getCurrentUserFn wywołane")
  console.log("--> Dane w sesji:", session.data)
  // ---------------------

  if (!userId || !email) {
    console.log("--> Zwracam NULL (brak userId lub email)")
    return null
  }

  return { id: userId, email }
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
      return { error: errorData.message || 'Rejestracja nie powiodła się' }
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