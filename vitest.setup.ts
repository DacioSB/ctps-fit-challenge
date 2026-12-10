import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(() => {
  cleanup();
  // Clear localStorage after each test so it doesn't leak between tests
  const store = globalThis.localStorage as Storage | null;
  if (store) {
    store.clear();
  }
});

// Polyfill localStorage for jsdom environments where it may be unavailable
if (typeof window !== "undefined" && !window.localStorage) {
  const storage: Record<string, string> = {};
  const mockStorage: Storage = {
    getItem(key: string) {
      return Object.hasOwn(storage, key) ? storage[key] : null;
    },
    setItem(key: string, value: string) {
      storage[key] = String(value);
    },
    removeItem(key: string) {
      delete storage[key];
    },
    key(index: number) {
      const keys = Object.keys(storage);
      return index >= 0 && index < keys.length ? keys[index] : null;
    },
    clear() {
      Object.keys(storage).forEach((k) => delete storage[k]);
    },
    get length() {
      return Object.keys(storage).length;
    },
  };
  Object.defineProperty(window, "localStorage", {
    value: mockStorage,
    writable: true,
    configurable: true,
  });
}

// Polyfills required by Radix UI primitives (Select, Tabs, Switch) in jsdom
if (typeof Element !== "undefined") {
  if (!Element.prototype.hasPointerCapture) {
    Element.prototype.hasPointerCapture = () => false;
  }
  if (!Element.prototype.setPointerCapture) {
    Element.prototype.setPointerCapture = () => {};
  }
  if (!Element.prototype.releasePointerCapture) {
    Element.prototype.releasePointerCapture = () => {};
  }
  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = () => {};
  }
}

if (typeof window !== "undefined" && !window.ResizeObserver) {
  window.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}
