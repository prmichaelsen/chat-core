import type { DurableObject } from 'cloudflare:workers';
import type { CoreServerMessage } from './protocol.js';
/**
 * CoreChatDO — abstract Durable Object base for WebSocket chat hubs.
 *
 * Provides:
 *   - sessions map (WebSocket → userId)
 *   - handleConnect: register socket, fire generation_in_progress if
 *     a stream is already active, attach close listener that removes
 *     the socket WITHOUT aborting the stream
 *   - broadcastMessage: send to all connected sessions
 *   - sendTo: send to one socket
 *   - controller: AbortController|null — set by subclass when streaming;
 *     non-null means a stream is in progress
 *
 * Subclasses implement:
 *   - fetch(request): handle incoming HTTP/WebSocket upgrade
 *   - onConnect(socket, userId): called after session is registered
 *   - onMessage(socket, userId, data): handle incoming client messages
 *
 * Key invariant (stream-after-close): when a WebSocket closes, the
 * session is removed from the map but controller.abort() is NOT called.
 * The LLM stream continues; the client can reconnect and resume.
 */
export declare abstract class CoreChatDO implements DurableObject {
    /**
     * Active WebSocket sessions. Maps each socket to the userId
     * that established the connection.
     */
    protected sessions: Map<WebSocket, {
        userId: string;
    }>;
    /**
     * AbortController for the currently-active LLM stream, or null
     * when no stream is in progress. Subclasses set this when they
     * begin streaming and must delete/null it when the stream ends.
     */
    protected controller: AbortController | null;
    /**
     * Register a new WebSocket connection for userId.
     *
     * - Adds socket to sessions map
     * - If controller !== null, sends generation_in_progress so the
     *   client knows a stream is already active
     * - Attaches a close listener that removes the socket WITHOUT
     *   aborting the stream (stream-after-close invariant)
     * - Calls onConnect(socket, userId)
     */
    protected handleConnect(socket: WebSocket, userId: string): void;
    /**
     * Send a message to all connected sessions.
     * @param msg - The message to broadcast.
     * @param exclude - Optional set of sockets to skip.
     */
    protected broadcastMessage(msg: CoreServerMessage, exclude?: Set<WebSocket>): void;
    /**
     * Send a message to one specific socket.
     */
    protected sendTo(socket: WebSocket, msg: CoreServerMessage): void;
    /**
     * Handle the WebSocket upgrade or HTTP request.
     * Subclasses must implement this — it is the entry point for
     * all incoming connections.
     */
    abstract fetch(request: Request): Promise<Response> | Response;
    /**
     * Called after a socket has been registered in handleConnect.
     * Use this to send history_load or any initial messages.
     */
    protected abstract onConnect(socket: WebSocket, userId: string): Promise<void> | void;
    /**
     * Called when a connected client sends a message.
     */
    protected abstract onMessage(socket: WebSocket, userId: string, data: ArrayBuffer | string): Promise<void> | void;
}
//# sourceMappingURL=core-chat-do.d.ts.map