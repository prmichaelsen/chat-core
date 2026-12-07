/* @scry.entry
id: design.chat-core-protocol~38468cb4
kind: design
status: active
weight: 0.8
tags:
  - "topic:chat-core"
  - "chat-core"
  - "topic:wire-protocol"
  - "wire-protocol"
  - "scope:isomorphic"
  - "isomorphic"
summary: >
  Wire-protocol message types for @prmichaelsen/chat-core. Covers
  CoreServerMessage union and all event shapes: block_start, text_delta,
  block_stop, message_stop, generation_in_progress, history_load, busy,
  idle, permission_prompt, error. Root entry — no cloudflare:workers
  dependency. Also: CoreServerMessage, wire-protocol, chat-core-protocol,
  WebSocket events, SSE events, block_start, text_delta, message_stop
rationale: >
  Single source of truth for the message shapes sent over WebSocket (and
  documented for SSE). Iris and other consumers import CoreServerMessage
  from here rather than each defining their own variant.
applies: >
  implementing chat server, consuming WebSocket messages, extending
  server message types, adding SSE consumer
seeded_questions:
  - "What are the CoreServerMessage types?"
  - "What events does the chat server send over WebSocket?"
  - "What is the wire protocol for chat-core?"
  - "chat-core server message types typescript"
implements:
  - "design.core-chat-library~c03a20e2"
@scry.entry.end */
export {};
//# sourceMappingURL=protocol.js.map