import { Settings } from "./Settings/Settings";
import type { NetscriptPort } from "@nsdefs";
import type { PositiveInteger } from "./types";
import { deprecationWarning } from "./utils/DeprecationHelper";

type Resolver = () => void;
const emptyPortData = "NULL PORT DATA";
/** The object property is for typechecking and is not present at runtime */
export type PortNumber = PositiveInteger & { __PortNumber: true };

export const NetscriptPorts = new Map<PortNumber, Port>();

function isObjectLike(value: unknown): value is object {
  return (typeof value === "object" && value !== null) || typeof value === "function";
}

function isSymbol(value: unknown): value is symbol {
  return typeof value === "symbol";
}

const portDataCopier = {
  isPlainCache: new WeakMap<object, boolean>(),

  copy(data: object): unknown {
    let isPlain = portDataCopier.isPlainCache.get(data);
    if (isPlain === undefined) {
      isPlain = portDataCopier.isPlain(data);
      portDataCopier.isPlainCache.set(data, isPlain);
    }
    return isPlain ? portDataCopier.copyPlain(data) : structuredClone(data);
  },

  isPlain(value: unknown, seen = new Set<object>(), depth = 0): boolean {
    if (!isObjectLike(value)) return true;

    if (seen.has(value)) return false;
    seen.add(value);

    if (depth > 100) return false;

    const isOrdinary = Array.isArray(value)
      ? portDataCopier.isOrdinaryArray(value)
      : Object.getPrototypeOf(value) === Object.prototype;
    return isOrdinary && Object.values(value).every((child) => portDataCopier.isPlain(child, seen, depth + 1));
  },

  isOrdinaryArray(array: unknown[]): boolean {
    if (array.length === 0) return Object.keys(array).length === 0;

    const keys = Object.keys(array);
    const lastIndex = array.length - 1;
    return keys.length === array.length && keys[lastIndex] === String(lastIndex);
  },

  copyPlain(value: unknown): unknown {
    if (!isObjectLike(value)) return value;
    if (Array.isArray(value)) return value.map((child) => portDataCopier.copyPlain(child));

    const copy: Record<string, unknown> = { ...value };
    for (const key of Object.keys(copy)) {
      if (isObjectLike(copy[key])) copy[key] = portDataCopier.copyPlain(copy[key]);
    }
    return copy;
  },
};

/** Gets the numbered port, initializing it if it doesn't already exist.
 * Only using for functions that write data/resolvers. Use NetscriptPorts.get(n) for */
export function getPort(n: PortNumber) {
  let port = NetscriptPorts.get(n);
  if (port) return port;
  port = new Port();
  NetscriptPorts.set(n, port);
  return port;
}

export class Port {
  data: unknown[] = [];
  resolver: Resolver | null = null;
  promise: Promise<void> | null = null;
  add(data: unknown) {
    let value = data;
    if (isObjectLike(data) || isSymbol(data)) {
      try {
        value = structuredClone(data);
      } catch (ex) {
        throw new Error("You can't send Functions, Promises, NS, or other unserializable data through ports!", {
          cause: ex,
        });
      }
    }
    this.data.push(value);
    if (!this.resolver) return;
    this.resolver();
    this.resolver = null;
    this.promise = null;
  }
}

export class PortHandle implements NetscriptPort {
  n: PortNumber;

  constructor(n: PortNumber) {
    this.n = n;
  }

  write(value: unknown): unknown {
    const port = getPort(this.n);
    port.add(value);
    if (port.data.length > Settings.MaxPortCapacity) return port.data.shift();
    return null;
  }

  tryWrite(value: unknown): boolean {
    const port = getPort(this.n);
    if (port.data.length >= Settings.MaxPortCapacity) return false;
    port.add(value);
    return true;
  }

  read(): unknown {
    const port = NetscriptPorts.get(this.n);
    if (!port || !port.data.length) return emptyPortData;
    const returnVal: unknown = port.data.shift();
    if (!port.data.length && !port.resolver) NetscriptPorts.delete(this.n);
    return returnVal;
  }

  peek(): unknown {
    const port = NetscriptPorts.get(this.n);
    if (!port || !port.data.length) return emptyPortData;
    // Needed to avoid exposing internal objects.
    return isObjectLike(port.data[0]) ? portDataCopier.copy(port.data[0]) : port.data[0];
  }

  nextWrite(): Promise<void> {
    const port = getPort(this.n);
    if (!port.promise) port.promise = new Promise<void>((res) => (port.resolver = res));
    return port.promise;
  }

  full(): boolean {
    deprecationWarning("portHandle.full", "Use portHandle.isFull instead.");
    return this.isFull();
  }

  isFull(): boolean {
    const port = NetscriptPorts.get(this.n);
    if (!port) return false;
    return port.data.length >= Settings.MaxPortCapacity;
  }

  empty(): boolean {
    deprecationWarning("portHandle.empty", "Use portHandle.isEmpty instead.");
    return this.isEmpty();
  }

  isEmpty(): boolean {
    const port = NetscriptPorts.get(this.n);
    if (!port) return true;
    return port.data.length === 0;
  }

  clear(): void {
    const port = NetscriptPorts.get(this.n);
    if (!port) return;
    if (!port.resolver) NetscriptPorts.delete(this.n);
    port.data.length = 0;
  }
}
