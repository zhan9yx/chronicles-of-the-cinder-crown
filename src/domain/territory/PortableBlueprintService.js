/**
 * @file src/domain/territory/PortableBlueprintService.js
 * Wave 8 Track B (W8-B6-06): Portable building and branch-shop blueprint packing,
 * CharacterPassport `packedBlueprints` storage, 100% live-asset & land-deed
 * stripping/rejection, local land + construction cost recalculation, and cross-world
 * rotated plot re-siting.
 *
 * Strict hygiene: 0 Unicode Emoji, 0 spaced middle-dots.
 */

import {
  CONTRACT_VERSION,
  validatePlotLocalDocument,
} from '../../contracts/validators.js';
import {
  assertValidIdentityId,
  createBlueprintId,
  createPlotId,
  isValidIdentityId,
} from '../../core/IdentityIds.js';
import {
  resolvePremisesFurnishingArchetype,
} from '../../systems/LeasablePremisesAndShopkeeping3D.js';
import {
  PLOT_COORDINATE_SPACE,
  PLOT_GRID_SIZE_M,
  PLOT_SCHEMA_VERSION,
  PlotLayoutService,
  computePlacementPlotLocalAabb,
  createPlotInstance,
  normalizePlotLocalPlacement,
} from './PlotLayoutService.js';
import {
  TerritoryUpgradeService,
  computeCumulativeKitCost,
  getTerritoryBuildingKit,
} from './TerritoryUpgradeService.js';

export const LIVE_ASSET_STRIP_KEYS = Object.freeze([
  'inventory',
  'stockedMerchandise',
  'shelfContainers',
  'gold',
  'goldGp',
  'strongboxPendingGoldGp',
  'crops',
  'cropStates',
  'livestock',
  'livestockStates',
  'residentNpcIds',
  'hiredStaff',
  'staffRoster',
  'staffState',
  'storageContainerIds',
  'landDeed',
  'leaseContract',
  'origin',
  'yawRad',
  'worldId',
  'worldOrigin',
  'worldPos',
  'worldPosition',
  'worldTransform',
]);

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function deepClone(value) {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map((item) => deepClone(item));
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    if (typeof v !== 'function' && typeof v !== 'symbol') {
      out[k] = deepClone(v);
    }
  }
  return out;
}

function sanitizeBlueprintName(name, fallback = '领地建筑蓝图') {
  const raw = typeof name === 'string' && name.trim().length > 0 ? name.trim() : fallback;
  return raw
    .replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu, '')
    .replace(/ \u00b7 /g, ' | ');
}

function resolveBoundsForBlueprint(assetId, kind) {
  if (kind === 'building') {
    const kit = getTerritoryBuildingKit(assetId);
    if (kit) return kit.bounds;
  }
  return null;
}

/**
 * Computes required 0.5m footprint width and depth cells across all placements in a layout.
 */
export function computeRequiredFootprintCells(buildings = [], furnishings = [], fallbackBounds = null) {
  let minX = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxZ = -Infinity;
  let hasAny = false;

  for (const p of [...buildings, ...furnishings]) {
    const box = computePlacementPlotLocalAabb(p, resolveBoundsForBlueprint);
    minX = Math.min(minX, box.min.x);
    minZ = Math.min(minZ, box.min.z);
    maxX = Math.max(maxX, box.max.x);
    maxZ = Math.max(maxZ, box.max.z);
    hasAny = true;
  }

  if (!hasAny && isPlainObject(fallbackBounds?.min) && isPlainObject(fallbackBounds?.max)) {
    minX = fallbackBounds.min.x;
    minZ = fallbackBounds.min.z;
    maxX = fallbackBounds.max.x;
    maxZ = fallbackBounds.max.z;
    hasAny = true;
  }

  if (!hasAny) {
    return { width: 8, depth: 8 };
  }

  const widthCells = Math.max(1, Math.ceil((maxX - minX - 1e-6) / PLOT_GRID_SIZE_M));
  const depthCells = Math.max(1, Math.ceil((maxZ - minZ - 1e-6) / PLOT_GRID_SIZE_M));
  return {
    width: widthCells,
    depth: depthCells,
  };
}

