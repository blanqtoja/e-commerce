import { describe, it, expect } from 'vitest'
import { registerSchema, seedFileSchema } from './schemas'
import z from 'zod'

describe('Walidacja pliku JSON (Seed)', () => {
  it('powinien zaakceptować poprawny plik z użytkownikami', () => {
    const validData = {
      users: [{ 
        username: 'correctUsername',
        email: 'test@test.com',
        password: 'zaq1@WSX'
       }]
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

  it.each([
    // USERNAME issues
    [{ username: '' }, 'username is empty'],
    [{ username: 'ab' }, 'username is too short'],
    [{ username: 'a'.repeat(21) }, 'username is too long'],
    
    // EMAIL issues
    [{ email: '' }, 'email is empty'],
    [{ email: 'not-an-email' }, 'email format is invalid'],
    
    // PASSWORD issues
    [{ password: '' }, 'password is empty'],
    [{ password: 'short' }, 'password is too short'],
    [{ password: 'onlylowercase' }, 'password has no uppercase'],
    [{ password: 'NoNumbersHere' }, 'password has no numbers'],
  ])('should reject when %s (%s)', (overrideField, description) => {
    
    const baseValidData = {
      username: 'correctUser',
      email: 'john@doe.com',
      password: 'StrongPassword1'
    }

    // override fields
    const testData = { ...baseValidData, ...overrideField }

    const result = registerSchema.safeParse(testData)
    
    expect(result.success).toBe(false)

    if (!result.success) {
        const errorKey = Object.keys(overrideField)[0]
        // is error coused by expected key
        expect(z.treeifyError(result.error).properties).toHaveProperty(errorKey)
    }
  })
})