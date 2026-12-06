/**
 * Tests for CoreChatDO hub patterns.
 *
 * We test via a concrete TestDO subclass that extends CoreChatDO.
 * The cloudflare:workers import is mocked — vitest resolves it via
 * the moduleNameMapper in vitest.config.ts.
 */

import { describe, it, expect, vi } from 'vitest'
import { CoreChatDO } from './core-chat-do.js'
import type { CoreServerMessage } from './protocol.js'

// ---------------------------------------------------------------------------
// Minimal WebSocket mock
// ---------------------------------------------------------------------------

function makeSocket(): { socket: WebSocket; sent: string[]; closed: boolean } {
  const sent: string[] = []
  let closed = false
  const listeners: Record<string, Array<(e: unknown) => void>> = {}

  const socket = {
    send: (payload: string) => { sent.push(payload) },
    addEventListener: (event: string, cb: (e: unknown) => void) => {
      if (!listeners[event]) listeners[event] = []
      listeners[event].push(cb)
    },
    close: () => {
      closed = true
      listeners['close']?.forEach(cb => cb({}))
    },
    // expose for testing
    _listeners: listeners,
  } as unknown as WebSocket

  return { socket, sent, closed: false }
}

// ---------------------------------------------------------------------------
// Concrete test subclass
// ---------------------------------------------------------------------------

class TestDO extends CoreChatDO {
  public connectLog: Array<{ userId: string }> = []
  public messageLog: Array<{ userId: string; data: unknown }> = []

  async fetch(_request: Request): Promise<Response> {
    return new Response('ok')
  }

  protected onConnect(_socket: WebSocket, userId: string): void {
    this.connectLog.push({ userId })
  }

  protected async onMessage(
    _socket: WebSocket,
    userId: string,
    data: ArrayBuffer | string,
  ): Promise<void> {
    this.messageLog.push({ userId, data })
  }

