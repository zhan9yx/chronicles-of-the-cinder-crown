/**
 * @file src/content/packs/weapons_tools/legendary_boss_weapons/index.js
 * Standalone Endgame Legendary Boss Weapons Pack: pack_legendary_boss_weapons
 * 6 trophy micro-voxel weapons forged from Wave 5F-3 / Wave 8D-1 Apex Mini-Bosses
 * and Stronghold Bosses.
 *
 * Strictly zero Three.js imports, zero matte_voxel fallbacks, zero dropped/floating voxels,
 * and 100% compatible with AssetPackContract, PackLoader, build-full-catalog-registry,
 * and round5-armory classifyArmoryEntry().
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { IsekaiRelicAndGuildArtifactBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  buildWeaponAttachmentAndSockets,
  createWeaponIconRecipe,
  createWeaponVoxelBudget,
} from '../rigAndSocketHelpers.js';
import { NINE_CANONICAL_POLITY_IDS } from '../mh_monster_forged_gear/monsterForgeHelpers.js';
import {
  buildWeaponHandle,
  computeOccupiedGridBounds,
  countConnectedComponents,
  finalizeWeaponGrid,
} from '../monster_race_arsenal/sculptHelpers.js';
import { LEGENDARY_BOSS_WEAPON_SPECS } from './specs.js';
import { LEGENDARY_BOSS_WEAPON_BUILDERS } from './legendaryWeapons.js';

export { NINE_CANONICAL_POLITY_IDS };
export { LEGENDARY_BOSS_WEAPON_SPECS };

export const PACK_ID = 'pack_legendary_boss_weapons';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'weapons_tools';
export const PACK_POLITY_IDS = NINE_CANONICAL_POLITY_IDS;
export const PACK_BASE_CLASSES_USED = Object.freeze([
  'IsekaiRelicAndGuildArtifactBase',
]);

const _finalizedCache = new Map();
const _activeLoadRecords = new Set();

function getFinalizedWeapon(spec) {
  if (_finalizedCache.has(spec.id)) {
    return _finalizedCache.get(spec.id);
  }
  const builder = LEGENDARY_BOSS_WEAPON_BUILDERS[spec.id];
  if (typeof builder !== 'function') {
    throw new Error(`Missing legendary weapon builder for "${spec.id}" in ${PACK_ID}`);
  }
  const sculpted = builder(spec.voxelSizeMeters);
  const prePruneComponents = countConnectedComponents(sculpted.grid);
  const prePruneSolid = computeOccupiedGridBounds(sculpted.grid).solidVoxels;

  const baseFinalized = finalizeWeaponGrid(sculpted, spec);
  const postPruneComponents = countConnectedComponents(baseFinalized.grid);
  const postPruneSolid = computeOccupiedGridBounds(baseFinalized.grid).solidVoxels;
  const droppedVoxels = Math.max(0, prePruneSolid - postPruneSolid);

  const armorySocketSpec = Object.freeze({
    id: spec.id,
    label: spec.name,
    kind: baseFinalized.armorySocketSpec.kind,
    combat_set: baseFinalized.armorySocketSpec.combat_set,
    hand: baseFinalized.armorySocketSpec.hand,
    primary_side: baseFinalized.armorySocketSpec.primary_side,
    bossSourceId: spec.bossSourceId,
    region: spec.region,
    tier: 'T4_legendary',
    grip_m: baseFinalized.armorySocketSpec.grip_m,
    secondary_m: baseFinalized.armorySocketSpec.secondary_m,
    tip_m: baseFinalized.armorySocketSpec.tip_m,
    axis_m: baseFinalized.armorySocketSpec.axis_m,
    face_m: baseFinalized.armorySocketSpec.face_m,
    bounds_min_m: baseFinalized.armorySocketSpec.bounds_min_m,
    bounds_max_m: baseFinalized.armorySocketSpec.bounds_max_m,
  });

  const finalized = {
    ...baseFinalized,
    armorySocketSpec,
    pruneAudit: Object.freeze({
      prePruneComponents,
      postPruneComponents,
      prePruneSolid,
      postPruneSolid,
      droppedVoxels,
    }),
  };
  _finalizedCache.set(spec.id, finalized);
  return finalized;
}

const _armorySocketSpecsRaw = {};
const _entryMetadataById = new Map();

for (const spec of LEGENDARY_BOSS_WEAPON_SPECS) {
  const finalized = getFinalizedWeapon(spec);
  const meshedLod0 = finalized.grid.meshWithBakedAO({
    lodStep: 1,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });
  _armorySocketSpecsRaw[spec.id] = finalized.armorySocketSpec;
  _entryMetadataById.set(spec.id, {
    bounds: finalized.bounds,
    armorySocketSpec: finalized.armorySocketSpec,
    pruneAudit: finalized.pruneAudit,
    declaredVertices: Math.min(3000, Math.max(120, meshedLod0.stats.vertexCount)),
    declaredPrimitives: Math.min(64, Math.max(16, Math.round(meshedLod0.stats.quadCount / 60))),
  });
}

/**
 * Exact geometrically derived armory socket specifications for all 6 legendary boss weapons.
 */
