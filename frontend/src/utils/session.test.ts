import { describe, it, expect, vi, afterEach } from 'vitest'
import { useAppSession } from './session'
import { useSession } from '@tanstack/react-start/server'

vi.mock('@tanstack/react-start/server', () => ({
  useSession: vi.fn(),
}))

describe('useAppSession Configuration', () => {
  // Clear env after each test
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllEnvs()
  })

  it('security: should use password FALLBACK if no environment variable', () => {
    useAppSession()
    expect(useSession).toHaveBeenCalledWith(expect.objectContaining({
      password: 'i$kG%V5tiq*Ri@*Us*QIc%i3%rnqwbOR', // hardcoded fallback
    }))
  })

  it('security: should use password from ENV if available', () => {
    vi.stubEnv('SESSION_SECRET', 'secret-password')
    
    useAppSession()
    
    expect(useSession).toHaveBeenCalledWith(expect.objectContaining({
      password: 'secret-password',
    }))
  })

  it('production: cookies must be SECURE', () => {
    vi.stubEnv('NODE_ENV', 'production')
    
    useAppSession()
    
    expect(useSession).toHaveBeenCalledWith(expect.objectContaining({
      cookie: expect.objectContaining({
        secure: true,
        httpOnly: true,
        sameSite: 'lax',
      }),
    }))
  })

  it('development: cookies do not have to be SECURE (for localhost)', () => {
    vi.stubEnv('NODE_ENV', 'development')
    
    useAppSession()
    
    expect(useSession).toHaveBeenCalledWith(expect.objectContaining({
      cookie: expect.objectContaining({
        secure: false,
      }),
    }))
  })
})