function collectMaterialPaletteIds(buildings = [], furnishings = [], signageAndMenu = null) {
  const set = new Set();
  for (const p of [...buildings, ...furnishings]) {
    if (typeof p.materialSchemeId === 'string' && p.materialSchemeId.trim()) {
      set.add(p.materialSchemeId.trim());
    }
    if (typeof p.dyeChannels?.primary === 'string' && p.dyeChannels.primary.trim()) {
      set.add(`dye:${p.dyeChannels.primary.trim()}`);
    }
    if (typeof p.dyeChannels?.secondary === 'string' && p.dyeChannels.secondary.trim()) {
      set.add(`dye:${p.dyeChannels.secondary.trim()}`);
    }
  }
  if (typeof signageAndMenu?.themeId === 'string' && signageAndMenu.themeId.trim()) {
    set.add(`theme:${signageAndMenu.themeId.trim()}`);
  }
  return Array.from(set).sort();
}

/**
 * Validates a `PortableBlueprint` against `validatePlotLocalDocument` plus deep
 * nested placement checks for forbidden live-asset payloads.
 *
 * @param {unknown} blueprint
 * @returns {{ ok: boolean, errors: Array<{ path: string, code: string, message: string }> }}
 */
export function validatePortableBlueprint(blueprint) {
  const errors = [];
  if (!isPlainObject(blueprint) || blueprint.blueprintId === undefined) {
    return {
      ok: false,
      errors: [
        {
          path: 'blueprint.blueprintId',
          code: 'MISSING_BLUEPRINT_ID',
          message: 'PortableBlueprint requires blueprintId',
        },
      ],
    };
  }

  const baseCheck = validatePlotLocalDocument(blueprint, 'blueprint');
  errors.push(...baseCheck.errors);

  // Deep scan nested placements to ensure nobody hid stockedMerchandise, inventory, gold, or staff inside placements
  for (const listKey of ['buildings', 'furnishings']) {
    const arr = Array.isArray(blueprint[listKey]) ? blueprint[listKey] : [];
    for (let i = 0; i < arr.length; i += 1) {
      const item = arr[i];
      if (!isPlainObject(item)) continue;
      for (const badKey of LIVE_ASSET_STRIP_KEYS) {
        if (badKey in item) {
          errors.push({
            path: `blueprint.${listKey}[${i}].${badKey}`,
            code: 'BLUEPRINT_NESTED_LIVE_ASSET_FORBIDDEN',
            message: `Nested live asset field "${badKey}" is strictly forbidden inside PortableBlueprint placements`,
          });
        }
      }
    }
  }

  return {
    ok: errors.length === 0,
    errors,
  };
}

/**
 * Service handling portable territory/branch blueprint packing, passport storage,
 * local cost quotation, and cross-world rotated re-siting.
 */
export class PortableBlueprintService {
  /**
   * @param {object} [options]
   * @param {PlotLayoutService} [options.plotLayoutService]
   * @param {TerritoryUpgradeService} [options.territoryUpgradeService]
   * @param {number} [options.defaultLandFeePerCellGp=2]
   * @param {number} [options.minimumLandDeedFeeGp=120]
   */
  constructor(options = {}) {
    this.contractVersion = CONTRACT_VERSION;
    this.plotLayoutService = options.plotLayoutService || new PlotLayoutService();
    this.territoryUpgradeService =
      options.territoryUpgradeService ||
      new TerritoryUpgradeService({ plotLayoutService: this.plotLayoutService });
    this.territoryUpgradeService.bindPlotLayoutService(this.plotLayoutService);

    this.defaultLandFeePerCellGp =
      Number.isFinite(options.defaultLandFeePerCellGp) && options.defaultLandFeePerCellGp >= 0
        ? Number(options.defaultLandFeePerCellGp)
        : 2;
    this.minimumLandDeedFeeGp =
      Number.isFinite(options.minimumLandDeedFeeGp) && options.minimumLandDeedFeeGp >= 0
        ? Number(options.minimumLandDeedFeeGp)
        : 120;
  }

