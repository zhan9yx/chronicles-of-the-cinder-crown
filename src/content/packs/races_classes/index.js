/**
 * @file src/content/packs/races_classes/index.js
 * Track C Carbon Subagent C2-01: Playable Races, Subraces, Classes, and Subclasses
 * Asset Pack (`pack_c2_races_classes_builds`).
 *
 * Exports 29 deterministic entries:
 *   - 17 `RaceAndSubraceBase` full-body articulated V3 micro-voxel character rigs (`category: 'creature'`)
 *   - 12 `ClassAndSubclassBase` class blueprints & emblem pedestals (`category: 'prop'`)
 */

import {
  ClassAndSubclassBase,
  RaceAndSubraceBase,
} from '../../../registry/PolymorphicBaseClasses.js';
import { CLASS_SPECS } from './classSpecs.js';
import { upgradeRacesClassesPart1Entry } from './mastercraftPart1.js';
import {
  PART2_RACE_IDS,
  upgradeRacesClassesPart2Entry,
} from './mastercraftPart2.js';
import {
  RACE_APPEARANCE_PROFILES,
  RACE_MODULARITY_STATUS,
  RACE_SPECS,
} from './raceSpecs.js';
import {
  buildLazyVoxelHandle,
  sculptClassEmblemVolume,
  sculptRacialCharacterVolume,
} from './voxelSculptEngine.js';
import { applyPhase2Pack } from '../phase2Wire.js';
import * as _w7Race0 from './standalone/race_ancient_dragonborn.js';
import * as _w7Race1 from './standalone/race_astral_bladekin.js';
import * as _w7Race2 from './standalone/race_astral_high_elf.js';
import * as _w7Race3 from './standalone/race_cinder_tiefling.js';
import * as _w7Race4 from './standalone/race_clockwork_rock_gnome.js';
import * as _w7Race5 from './standalone/race_copperanvil_shield_dwarf.js';
import * as _w7Race6 from './standalone/race_dawn_aasimar.js';
import * as _w7Race7 from './standalone/race_deepforge_gold_dwarf.js';
import * as _w7Race8 from './standalone/race_diplomat_half_elf.js';
import * as _w7Race9 from './standalone/race_frostspine_goliath.js';
import * as _w7Race10 from './standalone/race_ironthorn_half_orc.js';
import * as _w7Race11 from './standalone/race_morningstar_human.js';
import * as _w7Race12 from './standalone/race_rivervale_lightfoot_halfling.js';
import * as _w7Race13 from './standalone/race_sporelight_myconid_kin.js';
import * as _w7Race14 from './standalone/race_steppe_nomad_human.js';
import * as _w7Race15 from './standalone/race_underdark_drow.js';
import * as _w7Race16 from './standalone/race_wood_elf.js';

export const NINE_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
]);

const ALLOWED_GEOMETRY_PRIMITIVES = Object.freeze([
  'greedy_voxel_quads',
  'stepped_micro_voxel_boxes',
]);

const RACE_SHARED_MATERIALS = Object.freeze([
  'voxel_character_skin_shared',
  'voxel_character_attire_shared',
]);

const CLASS_SHARED_MATERIALS = Object.freeze([
  'voxel_class_pedestal_shared',
  'voxel_class_emblem_shared',
]);

const CANONICAL_ANIMATE_STATES = Object.freeze([
  'idle',
  'walk',
  'combat_ready',
  'cast',
]);

const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

function buildBipedSockets(bodyProfile) {
  const halfShoulder = Number((bodyProfile.shoulderWidth * 0.5 + 0.06).toFixed(3));
  const handY = Number((bodyProfile.legLength + 0.04).toFixed(3));
  const headTopY = Number((bodyProfile.stature + 0.04).toFixed(3));
  const backY = Number((bodyProfile.legLength + (bodyProfile.stature - bodyProfile.legLength) * 0.58).toFixed(3));
  const backZ = Number((-(bodyProfile.chestDepth * 0.5 + 0.04)).toFixed(3));

  return Object.freeze([
    Object.freeze({
      socketId: 'head',
      parentBoneId: 'head',
      position: Object.freeze({ x: 0, y: headTopY, z: 0 }),
      rotation: IDENTITY_QUAT,
      scale: UNIT_SCALE,
      inheritScale: true,
    }),
    Object.freeze({
      socketId: 'grip.R',
      parentBoneId: 'hand.R',
      position: Object.freeze({ x: halfShoulder, y: handY, z: 0.04 }),
      rotation: IDENTITY_QUAT,
      scale: UNIT_SCALE,
      inheritScale: false,
    }),
    Object.freeze({
      socketId: 'grip.L',
      parentBoneId: 'hand.L',
      position: Object.freeze({ x: -halfShoulder, y: handY, z: 0.04 }),
      rotation: IDENTITY_QUAT,
      scale: UNIT_SCALE,
      inheritScale: false,
    }),
    Object.freeze({
      socketId: 'back.high',
      parentBoneId: 'chest',
      position: Object.freeze({ x: 0, y: backY, z: backZ }),
      rotation: IDENTITY_QUAT,
      scale: UNIT_SCALE,
      inheritScale: false,
    }),
  ]);
}

