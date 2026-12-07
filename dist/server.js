/* @scry.entry
id: design.chat-core-server-entry~98bc01ad
kind: design
status: active
weight: 0.9
tags:
  - "topic:chat-core"
  - "chat-core"
  - "topic:server-entry"
  - "server-entry"
  - "scope:cloudflare"
  - "cloudflare"
summary: >
  Server entry point for @prmichaelsen/chat-core (import path:
  @prmichaelsen/chat-core/server). Exports CoreChatDO (DurableObject base)
  and re-exports all protocol types. Requires cloudflare:workers at runtime.
  Also: chat-core server entry, @prmichaelsen/chat-core/server, CoreChatDO
  export, server-only entry
rationale: >
  CoreChatDO imports from cloudflare:workers; isolating it in a separate
  entry point keeps the root entry browser-safe. Iris imports CoreChatDO
  from this entry in its DO implementation, while importing BaseMachineState
  from the root entry in its client code.
applies: >
  building Cloudflare Durable Object chat server, importing CoreChatDO,
  writing DO worker that extends CoreChatDO
seeded_questions:
  - "How do I import CoreChatDO?"
  - "What does @prmichaelsen/chat-core/server export?"
  - "chat-core server-only imports"
implements:
  - "design.core-chat-library~c03a20e2"
@scry.entry.end */
/**
 * @prmichaelsen/chat-core/server entry.
 *
 * Cloudflare Workers environment only — imports cloudflare:workers.
 * Do NOT import this in browser bundles.
 *
 * Exports:
 *   - CoreChatDO: abstract Durable Object base class
 *   - All protocol types (re-exported from root entry)
 */
export { CoreChatDO } from './core-chat-do.js';
export * from './blocks.js';
export * from './protocol.js';
//# sourceMappingURL=server.js.map