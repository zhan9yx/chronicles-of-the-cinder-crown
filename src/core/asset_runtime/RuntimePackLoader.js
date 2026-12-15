import { PackLoader } from '../../content/packs/PackLoader.js';
import { packSource } from './PackSources.js';

/** Use existing validation, scope ownership, explicit loaders and in-flight deduplication. */
export function createRuntimePackLoader(options = {}) {
  return new PackLoader({...options, moduleImporter:options.moduleImporter ?? packSource});
}