function createRaceEntryDescriptor(spec) {
  const grid = Object.freeze({ sx: 42, sy: 88, sz: 38, voxelSizeMeters: 0.028 });
  const maxVisualY = Number(Math.max(spec.bodyProfile.stature + 0.45, 1.4).toFixed(2));
  const halfSpanX = Number((spec.bodyProfile.shoulderWidth * 0.5 + 0.14).toFixed(2));
  const halfSpanZ = Number((spec.bodyProfile.chestDepth * 0.5 + 0.18).toFixed(2));
  const midY = Number((spec.bodyProfile.legLength).toFixed(2));

  const colliders = Object.freeze([
    Object.freeze({
      id: `${spec.id}_col_lower`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      bounds: Object.freeze({
        min: Object.freeze({ x: -halfSpanX, y: 0, z: -halfSpanZ }),
        max: Object.freeze({ x: halfSpanX, y: midY, z: halfSpanZ }),
      }),
    }),
    Object.freeze({
      id: `${spec.id}_col_upper`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      bounds: Object.freeze({
        min: Object.freeze({ x: -halfSpanX, y: midY, z: -halfSpanZ }),
        max: Object.freeze({ x: halfSpanX, y: Number(spec.bodyProfile.stature.toFixed(2)), z: halfSpanZ }),
      }),
    }),
  ]);

  const bodyProfile = Object.freeze({
    raceId: spec.id,
    ...spec.bodyProfile,
  });

  const sockets = buildBipedSockets(bodyProfile);

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'creature',
    domain: 'races_classes',
    baseClass: 'RaceAndSubraceBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.7, y: 0, z: -0.6 }),
      max: Object.freeze({ x: 0.7, y: maxVisualY, z: 0.6 }),
    }),
    colliders,
    budget: Object.freeze({
      category: 'creature',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 160,
      declaredPrimitives: spec.declaredPrimitives,
      maxVertices: 8000,
      declaredVertices: 2400,
      maxDrawCalls: 4,
      declaredDrawCalls: 2,
      sharedMaterialKeys: RACE_SHARED_MATERIALS,
      instanced: false,
      voxelSizeMeters: 0.028,
      usesSmoothPrimitives: false,
      geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
    }),
    iconRecipe: Object.freeze({
      recipeId: `icon_${spec.id}`,
      assetId: spec.id,
      track: 'atlas',
      projection: 'orthographic',
      geometryId: `geo_${spec.id}`,
      azimuthDeg: 34,
      elevationDeg: 24,
      bakeResolutionPx: 256,
      outputSizePx: 128,
      cameraFramingRatio: 0.86,
      safePaddingRatio: 0.07,
      tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    }),
    creatureMeta: Object.freeze({
      rigCategory: 'biped',
      sizeTier: spec.sizeTier,
      voxelSizeMeters: 0.028,
      bodyProfile,
      sockets,
      colliders,
      plainNamingVerified: true,
      animateStates: CANONICAL_ANIMATE_STATES,
      appearanceProfile: spec.appearanceProfile,
      modularityStatus: spec.modularityStatus,
    }),
    appearanceProfile: spec.appearanceProfile,
    modularityStatus: spec.modularityStatus,
    createInstance() {
      return new RaceAndSubraceBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: `icon_${spec.id}`,
        tags: [...spec.tags],
        parentRaceId: spec.parentRaceId,
        abilityBonuses: { ...spec.abilityBonuses },
        moveSpeed: spec.moveSpeed,
        darkvision: spec.darkvision,
        resistances: [...spec.resistances],
        innateActions: [...spec.innateActions],
        passiveTraits: [...spec.passiveTraits],
        dialogueTag: spec.dialogueTag,
        subraces: spec.subraces.map((sub) => ({ ...sub })),
        voxelMorph: { ...spec.voxelMorph },
      });
    },
    buildVisual(ctx = {}) {
      return buildLazyVoxelHandle(
        {
          assetId: spec.id,
          category: 'creature',
          domain: 'races_classes',
          defaultPolityId: spec.defaultPolityId,
          sharedMaterialKeys: RACE_SHARED_MATERIALS,
          grid,
          sculptFn(vol, variantSeed) {
            sculptRacialCharacterVolume(vol, spec.voxelMorph, variantSeed);
          },
        },
        ctx
      );
    },
  });
}

