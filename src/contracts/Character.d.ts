/**
 * @file src/contracts/Character.d.ts
 * Canonical character record, normalized body profile, and appearance morph contracts.
 *
 * Invariants:
 * - Single CharacterFactory produces CharacterRecord from validated CharacterDraft.
 * - Legacy aliases (e.g., backgroundOriginId, v19AppearanceSpec, gold, balance) are
 *   strictly restricted to compatibility adapters and MUST NOT leak onto CharacterRecord.
 * - Canonical currency property is goldGp (and optional minor unit copper via EconomyLedger).
 * - BodyProfile uses meters with footPlaneY === 0 at the standing ground plane.
 */

import type { Vec3 } from './Spatial.js';

export type AbilityKey = 'STR' | 'DEX' | 'CON' | 'INT' | 'WIS' | 'CHA';

export type AbilityScores = Record<AbilityKey, number>;

export type BodyBuildId = 'slender' | 'balanced' | 'broad';

/**
 * Normalized physical body proportions in meters used by RigDefinition,
 * garment shell offsets, body-mask culling, and interaction alignment.
 */
export interface BodyProfile {
  raceId: string;
  stature: number;
  shoulderWidth: number;
  chestDepth: number;
  waistWidth: number;
  hipWidth: number;
  armLength: number;
  legLength: number;
  headScale: number;
  footPlaneY: number;
}

/**
 * Deterministic visual morph and facial customization snapshot.
 * heightScale is strictly bounded to [0.88, 1.14].
 */
export interface AppearanceMorph {
  faceShapeId: string;
  hairstyleId: string;
  hairColorId: string;
  eyeStyleId: string;
  facialMarkId: string;
  skinToneId: string;
  bodyBuildId: BodyBuildId;
  heightScale: number;
  earType?: string;
  hornType?: string;
  snoutType?: string;
  beardType?: string;
  auraType?: string;
  morphHash: string;
}

export interface InventoryEntry {
  id: string;
  instanceId?: string;
  quantity: number;
  durability?: number;
  metadata?: Record<string, unknown>;
}

export interface EquippedSlots {
  mainHand?: string | null;
  offHand?: string | null;
  ranged?: string | null;
  armor?: string | null;
  headwear_hat?: string | null;
  face_accessory?: string | null;
  upper_outfit?: string | null;
  lower_outfit?: string | null;
  footwear_shoes?: string | null;
  cloak_backpiece?: string | null;
  waist_ornament?: string | null;
}

/**
 * Mutable draft constructed during the unified 4-step character creation flow.
 */
export interface CharacterDraft {
  name: string;
  raceId: string;
  subraceId?: string | null;
  classId: string;
  subclassId?: string | null;
  originId: string;
  allegianceFactionId?: string | null;
  abilities: AbilityScores;
  bodyProfile: BodyProfile;
  appearanceMorph: AppearanceMorph;
  startingSkills?: string[];
}

/**
 * Canonical persisted and runtime character truth produced by CharacterFactory.
 * Missing required fields must fail validation explicitly; silent fallback to
 * fixed origins or hardcoded level 3 is forbidden.
 */
export interface CharacterRecord {
  id: string;
  name: string;
  level: number;
  raceId: string;
  subraceId?: string | null;
  classId: string;
  subclassId?: string | null;
  originId: string;
  allegianceFactionId?: string | null;
  abilities: AbilityScores;
  bodyProfile: BodyProfile;
  appearanceMorph: AppearanceMorph;
  spawnWorldPos: Vec3;
  goldGp: number;
  inventory: InventoryEntry[];
  equipped?: EquippedSlots;
}
