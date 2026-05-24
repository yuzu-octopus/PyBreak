import type { LimitationState, PayloadResult } from '../../types';
import type { GeneratorOptions, PayloadGenerator } from '../types';

/**
 * The classic pyjail escape via ().__class__.__bases__[0].__subclasses__()
 * to walk the class hierarchy and recover __builtins__ or import modules.
 *
 * This generator returns the user's code as-is — the technique label signals
 * that a subclass chain wrapper is needed to execute it inside a jail.
 */
export const subclassChainRCEGenerator: PayloadGenerator = {
  name: 'subclassChainRCE',
  description:
    'Classic jail escape via ()->__class__->__bases__[0]->__subclasses__() '
    + 'to recover __builtins__ and execute arbitrary code. The payload shown is '
    + 'the intended RCE — it must be wrapped in the subclass chain at runtime.',
  category: 'composite',
  generate: (code: string, _limitations: LimitationState, _options?: GeneratorOptions): PayloadResult | null => {
    if (!code) return null;

    return {
      payload: code,
      technique: 'Subclass Chain RCE',
      category: 'composite',
    };
  },
};
