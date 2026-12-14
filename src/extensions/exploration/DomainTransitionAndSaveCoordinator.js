/**
 * @file src/extensions/exploration/DomainTransitionAndSaveCoordinator.js
 * WP-05-06 Multi-Domain Entry, Intra-Domain Floor Switching, In-Place Save/Reload,
 * Surface Return Anchor & Zero Cross-Domain Coordinate Pollution Coordinator.
 *
 * Coordinates spatial transitions and persistence across:
 *   - OVERWORLD (0 / 'overworld')
 *   - SUBTERRANEAN (1 / 'subterranean': 100-floor Aincrad Labyrinth & 6-stratum Underdark)
 *   - FLOATING_ISLAND (2 / 'floating_island': high-altitude sky archipelago)
 *   - VESSEL_DECK (3 / 'maritime': seafaring vessels & 8 pelagic offshore islands)
 *   - INTERIOR_INSTANCE (4 / 'interior')
 */

import { SEA_LEVEL_Y } from '../../world/MacroWorldGraph.js';
import {
  SPATIAL_DOMAIN_IDS,
  MapDomainResolver,
  SubterraneanFogMapModel,
  buildDeterministicSubterraneanTopology,
  normalizeMapDomainKey,
} from '../../ui/maps/index.js';
import {
  PelagicEightIslandsRegistry,
  MAINLAND_RETURN_HARBORS_BY_ID,
} from './PelagicEightIslandsRegistry.js';

export const DOMAIN_COORDINATOR_SCHEMA_VERSION = 1;
export const DEFAULT_SUBTERRANEAN_FLOOR_STRIDE_Y = 18.0;
export const DEFAULT_SUBTERRANEAN_BASE_Y = -6.0;
export const MIN_FLOATING_ISLAND_ALTITUDE_M = 32.0;

