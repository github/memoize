// Compile-time checks for standard decorators only: `tsc -p test/standard`. Legacy decorators type getters like
// methods, as earlier versions did. Nothing here runs.
import memoize from '../../decorator.js'

export class StandardOnly {
  // @ts-expect-error getters are not methods
  @memoize()
  get value(): number {
    return 1
  }
}
