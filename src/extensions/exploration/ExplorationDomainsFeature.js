/**
 * @file src/extensions/exploration/ExplorationDomainsFeature.js
 * WP-05-06 Tier-2 GameFeature Implementation for Pelagic Eight Islands,
 * Floating Sky Archipelago, and Deep Subterranean Labyrinth / Underdark Domains.
 *
 * Strictly conforms to `GameFeature` and `FeatureContext` in `src/contracts/Features.d.ts`:
 *   - Coalesces concurrent `initialize(ctx)` calls into a single shared Promise.
 *   - Interacts solely via `FeatureContext` (`events`, `resources`, `spatial`) with
 *     0 direct global mutations, 0 `window.addEventListener('keydown')`, and 0 private RAF loops.
 *   - Preserves persisted save slice verbatim when disabled, and detects saves located inside
 *     offshore islands, floating islands, or deep dungeons for safe recovery or on-demand loading.
 */

import { SPATIAL_DOMAIN_IDS } from '../../ui/maps/index.js';
import { PelagicEightIslandsRegistry } from './PelagicEightIslandsRegistry.js';
import {
  DomainTransitionAndSaveCoordinator,
  sanitizeOverworldSurfacePosition,
} from './DomainTransitionAndSaveCoordinator.js';

export const EXPLORATION_DOMAINS_FEATURE_ID = 'exploration-domains';

export const EXPLORATION_DOMAIN_EVENTS = Object.freeze({
  ENTER_SUBTERRANEAN: 'exploration:enter-subterranean',
  SWITCH_SUBTERRANEAN_FLOOR: 'exploration:switch-subterranean-floor',
  ENTER_PELAGIC_ISLAND: 'exploration:enter-pelagic-island',
  ENTER_FLOATING_ISLAND: 'exploration:enter-floating-island',
  UPDATE_PLAYER_POSITION: 'exploration:update-player-position',
  RETURN_TO_SURFACE: 'exploration:return-to-surface',
  DOMAIN_CHANGED: 'exploration:domain-changed',
});

function clonePlainJson(value) {
  if (value === null || value === undefined) return value;
  return JSON.parse(JSON.stringify(value));
}

export class ExplorationDomainsFeature {
  constructor(options = {}) {
    this.id = String(options.id || EXPLORATION_DOMAINS_FEATURE_ID);
    this.tier = options.tier === 1 ? 1 : 2;
    this.dependencies = Object.freeze(
      Array.isArray(options.dependencies) ? [...options.dependencies] : []
    );

    this._state = options.enabled === false ? 'DISABLED' : 'UNLOADED';
    this._ctx = null;
    this._initPromise = null;
    this._disposers = [];
    this._preservedDisabledSnapshot = null;
    this._pendingDisabledDomainRecovery = null;

    this.islandsRegistry =
      options.islandsRegistry instanceof PelagicEightIslandsRegistry
        ? options.islandsRegistry
        : new PelagicEightIslandsRegistry(options);

    this.coordinator =
      options.coordinator instanceof DomainTransitionAndSaveCoordinator
        ? options.coordinator
        : new DomainTransitionAndSaveCoordinator({
            ...options,
            islandsRegistry: this.islandsRegistry,
            onDomainChanged: (evt) => {
              if (this._state === 'ACTIVE' && this._ctx?.events?.emit) {
                this._ctx.events.emit(EXPLORATION_DOMAIN_EVENTS.DOMAIN_CHANGED, evt);
              }
            },
          });
  }

  get state() {
    return this._state;
  }

  /**
   * Static helper inspecting a persisted feature snapshot to determine whether the saved
   * player is currently situated inside an expansion subdomain (ship/pelagic island,
   * floating island, or deep subterranean floor) requiring module activation or safe recovery.
   */
  static requiresExpansionDomainForSave(snapshot) {
    if (!snapshot || typeof snapshot !== 'object') return false;
    const dom = snapshot.activeDomain;
    if (!dom || typeof dom !== 'object') return false;
    return (
      dom.spatialDomainId !== undefined &&
      dom.spatialDomainId !== SPATIAL_DOMAIN_IDS.OVERWORLD
    );
  }

