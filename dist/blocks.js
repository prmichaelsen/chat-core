/* @scry.entry
id: design.chat-core-blocks~ecc8d3a5
kind: design
status: active
weight: 0.8
tags:
  - "topic:chat-core"
  - "chat-core"
  - "topic:block-model"
  - "block-model"
  - "scope:isomorphic"
  - "isomorphic"
summary: >
  Block type union for @prmichaelsen/chat-core. Covers text, tool_call,
  tool_result, error, status, and extensible consumer-registered variants.
  Root entry — no cloudflare:workers dependency. Also: Block, CoreBlock,
  block-union, text-block, tool-call-block, tool-result-block, error-block,
  status-block, chat-core-blocks
rationale: >
  Centralizes the block type union so every consumer (iris, agentbase.me)
  uses the same type shapes over WebSocket and SSE, rather than each
  re-defining their own.
applies: >
  adding block types, extending protocol, writing consumers of chat messages,
  implementing chat history
seeded_questions:
  - "What block types does chat-core support?"
  - "How do I add a custom block type to chat-core?"
  - "chat-core block union typescript"
implements:
  - "design.core-chat-library~c03a20e2"
@scry.entry.end */
export {};
//# sourceMappingURL=blocks.js.map