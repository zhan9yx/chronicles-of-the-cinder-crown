/**
 * @file src/domain/territory/PlotLayoutService.js
 * Wave 8 Track B (W8-B6-06): Plot-local coordinate transforms, PlotLayoutDocument
 * and PlotInstance lifecycle, world-space doorway/support-surface/collider derivation,
 * and bidirectional 0.5m grid bridge with LeasablePremisesAndShopkeeping3D.
 *
 * Invariants:
 * - Every building and furnishing inside PlotLayoutDocument uses strictly plot-local
 *   relative coordinates (coordinateSpace = 'plot_local', gridSizeM = 0.5).
 * - World transforms are derived exclusively via:
 *     worldTransform = plotTransform x localTransform
 * - Permanent PlotInstance stays bound to its owning WorldId.
 * - Strict hygiene: 0 Unicode Emoji, 0 spaced middle-dots.
 */

import {
  CONTRACT_VERSION,
  PLOT_PLACEMENT_KINDS,
  validateIdentityId,
  validatePlotLocalDocument,
} from '../../contracts/validators.js';
import {
  assertValidIdentityId,
  createPlotId,
  isValidIdentityId,
} from '../../core/IdentityIds.js';
import {
  PREMISES_GRID_CELL_M,
  normalizeFurnishingRotationDeg,
  resolvePremisesFurnishingArchetype,
  snapToHalfMeterGrid,
} from '../../systems/LeasablePremisesAndShopkeeping3D.js';

export const PLOT_SCHEMA_VERSION = 1;
export const PLOT_COORDINATE_SPACE = 'plot_local';
export const PLOT_GRID_SIZE_M = PREMISES_GRID_CELL_M; // 0.5m canonical grid

const TWO_PI = Math.PI * 2;
const ROUND_PRECISION = 1e6;

const FORBIDDEN_WORLD_COORD_KEYS = Object.freeze([
  'worldOrigin',
  'worldPos',
  'worldPosition',
  'worldTransform',
  'worldX',
  'worldY',
  'worldZ',
  'spawnWorldPos',
]);

function round6(n) {
  const num = Number(n) || 0;
  const rounded = Math.round(num * ROUND_PRECISION) / ROUND_PRECISION;
  return Object.is(rounded, -0) ? 0 : rounded;
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function deepCloneClean(value) {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map((item) => deepCloneClean(item));
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    if (FORBIDDEN_WORLD_COORD_KEYS.includes(k)) continue;
    if (v !== undefined && typeof v !== 'function' && typeof v !== 'symbol') {
      out[k] = deepCloneClean(v);
    }
  }
  return out;
}

/**
 * Normalizes an angle in radians into (-PI, PI].
 * @param {number} rad
 * @returns {number}
 */
export function normalizeAngleRad(rad) {
  const raw = Number(rad) || 0;
  let a = raw % TWO_PI;
  if (a <= -Math.PI) a += TWO_PI;
  if (a > Math.PI) a -= TWO_PI;
  return Object.is(a, -0) ? 0 : a;
}

export function degToRad(deg) {
  return ((Number(deg) || 0) * Math.PI) / 180;
}

export function radToDeg(rad) {
  return ((Number(rad) || 0) * 180) / Math.PI;
}

/**
 * Snaps a meter coordinate to the canonical 0.5m plot grid.
 * @param {number} coordM
 * @returns {number}
 */
export function snapPlotLocalMeters(coordM) {
  return snapToHalfMeterGrid(Number(coordM) || 0);
}

/**
 * Converts a plot-local meter coordinate into an integer 0.5m grid cell index.
 * @param {number} coordM
 * @param {number} [gridSizeM=0.5]
 * @returns {number}
 */
export function metersToGridIndex(coordM, gridSizeM = PLOT_GRID_SIZE_M) {
  const step = Number(gridSizeM) > 0 ? Number(gridSizeM) : PLOT_GRID_SIZE_M;
  const idx = Math.round((Number(coordM) || 0) / step);
  return Object.is(idx, -0) ? 0 : idx;
}

/**
 * Converts an integer 0.5m grid cell index back to plot-local meters.
 * @param {number} gridIndex
 * @param {number} [gridSizeM=0.5]
 * @returns {number}
 */
export function gridIndexToMeters(gridIndex, gridSizeM = PLOT_GRID_SIZE_M) {
  const step = Number(gridSizeM) > 0 ? Number(gridSizeM) : PLOT_GRID_SIZE_M;
  return round6((Number(gridIndex) || 0) * step);
}

/**
 * Builds a column-major 4x4 affine transform matrix (Three.js Matrix4.elements layout)
 * for a translation + Y-axis yaw rotation + uniform scale.
 *
 * Right-handed +Y up convention:
 *   x' = origin.x + scale * ( x * cos(yaw) + z * sin(yaw))
 *   y' = origin.y + scale * y
 *   z' = origin.z + scale * (-x * sin(yaw) + z * cos(yaw))
 *
 * @param {{ x: number, y: number, z: number }} origin
 * @param {number} [yawRad=0]
 * @param {number} [scale=1]
 * @returns {number[]} 16-element column-major Mat4Tuple
 */
export function buildRigidYMatrix4(origin = { x: 0, y: 0, z: 0 }, yawRad = 0, scale = 1) {
  const s = Number.isFinite(scale) && scale > 0 ? scale : 1;
  const c = Math.cos(Number(yawRad) || 0);
  const sn = Math.sin(Number(yawRad) || 0);
  const ox = Number(origin?.x) || 0;
  const oy = Number(origin?.y) || 0;
  const oz = Number(origin?.z) || 0;
  return [
    round6(s * c), 0, round6(-s * sn), 0,
    0, round6(s), 0, 0,
    round6(s * sn), 0, round6(s * c), 0,
    round6(ox), round6(oy), round6(oz), 1,
  ];
}

/**
 * Multiplies two column-major 4x4 matrices: out = A x B.
 * @param {readonly number[]} a
 * @param {readonly number[]} b
 * @returns {number[]}
 */
export function multiplyMat4(a, b) {
  const out = new Array(16).fill(0);
  for (let col = 0; col < 4; col += 1) {
    for (let row = 0; row < 4; row += 1) {
      let sum = 0;
      for (let k = 0; k < 4; k += 1) {
        sum += a[k * 4 + row] * b[col * 4 + k];
      }
      out[col * 4 + row] = round6(sum);
    }
  }
  return out;
}

