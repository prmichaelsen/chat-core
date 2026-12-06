/**
 * Minimal mock of cloudflare:workers for vitest (Node environment).
 *
 * CoreChatDO imports DurableObject from 'cloudflare:workers' as a type-only
 * import at the TypeScript level, but at runtime the import must resolve.
 * This mock provides a no-op DurableObject base so tests can instantiate
 * CoreChatDO subclasses without a real Cloudflare runtime.
 */

export class DurableObject {
  constructor(_state: unknown, _env?: unknown) {}
}

export class DurableObjectStub {}
export class DurableObjectNamespace {}

// Re-export a minimal WebSocket-compatible type (Node has WebSocket in 18+)
// Tests use the native Node WebSocket through makeSocket() stubs, not this.
