// Compile-time checks, run under both decorator modes: `tsc -p test/types` (experimentalDecorators) and
// `tsc -p test/standard` (standard decorators). Nothing here runs.
import memoize from '../../decorator.js'

export class Example {
  i = 0

  @memoize()
  next(key: string): number {
    return key.length + this.i++
  }

  @memoize({hash: (id: number) => id, cache: new Map<number, Promise<string>>()})
  async load(id: number): Promise<string> {
    return String(id)
  }

  @memoize({hash: () => 'constant'})
  ignoresArgs(key: string): string {
    return key
  }

  @memoize({hash: (...args: unknown[]) => JSON.stringify(args)})
  withReceiver(this: Example, key: string): number {
    return key.length + this.i
  }

  @memoize()
  static create(): Example {
    return new Example()
  }

  // Code that compiles against earlier versions keeps compiling: overloaded and generic `hash` functions, and caches
  // of `undefined` for methods that return nothing.
  @memoize({hash: overloadedHash})
  overloaded(key: string): string {
    return key
  }

  @memoize({hash: hashProp})
  getProp(obj: {a: number; b: string}, key: 'a' | 'b'): string | number {
    return obj[key]
  }

  @memoize({cache: new Map<string, undefined>()})
  sideEffect(key: string): void {
    this.i += key.length
  }

  // @ts-expect-error fields are not methods
  @memoize()
  field = (key: string) => key
}

function overloadedHash(key: string): string
function overloadedHash(key: number): string
function overloadedHash(key: string | number): string {
  return String(key)
}

function hashProp<T, K extends keyof T>(obj: T, key: K): string {
  return `${String(key)}:${String(obj[key])}`
}

// Wrappers that forward a legacy decorator's arguments keep compiling.
export function forwarding<T>(target: object, key: string | symbol, descriptor: TypedPropertyDescriptor<T>): void {
  if (typeof descriptor.value === 'function') memoize()(target, key, descriptor)
}