/**
 * Converts a Y-axis yaw angle in radians into a unit quaternion.
 * @param {number} yawRad
 * @returns {{ x: number, y: number, z: number, w: number }}
 */
export function yawRadToQuat(yawRad) {
  const half = (Number(yawRad) || 0) * 0.5;
  return {
    x: 0,
    y: round6(Math.sin(half)),
    z: 0,
    w: round6(Math.cos(half)),
  };
}

/**
 * Forward transform: worldTransform = plotTransform x localTransform.
 *
 * @param {{ origin: { x: number, y: number, z: number }, yawRad: number }} plotAnchor
 * @param {import('../../contracts/Plot.js').PlotLocalTransform} localTransform
 */
export function plotLocalToWorldTransform(plotAnchor, localTransform) {
  const origin = plotAnchor?.origin || { x: 0, y: 0, z: 0 };
  const plotYaw = Number(plotAnchor?.yawRad) || 0;
  const localPos = localTransform?.localPos || { x: 0, y: 0, z: 0 };
  const localYaw = Number(localTransform?.localYawRad) || 0;
  const scale = Number.isFinite(localTransform?.scale) && localTransform.scale > 0 ? localTransform.scale : 1;

  const c = Math.cos(plotYaw);
  const s = Math.sin(plotYaw);
  const lx = Number(localPos.x) || 0;
  const ly = Number(localPos.y) || 0;
  const lz = Number(localPos.z) || 0;

  const worldPos = {
    x: round6((Number(origin.x) || 0) + lx * c + lz * s),
    y: round6((Number(origin.y) || 0) + ly),
    z: round6((Number(origin.z) || 0) + (-lx * s + lz * c)),
  };
  const worldYawRad = round6(normalizeAngleRad(plotYaw + localYaw));
  const plotMat = buildRigidYMatrix4(origin, plotYaw, 1);
  const localMat = buildRigidYMatrix4(localPos, localYaw, scale);
  const matrix4 = multiplyMat4(plotMat, localMat);

  return {
    worldPos,
    worldYawRad,
    orientation: yawRadToQuat(worldYawRad),
    floorId: Number.isInteger(localTransform?.floorId) ? localTransform.floorId : 0,
    scale,
    matrix4,
  };
}

/**
 * Inverse transform: localTransform = plotTransform^-1 x worldTransform.
 *
 * @param {{ origin: { x: number, y: number, z: number }, yawRad: number }} plotAnchor
 * @param {{ worldPos: { x: number, y: number, z: number }, worldYawRad?: number, floorId?: number, scale?: number }} worldSpec
 * @param {object} [options]
 * @param {boolean} [options.snapToGrid=false]
 * @returns {import('../../contracts/Plot.js').PlotLocalTransform}
 */
export function worldToPlotLocalTransform(plotAnchor, worldSpec, options = {}) {
  const origin = plotAnchor?.origin || { x: 0, y: 0, z: 0 };
  const plotYaw = Number(plotAnchor?.yawRad) || 0;
  const wp = worldSpec?.worldPos || worldSpec?.position || { x: 0, y: 0, z: 0 };
  const worldYaw = Number(worldSpec?.worldYawRad ?? worldSpec?.yawRad ?? 0) || 0;

  const dx = (Number(wp.x) || 0) - (Number(origin.x) || 0);
  const dy = (Number(wp.y) || 0) - (Number(origin.y) || 0);
  const dz = (Number(wp.z) || 0) - (Number(origin.z) || 0);

  const c = Math.cos(plotYaw);
  const s = Math.sin(plotYaw);

  const rawLx = dx * c - dz * s;
  const rawLz = dx * s + dz * c;
  const lx = options.snapToGrid === true ? snapPlotLocalMeters(rawLx) : round6(rawLx);
  const ly = round6(dy);
  const lz = options.snapToGrid === true ? snapPlotLocalMeters(rawLz) : round6(rawLz);
  const localYawRad = round6(normalizeAngleRad(worldYaw - plotYaw));
  const floorId = Number.isInteger(worldSpec?.floorId) ? worldSpec.floorId : 0;
  const scale = Number.isFinite(worldSpec?.scale) && worldSpec.scale > 0 ? worldSpec.scale : 1;

  const result = {
    localPos: { x: lx, y: ly, z: lz },
    localYawRad,
    floorId,
    gridX: metersToGridIndex(lx, PLOT_GRID_SIZE_M),
    gridZ: metersToGridIndex(lz, PLOT_GRID_SIZE_M),
  };
  if (scale !== 1) {
    result.scale = scale;
  }
  return result;
}

/**
 * Rotates a local vector offset (without plot origin translation) by yawRad around +Y.
 * @param {{ x: number, y: number, z: number }} vec
 * @param {number} yawRad
 * @param {number} [scale=1]
 */
export function rotateVec3AroundY(vec, yawRad, scale = 1) {
  const c = Math.cos(Number(yawRad) || 0);
  const s = Math.sin(Number(yawRad) || 0);
  const k = Number.isFinite(scale) && scale > 0 ? scale : 1;
  const vx = (Number(vec?.x) || 0) * k;
  const vy = (Number(vec?.y) || 0) * k;
  const vz = (Number(vec?.z) || 0) * k;
  return {
    x: round6(vx * c + vz * s),
    y: round6(vy),
    z: round6(-vx * s + vz * c),
  };
}

/**
 * Computes the axis-aligned bounding box of a local AABB after applying localTransform
 * inside plot-local space (or world space when anchor is provided).
 *
 * @param {{ min: { x: number, y: number, z: number }, max: { x: number, y: number, z: number } }} localBox
 * @param {{ x: number, y: number, z: number }} translation
 * @param {number} yawRad
 * @param {number} [scale=1]
 */