  // Expose protected members for testing
  public exposedSessions() { return this.sessions }
  public exposedController() { return this.controller }
  public setController(c: AbortController | null) { this.controller = c }
  public connect(socket: WebSocket, userId: string) { this.handleConnect(socket, userId) }
  public broadcast(msg: CoreServerMessage, exclude?: Set<WebSocket>) {
    this.broadcastMessage(msg, exclude)
  }
  public send(socket: WebSocket, msg: CoreServerMessage) {
    this.sendTo(socket, msg)
  }
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('CoreChatDO — session map', () => {
  it('connect adds session to map', () => {
    const do_ = new TestDO({} as never)
    const { socket } = makeSocket()
    do_.connect(socket, 'user-1')
    expect(do_.exposedSessions().has(socket)).toBe(true)
    expect(do_.exposedSessions().get(socket)?.userId).toBe('user-1')
  })

  it('disconnect removes session from map', () => {
    const do_ = new TestDO({} as never)
    const { socket } = makeSocket()
    do_.connect(socket, 'user-1')
    expect(do_.exposedSessions().size).toBe(1)
    // Trigger the close listener
    ;(socket as unknown as { _listeners: Record<string, Array<(e: unknown) => void>> })
      ._listeners['close']?.forEach(cb => cb({}))
    expect(do_.exposedSessions().has(socket)).toBe(false)
    expect(do_.exposedSessions().size).toBe(0)
  })

  it('reconnect with same userId replaces session slot', () => {
    const do_ = new TestDO({} as never)
    const { socket: s1 } = makeSocket()
    const { socket: s2 } = makeSocket()

    do_.connect(s1, 'user-1')
    // Simulate s1 close
    ;(s1 as unknown as { _listeners: Record<string, Array<(e: unknown) => void>> })
      ._listeners['close']?.forEach(cb => cb({}))
    do_.connect(s2, 'user-1')

    expect(do_.exposedSessions().has(s1)).toBe(false)
    expect(do_.exposedSessions().has(s2)).toBe(true)
    expect(do_.exposedSessions().get(s2)?.userId).toBe('user-1')
  })
})

describe('CoreChatDO — stream-after-close', () => {
  it('socket close does NOT abort an active controller', () => {
    const do_ = new TestDO({} as never)
    const { socket } = makeSocket()
    const ctrl = new AbortController()
    do_.setController(ctrl)
    do_.connect(socket, 'user-1')

    // Close the socket
    ;(socket as unknown as { _listeners: Record<string, Array<(e: unknown) => void>> })
      ._listeners['close']?.forEach(cb => cb({}))

    // Controller must still be non-aborted
    expect(ctrl.signal.aborted).toBe(false)
  })

  it('controller remains non-null after socket close', () => {
    const do_ = new TestDO({} as never)
    const { socket } = makeSocket()
    const ctrl = new AbortController()
    do_.setController(ctrl)
    do_.connect(socket, 'user-1')
    ;(socket as unknown as { _listeners: Record<string, Array<(e: unknown) => void>> })
      ._listeners['close']?.forEach(cb => cb({}))

    // The DO's controller must still be set (subclass is responsible for clearing it)
    expect(do_.exposedController()).not.toBeNull()
  })
})

describe('CoreChatDO — generation_in_progress on reconnect', () => {
  it('sends generation_in_progress to new socket if controller is set', () => {
    const do_ = new TestDO({} as never)
    const { socket, sent } = makeSocket()
    do_.setController(new AbortController())
    do_.connect(socket, 'user-1')

    const msgs = sent.map(s => JSON.parse(s) as CoreServerMessage)
    expect(msgs.some(m => m.type === 'generation_in_progress')).toBe(true)
  })

  it('does NOT send generation_in_progress if controller is null', () => {
    const do_ = new TestDO({} as never)
    const { socket, sent } = makeSocket()
    // controller is null by default
    do_.connect(socket, 'user-1')

    const msgs = sent.map(s => JSON.parse(s) as CoreServerMessage)
    expect(msgs.some(m => m.type === 'generation_in_progress')).toBe(false)
  })
})

describe('CoreChatDO — broadcastMessage', () => {
  it('delivers to all connected sessions', () => {
    const do_ = new TestDO({} as never)
    const { socket: s1, sent: sent1 } = makeSocket()
    const { socket: s2, sent: sent2 } = makeSocket()
    do_.connect(s1, 'user-1')
    do_.connect(s2, 'user-2')

    do_.broadcast({ type: 'idle' })

    expect(sent1.length).toBeGreaterThan(0)
    expect(sent2.length).toBeGreaterThan(0)
    expect(JSON.parse(sent1[sent1.length - 1])).toEqual({ type: 'idle' })
    expect(JSON.parse(sent2[sent2.length - 1])).toEqual({ type: 'idle' })
  })

  it('skips sockets in the exclude set (opt-out)', () => {
    const do_ = new TestDO({} as never)
    const { socket: s1, sent: sent1 } = makeSocket()
    const { socket: s2, sent: sent2 } = makeSocket()
    do_.connect(s1, 'user-1')
    do_.connect(s2, 'user-2')

    // Exclude s1
    const msgCount1Before = sent1.length
    do_.broadcast({ type: 'idle' }, new Set([s1]))

    // s1 should not receive new messages
    expect(sent1.length).toBe(msgCount1Before)
    // s2 should receive the message
    expect(sent2.length).toBeGreaterThan(0)
    expect(JSON.parse(sent2[sent2.length - 1])).toEqual({ type: 'idle' })
  })
})

describe('CoreChatDO — sendTo', () => {
  it('delivers to exactly one socket', () => {
    const do_ = new TestDO({} as never)
    const { socket: s1, sent: sent1 } = makeSocket()
    const { socket: s2, sent: sent2 } = makeSocket()
    do_.connect(s1, 'user-1')
    do_.connect(s2, 'user-2')

    const msgCount1Before = sent1.length
    const msgCount2Before = sent2.length
    do_.send(s2, { type: 'busy' })

    // s1 unchanged
    expect(sent1.length).toBe(msgCount1Before)
    // s2 got the message
    expect(sent2.length).toBe(msgCount2Before + 1)
    expect(JSON.parse(sent2[sent2.length - 1])).toEqual({ type: 'busy' })
  })
})
