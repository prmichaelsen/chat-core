/**
 * Base client connection state machine.
 * This module is isomorphic — it has no cloudflare:workers dependency.
 */
/** Possible connection status values. */
export type BaseMachineStatus = 'Connecting' | 'Reconnecting' | 'Idle' | 'Error';
/** The base client state shape. Consumers may extend this. */
export interface BaseMachineState {
    status: BaseMachineStatus;
    errorMessage?: string;
}
/** Events the base machine responds to. */
export type BaseMachineEvent = {
    type: 'connected';
} | {
    type: 'disconnect';
} | {
    type: 'error';
    message: string;
} | {
    type: 'retry';
};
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
export declare function baseTransitionMachine(state: BaseMachineState, event: BaseMachineEvent): BaseMachineState;
//# sourceMappingURL=base-machine.d.ts.map