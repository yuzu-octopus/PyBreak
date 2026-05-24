import type { Gadget } from '../types';
import type { GadgetRegistry } from '../registry';
import { importGadgets } from './import';
import { executeGadgets } from './execute';
import { fileGadgets } from './file';
import { shellGadgets } from './shell';

/** Combined flat list of all built-in gadgets. */
export const allGadgets: Gadget[] = [
  ...importGadgets,
  ...executeGadgets,
  ...fileGadgets,
  ...shellGadgets,
];

/**
 * Register all built-in gadgets into a GadgetRegistry.
 */
export function registerAllGadgets(registry: GadgetRegistry): void {
  registry.registerAll(allGadgets);
}

// Re-export individual category arrays for targeted imports
export { importGadgets } from './import';
export { executeGadgets } from './execute';
export { fileGadgets } from './file';
export { shellGadgets } from './shell';