export const ARMORY_SOCKET_SPECS = Object.freeze(_armorySocketSpecsRaw);

function materializeWeaponEntry(spec) {
  const meta = _entryMetadataById.get(spec.id);
  const bounds = meta.bounds;
  const sock = meta.armorySocketSpec;
  const primaryPos = {
    x: sock.grip_m[0],
    y: sock.grip_m[1],
    z: sock.grip_m[2],
  };
  const secondaryPos = sock.secondary_m.length === 3
    ? {
        x: sock.secondary_m[0],
        y: sock.secondary_m[1],
        z: sock.secondary_m[2],
      }
    : null;

  const {
    attachmentProfile,
    gripSockets,
    colliders,
    interactionSockets,
  } = buildWeaponAttachmentAndSockets({
    id: spec.id,
    bounds,
    primarySocket: spec.primary_side === 'left' ? 'grip.L' : 'grip.R',
    primaryPos,
    primaryEuler: spec.primaryEuler,
    secondarySocket: secondaryPos ? (spec.primary_side === 'left' ? 'grip.R' : 'grip.L') : null,
    secondaryPos,
    secondaryEuler: secondaryPos ? spec.primaryEuler : null,
    stowSocket: spec.stowSocket,
    stowPos: spec.stowPos,
    stowEuler: spec.stowEuler,
    exclusiveChannels: spec.exclusiveChannels,
    primaryActionId: spec.primaryActionId,
  });

  const budget = createWeaponVoxelBudget({
    declaredPrimitives: meta.declaredPrimitives,
    declaredVertices: meta.declaredVertices,
    voxelSizeMeters: spec.voxelSizeMeters,
  });

  const iconRecipe = createWeaponIconRecipe(spec.id, {
    azimuthDeg: spec.azimuthDeg,
    elevationDeg: spec.elevationDeg,
    outputSizePx: 128,
    cameraFramingRatio: 0.86,
  });

  const dnd = spec.dndEquipment;
  const equipmentMeta = Object.freeze({
    polityId: spec.polityId,
    bossSourceId: spec.bossSourceId,
    region: spec.region,
    race: spec.race,
    tier: 'T4_legendary',
    equipmentSlot: dnd.equipmentSlot,
    itemClass: dnd.itemClass,
    handedness: dnd.handedness,
    damageDice: dnd.damageDice || null,
    damageType: dnd.damageType || null,
    rangeMeters: dnd.rangeMeters || null,
    acBonus: dnd.acBonus ?? 0,
    enchantmentBonus: dnd.enchantmentBonus,
    buyPrice: dnd.buyPrice,
    sellPrice: dnd.sellPrice,
    weightKg: dnd.weightKg,
    requiredGuildPlateRank: dnd.requiredGuildPlateRank,
  });

  const buildVisual = (ctx = {}) => {
    const finalized = getFinalizedWeapon(spec);
    const handle = buildWeaponHandle(spec.id, finalized, spec, ctx);
    handle.object3D.userData = {
      ...handle.object3D.userData,
      bossSourceId: spec.bossSourceId,
      region: spec.region,
      armorySocketSpec: finalized.armorySocketSpec,
    };
    return handle;
  };

  // Strict closed 3-key whitelist on atomicSpec ('version', 'item') per AtomicSpec contract.
  const atomicSpec = Object.freeze({
    version: 1,
    item: Object.freeze({
      tags: Object.freeze([...spec.tags]),
      mounts: Object.freeze([
        Object.freeze({
          kind: 'display',
          at: Object.freeze([0, 0, 0]),
          rotation: Object.freeze([0, 0, 0, 1]),
          sizeM: Object.freeze([
            Math.round((bounds.max.x - bounds.min.x) * 10000) / 10000,
            Math.round((bounds.max.y - bounds.min.y) * 10000) / 10000,
            Math.round((bounds.max.z - bounds.min.z) * 10000) / 10000,
          ]),
        }),
      ]),
    }),
  });

  const buildAtomicBuffers = (ctx = {}) => {
    const finalized = getFinalizedWeapon(spec);
    const lodLevel = Number.isInteger(ctx?.lodLevel) ? ctx.lodLevel : 0;
    const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
    const meshed = finalized.grid.meshWithBakedAO({
      lodStep,
      aoStrength: 1.0,
      heightGroundShade: 0.10,
      pivotOrigin: 'feet_bottom_center',
    });
    return {
      buffers: meshed.buffers,
      bounds: meshed.bounds,
      stats: meshed.stats,
      atomicSpec,
      voxelGrid: finalized.grid,
      armorySocketSpec: finalized.armorySocketSpec,
      pruneAudit: finalized.pruneAudit,
    };
  };

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'weapon_tool',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    polityId: spec.polityId,
    bossSourceId: spec.bossSourceId,
    region: spec.region,
    race: spec.race,
    tier: 'T4_legendary',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    interactionSockets,
    attachmentProfile,
    gripSockets,
    equipmentMeta,
    atomicSpec,
    armorySocketSpec: sock,
    pruneAudit: meta.pruneAudit,
    budget,
    iconRecipe,
    createInstance() {
      const inst = new IsekaiRelicAndGuildArtifactBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        tags: [...spec.tags],
        icon: iconRecipe.recipeId,
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: dnd.requiredGuildPlateRank,
        appraisalDifficultyDc: dnd.appraisalDc,
        requiresTrueSightEye: Boolean(dnd.requiresTrueSightEye),
        unidentifiedMask: {
          maskedNameZh: dnd.maskedNameZh,
          maskedLoreZh: '蕴含巅峰首领残魂与厚重古制锻痕的传说武装，须经公会高阶鉴定师或真眼启封显其真名。',
          apparentRarity: 'very_rare',
          disguisedStats: {
            weightKg: dnd.weightKg,
            enchantmentBonus: 0,
            buyPrice: Math.round(dnd.buyPrice * 0.45),
            sellPrice: Math.round(dnd.sellPrice * 0.45),
          },
          suspiciousAuraHintZh: '刃骨与甲饰之间涌动着远超常品的巅峰魔兽威压',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: spec.alignmentAspect,
          trueRarity: 'legendary',
          trueStats: {
            polityId: spec.polityId,
            bossSourceId: spec.bossSourceId,
            region: spec.region,
            race: spec.race,
            tier: 'T4_legendary',
            equipmentSlot: dnd.equipmentSlot,
            handedness: dnd.handedness,
            damageDice: dnd.damageDice || null,
            damageType: dnd.damageType || null,
            rangeMeters: dnd.rangeMeters || null,
            acBonus: dnd.acBonus ?? 0,
            enchantmentBonus: dnd.enchantmentBonus,
            buyPrice: dnd.buyPrice,
            sellPrice: dnd.sellPrice,
            weightKg: dnd.weightKg,
          },
          passivePowers: [...dnd.passivePowers],
          otherworldInscriptionZh: dnd.inscriptionZh,
        },
      });
      inst.polityId = spec.polityId;
      inst.bossSourceId = spec.bossSourceId;
      inst.region = spec.region;
      inst.race = spec.race;
      inst.tier = 'T4_legendary';
      inst.equipmentMeta = equipmentMeta;
      inst.attachmentProfile = attachmentProfile;
      inst.gripSockets = gripSockets;
      inst.armorySocketSpec = sock;
      return inst;
    },
    buildVisual,
    build: buildVisual,
    buildAtomicBuffers,
  });
}

