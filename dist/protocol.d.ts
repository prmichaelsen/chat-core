import type { Block } from './blocks.js';
/**
 * Wire-protocol message types sent from server to client.
 * This module is isomorphic — it has no cloudflare:workers dependency.
 */
/** Signals the start of a new block being streamed. */
export type BlockStartMessage = {
    type: 'block_start';
    block: Block;
};
/** Streams incremental text content within a text block. */
export type TextDeltaMessage = {
    type: 'text_delta';
    delta: string;
};
/** Signals that the current block has finished streaming. */
export type BlockStopMessage = {
    type: 'block_stop';
};
/** Signals that the full message/turn has completed. */
export type MessageStopMessage = {
    type: 'message_stop';
};
/**
 * Sent to a reconnecting client when a stream is active.
 * Tells the client not to show the idle UI — generation is in progress.
 */
export type GenerationInProgressMessage = {
    type: 'generation_in_progress';
};
/** Sent on connect to replay prior conversation history. */
export type HistoryLoadMessage = {
    type: 'history_load';
    blocks: Block[];
};
/** Server is busy (e.g. rate limited, resources unavailable). */
export type BusyMessage = {
    type: 'busy';
    reason?: string;
};
/** Server returned to idle state. */
export type IdleMessage = {
    type: 'idle';
};
/**
 * Server is requesting user permission for a tool or action.
 * The client should present a UI for the user to approve/deny.
 */
export type PermissionPromptMessage = {
    type: 'permission_prompt';
    tool: string;
    description?: string;
};
/** Server encountered an error. */
export type ErrorMessage = {
    type: 'error';
    message: string;
    code?: string;
};
/**
 * Union of all core server message types. Consumers may extend with
 * additional types by declaring a broader union:
 *
 *   type MyServerMessage = CoreServerMessage | { type: 'my_event'; ... }
 */
export type CoreServerMessage = BlockStartMessage | TextDeltaMessage | BlockStopMessage | MessageStopMessage | GenerationInProgressMessage | HistoryLoadMessage | BusyMessage | IdleMessage | PermissionPromptMessage | ErrorMessage;
//# sourceMappingURL=protocol.d.ts.map