export function transformAabbByRigidY(localBox, translation, yawRad = 0, scale = 1) {
  const min = localBox?.min || { x: -0.25, y: 0, z: -0.25 };
  const max = localBox?.max || { x: 0.25, y: 1, z: 0.25 };
  const corners = [
    { x: min.x, y: min.y, z: min.z },
    { x: max.x, y: min.y, z: min.z },
    { x: min.x, y: min.y, z: max.z },
    { x: max.x, y: min.y, z: max.z },
    { x: min.x, y: max.y, z: min.z },
    { x: max.x, y: max.y, z: min.z },
    { x: min.x, y: max.y, z: max.z },
    { x: max.x, y: max.y, z: max.z },
  ];

  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  const tx = Number(translation?.x) || 0;
  const ty = Number(translation?.y) || 0;
  const tz = Number(translation?.z) || 0;

  for (const pt of corners) {
    const rot = rotateVec3AroundY(pt, yawRad, scale);
    const wx = tx + rot.x;
    const wy = ty + rot.y;
    const wz = tz + rot.z;
    if (wx < minX) minX = wx;
    if (wy < minY) minY = wy;
    if (wz < minZ) minZ = wz;
    if (wx > maxX) maxX = wx;
    if (wy > maxY) maxY = wy;
    if (wz > maxZ) maxZ = wz;
  }

  return {
    min: { x: round6(minX), y: round6(minY), z: round6(minZ) },
    max: { x: round6(maxX), y: round6(maxY), z: round6(maxZ) },
  };
}

/**
 * Resolves the asset-local AABB for a placement (from explicit colliders, catalog lookup,
 * or default 0.5m x 0.5m footprint centered on localPos).
 *
 * @param {import('../../contracts/Plot.js').PlotLocalPlacement} placement
 * @param {Function} [resolveAssetBoundsFn]
 * @returns {{ min: { x: number, y: number, z: number }, max: { x: number, y: number, z: number } }}
 */
export function resolvePlacementAssetLocalBounds(placement, resolveAssetBoundsFn = null) {
  if (typeof resolveAssetBoundsFn === 'function') {
    const custom = resolveAssetBoundsFn(placement.assetId, placement.kind);
    if (custom && isPlainObject(custom.min) && isPlainObject(custom.max)) {
      return custom;
    }
  }

  if (placement?.kind === 'furnishing') {
    const furnArch = resolvePremisesFurnishingArchetype(placement.assetId);
    if (furnArch?.footprintM) {
      const hw = furnArch.footprintM.widthM * 0.5;
      const hd = furnArch.footprintM.depthM * 0.5;
      const h = furnArch.footprintM.heightM || 1.0;
      return {
        min: { x: -hw, y: 0, z: -hd },
        max: { x: hw, y: h, z: hd },
      };
    }
  }

  if (Array.isArray(placement?.colliders) && placement.colliders.length > 0) {
    let minX = Infinity;
    let minY = Infinity;
    let minZ = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let maxZ = -Infinity;
    let found = false;
    for (const col of placement.colliders) {
      if (col?.kind === 'aabb' && isPlainObject(col.bounds?.min) && isPlainObject(col.bounds?.max)) {
        found = true;
        minX = Math.min(minX, col.bounds.min.x);
        minY = Math.min(minY, col.bounds.min.y);
        minZ = Math.min(minZ, col.bounds.min.z);
        maxX = Math.max(maxX, col.bounds.max.x);
        maxY = Math.max(maxY, col.bounds.max.y);
        maxZ = Math.max(maxZ, col.bounds.max.z);
      }
    }
    if (found) {
      return {
        min: { x: minX, y: minY, z: minZ },
        max: { x: maxX, y: maxY, z: maxZ },
      };
    }
  }

  return {
    min: { x: -0.25, y: 0, z: -0.25 },
    max: { x: 0.25, y: 1.0, z: 0.25 },
  };
}

/**
 * Computes the plot-local AABB of a placed object (`placement.transform` applied to asset bounds).
 *
 * @param {import('../../contracts/Plot.js').PlotLocalPlacement} placement
 * @param {Function} [resolveAssetBoundsFn]
 */
export function computePlacementPlotLocalAabb(placement, resolveAssetBoundsFn = null) {
  const assetBounds = resolvePlacementAssetLocalBounds(placement, resolveAssetBoundsFn);
  const tf = placement?.transform || {
    localPos: { x: 0, y: 0, z: 0 },
    localYawRad: 0,
    floorId: 0,
    gridX: 0,
    gridZ: 0,
  };
  const scale = Number.isFinite(tf.scale) && tf.scale > 0 ? tf.scale : 1;
  return transformAabbByRigidY(assetBounds, tf.localPos, tf.localYawRad, scale);
}

/**
 * Enumerates all 0.5m grid cells `{ gridX, gridZ, floorId }` occupied by a placement
 * in plot-local space.
 *
 * @param {import('../../contracts/Plot.js').PlotLocalPlacement} placement
 * @param {Function} [resolveAssetBoundsFn]
 * @returns {import('../../contracts/Plot.js').PlotGridCellCoord[]}
 */
export function enumeratePlacementGridCells(placement, resolveAssetBoundsFn = null) {
  const box = computePlacementPlotLocalAabb(placement, resolveAssetBoundsFn);
  const floorId = Number.isInteger(placement?.transform?.floorId) ? placement.transform.floorId : 0;
  const eps = 1e-5;
  const cMinX = Math.floor((box.min.x + eps) / PLOT_GRID_SIZE_M);
  const cMaxX = Math.ceil((box.max.x - eps) / PLOT_GRID_SIZE_M);
  const cMinZ = Math.floor((box.min.z + eps) / PLOT_GRID_SIZE_M);
  const cMaxZ = Math.ceil((box.max.z - eps) / PLOT_GRID_SIZE_M);

  const cells = [];
  if (cMaxX <= cMinX || cMaxZ <= cMinZ) {
    cells.push({
      gridX: Number.isInteger(placement?.transform?.gridX)
        ? placement.transform.gridX
        : metersToGridIndex(placement?.transform?.localPos?.x ?? 0),
      gridZ: Number.isInteger(placement?.transform?.gridZ)
        ? placement.transform.gridZ
        : metersToGridIndex(placement?.transform?.localPos?.z ?? 0),
      floorId,
    });
    return cells;
  }

  for (let gx = cMinX; gx < cMaxX; gx += 1) {
    for (let gz = cMinZ; gz < cMaxZ; gz += 1) {
      cells.push({
        gridX: Object.is(gx, -0) ? 0 : gx,
        gridZ: Object.is(gz, -0) ? 0 : gz,
        floorId,
      });
    }
  }
  return cells;
}

export function formatGridCellKey(cell) {
  const floorId = Number.isInteger(cell?.floorId) ? cell.floorId : 0;
  return `${floorId}:${Number(cell?.gridX) || 0}:${Number(cell?.gridZ) || 0}`;
}

/**
 * Normalizes and sanitizes a `PlotLocalPlacement` ensuring zero hardcoded world coordinates
 * and canonical integer grid indices.
 *
 * @param {object} raw
 * @param {'building' | 'furnishing' | 'fixture' | 'signage' | 'landscape'} [defaultKind='furnishing']
 * @returns {import('../../contracts/Plot.js').PlotLocalPlacement}
 */
