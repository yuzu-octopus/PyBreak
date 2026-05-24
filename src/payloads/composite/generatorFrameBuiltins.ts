import type { LimitationState, PayloadResult } from '../../types';
import type { GeneratorOptions, PayloadGenerator } from '../types';

/**
 * Recover __builtins__ without __subclasses__ using a generator frame:
 *   (a for a in ()).gi_frame.f_builtins
 *
 * This is useful when __subclasses__ is blocked or filtered.
 * The user's code is the payload — the technique label signals the recovery method.
 */
export const generatorFrameBuiltinsGenerator: PayloadGenerator = {
  name: 'generatorFrameBuiltins',
  description:
    'Recover __builtins__ via generator frame introspection without touching __subclasses__: '
    + '(a for a in ()).gi_frame.f_builtins. The payload shown is the intended RCE — '
    + 'wrap it with the generator frame pattern at runtime.',
  category: 'composite',
  generate: (code: string, _limitations: LimitationState, _options?: GeneratorOptions): PayloadResult | null => {
    if (!code) return null;

    return {
      payload: code,
      technique: 'Generator Frame Builtins',
      category: 'composite',
    };
  },
};
