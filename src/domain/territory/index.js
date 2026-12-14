/**
 * @file src/domain/territory/index.js
 * Public ESM barrel for Wave 8 Track B (W8-B6-06):
 * Plot-local territory layouts, Tier 1-to-3 C7 town building upgrades,
 * 5-level ACL + 5s cell-lease co-op visit sessions, and portable blueprints.
 *
 * Strict hygiene: 0 Unicode Emoji, 0 spaced middle-dots.
 */

export {
  PLOT_SCHEMA_VERSION,
  PLOT_COORDINATE_SPACE,
  PLOT_GRID_SIZE_M,
  PlotLayoutService,
  createPlotLayoutService,
  createPlotLayoutDocument,
  createPlotInstance,
  normalizePlotLocalPlacement,
  plotLocalToWorldTransform,
  worldToPlotLocalTransform,
  buildRigidYMatrix4,
  multiplyMat4,
  yawRadToQuat,
  rotateVec3AroundY,
  transformAabbByRigidY,
  resolvePlacementAssetLocalBounds,
  computePlacementPlotLocalAabb,
  enumeratePlacementGridCells,
  formatGridCellKey,
  snapPlotLocalMeters,
  metersToGridIndex,
  gridIndexToMeters,
  normalizeAngleRad,
  degToRad,
  radToDeg,
} from './PlotLayoutService.js';

export {
  TERRITORY_BUILDING_PACK_ID,
  CANONICAL_TERRITORY_UPGRADE_LINE_IDS,
  TerritoryUpgradeService,
  createTerritoryUpgradeService,
  getTerritoryBuildingKit,
  getTerritoryUpgradeLine,
  listTerritoryUpgradeLines,
  computeCumulativeKitCost,
} from './TerritoryUpgradeService.js';

export {
  DEFAULT_CELL_LEASE_TTL_MS,
  MAX_CELL_LEASE_TTL_MS,
  TERRITORY_PERMISSION_LEVELS,
  EstateVisitCoordinator,
  createEstateVisitCoordinator,
  normalizePermissionLevel,
  expandPermissionTier,
} from './EstateVisitCoordinator.js';

export {
  LIVE_ASSET_STRIP_KEYS,
  PortableBlueprintService,
  createPortableBlueprintService,
  validatePortableBlueprint,
  computeRequiredFootprintCells,
} from './PortableBlueprintService.js';
