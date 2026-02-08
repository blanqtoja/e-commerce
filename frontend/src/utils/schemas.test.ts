import { describe, it, expect } from 'vitest'
import { z } from 'zod'

const seedFileSchema = z.object({
  users: z.array(z.object({ email: z.string().email() })).optional(),
  products: z.array(z.any()).optional()
}).refine(data => data.users || data.products, {
    message: "Musisz podać users lub products"
});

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