function createClassEntryDescriptor(spec) {
  const grid = Object.freeze({ sx: 36, sy: 48, sz: 36, voxelSizeMeters: 0.026 });

  const colliders = Object.freeze([
    Object.freeze({
      id: `${spec.id}_col_pedestal`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.4, y: 0, z: -0.35 }),
        max: Object.freeze({ x: 0.4, y: 0.25, z: 0.35 }),
      }),
    }),
    Object.freeze({
      id: `${spec.id}_col_emblem`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      bounds: Object.freeze({
        min: Object.freeze({ x: -0.3, y: 0.25, z: -0.25 }),
        max: Object.freeze({ x: 0.3, y: 1.2, z: 0.25 }),
      }),
    }),
  ]);

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'prop',
    domain: 'races_classes',
    baseClass: 'ClassAndSubclassBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.5, y: 0, z: -0.5 }),
      max: Object.freeze({ x: 0.5, y: 1.25, z: 0.5 }),
    }),
    colliders,
    budget: Object.freeze({
      category: 'prop',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 64,
      declaredPrimitives: spec.declaredPrimitives,
      maxVertices: 3200,
      declaredVertices: 2200,
      maxDrawCalls: 2,
      declaredDrawCalls: 2,
      sharedMaterialKeys: CLASS_SHARED_MATERIALS,
      instanced: false,
      voxelSizeMeters: 0.026,
      usesSmoothPrimitives: false,
      geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
    }),
    iconRecipe: Object.freeze({
      recipeId: `icon_${spec.id}`,
      assetId: spec.id,
      track: 'atlas',
      projection: 'orthographic',
      geometryId: `geo_${spec.id}`,
      azimuthDeg: 38,
      elevationDeg: 30,
      bakeResolutionPx: 256,
      outputSizePx: 128,
      cameraFramingRatio: 0.85,
      safePaddingRatio: 0.08,
      tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    }),
    createInstance() {
      const clonedUnlocks = {};
      for (const [lv, list] of Object.entries(spec.levelUnlocks)) {
        clonedUnlocks[lv] = [...list];
      }
      return new ClassAndSubclassBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: `icon_${spec.id}`,
        tags: [...spec.tags],
        hitDie: spec.hitDie,
        primaryAbility: spec.primaryAbility,
        spellcastingAbility: spec.spellcastingAbility,
        casterProgression: spec.casterProgression,
        savingThrows: [...spec.savingThrows],
        defaultSkills: [...spec.defaultSkills],
        baseAC: spec.baseAC,
        resourceKey: spec.resourceKey,
        resourceName: spec.resourceName,
        startingActions: [...spec.startingActions],
        levelUnlocks: clonedUnlocks,
        subclasses: spec.subclasses.map((sub) => ({
          ...sub,
          levelUnlocks: Object.fromEntries(
            Object.entries(sub.levelUnlocks || {}).map(([k, v]) => [k, [...v]])
          ),
        })),
        equipmentLoadout: { ...spec.equipmentLoadout },
      });
    },
    buildVisual(ctx = {}) {
      return buildLazyVoxelHandle(
        {
          assetId: spec.id,
          category: 'prop',
          domain: 'races_classes',
          defaultPolityId: spec.defaultPolityId,
          sharedMaterialKeys: CLASS_SHARED_MATERIALS,
          grid,
          sculptFn(vol, variantSeed) {
            sculptClassEmblemVolume(vol, spec.emblemType, spec.palette, variantSeed);
          },
        },
        ctx
      );
    },
  });
}

