/**
 * @file src/content/packs/quests_factions/quest_bespoke_props/index.js
 * Session 2 V3.2 Wave W01 Carbon-01 (`L001`):
 * `pack_c12_quest_bespoke_props` (`domain: 'quests_factions'`)
 *
 * Delivers the 2 bespoke quest-commissioned V3.2 assets requested in
 * `docs/voxel_v3/QUEST_CUSTOM_ASSET_REQUESTS.json`:
 *   1. `qst_splitjaw_overturned_cart` (南沟翻倒的牧车, `splitjaw_contract` / `gully`)
 *   2. `qst_white_falcon_dry_hold` (白隼号底舱盖, `grey_reef_manifest` / `customs`)
 */

import {
  ASSET_BUDGETS,
  CONTRACT_VERSION,
  validateAssetPackDescriptor,
} from '../../../../contracts/validators.js';
import {
  IsekaiRelicAndGuildArtifactBase,
  PlaceableInteriorFurnishingBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { upgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  SPLITJAW_CART_CLOTH_PARTS,
  SPLITJAW_CART_SPAN,
  SPLITJAW_CART_VS,
  WHITE_FALCON_FURNISHING_META,
  WHITE_FALCON_HOLD_SPAN,
  WHITE_FALCON_HOLD_VS,
  buildContractBudgetFallback,
  buildSplitjawOverturnedCartV3,
  buildWhiteFalconDryHoldV3,
} from './bespoke.js';
import { upgrade as _atFwUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _atFwMod0 from '../../furnishings/at4_09_splitjaw_overturned_cart.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './at4_p2_qst_white_falcon_dry_hold.js';

export const PACK_ID = 'pack_c12_quest_bespoke_props';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'quests_factions';

export const NINE_CANONICAL_POLITY_IDS = Object.freeze([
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

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'IsekaiRelicAndGuildArtifactBase',
  'PlaceableInteriorFurnishingBase',
]);

const ALLOWED_GEOMETRY_PRIMITIVES = Object.freeze([
  'greedy_voxel_quads',
  'stepped_micro_voxel_boxes',
]);

function makeBoundsFromDimensions([w, h, d]) {
  const hx = +(w * 0.5).toFixed(5);
  const hz = +(d * 0.5).toFixed(5);
  return Object.freeze({
    min: Object.freeze({ x: -hx, y: 0, z: -hz }),
    max: Object.freeze({ x: hx, y: +h.toFixed(5), z: hz }),
  });
}

function makeCollider(id, category, bounds) {
  return Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: category,
      bounds,
    }),
  ]);
}