export function normalizePlotLocalPlacement(raw, defaultKind = 'furnishing') {
  if (!isPlainObject(raw)) {
    throw new TypeError('PlotLocalPlacement must be a plain object');
  }
  const placementId = String(raw.placementId || '').trim();
  const assetId = String(raw.assetId || raw.archetypeId || '').trim();
  if (!placementId || !assetId) {
    throw new TypeError('PlotLocalPlacement requires non-empty placementId and assetId');
  }
  const kind = PLOT_PLACEMENT_KINDS.includes(raw.kind) ? raw.kind : defaultKind;
  const rawTf = isPlainObject(raw.transform) ? raw.transform : {};
  const lx = round6(Number(rawTf.localPos?.x ?? raw.localX ?? 0));
  const ly = round6(Number(rawTf.localPos?.y ?? raw.localY ?? 0));
  const lz = round6(Number(rawTf.localPos?.z ?? raw.localZ ?? 0));
  const localYawRad = round6(
    normalizeAngleRad(
      rawTf.localYawRad !== undefined
        ? Number(rawTf.localYawRad)
        : degToRad(Number(raw.rotationDeg ?? 0))
    )
  );
  const floorId = Number.isInteger(rawTf.floorId) ? rawTf.floorId : 0;
  const gridX = Number.isInteger(rawTf.gridX) ? rawTf.gridX : metersToGridIndex(lx, PLOT_GRID_SIZE_M);
  const gridZ = Number.isInteger(rawTf.gridZ) ? rawTf.gridZ : metersToGridIndex(lz, PLOT_GRID_SIZE_M);

  /** @type {import('../../contracts/Plot.js').PlotLocalTransform} */
  const transform = {
    localPos: { x: lx, y: ly, z: lz },
    localYawRad,
    floorId,
    gridX,
    gridZ,
  };
  if (rawTf.scale !== undefined && Number.isFinite(rawTf.scale) && rawTf.scale > 0 && rawTf.scale !== 1) {
    transform.scale = round6(rawTf.scale);
  }

  const objectVersion =
    Number.isInteger(raw.objectVersion) && raw.objectVersion >= 0
      ? raw.objectVersion
      : Number.isInteger(raw.slotVersion) && raw.slotVersion >= 0
        ? raw.slotVersion
        : 1;

  /** @type {import('../../contracts/Plot.js').PlotLocalPlacement} */
  const out = {
    placementId,
    assetId,
    kind,
    transform,
    objectVersion,
  };

  if (isPlainObject(raw.dyeChannels)) {
    const dc = {};
    if (typeof raw.dyeChannels.primary === 'string' && raw.dyeChannels.primary.trim()) {
      dc.primary = raw.dyeChannels.primary.trim();
    }
    if (typeof raw.dyeChannels.secondary === 'string' && raw.dyeChannels.secondary.trim()) {
      dc.secondary = raw.dyeChannels.secondary.trim();
    }
    if (Object.keys(dc).length > 0) {
      out.dyeChannels = dc;
    }
  }
  if (typeof raw.materialSchemeId === 'string' && raw.materialSchemeId.trim()) {
    out.materialSchemeId = raw.materialSchemeId.trim();
  }
  if (Array.isArray(raw.colliders) && raw.colliders.length > 0) {
    out.colliders = deepCloneClean(raw.colliders);
  }
  return out;
}

/**
 * Creates and validates a canonical `PlotLayoutDocument` (`coordinateSpace: 'plot_local'`, `gridSizeM: 0.5`).
 *
 * @param {object} params
 * @returns {import('../../contracts/Plot.js').PlotLayoutDocument}
 */
export function createPlotLayoutDocument(params = {}) {
  const plotId = params.plotId ? assertValidIdentityId(params.plotId, 'plot', 'plotId') : createPlotId();
  const worldId = assertValidIdentityId(params.worldId, 'world', 'worldId');
  const localBounds = isPlainObject(params.localBounds)
    ? deepCloneClean(params.localBounds)
    : {
        min: { x: -24, y: -4, z: -24 },
        max: { x: 24, y: 20, z: 24 },
      };
  const plotRevision =
    Number.isInteger(params.plotRevision) && params.plotRevision >= 0 ? params.plotRevision : 0;

  const buildings = Array.isArray(params.buildings)
    ? params.buildings.map((b) => normalizePlotLocalPlacement(b, 'building'))
    : [];
  const furnishings = Array.isArray(params.furnishings)
    ? params.furnishings.map((f) => normalizePlotLocalPlacement(f, 'furnishing'))
    : [];

  /** @type {import('../../contracts/Plot.js').PlotLayoutDocument} */
  const doc = {
    schemaVersion: PLOT_SCHEMA_VERSION,
    plotId,
    worldId,
    coordinateSpace: PLOT_COORDINATE_SPACE,
    gridSizeM: PLOT_GRID_SIZE_M,
    localBounds,
    plotRevision,
    buildings,
    furnishings,
  };

  if (isPlainObject(params.signageAndMenu)) {
    const sm = {};
    if (typeof params.signageAndMenu.signboardTextKey === 'string' && params.signageAndMenu.signboardTextKey.trim()) {
      sm.signboardTextKey = params.signageAndMenu.signboardTextKey.trim();
    }
    if (Array.isArray(params.signageAndMenu.menuRecipeIds)) {
      sm.menuRecipeIds = params.signageAndMenu.menuRecipeIds
        .map((id) => String(id || '').trim())
        .filter(Boolean);
    }
    if (typeof params.signageAndMenu.themeId === 'string' && params.signageAndMenu.themeId.trim()) {
      sm.themeId = params.signageAndMenu.themeId.trim();
    }
    if (Object.keys(sm).length > 0) {
      doc.signageAndMenu = sm;
    }
  }

  const check = validatePlotLocalDocument(doc, 'plotLayoutDocument');
  if (!check.ok) {
    const detail = check.errors.map((e) => `${e.path}:[${e.code}] ${e.message}`).join('; ');
    throw new Error(`Invalid PlotLayoutDocument: ${detail}`);
  }
  return doc;
}

/**
 * Creates a permanent `PlotInstance` anchored inside its owning `worldId`.
 * Only the `PlotInstance` envelope carries `origin` and `yawRad`; `instance.layout`
 * remains 100% plot-local.
 *
 * @param {object} params
 * @returns {import('../../contracts/Plot.js').PlotInstance}
 */
