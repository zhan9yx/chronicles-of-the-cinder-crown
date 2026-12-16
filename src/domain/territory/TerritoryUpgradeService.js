/**
 * @file src/domain/territory/TerritoryUpgradeService.js
 * Wave 8 Track B (W8-B6-06): Tier 1-to-3 territory town progression backed by
 * C7 asset pack `pack_c7_territory_town_building_kits`.
 *
 * Covers the 8 canonical 1-to-3 building upgrade chains:
 * 1. lord_manor         (领主庄园: 初阶领主宅 -> 二阶石砌府 -> 三阶议事堡)
 * 2. granary_barn       (谷仓: 木架小粮仓 -> 砖石双谷仓 -> 丰年巨粮库)
 * 3. lumber_mill        (伐木场: 林边伐木棚 -> 水力锯木坊 -> 重型木材厂)
 * 4. stone_quarry       (采石站: 露天采石站 -> 滑车切石坊 -> 精雕石材院)
 * 5. town_tavern        (酒馆扩建: 路边麦酒棚 -> 暖炉大酒馆 -> 双层宴会楼)
 * 6. adventurer_branch  (冒险者分部: 悬赏联络站 -> 冒险者分部 -> 边疆公会堂)
 * 7. defense_wall_tower (护城墙塔: 木架瞭望塔 -> 石砌烽火台 -> 瓮城铁闸门)
 * 8. market_district & artisan_housing (市集工匠住宅: 露天集市棚..长廊百货街 / 移民安置屋..工匠合院坊)
 *
 * Validates prerequisite tiers, gold and material budgets, plot bounds, 0.5m grid
 * non-overlap on expanded footprints, and monotonic capacity/functional-slot growth.
 *
 * Strict hygiene: 0 Unicode Emoji, 0 spaced middle-dots.
 */

import {
  CONTRACT_VERSION,
  validatePlotLocalDocument,
} from '../../contracts/validators.js';
import {
  PACK_ID as C7_TERRITORY_PACK_ID,
  TERRITORY_TOWN_KIT_ENTRIES,
} from '../../content/packs/settlement_layouts/territory_town_building_kits/index.js';
import {
  PLOT_GRID_SIZE_M,
  computePlacementPlotLocalAabb,
  enumeratePlacementGridCells,
  formatGridCellKey,
  metersToGridIndex,
  normalizePlotLocalPlacement,
  snapPlotLocalMeters,
} from './PlotLayoutService.js';

export const TERRITORY_BUILDING_PACK_ID = C7_TERRITORY_PACK_ID;

