/**
 * @file src/core/creature_motion/AppendageChains.js
 * Shared appendage chain-set validator and resolver.
 *
 * Delegates directly to the single canonical implementation in
 * `CreatureVocabulary` so `BodyBindings`, `CreatureVocabulary`,
 * `CreatureMotionDriver`, `MotionPreview`, and `creature-actions.mjs` share
 * identical proof semantics without introducing a static dependency cycle or
 * adding new imports to `CreatureVocabulary.js`.
 */

import { creatureVocabulary } from './CreatureVocabulary.js';

/**
 * Validates and resolves the appendage chain set of a compiled, explicit, or
 * inferred creature binding.
 *
 * - Compiled / explicit `appendageChains`: verifies solid non-root bones,
 *   exact coverage equality with `chains.appendages` (when `chains` is present),
 *   strict contiguous parent-child ordering inside each chain, acyclicity, no
 *   missing or skipped parents, no duplicate bones or shared node references,
 *   and left/right independence within each chain.
 * - Non-compiled self-reported 1D `chains.appendages` array (without
 *   `appendageChains`): enforces strict linear parent-child validation.
 * - Boolean `chains.appendages === true` is rejected (never bypasses proof).
 * - Inferred mode (neither `chains.appendages` nor `appendageChains` present):
 *   decomposes intact solid appendage bones into ordered, mutually disjoint
 *   parent-child paths while isolating and excluding broken limbs.
 * - Applies `binding.brokenParts` to partition verified `chains` into
 *   `intactChains` and `brokenChains` (returning `broken_limb` only when all
 *   verified chains are broken).
 *
 * @param {object} binding
 * @returns {Readonly<{
 *   ok: boolean,
 *   reason: string | null,
 *   source: 'compiled' | 'explicit' | 'inferred' | 'none',
 *   chains: ReadonlyArray<ReadonlyArray<string>>,
 *   intactChains: ReadonlyArray<ReadonlyArray<string>>,
 *   brokenChains: ReadonlyArray<ReadonlyArray<string>>,
 *   bones: ReadonlyArray<string>,
 *   intactBones: ReadonlyArray<string>,
 *   brokenBones: ReadonlyArray<string>,
 *   gaps: ReadonlyArray<Readonly<{ scope: string, target: string | null, reason: string, detail: string }>>,
 * }>}
 */
export function resolveAppendages(binding) {
  return creatureVocabulary.resolveAppendages(binding);
}