export function createPlotInstance(params = {}) {
  const plotId = params.plotId ? assertValidIdentityId(params.plotId, 'plot', 'plotId') : createPlotId();
  const worldId = assertValidIdentityId(params.worldId, 'world', 'worldId');
  const ownerPassportId = assertValidIdentityId(params.ownerPassportId, 'passport', 'ownerPassportId');
  const regionId =
    typeof params.regionId === 'string' && params.regionId.trim()
      ? params.regionId.trim()
      : 'region_morningstar_orchards';
  const terrainProfileId =
    typeof params.terrainProfileId === 'string' && params.terrainProfileId.trim()
      ? params.terrainProfileId.trim()
      : 'terrain_flat_meadow_parcel';

  const origin = {
    x: round6(Number(params.origin?.x ?? 0)),
    y: round6(Number(params.origin?.y ?? 0)),
    z: round6(Number(params.origin?.z ?? 0)),
  };
  const yawRad = round6(normalizeAngleRad(Number(params.yawRad ?? 0)));

  const layout =
    isPlainObject(params.layout) && params.layout.plotId === plotId && params.layout.worldId === worldId
      ? createPlotLayoutDocument(params.layout)
      : createPlotLayoutDocument({
          plotId,
          worldId,
          localBounds: params.localBounds,
          plotRevision: params.plotRevision ?? 0,
          buildings: params.buildings || [],
          furnishings: params.furnishings || [],
          signageAndMenu: params.signageAndMenu,
        });

  const defaultVisitorLevel =
    params.defaultVisitorLevel === 'none' ||
    params.defaultVisitorLevel === 'visit' ||
    params.defaultVisitorLevel === 'interact'
      ? params.defaultVisitorLevel
      : 'visit';

  const permissions = isPlainObject(params.permissions)
    ? {
        plotId,
        ownerPassportId,
        defaultVisitorLevel:
          params.permissions.defaultVisitorLevel === 'none' ||
          params.permissions.defaultVisitorLevel === 'visit' ||
          params.permissions.defaultVisitorLevel === 'interact'
            ? params.permissions.defaultVisitorLevel
            : defaultVisitorLevel,
        grantsByPassportId: isPlainObject(params.permissions.grantsByPassportId)
          ? deepCloneClean(params.permissions.grantsByPassportId)
          : {},
        allowOfflineReadonlyVisit: params.permissions.allowOfflineReadonlyVisit !== false,
        revision: Number.isInteger(params.permissions.revision) ? params.permissions.revision : 1,
      }
    : {
        plotId,
        ownerPassportId,
        defaultVisitorLevel,
        grantsByPassportId: {},
        allowOfflineReadonlyVisit: params.allowOfflineReadonlyVisit !== false,
        revision: 1,
      };

  return {
    plotId,
    worldId,
    ownerPassportId,
    regionId,
    origin,
    yawRad,
    terrainProfileId,
    layout,
    permissions,
    storageContainerIds: Array.isArray(params.storageContainerIds) ? [...params.storageContainerIds] : [],
    residentNpcIds: Array.isArray(params.residentNpcIds) ? [...params.residentNpcIds] : [],
    cropStates: Array.isArray(params.cropStates) ? deepCloneClean(params.cropStates) : [],
    livestockStates: Array.isArray(params.livestockStates) ? deepCloneClean(params.livestockStates) : [],
  };
}

/**
 * High-level service managing Plot-local coordinate transforms, world-space spatial
 * derivation (doorway clear width, support surfaces, OBB/AABB colliders), and
 * bidirectional bridging with `LeasablePremisesAndShopkeeping3D`.
 */
export class PlotLayoutService {
  /**
   * @param {object} [options]
   * @param {Function} [options.resolveBuildingMeta] Optional resolver `(assetId) => buildingMeta | null`
   * @param {Function} [options.resolveAssetBounds] Optional resolver `(assetId, kind) => AabbBounds | null`
   */
  constructor(options = {}) {
    this.contractVersion = CONTRACT_VERSION;
    this._resolveBuildingMeta =
      typeof options.resolveBuildingMeta === 'function' ? options.resolveBuildingMeta : null;
    this._resolveAssetBounds =
      typeof options.resolveAssetBounds === 'function' ? options.resolveAssetBounds : null;
  }

  setBuildingMetaResolver(fn) {
    this._resolveBuildingMeta = typeof fn === 'function' ? fn : null;
  }

  setAssetBoundsResolver(fn) {
    this._resolveAssetBounds = typeof fn === 'function' ? fn : null;
  }

  localToWorld(plotInstance, localTransform) {
    return plotLocalToWorldTransform(
      { origin: plotInstance.origin, yawRad: plotInstance.yawRad },
      localTransform
    );
  }

  worldToLocal(plotInstance, worldSpec, options = {}) {
    return worldToPlotLocalTransform(
      { origin: plotInstance.origin, yawRad: plotInstance.yawRad },
      worldSpec,
      options
    );
  }

