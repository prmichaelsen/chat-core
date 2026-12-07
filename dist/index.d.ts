/**
 * @prmichaelsen/chat-core root entry.
 *
 * Isomorphic — safe for browser and worker environments.
 * Has zero cloudflare:workers imports, directly or transitively.
 *
 * Exports:
 *   - Block types (blocks.ts)
 *   - CoreServerMessage union and event types (protocol.ts)
 *   - BaseMachineState and baseTransitionMachine (base-machine.ts)
 *
 * For the CoreChatDO abstract base (Cloudflare Durable Object),
 * import from '@prmichaelsen/chat-core/server'.
 */
export * from './blocks.js';
export * from './protocol.js';
export * from './base-machine.js';
//# sourceMappingURL=index.d.ts.map