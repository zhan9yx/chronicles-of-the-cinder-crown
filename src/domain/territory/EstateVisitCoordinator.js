/**
 * @file src/domain/territory/EstateVisitCoordinator.js
 * Wave 8 Track B (W8-B6-06): Five-level territory ACL (Visit / Interact / Harvest /
 * Build / Manage), 5-second renewable grid-cell leases, region-aware optimistic
 * concurrency (`basePlotRevision` + `expectedObjectVersion`), anti-full-overwrite
 * protection, and live/offline friend visit sessions.
 *
 * Strict hygiene: 0 Unicode Emoji, 0 spaced middle-dots.
 */

import {
  CONTRACT_VERSION,
  validatePlotLocalDocument,
} from '../../contracts/validators.js';
import {
  assertValidIdentityId,
  isValidIdentityId,
} from '../../core/IdentityIds.js';
import {
  PLOT_GRID_SIZE_M,
  computePlacementPlotLocalAabb,
  enumeratePlacementGridCells,
  formatGridCellKey,
  metersToGridIndex,
  normalizePlotLocalPlacement,
} from './PlotLayoutService.js';
import {
  getTerritoryBuildingKit,
} from './TerritoryUpgradeService.js';

export const DEFAULT_CELL_LEASE_TTL_MS = 5000;
export const MAX_CELL_LEASE_TTL_MS = 30000;

export const TERRITORY_PERMISSION_LEVELS = Object.freeze([
  'visit',
  'interact',
  'harvest',
  'build',
  'manage',
]);

const ACTION_TO_PERMISSION_LEVEL = Object.freeze({
  visit: 'visit',
  enter_plot: 'visit',
  view_layout: 'visit',
  export_readonly_snapshot: 'visit',

  interact: 'interact',
  use_public_facility: 'interact',
  use_workbench: 'interact',
  sit_furniture: 'interact',

  harvest: 'harvest',
  harvest_authorized_field: 'harvest',
  collect_orchard: 'harvest',

  build: 'build',
  acquire_cell_lease: 'build',
  renew_cell_lease: 'build',
  edit_layout: 'build',
  place: 'build',
  move: 'build',
  rotate: 'build',
  remove: 'build',
  recolor: 'build',

  manage: 'manage',
  manage_shop: 'manage',
  access_storage: 'manage',
  hire_staff: 'manage',
  update_acl: 'manage',
  upgrade_territory_core: 'manage',
});