const ALL_ENTRIES = Object.freeze([
  ...RACE_SPECS.map((spec) =>
    upgradeRacesClassesPart2Entry(
      upgradeRacesClassesPart1Entry(createRaceEntryDescriptor(spec))
    )
  ),
  ...CLASS_SPECS.map((spec) =>
    upgradeRacesClassesPart2Entry(
      upgradeRacesClassesPart1Entry(createClassEntryDescriptor(spec))
    )
  ),
]);

const activePackDisposers = new Set();

const _phase2BasePack = Object.freeze({
  contractVersion: 1,
  packId: 'pack_c2_races_classes_builds',
  packVersion: '1.0.0',
  domain: 'races_classes',
  polityIds: NINE_POLITY_IDS,
  baseClassesUsed: Object.freeze(['RaceAndSubraceBase', 'ClassAndSubclassBase']),
  lazyLoadable: true,
  entries: ALL_ENTRIES,

  async load(scope) {
    const instances = ALL_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    let cancelScopeHook = null;

    const disposeLoaded = () => {
      if (disposed) return;
      disposed = true;
      activePackDisposers.delete(disposeLoaded);
      if (typeof cancelScopeHook === 'function') {
        const cancel = cancelScopeHook;
        cancelScopeHook = null;
        cancel();
      }
      instances.length = 0;
    };

    activePackDisposers.add(disposeLoaded);

    if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
      cancelScopeHook = scope.onDispose(() => {
        cancelScopeHook = null;
        disposeLoaded();
      });
    }

    return Object.freeze({
      packId: 'pack_c2_races_classes_builds',
      entries: ALL_ENTRIES,
      instances: Object.freeze([...instances]),
      get disposed() {
        return disposed;
      },
      dispose: disposeLoaded,
    });
  },

  registerInto(registry) {
    if (
      !registry ||
      typeof registry.registerRace !== 'function' ||
      typeof registry.registerClass !== 'function'
    ) {
      throw new TypeError(
        'registerInto requires a WorldContentRegistry implementing registerRace() and registerClass()'
      );
    }
    let count = 0;
    for (const entry of ALL_ENTRIES) {
      const instance = entry.createInstance();
      if (entry.baseClass === 'RaceAndSubraceBase') {
        registry.registerRace(instance);
      } else {
        registry.registerClass(instance);
      }
      count += 1;
    }
    return count;
  },

  dispose() {
    for (const disposeFn of Array.from(activePackDisposers)) {
      disposeFn();
    }
    activePackDisposers.clear();
  },
});