  initialize(ctx) {
    if (this._state === 'DISABLED') {
      return Promise.resolve();
    }
    if (this._state === 'READY' || this._state === 'ACTIVE' || this._state === 'SUSPENDED') {
      return Promise.resolve();
    }
    if (this._initPromise) {
      return this._initPromise;
    }

    this._state = 'LOADING';
    this._initPromise = Promise.resolve()
      .then(() => {
        if (!ctx || typeof ctx !== 'object') {
          throw new Error('ExplorationDomainsFeature.initialize requires a valid FeatureContext');
        }
        this._ctx = ctx;

        const integrity = this.islandsRegistry.validateAllEightIslandsIntegrity();
        if (!integrity.ok) {
          throw new Error(`PelagicEightIslandsRegistry integrity check failed: ${integrity.issues.join('; ')}`);
        }

        if (ctx.resources && typeof ctx.resources.track === 'function') {
          ctx.resources.track({
            dispose: () => {
              this._unsubscribeEventHandlers();
            },
          });
        }

        this._state = 'READY';
      })
      .catch((err) => {
        this._state = 'FAILED';
        throw err;
      })
      .finally(() => {
        this._initPromise = null;
      });

    return this._initPromise;
  }

  _subscribeEventHandlers() {
    this._unsubscribeEventHandlers();
    const events = this._ctx?.events;
    if (!events || typeof events.on !== 'function') return;

    const bindings = [
      [
        EXPLORATION_DOMAIN_EVENTS.ENTER_SUBTERRANEAN,
        (payload) => this.coordinator.enterSubterraneanDomain(payload || {}),
      ],
      [
        EXPLORATION_DOMAIN_EVENTS.SWITCH_SUBTERRANEAN_FLOOR,
        (payload) => this.coordinator.switchSubterraneanFloor(payload || {}),
      ],
      [
        EXPLORATION_DOMAIN_EVENTS.ENTER_PELAGIC_ISLAND,
        (payload) => this.coordinator.enterPelagicIslandDomain(payload || {}),
      ],
      [
        EXPLORATION_DOMAIN_EVENTS.ENTER_FLOATING_ISLAND,
        (payload) => this.coordinator.enterFloatingIslandDomain(payload || {}),
      ],
      [
        EXPLORATION_DOMAIN_EVENTS.UPDATE_PLAYER_POSITION,
        (payload) =>
          this.coordinator.updateInPlacePlayerPosition(payload?.position || payload || {}, payload || {}),
      ],
      [
        EXPLORATION_DOMAIN_EVENTS.RETURN_TO_SURFACE,
        (payload) => this.coordinator.returnToSurface(payload || {}),
      ],
    ];

    for (const [topic, handler] of bindings) {
      const unsub = events.on(topic, handler);
      if (typeof unsub === 'function') {
        this._disposers.push(unsub);
      }
    }
  }

  _unsubscribeEventHandlers() {
    while (this._disposers.length > 0) {
      const fn = this._disposers.pop();
      try {
        fn();
      } catch (_err) {
        // Ignore idempotent unsubscribe cleanup failures
      }
    }
  }

  async activate() {
    if (this._state === 'DISABLED') {
      return;
    }
    if (this._state === 'ACTIVE') {
      return;
    }
    if (this._state !== 'READY' && this._state !== 'SUSPENDED') {
      throw new Error(`Cannot activate ExplorationDomainsFeature from state "${this._state}"`);
    }
    this._subscribeEventHandlers();
    this._state = 'ACTIVE';
    if (this._preservedDisabledSnapshot) {
      const pending = this._preservedDisabledSnapshot;
      this._preservedDisabledSnapshot = null;
      this._pendingDisabledDomainRecovery = null;
      this.coordinator.restoreFromSaveSnapshot(pending);
    }
  }