function toFinite(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function cloneJson(value) {
  if (value === null || value === undefined) return value;
  return JSON.parse(JSON.stringify(value));
}

function toNegativeSubterraneanFloorIndex(floorIndexOrNumber) {
  const n = Math.trunc(toFinite(floorIndexOrNumber, -1));
  if (n === 0) return -1;
  return n < 0 ? n : -Math.abs(n);
}

function toPositiveFloorNumber(floorIndexOrNumber) {
  const n = Math.trunc(toFinite(floorIndexOrNumber, 1));
  if (n === 0) return 1;
  return Math.abs(n);
}

/**
 * Sanitizes an overworld surface coordinate so negative subterranean dungeon Y values
 * (`y < 0`) NEVER leak onto overworld terrain or surface return anchors.
 */
export function sanitizeOverworldSurfacePosition(rawPos = {}, fallbackSurfaceY = 8.5) {
  const safeFallbackY = Math.max(0, toFinite(fallbackSurfaceY, 8.5));
  const rawY = toFinite(rawPos?.y, safeFallbackY);
  return {
    x: Number(toFinite(rawPos?.x, 0).toFixed(3)),
    y: Number((rawY < 0 ? safeFallbackY : rawY).toFixed(3)),
    z: Number(toFinite(rawPos?.z, 0).toFixed(3)),
    yaw: Number(toFinite(rawPos?.yaw, 0).toFixed(4)),
  };
}

/**
 * Sanitizes a subterranean floor coordinate so dungeon Y remains strictly in subterranean
 * negative elevation space (`y < 0`) and never inherits high-altitude sky/surface elevation.
 */
export function sanitizeSubterraneanLocalPosition(rawPos = {}, floorIndex = -1, explicitBaseY = null) {
  const fIdx = toNegativeSubterraneanFloorIndex(floorIndex);
  const fNum = Math.abs(fIdx);
  const defaultFloorY =
    explicitBaseY !== null && Number.isFinite(Number(explicitBaseY))
      ? Number(explicitBaseY)
      : DEFAULT_SUBTERRANEAN_BASE_Y - (fNum - 1) * DEFAULT_SUBTERRANEAN_FLOOR_STRIDE_Y;
  const rawY = toFinite(rawPos?.y, defaultFloorY);
  const safeY = rawY >= 0 ? defaultFloorY : rawY;
  return {
    x: Number(toFinite(rawPos?.x, 0).toFixed(3)),
    y: Number(safeY.toFixed(3)),
    z: Number(toFinite(rawPos?.z, 0).toFixed(3)),
    yaw: Number(toFinite(rawPos?.yaw, 0).toFixed(4)),
  };
}

export class DomainTransitionAndSaveCoordinator {
  constructor(options = {}) {
    this.mapResolver =
      options.mapResolver instanceof MapDomainResolver
        ? options.mapResolver
        : new MapDomainResolver({
            discoveryRadiusMeters: toFinite(options.discoveryRadiusMeters, 15.0),
          });
    this.islandsRegistry =
      options.islandsRegistry instanceof PelagicEightIslandsRegistry
        ? options.islandsRegistry
        : new PelagicEightIslandsRegistry({ seaLevelY: options.seaLevelY ?? SEA_LEVEL_Y });

    this._onDomainChanged = typeof options.onDomainChanged === 'function' ? options.onDomainChanged : null;
    this._runtimeAdapters = {
      labyrinthController: options.labyrinthController || null,
      maritimeDirector: options.maritimeDirector || null,
      subterraneanDirector: options.subterraneanDirector || null,
      sceneLayerUnmountHook: typeof options.sceneLayerUnmountHook === 'function' ? options.sceneLayerUnmountHook : null,
    };

    this._topologiesByFloorKey = new Map();
    this._floatingIslandSpecsById = new Map();
    this._mountedSceneLayerTokens = new Set();
    this._transitionHistory = [];

    this._surfaceReturnAnchor = null;
    this._activeDomain = this._createDefaultOverworldDomainState(options.initialOverworldPos);
  }

  _createDefaultOverworldDomainState(pos = null) {
    const cleanPos = sanitizeOverworldSurfacePosition(pos || { x: 0, y: 8.5, z: 0, yaw: 0 }, 8.5);
    return {
      spatialDomainId: SPATIAL_DOMAIN_IDS.OVERWORLD,
      mapDomainKey: 'overworld',
      subKind: 'overworld_surface',
      zoneId: 'continent_sword_bay_overworld',
      zoneNameZh: '剑湾四国地表大陆',
      floorIndex: 0,
      floorNumber: 0,
      localPos: cleanPos,
      seed: 'cinder_v19_overworld',
    };
  }

  bindRuntimeAdapters(adapters = {}) {
    if (adapters.labyrinthController !== undefined) {
      this._runtimeAdapters.labyrinthController = adapters.labyrinthController;
    }
    if (adapters.maritimeDirector !== undefined) {
      this._runtimeAdapters.maritimeDirector = adapters.maritimeDirector;
    }
    if (adapters.subterraneanDirector !== undefined) {
      this._runtimeAdapters.subterraneanDirector = adapters.subterraneanDirector;
    }
    if (typeof adapters.sceneLayerUnmountHook === 'function') {
      this._runtimeAdapters.sceneLayerUnmountHook = adapters.sceneLayerUnmountHook;
    }
    return this;
  }

  getActiveDomainState() {
    return cloneJson(this._activeDomain);
  }

  getSurfaceReturnAnchor() {
    return this._surfaceReturnAnchor ? cloneJson(this._surfaceReturnAnchor) : null;
  }

  getMountedSceneLayerTokens() {
    return [...this._mountedSceneLayerTokens];
  }

  getTransitionHistory() {
    return cloneJson(this._transitionHistory);
  }

  _recordTransition(eventKind, details = {}) {
    const entry = {
      seq: this._transitionHistory.length + 1,
      eventKind,
      spatialDomainId: this._activeDomain.spatialDomainId,
      mapDomainKey: this._activeDomain.mapDomainKey,
      zoneId: this._activeDomain.zoneId,
      floorIndex: this._activeDomain.floorIndex,
      localPos: { ...this._activeDomain.localPos },
      ...details,
    };
    this._transitionHistory.push(entry);
    if (this._transitionHistory.length > 64) {
      this._transitionHistory.shift();
    }
    if (this._onDomainChanged) {
      this._onDomainChanged(cloneJson(entry));
    }
  }

  _teardownMountedSubdomainLayers(reason = 'domain_switch') {
    const tornDown = [...this._mountedSceneLayerTokens];
    this._mountedSceneLayerTokens.clear();
    if (this._runtimeAdapters.sceneLayerUnmountHook && tornDown.length > 0) {
      for (const token of tornDown) {
        this._runtimeAdapters.sceneLayerUnmountHook(token, reason);
      }
    }
    return tornDown;
  }

  _captureOrPreserveSurfaceReturnAnchor(options = {}) {
    if (this._activeDomain.spatialDomainId === SPATIAL_DOMAIN_IDS.OVERWORLD || !this._surfaceReturnAnchor) {
      const basePos =
        options.surfaceReturnPos ||
        (Array.isArray(options.partyUnits) && options.partyUnits[0]?.position
          ? options.partyUnits[0].position
          : this._activeDomain.spatialDomainId === SPATIAL_DOMAIN_IDS.OVERWORLD
            ? this._activeDomain.localPos
            : { x: 0, y: 8.5, z: 0, yaw: 0 });
      const cleanAnchorPos = sanitizeOverworldSurfacePosition(basePos, options.fallbackSurfaceY ?? 8.5);
      const units = Array.isArray(options.partyUnits) ? options.partyUnits.filter(Boolean) : [];
      const partyPositions = units.map((u, idx) => ({
        unitId: String(u.id || `member_${idx}`),
        position: sanitizeOverworldSurfacePosition(
          u.position || {
            x: cleanAnchorPos.x + (idx % 2) * 0.9,
            y: cleanAnchorPos.y,
            z: cleanAnchorPos.z + Math.floor(idx / 2) * 0.9,
          },
          cleanAnchorPos.y
        ),
      }));

      this._surfaceReturnAnchor = {
        spatialDomainId: SPATIAL_DOMAIN_IDS.OVERWORLD,
        mapDomainKey: 'overworld',
        regionId: String(options.regionId || 'continent_sword_bay_overworld'),
        entranceId: options.entranceId ? String(options.entranceId) : null,
        harborId: options.harborId ? String(options.harborId) : null,
        position: cleanAnchorPos,
        partyPositions,
      };
    }
    return this._surfaceReturnAnchor;
  }

  _applyPositionToPartyUnits(targetPos, partyUnits = []) {
    const units = Array.isArray(partyUnits) ? partyUnits.filter(Boolean) : [];
    units.forEach((u, idx) => {
      if (u && u.position && typeof u.position === 'object') {
        u.position.x = Number((targetPos.x + (idx === 0 ? 0 : ((idx % 2) - 0.5) * 0.85)).toFixed(3));
        u.position.y = Number(targetPos.y.toFixed(3));
        u.position.z = Number((targetPos.z + (idx === 0 ? 0 : Math.floor(idx / 2) * 0.85)).toFixed(3));
      }
    });
  }

  _makeFloorKey(dungeonId, floorIndex) {
    return `${String(dungeonId)}::B${Math.abs(toNegativeSubterraneanFloorIndex(floorIndex))}`;
  }

  _getOrBuildSubterraneanTopology(dungeonId, floorIndex, explicitTopology = null, seed = null) {
    const fIdx = toNegativeSubterraneanFloorIndex(floorIndex);
    const key = this._makeFloorKey(dungeonId, fIdx);
    if (explicitTopology && Array.isArray(explicitTopology.rooms) && explicitTopology.rooms.length > 0) {
      const normalized = {
        floorIndex: fIdx,
        rooms: explicitTopology.rooms.map((r) => ({ ...r, floorIndex: fIdx })),
        corridors: Array.isArray(explicitTopology.corridors)
          ? explicitTopology.corridors.map((c) => ({ ...c, floorIndex: fIdx }))
          : [],
        doors: Array.isArray(explicitTopology.doors)
          ? explicitTopology.doors.map((d) => ({ ...d, floorIndex: fIdx }))
          : [],
        stairs: Array.isArray(explicitTopology.stairs)
          ? explicitTopology.stairs.map((s) => ({ ...s, floorIndex: fIdx }))
          : [],
      };
      this._topologiesByFloorKey.set(key, normalized);
      return normalized;
    }
    if (this._topologiesByFloorKey.has(key)) {
      return this._topologiesByFloorKey.get(key);
    }
    const generated = buildDeterministicSubterraneanTopology(seed || dungeonId, fIdx);
    this._topologiesByFloorKey.set(key, generated);
    return generated;
  }

  /* ==========================================================================
   * 1. SUBTERRANEAN DOMAIN (Aincrad 100-Floor Labyrinth & 6-Stratum Underdark)
   * ======================================================================== */

  enterSubterraneanDomain(options = {}) {
    const dungeonId = String(options.dungeonId || options.entranceId || 'aincrad_labyrinth_main');
    const dungeonNameZh = String(options.dungeonNameZh || '艾恩葛朗特深渊迷宫');
    const floorIndex =
      options.floorIndex !== undefined
        ? toNegativeSubterraneanFloorIndex(options.floorIndex)
        : -toPositiveFloorNumber(options.floorNumber ?? 1);
    const floorNumber = Math.abs(floorIndex);
    const seed = String(options.seed || `sub::${dungeonId}`);

    this._captureOrPreserveSurfaceReturnAnchor({
      surfaceReturnPos: options.surfaceReturnPos,
      entranceId: options.entranceId || dungeonId,
      regionId: options.regionId,
      partyUnits: options.partyUnits,
    });

    const tornDownLayers = this._teardownMountedSubdomainLayers('enter_subterranean');
    const topology = this._getOrBuildSubterraneanTopology(dungeonId, floorIndex, options.topology, seed);
    const entryRoom = topology.rooms[0] || { x: 0, z: 0 };
    const defaultSpawn = {
      x: toFinite(entryRoom.x, 0),
      y: DEFAULT_SUBTERRANEAN_BASE_Y - (floorNumber - 1) * DEFAULT_SUBTERRANEAN_FLOOR_STRIDE_Y,
      z: toFinite(entryRoom.z, 0),
      yaw: 0,
    };
    const spawnPos = sanitizeSubterraneanLocalPosition(options.spawnPos || defaultSpawn, floorIndex, defaultSpawn.y);

    const fogModel = this.mapResolver.getOrCreateFogModel(dungeonId);
    fogModel.revealAtPosition(
      floorIndex,
      spawnPos.x,
      spawnPos.z,
      toFinite(options.discoveryRadiusMeters, 15.0),
      topology
    );

    const layerToken = `subterranean::${dungeonId}::B${floorNumber}`;
    this._mountedSceneLayerTokens.add(layerToken);

    this._activeDomain = {
      spatialDomainId: SPATIAL_DOMAIN_IDS.SUBTERRANEAN,
      mapDomainKey: 'subterranean',
      subKind: options.subKind === 'underdark_stratum' ? 'underdark_stratum' : 'aincrad_labyrinth',
      zoneId: dungeonId,
      zoneNameZh: dungeonNameZh,
      floorIndex,
      floorNumber,
      localPos: spawnPos,
      seed,
    };

    this._applyPositionToPartyUnits(spawnPos, options.partyUnits);
    const resolvedMap = this.resolveActiveMapState();
    this._recordTransition('enter_subterranean', {
      tornDownLayers,
      mountedLayer: layerToken,
      surfaceReturnAnchor: cloneJson(this._surfaceReturnAnchor?.position),
    });

    return {
      ok: true,
      domainState: this.getActiveDomainState(),
      surfaceReturnAnchor: this.getSurfaceReturnAnchor(),
      resolvedMap,
    };
  }

  /**
   * Switches between subterranean floors (`floor N <-> floor N+1` / `B1 -> B2 -> B3 -> B2`),
   * atomically tearing down the previous floor's scene layer token, updating `floorIndex`,
   * preserving per-floor fog-of-war isolation, and syncing `MapDomainResolver`.
   */
  switchSubterraneanFloor(options = {}) {
    if (this._activeDomain.spatialDomainId !== SPATIAL_DOMAIN_IDS.SUBTERRANEAN) {
      return { ok: false, reason: 'not_in_subterranean_domain' };
    }

    const dungeonId = this._activeDomain.zoneId;
    const prevFloorIndex = this._activeDomain.floorIndex;
    let nextFloorIndex;
    if (options.targetFloorIndex !== undefined) {
      nextFloorIndex = toNegativeSubterraneanFloorIndex(options.targetFloorIndex);
    } else if (options.targetFloorNumber !== undefined) {
      nextFloorIndex = -toPositiveFloorNumber(options.targetFloorNumber);
    } else if (options.direction === 'up' || options.direction === 'prev') {
      if (prevFloorIndex >= -1) {
        return this.returnToSurface({ partyUnits: options.partyUnits });
      }
      nextFloorIndex = prevFloorIndex + 1;
    } else {
      nextFloorIndex = prevFloorIndex - 1;
    }

    const nextFloorNumber = Math.abs(nextFloorIndex);
    const tornDownLayers = this._teardownMountedSubdomainLayers('subterranean_floor_switch');

    const topology = this._getOrBuildSubterraneanTopology(
      dungeonId,
      nextFloorIndex,
      options.topology,
      this._activeDomain.seed
    );

    const goingUp = nextFloorIndex > prevFloorIndex;
    const targetStair = Array.isArray(topology.stairs)
      ? topology.stairs.find((s) => (goingUp ? s.direction === 'down' : s.direction === 'up'))
      : null;
    const fallbackRoom = goingUp
      ? topology.rooms[topology.rooms.length - 1] || topology.rooms[0]
      : topology.rooms[0];

    const defaultArrival = {
      x: toFinite(targetStair?.x ?? fallbackRoom?.x, 0),
      y: DEFAULT_SUBTERRANEAN_BASE_Y - (nextFloorNumber - 1) * DEFAULT_SUBTERRANEAN_FLOOR_STRIDE_Y,
      z: toFinite(targetStair?.z ?? fallbackRoom?.z, 0),
      yaw: this._activeDomain.localPos.yaw || 0,
    };

    const arrivalPos = sanitizeSubterraneanLocalPosition(
      options.arrivalSpawnPos || defaultArrival,
      nextFloorIndex,
      defaultArrival.y
    );

    const fogModel = this.mapResolver.getOrCreateFogModel(dungeonId);
    fogModel.revealAtPosition(
      nextFloorIndex,
      arrivalPos.x,
      arrivalPos.z,
      toFinite(options.discoveryRadiusMeters, 15.0),
      topology
    );

    const layerToken = `subterranean::${dungeonId}::B${nextFloorNumber}`;
    this._mountedSceneLayerTokens.add(layerToken);

    this._activeDomain = {
      ...this._activeDomain,
      floorIndex: nextFloorIndex,
      floorNumber: nextFloorNumber,
      localPos: arrivalPos,
    };

    this._applyPositionToPartyUnits(arrivalPos, options.partyUnits);
    const resolvedMap = this.resolveActiveMapState();
    this._recordTransition('switch_subterranean_floor', {
      fromFloorIndex: prevFloorIndex,
      toFloorIndex: nextFloorIndex,
      tornDownLayers,
      mountedLayer: layerToken,
    });

    return {
      ok: true,
      previousFloorIndex: prevFloorIndex,
      floorIndex: nextFloorIndex,
      floorNumber: nextFloorNumber,
      spawnPos: { ...arrivalPos },
      tornDownLayers,
      mountedSceneLayers: this.getMountedSceneLayerTokens(),
      resolvedMap,
    };
  }

  /* ==========================================================================
   * 2. PELAGIC EIGHT ISLANDS & MARITIME DOMAIN
   * ======================================================================== */

  enterPelagicIslandDomain(options = {}) {
    const landingRes = this.islandsRegistry.landOnIsland(options.islandId, {
      vesselInstanceId: options.vesselInstanceId,
      vesselArchetypeId: options.vesselArchetypeId,
      vesselAnchoragePos: options.vesselAnchoragePos,
      originHarborId: options.originHarborId,
      customLandingPos: options.landingPos,
    });
    if (!landingRes.ok) {
      return landingRes;
    }

    const originHarbor =
      MAINLAND_RETURN_HARBORS_BY_ID[options.originHarborId] ||
      MAINLAND_RETURN_HARBORS_BY_ID[landingRes.returnVoyageRoute.homeHarborId] ||
      MAINLAND_RETURN_HARBORS_BY_ID.harbor_01_seagull_estuary_port;

    this._captureOrPreserveSurfaceReturnAnchor({
      surfaceReturnPos: options.surfaceReturnPos || originHarbor.pierDisembarkPos,
      harborId: originHarbor.harborId,
      regionId: 'southern_pelagic_coast',
      partyUnits: options.partyUnits,
      fallbackSurfaceY: originHarbor.pierDisembarkPos.y,
    });

    const tornDownLayers = this._teardownMountedSubdomainLayers('enter_pelagic_island');
    const layerToken = `pelagic_island::${landingRes.islandId}`;
    this._mountedSceneLayerTokens.add(layerToken);

    const localPos = {
      x: landingRes.landingAnchorPos.x,
      y: landingRes.landingAnchorPos.y,
      z: landingRes.landingAnchorPos.z,
      yaw: toFinite(landingRes.landingAnchorPos.yaw ?? landingRes.landingAnchorPos.yawRad, 0),
    };

    this._activeDomain = {
      spatialDomainId: SPATIAL_DOMAIN_IDS.VESSEL_DECK,
      mapDomainKey: 'maritime',
      subKind: 'pelagic_island_ashore',
      zoneId: landingRes.islandId,
      zoneNameZh: landingRes.islandNameZh,
      floorIndex: 0,
      floorNumber: 0,
      localPos,
      seed: `pelagic::${landingRes.islandId}`,
    };

    this._applyPositionToPartyUnits(localPos, options.partyUnits);
    const resolvedMap = this.resolveActiveMapState();
    this._recordTransition('enter_pelagic_island', {
      islandId: landingRes.islandId,
      tornDownLayers,
      mountedLayer: layerToken,
    });

    return {
      ok: true,
      islandLanding: landingRes,
      domainState: this.getActiveDomainState(),
      surfaceReturnAnchor: this.getSurfaceReturnAnchor(),
      resolvedMap,
    };
  }

  /* ==========================================================================
   * 3. FLOATING SKY ISLAND DOMAIN
   * ======================================================================== */

  enterFloatingIslandDomain(options = {}) {
    const floatingIslandId = String(options.floatingIslandId || 'island_starfall_crystal_monolith_sanctuary');
    const islandNameZh = String(options.islandNameZh || '悬浮奥术巨晶方尖碑圣所岛');

    this._captureOrPreserveSurfaceReturnAnchor({
      surfaceReturnPos: options.surfaceReturnPos,
      regionId: options.regionId || 'sky_roost_departure',
      partyUnits: options.partyUnits,
    });

    const tornDownLayers = this._teardownMountedSubdomainLayers('enter_floating_island');
    const rawLanding = options.landingPos || { x: 520.0, y: 210.0, z: -560.0, yaw: 0 };
    const safeAltitudeY = Math.max(
      MIN_FLOATING_ISLAND_ALTITUDE_M,
      toFinite(options.altitudeMeters ?? rawLanding.y, 210.0)
    );
    const localPos = {
      x: Number(toFinite(rawLanding.x, 520.0).toFixed(3)),
      y: Number(safeAltitudeY.toFixed(3)),
      z: Number(toFinite(rawLanding.z, -560.0).toFixed(3)),
      yaw: Number(toFinite(rawLanding.yaw, 0).toFixed(4)),
    };

    this._floatingIslandSpecsById.set(floatingIslandId, {
      floatingIslandId,
      islandNameZh,
      altitudeMeters: Math.max(170, safeAltitudeY),
      skyPlatforms: Array.isArray(options.skyPlatforms) ? cloneJson(options.skyPlatforms) : null,
      windBridges: Array.isArray(options.windBridges) ? cloneJson(options.windBridges) : null,
    });

    const layerToken = `floating_island::${floatingIslandId}`;
    this._mountedSceneLayerTokens.add(layerToken);

    this._activeDomain = {
      spatialDomainId: SPATIAL_DOMAIN_IDS.FLOATING_ISLAND,
      mapDomainKey: 'floating_island',
      subKind: 'floating_sky_island',
      zoneId: floatingIslandId,
      zoneNameZh: islandNameZh,
      floorIndex: 0,
      floorNumber: 0,
      localPos,
      seed: `sky::${floatingIslandId}`,
    };

    this._applyPositionToPartyUnits(localPos, options.partyUnits);
    const resolvedMap = this.resolveActiveMapState();
    this._recordTransition('enter_floating_island', {
      floatingIslandId,
      tornDownLayers,
      mountedLayer: layerToken,
    });

    return {
      ok: true,
      floatingIslandId,
      domainState: this.getActiveDomainState(),
      surfaceReturnAnchor: this.getSurfaceReturnAnchor(),
      resolvedMap,
    };
  }

  /* ==========================================================================
   * 4. IN-PLACE MOVEMENT, SURFACE RETURN & CROSS-DOMAIN ISOLATION AUDIT
   * ======================================================================== */

  updateInPlacePlayerPosition(rawPos = {}, options = {}) {
    if (this._activeDomain.spatialDomainId === SPATIAL_DOMAIN_IDS.SUBTERRANEAN) {
      const cleanPos = sanitizeSubterraneanLocalPosition(
        rawPos,
        this._activeDomain.floorIndex,
        this._activeDomain.localPos.y
      );
      this._activeDomain.localPos = cleanPos;
      const topology = this._getOrBuildSubterraneanTopology(
        this._activeDomain.zoneId,
        this._activeDomain.floorIndex,
        options.topology,
        this._activeDomain.seed
      );
      const fogModel = this.mapResolver.getOrCreateFogModel(this._activeDomain.zoneId);
      const revealReport = fogModel.revealAtPosition(
        this._activeDomain.floorIndex,
        cleanPos.x,
        cleanPos.z,
        toFinite(options.discoveryRadiusMeters, 15.0),
        topology
      );
      this._applyPositionToPartyUnits(cleanPos, options.partyUnits);
      return { ok: true, localPos: { ...cleanPos }, fogReveal: revealReport };
    }

    if (this._activeDomain.subKind === 'pelagic_island_ashore') {
      const upd = this.islandsRegistry.updateActiveIslandPlayerPos(rawPos);
      if (!upd.ok) return upd;
      this._activeDomain.localPos = { ...upd.localPlayerPos };
      this._applyPositionToPartyUnits(this._activeDomain.localPos, options.partyUnits);
      return { ok: true, localPos: { ...this._activeDomain.localPos } };
    }

    if (this._activeDomain.spatialDomainId === SPATIAL_DOMAIN_IDS.FLOATING_ISLAND) {
      const cleanSkyPos = {
        x: Number(toFinite(rawPos.x, this._activeDomain.localPos.x).toFixed(3)),
        y: Number(
          Math.max(
            MIN_FLOATING_ISLAND_ALTITUDE_M,
            toFinite(rawPos.y, this._activeDomain.localPos.y)
          ).toFixed(3)
        ),
        z: Number(toFinite(rawPos.z, this._activeDomain.localPos.z).toFixed(3)),
        yaw: Number(toFinite(rawPos.yaw, this._activeDomain.localPos.yaw).toFixed(4)),
      };
      this._activeDomain.localPos = cleanSkyPos;
      this._applyPositionToPartyUnits(cleanSkyPos, options.partyUnits);
      return { ok: true, localPos: { ...cleanSkyPos } };
    }

    const cleanSurface = sanitizeOverworldSurfacePosition(rawPos, this._activeDomain.localPos.y || 8.5);
    this._activeDomain.localPos = cleanSurface;
    this._applyPositionToPartyUnits(cleanSurface, options.partyUnits);
    return { ok: true, localPos: { ...cleanSurface } };
  }

  /**
   * Exits any active subdomain (deep dungeon, Underdark stratum, offshore pelagic island, or
   * floating sky island) cleanly back to the recorded `surfaceReturnAnchor` (or target mainland harbor),
   * tearing down subdomain scene layers and preventing negative-Y coordinate leakage.
   */
  returnToSurface(options = {}) {
    const prevDomain = this.getActiveDomainState();
    let returnReport = null;
    let targetSurfacePos = this._surfaceReturnAnchor
      ? sanitizeOverworldSurfacePosition(this._surfaceReturnAnchor.position, 8.5)
      : sanitizeOverworldSurfacePosition(options.fallbackSurfacePos || { x: 0, y: 8.5, z: 0, yaw: 0 }, 8.5);

    if (prevDomain.subKind === 'pelagic_island_ashore') {
      returnReport = this.islandsRegistry.voyageReturnToMainlandHarbor(
        options.targetHarborId || this._surfaceReturnAnchor?.harborId || null,
        prevDomain.zoneId
      );
      if (returnReport.ok && returnReport.pierDisembarkPos) {
        targetSurfacePos = sanitizeOverworldSurfacePosition(
          returnReport.pierDisembarkPos,
          returnReport.pierDisembarkPos.y
        );
      }
      if (
        this._runtimeAdapters.maritimeDirector &&
        typeof this._runtimeAdapters.maritimeDirector.returnFromIslandToHarbor === 'function'
      ) {
        this._runtimeAdapters.maritimeDirector.returnFromIslandToHarbor({
          harborId: returnReport?.harborId || null,
        });
      }
    } else if (
      prevDomain.spatialDomainId === SPATIAL_DOMAIN_IDS.SUBTERRANEAN &&
      this._runtimeAdapters.labyrinthController &&
      typeof this._runtimeAdapters.labyrinthController.isInsideLabyrinth === 'function' &&
      this._runtimeAdapters.labyrinthController.isInsideLabyrinth()
    ) {
      const exitRes = this._runtimeAdapters.labyrinthController.exitLabyrinth(options.partyUnits || [], {
        forceEmergency: options.forceEmergency === true,
      });
      if (!exitRes.ok) {
        return exitRes;
      }
      if (exitRes.returnWorldPos && !this._surfaceReturnAnchor) {
        targetSurfacePos = sanitizeOverworldSurfacePosition(exitRes.returnWorldPos, 8.5);
      }
    }

    const tornDownLayers = this._teardownMountedSubdomainLayers('return_to_surface');
    const savedAnchorSnapshot = this.getSurfaceReturnAnchor();

    const units = Array.isArray(options.partyUnits) ? options.partyUnits.filter(Boolean) : [];
    if (savedAnchorSnapshot && Array.isArray(savedAnchorSnapshot.partyPositions) && !returnReport) {
      const byUnitId = new Map(savedAnchorSnapshot.partyPositions.map((p) => [p.unitId, p.position]));
      units.forEach((u, idx) => {
        const unitKey = String(u.id || `member_${idx}`);
        const restored = sanitizeOverworldSurfacePosition(
          byUnitId.get(unitKey) || targetSurfacePos,
          targetSurfacePos.y
        );
        if (u.position && typeof u.position === 'object') {
          u.position.x = restored.x;
          u.position.y = restored.y;
          u.position.z = restored.z;
        }
      });
    } else {
      this._applyPositionToPartyUnits(targetSurfacePos, units);
    }

    this._activeDomain = this._createDefaultOverworldDomainState(targetSurfacePos);
    if (savedAnchorSnapshot?.regionId) {
      this._activeDomain.zoneId = savedAnchorSnapshot.regionId;
    }
    this._surfaceReturnAnchor = null;

    const resolvedMap = this.resolveActiveMapState();
    this._recordTransition('return_to_surface', {
      departedDomainKey: prevDomain.mapDomainKey,
      departedZoneId: prevDomain.zoneId,
      departedFloorIndex: prevDomain.floorIndex,
      tornDownLayers,
    });

    return {
      ok: true,
      departedDomain: prevDomain,
      restoredSurfacePos: { ...targetSurfacePos },
      voyageReturnReport: returnReport,
      tornDownLayers,
      mountedSceneLayers: this.getMountedSceneLayerTokens(),
      domainState: this.getActiveDomainState(),
      resolvedMap,
    };
  }

  /**
   * Prevents cross-domain entity spawning (e.g. prevents overworld NPCs or ships from
   * spawning inside subterranean caverns, and prevents subterranean monsters from leaking
   * onto overworld terrain).
   */
  isEntityAllowedInActiveDomain(entitySpec = {}) {
    const entityDomainKey = normalizeMapDomainKey(
      entitySpec.domainId ?? entitySpec.domainKey ?? entitySpec.spatialDomainId ?? 'overworld'
    );
    if (entityDomainKey !== this._activeDomain.mapDomainKey) {
      return false;
    }
    if (
      entityDomainKey === 'subterranean' &&
      entitySpec.floorIndex !== undefined &&
      toNegativeSubterraneanFloorIndex(entitySpec.floorIndex) !== this._activeDomain.floorIndex
    ) {
      return false;
    }
    return true;
  }

  /**
   * Audits current domain coordinates and party positions for zero cross-domain coordinate pollution.
   */
  auditCrossDomainIsolation(partyUnits = []) {
    const violations = [];
    const dom = this._activeDomain;

    if (dom.spatialDomainId === SPATIAL_DOMAIN_IDS.OVERWORLD && dom.localPos.y < 0) {
      violations.push(`Overworld localPos.y (${dom.localPos.y}) leaked negative subterranean Y`);
    }
    if (dom.spatialDomainId === SPATIAL_DOMAIN_IDS.SUBTERRANEAN && dom.localPos.y >= 0) {
      violations.push(`Subterranean localPos.y (${dom.localPos.y}) is non-negative on floor ${dom.floorIndex}`);
    }
    if (dom.subKind === 'pelagic_island_ashore' && dom.localPos.y < SEA_LEVEL_Y + 0.35) {
      violations.push(`Pelagic island localPos.y (${dom.localPos.y}) sank below safe beach height`);
    }
    if (dom.spatialDomainId === SPATIAL_DOMAIN_IDS.FLOATING_ISLAND && dom.localPos.y < MIN_FLOATING_ISLAND_ALTITUDE_M) {
      violations.push(`Floating island localPos.y (${dom.localPos.y}) dropped below sky altitude floor`);
    }
    if (this._surfaceReturnAnchor && this._surfaceReturnAnchor.position.y < 0) {
      violations.push(`surfaceReturnAnchor.y (${this._surfaceReturnAnchor.position.y}) polluted by negative Y`);
    }

    const units = Array.isArray(partyUnits) ? partyUnits.filter(Boolean) : [];
    for (const u of units) {
      if (!u?.position) continue;
      if (dom.spatialDomainId === SPATIAL_DOMAIN_IDS.OVERWORLD && u.position.y < 0) {
        violations.push(`Party unit "${u.id || 'unit'}" has negative Y (${u.position.y}) on overworld`);
      }
      if (dom.spatialDomainId === SPATIAL_DOMAIN_IDS.SUBTERRANEAN && u.position.y >= 0) {
        violations.push(`Party unit "${u.id || 'unit'}" has surface Y (${u.position.y}) inside dungeon`);
      }
    }

    return {
      ok: violations.length === 0,
      spatialDomainId: dom.spatialDomainId,
      mapDomainKey: dom.mapDomainKey,
      floorIndex: dom.floorIndex,
      violations,
    };
  }

  /* ==========================================================================
   * 5. WP-04-07 MAP DOMAIN RESOLVER & SUBTERRANEAN FOG BRIDGE
   * ======================================================================== */

  resolveActiveMapState(extraContext = {}) {
    const dom = this._activeDomain;

    if (dom.spatialDomainId === SPATIAL_DOMAIN_IDS.SUBTERRANEAN) {
      const topology = this._getOrBuildSubterraneanTopology(
        dom.zoneId,
        dom.floorIndex,
        extraContext.dungeonTopology || null,
        dom.seed
      );
      const fogModel = this.mapResolver.getOrCreateFogModel(dom.zoneId);
      return this.mapResolver.resolve({
        ...extraContext,
        domainId: 'subterranean',
        spatialDomainId: SPATIAL_DOMAIN_IDS.SUBTERRANEAN,
        inDungeon: true,
        dungeonId: dom.zoneId,
        dungeonNameZh: dom.zoneNameZh,
        floorIndex: dom.floorIndex,
        playerPos: dom.localPos,
        fogModel,
        dungeonTopology: topology,
        autoRevealPlayerPosition: extraContext.autoRevealPlayerPosition !== false,
      });
    }

    if (dom.spatialDomainId === SPATIAL_DOMAIN_IDS.VESSEL_DECK) {
      const harborPorts = [
        ...Object.values(MAINLAND_RETURN_HARBORS_BY_ID).map((h) => ({
          id: h.harborId,
          nameZh: h.nameZh,
          kind: 'harbor',
          x: h.harborOrigin.x,
          z: h.harborOrigin.z,
        })),
        ...this.islandsRegistry.getAllIslands().map((isl) => ({
          id: isl.islandId,
          nameZh: isl.nameZh,
          kind: 'pelagic_island',
          x: isl.center.x,
          z: isl.center.z,
        })),
      ];
      return this.mapResolver.resolve({
        ...extraContext,
        domainId: 'maritime',
        spatialDomainId: SPATIAL_DOMAIN_IDS.VESSEL_DECK,
        isAtSea: true,
        regionName: dom.zoneNameZh,
        playerPos: dom.localPos,
        isAnchored: dom.subKind === 'pelagic_island_ashore',
        harborPorts,
      });
    }

    if (dom.spatialDomainId === SPATIAL_DOMAIN_IDS.FLOATING_ISLAND) {
      const cachedSky = this._floatingIslandSpecsById.get(dom.zoneId);
      return this.mapResolver.resolve({
        ...extraContext,
        domainId: 'floating_island',
        spatialDomainId: SPATIAL_DOMAIN_IDS.FLOATING_ISLAND,
        onFloatingIsland: true,
        floatingIslandId: dom.zoneId,
        regionName: dom.zoneNameZh,
        altitudeMeters: Math.max(170, cachedSky?.altitudeMeters ?? dom.localPos.y),
        playerPos: dom.localPos,
        skyPlatforms: cachedSky?.skyPlatforms || undefined,
        windBridges: cachedSky?.windBridges || undefined,
      });
    }

    return this.mapResolver.resolve({
      ...extraContext,
      domainId: dom.mapDomainKey,
      spatialDomainId: dom.spatialDomainId,
      regionName: dom.zoneNameZh,
      playerPos: dom.localPos,
    });
  }

  /* ==========================================================================
   * 6. IN-PLACE SAVE & EXACT SUBDOMAIN RESTORE
   * ======================================================================== */

  createInPlaceSaveSnapshot() {
    const fogSnapshotsByDungeonId = {};
    if (this.mapResolver && this.mapResolver._fogModelsByDungeonId instanceof Map) {
      for (const [dungeonId, model] of this.mapResolver._fogModelsByDungeonId.entries()) {
        if (model instanceof SubterraneanFogMapModel) {
          fogSnapshotsByDungeonId[dungeonId] = model.serialize();
        }
      }
    }

    const floatingIslandSpecs = {};
    for (const [fid, spec] of this._floatingIslandSpecsById.entries()) {
      floatingIslandSpecs[fid] = cloneJson(spec);
    }

    return {
      schemaVersion: DOMAIN_COORDINATOR_SCHEMA_VERSION,
      activeDomain: cloneJson(this._activeDomain),
      surfaceReturnAnchor: this.getSurfaceReturnAnchor(),
      fogSnapshotsByDungeonId,
      pelagicIslandsState: this.islandsRegistry.serialize(),
      floatingIslandSpecs,
      boundLabyrinthState:
        this._runtimeAdapters.labyrinthController &&
        typeof this._runtimeAdapters.labyrinthController.serialize === 'function'
          ? cloneJson(this._runtimeAdapters.labyrinthController.serialize())
          : null,
      boundMaritimeState:
        this._runtimeAdapters.maritimeDirector &&
        typeof this._runtimeAdapters.maritimeDirector.serializeState === 'function'
          ? cloneJson(this._runtimeAdapters.maritimeDirector.serializeState())
          : null,
      boundSubterraneanFactionsState:
        this._runtimeAdapters.subterraneanDirector &&
        typeof this._runtimeAdapters.subterraneanDirector.serialize === 'function'
          ? cloneJson(this._runtimeAdapters.subterraneanDirector.serialize())
          : null,
    };
  }

  restoreFromSaveSnapshot(snapshot = {}, options = {}) {
    if (!snapshot || typeof snapshot !== 'object') {
      return { ok: false, reason: 'invalid_domain_coordinator_snapshot' };
    }

    this._teardownMountedSubdomainLayers('restore_from_save');
    this._floatingIslandSpecsById.clear();

    if (snapshot.pelagicIslandsState && typeof snapshot.pelagicIslandsState === 'object') {
      this.islandsRegistry.restore(snapshot.pelagicIslandsState);
    }

    if (snapshot.fogSnapshotsByDungeonId && typeof snapshot.fogSnapshotsByDungeonId === 'object') {
      for (const [dungeonId, fogSnap] of Object.entries(snapshot.fogSnapshotsByDungeonId)) {
        this.mapResolver.getOrCreateFogModel(dungeonId, fogSnap);
      }
    }

    if (snapshot.floatingIslandSpecs && typeof snapshot.floatingIslandSpecs === 'object') {
      for (const [fid, spec] of Object.entries(snapshot.floatingIslandSpecs)) {
        this._floatingIslandSpecsById.set(fid, cloneJson(spec));
      }
    }

    if (snapshot.surfaceReturnAnchor && typeof snapshot.surfaceReturnAnchor === 'object') {
      const anc = snapshot.surfaceReturnAnchor;
      this._surfaceReturnAnchor = {
        ...cloneJson(anc),
        spatialDomainId: SPATIAL_DOMAIN_IDS.OVERWORLD,
        mapDomainKey: 'overworld',
        position: sanitizeOverworldSurfacePosition(anc.position, 8.5),
      };
    } else {
      this._surfaceReturnAnchor = null;
    }

    const savedDom = snapshot.activeDomain && typeof snapshot.activeDomain === 'object'
      ? snapshot.activeDomain
      : null;

    if (!savedDom) {
      this._activeDomain = this._createDefaultOverworldDomainState();
    } else {
      const mapKey = normalizeMapDomainKey(savedDom.mapDomainKey ?? savedDom.spatialDomainId);
      if (mapKey === 'subterranean') {
        const fIdx = toNegativeSubterraneanFloorIndex(savedDom.floorIndex ?? -Math.abs(savedDom.floorNumber || 1));
        const fNum = Math.abs(fIdx);
        const cleanSubPos = sanitizeSubterraneanLocalPosition(savedDom.localPos, fIdx);
        this._activeDomain = {
          spatialDomainId: SPATIAL_DOMAIN_IDS.SUBTERRANEAN,
          mapDomainKey: 'subterranean',
          subKind: savedDom.subKind || 'aincrad_labyrinth',
          zoneId: String(savedDom.zoneId || 'aincrad_labyrinth_main'),
          zoneNameZh: String(savedDom.zoneNameZh || '艾恩葛朗特深渊迷宫'),
          floorIndex: fIdx,
          floorNumber: fNum,
          localPos: cleanSubPos,
          seed: String(savedDom.seed || `sub::${savedDom.zoneId || 'aincrad'}`),
        };
        const topology = this._getOrBuildSubterraneanTopology(
          this._activeDomain.zoneId,
          fIdx,
          options.topology || null,
          this._activeDomain.seed
        );
        const fogModel = this.mapResolver.getOrCreateFogModel(this._activeDomain.zoneId);
        fogModel.revealAtPosition(fIdx, cleanSubPos.x, cleanSubPos.z, 15.0, topology);
        this._mountedSceneLayerTokens.add(`subterranean::${this._activeDomain.zoneId}::B${fNum}`);
      } else if (mapKey === 'maritime' && savedDom.subKind === 'pelagic_island_ashore') {
        const desc = this.islandsRegistry.getIslandDescriptor(savedDom.zoneId);
        const fallbackPos = desc ? desc.landingAnchorPos : { x: -240, y: SEA_LEVEL_Y + 0.65, z: 1096 };
        const cleanIslPos = {
          x: toFinite(savedDom.localPos?.x, fallbackPos.x),
          y: Math.max(SEA_LEVEL_Y + 0.45, toFinite(savedDom.localPos?.y, fallbackPos.y)),
          z: toFinite(savedDom.localPos?.z, fallbackPos.z),
          yaw: toFinite(savedDom.localPos?.yaw, 0),
        };
        if (desc && !this.islandsRegistry.getActiveIslandLanding()) {
          this.islandsRegistry.landOnIsland(desc.islandId, {
            customLandingPos: cleanIslPos,
            originHarborId: this._surfaceReturnAnchor?.harborId || desc.homeReturnHarborId,
          });
        }
        this._activeDomain = {
          spatialDomainId: SPATIAL_DOMAIN_IDS.VESSEL_DECK,
          mapDomainKey: 'maritime',
          subKind: 'pelagic_island_ashore',
          zoneId: desc ? desc.islandId : String(savedDom.zoneId),
          zoneNameZh: desc ? desc.nameZh : String(savedDom.zoneNameZh || '远洋孤岛'),
          floorIndex: 0,
          floorNumber: 0,
          localPos: cleanIslPos,
          seed: String(savedDom.seed || `pelagic::${savedDom.zoneId}`),
        };
        this._mountedSceneLayerTokens.add(`pelagic_island::${this._activeDomain.zoneId}`);
      } else if (mapKey === 'floating_island') {
        const cleanSkyPos = {
          x: toFinite(savedDom.localPos?.x, 520.0),
          y: Math.max(MIN_FLOATING_ISLAND_ALTITUDE_M, toFinite(savedDom.localPos?.y, 210.0)),
          z: toFinite(savedDom.localPos?.z, -560.0),
          yaw: toFinite(savedDom.localPos?.yaw, 0),
        };
        this._activeDomain = {
          spatialDomainId: SPATIAL_DOMAIN_IDS.FLOATING_ISLAND,
          mapDomainKey: 'floating_island',
          subKind: 'floating_sky_island',
          zoneId: String(savedDom.zoneId || 'island_starfall_crystal_monolith_sanctuary'),
          zoneNameZh: String(savedDom.zoneNameZh || '高空浮空岛'),
          floorIndex: 0,
          floorNumber: 0,
          localPos: cleanSkyPos,
          seed: String(savedDom.seed || `sky::${savedDom.zoneId}`),
        };
        this._mountedSceneLayerTokens.add(`floating_island::${this._activeDomain.zoneId}`);
      } else {
        this._activeDomain = this._createDefaultOverworldDomainState(savedDom.localPos);
        if (savedDom.zoneId) this._activeDomain.zoneId = String(savedDom.zoneId);
        if (savedDom.zoneNameZh) this._activeDomain.zoneNameZh = String(savedDom.zoneNameZh);
      }
    }

    if (
      snapshot.boundLabyrinthState &&
      this._runtimeAdapters.labyrinthController &&
      typeof this._runtimeAdapters.labyrinthController.deserialize === 'function'
    ) {
      this._runtimeAdapters.labyrinthController.deserialize(
        snapshot.boundLabyrinthState,
        options.partyUnits || []
      );
    }
    if (
      snapshot.boundMaritimeState &&
      this._runtimeAdapters.maritimeDirector &&
      typeof this._runtimeAdapters.maritimeDirector.deserializeState === 'function'
    ) {
      this._runtimeAdapters.maritimeDirector.deserializeState(snapshot.boundMaritimeState);
    }
    if (
      snapshot.boundSubterraneanFactionsState &&
      this._runtimeAdapters.subterraneanDirector &&
      typeof this._runtimeAdapters.subterraneanDirector.deserialize === 'function'
    ) {
      this._runtimeAdapters.subterraneanDirector.deserialize(snapshot.boundSubterraneanFactionsState);
    }

    // Re-assert exact in-place saved coordinates onto party units after bound runtime hydration
    this._applyPositionToPartyUnits(this._activeDomain.localPos, options.partyUnits || []);

    const resolvedMap = this.resolveActiveMapState();
    this._recordTransition('restore_from_save', {
      restoredSubKind: this._activeDomain.subKind,
    });

    return {
      ok: true,
      domainState: this.getActiveDomainState(),
      surfaceReturnAnchor: this.getSurfaceReturnAnchor(),
      resolvedMap,
    };
  }
}

export default DomainTransitionAndSaveCoordinator;
