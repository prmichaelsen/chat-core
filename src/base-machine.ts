/* @scry.entry
id: design.chat-core-base-machine~caabf669
kind: design
status: active
weight: 0.8
tags:
  - "topic:chat-core"
  - "chat-core"
  - "topic:state-machine"
  - "state-machine"
  - "scope:isomorphic"
  - "isomorphic"
  - "scope:client"
  - "client"
summary: >
  Base client connection state machine for @prmichaelsen/chat-core.
  Exports BaseMachineState, BaseMachineStatus, BaseMachineEvent, and
  baseTransitionMachine. Pure TypeScript with no cloudflare:workers or
  UI dependencies. Root entry — isomorphic. Also: BaseMachineState,
  baseTransitionMachine, connection-state, Connecting, Reconnecting,
  Idle, Error, chat-core-base-machine, client-state-machine
rationale: >
  Consumers (iris, future clients) all need to track WebSocket connection
  state. This extracts the base transitions so each consumer can extend
  with its own application states rather than re-implementing the base.
applies: >
  implementing chat client state, adding connection state to a React app,
  extending base machine with application-specific states
seeded_questions:
  - "What states does the chat base machine have?"
  - "How does baseTransitionMachine handle reconnect?"
  - "chat-core client state machine typescript"
  - "BaseMachineState BaseMachineEvent"
implements:
  - "design.core-chat-library~c03a20e2"
@scry.entry.end */

/**
 * Base client connection state machine.
 * This module is isomorphic — it has no cloudflare:workers dependency.
 */

/** Possible connection status values. */
export type BaseMachineStatus = 'Connecting' | 'Reconnecting' | 'Idle' | 'Error'

/** The base client state shape. Consumers may extend this. */
export interface BaseMachineState {
  status: BaseMachineStatus
  errorMessage?: string
}

/** Events the base machine responds to. */
export type BaseMachineEvent =
  | { type: 'connected' }
  | { type: 'disconnect' }
  | { type: 'error'; message: string }
  | { type: 'retry' }

/**
 * Pure state transition function for the base connection machine.
 *
 * Transitions:
 *   Connecting  + connected  → Idle
 *   Connecting  + error      → Error
 *   Idle        + disconnect → Reconnecting
 *   Idle        + error      → Error
 *   Reconnecting + connected → Idle
 *   Reconnecting + error     → Error
 *   Error       + retry      → Reconnecting
 *
 * Consumers delegate these transitions and handle their own
 * application-specific events directly.
 */
export function baseTransitionMachine(
  state: BaseMachineState,
  event: BaseMachineEvent,
): BaseMachineState {
  switch (event.type) {
    case 'connected':
      if (state.status === 'Connecting' || state.status === 'Reconnecting') {
        return { status: 'Idle' }
      }
      return state

    case 'disconnect':
      if (state.status === 'Idle' || state.status === 'Connecting') {
        return { status: 'Reconnecting' }
      }
      return state

    case 'error':
      return { status: 'Error', errorMessage: event.message }

    case 'retry':
      if (state.status === 'Error') {
        return { status: 'Reconnecting' }
      }
      return state

    default: {
      const _exhaustive: never = event
      return state
    }
  }
}