export const CANONICAL_TERRITORY_UPGRADE_LINE_IDS = Object.freeze([
  'lord_manor',
  'granary_barn',
  'lumber_mill',
  'stone_quarry',
  'town_tavern',
  'adventurer_branch',
  'defense_wall_tower',
  'market_district',
  'artisan_housing',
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

function deriveStorageCapacitySlots(lineId, tier, meta) {
  const baseByLine = {
    granary_barn: 24,
    lord_manor: 16,
    market_district: 20,
    lumber_mill: 14,
    stone_quarry: 14,
    town_tavern: 12,
    adventurer_branch: 10,
    defense_wall_tower: 8,
    watch_tower: 8,
    perimeter_wall: 4,
    fortified_gate: 8,
    artisan_housing: 10,
    resident_housing: 10,
    civic_well_plaza: 4,
  };
  const base = baseByLine[lineId] ?? 8;
  return base * tier + (Number(meta?.jobSlots) || 0) * 2;
}

function deriveFunctionalSlots(tier, meta, buildingMeta, socketCount) {
  const stories = Math.max(1, Number(buildingMeta?.stories) || tier);
  const jobs = Math.max(0, Number(meta?.jobSlots) || 0);
  const beds = Math.max(0, Number(meta?.residentBeds) || 0);
  const sockets = Math.max(1, Number(socketCount) || 1);
  return jobs + Math.ceil(beds * 0.5) + stories + sockets;
}

// A rebuilt facade can recede or move off-centre. Reserve the union on the
// ground, but keep the current building's vertical limits and physical shape.
function extendPlotBounds(current, previous) {
  if (!previous) return current;
  const { min, max } = current;
  return Object.freeze({
    min: Object.freeze({ x: Math.min(min.x, previous.min.x), y: min.y, z: Math.min(min.z, previous.min.z) }),
    max: Object.freeze({ x: Math.max(max.x, previous.max.x), y: max.y, z: Math.max(max.z, previous.max.z) }),
  });
}

function reserveUpgradeFootprints(kitsById, linesById) {
  // Saves, blueprint sizing and edit leases resolve by assetId alone. Include
  // all paths to shared kits (notably the fortified gate / tower barbican).
  const reservations = new Map();
  for (const chain of linesById.values()) {
    chain.sort((a, b) => a.tier - b.tier);
    let previous = null;
    for (const kit of chain) {
      previous = extendPlotBounds(reservations.get(kit.assetId) ?? kit.bounds, previous);
      reservations.set(kit.assetId, previous);
    }
  }
  for (const [id, kit] of kitsById) {
    const bounds = reservations.get(id);
    const footprintM = Object.freeze({
      widthM: Number((bounds.max.x - bounds.min.x).toFixed(3)),
      depthM: Number((bounds.max.z - bounds.min.z).toFixed(3)),
      heightM: Number((bounds.max.y - Math.max(0, bounds.min.y)).toFixed(3)),
    });
    kitsById.set(id, Object.freeze({ ...kit, bounds, footprintM }));
  }
  for (const [lineId, chain] of linesById) {
    linesById.set(lineId, Object.freeze(chain.map((step) => {
      const { bounds, footprintM } = kitsById.get(step.assetId);
      return Object.freeze({ ...step, bounds, footprintM });
    })));
  }
}

/**
 * Builds the normalized C7 kit & 1-3 tier progression registry from `pack_c7_territory_town_building_kits`.
 */
function buildTerritoryKitCatalog() {
  /** @type {Map<string, object>} */
  const kitsById = new Map();
  /** @type {Map<string, object[]>} */
  const linesById = new Map();

  for (const entry of TERRITORY_TOWN_KIT_ENTRIES) {
    const tMeta = entry.territoryKitMeta || {};
    const bMeta = entry.buildingMeta || {};
    const bounds = Object.freeze({
      min: Object.freeze({ ...entry.bounds.min }),
      max: Object.freeze({ ...entry.bounds.max }),
    });
    const socketCount = Array.isArray(entry.interactionSockets) ? entry.interactionSockets.length : 1;
    const tier = Number(tMeta.tier) || 1;
    const lineId = String(tMeta.upgradeLineId || 'misc');

    const record = Object.freeze({
      assetId: entry.id,
      visualKitId: entry.id,
      packId: C7_TERRITORY_PACK_ID,
      i18nKey: entry.i18nKey,
      nameZh: entry.name,
      upgradeLineId: lineId,
      tier,
      maxTier: Number(tMeta.maxTier) || tier,
      prerequisiteId: tMeta.prerequisiteId || null,
      buildCostGp: Number(tMeta.buildCostGp) || 100,
      timberUnits: Number(tMeta.timberUnits) || 0,
      stoneUnits: Number(tMeta.stoneUnits) || 0,
      ironUnits: Number(tMeta.ironUnits) || 0,
      residentBeds: Number(tMeta.residentBeds) || 0,
      jobSlots: Number(tMeta.jobSlots) || 0,
      jobRoleTag: String(tMeta.jobRoleTag || 'settler'),
      defenseRating: Number(tMeta.defenseRating) || 0,
      storageCapacitySlots: deriveStorageCapacitySlots(lineId, tier, tMeta),
      functionalSlots: deriveFunctionalSlots(tier, tMeta, bMeta, socketCount),
      bounds,
      assetBounds: bounds,
      buildingMeta: Object.freeze(deepClone(bMeta)),
      colliders: Object.freeze(deepClone(entry.colliders || bMeta.colliders || [])),
    });

    kitsById.set(record.assetId, record);
    if (!linesById.has(lineId)) {
      linesById.set(lineId, []);
    }
    linesById.get(lineId).push(record);
  }

  // Synthesize canonical 3-tier fortification chain `defense_wall_tower` directly from C7 defense kits:
  // T1: c7_town_defense_watchtower_t1 -> T2: c7_town_defense_beacontower_t2 -> T3: c7_town_defense_barbican_t2
  const wt1 = kitsById.get('c7_town_defense_watchtower_t1');
  const wt2 = kitsById.get('c7_town_defense_beacontower_t2');
  const barb2 = kitsById.get('c7_town_defense_barbican_t2');
  if (wt1 && wt2 && barb2) {
    const defT1 = Object.freeze({
      ...wt1,
      upgradeLineId: 'defense_wall_tower',
      tier: 1,
      maxTier: 3,
      prerequisiteId: null,
      storageCapacitySlots: deriveStorageCapacitySlots('defense_wall_tower', 1, wt1),
    });
    const defT2 = Object.freeze({
      ...wt2,
      upgradeLineId: 'defense_wall_tower',
      tier: 2,
      maxTier: 3,
      prerequisiteId: wt1.assetId,
      storageCapacitySlots: deriveStorageCapacitySlots('defense_wall_tower', 2, wt2),
    });
    const defT3 = Object.freeze({
      ...barb2,
      upgradeLineId: 'defense_wall_tower',
      tier: 3,
      maxTier: 3,
      prerequisiteId: wt2.assetId,
      storageCapacitySlots: deriveStorageCapacitySlots('defense_wall_tower', 3, barb2),
      functionalSlots: Math.max(defT2.functionalSlots + 2, barb2.functionalSlots + 1),
    });
    linesById.set('defense_wall_tower', [defT1, defT2, defT3]);
  }

  // Synthesize canonical 3-tier `artisan_housing` (alias bridged with `resident_housing`)
  // T1: c7_town_housing_cottage_t1 -> T2: c7_town_housing_rowhouse_t2 -> T3: c7_town_housing_artisan_court_t3
  const houseT1 = kitsById.get('c7_town_housing_cottage_t1');
  const houseT2 = kitsById.get('c7_town_housing_rowhouse_t2');
  if (houseT1 && houseT2) {
    const h1 = Object.freeze({
      ...houseT1,
      upgradeLineId: 'artisan_housing',
      tier: 1,
      maxTier: 3,
      prerequisiteId: null,
    });
    const h2 = Object.freeze({
      ...houseT2,
      upgradeLineId: 'artisan_housing',
      tier: 2,
      maxTier: 3,
      prerequisiteId: houseT1.assetId,
    });
    const t3Bounds = {
      min: { x: -6.5, y: -2.5, z: -5.0 },
      max: { x: 6.5, y: 10.0, z: 5.0 },
    };
    const h3Meta = {
      buildCostGp: 680,
      timberUnits: 88,
      stoneUnits: 112,
      ironUnits: 32,
      residentBeds: 20,
      jobSlots: 6,
      jobRoleTag: 'artisan_settler',
      defenseRating: 32,
    };
    const h3BuildingMeta = {
      ...deepClone(houseT2.buildingMeta),
      buildingRole: 'territory_housing_artisan_court_t3',
      stories: 3,
      doorClearWidthM: 2.0,
    };
    const h3 = Object.freeze({
      assetId: 'c7_town_housing_artisan_court_t3',
      visualKitId: houseT2.assetId,
      packId: C7_TERRITORY_PACK_ID,
      i18nKey: 'pack.c7.settlement_layouts.c7_town_housing_rowhouse_t2.name',
      nameZh: '工匠合院坊',
      upgradeLineId: 'artisan_housing',
      tier: 3,
      maxTier: 3,
      prerequisiteId: houseT2.assetId,
      ...h3Meta,
      storageCapacitySlots: deriveStorageCapacitySlots('artisan_housing', 3, h3Meta),
      functionalSlots: deriveFunctionalSlots(3, h3Meta, h3BuildingMeta, 3),
      bounds: Object.freeze(t3Bounds),
      assetBounds: houseT2.assetBounds,
      buildingMeta: Object.freeze(h3BuildingMeta),
      colliders: houseT2.colliders,
    });
    kitsById.set(h3.assetId, h3);
    linesById.set('artisan_housing', [h1, h2, h3]);
    linesById.set('resident_housing', [h1, h2, h3]);
  }

  reserveUpgradeFootprints(kitsById, linesById);

  return { kitsById, linesById };
}

const CATALOG = buildTerritoryKitCatalog();

export function getTerritoryBuildingKit(assetId) {
  return CATALOG.kitsById.get(String(assetId || '').trim()) || null;
}

export function getTerritoryUpgradeLine(upgradeLineId) {
  return CATALOG.linesById.get(String(upgradeLineId || '').trim()) || null;
}

export function listTerritoryUpgradeLines() {
  const out = {};
  for (const [lineId, tiers] of CATALOG.linesById.entries()) {
    out[lineId] = tiers;
  }
  return out;
}

/**
 * Computes cumulative materials and gold required to build an asset from scratch up to its tier
 * (used when quoting PortableBlueprint re-siting costs in a new world so Tier 2/3 structures
 * never bypass Tier 1..N cumulative construction costs).
 *
 * @param {string} assetId
 * @param {string} [preferredLineId]
 */
export function computeCumulativeKitCost(assetId, preferredLineId = null) {
  const kit = getTerritoryBuildingKit(assetId);
  if (!kit) {
    return {
      found: false,
      assetId,
      goldGp: 100,
      timberUnits: 20,
      stoneUnits: 10,
      ironUnits: 4,
    };
  }
  const lineId = preferredLineId && CATALOG.linesById.has(preferredLineId) ? preferredLineId : kit.upgradeLineId;
  const line = CATALOG.linesById.get(lineId) || [kit];
  const idx = line.findIndex((item) => item.assetId === kit.assetId);
  const chainSlice = idx >= 0 ? line.slice(0, idx + 1) : [kit];

  let goldGp = 0;
  let timberUnits = 0;
  let stoneUnits = 0;
  let ironUnits = 0;
  for (const step of chainSlice) {
    goldGp += step.buildCostGp;
    timberUnits += step.timberUnits;
    stoneUnits += step.stoneUnits;
    ironUnits += step.ironUnits;
  }
  return {
    found: true,
    assetId: kit.assetId,
    upgradeLineId: lineId,
    tier: kit.tier,
    goldGp,
    timberUnits,
    stoneUnits,
    ironUnits,
  };
}

/**
 * Service managing Tier 1-to-3 territory building construction, progressive upgrades,
 * budget validation, 0.5m grid non-overlap checks, and aggregate settlement statistics.
 */
export class TerritoryUpgradeService {
  /**
   * @param {object} [options]
   * @param {import('./PlotLayoutService.js').PlotLayoutService} [options.plotLayoutService]
   * @param {boolean} [options.enforceManorTierGate=false]
   */
  constructor(options = {}) {
    this.contractVersion = CONTRACT_VERSION;
    this.packId = C7_TERRITORY_PACK_ID;
    this.enforceManorTierGate = options.enforceManorTierGate === true;
    this._nextSeq = 1;

    if (options.plotLayoutService) {
      this.bindPlotLayoutService(options.plotLayoutService);
    }
  }

  /**
   * Wires C7 building metadata and bounds resolvers into a `PlotLayoutService`.
   * @param {import('./PlotLayoutService.js').PlotLayoutService} plotLayoutService
   */
  bindPlotLayoutService(plotLayoutService) {
    if (!plotLayoutService) return;
    plotLayoutService.setBuildingMetaResolver((assetId) => {
      const kit = getTerritoryBuildingKit(assetId);
      return kit ? kit.buildingMeta : null;
    });
    plotLayoutService.setAssetBoundsResolver((assetId, kind) => {
      if (kind === 'building') {
        const kit = getTerritoryBuildingKit(assetId);
        return kit ? kit.assetBounds : null;
      }
      return null;
    });
  }

  getKit(assetId) {
    return getTerritoryBuildingKit(assetId);
  }

  getUpgradeChain(upgradeLineId) {
    return getTerritoryUpgradeLine(upgradeLineId);
  }

  /**
   * Audits monotonic growth of cost, capacity, job slots, functional slots, defense rating,
   * and footprint area across Tier 1 -> Tier 2 -> Tier 3 for an upgrade line.
   *
   * @param {string} upgradeLineId
   */
  verifyUpgradeChainMonotonicity(upgradeLineId) {
    const chain = getTerritoryUpgradeLine(upgradeLineId);
    if (!chain || chain.length === 0) {
      return { ok: false, code: 'UNKNOWN_UPGRADE_LINE', upgradeLineId, violations: ['Line not found'] };
    }
    const violations = [];
    for (let i = 0; i < chain.length; i += 1) {
      const cur = chain[i];
      if (cur.tier !== i + 1) {
        violations.push(`Expected tier ${i + 1} at index ${i}, got ${cur.tier}`);
      }
      if (i === 0 && cur.prerequisiteId !== null) {
        violations.push(`Tier 1 (${cur.assetId}) must have prerequisiteId === null`);
      }
      if (i > 0) {
        const prev = chain[i - 1];
        if (cur.prerequisiteId !== prev.assetId) {
          violations.push(`Tier ${cur.tier} (${cur.assetId}) prerequisiteId "${cur.prerequisiteId}" !== "${prev.assetId}"`);
        }
        if (cur.buildCostGp <= prev.buildCostGp) {
          violations.push(`buildCostGp not strictly increasing: T${prev.tier}=${prev.buildCostGp} -> T${cur.tier}=${cur.buildCostGp}`);
        }
        if (cur.residentBeds < prev.residentBeds) {
          violations.push(`residentBeds regressed: T${prev.tier}=${prev.residentBeds} -> T${cur.tier}=${cur.residentBeds}`);
        }
        if (cur.jobSlots <= prev.jobSlots) {
          violations.push(`jobSlots not strictly increasing: T${prev.tier}=${prev.jobSlots} -> T${cur.tier}=${cur.jobSlots}`);
        }
        if (cur.storageCapacitySlots <= prev.storageCapacitySlots) {
          violations.push(`storageCapacitySlots not strictly increasing on ${upgradeLineId}`);
        }
        if (cur.functionalSlots <= prev.functionalSlots) {
          violations.push(`functionalSlots not strictly increasing on ${upgradeLineId}`);
        }
        if (cur.defenseRating <= prev.defenseRating) {
          violations.push(`defenseRating not strictly increasing on ${upgradeLineId}`);
        }
        const prevArea = prev.footprintM.widthM * prev.footprintM.depthM;
        const curArea = cur.footprintM.widthM * cur.footprintM.depthM;
        if (curArea < prevArea - 1e-6) {
          violations.push(`Footprint area shrank from ${prevArea}m2 to ${curArea}m2`);
        }
      }
    }
    return {
      ok: violations.length === 0,
      upgradeLineId,
      tierCount: chain.length,
      tiers: chain.map((c) => ({
        tier: c.tier,
        assetId: c.assetId,
        nameZh: c.nameZh,
        buildCostGp: c.buildCostGp,
        residentBeds: c.residentBeds,
        jobSlots: c.jobSlots,
        storageCapacitySlots: c.storageCapacitySlots,
        functionalSlots: c.functionalSlots,
        defenseRating: c.defenseRating,
        footprintM: c.footprintM,
      })),
      violations,
    };
  }

  /**
   * Audits all 9 canonical territory upgrade lines at once.
   */
  auditAllCanonicalUpgradeChains() {
    const reports = {};
    let allOk = true;
    for (const lineId of CANONICAL_TERRITORY_UPGRADE_LINE_IDS) {
      const r = this.verifyUpgradeChainMonotonicity(lineId);
      reports[lineId] = r;
      if (!r.ok || r.tierCount < 3) {
        allOk = false;
      }
    }
    return {
      ok: allOk,
      packId: this.packId,
      lineCount: CANONICAL_TERRITORY_UPGRADE_LINE_IDS.length,
      reports,
    };
  }

  _resolveAssetBounds(assetId, kind) {
    if (kind === 'building') {
      const kit = getTerritoryBuildingKit(assetId);
      return kit ? kit.bounds : null;
    }
    return null;
  }

  /**
   * Checks plot bounds containment and 0.5m grid cell non-overlap for a candidate building placement.
   */
  validateBuildingFootprintOnPlot(plotInstance, candidatePlacement, ignorePlacementId = null) {
    const layout = plotInstance?.layout;
    if (!isPlainObject(layout)) {
      return { ok: false, code: 'INVALID_PLOT_LAYOUT', message: 'PlotInstance.layout is missing' };
    }

    const boundsFn = (id, kind) => this._resolveAssetBounds(id, kind);
    const box = computePlacementPlotLocalAabb(candidatePlacement, boundsFn);
    const plotBounds = layout.localBounds;

    if (
      box.min.x < plotBounds.min.x - 1e-5 ||
      box.max.x > plotBounds.max.x + 1e-5 ||
      box.min.z < plotBounds.min.z - 1e-5 ||
      box.max.z > plotBounds.max.z + 1e-5 ||
      box.max.y > plotBounds.max.y + 1e-5
    ) {
      return {
        ok: false,
        code: 'OUT_OF_PLOT_LOCAL_BOUNDS',
        message: 'Building footprint exceeds plot-local boundaries',
        attemptedAabb: box,
        plotLocalBounds: plotBounds,
      };
    }

    const candidateCells = enumeratePlacementGridCells(candidatePlacement, boundsFn);
    const candidateCellSet = new Set(candidateCells.map((c) => formatGridCellKey(c)));

    for (const existing of layout.buildings) {
      if (ignorePlacementId && existing.placementId === ignorePlacementId) continue;
      const existingCells = enumeratePlacementGridCells(existing, boundsFn);
      const overlappingCells = existingCells.filter((c) => candidateCellSet.has(formatGridCellKey(c)));
      if (overlappingCells.length > 0) {
        return {
          ok: false,
          code: 'BUILDING_FOOTPRINT_OVERLAP',
          message: `Building footprint overlaps existing placement "${existing.placementId}" (${existing.assetId}) on ${overlappingCells.length} half-meter cell(s)`,
          collidingPlacementId: existing.placementId,
          collidingAssetId: existing.assetId,
          overlappingCells,
        };
      }
    }

    return {
      ok: true,
      plotLocalAabb: box,
      occupiedCells: candidateCells,
    };
  }

  _checkAndComputeBudgetDelta(kit, budget) {
    if (!isPlainObject(budget)) {
      return {
        ok: false,
        code: 'MISSING_BUDGET_WALLET',
        message: 'Construction requires a budget object { goldGp, timberUnits, stoneUnits, ironUnits }',
      };
    }
    const goldGp = Number(budget.goldGp ?? 0);
    const timberUnits = Number(budget.timberUnits ?? 0);
    const stoneUnits = Number(budget.stoneUnits ?? 0);
    const ironUnits = Number(budget.ironUnits ?? 0);

    if (goldGp < kit.buildCostGp) {
      return {
        ok: false,
        code: 'INSUFFICIENT_GOLD_BUDGET',
        message: `Requires ${kit.buildCostGp} GP, available ${goldGp} GP`,
        required: { goldGp: kit.buildCostGp },
        available: { goldGp },
      };
    }

    const missingMaterials = {};
    if (timberUnits < kit.timberUnits) missingMaterials.timberUnits = kit.timberUnits - timberUnits;
    if (stoneUnits < kit.stoneUnits) missingMaterials.stoneUnits = kit.stoneUnits - stoneUnits;
    if (ironUnits < kit.ironUnits) missingMaterials.ironUnits = kit.ironUnits - ironUnits;

    if (Object.keys(missingMaterials).length > 0) {
      return {
        ok: false,
        code: 'INSUFFICIENT_CONSTRUCTION_MATERIALS',
        message: `Insufficient construction materials for ${kit.assetId}`,
        required: {
          timberUnits: kit.timberUnits,
          stoneUnits: kit.stoneUnits,
          ironUnits: kit.ironUnits,
        },
        missing: missingMaterials,
      };
    }

    return {
      ok: true,
      cost: {
        goldGp: kit.buildCostGp,
        timberUnits: kit.timberUnits,
        stoneUnits: kit.stoneUnits,
        ironUnits: kit.ironUnits,
      },
    };
  }

  _deductBudgetInPlace(budget, cost) {
    budget.goldGp = Number(budget.goldGp) - cost.goldGp;
    budget.timberUnits = Number(budget.timberUnits) - cost.timberUnits;
    budget.stoneUnits = Number(budget.stoneUnits) - cost.stoneUnits;
    budget.ironUnits = Number(budget.ironUnits) - cost.ironUnits;
  }

  _getHighestManorTierOnPlot(plotInstance) {
    let maxManor = 0;
    for (const b of plotInstance?.layout?.buildings || []) {
      const kit = getTerritoryBuildingKit(b.assetId);
      if (kit && kit.upgradeLineId === 'lord_manor') {
        maxManor = Math.max(maxManor, kit.tier);
      }
    }
    return maxManor;
  }

  /**
   * Places a new Tier-1 territory building onto `plotInstance.layout.buildings`.
   * Rejects direct Tier-2 or Tier-3 placement so progression strictly follows 1 -> 2 -> 3.
   *
   * @param {import('../../contracts/Plot.js').PlotInstance} plotInstance
   * @param {object} request
   * @param {string} [request.upgradeLineId]
   * @param {string} [request.assetId]
   * @param {string} [request.placementId]
   * @param {{ x: number, y?: number, z: number }} request.localPos
   * @param {number} [request.localYawRad=0]
   * @param {number} [request.floorId=0]
   * @param {{ goldGp: number, timberUnits: number, stoneUnits: number, ironUnits: number }} request.budget
   * @param {object} [request.dyeChannels]
   * @param {string} [request.materialSchemeId]
   */
  constructBuilding(plotInstance, request = {}) {
    let kit = null;
    if (request.upgradeLineId) {
      const chain = getTerritoryUpgradeLine(request.upgradeLineId);
      if (!chain || chain.length === 0) {
        return { ok: false, code: 'UNKNOWN_UPGRADE_LINE', upgradeLineId: request.upgradeLineId };
      }
      if (request.assetId) {
        kit = chain.find((c) => c.assetId === request.assetId) || getTerritoryBuildingKit(request.assetId);
      } else {
        kit = chain[0];
      }
    } else if (request.assetId) {
      kit = getTerritoryBuildingKit(request.assetId);
    }

    if (!kit) {
      return { ok: false, code: 'UNKNOWN_BUILDING_KIT', assetId: request.assetId || null };
    }

    if (kit.tier > 1 || kit.prerequisiteId !== null) {
      return {
        ok: false,
        code: 'TIER_REQUIRES_PROGRESSIVE_UPGRADE',
        message: `Cannot directly place Tier ${kit.tier} "${kit.assetId}"; construct Tier 1 first and upgrade progressively`,
        requiredPrerequisiteId: kit.prerequisiteId,
      };
    }

    const budgetCheck = this._checkAndComputeBudgetDelta(kit, request.budget);
    if (!budgetCheck.ok) return budgetCheck;

    const lx = snapPlotLocalMeters(request.localPos?.x ?? 0);
    const ly = Number(request.localPos?.y ?? 0) || 0;
    const lz = snapPlotLocalMeters(request.localPos?.z ?? 0);
    const placementId =
      typeof request.placementId === 'string' && request.placementId.trim()
        ? request.placementId.trim()
        : `bldg_${this._nextSeq++}_${kit.upgradeLineId}`;

    const candidate = normalizePlotLocalPlacement(
      {
        placementId,
        assetId: kit.assetId,
        kind: 'building',
        objectVersion: 1,
        dyeChannels: request.dyeChannels,
        materialSchemeId: request.materialSchemeId,
        colliders: kit.colliders,
        transform: {
          localPos: { x: lx, y: ly, z: lz },
          localYawRad: Number(request.localYawRad ?? 0),
          floorId: Number.isInteger(request.floorId) ? request.floorId : 0,
          gridX: metersToGridIndex(lx, PLOT_GRID_SIZE_M),
          gridZ: metersToGridIndex(lz, PLOT_GRID_SIZE_M),
        },
      },
      'building'
    );

    const footprintCheck = this.validateBuildingFootprintOnPlot(plotInstance, candidate, null);
    if (!footprintCheck.ok) return footprintCheck;

    const nextLayout = {
      ...plotInstance.layout,
      plotRevision: plotInstance.layout.plotRevision + 1,
      buildings: [...plotInstance.layout.buildings, candidate],
    };
    const docValid = validatePlotLocalDocument(nextLayout, 'plotInstance.layout');
    if (!docValid.ok) {
      return {
        ok: false,
        code: 'PLOT_DOCUMENT_VALIDATION_FAILED',
        errors: docValid.errors,
      };
    }

    this._deductBudgetInPlace(request.budget, budgetCheck.cost);
    plotInstance.layout = nextLayout;

    return {
      ok: true,
      placement: candidate,
      kit,
      tier: kit.tier,
      costDeducted: budgetCheck.cost,
      occupiedCellCount: footprintCheck.occupiedCells.length,
      plotRevision: nextLayout.plotRevision,
      territoryStats: this.computePlotTerritoryStats(plotInstance),
    };
  }

  /**
   * Progressively upgrades an existing building placement by exactly +1 tier (`1 -> 2` or `2 -> 3`),
   * checking prerequisite tier, manor cap (when configured), expanded footprint non-overlap,
   * and gold/material budgets.
   *
   * @param {import('../../contracts/Plot.js').PlotInstance} plotInstance
   * @param {object} request
   * @param {string} request.placementId
   * @param {string} [request.upgradeLineId] Optional explicit line override (e.g. 'defense_wall_tower' or 'artisan_housing')
   * @param {number} [request.targetTier] Optional explicit target tier (must equal currentTier + 1)
   * @param {{ goldGp: number, timberUnits: number, stoneUnits: number, ironUnits: number }} request.budget
   * @param {boolean} [request.enforceManorTierGate]
   */
  upgradeBuilding(plotInstance, request = {}) {
    const placementId = String(request.placementId || '').trim();
    const idx = (plotInstance?.layout?.buildings || []).findIndex((b) => b.placementId === placementId);
    if (idx < 0) {
      return { ok: false, code: 'BUILDING_PLACEMENT_NOT_FOUND', placementId };
    }

    const existing = plotInstance.layout.buildings[idx];
    const currentKit = getTerritoryBuildingKit(existing.assetId);
    if (!currentKit) {
      return { ok: false, code: 'UNKNOWN_CURRENT_BUILDING_KIT', assetId: existing.assetId };
    }

    const lineId =
      request.upgradeLineId && CATALOG.linesById.has(request.upgradeLineId)
        ? request.upgradeLineId
        : currentKit.upgradeLineId === 'watch_tower' && CATALOG.linesById.has('defense_wall_tower')
          ? 'defense_wall_tower'
          : currentKit.upgradeLineId === 'resident_housing' && CATALOG.linesById.has('artisan_housing')
            ? 'artisan_housing'
            : currentKit.upgradeLineId;

    const chain = getTerritoryUpgradeLine(lineId);
    if (!chain) {
      return { ok: false, code: 'UNKNOWN_UPGRADE_LINE', upgradeLineId: lineId };
    }

    const currentStepIdx = chain.findIndex((c) => c.assetId === existing.assetId);
    const currentTier = currentStepIdx >= 0 ? chain[currentStepIdx].tier : currentKit.tier;

    if (request.targetTier !== undefined && Number(request.targetTier) !== currentTier + 1) {
      if (Number(request.targetTier) <= currentTier) {
        return {
          ok: false,
          code: 'INVALID_DOWNGRADE_OR_SAME_TIER',
          currentTier,
          attemptedTier: request.targetTier,
        };
      }
      return {
        ok: false,
        code: 'UPGRADE_PREREQUISITE_TIER_MISSING',
        message: `Cannot skip from Tier ${currentTier} directly to Tier ${request.targetTier}; Tier ${currentTier + 1} is required first`,
        currentTier,
        attemptedTier: request.targetTier,
      };
    }

    const nextKit = chain.find((c) => c.tier === currentTier + 1) || null;
    if (!nextKit) {
      return {
        ok: false,
        code: 'ALREADY_AT_MAX_TIER',
        currentTier,
        maxTier: chain[chain.length - 1]?.tier ?? currentTier,
      };
    }

    if (nextKit.prerequisiteId && nextKit.prerequisiteId !== existing.assetId) {
      return {
        ok: false,
        code: 'UPGRADE_PREREQUISITE_MISMATCH',
        expectedPrerequisiteId: nextKit.prerequisiteId,
        actualAssetId: existing.assetId,
      };
    }

    const checkManorCap =
      request.enforceManorTierGate !== undefined
        ? Boolean(request.enforceManorTierGate)
        : this.enforceManorTierGate;
    if (checkManorCap && lineId !== 'lord_manor') {
      const manorTier = this._getHighestManorTierOnPlot(plotInstance);
      if (manorTier < nextKit.tier) {
        return {
          ok: false,
          code: 'MANOR_TIER_CAP_REQUIRED',
          message: `Upgrading ${lineId} to Tier ${nextKit.tier} requires a Tier ${nextKit.tier} Lord Manor on the plot (current: ${manorTier})`,
          requiredManorTier: nextKit.tier,
          currentManorTier: manorTier,
        };
      }
    }

    const budgetCheck = this._checkAndComputeBudgetDelta(nextKit, request.budget);
    if (!budgetCheck.ok) return budgetCheck;

    const upgradedPlacement = normalizePlotLocalPlacement(
      {
        ...existing,
        assetId: nextKit.assetId,
        objectVersion: existing.objectVersion + 1,
        colliders: nextKit.colliders,
      },
      'building'
    );

    const footprintCheck = this.validateBuildingFootprintOnPlot(
      plotInstance,
      upgradedPlacement,
      existing.placementId
    );
    if (!footprintCheck.ok) return footprintCheck;

    const nextBuildings = [...plotInstance.layout.buildings];
    nextBuildings[idx] = upgradedPlacement;
    const nextLayout = {
      ...plotInstance.layout,
      plotRevision: plotInstance.layout.plotRevision + 1,
      buildings: nextBuildings,
    };

    const docValid = validatePlotLocalDocument(nextLayout, 'plotInstance.layout');
    if (!docValid.ok) {
      return {
        ok: false,
        code: 'PLOT_DOCUMENT_VALIDATION_FAILED',
        errors: docValid.errors,
      };
    }

    this._deductBudgetInPlace(request.budget, budgetCheck.cost);
    plotInstance.layout = nextLayout;

    return {
      ok: true,
      previousAssetId: existing.assetId,
      previousTier: currentTier,
      newAssetId: nextKit.assetId,
      newTier: nextKit.tier,
      placement: upgradedPlacement,
      kit: nextKit,
      costDeducted: budgetCheck.cost,
      capacityDelta: {
        residentBedsDelta: nextKit.residentBeds - currentKit.residentBeds,
        jobSlotsDelta: nextKit.jobSlots - currentKit.jobSlots,
        storageCapacityDelta: nextKit.storageCapacitySlots - currentKit.storageCapacitySlots,
        functionalSlotsDelta: nextKit.functionalSlots - currentKit.functionalSlots,
        defenseRatingDelta: nextKit.defenseRating - currentKit.defenseRating,
      },
      plotRevision: nextLayout.plotRevision,
      territoryStats: this.computePlotTerritoryStats(plotInstance),
    };
  }

  /**
   * Computes aggregate settlement capacities, functional slots, and overall prosperity tier (1-3)
   * across all placed buildings on a `PlotInstance`.
   *
   * @param {import('../../contracts/Plot.js').PlotInstance} plotInstance
   */
  computePlotTerritoryStats(plotInstance) {
    let totalResidentBeds = 0;
    let totalJobSlots = 0;
    let totalStorageCapacitySlots = 0;
    let totalFunctionalSlots = 0;
    let totalDefenseRating = 0;
    let highestBuildingTier = 0;
    let manorTier = 0;

    for (const b of plotInstance?.layout?.buildings || []) {
      const kit = getTerritoryBuildingKit(b.assetId);
      if (!kit) continue;
      totalResidentBeds += kit.residentBeds;
      totalJobSlots += kit.jobSlots;
      totalStorageCapacitySlots += kit.storageCapacitySlots;
      totalFunctionalSlots += kit.functionalSlots;
      totalDefenseRating += kit.defenseRating;
      highestBuildingTier = Math.max(highestBuildingTier, kit.tier);
      if (kit.upgradeLineId === 'lord_manor') {
        manorTier = Math.max(manorTier, kit.tier);
      }
    }

    const settlementTier = manorTier > 0 ? manorTier : Math.max(1, highestBuildingTier || 1);

    return {
      buildingCount: (plotInstance?.layout?.buildings || []).length,
      manorTier,
      highestBuildingTier,
      settlementTier,
      totalResidentBeds,
      totalJobSlots,
      totalStorageCapacitySlots,
      totalFunctionalSlots,
      totalDefenseRating,
    };
  }
}

export function createTerritoryUpgradeService(options = {}) {
  return new TerritoryUpgradeService(options);
}
