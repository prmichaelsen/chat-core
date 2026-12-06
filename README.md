# @prmichaelsen/chat-core

Shared server-side chat core for Cloudflare chat apps. Extracted from
agentbase.me's `ChatRoom.ts` patterns. Framework-free TypeScript.

## Entry points

This package ships **two entry points** with different platform requirements:

### `@prmichaelsen/chat-core` (root — isomorphic)

Safe for browser bundles and Cloudflare Workers alike.
Has **zero** `cloudflare:workers` imports, directly or transitively.

Exports:
- **Block types**: `Block`, `TextBlock`, `ToolCallBlock`, `ToolResultBlock`,
  `ErrorBlock`, `StatusBlock`
- **Wire protocol**: `CoreServerMessage` and all event shapes
  (`BlockStartMessage`, `TextDeltaMessage`, `BlockStopMessage`,
  `MessageStopMessage`, `GenerationInProgressMessage`, `HistoryLoadMessage`,
  `BusyMessage`, `IdleMessage`, `PermissionPromptMessage`, `ErrorMessage`)
- **State machine**: `BaseMachineState`, `BaseMachineStatus`,
  `BaseMachineEvent`, `baseTransitionMachine`

```ts
import {
  CoreServerMessage,
  BaseMachineState,
  baseTransitionMachine,
} from '@prmichaelsen/chat-core'
```

### `@prmichaelsen/chat-core/server` (Cloudflare Workers only)

Requires `cloudflare:workers` at runtime. Do not import in browser bundles.

Exports everything from the root entry, plus:
- **`CoreChatDO`**: abstract Durable Object base class

```ts
import { CoreChatDO } from '@prmichaelsen/chat-core/server'
```

## Extending CoreChatDO

```ts
import { CoreChatDO } from '@prmichaelsen/chat-core/server'
import type { CoreServerMessage } from '@prmichaelsen/chat-core'

export class MyConversationDO extends CoreChatDO {
  // Handle WebSocket upgrade (required by DurableObject)
  async fetch(request: Request): Promise<Response> {
    const upgradeHeader = request.headers.get('Upgrade')
    if (upgradeHeader !== 'websocket') {
      return new Response('Expected WebSocket', { status: 426 })
    }
    const [client, server] = Object.values(new WebSocketPair()) as [WebSocket, WebSocket]
    server.accept()

    const userId = new URL(request.url).searchParams.get('userId') ?? 'anonymous'
    this.handleConnect(server, userId)

    // Attach message listener
    server.addEventListener('message', (event) => {
      this.onMessage(server, userId, event.data)
    })

    return new Response(null, { status: 101, webSocket: client })
  }

  // Called after the socket is registered
  protected async onConnect(socket: WebSocket, userId: string): Promise<void> {
    // Send conversation history, greet the user, etc.
    this.sendTo(socket, { type: 'history_load', blocks: [] })
  }

  // Handle messages from the client
  protected async onMessage(
    socket: WebSocket,
    userId: string,
    data: ArrayBuffer | string,
  ): Promise<void> {
    const msg = JSON.parse(typeof data === 'string' ? data : new TextDecoder().decode(data))
    // Handle client messages here
  }
}
```

### CoreChatDO API

| Method / Property | Description |
|---|---|
| `sessions: Map<WebSocket, { userId }>` | All connected sockets |
| `controller: AbortController \| null` | Active stream; set/clear by subclass |
| `handleConnect(socket, userId)` | Register socket, fire `generation_in_progress` if streaming, attach close listener |
| `broadcastMessage(msg, exclude?)` | Send to all sessions, optionally excluding a set |
| `sendTo(socket, msg)` | Send to one socket |
| `abstract fetch(request)` | Handle WebSocket upgrade (required) |
| `abstract onConnect(socket, userId)` | Post-registration hook |
| `abstract onMessage(socket, userId, data)` | Incoming client message handler |

### Stream-after-close invariant

When a WebSocket closes, the socket is removed from `sessions` but
`controller.abort()` is **never called**. The LLM stream continues. The client
can reconnect and will receive `generation_in_progress` if the stream is still
active.

## Base state machine

```ts
import { baseTransitionMachine } from '@prmichaelsen/chat-core'
import type { BaseMachineState, BaseMachineEvent } from '@prmichaelsen/chat-core'

let state: BaseMachineState = { status: 'Connecting' }

function dispatch(event: BaseMachineEvent) {
  state = baseTransitionMachine(state, event)
}

dispatch({ type: 'connected' })   // → Idle
dispatch({ type: 'disconnect' })  // → Reconnecting
dispatch({ type: 'connected' })   // → Idle
dispatch({ type: 'error', message: 'timeout' }) // → Error
dispatch({ type: 'retry' })       // → Reconnecting
```

Consumers extend with their own application states by calling
`baseTransitionMachine` and handling remaining events directly.

## Pre-release pinning

This package is under active development. Pin pre-release versions
exactly — no caret ranges:

```json
"@prmichaelsen/chat-core": "0.1.0-next.1"
```

The `latest` tag tracks stable releases only. The `next` tag tracks the
latest pre-release.

## Development

```
npm test         # run vitest
npm run build    # compile TypeScript → dist/
npm run typecheck # type-check without emitting
```