  /**
   * Packs a `PlotInstance` or `PlotLayoutDocument` into a clean `PortableBlueprint`
   * (`excludesLiveAssets: true`), stripping 100% of live inventory, currency, mature crops,
   * live livestock, hired staff/residents, and home-world land ownership.
   *
   * @param {import('../../contracts/Plot.js').PlotInstance | import('../../contracts/Plot.js').PlotLayoutDocument} sourcePlotOrLayout
   * @param {object} options
   * @param {string} options.authorPassportId
   * @param {string} [options.name='领地建筑蓝图']
   * @param {string} [options.blueprintId]
   * @param {string} [options.deterministicSeed]
   * @param {string} [options.createdAtUtc]
   */
  packBlueprint(sourcePlotOrLayout, options = {}) {
    if (!isPlainObject(sourcePlotOrLayout)) {
      throw new TypeError('packBlueprint requires a PlotInstance or PlotLayoutDocument');
    }
    const authorPassportId = assertValidIdentityId(
      options.authorPassportId,
      'passport',
      'authorPassportId'
    );

    const isPlotInstance = isPlainObject(sourcePlotOrLayout.layout);
    const sourceLayout = isPlotInstance ? sourcePlotOrLayout.layout : sourcePlotOrLayout;
    const sourcePlotId = isValidIdentityId(sourcePlotOrLayout.plotId, 'plot')
      ? sourcePlotOrLayout.plotId
      : isValidIdentityId(sourceLayout.plotId, 'plot')
        ? sourceLayout.plotId
        : undefined;

    // Audit all live fields detected on the source envelope & placements that are stripped out
    const strippedLiveFields = new Set();
    for (const key of LIVE_ASSET_STRIP_KEYS) {
      if (key in sourcePlotOrLayout) {
        const val = sourcePlotOrLayout[key];
        const nonTrivial =
          Array.isArray(val) ? val.length > 0 : val !== undefined && val !== null && val !== 0;
        if (nonTrivial) strippedLiveFields.add(key);
      }
      if (isPlotInstance && key in sourceLayout) {
        strippedLiveFields.add(key);
      }
    }

    const cleanBuildings = (Array.isArray(sourceLayout.buildings) ? sourceLayout.buildings : []).map(
      (b, idx) => {
        if (isPlainObject(b)) {
          for (const k of LIVE_ASSET_STRIP_KEYS) {
            if (k in b) strippedLiveFields.add(`buildings.${k}`);
          }
        }
        return normalizePlotLocalPlacement(
          {
            placementId: b.placementId || `bp_bldg_${idx + 1}`,
            assetId: b.assetId || b.archetypeId,
            kind: b.kind || 'building',
            transform: b.transform,
            objectVersion: 1,
            dyeChannels: b.dyeChannels,
            materialSchemeId: b.materialSchemeId,
            colliders: b.colliders,
          },
          'building'
        );
      }
    );

    const cleanFurnishings = (Array.isArray(sourceLayout.furnishings) ? sourceLayout.furnishings : []).map(
      (f, idx) => {
        if (isPlainObject(f)) {
          for (const k of LIVE_ASSET_STRIP_KEYS) {
            if (k in f) strippedLiveFields.add(`furnishings.${k}`);
          }
        }
        return normalizePlotLocalPlacement(
          {
            placementId: f.placementId || `bp_furn_${idx + 1}`,
            assetId: f.assetId || f.archetypeId,
            kind: f.kind || 'furnishing',
            transform: f.transform,
            objectVersion: 1,
            dyeChannels: f.dyeChannels,
            materialSchemeId: f.materialSchemeId,
            colliders: f.colliders,
          },
          'furnishing'
        );
      }
    );

    let signageAndMenu;
    if (isPlainObject(sourceLayout.signageAndMenu)) {
      const sm = {};
      if (
        typeof sourceLayout.signageAndMenu.signboardTextKey === 'string' &&
        sourceLayout.signageAndMenu.signboardTextKey.trim()
      ) {
        sm.signboardTextKey = sanitizeBlueprintName(sourceLayout.signageAndMenu.signboardTextKey);
      }
      if (Array.isArray(sourceLayout.signageAndMenu.menuRecipeIds)) {
        sm.menuRecipeIds = sourceLayout.signageAndMenu.menuRecipeIds
          .map((r) => String(r || '').trim())
          .filter(Boolean);
      }
      if (
        typeof sourceLayout.signageAndMenu.themeId === 'string' &&
        sourceLayout.signageAndMenu.themeId.trim()
      ) {
        sm.themeId = sourceLayout.signageAndMenu.themeId.trim();
      }
      if (Object.keys(sm).length > 0) {
        signageAndMenu = sm;
      }
    }

    const localBounds = isPlainObject(sourceLayout.localBounds)
      ? {
          min: {
            x: Number(sourceLayout.localBounds.min?.x ?? -24),
            y: Number(sourceLayout.localBounds.min?.y ?? -4),
            z: Number(sourceLayout.localBounds.min?.z ?? -24),
          },
          max: {
            x: Number(sourceLayout.localBounds.max?.x ?? 24),
            y: Number(sourceLayout.localBounds.max?.y ?? 20),
            z: Number(sourceLayout.localBounds.max?.z ?? 24),
          },
        }
      : {
          min: { x: -24, y: -4, z: -24 },
          max: { x: 24, y: 20, z: 24 },
        };

    const requiredFootprintCells = computeRequiredFootprintCells(
      cleanBuildings,
      cleanFurnishings,
      localBounds
    );
    const materialPaletteIds = collectMaterialPaletteIds(
      cleanBuildings,
      cleanFurnishings,
      signageAndMenu
    );

    const blueprintId = options.blueprintId
      ? assertValidIdentityId(options.blueprintId, 'blueprint', 'blueprintId')
      : createBlueprintId(
          options.deterministicSeed ? { deterministicSeed: options.deterministicSeed } : undefined
        );

    const createdAtUtc =
      typeof options.createdAtUtc === 'string' && !Number.isNaN(Date.parse(options.createdAtUtc))
        ? options.createdAtUtc
        : new Date().toISOString();

    /** @type {import('../../contracts/Plot.js').PortableBlueprint} */
    const blueprint = {
      schemaVersion: PLOT_SCHEMA_VERSION,
      blueprintId,
      name: sanitizeBlueprintName(options.name, '领地建筑蓝图'),
      authorPassportId,
      ...(sourcePlotId ? { sourcePlotId } : {}),
      coordinateSpace: PLOT_COORDINATE_SPACE,
      gridSizeM: PLOT_GRID_SIZE_M,
      requiredFootprintCells,
      localBounds,
      buildings: cleanBuildings,
      furnishings: cleanFurnishings,
      materialPaletteIds,
      ...(signageAndMenu ? { signageAndMenu } : {}),
      excludesLiveAssets: true,
      createdAtUtc,
    };

    const validation = validatePortableBlueprint(blueprint);
    if (!validation.ok) {
      const detail = validation.errors.map((e) => `${e.path}:[${e.code}] ${e.message}`).join('; ');
      throw new Error(`Failed to pack valid PortableBlueprint: ${detail}`);
    }

    return {
      ok: true,
      blueprint,
      strippedLiveFields: Array.from(strippedLiveFields).sort(),
    };
  }

