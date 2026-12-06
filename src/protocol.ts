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

import type { Block } from './blocks.js'

/**
 * Wire-protocol message types sent from server to client.
 * This module is isomorphic — it has no cloudflare:workers dependency.
 */

/** Signals the start of a new block being streamed. */
export type BlockStartMessage = {
  type: 'block_start'
  block: Block
}

/** Streams incremental text content within a text block. */
export type TextDeltaMessage = {
  type: 'text_delta'
  delta: string
}

/** Signals that the current block has finished streaming. */
export type BlockStopMessage = {
  type: 'block_stop'
}

/** Signals that the full message/turn has completed. */
export type MessageStopMessage = {
  type: 'message_stop'
}

/**
 * Sent to a reconnecting client when a stream is active.
 * Tells the client not to show the idle UI — generation is in progress.
 */
export type GenerationInProgressMessage = {
  type: 'generation_in_progress'
}

/** Sent on connect to replay prior conversation history. */
export type HistoryLoadMessage = {
  type: 'history_load'
  blocks: Block[]
}

/** Server is busy (e.g. rate limited, resources unavailable). */
export type BusyMessage = {
  type: 'busy'
  reason?: string
}

/** Server returned to idle state. */
export type IdleMessage = {
  type: 'idle'
}

/**
 * Server is requesting user permission for a tool or action.
 * The client should present a UI for the user to approve/deny.
 */
export type PermissionPromptMessage = {
  type: 'permission_prompt'
  tool: string
  description?: string
}

/** Server encountered an error. */
export type ErrorMessage = {
  type: 'error'
  message: string
  code?: string
}

/**
 * Union of all core server message types. Consumers may extend with
 * additional types by declaring a broader union:
 *
 *   type MyServerMessage = CoreServerMessage | { type: 'my_event'; ... }
 */
export type CoreServerMessage =
  | BlockStartMessage
  | TextDeltaMessage
  | BlockStopMessage
  | MessageStopMessage
  | GenerationInProgressMessage
  | HistoryLoadMessage
  | BusyMessage
  | IdleMessage
  | PermissionPromptMessage
  | ErrorMessage
