/**
 * @file src/content/packs/weapons_tools/regional_shields_and_offhands/index.js
 * Standalone Cultural Regional Shields & Off-Hands Pack: pack_regional_shields_and_offhands
 * 6 museum-grade micro-voxel off-hand shields and arcane grimoires spanning:
 *   kingdom_morningstar, commonwealth_copperanvil, concord_emerald_bough,
 *   black_sail_brotherhood, underdark_drow_enclave, and silver_spire_academy.
 *
 * Strictly zero Three.js imports, zero unsupported fallback materials, zero dropped/floating voxels,
 * and compatible with AssetPackContract, PackLoader, build-full-catalog-registry,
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
import {
  OFFHAND_FACTION_LINKS,
  REGIONAL_SHIELD_OFFHAND_IDS,
  REGIONAL_SHIELD_OFFHAND_SPECS,
} from './specs.js';
import { OFFHAND_BUILDERS_A } from './offhandBuildersA.js';
import { OFFHAND_BUILDERS_B } from './offhandBuildersB.js';

export { NINE_CANONICAL_POLITY_IDS };
export {
  OFFHAND_FACTION_LINKS,
  REGIONAL_SHIELD_OFFHAND_IDS,
  REGIONAL_SHIELD_OFFHAND_SPECS,
};

export const PACK_ID = 'pack_regional_shields_and_offhands';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'weapons_tools';
export const PACK_POLITY_IDS = NINE_CANONICAL_POLITY_IDS;
export const PACK_BASE_CLASSES_USED = Object.freeze([
  'IsekaiRelicAndGuildArtifactBase',
]);

const BUILDERS_BY_ID = Object.freeze({
  ...OFFHAND_BUILDERS_A,
  ...OFFHAND_BUILDERS_B,
});

const _finalizedCache = new Map();
const _activeLoadRecords = new Set();

function getFinalizedOffhand(spec) {
  if (_finalizedCache.has(spec.id)) {
    return _finalizedCache.get(spec.id);
  }
  const builder = BUILDERS_BY_ID[spec.id];
  if (typeof builder !== 'function') {
    throw new Error(`Missing off-hand builder for "${spec.id}" in ${PACK_ID}`);
  }
  const sculpted = builder(spec.voxelSizeMeters);
  const prePruneComponents = countConnectedComponents(sculpted.grid);
  const prePruneSolid = computeOccupiedGridBounds(sculpted.grid).solidVoxels;

  const baseFinalized = finalizeWeaponGrid(sculpted, {
    ...spec,
    kind: spec.weaponClass === 'focus' ? 'focus' : spec.kind,
  });
  const postPruneComponents = countConnectedComponents(baseFinalized.grid);
  const postPruneSolid = computeOccupiedGridBounds(baseFinalized.grid).solidVoxels;
  const droppedVoxels = Math.max(0, prePruneSolid - postPruneSolid);

  // Measure LOD1 prune hygiene directly without mutating the cached LOD0 grid.
  const lod1ProbeGrid = baseFinalized.grid.downsample(2);
  const lod1Prune = lod1ProbeGrid.pruneFloatingVoxels({ policy: 'ground' });

  const armorySocketSpec = Object.freeze({
    id: spec.id,
    label: spec.name,
    kind: baseFinalized.armorySocketSpec.kind,
    combat_set: baseFinalized.armorySocketSpec.combat_set,
    hand: baseFinalized.armorySocketSpec.hand,
    primary_side: baseFinalized.armorySocketSpec.primary_side,
    weaponClass: spec.weaponClass,
    faction: spec.faction,
    region: spec.region,
    tier: baseFinalized.armorySocketSpec.tier,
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
      lod1DroppedVoxels: lod1Prune.pruned,
    }),
  };
  _finalizedCache.set(spec.id, finalized);
  return finalized;
}

const _armorySocketSpecsRaw = {};
const _entryMetadataById = new Map();

for (const spec of REGIONAL_SHIELD_OFFHAND_SPECS) {
  const finalized = getFinalizedOffhand(spec);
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
 * Exact geometrically derived armory socket specifications for all 6 regional shields and off-hands.
 */
export const ARMORY_SOCKET_SPECS = Object.freeze(_armorySocketSpecsRaw);