  /**
   * Derives world-space colliders, floor support spans, and doorway clear-width checks
   * for a `PlotInstance` via `worldTransform = plotTransform x localTransform`,
   * without mutating or polluting the underlying plot-local document.
   *
   * @param {import('../../contracts/Plot.js').PlotInstance} plotInstance
   * @param {object} [options]
   * @param {number} [options.minRequiredDoorClearWidthM=1.0]
   */
  deriveWorldSpatialBundle(plotInstance, options = {}) {
    if (!isPlainObject(plotInstance) || !isPlainObject(plotInstance.layout)) {
      throw new TypeError('deriveWorldSpatialBundle requires a valid PlotInstance');
    }
    const minDoorClearWidthM = Number.isFinite(options.minRequiredDoorClearWidthM)
      ? Math.max(0.5, Number(options.minRequiredDoorClearWidthM))
      : 1.0;
    const anchor = { origin: plotInstance.origin, yawRad: plotInstance.yawRad };

    const worldBuildings = [];
    const worldFurnishings = [];
    const worldColliders = [];
    const supportSurfaces = [];
    const portals = [];

    // 1) Process buildings
    for (const b of plotInstance.layout.buildings) {
      const worldTf = plotLocalToWorldTransform(anchor, b.transform);
      const bMeta = this._resolveBuildingMeta ? this._resolveBuildingMeta(b.assetId) : null;
      const assetBounds = resolvePlacementAssetLocalBounds(b, this._resolveAssetBounds);
      const plotLocalBox = computePlacementPlotLocalAabb(b, this._resolveAssetBounds);
      const worldAabb = transformAabbByRigidY(
        assetBounds,
        worldTf.worldPos,
        worldTf.worldYawRad,
        worldTf.scale
      );

      // Transform colliders
      const sourceColliders =
        Array.isArray(b.colliders) && b.colliders.length > 0
          ? b.colliders
          : Array.isArray(bMeta?.colliders)
            ? bMeta.colliders
            : [
                {
                  id: `${b.placementId}:col:body`,
                  kind: 'aabb',
                  layerMask: 1,
                  isTrigger: false,
                  ownerId: b.placementId,
                  floorId: b.transform.floorId,
                  revision: b.objectVersion,
                  bounds: assetBounds,
                },
              ];

      for (const col of sourceColliders) {
        if (col?.kind === 'aabb' && isPlainObject(col.bounds?.min) && isPlainObject(col.bounds?.max)) {
          const cx = (col.bounds.min.x + col.bounds.max.x) * 0.5;
          const cy = (col.bounds.min.y + col.bounds.max.y) * 0.5;
          const cz = (col.bounds.min.z + col.bounds.max.z) * 0.5;
          const hx = (col.bounds.max.x - col.bounds.min.x) * 0.5 * worldTf.scale;
          const hy = (col.bounds.max.y - col.bounds.min.y) * 0.5 * worldTf.scale;
          const hz = (col.bounds.max.z - col.bounds.min.z) * 0.5 * worldTf.scale;
          const rotOffset = rotateVec3AroundY({ x: cx, y: cy, z: cz }, worldTf.worldYawRad, worldTf.scale);
          const obbCenter = {
            x: round6(worldTf.worldPos.x + rotOffset.x),
            y: round6(worldTf.worldPos.y + rotOffset.y),
            z: round6(worldTf.worldPos.z + rotOffset.z),
          };
          worldColliders.push({
            id: `${plotInstance.plotId}:${b.placementId}:${col.id}`,
            kind: 'obb',
            layerMask: Number.isInteger(col.layerMask) ? col.layerMask : 1,
            isTrigger: Boolean(col.isTrigger),
            ownerId: b.placementId,
            floorId: Number.isInteger(col.floorId) ? col.floorId : b.transform.floorId,
            revision: b.objectVersion,
            tag: col.tag || 'territory_building',
            bounds: {
              center: obbCenter,
              halfExtents: { x: round6(hx), y: round6(hy), z: round6(hz) },
              orientation: worldTf.orientation,
            },
            enclosingWorldAabb: transformAabbByRigidY(
              col.bounds,
              worldTf.worldPos,
              worldTf.worldYawRad,
              worldTf.scale
            ),
          });
        }
      }

      // Transform floor support surfaces
      const rawFloors = Array.isArray(bMeta?.floors) && bMeta.floors.length > 0
        ? bMeta.floors
        : [
            {
              id: 1,
              domainId: 0,
              floorId: b.transform.floorId,
              ownerId: 1,
              bottomY: assetBounds.min.y,
              topY: 0,
              minX: assetBounds.min.x,
              maxX: assetBounds.max.x,
              minZ: assetBounds.min.z,
              maxZ: assetBounds.max.z,
              flags: 17,
            },
          ];

      for (const fl of rawFloors) {
        const slabLocalBox = {
          min: {
            x: Number(fl.minX ?? assetBounds.min.x),
            y: Number(fl.bottomY ?? -0.25),
            z: Number(fl.minZ ?? assetBounds.min.z),
          },
          max: {
            x: Number(fl.maxX ?? assetBounds.max.x),
            y: Number(fl.topY ?? 0),
            z: Number(fl.maxZ ?? assetBounds.max.z),
          },
        };
        const slabWorldAabb = transformAabbByRigidY(
          slabLocalBox,
          worldTf.worldPos,
          worldTf.worldYawRad,
          worldTf.scale
        );
        supportSurfaces.push({
          id: Number(fl.id) || supportSurfaces.length + 1,
          domainId: Number.isInteger(fl.domainId) ? fl.domainId : 0,
          floorId: Number.isInteger(fl.floorId) ? fl.floorId : b.transform.floorId,
          ownerPlacementId: b.placementId,
          bottomY: round6(worldTf.worldPos.y + (Number(fl.bottomY ?? -0.25) * worldTf.scale)),
          topY: round6(worldTf.worldPos.y + (Number(fl.topY ?? 0) * worldTf.scale)),
          normalX: 0,
          normalY: 1,
          normalZ: 0,
          flags: Number.isInteger(fl.flags) ? fl.flags : 17,
          revision: b.objectVersion,
          worldBoundsXZ: {
            minX: slabWorldAabb.min.x,
            maxX: slabWorldAabb.max.x,
            minZ: slabWorldAabb.min.z,
            maxZ: slabWorldAabb.max.z,
          },
        });
      }

      // Transform doorways / portals
      const rawPortals = Array.isArray(bMeta?.portals) && bMeta.portals.length > 0
        ? bMeta.portals
        : [
            {
              id: `${b.assetId}_portal_main`,
              fromRoom: 0,
              toRoom: 1,
              center: { x: 0, y: 1.325, z: assetBounds.max.z },
              normal: { x: 0, y: 0, z: 1 },
              width: Number(bMeta?.doorClearWidthM ?? 1.75),
              height: Number(bMeta?.doorClearHeightM ?? 2.65),
              thresholdY: 0,
              doorState: 'open',
            },
          ];

      for (const pt of rawPortals) {
        const rotCenter = rotateVec3AroundY(pt.center, worldTf.worldYawRad, worldTf.scale);
        const rotNormal = rotateVec3AroundY(pt.normal || { x: 0, y: 0, z: 1 }, worldTf.worldYawRad, 1);
        const nominalWidthM = round6((Number(pt.width) || 1.75) * worldTf.scale);
        const portalWorldCenter = {
          x: round6(worldTf.worldPos.x + rotCenter.x),
          y: round6(worldTf.worldPos.y + rotCenter.y),
          z: round6(worldTf.worldPos.z + rotCenter.z),
        };
        const plotLocalPortalOffset = rotateVec3AroundY(pt.center, b.transform.localYawRad, worldTf.scale);
        const plotLocalPortalPos = {
          x: round6(b.transform.localPos.x + plotLocalPortalOffset.x),
          y: round6(b.transform.localPos.y + plotLocalPortalOffset.y),
          z: round6(b.transform.localPos.z + plotLocalPortalOffset.z),
        };
        portals.push({
          id: `${plotInstance.plotId}:${b.placementId}:${pt.id}`,
          ownerPlacementId: b.placementId,
          fromRoom: pt.fromRoom ?? 0,
          toRoom: pt.toRoom ?? 1,
          center: portalWorldCenter,
          plotLocalCenter: plotLocalPortalPos,
          normal: rotNormal,
          nominalWidthM,
          effectiveClearWidthM: nominalWidthM,
          height: round6((Number(pt.height) || 2.65) * worldTf.scale),
          thresholdY: round6(worldTf.worldPos.y + (Number(pt.thresholdY ?? 0) * worldTf.scale)),
          doorState: pt.doorState || 'open',
          obstructedByPlacementIds: [],
          meetsClearWidthFloor: nominalWidthM >= minDoorClearWidthM,
        });
      }

      worldBuildings.push({
        placementId: b.placementId,
        assetId: b.assetId,
        objectVersion: b.objectVersion,
        worldTransform: worldTf,
        plotLocalAabb: plotLocalBox,
        worldAabb,
      });
    }

    // 2) Process furnishings & evaluate doorway clear-width obstructions
    for (const f of plotInstance.layout.furnishings) {
      const worldTf = plotLocalToWorldTransform(anchor, f.transform);
      const assetBounds = resolvePlacementAssetLocalBounds(f, this._resolveAssetBounds);
      const plotLocalBox = computePlacementPlotLocalAabb(f, this._resolveAssetBounds);
      const worldAabb = transformAabbByRigidY(
        assetBounds,
        worldTf.worldPos,
        worldTf.worldYawRad,
        worldTf.scale
      );
      const furnArch = resolvePremisesFurnishingArchetype(f.assetId);
      const isWalkableDecor = Boolean(furnArch && typeof furnArch.isWalkableFloorDecor === 'function' && furnArch.isWalkableFloorDecor());

      if (!isWalkableDecor) {
        const hx = (assetBounds.max.x - assetBounds.min.x) * 0.5 * worldTf.scale;
        const hy = (assetBounds.max.y - assetBounds.min.y) * 0.5 * worldTf.scale;
        const hz = (assetBounds.max.z - assetBounds.min.z) * 0.5 * worldTf.scale;
        worldColliders.push({
          id: `${plotInstance.plotId}:${f.placementId}:col:furnishing`,
          kind: 'obb',
          layerMask: 2,
          isTrigger: false,
          ownerId: f.placementId,
          floorId: f.transform.floorId,
          revision: f.objectVersion,
          tag: 'territory_furnishing',
          bounds: {
            center: {
              x: worldTf.worldPos.x,
              y: round6(worldTf.worldPos.y + hy),
              z: worldTf.worldPos.z,
            },
            halfExtents: { x: round6(hx), y: round6(hy), z: round6(hz) },
            orientation: worldTf.orientation,
          },
          enclosingWorldAabb: worldAabb,
        });

        // Check if furnishing encroaches into any building doorway vestibule (radius = nominalWidthM * 0.5 + 0.35m)
        for (const portal of portals) {
          const nearestX = Math.max(plotLocalBox.min.x, Math.min(portal.plotLocalCenter.x, plotLocalBox.max.x));
          const nearestZ = Math.max(plotLocalBox.min.z, Math.min(portal.plotLocalCenter.z, plotLocalBox.max.z));
          const distXZ = Math.hypot(portal.plotLocalCenter.x - nearestX, portal.plotLocalCenter.z - nearestZ);
          const halfPortal = portal.nominalWidthM * 0.5;
          if (distXZ < halfPortal + 0.25) {
            const intrusion = Math.max(0, halfPortal + 0.25 - distXZ);
            portal.effectiveClearWidthM = round6(Math.max(0, portal.effectiveClearWidthM - intrusion));
            portal.obstructedByPlacementIds.push(f.placementId);
            portal.meetsClearWidthFloor = portal.effectiveClearWidthM >= minDoorClearWidthM;
          }
        }
      }

      worldFurnishings.push({
        placementId: f.placementId,
        assetId: f.assetId,
        objectVersion: f.objectVersion,
        worldTransform: worldTf,
        plotLocalAabb: plotLocalBox,
        worldAabb,
      });
    }

    const plotWorldBounds = transformAabbByRigidY(
      plotInstance.layout.localBounds,
      plotInstance.origin,
      plotInstance.yawRad,
      1
    );

    const allDoorsClear = portals.every((p) => p.meetsClearWidthFloor);

    return {
      plotId: plotInstance.plotId,
      worldId: plotInstance.worldId,
      plotRevision: plotInstance.layout.plotRevision,
      plotWorldMatrix4: buildRigidYMatrix4(plotInstance.origin, plotInstance.yawRad, 1),
      plotWorldBounds,
      worldBuildings,
      worldFurnishings,
      worldColliders,
      supportSurfaces,
      portals,
      allDoorsClear,
    };
  }

