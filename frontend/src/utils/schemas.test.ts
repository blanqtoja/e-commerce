import { describe, it, expect } from 'vitest'
import { approveOrderSchema, registerSchema, seedFileSchema } from './schemas'
import z  from 'zod'

function testInvalidCases(schema: z.ZodTypeAny, baseData: Record<string, any>, cases: Array<[Record<string, any>, string]>) {
  // $1 couses the second list item to be displayed as the test description
  it.each(cases)('should reject: $1', (overrideField, description) => {
    const testData = { ...baseData, ...overrideField }
    const result = schema.safeParse(testData)
    
    expect(result.success).toBe(false)

    if (!result.success) {
      const errorKey = Object.keys(overrideField)[0]
      const errorPaths = result.error.issues.map(issue => issue.path[0])
      expect(errorPaths).toContain(errorKey)
    }
  })
}

describe('JSON file validation (Seed)', () => {
  const validData = {
    users: [{ 
      username: 'correctUsername',
      email: 'test@test.com',
      password: 'zaq1@WSX'
    }]
  }
    
  it('should accept the correct user file', () => {
    
    const result = seedFileSchema.safeParse(validData)
    expect(result.success).toBe(true)
  })

  testInvalidCases(seedFileSchema, validData, [
    [{ users: [{ email: 'non-email' }] }, 'incorrect email format']
  ])
})

describe('Validation of register schema', () => {
  const validData = {
    username: 'correctUsername',
    email: 'test@test.com',
    password: 'zaq1@WSX'
  }

  it('should accept correct data', () => {
    expect(registerSchema.safeParse(validData).success).toBe(true)
  })

  testInvalidCases(registerSchema, validData, [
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
  ])
})

describe('Validation of approveOrderSchema', () => {
  const validData = {
    orderId: 'ID',
    email: 'test@test.com',
    phone: '+1 3053918398' // generated phone number
  }

  it('should accept correct data', () => {
    expect(approveOrderSchema.safeParse(validData).success).toBe(true)
  })

  testInvalidCases(approveOrderSchema, validData, [
    // orderId issue
    [{ orderId: '' }, 'orderId is empty'],

    // email issues
    [{ email: '' }, 'email is empty'],
    [{ email: 'not-an-email' }, 'email format is invalid'],
    
    // phone issues
    [{ phone: '123' }, 'phone is too short'],
    [{ phone: 'zaq' }, 'phone contains letters'],
    [{ phone: '+1 3000000000' }, 'phone is invalid, but proper format'],
  ])
})