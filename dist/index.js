/* @scry.entry
id: design.chat-core-index~9da15c5e
kind: design
status: active
weight: 0.9
tags:
  - "topic:chat-core"
  - "chat-core"
  - "scope:isomorphic"
  - "isomorphic"
  - "topic:root-entry"
  - "root-entry"
summary: >
  Root entry point for @prmichaelsen/chat-core. Isomorphic — has zero
  cloudflare:workers imports directly or transitively. Re-exports blocks,
  protocol, and base-machine. Browser-safe. Also: chat-core root entry,
  @prmichaelsen/chat-core root, isomorphic entry, browser safe, blocks
  protocol base-machine re-exports
rationale: >
  Iris's browser bundle needs BaseMachineState and CoreServerMessage without
  pulling in cloudflare:workers. This entry point provides exactly that.
  The /server entry contains CoreChatDO which requires cloudflare:workers.
applies: >
  importing chat-core in browser bundle, using BaseMachineState in React app,
  consuming CoreServerMessage in client code
seeded_questions:
  - "How do I import from @prmichaelsen/chat-core root?"
  - "What does the root entry export?"
  - "chat-core isomorphic browser entry"
implements:
  - "design.core-chat-library~c03a20e2"
@scry.entry.end */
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
//# sourceMappingURL=index.js.map