  /**
   * Stores a validated `PortableBlueprint` into `passport.possessions.packedBlueprints`
   * (and syncs `passport.progression.blueprintIds`), rejecting any tampered blueprint
   * carrying live assets or world coordinates.
   *
   * @param {import('../../contracts/Passport.js').CharacterPassport} passport
   * @param {import('../../contracts/Plot.js').PortableBlueprint} blueprint
   */
  storeBlueprintOnPassport(passport, blueprint) {
    if (!isPlainObject(passport) || !isPlainObject(passport.possessions)) {
      return { ok: false, code: 'INVALID_CHARACTER_PASSPORT' };
    }
    const check = validatePortableBlueprint(blueprint);
    if (!check.ok) {
      return {
        ok: false,
        code: check.errors[0]?.code || 'INVALID_PORTABLE_BLUEPRINT',
        errors: check.errors,
      };
    }

    const cloned = deepClone(blueprint);
    const list = Array.isArray(passport.possessions.packedBlueprints)
      ? [...passport.possessions.packedBlueprints]
      : [];
    const existingIdx = list.findIndex((b) => b.blueprintId === cloned.blueprintId);
    if (existingIdx >= 0) {
      list[existingIdx] = cloned;
    } else {
      list.push(cloned);
    }
    passport.possessions.packedBlueprints = list;

    if (isPlainObject(passport.progression)) {
      const bpIds = Array.isArray(passport.progression.blueprintIds)
        ? [...passport.progression.blueprintIds]
        : [];
      if (!bpIds.includes(cloned.blueprintId)) {
        bpIds.push(cloned.blueprintId);
      }
      passport.progression.blueprintIds = bpIds;
    }

    if (Number.isInteger(passport.revision)) {
      passport.revision += 1;
    }

    return {
      ok: true,
      blueprintId: cloned.blueprintId,
      packedBlueprintCount: passport.possessions.packedBlueprints.length,
    };
  }