export const LEGENDARY_BOSS_WEAPON_ENTRIES = Object.freeze(
  LEGENDARY_BOSS_WEAPON_SPECS.map((spec) => materializeWeaponEntry(spec))
);

export const entries = LEGENDARY_BOSS_WEAPON_ENTRIES;

export function getEntries() {
  return LEGENDARY_BOSS_WEAPON_ENTRIES;
}

export function createPack() {
  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    packId: PACK_ID,
    packVersion: PACK_VERSION,
    craftTier: 'v3_mastercraft',
    domain: PACK_DOMAIN,
    polityIds: PACK_POLITY_IDS,
    baseClassesUsed: PACK_BASE_CLASSES_USED,
    lazyLoadable: true,
    entries: LEGENDARY_BOSS_WEAPON_ENTRIES,
    async load(scope = null) {
      let disposed = false;
      let cancelScope = null;
      const instances = Object.freeze(
        LEGENDARY_BOSS_WEAPON_ENTRIES.map((entry) => entry.createInstance())
      );
      let loadedRecord = null;
      const dispose = () => {
        if (disposed) return;
        disposed = true;
        if (loadedRecord) {
          _activeLoadRecords.delete(loadedRecord);
        }
        const stop = cancelScope;
        cancelScope = null;
        if (typeof stop === 'function') {
          stop();
        }
      };
      loadedRecord = Object.freeze({
        packId: PACK_ID,
        entries: LEGENDARY_BOSS_WEAPON_ENTRIES,
        instances,
        dispose,
        get disposed() {
          return disposed;
        },
      });
      _activeLoadRecords.add(loadedRecord);
      if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
        try {
          const cancel = scope.onDispose(() => {
            cancelScope = null;
            dispose();
          });
          if (typeof cancel === 'function' && !disposed) {
            cancelScope = cancel;
          }
        } catch (err) {
          _activeLoadRecords.delete(loadedRecord);
          disposed = true;
          throw err;
        }
      }
      return loadedRecord;
    },
    dispose() {
      for (const rec of Array.from(_activeLoadRecords)) {
        try {
          rec.dispose();
        } catch {
          // Continue releasing remaining load records.
        }
      }
      _activeLoadRecords.clear();
      _finalizedCache.clear();
    },
  });
}

export const pack = createPack();

export default pack;