  /**
   * Bridges a `LeasablePremisesAndShopkeeping3D` `exportCoopFurnishingSnapshot()` payload
   * into a validated `PlotLayoutDocument` (`coordinateSpace: 'plot_local'`, `gridSizeM: 0.5`),
   * stripping all live stocked merchandise while preserving half-meter coordinates,
   * 4-way rotation, and `slotVersion -> objectVersion`.
   *
   * @param {object} coopSnapshot
   * @param {object} context
   * @param {string} [context.plotId]
   * @param {string} context.worldId
   * @param {{ widthM?: number, depthM?: number, ceilingHeightM?: number }} [context.roomDimensionsM]
   * @param {import('../../contracts/Plot.js').PlotSignageAndMenuDesign} [context.signageAndMenu]
   * @returns {import('../../contracts/Plot.js').PlotLayoutDocument}
   */
  fromPremisesCoopSnapshot(coopSnapshot, context = {}) {
    if (!isPlainObject(coopSnapshot)) {
      throw new TypeError('fromPremisesCoopSnapshot requires a coopSnapshot object');
    }
    const widthM = Number(context.roomDimensionsM?.widthM ?? 12);
    const depthM = Number(context.roomDimensionsM?.depthM ?? 10);
    const ceilingHeightM = Number(context.roomDimensionsM?.ceilingHeightM ?? 4);
    const rawPlacements = Array.isArray(coopSnapshot.placements) ? coopSnapshot.placements : [];

    const furnishings = rawPlacements.map((item, index) => {
      const archId = String(item.archetypeId || item.assetId || '').trim();
      const rotDeg = normalizeFurnishingRotationDeg(item.rotationDeg ?? 0);
      const arch = resolvePremisesFurnishingArchetype(archId);
      const fp = arch ? arch.getRotatedFootprintM(rotDeg) : { widthM: 0.5, depthM: 0.5, heightM: 1.0 };
      const minX = snapPlotLocalMeters(item.gridX ?? 0);
      const minZ = snapPlotLocalMeters(item.gridZ ?? 0);
      const centerX = round6(minX + fp.widthM * 0.5);
      const centerZ = round6(minZ + fp.depthM * 0.5);

      return normalizePlotLocalPlacement(
        {
          placementId: item.placementId || `furn_bridged_${index + 1}`,
          assetId: archId,
          kind: 'furnishing',
          objectVersion:
            Number.isInteger(item.slotVersion) && item.slotVersion >= 0
              ? item.slotVersion
              : Number.isInteger(coopSnapshot.layoutRevision) && coopSnapshot.layoutRevision >= 0
                ? coopSnapshot.layoutRevision
                : 1,
          dyeChannels: item.dyeChannels,
          materialSchemeId: item.materialSchemeId,
          transform: {
            localPos: { x: centerX, y: 0, z: centerZ },
            localYawRad: degToRad(rotDeg),
            floorId: Number.isInteger(item.floorId) ? item.floorId : 0,
            gridX: metersToGridIndex(minX, PLOT_GRID_SIZE_M),
            gridZ: metersToGridIndex(minZ, PLOT_GRID_SIZE_M),
          },
        },
        'furnishing'
      );
    });

    return createPlotLayoutDocument({
      plotId: isValidIdentityId(context.plotId, 'plot') ? context.plotId : createPlotId(),
      worldId: context.worldId,
      localBounds: {
        min: { x: 0, y: 0, z: 0 },
        max: { x: widthM, y: ceilingHeightM, z: depthM },
      },
      plotRevision: Number.isInteger(coopSnapshot.layoutRevision) ? coopSnapshot.layoutRevision : 0,
      buildings: [],
      furnishings,
      signageAndMenu: context.signageAndMenu,
    });
  }