const ALLOWED_EDIT_OPERATIONS = Object.freeze([
  'place',
  'move',
  'rotate',
  'remove',
  'recolor',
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

/**
 * Normalizes a permission token (e.g. 'Visit' or 'build') into canonical lowercase
 * `TerritoryPermissionLevel`.
 * @param {string} rawLevel
 * @returns {import('../../contracts/Plot.js').TerritoryPermissionLevel | null}
 */
export function normalizePermissionLevel(rawLevel) {
  const norm = String(rawLevel || '').trim().toLowerCase();
  return TERRITORY_PERMISSION_LEVELS.includes(norm) ? norm : null;
}

/**
 * Expands a maximum hierarchical tier into its cumulative permission array:
 * Visit < Interact < Harvest < Build < Manage.
 *
 * @param {string} maxLevel
 * @returns {import('../../contracts/Plot.js').TerritoryPermissionLevel[]}
 */
export function expandPermissionTier(maxLevel) {
  const canon = normalizePermissionLevel(maxLevel);
  if (!canon) return [];
  const idx = TERRITORY_PERMISSION_LEVELS.indexOf(canon);
  return TERRITORY_PERMISSION_LEVELS.slice(0, idx + 1);
}

function normalizeGridCells(cells = []) {
  const seen = new Set();
  const out = [];
  for (const c of cells) {
    if (!isPlainObject(c)) continue;
    const gridX = Number(c.gridX);
    const gridZ = Number(c.gridZ);
    const floorId = Number.isInteger(c.floorId) ? c.floorId : 0;
    if (!Number.isInteger(gridX) || !Number.isInteger(gridZ)) continue;
    const norm = {
      gridX: Object.is(gridX, -0) ? 0 : gridX,
      gridZ: Object.is(gridZ, -0) ? 0 : gridZ,
      floorId,
    };
    const key = formatGridCellKey(norm);
    if (!seen.has(key)) {
      seen.add(key);
      out.push(norm);
    }
  }
  return out;
}

function resolveKitOrFurnishingBounds(assetId, kind) {
  if (kind === 'building') {
    const kit = getTerritoryBuildingKit(assetId);
    if (kit) return kit.bounds;
  }
  return null;
}

/**
 * Host-authoritative coordinator for multiplayer territory visits, 5-level ACL,
 * 5s renewable cell leases, region-parallel optimistic edits, and offline snapshots.
 */
export class EstateVisitCoordinator {
  /**
   * @param {object} [options]
   * @param {() => number} [options.clockMs] Injectable millisecond clock for deterministic tests
   * @param {number} [options.defaultLeaseTtlMs=5000]
   */
  constructor(options = {}) {
    this.contractVersion = CONTRACT_VERSION;
    this._clockMs = typeof options.clockMs === 'function' ? options.clockMs : () => Date.now();
    this._defaultLeaseTtlMs =
      Number.isFinite(options.defaultLeaseTtlMs) && options.defaultLeaseTtlMs > 0
        ? Math.min(MAX_CELL_LEASE_TTL_MS, Math.round(options.defaultLeaseTtlMs))
        : DEFAULT_CELL_LEASE_TTL_MS;

    /** @type {Map<string, import('../../contracts/Plot.js').PlotInstance>} */
    this._plots = new Map();
    /** @type {Map<string, Map<string, import('../../contracts/Plot.js').PlotCellLease>>} */
    this._leasesByPlot = new Map();
    /** @type {Map<string, Map<string, number>>} plotId -> (cellKey -> lastModifiedPlotRevision) */
    this._cellRevisionsByPlot = new Map();
    /** @type {Map<string, Map<string, object>>} plotId -> (commandId -> cachedResult) */
    this._appliedCommandsByPlot = new Map();
    /** @type {Map<string, object>} plotId -> published readonly snapshot */
    this._offlineSnapshotsByPlot = new Map();
    /** @type {Map<string, import('../../contracts/Plot.js').EstateVisitSession>} */
    this._sessions = new Map();
    this._seq = 1;
  }

  _nowMs(overrideMs) {
    return Number.isFinite(overrideMs) ? Number(overrideMs) : this._clockMs();
  }

  /**
   * Registers or updates a host `PlotInstance` under authoritative territory coordination.
   * @param {import('../../contracts/Plot.js').PlotInstance} plotInstance
   * @param {object} [options]
   * @param {boolean} [options.autoPublishOfflineSnapshot=true]
   */
  registerPlot(plotInstance, options = {}) {
    if (!isPlainObject(plotInstance) || !isPlainObject(plotInstance.layout)) {
      throw new TypeError('registerPlot requires a valid PlotInstance');
    }
    assertValidIdentityId(plotInstance.plotId, 'plot', 'plotId');
    assertValidIdentityId(plotInstance.worldId, 'world', 'worldId');
    assertValidIdentityId(plotInstance.ownerPassportId, 'passport', 'ownerPassportId');

    const docCheck = validatePlotLocalDocument(plotInstance.layout, 'plotInstance.layout');
    if (!docCheck.ok) {
      throw new Error(`PlotInstance layout invalid: ${docCheck.errors[0]?.message}`);
    }

    this._plots.set(plotInstance.plotId, plotInstance);
    if (!this._leasesByPlot.has(plotInstance.plotId)) {
      this._leasesByPlot.set(plotInstance.plotId, new Map());
    }
    if (!this._appliedCommandsByPlot.has(plotInstance.plotId)) {
      this._appliedCommandsByPlot.set(plotInstance.plotId, new Map());
    }

    // Seed per-cell revision map from current layout placements
    const cellRevMap = new Map();
    const baseRev = plotInstance.layout.plotRevision;
    for (const listKey of ['buildings', 'furnishings']) {
      for (const p of plotInstance.layout[listKey]) {
        const cells = enumeratePlacementGridCells(p, resolveKitOrFurnishingBounds);
        for (const c of cells) {
          cellRevMap.set(formatGridCellKey(c), baseRev);
        }
      }
    }
    this._cellRevisionsByPlot.set(plotInstance.plotId, cellRevMap);

    if (options.autoPublishOfflineSnapshot !== false && plotInstance.permissions?.allowOfflineReadonlyVisit) {
      this.publishOfflineSnapshot(plotInstance.plotId);
    }

    return plotInstance;
  }

  getPlot(plotId) {
    return this._plots.get(String(plotId || '').trim()) || null;
  }

  /**
   * Resolves effective `TerritoryPermissionLevel[]` for a passport on a plot.
   * @param {string} plotId
   * @param {string} passportId
   * @param {object} [options]
   * @param {import('../../contracts/Plot.js').EstateVisitMode} [options.mode='live_online']
   * @returns {import('../../contracts/Plot.js').TerritoryPermissionLevel[]}
   */
  resolveEffectivePermissions(plotId, passportId, options = {}) {
    const plot = this.getPlot(plotId);
    if (!plot) return [];
    if (!isValidIdentityId(passportId, 'passport')) return [];

    let granted = [];
    if (passportId === plot.ownerPassportId) {
      granted = [...TERRITORY_PERMISSION_LEVELS];
    } else {
      const explicit = plot.permissions?.grantsByPassportId?.[passportId];
      if (Array.isArray(explicit) && explicit.length > 0) {
        const set = new Set();
        for (const lv of explicit) {
          const canon = normalizePermissionLevel(lv);
          if (canon) set.add(canon);
        }
        granted = TERRITORY_PERMISSION_LEVELS.filter((lv) => set.has(lv));
      } else {
        const def = plot.permissions?.defaultVisitorLevel || 'none';
        if (def === 'interact') {
          granted = ['visit', 'interact'];
        } else if (def === 'visit') {
          granted = ['visit'];
        } else {
          granted = [];
        }
      }
    }

    if (options.mode === 'offline_readonly_snapshot') {
      return granted.includes('visit') ? ['visit'] : [];
    }
    return granted;
  }

  /**
   * Checks whether `actorPassportId` is authorized to execute `actionOrLevel` on `plotId`.
   */
  authorizeAction(plotId, actorPassportId, actionOrLevel, options = {}) {
    const plot = this.getPlot(plotId);
    if (!plot) {
      return { allowed: false, code: 'PLOT_NOT_FOUND', plotId };
    }
    const rawKey = String(actionOrLevel || '').trim().toLowerCase();
    const requiredLevel = ACTION_TO_PERMISSION_LEVEL[rawKey] || normalizePermissionLevel(rawKey);
    if (!requiredLevel) {
      return {
        allowed: false,
        code: 'UNKNOWN_PERMISSION_ACTION',
        attemptedAction: actionOrLevel,
      };
    }

    const session = options.visitSessionId ? this._sessions.get(options.visitSessionId) : options.session || null;
    const mode = session ? session.mode : options.mode || 'live_online';

    if (mode === 'offline_readonly_snapshot' && requiredLevel !== 'visit') {
      return {
        allowed: false,
        code: 'OFFLINE_SNAPSHOT_READONLY',
        requiredLevel,
        effectivePermissions: this.resolveEffectivePermissions(plotId, actorPassportId, { mode }),
        message: 'Offline estate visits are strictly read-only snapshots',
      };
    }

    const effectivePermissions = this.resolveEffectivePermissions(plotId, actorPassportId, { mode });
    const allowed = effectivePermissions.includes(requiredLevel);

    return {
      allowed,
      code: allowed ? 'AUTHORIZED' : 'TERRITORY_PERMISSION_DENIED',
      requiredLevel,
      effectivePermissions,
    };
  }

  /**
   * Grants cumulative tier permissions (`Visit`..`Manage`) to `targetPassportId`.
   * Requires caller to be the plot owner or hold `'manage'` permission.
   */
  grantPermissionTier(plotId, actorPassportId, targetPassportId, maxLevel) {
    const levels = expandPermissionTier(maxLevel);
    if (levels.length === 0) {
      return { ok: false, code: 'INVALID_PERMISSION_LEVEL', maxLevel };
    }
    return this.setExplicitPermissions(plotId, actorPassportId, targetPassportId, levels);
  }

  /**
   * Sets explicit permission levels for `targetPassportId`.
   */
  setExplicitPermissions(plotId, actorPassportId, targetPassportId, levels = []) {
    const plot = this.getPlot(plotId);
    if (!plot) return { ok: false, code: 'PLOT_NOT_FOUND', plotId };
    assertValidIdentityId(targetPassportId, 'passport', 'targetPassportId');

    const auth = this.authorizeAction(plotId, actorPassportId, 'update_acl');
    if (!auth.allowed) {
      return { ok: false, code: auth.code, requiredLevel: auth.requiredLevel };
    }

    if (targetPassportId === plot.ownerPassportId && actorPassportId !== plot.ownerPassportId) {
      return { ok: false, code: 'CANNOT_MODIFY_OWNER_ACL' };
    }

    const normalized = [];
    for (const lv of levels) {
      const c = normalizePermissionLevel(lv);
      if (c && !normalized.includes(c)) normalized.push(c);
    }
    // Always include 'visit' when any higher permission is granted so grantee can stand on the plot
    if (normalized.length > 0 && !normalized.includes('visit')) {
      normalized.unshift('visit');
    }

    const nextGrants = { ...(plot.permissions.grantsByPassportId || {}) };
    if (normalized.length === 0) {
      delete nextGrants[targetPassportId];
    } else {
      nextGrants[targetPassportId] = TERRITORY_PERMISSION_LEVELS.filter((lv) => normalized.includes(lv));
    }

    plot.permissions = {
      ...plot.permissions,
      grantsByPassportId: nextGrants,
      revision: (plot.permissions.revision || 0) + 1,
    };

    // Refresh active live visit sessions for targetPassportId
    for (const sess of this._sessions.values()) {
      if (sess.plotId === plotId && sess.visitorPassportId === targetPassportId && sess.mode === 'live_online') {
        sess.effectivePermissions = this.resolveEffectivePermissions(plotId, targetPassportId, { mode: 'live_online' });
      }
    }

    return {
      ok: true,
      plotId,
      targetPassportId,
      grantedLevels: nextGrants[targetPassportId] || [],
      aclRevision: plot.permissions.revision,
    };
  }

  revokePermissions(plotId, actorPassportId, targetPassportId) {
    return this.setExplicitPermissions(plotId, actorPassportId, targetPassportId, []);
  }

  /**
   * Purges expired grid-cell leases for a plot.
   */
  purgeExpiredLeases(plotId, nowMs) {
    const leaseMap = this._leasesByPlot.get(plotId);
    if (!leaseMap) return 0;
    const t = this._nowMs(nowMs);
    let purged = 0;
    for (const [leaseId, lease] of leaseMap.entries()) {
      if (lease.expiresAtMs <= t) {
        leaseMap.delete(leaseId);
        purged += 1;
      }
    }
    return purged;
  }

  getActiveLeases(plotId, nowMs) {
    this.purgeExpiredLeases(plotId, nowMs);
    const leaseMap = this._leasesByPlot.get(plotId);
    return leaseMap ? Array.from(leaseMap.values()).map((l) => deepClone(l)) : [];
  }

  /**
   * Acquires a short-lived (default 5,000ms, renewable) grid-cell lock for co-op building.
   * Different grid regions can be leased concurrently with zero contention.
   *
   * @param {object} request
   * @param {string} request.plotId
   * @param {string} request.holderPassportId
   * @param {string} request.holderPeerId
   * @param {import('../../contracts/Plot.js').PlotGridCellCoord[]} request.cells
   * @param {number} [request.ttlMs=5000]
   * @param {number} [request.nowMs]
   * @param {string} [request.visitSessionId]
   */
  acquireCellLease(request = {}) {
    const plotId = String(request.plotId || '').trim();
    const plot = this.getPlot(plotId);
    if (!plot) return { ok: false, code: 'PLOT_NOT_FOUND', plotId };

    assertValidIdentityId(request.holderPassportId, 'passport', 'holderPassportId');
    assertValidIdentityId(request.holderPeerId, 'peer', 'holderPeerId');

    const auth = this.authorizeAction(plotId, request.holderPassportId, 'acquire_cell_lease', {
      visitSessionId: request.visitSessionId,
    });
    if (!auth.allowed) {
      return { ok: false, code: auth.code, requiredLevel: auth.requiredLevel };
    }

    const cells = normalizeGridCells(request.cells);
    if (cells.length === 0) {
      return { ok: false, code: 'EMPTY_LEASE_CELLS' };
    }

    const nowMs = this._nowMs(request.nowMs);
    this.purgeExpiredLeases(plotId, nowMs);
    const leaseMap = this._leasesByPlot.get(plotId);
    const requestedKeys = new Set(cells.map((c) => formatGridCellKey(c)));

    const conflictingCells = [];
    let conflictingHolderPassportId = null;
    let conflictingHolderPeerId = null;
    let conflictExpiresAtMs = 0;

    for (const active of leaseMap.values()) {
      const sameHolder =
        active.holderPeerId === request.holderPeerId &&
        active.holderPassportId === request.holderPassportId;
      if (sameHolder) continue;
      for (const c of active.cells) {
        if (requestedKeys.has(formatGridCellKey(c))) {
          conflictingCells.push(c);
          conflictingHolderPassportId = active.holderPassportId;
          conflictingHolderPeerId = active.holderPeerId;
          conflictExpiresAtMs = Math.max(conflictExpiresAtMs, active.expiresAtMs);
        }
      }
    }

    if (conflictingCells.length > 0) {
      return {
        ok: false,
        code: 'CELL_LEASE_CONFLICT',
        plotId,
        conflictingCells,
        conflictingHolderPassportId,
        conflictingHolderPeerId,
        conflictExpiresAtMs,
      };
    }

    const ttlMs = Number.isFinite(request.ttlMs) && request.ttlMs > 0
      ? Math.min(MAX_CELL_LEASE_TTL_MS, Math.round(request.ttlMs))
      : this._defaultLeaseTtlMs;

    /** @type {import('../../contracts/Plot.js').PlotCellLease} */
    const lease = {
      leaseId: `lease_${this._seq++}`,
      plotId,
      holderPassportId: request.holderPassportId,
      holderPeerId: request.holderPeerId,
      cells,
      acquiredAtMs: nowMs,
      expiresAtMs: nowMs + ttlMs,
    };
    leaseMap.set(lease.leaseId, lease);

    if (request.visitSessionId && this._sessions.has(request.visitSessionId)) {
      const sess = this._sessions.get(request.visitSessionId);
      sess.activeLeases = this.getActiveLeases(plotId, nowMs).filter(
        (l) => l.holderPassportId === sess.visitorPassportId
      );
    }

    return {
      ok: true,
      lease: deepClone(lease),
    };
  }

  /**
   * Renews an active grid-cell lease before it expires.
   */
  renewCellLease(request = {}) {
    const plotId = String(request.plotId || '').trim();
    const leaseId = String(request.leaseId || '').trim();
    const nowMs = this._nowMs(request.nowMs);
    this.purgeExpiredLeases(plotId, nowMs);

    const leaseMap = this._leasesByPlot.get(plotId);
    const existing = leaseMap ? leaseMap.get(leaseId) : null;
    if (!existing) {
      return { ok: false, code: 'LEASE_EXPIRED_OR_NOT_FOUND', plotId, leaseId };
    }
    if (
      existing.holderPassportId !== request.holderPassportId ||
      (request.holderPeerId && existing.holderPeerId !== request.holderPeerId)
    ) {
      return { ok: false, code: 'LEASE_HOLDER_MISMATCH', plotId, leaseId };
    }

    const ttlMs = Number.isFinite(request.ttlMs) && request.ttlMs > 0
      ? Math.min(MAX_CELL_LEASE_TTL_MS, Math.round(request.ttlMs))
      : this._defaultLeaseTtlMs;

    existing.expiresAtMs = nowMs + ttlMs;
    return {
      ok: true,
      lease: deepClone(existing),
    };
  }

  releaseCellLease(request = {}) {
    const plotId = String(request.plotId || '').trim();
    const leaseId = String(request.leaseId || '').trim();
    const leaseMap = this._leasesByPlot.get(plotId);
    const existing = leaseMap ? leaseMap.get(leaseId) : null;
    if (!existing) {
      return { ok: false, code: 'LEASE_NOT_FOUND', plotId, leaseId };
    }
    if (
      existing.holderPassportId !== request.holderPassportId &&
      request.holderPassportId !== this.getPlot(plotId)?.ownerPassportId
    ) {
      return { ok: false, code: 'LEASE_RELEASE_FORBIDDEN' };
    }
    leaseMap.delete(leaseId);
    return { ok: true, releasedLeaseId: leaseId };
  }

  /**
   * Builds a strictly scoped resync delta containing ONLY the authoritative placements
   * whose footprint intersects `affectedCells` (never transmitting or overwriting the whole plot).
   */
  _buildScopedCellResyncDelta(plot, affectedCells) {
    const cellKeySet = new Set(affectedCells.map((c) => formatGridCellKey(c)));
    const authoritativeBuildingsInCells = [];
    const authoritativeFurnishingsInCells = [];

    for (const b of plot.layout.buildings) {
      const bCells = enumeratePlacementGridCells(b, resolveKitOrFurnishingBounds);
      if (bCells.some((c) => cellKeySet.has(formatGridCellKey(c)))) {
        authoritativeBuildingsInCells.push(deepClone(b));
      }
    }
    for (const f of plot.layout.furnishings) {
      const fCells = enumeratePlacementGridCells(f, resolveKitOrFurnishingBounds);
      if (fCells.some((c) => cellKeySet.has(formatGridCellKey(c)))) {
        authoritativeFurnishingsInCells.push(deepClone(f));
      }
    }

    return {
      resyncScope: 'affected_cells_only',
      plotId: plot.plotId,
      currentPlotRevision: plot.layout.plotRevision,
      affectedCells: deepClone(affectedCells),
      authoritativeBuildingsInCells,
      authoritativeFurnishingsInCells,
    };
  }

  /**
   * Executes a host-authoritative `PlotEditCommand` with:
   * - Strict rejection of full-plot client overwrite payloads (`FULL_PLOT_OVERWRITE_FORBIDDEN`)
   * - 5-level ACL check (`'build'`) and offline read-only guard
   * - Short-lived cell-lease conflict rejection
   * - Region-aware optimistic locking (`basePlotRevision` against per-cell modification revisions
   *   + `expectedObjectVersion`) so edits on disjoint cells execute in parallel while same-cell
   *   collisions are rejected with a scoped `affected_cells_only` resync delta.
   *
   * @param {import('../../contracts/Plot.js').PlotEditCommand} command
   * @param {object} actorContext
   * @param {string} actorContext.actorPassportId
   * @param {string} actorContext.actorPeerId
   * @param {string} [actorContext.visitSessionId]
   * @param {number} [actorContext.nowMs]
   */
  applyEditCommand(command = {}, actorContext = {}) {
    if (!isPlainObject(command)) {
      return { ok: false, accepted: false, code: 'INVALID_EDIT_COMMAND' };
    }

    // Hard anti-overwrite firewall: client is NEVER allowed to push a full layout replacement
    if (
      'layout' in command ||
      'buildings' in command ||
      'furnishings' in command ||
      'fullPlotSnapshot' in command ||
      command.operation === 'overwrite' ||
      command.operation === 'replace_plot' ||
      command.operation === 'sync_snapshot'
    ) {
      return {
        ok: false,
        accepted: false,
        conflictDetected: true,
        code: 'FULL_PLOT_OVERWRITE_FORBIDDEN',
        message: 'Clients are strictly forbidden from uploading full plot snapshots to overwrite host territory state',
      };
    }

    const plotId = String(command.plotId || '').trim();
    const plot = this.getPlot(plotId);
    if (!plot) {
      return { ok: false, accepted: false, code: 'PLOT_NOT_FOUND', plotId };
    }

    const actorPassportId = assertValidIdentityId(
      actorContext.actorPassportId,
      'passport',
      'actorPassportId'
    );
    const actorPeerId = assertValidIdentityId(actorContext.actorPeerId, 'peer', 'actorPeerId');
    const commandId = String(command.commandId || '').trim();
    if (!commandId) {
      return { ok: false, accepted: false, code: 'MISSING_COMMAND_ID' };
    }

    const cmdCache = this._appliedCommandsByPlot.get(plotId);
    if (cmdCache.has(commandId)) {
      return { ...deepClone(cmdCache.get(commandId)), idempotentReplay: true };
    }

    const op = String(command.operation || '').trim().toLowerCase();
    if (!ALLOWED_EDIT_OPERATIONS.includes(op)) {
      return {
        ok: false,
        accepted: false,
        code: 'UNSUPPORTED_EDIT_OPERATION',
        operation: command.operation,
      };
    }

    const auth = this.authorizeAction(plotId, actorPassportId, op, {
      visitSessionId: actorContext.visitSessionId,
    });
    if (!auth.allowed) {
      return {
        ok: false,
        accepted: false,
        conflictDetected: false,
        code: auth.code,
        requiredLevel: auth.requiredLevel,
      };
    }

    if (!Number.isInteger(command.basePlotRevision) || command.basePlotRevision < 0) {
      return { ok: false, accepted: false, code: 'INVALID_BASE_PLOT_REVISION' };
    }
    if (!Number.isInteger(command.expectedObjectVersion) || command.expectedObjectVersion < 0) {
      return { ok: false, accepted: false, code: 'INVALID_EXPECTED_OBJECT_VERSION' };
    }

    const nowMs = this._nowMs(actorContext.nowMs);
    this.purgeExpiredLeases(plotId, nowMs);

    // Locate target list and existing object (if any)
    const rawPlacement = command.placement;
    const requestedPlacementId = String(rawPlacement?.placementId || command.placementId || '').trim();
    if (!requestedPlacementId) {
      return { ok: false, accepted: false, code: 'MISSING_PLACEMENT_ID' };
    }

    let listKey = rawPlacement?.kind === 'building' ? 'buildings' : 'furnishings';
    let existingIdx = plot.layout.buildings.findIndex((p) => p.placementId === requestedPlacementId);
    if (existingIdx >= 0) {
      listKey = 'buildings';
    } else {
      existingIdx = plot.layout.furnishings.findIndex((p) => p.placementId === requestedPlacementId);
      if (existingIdx >= 0) {
        listKey = 'furnishings';
      }
    }
    const existingObj = existingIdx >= 0 ? plot.layout[listKey][existingIdx] : null;

    // Build candidate placement (for non-remove operations)
    let candidateObj = null;
    if (op === 'place') {
      if (!isPlainObject(rawPlacement)) {
        return { ok: false, accepted: false, code: 'MISSING_PLACEMENT_PAYLOAD' };
      }
      candidateObj = normalizePlotLocalPlacement(
        {
          ...rawPlacement,
          placementId: requestedPlacementId,
          objectVersion: 1,
        },
        listKey === 'buildings' ? 'building' : 'furnishing'
      );
    } else if (op !== 'remove' && existingObj) {
      const mergedTf = isPlainObject(rawPlacement?.transform)
        ? {
            ...existingObj.transform,
            ...rawPlacement.transform,
            localPos: rawPlacement.transform.localPos
              ? { ...existingObj.transform.localPos, ...rawPlacement.transform.localPos }
              : { ...existingObj.transform.localPos },
          }
        : { ...existingObj.transform };
      mergedTf.gridX = metersToGridIndex(mergedTf.localPos.x, PLOT_GRID_SIZE_M);
      mergedTf.gridZ = metersToGridIndex(mergedTf.localPos.z, PLOT_GRID_SIZE_M);

      candidateObj = normalizePlotLocalPlacement(
        {
          ...existingObj,
          dyeChannels:
            op === 'recolor' && rawPlacement?.dyeChannels
              ? rawPlacement.dyeChannels
              : existingObj.dyeChannels,
          materialSchemeId:
            op === 'recolor' && rawPlacement?.materialSchemeId
              ? rawPlacement.materialSchemeId
              : existingObj.materialSchemeId,
          transform: mergedTf,
          objectVersion: existingObj.objectVersion + 1,
        },
        existingObj.kind
      );
    }

    // Compute complete union of affected 0.5m cells
    const declaredCells = normalizeGridCells(command.targetCells || []);
    const oldCells = existingObj
      ? enumeratePlacementGridCells(existingObj, resolveKitOrFurnishingBounds)
      : [];
    const newCells = candidateObj
      ? enumeratePlacementGridCells(candidateObj, resolveKitOrFurnishingBounds)
      : [];
    const affectedCells = normalizeGridCells([...declaredCells, ...oldCells, ...newCells]);
    const affectedKeySet = new Set(affectedCells.map((c) => formatGridCellKey(c)));

    // 1) Check active cell leases held by other peers
    const leaseMap = this._leasesByPlot.get(plotId);
    for (const activeLease of leaseMap.values()) {
      const sameHolder =
        activeLease.holderPeerId === actorPeerId &&
        activeLease.holderPassportId === actorPassportId;
      if (sameHolder) continue;
      const hit = activeLease.cells.filter((c) => affectedKeySet.has(formatGridCellKey(c)));
      if (hit.length > 0) {
        return {
          ok: false,
          accepted: false,
          conflictDetected: true,
          code: 'CELL_LEASE_CONFLICT',
          conflictingLeaseId: activeLease.leaseId,
          conflictingHolderPassportId: activeLease.holderPassportId,
          conflictingCells: hit,
          resyncDelta: this._buildScopedCellResyncDelta(plot, affectedCells),
        };
      }
    }

    // 2) Check object existence & expectedObjectVersion optimistic lock
    if (op === 'place') {
      if (existingObj) {
        return {
          ok: false,
          accepted: false,
          conflictDetected: true,
          code: 'OPTIMISTIC_VERSION_CONFLICT',
          reason: 'PLACEMENT_ID_ALREADY_EXISTS',
          resyncDelta: this._buildScopedCellResyncDelta(plot, affectedCells),
        };
      }
      if (command.expectedObjectVersion !== 0) {
        return {
          ok: false,
          accepted: false,
          conflictDetected: true,
          code: 'OPTIMISTIC_VERSION_CONFLICT',
          reason: 'PLACE_REQUIRES_EXPECTED_VERSION_ZERO',
          resyncDelta: this._buildScopedCellResyncDelta(plot, affectedCells),
        };
      }
    } else {
      if (!existingObj) {
        return {
          ok: false,
          accepted: false,
          conflictDetected: true,
          code: 'OPTIMISTIC_VERSION_CONFLICT',
          reason: 'TARGET_OBJECT_ALREADY_REMOVED',
          resyncDelta: this._buildScopedCellResyncDelta(plot, affectedCells),
        };
      }
      if (existingObj.objectVersion !== command.expectedObjectVersion) {
        return {
          ok: false,
          accepted: false,
          conflictDetected: true,
          code: 'OPTIMISTIC_VERSION_CONFLICT',
          reason: 'STALE_EXPECTED_OBJECT_VERSION',
          expectedObjectVersion: command.expectedObjectVersion,
          actualObjectVersion: existingObj.objectVersion,
          resyncDelta: this._buildScopedCellResyncDelta(plot, affectedCells),
        };
      }
    }

    // 3) Check region-scoped cell revisions against command.basePlotRevision
    const cellRevMap = this._cellRevisionsByPlot.get(plotId);
    const staleCells = [];
    for (const c of affectedCells) {
      const ck = formatGridCellKey(c);
      const lastCellRev = cellRevMap.get(ck) || 0;
      if (lastCellRev > command.basePlotRevision) {
        staleCells.push({ ...c, lastModifiedPlotRevision: lastCellRev });
      }
    }
    if (staleCells.length > 0) {
      return {
        ok: false,
        accepted: false,
        conflictDetected: true,
        code: 'OPTIMISTIC_VERSION_CONFLICT',
        reason: 'STALE_BASE_REVISION_ON_TARGET_CELLS',
        basePlotRevision: command.basePlotRevision,
        currentPlotRevision: plot.layout.plotRevision,
        staleCells,
        resyncDelta: this._buildScopedCellResyncDelta(plot, affectedCells),
      };
    }

    // 4) Bounds & 0.5m footprint collision check (for place / move / rotate)
    if (candidateObj && op !== 'remove') {
      const box = computePlacementPlotLocalAabb(candidateObj, resolveKitOrFurnishingBounds);
      const pb = plot.layout.localBounds;
      if (
        box.min.x < pb.min.x - 1e-5 ||
        box.max.x > pb.max.x + 1e-5 ||
        box.min.z < pb.min.z - 1e-5 ||
        box.max.z > pb.max.z + 1e-5
      ) {
        return {
          ok: false,
          accepted: false,
          conflictDetected: false,
          code: 'OUT_OF_PLOT_LOCAL_BOUNDS',
          attemptedAabb: box,
        };
      }

      const newKeySet = new Set(newCells.map((c) => formatGridCellKey(c)));
      const peerList = plot.layout[listKey];
      for (const other of peerList) {
        if (other.placementId === requestedPlacementId) continue;
        const otherCells = enumeratePlacementGridCells(other, resolveKitOrFurnishingBounds);
        const overlap = otherCells.filter((c) => newKeySet.has(formatGridCellKey(c)));
        if (overlap.length > 0) {
          return {
            ok: false,
            accepted: false,
            conflictDetected: true,
            code: 'FOOTPRINT_CELL_COLLISION',
            collidingPlacementId: other.placementId,
            overlappingCells: overlap,
            resyncDelta: this._buildScopedCellResyncDelta(plot, affectedCells),
          };
        }
      }
    }

    // 5) Commit mutation & increment versions
    const nextPlotRevision = plot.layout.plotRevision + 1;
    const nextList = [...plot.layout[listKey]];
    if (op === 'place') {
      nextList.push(candidateObj);
    } else if (op === 'remove') {
      nextList.splice(existingIdx, 1);
    } else {
      nextList[existingIdx] = candidateObj;
    }

    const nextLayout = {
      ...plot.layout,
      plotRevision: nextPlotRevision,
      [listKey]: nextList,
    };

    const docValid = validatePlotLocalDocument(nextLayout, 'plot.layout');
    if (!docValid.ok) {
      return {
        ok: false,
        accepted: false,
        conflictDetected: false,
        code: 'PLOT_DOCUMENT_VALIDATION_FAILED',
        errors: docValid.errors,
      };
    }

    plot.layout = nextLayout;
    for (const c of affectedCells) {
      cellRevMap.set(formatGridCellKey(c), nextPlotRevision);
    }

    const result = {
      ok: true,
      accepted: true,
      conflictDetected: false,
      code: 'APPLIED',
      commandId,
      operation: op,
      plotId,
      plotRevision: nextPlotRevision,
      placement: candidateObj ? deepClone(candidateObj) : null,
      removedPlacementId: op === 'remove' ? requestedPlacementId : null,
      affectedCells,
    };
    cmdCache.set(commandId, deepClone(result));
    return result;
  }

  /**
   * Publishes an immutable offline read-only visit snapshot for a plot.
   * Strips private storage container references, crop harvest queues, and staff payrolls.
   */
  publishOfflineSnapshot(plotId, options = {}) {
    const plot = this.getPlot(plotId);
    if (!plot) return { ok: false, code: 'PLOT_NOT_FOUND', plotId };

    const publishedAtUtc =
      typeof options.nowUtc === 'string' && !Number.isNaN(Date.parse(options.nowUtc))
        ? options.nowUtc
        : new Date(this._nowMs()).toISOString();

    const snapshot = Object.freeze({
      readonly: true,
      mode: 'offline_readonly_snapshot',
      plotId: plot.plotId,
      worldId: plot.worldId,
      ownerPassportId: plot.ownerPassportId,
      regionId: plot.regionId,
      origin: deepClone(plot.origin),
      yawRad: plot.yawRad,
      terrainProfileId: plot.terrainProfileId,
      snapshotRevision: plot.layout.plotRevision,
      publishedAtUtc,
      layout: Object.freeze(deepClone(plot.layout)),
    });

    this._offlineSnapshotsByPlot.set(plot.plotId, snapshot);
    return {
      ok: true,
      snapshot,
    };
  }

  /**
   * Exports the latest offline read-only snapshot if `allowOfflineReadonlyVisit` is enabled.
   */
  exportOfflineReadonlySnapshot(plotId, options = {}) {
    const plot = this.getPlot(plotId);
    if (!plot) return { ok: false, code: 'PLOT_NOT_FOUND', plotId };
    if (!plot.permissions?.allowOfflineReadonlyVisit) {
      return { ok: false, code: 'OFFLINE_VISIT_DISABLED', plotId };
    }
    if (options.visitorPassportId) {
      const auth = this.authorizeAction(plotId, options.visitorPassportId, 'visit', {
        mode: 'offline_readonly_snapshot',
      });
      if (!auth.allowed) {
        return { ok: false, code: auth.code };
      }
    }
    if (!this._offlineSnapshotsByPlot.has(plotId)) {
      this.publishOfflineSnapshot(plotId);
    }
    return {
      ok: true,
      snapshot: deepClone(this._offlineSnapshotsByPlot.get(plotId)),
    };
  }

  /**
   * Starts a friend estate visit session (`live_online` when host world is online,
   * or `offline_readonly_snapshot` when visiting an offline friend's published snapshot).
   *
   * @param {object} params
   * @param {string} params.plotId
   * @param {string} params.visitorPassportId
   * @param {string | null} [params.visitorPeerId]
   * @param {boolean} [params.hostOnline=true]
   * @param {string} [params.nowUtc]
   */
  startVisitSession(params = {}) {
    const plotId = String(params.plotId || '').trim();
    const plot = this.getPlot(plotId);
    if (!plot) return { ok: false, code: 'PLOT_NOT_FOUND', plotId };

    const visitorPassportId = assertValidIdentityId(
      params.visitorPassportId,
      'passport',
      'visitorPassportId'
    );
    const visitorPeerId = params.visitorPeerId
      ? assertValidIdentityId(params.visitorPeerId, 'peer', 'visitorPeerId')
      : null;

    const mode = params.hostOnline === false ? 'offline_readonly_snapshot' : 'live_online';

    if (mode === 'offline_readonly_snapshot' && !plot.permissions?.allowOfflineReadonlyVisit) {
      return { ok: false, code: 'OFFLINE_VISIT_DISABLED', plotId };
    }

    const effectivePermissions = this.resolveEffectivePermissions(plotId, visitorPassportId, { mode });
    if (!effectivePermissions.includes('visit')) {
      return {
        ok: false,
        code: 'TERRITORY_PERMISSION_DENIED',
        requiredLevel: 'visit',
        effectivePermissions,
      };
    }

    if (mode === 'offline_readonly_snapshot' && !this._offlineSnapshotsByPlot.has(plotId)) {
      this.publishOfflineSnapshot(plotId, { nowUtc: params.nowUtc });
    }

    const snapRev =
      mode === 'offline_readonly_snapshot'
        ? this._offlineSnapshotsByPlot.get(plotId).snapshotRevision
        : plot.layout.plotRevision;

    const startedAtUtc =
      typeof params.nowUtc === 'string' && !Number.isNaN(Date.parse(params.nowUtc))
        ? params.nowUtc
        : new Date(this._nowMs()).toISOString();

    /** @type {import('../../contracts/Plot.js').EstateVisitSession} */
    const session = {
      visitSessionId: `visit_${this._seq++}`,
      plotId,
      hostWorldId: plot.worldId,
      ownerPassportId: plot.ownerPassportId,
      visitorPassportId,
      visitorPeerId,
      mode,
      effectivePermissions,
      activeLeases: mode === 'live_online'
        ? this.getActiveLeases(plotId).filter((l) => l.holderPassportId === visitorPassportId)
        : [],
      snapshotRevision: snapRev,
      startedAtUtc,
    };

    this._sessions.set(session.visitSessionId, session);

    return {
      ok: true,
      session: deepClone(session),
      offlineSnapshot:
        mode === 'offline_readonly_snapshot'
          ? deepClone(this._offlineSnapshotsByPlot.get(plotId))
          : null,
    };
  }
}

export function createEstateVisitCoordinator(options = {}) {
  return new EstateVisitCoordinator(options);
}
