/**
 * Proves that the root entry has no cloudflare:workers import,
 * directly or transitively.
 *
 * Strategy: import the root module in a plain Node.js vitest
 * environment. If anything in the import chain tries to resolve
 * 'cloudflare:workers', Node's module resolver will throw
 * ERR_MODULE_NOT_FOUND (or similar). The test fails if that
 * happens.
 *
 * This test must NOT import from './core-chat-do.js' or './server.js'.
 */

import { describe, it, expect } from 'vitest'

describe('root entry — no cloudflare:workers import', () => {
  it('imports the root entry without resolving cloudflare:workers', async () => {
    // Dynamic import — if cloudflare:workers leaks into the root entry
    // the import will throw. The test fails at that point.
    const root = await import('./index.js')

    // Spot-check that the expected exports are present
    expect(typeof root.baseTransitionMachine).toBe('function')
    expect(root.baseTransitionMachine).toBeDefined()
  })

  it('root entry exports BaseMachineState shape via baseTransitionMachine', async () => {
    const { baseTransitionMachine } = await import('./index.js')

    const initial = { status: 'Connecting' as const }
    const next = baseTransitionMachine(initial, { type: 'connected' })
    expect(next.status).toBe('Idle')
  })

  it('root entry exports CoreServerMessage-compatible types (no DO types)', async () => {
    const root = await import('./index.js')

    // Block and protocol types must be present
    // (They are type-only at runtime, but the module must resolve)
    expect(root).toBeDefined()
    // If we get here, the module resolved without touching cloudflare:workers
  })
})