  /**
   * Recalculates local land acquisition fee + cumulative Tier 1..N building material/gold
   * costs + interior furnishing fabrication costs for siting a `PortableBlueprint` in
   * a target world or branch-shop parcel.
   *
   * @param {import('../../contracts/Plot.js').PortableBlueprint} blueprint
   * @param {object} [marketOptions]
   * @param {number} [marketOptions.landDeedCostGp] Explicit local parcel deed / lease deposit GP
   * @param {number} [marketOptions.regionalPriceMultiplier=1.0]
   * @param {number} [marketOptions.regionalMaterialMultiplier=1.0]
   */
  quoteResiteCost(blueprint, marketOptions = {}) {
    const check = validatePortableBlueprint(blueprint);
    if (!check.ok) {
      return {
        ok: false,
        code: check.errors[0]?.code || 'INVALID_PORTABLE_BLUEPRINT',
        errors: check.errors,
      };
    }

    const priceMult =
      Number.isFinite(marketOptions.regionalPriceMultiplier) && marketOptions.regionalPriceMultiplier > 0
        ? Number(marketOptions.regionalPriceMultiplier)
        : 1.0;
    const matMult =
      Number.isFinite(marketOptions.regionalMaterialMultiplier) && marketOptions.regionalMaterialMultiplier > 0
        ? Number(marketOptions.regionalMaterialMultiplier)
        : 1.0;

    const totalCells =
      blueprint.requiredFootprintCells.width * blueprint.requiredFootprintCells.depth;
    const baseLandGp =
      Number.isFinite(marketOptions.landDeedCostGp) && marketOptions.landDeedCostGp >= 0
        ? Number(marketOptions.landDeedCostGp)
        : Math.max(
            this.minimumLandDeedFeeGp,
            Math.round(totalCells * this.defaultLandFeePerCellGp)
          );
    const landDeedCostGp = Math.round(baseLandGp * priceMult);

    let buildingConstructionGoldGp = 0;
    let timberUnits = 0;
    let stoneUnits = 0;
    let ironUnits = 0;
    const buildingBreakdown = [];

    for (const b of blueprint.buildings) {
      const cum = computeCumulativeKitCost(b.assetId);
      const scaledGp = Math.round(cum.goldGp * priceMult);
      const scaledTimber = Math.ceil(cum.timberUnits * matMult);
      const scaledStone = Math.ceil(cum.stoneUnits * matMult);
      const scaledIron = Math.ceil(cum.ironUnits * matMult);
      buildingConstructionGoldGp += scaledGp;
      timberUnits += scaledTimber;
      stoneUnits += scaledStone;
      ironUnits += scaledIron;
      buildingBreakdown.push({
        placementId: b.placementId,
        assetId: b.assetId,
        tier: cum.tier || 1,
        goldGp: scaledGp,
        timberUnits: scaledTimber,
        stoneUnits: scaledStone,
        ironUnits: scaledIron,
      });
    }

    let furnishingGoldGp = 0;
    const furnishingBreakdown = [];
    for (const f of blueprint.furnishings) {
      const arch = resolvePremisesFurnishingArchetype(f.assetId);
      const unitGp = Math.round((arch?.costGp ?? 25) * priceMult);
      furnishingGoldGp += unitGp;
      furnishingBreakdown.push({
        placementId: f.placementId,
        assetId: f.assetId,
        goldGp: unitGp,
      });
    }

    const totalGoldGp = landDeedCostGp + buildingConstructionGoldGp + furnishingGoldGp;

    return {
      ok: true,
      blueprintId: blueprint.blueprintId,
      quote: {
        landDeedCostGp,
        buildingConstructionGoldGp,
        furnishingGoldGp,
        totalGoldGp,
        timberUnits,
        stoneUnits,
        ironUnits,
        regionalPriceMultiplier: priceMult,
        regionalMaterialMultiplier: matMult,
        buildingBreakdown,
        furnishingBreakdown,
      },
    };
  }

