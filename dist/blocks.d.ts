/**
 * Core block types for the chat message model.
 * This module is isomorphic — it has no cloudflare:workers dependency.
 */
/** A text content block. */
export type TextBlock = {
    type: 'text';
    text: string;
};
/** A tool invocation block. */
export type ToolCallBlock = {
    type: 'tool_call';
    id: string;
    name: string;
    input: unknown;
};
/** A tool result block. */
export type ToolResultBlock = {
    type: 'tool_result';
    tool_call_id: string;
    output: unknown;
    is_error?: boolean;
};
/** An error block. */
export type ErrorBlock = {
    type: 'error';
    message: string;
    code?: string;
};
/** A status/notification block. */
export type StatusBlock = {
    type: 'status';
    text: string;
    level?: 'info' | 'warn' | 'busy' | 'idle' | 'permission';
};
/**
 * The core block union. Consumers may add their own block types by
 * extending this with a discriminated union:
 *
 *   type MyBlock = Block | { type: 'my_type'; ... }
 */
export type Block = TextBlock | ToolCallBlock | ToolResultBlock | ErrorBlock | StatusBlock | {
    type: string;
    [k: string]: unknown;
};
//# sourceMappingURL=blocks.d.ts.map