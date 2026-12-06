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

/**
 * Core block types for the chat message model.
 * This module is isomorphic — it has no cloudflare:workers dependency.
 */

/** A text content block. */
export type TextBlock = {
  type: 'text'
  text: string
}

/** A tool invocation block. */
export type ToolCallBlock = {
  type: 'tool_call'
  id: string
  name: string
  input: unknown
}

/** A tool result block. */
export type ToolResultBlock = {
  type: 'tool_result'
  tool_call_id: string
  output: unknown
  is_error?: boolean
}

/** An error block. */
export type ErrorBlock = {
  type: 'error'
  message: string
  code?: string
}

/** A status/notification block. */
export type StatusBlock = {
  type: 'status'
  text: string
  level?: 'info' | 'warn' | 'busy' | 'idle' | 'permission'
}

/**
 * The core block union. Consumers may add their own block types by
 * extending this with a discriminated union:
 *
 *   type MyBlock = Block | { type: 'my_type'; ... }
 */
export type Block =
  | TextBlock
  | ToolCallBlock
  | ToolResultBlock
  | ErrorBlock
  | StatusBlock
  | { type: string; [k: string]: unknown } // consumer-registered
