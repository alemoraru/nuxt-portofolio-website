import { vi } from "vitest"

// Minimal in-memory localStorage mock. Node gates the built-in global `localStorage`
// behind an experimental flag, so it's undefined by default in the jsdom test environment.
class LocalStorageMock implements Storage {
  private store = new Map<string, string>()

  get length() {
    return this.store.size
  }

  getItem(key: string) {
    return this.store.get(key) ?? null
  }

  setItem(key: string, value: string) {
    this.store.set(key, String(value))
  }

  removeItem(key: string) {
    this.store.delete(key)
  }

  clear() {
    this.store.clear()
  }

  key(index: number) {
    return Array.from(this.store.keys())[index] ?? null
  }
}

Object.defineProperty(globalThis, "localStorage", {
  value: new LocalStorageMock(),
  writable: true,
})

// In the Nuxt test environment the global `AbortController` is Node's, and jsdom rejects its
// signals in `addEventListener(..., { signal })`, which the motion library's press gesture
// (the cards' `whilePress`) relies on. Accept any signal by handling it here instead: the
// listener is removed once the signal aborts, exactly as the `signal` option does.
const addEventListener = EventTarget.prototype.addEventListener
EventTarget.prototype.addEventListener = function (
  this: EventTarget,
  type: string,
  listener: EventListenerOrEventListenerObject | null,
  options?: boolean | AddEventListenerOptions
) {
  if (typeof options !== "object" || !options.signal) {
    return addEventListener.call(this, type, listener, options)
  }
  const { signal, ...rest } = options
  if (signal.aborted) return
  addEventListener.call(this, type, listener, rest)
  signal.addEventListener("abort", () => this.removeEventListener(type, listener, rest), {
    once: true,
  })
}

// jsdom doesn't implement `window.matchMedia`, but Header uses it to detect the mobile
// breakpoint for its scroll-flip behavior. Defaults to "no match" (desktop) unless a
// test overrides it.
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }),
})
