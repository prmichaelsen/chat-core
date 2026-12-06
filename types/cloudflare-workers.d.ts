/**
 * Type-only ambient declaration for the 'cloudflare:workers' runtime module.
 *
 * At build time (tsc), the real 'cloudflare:workers' module is not available.
 * This declaration provides the minimum types needed to compile the server
 * entry. At runtime in Cloudflare Workers, the platform provides the real
 * implementation; this file is never executed.
 *
 * Keep this minimal — only declare what chat-core itself imports.
 */
declare module 'cloudflare:workers' {
  /** Abstract base for Durable Objects. */
  export abstract class DurableObject {
    /**
     * Handle incoming HTTP requests (including WebSocket upgrades).
     * Durable Objects must implement this method.
     */
    abstract fetch(request: Request): Response | Promise<Response>
  }
}