  /**
   * Converts a `PlotLayoutDocument` (or `PortableBlueprint`) back into a clean
   * `LeasablePremisesAndShopkeeping3D` co-op furnishing snapshot (zero live stock).
   *
   * @param {import('../../contracts/Plot.js').PlotLayoutDocument | import('../../contracts/Plot.js').PortableBlueprint} plotDoc
   * @param {object} [options]
   * @param {string} [options.premisesId='premises_bridged']
   * @param {string} [options.structuralState='weatherproof_tiled_shopfront']
   */
  toPremisesCoopSnapshot(plotDoc, options = {}) {
    const check = validatePlotLocalDocument(plotDoc, 'plotDoc');
    if (!check.ok) {
      throw new Error(`Cannot bridge invalid plot-local document: ${check.errors[0]?.message}`);
    }
    const placements = plotDoc.furnishings.map((f) => {
      const rotDeg = normalizeFurnishingRotationDeg(Math.round(radToDeg(f.transform.localYawRad)));
      const arch = resolvePremisesFurnishingArchetype(f.assetId);
      const fp = arch ? arch.getRotatedFootprintM(rotDeg) : { widthM: 0.5, depthM: 0.5 };
      const minX = Number.isInteger(f.transform.gridX)
        ? gridIndexToMeters(f.transform.gridX, PLOT_GRID_SIZE_M)
        : snapPlotLocalMeters(f.transform.localPos.x - fp.widthM * 0.5);
      const minZ = Number.isInteger(f.transform.gridZ)
        ? gridIndexToMeters(f.transform.gridZ, PLOT_GRID_SIZE_M)
        : snapPlotLocalMeters(f.transform.localPos.z - fp.depthM * 0.5);

      return {
        placementId: f.placementId,
        archetypeId: f.assetId,
        gridX: minX,
        gridZ: minZ,
        rotationDeg: rotDeg,
        slotVersion: f.objectVersion,
        stockedMerchandise: [],
      };
    });

    return {
      premisesId: String(options.premisesId || 'premises_bridged'),
      structuralState: String(options.structuralState || 'weatherproof_tiled_shopfront'),
      layoutRevision: Number.isInteger(plotDoc.plotRevision) ? plotDoc.plotRevision : 1,
      lockedCellCount: 0,
      pairwiseOverlapM2: 0,
      placements,
    };
  }

  /**
   * Validates both `PlotInstance` envelope decoupled IDs and its inner `PlotLayoutDocument`.
   * @param {import('../../contracts/Plot.js').PlotInstance} plotInstance
   */
  validatePlotInstance(plotInstance) {
    const errors = [];
    if (!isPlainObject(plotInstance)) {
      return {
        ok: false,
        errors: [{ path: 'plotInstance', code: 'INVALID_OBJECT', message: 'PlotInstance must be a plain object' }],
      };
    }
    errors.push(...validateIdentityId(plotInstance.plotId, 'plot', 'plotInstance.plotId').errors);
    errors.push(...validateIdentityId(plotInstance.worldId, 'world', 'plotInstance.worldId').errors);
    errors.push(...validateIdentityId(plotInstance.ownerPassportId, 'passport', 'plotInstance.ownerPassportId').errors);
    const layoutCheck = validatePlotLocalDocument(plotInstance.layout, 'plotInstance.layout');
    errors.push(...layoutCheck.errors);
    if (isPlainObject(plotInstance.layout)) {
      if (plotInstance.layout.plotId !== plotInstance.plotId) {
        errors.push({
          path: 'plotInstance.layout.plotId',
          code: 'PLOT_ID_MISMATCH',
          message: 'PlotInstance.layout.plotId must match PlotInstance.plotId',
        });
      }
      if (plotInstance.layout.worldId !== plotInstance.worldId) {
        errors.push({
          path: 'plotInstance.layout.worldId',
          code: 'WORLD_ID_MISMATCH',
          message: 'PlotInstance.layout.worldId must match PlotInstance.worldId',
        });
      }
    }
    return {
      ok: errors.length === 0,
      errors,
    };
  }
}

export function createPlotLayoutService(options = {}) {
  return new PlotLayoutService(options);
}