function makeIconRecipe(id, sharedMats) {
  return Object.freeze({
    recipeId: `icon_${id}`,
    assetId: id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${id}`,
    azimuthDeg: 38,
    elevationDeg: 28,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([sharedMats[0]]),
    secondaryMaterialIds: Object.freeze([sharedMats[Math.min(1, sharedMats.length - 1)]]),
    fixedMaterialIds: Object.freeze([sharedMats[sharedMats.length - 1]]),
  });
}

function makeDiscoveryMeta(spec, i18nKey, i18nLoreKey) {
  return Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: true,
    rewardCategory: 'life_masterwork',
    familyId: spec.familyId,
    variantId: spec.variantId,
    appearanceSignature: spec.appearanceSignature,
    biomeTags: Object.freeze([...spec.biomeTags]),
    cultureTags: Object.freeze([...spec.cultureTags]),
    hubAnchorTag: 'hub_grand_freeport',
    blueprintEligible: false,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });
}

const sharedCartMaterials = Object.freeze(['timber', 'forged_hardware']);
const cartBaseBounds = makeBoundsFromDimensions([2.6, 1.9, 4.0]);
const cartI18nKey = 'pack.c12.quests_factions.qst_splitjaw_overturned_cart.name';
const cartLoreKey = 'pack.c12.quests_factions.qst_splitjaw_overturned_cart.lore';

const baseSplitjawCartEntry = Object.freeze({
  id: 'qst_splitjaw_overturned_cart',
  i18nKey: cartI18nKey,
  i18nLoreKey: cartLoreKey,
  name: '南沟翻倒的牧车',
  nameEn: 'Splitjaw Gully Overturned Shepherd Cart',
  lore: '在裂颚南沟湿滑坡道上向左侧翻的灰橡木牧车，断裂车辐深深陷进淤泥与碎页岩间，倾斜车板下方恰好留出一处可供一人蜷身藏匿的避风空隙，后栏铁钉死死钉住半幅残破旧毡，唯有撕裂的下摆在沟风里猎猎摆动。',
  category: 'vessel',
  domain: PACK_DOMAIN,
  baseClass: 'IsekaiRelicAndGuildArtifactBase',
  tags: Object.freeze([
    'vehicle',
    'cart',
    'shepherd_cart',
    'quest_bespoke',
    'slope',
    'splitjaw_contract',
  ]),
  placement: 'slope',
  units: 'meter',
  upAxis: '+Y',
  forwardAxis: '+Z',
  pivotOrigin: 'feet_bottom_center',
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: cartBaseBounds,
  colliders: makeCollider('qst_splitjaw_overturned_cart', 'vessel', cartBaseBounds),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'hide_under_cart_bed',
      actionId: 'inspect',
      actorAnchor: 'feet',
      labelZh: '查看车板藏身处',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 1.45, y: 0, z: -0.1 }), yaw: -Math.PI / 2 }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.92, y: 0, z: -0.1 }), yaw: -Math.PI / 2 }),
    }),
  ]),
  budget: Object.freeze({
    category: 'vessel',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: ASSET_BUDGETS.vessel.maxPrimitives,
    declaredPrimitives: 180,
    maxVertices: ASSET_BUDGETS.vessel.maxVertices,
    declaredVertices: 2400,
    maxDrawCalls: ASSET_BUDGETS.vessel.maxDrawCalls,
    declaredDrawCalls: 2,
    sharedMaterialKeys: sharedCartMaterials,
    instanced: false,
    voxelSizeMeters: 0.1,
    usesSmoothPrimitives: false,
    geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
  }),
  iconRecipe: makeIconRecipe('qst_splitjaw_overturned_cart', sharedCartMaterials),
  discoveryMeta: makeDiscoveryMeta(
    {
      rarityTier: 3,
      familyId: 'fam_c12_quest_bespoke',
      variantId: 'var_splitjaw_overturned_cart',
      appearanceSignature: 'sig_qst_splitjaw_overturned_cart_v32',
      biomeTags: ['steppe_grassland', 'highland_gully'],
      cultureTags: ['neutral_steppe_nomad_khanate', 'marches_ironthorn'],
    },
    cartI18nKey,
    cartLoreKey
  ),
  clothParts: SPLITJAW_CART_CLOTH_PARTS,
  createInstance() {
    const inst = new IsekaiRelicAndGuildArtifactBase({
      id: 'qst_splitjaw_overturned_cart',
      name: '南沟翻倒的牧车',
      nameEn: 'Splitjaw Gully Overturned Shepherd Cart',
      lore: this.lore,
      icon: this.iconRecipe.recipeId,
      tags: [...this.tags],
      artifactCategory: 'otherworld_hero_keepsake',
      requiredGuildPlateRank: 'D',
      appraisalDifficultyDc: 12,
      requiresTrueSightEye: false,
      unidentifiedMask: {
        maskedNameZh: '南沟翻倒的牧车',
        maskedLoreZh: this.lore,
        apparentRarity: 'uncommon',
        disguisedStats: { shelterCapacity: 1 },
        suspiciousAuraHintZh: '倾斜车板下方的干爽空隙里似乎曾有人屏息潜伏。',
      },
      revealedTrueState: {
        trueNameZh: '南沟翻倒的牧车',
        trueLoreZh: this.lore,
        alignmentAspect: 'neutral',
        trueRarity: 'rare',
        trueStats: { shelterCapacity: 1, questSceneProp: 1 },
        passivePowers: ['splitjaw_gully_ambush_cover'],
      },
    });
    inst.discoveryMeta = this.discoveryMeta;
    return inst;
  },
  buildVisual() {
    return buildContractBudgetFallback(
      'qst_splitjaw_overturned_cart',
      [2.6, 1.9, 4.0],
      0x6e685f,
      0x3d3127,
      0x463a35
    );
  },
});

const sharedHoldMaterials = Object.freeze(['timber', 'forged_hardware']);
const holdBaseBounds = makeBoundsFromDimensions([2.205, 1.2, 2.4]);
const holdI18nKey = 'pack.c12.quests_factions.qst_white_falcon_dry_hold.name';
const holdLoreKey = 'pack.c12.quests_factions.qst_white_falcon_dry_hold.lore';

const baseWhiteFalconHoldEntry = Object.freeze({
  id: 'qst_white_falcon_dry_hold',
  i18nKey: holdI18nKey,
  i18nLoreKey: holdLoreKey,
  name: '白隼号底舱盖',
  nameEn: 'White Falcon Quay Dry-Hold Hatch',
  lore: '泊于灰礁海关码头的白隼号底舱木围槛与厚重舱盖，海盐侵蚀的铁箍深深嵌进潮湿船木，舱缝间夹着几缕散落的干黄麦秆，绕远端横轴掀开带铜环的木盖后，可见底舱暗土中仍缠绕着刚萌发的新鲜浅根。',
  category: 'furnishing',
  domain: PACK_DOMAIN,
  baseClass: 'PlaceableInteriorFurnishingBase',
  tags: Object.freeze([
    'furnishing',
    'storage_chest',
    'hatch',
    'quest_bespoke',
    'quay',
    'grey_reef_manifest',
  ]),
  placement: 'quay',
  units: 'meter',
  upAxis: '+Y',
  forwardAxis: '+Z',
  pivotOrigin: 'feet_bottom_center',
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: holdBaseBounds,
  colliders: makeCollider('qst_white_falcon_dry_hold', 'furnishing', holdBaseBounds),
  furnishingMeta: WHITE_FALCON_FURNISHING_META,
  interactionSockets: WHITE_FALCON_FURNISHING_META.interactionSockets,
  budget: Object.freeze({
    category: 'furnishing',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: ASSET_BUDGETS.furnishing.maxPrimitives,
    declaredPrimitives: 72,
    maxVertices: ASSET_BUDGETS.furnishing.maxVertices,
    declaredVertices: 2200,
    maxDrawCalls: ASSET_BUDGETS.furnishing.maxDrawCalls,
    declaredDrawCalls: 2,
    sharedMaterialKeys: sharedHoldMaterials,
    instanced: false,
    voxelSizeMeters: 0.1,
    usesSmoothPrimitives: false,
    geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
  }),
  iconRecipe: makeIconRecipe('qst_white_falcon_dry_hold', sharedHoldMaterials),
  discoveryMeta: makeDiscoveryMeta(
    {
      rarityTier: 3,
      familyId: 'fam_c12_quest_bespoke',
      variantId: 'var_white_falcon_dry_hold',
      appearanceSignature: 'sig_qst_white_falcon_dry_hold_v32',
      biomeTags: ['coastal_harbor', 'temperate_quay'],
      cultureTags: ['kingdom_greyharbor_south'],
    },
    holdI18nKey,
    holdLoreKey
  ),
  createInstance() {
    const inst = new PlaceableInteriorFurnishingBase({
      id: 'qst_white_falcon_dry_hold',
      name: '白隼号底舱盖',
      nameEn: 'White Falcon Quay Dry-Hold Hatch',
      lore: this.lore,
      icon: this.iconRecipe.recipeId,
      tags: [...this.tags],
      functionalSlotType: 'storage_chest',
      footprintW: 2,
      footprintD: 3,
      heightM: 1.2,
      voxelSize: WHITE_FALCON_HOLD_VS,
      purchaseCostGp: 85,
      requiresFrontAccessClearance: true,
      contributionSpec: {
        comfortScoreDelta: 2,
        storageSlotCapacity: 6,
      },
      voxelPalette: {
        primaryHex: 0x4f3829,
        secondaryHex: 0x35251a,
        accentHex: 0xc9973e,
        emissiveHex: 0xdab558,
      },
    });
    inst.discoveryMeta = this.discoveryMeta;
    return inst;
  },
  buildVisual() {
    return buildContractBudgetFallback(
      'qst_white_falcon_dry_hold',
      [2.205, 1.2, 2.4],
      0x4f3829,
      0x35251a,
      0xc9973e
    );
  },
});


const _AT_FW_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);

function _collectAtFwChildNames(root, out = new Set()) {
  if (!root || typeof root !== 'object') return out;
  for (const child of root.children || []) {
    if (child?.name) out.add(child.name);
    _collectAtFwChildNames(child, out);
  }
  return out;
}

function _finalizeAtFwHandle(handle, mod, waterLayout = null) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBufLists = [handle.buffers, handle.object3D?.buffers].filter(Array.isArray);
  if (Number.isFinite(targetMinY) && allBufLists.length > 0) {
    let bufMinY = Infinity;
    for (const list of allBufLists) {
      for (const buf of list) {
        const pos = buf?.positions;
        if (!pos) continue;
        for (let i = 1; i < pos.length; i += 3) {
          if (pos[i] < bufMinY) bufMinY = pos[i];
        }
      }
    }
    const deltaY = Number.isFinite(bufMinY) ? targetMinY - bufMinY : 0;
    if (Math.abs(deltaY) > 1e-4) {
      const seen = new Set();
      for (const list of allBufLists) {
        for (const buf of list) {
          const pos = buf?.positions;
          if (!pos || seen.has(pos)) continue;
          seen.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += deltaY;
          if (buf.bounds?.min && buf.bounds?.max) {
            buf.bounds.min.y = +(buf.bounds.min.y + deltaY).toFixed(5);
            buf.bounds.max.y = +(buf.bounds.max.y + deltaY).toFixed(5);
          }
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.max) {
        handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + deltaY).toFixed(5);
        handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + deltaY).toFixed(5);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seen.has(arr)) {
            seen.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += deltaY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb.max) {
            bb.min.y = +(bb.min.y + deltaY).toFixed(5);
            bb.max.y = +(bb.max.y + deltaY).toFixed(5);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = _collectAtFwChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) =>
        p &&
        typeof p.node === 'string' &&
        _AT_FW_KINETIC_MODES.has(p.mode) &&
        Array.isArray(p.axis) &&
        p.axis.length === 3 &&
        childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (Array.isArray(handle.glassPanes) && handle.glassPanes.some((p) => p && !Array.isArray(p.position) && Number.isFinite(p.cx))) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) =>
        p && !Array.isArray(p.position) && Number.isFinite(p.cx)
          ? Object.freeze({
              position: Object.freeze([p.cx, p.cy, p.cz]),
              size: Object.freeze([p.w, p.h]),
              rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
              tint: p.tint ?? p.tintHex ?? p.colorHex ?? 0xffffff,
            })
          : p
      )
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some(
      (p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left'))
    )
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint: p.tint ?? p.colorHex ?? p.tintHex ?? 0x962626,
            pin: p.pin === 'left' ? 'left' : 'top',
            amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
            phase: Number.isFinite(p.phase) ? p.phase : idx * 0.71,
          });
        }
        if (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left') {
          return Object.freeze({ ...p, pin: 'top' });
        }
        return p;
      })
    );
  }
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) {
    handle.spec = Object.freeze({
      id: mod?.entryId || '',
      voxelSizeMeters: handle.stats?.voxelSizeMeters ?? 0.05,
      grade: 'v3_mastercraft',
    });
  }
  if (handle.stats && !Number.isFinite(handle.stats.voxelSizeMeters) && Number.isFinite(handle.spec?.voxelSizeMeters)) {
    handle.stats.voxelSizeMeters = handle.spec.voxelSizeMeters;
  }
  if (!handle.grade) handle.grade = handle.spec?.grade || mod?.spec?.grade || 'v3_mastercraft';
  if (!handle.facadePlan && mod?.facadePlan) handle.facadePlan = mod.facadePlan;
  if (!handle.interiorMeta && mod?.interiorMeta) handle.interiorMeta = mod.interiorMeta;
  if (!handle.kineticMetadata && mod?.kineticMetadata) handle.kineticMetadata = mod.kineticMetadata;
  if (!handle.atomicSpec && mod?.atomicSpec) handle.atomicSpec = mod.atomicSpec;
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  if (waterLayout) {
    handle.waterLayout = waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

function _buildAtFwDelegate(id, ctx, cfg) {
  const opts = typeof id === 'object' && id !== null ? id : (ctx || {});
  const mergedCtx = { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 };
  const targetId = typeof id === 'string' ? id : (cfg.mod.entryId || '');
  const raw = cfg.oneArg ? cfg.mod.build(mergedCtx) : cfg.mod.build(targetId, mergedCtx);
  return _finalizeAtFwHandle(raw, cfg.mod, cfg.waterLayout || null);
}

function _upgradeAtFwEntry(entry, cfg) {
  const base = entry.budgetVariant || entry;
  const up = _atFwUpgrade(base, (idOrCtx, maybeCtx) => _buildAtFwDelegate(idOrCtx, maybeCtx, cfg), cfg.vs, cfg.span);
  const fmBase = up.furnishingMeta || {};
  const fmMod = cfg.mod.furnishingMeta || null;
  let mergedFm = up.furnishingMeta;
  if (fmMod) {
    const nextFm = {
      ...fmBase,
      ...fmMod,
      ...(fmBase.functionalSlotType ? { functionalSlotType: fmBase.functionalSlotType } : {}),
      ...(fmBase.footprintW ? { footprintW: fmBase.footprintW } : {}),
      ...(fmBase.footprintD ? { footprintD: fmBase.footprintD } : {}),
      ...(fmBase.heightM ? { heightM: fmBase.heightM } : {}),
      ...(fmBase.colliders ? { colliders: fmBase.colliders } : {}),
    };
    if (cfg.mod.atomicSpec && !fmMod.storageProfile) delete nextFm.storageProfile;
    mergedFm = Object.freeze(nextFm);
  }
  const out = {
    ...up,
    bounds: cfg.bounds,
    ...(cfg.mod.spec ? { spec: cfg.mod.spec } : {}),
    ...(cfg.mod.atomicSpec ? { atomicSpec: cfg.mod.atomicSpec } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(mergedFm?.interactionSockets ? { interactionSockets: mergedFm.interactionSockets } : {}),
    ...(cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
  };
  if (cfg.waterLayout) delete out.waterFeatures;
  return Object.freeze(out);
}

const _AT_FW_DELEGATES = Object.freeze({
  qst_splitjaw_overturned_cart: Object.freeze({ mod: _atFwMod0, vs: 0.03125, span: Object.freeze([57, 46, 77]), bounds: Object.freeze({ min: Object.freeze({ x: -0.8906, y: 0, z: -1.2031 }), max: Object.freeze({ x: 0.8906, y: 1.4375, z: 1.2031 }) }), oneArg: false }),
});

export const SPLITJAW_OVERTURNED_CART_ENTRY = _upgradeAtFwEntry(
  baseSplitjawCartEntry,
  _AT_FW_DELEGATES.qst_splitjaw_overturned_cart
);

export const WHITE_FALCON_DRY_HOLD_ENTRY = upgrade(
  baseWhiteFalconHoldEntry,
  buildWhiteFalconDryHoldV3,
  WHITE_FALCON_HOLD_VS,
  WHITE_FALCON_HOLD_SPAN
);

export const QUEST_BESPOKE_PROP_ENTRIES = Object.freeze([
  SPLITJAW_OVERTURNED_CART_ENTRY,
  WHITE_FALCON_DRY_HOLD_ENTRY,
]);

export const entries = QUEST_BESPOKE_PROP_ENTRIES;

const BASE_CLASS_TO_REGISTRY_METHOD = Object.freeze({
  IsekaiRelicAndGuildArtifactBase: 'registerIsekaiRelicOrArtifact',
  PlaceableInteriorFurnishingBase: 'registerPlaceableInteriorFurnishing',
});

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: QUEST_BESPOKE_PROP_ENTRIES,

  async load(scope = null) {
    let disposed = false;
    // Lazy: no buildVisual() on load; geometry is built on demand per entry.
    const instances = Object.freeze(QUEST_BESPOKE_PROP_ENTRIES.map((entry) => entry.createInstance()));
    const disposeLoaded = () => {
      if (disposed) return;
      disposed = true;
    };
    if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
      scope.onDispose(disposeLoaded);
    }
    return Object.freeze({
      packId: PACK_ID,
      packVersion: PACK_VERSION,
      domain: PACK_DOMAIN,
      entryCount: QUEST_BESPOKE_PROP_ENTRIES.length,
      entries: QUEST_BESPOKE_PROP_ENTRIES,
      instances,
      get disposed() {
        return disposed;
      },
      dispose: disposeLoaded,
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('Valid WorldContentRegistry instance is required');
    }
    let count = 0;
    for (const entry of QUEST_BESPOKE_PROP_ENTRIES) {
      const methodName = BASE_CLASS_TO_REGISTRY_METHOD[entry.baseClass];
      registry[methodName](entry.createInstance());
      count += 1;
    }
    return count;
  },

  dispose() {},
});

export function verifyQuestBespokePropsContract() {
  return validateAssetPackDescriptor(pack);
}

const _PHASE2_OVERRIDES = Object.freeze({
  qst_white_falcon_dry_hold: Object.freeze({ mod: _p2Mod0, vs: 0.016, span: Object.freeze([112, 78, 72]), bounds: Object.freeze({ min: Object.freeze({ x: -0.808, y: 0.0, z: -0.456 }), max: Object.freeze({ x: 0.808, y: 1.2, z: 0.456 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;

// Wave-26E gate upgrades (quest_bespoke_props 1)
export const WAVE26E_ENTRY_OVERRIDES = Object.freeze({"qst_white_falcon_dry_hold": {"atomicSpec": {"version": 1, "ports": [{"id": "interact", "kind": "use", "socket": "sock_front", "at": [0, 0.5, 0.4]}]}}});