function materializeOffhandEntry(spec) {
  const meta = _entryMetadataById.get(spec.id);
  const bounds = meta.bounds;
  const sock = meta.armorySocketSpec;
  const factionLink = OFFHAND_FACTION_LINKS[spec.id];

  const primaryPos = {
    x: sock.grip_m[0],
    y: sock.grip_m[1],
    z: sock.grip_m[2],
  };

  const {
    attachmentProfile,
    gripSockets,
    colliders,
    interactionSockets,
  } = buildWeaponAttachmentAndSockets({
    id: spec.id,
    bounds,
    primarySocket: 'grip.L',
    primaryPos,
    primaryEuler: spec.primaryEuler,
    secondarySocket: null,
    secondaryPos: null,
    secondaryEuler: null,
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
    faction: spec.faction,
    region: spec.region,
    race: spec.race,
    tier: spec.tier,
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

  const handGripSocket = Object.freeze({
    socketId: 'grip.L',
    parentBoneId: 'hand.L',
    position: Object.freeze({
      x: sock.grip_m[0],
      y: sock.grip_m[1],
      z: sock.grip_m[2],
    }),
    rotation: attachmentProfile.primaryGrip.rotation,
  });

  const weaponMeta = Object.freeze({
    weaponClass: spec.weaponClass,
    handedness: 'off_hand',
    gripMode: 'one_hand',
    delivery: spec.weaponClass === 'focus' ? 'magic' : 'physical',
    gripDiameterMeters: spec.gripDiameterMeters,
    handGripSocket,
    gripSocket: attachmentProfile.primaryGrip,
    tier: spec.tier,
    faction: spec.faction,
    polityId: spec.polityId,
    armoryReady: true,
    ...(spec.weaponClass === 'focus' && sock.tip_m.length === 3
      ? {
          castOrigin: Object.freeze({
            x: sock.tip_m[0],
            y: sock.tip_m[1],
            z: sock.tip_m[2],
          }),
        }
      : {}),
  });

  // Strict closed whitelist on atomicSpec ('version', 'item') per AtomicSpec contract.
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

  const buildVisual = (ctx = {}) => {
    const finalized = getFinalizedOffhand(spec);
    const handle = buildWeaponHandle(spec.id, finalized, spec, ctx);
    handle.weaponMeta = weaponMeta;
    handle.object3D.userData = {
      ...handle.object3D.userData,
      faction: spec.faction,
      region: spec.region,
      weaponMeta,
      factionLink,
      armorySocketSpec: finalized.armorySocketSpec,
    };
    return handle;
  };

  const buildAtomicBuffers = (ctx = {}) => {
    const finalized = getFinalizedOffhand(spec);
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
      weaponMeta,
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
    faction: spec.faction,
    region: spec.region,
    race: spec.race,
    tier: spec.tier,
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
    weaponMeta,
    factionLink,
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
        requiresTrueSightEye: false,
        unidentifiedMask: {
          maskedNameZh: dnd.maskedNameZh,
          maskedLoreZh: '带有鲜明城邦徽记与军团工艺特征的副手装具，经公会鉴定即可辨明真名与属性。',
          apparentRarity: spec.tier === 'T3' ? 'rare' : 'uncommon',
          disguisedStats: {
            weightKg: dnd.weightKg,
            enchantmentBonus: 0,
            buyPrice: Math.round(dnd.buyPrice * 0.5),
            sellPrice: Math.round(dnd.sellPrice * 0.5),
          },
          suspiciousAuraHintZh: '盾背或书脊配重精准，纹饰暗含地域秘纹',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: spec.region === 'underdark' ? 'cursed' : 'neutral',
          trueRarity: spec.tier === 'T3' ? 'very_rare' : 'rare',
          trueStats: {
            polityId: spec.polityId,
            faction: spec.faction,
            region: spec.region,
            race: spec.race,
            tier: spec.tier,
            weaponClass: spec.weaponClass,
            equipmentSlot: dnd.equipmentSlot,
            handedness: dnd.handedness,
            damageDice: dnd.damageDice || null,
            damageType: dnd.damageType || null,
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
      inst.faction = spec.faction;
      inst.region = spec.region;
      inst.race = spec.race;
      inst.tier = spec.tier;
      inst.equipmentMeta = equipmentMeta;
      inst.weaponMeta = weaponMeta;
      inst.factionLink = factionLink;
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

export const ENTRIES = Object.freeze(
  REGIONAL_SHIELD_OFFHAND_SPECS.map((spec) => materializeOffhandEntry(spec))
);

export const REGIONAL_SHIELD_OFFHAND_ENTRIES = ENTRIES;
export const entries = ENTRIES;

export function getEntries() {
  return ENTRIES;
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
    offhandFactionLinks: OFFHAND_FACTION_LINKS,
    lazyLoadable: true,
    entries: ENTRIES,
    async load(scope = null) {
      let disposed = false;
      let cancelScope = null;
      const instances = Object.freeze(
        ENTRIES.map((entry) => entry.createInstance())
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
        entries: ENTRIES,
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