const _PHASE2_OVERRIDES = Object.freeze({
  c2_rc_race_ancient_dragonborn: Object.freeze({ mod: _w7Race0, creature: true, vs: 0.0125, bounds: Object.freeze({ min: Object.freeze({ x: -0.337, y: 0, z: -0.320 }), max: Object.freeze({ x: 0.337, y: 1.957, z: 0.203 }) }) }),
  c2_rc_race_astral_bladekin: Object.freeze({ mod: _w7Race1, creature: true, vs: 0.0125, bounds: Object.freeze({ min: Object.freeze({ x: -0.269, y: 0, z: -0.115 }), max: Object.freeze({ x: 0.269, y: 1.832, z: 0.125 }) }) }),
  c2_rc_race_astral_high_elf: Object.freeze({ mod: _w7Race2, creature: true, vs: 0.0125, bounds: Object.freeze({ min: Object.freeze({ x: -0.253, y: 0, z: -0.109 }), max: Object.freeze({ x: 0.253, y: 1.796, z: 0.125 }) }) }),
  c2_rc_race_cinder_tiefling: Object.freeze({ mod: _w7Race3, creature: true, vs: 0.0125, bounds: Object.freeze({ min: Object.freeze({ x: -0.248, y: 0, z: -0.336 }), max: Object.freeze({ x: 0.248, y: 1.792, z: 0.129 }) }) }),
  c2_rc_race_clockwork_rock_gnome: Object.freeze({ mod: _w7Race4, creature: true, vs: 0.0125, bounds: Object.freeze({ min: Object.freeze({ x: -0.186, y: 0, z: -0.079 }), max: Object.freeze({ x: 0.186, y: 1.041, z: 0.120 }) }) }),
  c2_rc_race_copperanvil_shield_dwarf: Object.freeze({ mod: _w7Race5, creature: true, vs: 0.0125, bounds: Object.freeze({ min: Object.freeze({ x: -0.320, y: 0, z: -0.095 }), max: Object.freeze({ x: 0.320, y: 1.355, z: 0.155 }) }) }),
  c2_rc_race_dawn_aasimar: Object.freeze({ mod: _w7Race6, creature: true, vs: 0.0125, bounds: Object.freeze({ min: Object.freeze({ x: -0.269, y: 0, z: -0.109 }), max: Object.freeze({ x: 0.269, y: 1.889, z: 0.131 }) }) }),
  c2_rc_race_deepforge_gold_dwarf: Object.freeze({ mod: _w7Race7, creature: true, vs: 0.0125, bounds: Object.freeze({ min: Object.freeze({ x: -0.320, y: 0, z: -0.125 }), max: Object.freeze({ x: 0.320, y: 1.386, z: 0.155 }) }) }),
  c2_rc_race_diplomat_half_elf: Object.freeze({ mod: _w7Race8, creature: true, vs: 0.0125, bounds: Object.freeze({ min: Object.freeze({ x: -0.263, y: 0, z: -0.142 }), max: Object.freeze({ x: 0.263, y: 1.739, z: 0.128 }) }) }),
  c2_rc_race_frostspine_goliath: Object.freeze({ mod: _w7Race9, creature: true, vs: 0.0125, bounds: Object.freeze({ min: Object.freeze({ x: -0.342, y: 0, z: -0.125 }), max: Object.freeze({ x: 0.342, y: 2.098, z: 0.141 }) }) }),
  c2_rc_race_ironthorn_half_orc: Object.freeze({ mod: _w7Race10, creature: true, vs: 0.0125, bounds: Object.freeze({ min: Object.freeze({ x: -0.337, y: 0, z: -0.125 }), max: Object.freeze({ x: 0.337, y: 1.920, z: 0.136 }) }) }),
  c2_rc_race_morningstar_human: Object.freeze({ mod: _w7Race11, creature: true, vs: 0.0125, bounds: Object.freeze({ min: Object.freeze({ x: -0.269, y: 0, z: -0.109 }), max: Object.freeze({ x: 0.269, y: 1.745, z: 0.131 }) }) }),
  c2_rc_race_rivervale_lightfoot_halfling: Object.freeze({ mod: _w7Race12, creature: true, vs: 0.0125, bounds: Object.freeze({ min: Object.freeze({ x: -0.193, y: 0, z: -0.080 }), max: Object.freeze({ x: 0.193, y: 1.065, z: 0.111 }) }) }),
  c2_rc_race_sporelight_myconid_kin: Object.freeze({ mod: _w7Race13, creature: true, vs: 0.0125, bounds: Object.freeze({ min: Object.freeze({ x: -0.263, y: 0, z: -0.160 }), max: Object.freeze({ x: 0.263, y: 1.752, z: 0.184 }) }) }),
  c2_rc_race_steppe_nomad_human: Object.freeze({ mod: _w7Race14, creature: true, vs: 0.0125, bounds: Object.freeze({ min: Object.freeze({ x: -0.269, y: 0, z: -0.132 }), max: Object.freeze({ x: 0.269, y: 1.745, z: 0.131 }) }) }),
  c2_rc_race_underdark_drow: Object.freeze({ mod: _w7Race15, creature: true, vs: 0.0125, bounds: Object.freeze({ min: Object.freeze({ x: -0.253, y: 0, z: -0.103 }), max: Object.freeze({ x: 0.253, y: 1.703, z: 0.125 }) }) }),
  c2_rc_race_wood_elf: Object.freeze({ mod: _w7Race16, creature: true, vs: 0.0125, bounds: Object.freeze({ min: Object.freeze({ x: -0.253, y: 0, z: -0.139 }), max: Object.freeze({ x: 0.253, y: 1.703, z: 0.125 }) }) }),
});

export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export {
  PART2_RACE_IDS,
  RACE_APPEARANCE_PROFILES,
  RACE_MODULARITY_STATUS,
  upgradeRacesClassesPart1Entry,
  upgradeRacesClassesPart2Entry,
};

export default pack;
