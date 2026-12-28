#!/usr/bin/env node
/**
 * Reproducibly merge Wave 2-6, Wave 10A, Wave 10B-3, Wave 11A-2, Wave 12, Wave 13D-1, Wave 14C-2,
 * Wave 15B-3, Wave 16C-3, Wave 16E-4, Wave 17D-4, and Wave 17D-2 sculpted weapon/tool/instrument/
 * shield/ranged/polearm/blade/greatweapon/relic/exotic/war-horn/battle-standard/skirmisher/
 * grimoire/sword/mace packs into godot/data/armory_v1.json:
 * - pack_monster_race_arsenal (24)
 * - pack_regional_arsenal_expansion (12)
 * - pack_arcane_focuses_and_relics (8)
 * - pack_cultural_bard_instruments (6)
 * - pack_artisan_guild_tools (6)
 * - pack_legendary_boss_weapons (6)
 * - pack_regional_shields_and_offhands (6)
 * - pack_regional_ranged_and_siege_arms (6)
 * - pack_ceremonial_standards_and_staves (6)
 * - pack_cultural_daggers_and_blades (6)
 * - pack_regional_heavy_greatweapons (6)
 * - pack_enchanted_relics_and_lanterns (6)
 * - pack_exotic_martial_weapons_and_flails (6)
 * - pack_faction_war_horns_and_battle_standards (6)
 * - pack_regional_dual_blades_and_throwing_arms (6)
 * - pack_elemental_grimoires_and_spell_focuses (6)
 * - pack_regional_longswords_sabers_and_rapiers (6)
 * - pack_regional_maces_warhammers_and_scepters (6)
 *
 * Preserves all existing 190 base entries verbatim, validates every merged entry
 * with classifyArmoryEntry(), enforces orthonormal grip frames and combat_set parity,
 * sorts entries alphabetically, and supports --check mode for CI/SSOT verification.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import {
  MONSTER_RACE_ARSENAL_ENTRIES,
  ARMORY_SOCKET_SPECS as MRA_SOCKET_SPECS,
  PACK_ID as MRA_PACK_ID,
} from '../../src/content/packs/weapons_tools/monster_race_arsenal/index.js';
import {
  REGIONAL_ARSENAL_ENTRIES,
  ARMORY_SOCKET_SPECS as RGA_SOCKET_SPECS,
  PACK_ID as RGA_PACK_ID,
} from '../../src/content/packs/weapons_tools/regional_arsenal_expansion/index.js';
import {
  ARCANE_FOCUS_ENTRIES,
  ARMORY_SOCKET_SPECS as ARC_SOCKET_SPECS,
  PACK_ID as ARC_PACK_ID,
} from '../../src/content/packs/weapons_tools/arcane_focuses_and_relics/index.js';
import {
  CULTURAL_INSTRUMENT_ENTRIES,
  ARMORY_SOCKET_SPECS as INS_SOCKET_SPECS,
  PACK_ID as INS_PACK_ID,
} from '../../src/content/packs/weapons_tools/cultural_bard_instruments/index.js';
import {
  ARTISAN_GUILD_TOOL_ENTRIES,
  ARMORY_SOCKET_SPECS as TOOL_SOCKET_SPECS,
  PACK_ID as TOOL_PACK_ID,
} from '../../src/content/packs/weapons_tools/artisan_guild_tools/index.js';
import {
  LEGENDARY_BOSS_WEAPON_ENTRIES,
  ARMORY_SOCKET_SPECS as LGD_SOCKET_SPECS,
  PACK_ID as LGD_PACK_ID,
} from '../../src/content/packs/weapons_tools/legendary_boss_weapons/index.js';
import {
  REGIONAL_SHIELD_OFFHAND_ENTRIES,
  ARMORY_SOCKET_SPECS as SHD_SOCKET_SPECS,
  PACK_ID as SHD_PACK_ID,
} from '../../src/content/packs/weapons_tools/regional_shields_and_offhands/index.js';
import {
  REGIONAL_RANGED_ENTRIES,
  ARMORY_SOCKET_SPECS as RNG_SOCKET_SPECS,
  PACK_ID as RNG_PACK_ID,
} from '../../src/content/packs/weapons_tools/regional_ranged_and_siege_arms/index.js';
import {
  CEREMONIAL_POLEARM_ENTRIES,
  ARMORY_SOCKET_SPECS as POL_SOCKET_SPECS,
  PACK_ID as POL_PACK_ID,
} from '../../src/content/packs/weapons_tools/ceremonial_standards_and_staves/index.js';
import {
  CULTURAL_BLADE_ENTRIES,
  ARMORY_SOCKET_SPECS as BLD_SOCKET_SPECS,
  PACK_ID as BLD_PACK_ID,
} from '../../src/content/packs/weapons_tools/cultural_daggers_and_blades/index.js';
import {
  REGIONAL_GREATWEAPON_ENTRIES,
  ARMORY_SOCKET_SPECS as HVY_SOCKET_SPECS,
  PACK_ID as HVY_PACK_ID,
} from '../../src/content/packs/weapons_tools/regional_heavy_greatweapons/index.js';
import {
  ENCHANTED_RELIC_ENTRIES,
  ARMORY_SOCKET_SPECS as REL_SOCKET_SPECS,
  PACK_ID as REL_PACK_ID,
} from '../../src/content/packs/weapons_tools/enchanted_relics_and_lanterns/index.js';
import {
  EXOTIC_WEAPON_ENTRIES,
  ARMORY_SOCKET_SPECS as EXO_SOCKET_SPECS,
  PACK_ID as EXO_PACK_ID,
} from '../../src/content/packs/weapons_tools/exotic_martial_weapons_and_flails/index.js';
import {
  FACTION_STANDARD_ENTRIES,
  ARMORY_SOCKET_SPECS as STD_SOCKET_SPECS,
  PACK_ID as STD_PACK_ID,
} from '../../src/content/packs/weapons_tools/faction_war_horns_and_battle_standards/index.js';
import {
  SKIRMISHER_WEAPON_ENTRIES,
  ARMORY_SOCKET_SPECS as SKM_SOCKET_SPECS,
  PACK_ID as SKM_PACK_ID,
} from '../../src/content/packs/weapons_tools/regional_dual_blades_and_throwing_arms/index.js';
import {
  ELEMENTAL_GRIMOIRE_ENTRIES,
  ARMORY_SOCKET_SPECS as GRM_SOCKET_SPECS,
  PACK_ID as GRM_PACK_ID,
} from '../../src/content/packs/weapons_tools/elemental_grimoires_and_spell_focuses/index.js';
import {
  REGIONAL_SWORD_ENTRIES,
  ARMORY_SOCKET_SPECS as SWD_SOCKET_SPECS,
  PACK_ID as SWD_PACK_ID,
} from '../../src/content/packs/weapons_tools/regional_longswords_sabers_and_rapiers/index.js';
import {
  REGIONAL_MACE_WEAPON_ENTRIES,
  ARMORY_SOCKET_SPECS as MCE_SOCKET_SPECS,
  PACK_ID as MCE_PACK_ID,
} from '../../src/content/packs/weapons_tools/regional_maces_warhammers_and_scepters/index.js';
import { REPO_ROOT, sanitizeRegistryString } from './build-full-catalog-registry.mjs';
import { classifyArmoryEntry } from './round5-armory.mjs';

const DEFAULT_OUT = path.join(REPO_ROOT, 'godot/data/armory_v1.json');
const COMBAT_SETS_PATH = path.join(REPO_ROOT, 'data/motion_library/v2/combat_sets.json');
const EPS = 0.000002;
const round6 = (n) => Math.round(n * 1e6) / 1e6;
const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);
const diff = (a, b) => a.map((v, i) => v - b[i]);

export const WAVE26_PACKS = Object.freeze([
  Object.freeze({
    packId: MRA_PACK_ID,
    expectedCount: 24,
    entries: MONSTER_RACE_ARSENAL_ENTRIES,
    socketSpecs: MRA_SOCKET_SPECS,
  }),
  Object.freeze({
    packId: RGA_PACK_ID,
    expectedCount: 12,
    entries: REGIONAL_ARSENAL_ENTRIES,
    socketSpecs: RGA_SOCKET_SPECS,
  }),
  Object.freeze({
    packId: ARC_PACK_ID,
    expectedCount: 8,
    entries: ARCANE_FOCUS_ENTRIES,
    socketSpecs: ARC_SOCKET_SPECS,
  }),
  Object.freeze({
    packId: INS_PACK_ID,
    expectedCount: 6,
    entries: CULTURAL_INSTRUMENT_ENTRIES,
    socketSpecs: INS_SOCKET_SPECS,
  }),
  Object.freeze({
    packId: TOOL_PACK_ID,
    expectedCount: 6,
    entries: ARTISAN_GUILD_TOOL_ENTRIES,
    socketSpecs: TOOL_SOCKET_SPECS,
  }),
  Object.freeze({
    packId: LGD_PACK_ID,
    expectedCount: 6,
    entries: LEGENDARY_BOSS_WEAPON_ENTRIES,
    socketSpecs: LGD_SOCKET_SPECS,
  }),
  Object.freeze({
    packId: SHD_PACK_ID,
    expectedCount: 6,
    entries: REGIONAL_SHIELD_OFFHAND_ENTRIES,
    socketSpecs: SHD_SOCKET_SPECS,
  }),
  Object.freeze({
    packId: RNG_PACK_ID,
    expectedCount: 6,
    entries: REGIONAL_RANGED_ENTRIES,
    socketSpecs: RNG_SOCKET_SPECS,
  }),
  Object.freeze({
    packId: POL_PACK_ID,
    expectedCount: 6,
    entries: CEREMONIAL_POLEARM_ENTRIES,
    socketSpecs: POL_SOCKET_SPECS,
  }),
  Object.freeze({
    packId: BLD_PACK_ID,
    expectedCount: 6,
    entries: CULTURAL_BLADE_ENTRIES,
    socketSpecs: BLD_SOCKET_SPECS,
  }),
  Object.freeze({
    packId: HVY_PACK_ID,
    expectedCount: 6,
    entries: REGIONAL_GREATWEAPON_ENTRIES,
    socketSpecs: HVY_SOCKET_SPECS,
  }),
  Object.freeze({
    packId: REL_PACK_ID,
    expectedCount: 6,
    entries: ENCHANTED_RELIC_ENTRIES,
    socketSpecs: REL_SOCKET_SPECS,
  }),
  Object.freeze({
    packId: EXO_PACK_ID,
    expectedCount: 6,
    entries: EXOTIC_WEAPON_ENTRIES,
    socketSpecs: EXO_SOCKET_SPECS,
  }),
  Object.freeze({
    packId: STD_PACK_ID,
    expectedCount: 6,
    entries: FACTION_STANDARD_ENTRIES,
    socketSpecs: STD_SOCKET_SPECS,
  }),
  Object.freeze({
    packId: SKM_PACK_ID,
    expectedCount: 6,
    entries: SKIRMISHER_WEAPON_ENTRIES,
    socketSpecs: SKM_SOCKET_SPECS,
  }),
  Object.freeze({
    packId: GRM_PACK_ID,
    expectedCount: 6,
    entries: ELEMENTAL_GRIMOIRE_ENTRIES,
    socketSpecs: GRM_SOCKET_SPECS,
  }),
  Object.freeze({
    packId: SWD_PACK_ID,
    expectedCount: 6,
    entries: REGIONAL_SWORD_ENTRIES,
    socketSpecs: SWD_SOCKET_SPECS,
  }),
  Object.freeze({
    packId: MCE_PACK_ID,
    expectedCount: 6,
    entries: REGIONAL_MACE_WEAPON_ENTRIES,
    socketSpecs: MCE_SOCKET_SPECS,
  }),
]);

function assertVec3(vec, label) {
  if (!Array.isArray(vec) || vec.length !== 3 || !vec.every(Number.isFinite)) {
    throw new Error(`${label}: expected finite 3-element vector`);
  }
}

function assertUnitOrthoFrame(axis, face, label) {
  assertVec3(axis, `${label}.axis_m`);
  assertVec3(face, `${label}.face_m`);
  if (Math.abs(Math.hypot(...axis) - 1) >= EPS) {
    throw new Error(`${label}: axis_m is not unit length`);
  }
  if (Math.abs(Math.hypot(...face) - 1) >= EPS) {
    throw new Error(`${label}: face_m is not unit length`);
  }
  if (Math.abs(dot(axis, face)) >= EPS) {
    throw new Error(`${label}: axis_m and face_m are not orthogonal`);
  }
}

function normalizeDualBladeExtras(entry, spec, classified) {
  if (classified.kind !== 'dual_blades') return {};
  if (spec.paired_mesh && spec.secondary_axis_m && spec.secondary_face_m && spec.secondary_tip_m) {
    assertUnitOrthoFrame(spec.secondary_axis_m, spec.secondary_face_m, `${entry.id}.secondary`);
    assertVec3(spec.secondary_tip_m, `${entry.id}.secondary_tip_m`);
    return {
      paired_mesh: spec.paired_mesh,
      secondary_axis_m: [...spec.secondary_axis_m],
      secondary_face_m: [...spec.secondary_face_m],
      secondary_tip_m: [...spec.secondary_tip_m],
    };
  }
  // rga_underdark_drow_twin_daggers is a symmetric X-crossed fused pair mirrored across X=0/Z=0.
  if (entry.id === 'rga_underdark_drow_twin_daggers') {
    const secondaryAxis = [round6(-spec.axis_m[0]), round6(spec.axis_m[1]), round6(spec.axis_m[2])];
    const secondaryFace = [round6(spec.face_m[0]), round6(spec.face_m[1]), round6(spec.face_m[2])];
    const secondaryTip = [round6(-spec.tip_m[0]), round6(spec.tip_m[1]), round6(-spec.tip_m[2])];
    assertUnitOrthoFrame(secondaryAxis, secondaryFace, `${entry.id}.secondary`);
    assertVec3(secondaryTip, `${entry.id}.secondary_tip_m`);
    return {
      paired_mesh: 'fused',
      secondary_axis_m: secondaryAxis,
      secondary_face_m: secondaryFace,
      secondary_tip_m: secondaryTip,
    };
  }
  throw new Error(`${entry.id}: dual_blades entry missing secondary blade pose`);
}

export function collectWave26Entries({ combatSetsPath = COMBAT_SETS_PATH } = {}) {
  const combatSetsDoc = JSON.parse(fs.readFileSync(combatSetsPath, 'utf8'));
  const validCombatSets = new Set(combatSetsDoc.combatSets.map(({ setId }) => setId));
  const collected = new Map();

  for (const pack of WAVE26_PACKS) {
    if (pack.entries.length !== pack.expectedCount) {
      throw new Error(`${pack.packId}: expected ${pack.expectedCount} entries, got ${pack.entries.length}`);
    }
    for (const entry of pack.entries) {
      if (collected.has(entry.id)) {
        throw new Error(`Duplicate Wave 2-6 weapon ID: ${entry.id}`);
      }
      const spec = pack.socketSpecs[entry.id];
      if (!spec) {
        throw new Error(`${pack.packId}/${entry.id}: missing ARMORY_SOCKET_SPECS entry`);
      }
      const classified = classifyArmoryEntry(entry);
      // round5-armory.mjs routes off-hand arcane focuses, grimoires, and lanterns via the off_hand_shield tag.
      const isFocusRoutedAsShield =
        spec.kind === 'focus' &&
        (spec.weaponClass === 'focus' || spec.weaponClass === 'lantern' || spec.weaponClass === 'grimoire') &&
        classified.kind === 'shield';
      if (
        (!isFocusRoutedAsShield && spec.kind !== classified.kind) ||
        spec.combat_set !== classified.combat_set ||
        spec.hand !== classified.hand ||
        spec.primary_side !== classified.primary_side
      ) {
        throw new Error(
          `${entry.id}: socket spec classification mismatch (${JSON.stringify({
            spec: [spec.kind, spec.combat_set, spec.hand, spec.primary_side],
            classified: [classified.kind, classified.combat_set, classified.hand, classified.primary_side],
          })})`
        );
      }
      if (classified.kind === 'instrument' || classified.kind === 'tool') {
        if (classified.combat_set !== '') {
          throw new Error(`${entry.id}: ${classified.kind} must have empty combat_set, got "${classified.combat_set}"`);
        }
      } else if (!validCombatSets.has(classified.combat_set)) {
        throw new Error(`${entry.id}: unknown combat_set "${classified.combat_set}"`);
      }
      assertVec3(spec.grip_m, `${entry.id}.grip_m`);
      if (!Array.isArray(spec.tip_m)) {
        throw new Error(`${entry.id}.tip_m: expected array`);
      }
      let tipM = [...spec.tip_m];
      if (classified.kind === 'instrument' || classified.kind === 'tool') {
        // War-horns in pack_faction_war_horns_and_battle_standards export an acoustic bell-mouth tip_m;
        // normalize to [] to preserve the uniform armory_v1.json instrument contract.
        if (classified.kind === 'instrument' && pack.packId === STD_PACK_ID && tipM.length !== 0) {
          assertVec3(tipM, `${entry.id}.tip_m`);
          tipM = [];
        } else if (tipM.length !== 0) {
          throw new Error(`${entry.id}: ${classified.kind} tip_m must be empty []`);
        }
      } else if (classified.kind !== 'shield') {
        assertVec3(tipM, `${entry.id}.tip_m`);
      } else if (tipM.length !== 0) {
        assertVec3(tipM, `${entry.id}.tip_m`);
      }
      assertVec3(spec.bounds_min_m, `${entry.id}.bounds_min_m`);
      assertVec3(spec.bounds_max_m, `${entry.id}.bounds_max_m`);
      assertUnitOrthoFrame(spec.axis_m, spec.face_m, entry.id);
      for (let i = 0; i < 3; i += 1) {
        if (spec.bounds_min_m[i] > spec.bounds_max_m[i]) {
          throw new Error(`${entry.id}: inverted bounds on axis ${i}`);
        }
      }
      if (!Array.isArray(spec.secondary_m)) {
        throw new Error(`${entry.id}: secondary_m must be an array`);
      }
      // Compact hand crossbows authored strictly as one-handed carry an empty secondary grip.
      const isOneHandCrossbow =
        classified.kind === 'crossbow' &&
        entry.weaponMeta?.handedness === 'one_hand' &&
        spec.secondary_m.length === 0;
      const effectiveHand = isOneHandCrossbow ? 'one' : classified.hand;
      if (effectiveHand === 'two') {
        assertVec3(spec.secondary_m, `${entry.id}.secondary_m`);
        if (Math.hypot(...diff(spec.grip_m, spec.secondary_m)) < 0.03) {
          throw new Error(`${entry.id}: two-handed grip separation < 0.03m`);
        }
      } else if (spec.secondary_m.length !== 0) {
        assertVec3(spec.secondary_m, `${entry.id}.secondary_m`);
      }

      const label = sanitizeRegistryString(spec.label || entry.name || entry.id);
      if (!label.trim()) {
        throw new Error(`${entry.id}: empty label`);
      }

      collected.set(entry.id, {
        id: entry.id,
        label,
        pack_id: pack.packId,
        glb_path: `res://assets/catalog/${entry.id}.glb`,
        kind: classified.kind,
        combat_set: classified.combat_set,
        hand: effectiveHand,
        primary_side: classified.primary_side,
        grip_m: [...spec.grip_m],
        secondary_m: [...spec.secondary_m],
        axis_m: [...spec.axis_m],
        face_m: [...spec.face_m],
        tip_m: tipM,
        bounds_min_m: [...spec.bounds_min_m],
        bounds_max_m: [...spec.bounds_max_m],
        ...normalizeDualBladeExtras(entry, spec, classified),
      });
    }
  }

  return collected;
}

export function buildMergedArmory({ armoryPath = DEFAULT_OUT, combatSetsPath = COMBAT_SETS_PATH } = {}) {
  const existing = JSON.parse(fs.readFileSync(armoryPath, 'utf8'));
  if (existing.schemaVersion !== 1 || existing.coordinateSpace !== 'gltf_local_meters' || !existing.entries) {
    throw new Error(`Invalid armory schema at ${armoryPath}`);
  }
  const wave26 = collectWave26Entries({ combatSetsPath });
  const combined = new Map();

  for (const [id, record] of Object.entries(existing.entries)) {
    if (!wave26.has(id)) {
      combined.set(id, record);
    }
  }
  for (const [id, record] of wave26.entries()) {
    combined.set(id, record);
  }

  const sortedIds = [...combined.keys()].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  const entries = {};
  for (const id of sortedIds) {
    entries[id] = combined.get(id);
  }

  return {
    armory: {
      schemaVersion: existing.schemaVersion,
      coordinateSpace: existing.coordinateSpace,
      count: sortedIds.length,
      entries,
    },
    preservedCount: sortedIds.length - wave26.size,
    addedCount: wave26.size,
  };
}

async function main() {
  const { values } = parseArgs({
    options: {
      out: { type: 'string', default: DEFAULT_OUT },
      write: { type: 'boolean', default: false },
      check: { type: 'boolean', default: false },
    },
  });
  const { armory, preservedCount, addedCount } = buildMergedArmory({ armoryPath: values.out });
  const serialized = `${JSON.stringify(armory, null, 2)}\n`;
  if (values.check) {
    const current = fs.readFileSync(values.out, 'utf8');
    if (current !== serialized) {
      throw new Error(`Armory is stale at ${values.out}. Run: node scripts/export/sync-wave2-6-armory.mjs`);
    }
  } else {
    fs.writeFileSync(values.out, serialized);
  }
  console.log(
    `[sync-wave2-6-armory] ${armory.count} total (${preservedCount} preserved + ${addedCount} synced) ${values.check ? 'verified' : 'written'}`
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