  suspend() {
    if (this._state !== 'ACTIVE') return;
    this._unsubscribeEventHandlers();
    this._state = 'SUSPENDED';
  }

  disablePreservingSaveSlice() {
    if (this._state === 'ACTIVE') {
      this.suspend();
    }
    if (!this._preservedDisabledSnapshot) {
      this._preservedDisabledSnapshot = this.coordinator.createInPlaceSaveSnapshot();
    }
    this._state = 'DISABLED';
  }

  getPendingDisabledDomainRecovery() {
    return this._pendingDisabledDomainRecovery
      ? clonePlainJson(this._pendingDisabledDomainRecovery)
      : null;
  }

  /**
   * Compatible recovery flow when a historical save had the player inside a ship/island,
   * floating island, or deep dungeon while this optional feature is disabled:
   * preserves the full persisted expansion save slice untouched while computing a safe
   * overworld `surfaceReturnAnchor` fallback position for the player character.
   */
  recoverPlayerToSafeSurfaceWhileDisabled(partyUnits = []) {
    if (!this._pendingDisabledDomainRecovery) {
      return { ok: false, reason: 'no_pending_disabled_domain_recovery' };
    }
    const safePos = sanitizeOverworldSurfacePosition(
      this._pendingDisabledDomainRecovery.safeSurfaceFallbackPos,
      8.5
    );
    const units = Array.isArray(partyUnits) ? partyUnits.filter(Boolean) : [];
    units.forEach((u, idx) => {
      if (u?.position && typeof u.position === 'object') {
        u.position.x = Number((safePos.x + (idx % 2) * 0.9).toFixed(3));
        u.position.y = safePos.y;
        u.position.z = Number((safePos.z + Math.floor(idx / 2) * 0.9).toFixed(3));
      }
    });
    return {
      ok: true,
      recoveredToSurfacePos: safePos,
      preservedExpansionSaveSlice: true,
    };
  }

  serialize() {
    if (this._state === 'DISABLED' && this._preservedDisabledSnapshot) {
      return clonePlainJson(this._preservedDisabledSnapshot);
    }
    return this.coordinator.createInPlaceSaveSnapshot();
  }

  async restore(snapshot) {
    if (!snapshot || typeof snapshot !== 'object') {
      return;
    }

    if (this._state === 'DISABLED') {
      this._preservedDisabledSnapshot = clonePlainJson(snapshot);
      if (ExplorationDomainsFeature.requiresExpansionDomainForSave(snapshot)) {
        const safeSurface = sanitizeOverworldSurfacePosition(
          snapshot.surfaceReturnAnchor?.position || { x: 0, y: 8.5, z: 0, yaw: 0 },
          8.5
        );
        this._pendingDisabledDomainRecovery = {
          requiresModuleOrRecovery: true,
          savedDomainKey: snapshot.activeDomain?.mapDomainKey || 'unknown',
          savedZoneId: snapshot.activeDomain?.zoneId || null,
          savedFloorIndex: snapshot.activeDomain?.floorIndex ?? 0,
          safeSurfaceFallbackPos: safeSurface,
        };
      } else {
        this._pendingDisabledDomainRecovery = null;
      }
      return;
    }

    this._preservedDisabledSnapshot = null;
    this._pendingDisabledDomainRecovery = null;
    this.coordinator.restoreFromSaveSnapshot(snapshot);
  }

  async dispose() {
    if (this._state === 'DISPOSED') return;
    if (this._state === 'ACTIVE') {
      this.suspend();
    } else {
      this._unsubscribeEventHandlers();
    }
    this.coordinator._teardownMountedSubdomainLayers('feature_disposed');
    this._ctx = null;
    this._state = 'DISPOSED';
  }
}

export function createExplorationDomainsFeature(options = {}) {
  return new ExplorationDomainsFeature(options);
}

export default ExplorationDomainsFeature;
