import { describe, it, expect } from 'vitest'
import { addProductSchema, addToCartSchema, approveOrderSchema, generateDescriptionSchema, getProductByIdSchema, registerSchema, removeCartItemSchema, seedFileSchema, updateCartItemQuantitySchema, updateOrderStatusSchema, updateProductSchema } from './schemas'
import z  from 'zod'

function testInvalidCases(schema: z.ZodTypeAny, baseData: Record<string, any>, cases: Array<[Record<string, any>, string]>) {
  // $1 couses the second list item to be displayed as the test description
  it.each(cases)('should reject: $1', (overrideField, description) => {
    const isOverrideEmpty = Object.keys(overrideField).length === 0;
    const testData = isOverrideEmpty ? {} : { ...baseData, ...overrideField }
    const result = schema.safeParse(testData)
    
    expect(result.success).toBe(false)

    if (!result.success) {
      if (isOverrideEmpty) {
        return 
      }

      const errorKey = Object.keys(overrideField)[0]
      const errorPaths = result.error.issues.flatMap(issue => issue.path)

      expect(errorPaths).toContain(errorKey)
    }
  })
}

function testValidCases(schema: z.ZodTypeAny, cases: Array<[Record<string, any>, string, Record<string, any>?]>) {
  // $1 couses the second list item to be displayed as the test description
  it.each(cases)('should accept: $1', (testData, description, expectedData) => {
    
    const result = schema.safeParse(testData)
    
    expect(result.success).toBe(true)

    if (result.success && expectedData) {
      expect(result.data).toEqual(expectedData)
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
  
  testValidCases(seedFileSchema, [
    [validData, 'all fields are correct']
  ])

  testInvalidCases(seedFileSchema, validData, [
    [{ users: [{ email: 'non-email' }] }, 'incorrect email format'],
    [{}, 'empty object']
  ])
})

describe('Validation of register schema', () => {
  const validData = {
    username: 'correctUsername',
    email: 'test@test.com',
    password: 'zaq1@WSX'
  }

  testValidCases(registerSchema, [
    [validData, 'all fields are correct']
  ])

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

    // empty obj
    [{}, 'empty object']

  ])
})

describe('Validation of approveOrderSchema', () => {
  const validData = {
    orderId: 'ID',
    email: 'test@test.com',
    phone: '+1 3053918398' // generated phone number
  }

  testValidCases(approveOrderSchema, [
    [validData, 'all fields are correct']
  ])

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

    // empty obj
    [{}, 'empty object'],
  ])
})

describe('Validation of addToCartSchema', () => {
  const validData ={
    productId: 'ID',
    amount: 1
  }

  testValidCases(addToCartSchema, [
    [validData, 'all fields are correct'],
    [{productId: 'ID'}, 'amount should be 1 by default', {productId: 'ID', amount: 1}],
  ])

  testInvalidCases(addToCartSchema, validData, [
    [{}, 'empty object'],
  ])
})

describe('updateCartItemQuantitySchema validation', () => {
  const validData ={
    productId: 'ID',
    newAmount: 1
  }

  testValidCases(updateCartItemQuantitySchema, [
    [validData, 'all fields are correct'],
    [{productId: 'ID', newAmount: 2}, 'amount is required and minimum 1'],
  ])

  testInvalidCases(updateCartItemQuantitySchema, validData, [
    [{}, 'empty object'],
    [{newAmount: undefined}, 'amount is required'],
    [{newAmount: 0}, 'amount is required and minimum 1'],
  ])
})

describe('removeCartItemSchema validation', () => {
  const validData ={
    productId: 'ID',
  }

  testValidCases(removeCartItemSchema, [
    [validData, 'all fields are correct'],
  ])

  testInvalidCases(removeCartItemSchema, validData, [
    [{}, 'empty object'],
  ])
})


describe('updateOrderStatusSchema validation', () => {
  const validData ={
    orderId: 'ID',
    newStatus: 'APPROVED'
  }

  testValidCases(updateOrderStatusSchema, [
    [validData, '"approved" status'],
    [{...validData, newStatus: 'COMPLETED'}, '"COMPLETED" status'],
    [{...validData, newStatus: 'CANCELED'}, '"CANCELED" status'],
    [{...validData, newStatus: 'NOT_APPROVED'}, '"NOT_APPROVED" status'],
    [{...validData, newStatus: 'NEW'}, '"NEW" status'],
  ])

  testInvalidCases(updateOrderStatusSchema, validData, [
    [{}, 'empty object'],
    [{newStatus: 'not-a-status'}, 'invalid status value'],
  ])
})

describe('getProductByIdSchema validation', () => {
  testValidCases(getProductByIdSchema, [[{productId: 'ID'}, 'string ID']])
  testInvalidCases(getProductByIdSchema, {}, [[{}, 'empty object']])
})

describe('updateProductSchema validation', () => {
  const validData = {
    id: 'ID',
    name: 'Name',
    price: 2.0,
  }

  testValidCases(updateProductSchema, [
    [validData, 'correct: id, name, price; only required'],
    [{...validData, description: 'description'}, 'description included'],
    [{...validData, description: 'description', categories: ['category1', 'category2']}, 'description and categories included'],
  ])

  testInvalidCases(updateProductSchema, validData,[
    [{}, 'empty object'],
    [{name: ''}, 'empty name'],
    [{price: 0.0}, 'too low price'],
    [{price: -0.01}, 'negative price'],
    [{categories: 'category'}, 'categories not as an array'],
  ])
})

describe('addProductSchema validation', () => {
  const validData = {
    name: 'Name',
    description: 'description',
    price: 2.0,
    weight: 1.5,
  }

  testValidCases(addProductSchema, [
    [validData, 'only required'],
    [{...validData, categories: ['category1', 'category2']}, 'categories included'],
  ])

  testInvalidCases(addProductSchema, validData,[
    [{}, 'empty object'],
    [{name: ''}, 'empty name'],
    [{description: ''}, 'empty description'],
    [{price: 0.0}, 'too low price'],
    [{price: -0.01}, 'negative price'],
    [{weight: 0.0}, 'too low weight'],
    [{weight: -0.01}, 'negative weight'],
    [{categories: 'category'}, 'categories not as an array'],
  ])
})

describe('generateDescriptionSchema validation', () => {
  const validData = {
    name: 'Name',
  }

  testValidCases(generateDescriptionSchema, [
    [validData, 'required only'],
    [{...validData, price: 2.0}, 'price included'],
    [{...validData, weight: 1.5}, 'weight included'],
    [{...validData, categories: 'category1, category2'}, 'categories included'],
  ])

  testInvalidCases(generateDescriptionSchema, validData,[
    [{}, 'empty object'],
    [{name: ''}, 'empty name'],
    [{price: 0.0}, 'too low price'],
    [{price: -0.01}, 'negative price'],
    [{weight: 0.0}, 'too low weight'],
    [{weight: -0.01}, 'negative weight'],
  ])
})