  /**
   * Re-sites a `PortableBlueprint` onto a target parcel in another world (with arbitrary
   * new `origin` and rotated `yawRad`), deducting recalculated local land and construction
   * costs, assigning a brand-new decoupled `plotId`, starting with zero live inventory/crops/
   * livestock/staff, and deriving world-space transforms (`worldTransform = plotTransform x localTransform`).
   *
   * @param {import('../../contracts/Plot.js').PortableBlueprint} blueprint
   * @param {object} targetSpec
   * @param {string} targetSpec.worldId
   * @param {string} targetSpec.ownerPassportId
   * @param {string} [targetSpec.plotId]
   * @param {string} [targetSpec.regionId]
   * @param {string} [targetSpec.terrainProfileId]
   * @param {{ x: number, y: number, z: number }} targetSpec.origin
   * @param {number} [targetSpec.yawRad=0]
   * @param {import('../../contracts/Spatial.js').AabbBounds} [targetSpec.targetLocalBounds]
   * @param {{ goldGp: number, timberUnits: number, stoneUnits: number, ironUnits: number }} targetSpec.wallet
   * @param {number} [targetSpec.landDeedCostGp]
   * @param {number} [targetSpec.regionalPriceMultiplier=1.0]
   * @param {number} [targetSpec.regionalMaterialMultiplier=1.0]
   */
  resiteBlueprintInWorld(blueprint, targetSpec = {}) {
    const check = validatePortableBlueprint(blueprint);
    if (!check.ok) {
      return {
        ok: false,
        code: check.errors[0]?.code || 'INVALID_PORTABLE_BLUEPRINT',
        errors: check.errors,
      };
    }

    const worldId = assertValidIdentityId(targetSpec.worldId, 'world', 'worldId');
    const ownerPassportId = assertValidIdentityId(
      targetSpec.ownerPassportId,
      'passport',
      'ownerPassportId'
    );

    const targetLocalBounds = isPlainObject(targetSpec.targetLocalBounds)
      ? deepClone(targetSpec.targetLocalBounds)
      : deepClone(blueprint.localBounds);

    const availWidthCells = Math.floor(
      (targetLocalBounds.max.x - targetLocalBounds.min.x + 1e-6) / PLOT_GRID_SIZE_M
    );
    const availDepthCells = Math.floor(
      (targetLocalBounds.max.z - targetLocalBounds.min.z + 1e-6) / PLOT_GRID_SIZE_M
    );

    if (
      availWidthCells < blueprint.requiredFootprintCells.width ||
      availDepthCells < blueprint.requiredFootprintCells.depth
    ) {
      return {
        ok: false,
        code: 'TARGET_PLOT_FOOTPRINT_TOO_SMALL',
        requiredFootprintCells: blueprint.requiredFootprintCells,
        availableFootprintCells: { width: availWidthCells, depth: availDepthCells },
      };
    }

    const quoteRes = this.quoteResiteCost(blueprint, {
      landDeedCostGp: targetSpec.landDeedCostGp,
      regionalPriceMultiplier: targetSpec.regionalPriceMultiplier,
      regionalMaterialMultiplier: targetSpec.regionalMaterialMultiplier,
    });
    if (!quoteRes.ok) return quoteRes;
    const { quote } = quoteRes;

    const wallet = targetSpec.wallet;
    if (!isPlainObject(wallet)) {
      return {
        ok: false,
        code: 'MISSING_RESITE_WALLET',
        requiredQuote: quote,
      };
    }

    const availGold = Number(wallet.goldGp ?? 0);
    const availTimber = Number(wallet.timberUnits ?? 0);
    const availStone = Number(wallet.stoneUnits ?? 0);
    const availIron = Number(wallet.ironUnits ?? 0);

    if (
      availGold < quote.totalGoldGp ||
      availTimber < quote.timberUnits ||
      availStone < quote.stoneUnits ||
      availIron < quote.ironUnits
    ) {
      return {
        ok: false,
        code: 'INSUFFICIENT_RESITE_BUDGET',
        requiredQuote: quote,
        availableWallet: {
          goldGp: availGold,
          timberUnits: availTimber,
          stoneUnits: availStone,
          ironUnits: availIron,
        },
      };
    }

    let plotId = targetSpec.plotId
      ? assertValidIdentityId(targetSpec.plotId, 'plot', 'plotId')
      : createPlotId();
    if (blueprint.sourcePlotId && plotId === blueprint.sourcePlotId) {
      return {
        ok: false,
        code: 'CANNOT_REUSE_SOURCE_WORLD_PLOT_ID',
        message: 'Re-sited plot in a new world must acquire a distinct plotId decoupled from sourcePlotId',
      };
    }

    const newPlotInstance = createPlotInstance({
      plotId,
      worldId,
      ownerPassportId,
      regionId: targetSpec.regionId || 'region_foreign_branch_parcel',
      terrainProfileId: targetSpec.terrainProfileId || 'terrain_flat_meadow_parcel',
      origin: targetSpec.origin || { x: 0, y: 0, z: 0 },
      yawRad: Number(targetSpec.yawRad ?? 0),
      localBounds: targetLocalBounds,
      plotRevision: 1,
      buildings: deepClone(blueprint.buildings),
      furnishings: deepClone(blueprint.furnishings),
      signageAndMenu: blueprint.signageAndMenu ? deepClone(blueprint.signageAndMenu) : undefined,
      // Explicitly zero live assets in the newly constructed plot
      storageContainerIds: [],
      residentNpcIds: [],
      cropStates: [],
      livestockStates: [],
    });

    const layoutCheck = validatePlotLocalDocument(newPlotInstance.layout, 'newPlotInstance.layout');
    if (!layoutCheck.ok) {
      return {
        ok: false,
        code: 'RESITED_LAYOUT_INVALID',
        errors: layoutCheck.errors,
      };
    }

    // Deduct local land and construction costs atomically
    wallet.goldGp = availGold - quote.totalGoldGp;
    wallet.timberUnits = availTimber - quote.timberUnits;
    wallet.stoneUnits = availStone - quote.stoneUnits;
    wallet.ironUnits = availIron - quote.ironUnits;

    const worldSpatialBundle = this.plotLayoutService.deriveWorldSpatialBundle(newPlotInstance);

    return {
      ok: true,
      plotInstance: newPlotInstance,
      costSettled: quote,
      worldSpatialBundle,
    };
  }
}

export function createPortableBlueprintService(options = {}) {
  return new PortableBlueprintService(options);
}
