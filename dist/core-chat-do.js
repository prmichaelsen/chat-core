/* @scry.entry
id: design.chat-core-do~4a26df2a
kind: design
status: active
weight: 0.9
tags:
  - "topic:chat-core"
  - "chat-core"
  - "topic:durable-object"
  - "durable-object"
  - "scope:server"
  - "server"
  - "scope:cloudflare"
  - "cloudflare"
summary: >
  CoreChatDO abstract Durable Object base class for @prmichaelsen/chat-core.
  Implements DurableObject from cloudflare:workers. Provides sessions map,
  broadcastMessage, sendTo, handleConnect, stream-after-close (no abort on
  socket close), generation_in_progress on reconnect. Abstract methods:
  onConnect, onMessage, fetch. Also: CoreChatDO, DurableObject, Cloudflare DO,
  sessions map, broadcastMessage, sendTo, handleConnect, stream-after-close,
  generation_in_progress, chat-core server
rationale: >
  Extracts the connection-hub patterns from agentbase.me's ChatRoom.ts so
  iris and other Cloudflare chat apps inherit them without re-implementing.
  Lives in /server entry to avoid pulling cloudflare:workers into browser bundles.
applies: >
  building a Cloudflare Durable Object chat server, extending CoreChatDO,
  adding WebSocket session handling, implementing IrisConversationDO
seeded_questions:
  - "How do I extend CoreChatDO for iris?"
  - "What does CoreChatDO provide?"
  - "How does stream-after-close work in CoreChatDO?"
  - "CoreChatDO abstract methods"
  - "how does generation_in_progress reconnect guard work"
implements:
  - "design.core-chat-library~c03a20e2"
@scry.entry.end */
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
export class CoreChatDO {
    /**
     * Active WebSocket sessions. Maps each socket to the userId
     * that established the connection.
     */
    sessions = new Map();
    /**
     * AbortController for the currently-active LLM stream, or null
     * when no stream is in progress. Subclasses set this when they
     * begin streaming and must delete/null it when the stream ends.
     */
    controller = null;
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
    handleConnect(socket, userId) {
        this.sessions.set(socket, { userId });
        // Reconnect guard: if a stream is already active, tell the new
        // client immediately so it doesn't show the idle UI.
        if (this.controller !== null) {
            this.sendTo(socket, { type: 'generation_in_progress' });
        }
        socket.addEventListener('close', () => {
            this.sessions.delete(socket);
            // Stream-after-close: do NOT call this.controller?.abort().
            // The LLM stream outlives individual socket connections.
        });
        this.onConnect(socket, userId);
    }
    /**
     * Send a message to all connected sessions.
     * @param msg - The message to broadcast.
     * @param exclude - Optional set of sockets to skip.
     */
    broadcastMessage(msg, exclude = new Set()) {
        const payload = JSON.stringify(msg);
        for (const ws of this.sessions.keys()) {
            if (!exclude.has(ws)) {
                ws.send(payload);
            }
        }
    }
    /**
     * Send a message to one specific socket.
     */
    sendTo(socket, msg) {
        socket.send(JSON.stringify(msg));
    }
}
//# sourceMappingURL=core-chat-do.js.map