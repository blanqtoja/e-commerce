import { describe, it, expect } from 'vitest'
import { registerSchema, seedFileSchema } from './schemas'
import { Phone } from 'lucide-react'

describe('Walidacja pliku JSON (Seed)', () => {
  it('powinien zaakceptować poprawny plik z użytkownikami', () => {
    const validData = {
      users: [{ email: 'test@test.com' }]
    }
    const result = seedFileSchema.safeParse(validData)
    expect(result.success).toBe(true)
  })

  it('powinien odrzucić pusty obiekt', () => {
    const emptyData = {}
    const result = seedFileSchema.safeParse(emptyData)
    expect(result.success).toBe(false)
  })

  it('powinien odrzucić błędny email', () => {
    const invalidData = {
      users: [{ email: 'nie-email' }]
    }
    const result = seedFileSchema.safeParse(invalidData)
    expect(result.success).toBe(false)
  })
})

describe('Validation of register schema', () => {
  it('should accepts correct data (username, email, password)', ()=>{
    const validData = {
      username: 'correctUsername',
      email: 'test@test.com',
      password: 'zaq1@WSX'
    }

    const result = registerSchema.safeParse(validData)
    expect(result.success).toBe(true)
  }) 

  
  it('should not accepts empty data (username, email, password)', ()=>{
    const noUsernameData = {
      email: 'test@test.com',
      password: 'zaq1@WSX'
    }

    const noEmailData = {
      username: 'correctUsername',
      password: 'zaq1@WSX'
    }

    const noPasswordData = {
      username: 'correctUsername',
      email: 'test@test.com',
    }

    const resultNoUsername = registerSchema.safeParse(noUsernameData)
    expect(resultNoUsername.success).toBe(false)

    const resultNoEmail = registerSchema.safeParse(noEmailData)
    expect(resultNoEmail.success).toBe(false)

    const resultNoPassword = registerSchema.safeParse(noPasswordData)
    expect(resultNoPassword.success).toBe(false)
  }) 


  it('should rejects incorrect data (username, email, password)', ()=>{
    const invalidUsernameData = {
      username: 'e',
      email: 'test@test.com',
      password: 'zaq1@WSX'
    }

    const invalidEmailData = {
      username: 'correctUsername',
      email: 'test@test.com',
      password: 'zaq1@WSX'
    }

    const invalidPasswordData = {
      username: 'correctUsername',
      email: 'test@test.com',
      password: 'zaq'
    }

    const resultInvalidUsername = registerSchema.safeParse(invalidUsernameData)
    expect(resultInvalidUsername.success).toBe(false)

    const resultInvalidEmail = registerSchema.safeParse(invalidEmailData)
    expect(resultInvalidEmail.success).toBe(false)

    const resultInvalidPassword = registerSchema.safeParse(invalidPasswordData)
    expect(resultInvalidPassword.success).toBe(false)
  }) 
})