/**
 * @file src/ui/maps/MapDomainResolver.js
 * WP-04-07 Five-Domain Spatial Map Resolver & Domain-Isolated Canvas2D / SVG Renderers.
 *
 * Aligns 1:1 with SpatialDomainId in src/contracts/Spatial.d.ts:
 *   0 = OVERWORLD         -> 'overworld'
 *   1 = SUBTERRANEAN      -> 'subterranean'
 *   2 = FLOATING_ISLAND   -> 'floating_island'
 *   3 = VESSEL_DECK       -> 'maritime'
 *   4 = INTERIOR_INSTANCE -> 'interior'
 *
 * Remediates Screenshot 10 (displaying overworld river-bend minimap inside a subterranean dungeon):
 *   - Subterranean domain strictly strips all overworld rivers, settlements, farms, and rim needles
 *     (surfaceLandmarks.length === 0) and renders only explored rooms, corridors, doors, and stairs
 *     on the active floorIndex through SubterraneanFogMapModel.
 */

import { t, resolveTerm } from '../../i18n/index.js';
import {
  SubterraneanFogMapModel,
  buildDeterministicSubterraneanTopology,
} from './SubterraneanFogMapModel.js';

export const SPATIAL_DOMAIN_IDS = Object.freeze({
  OVERWORLD: 0,
  SUBTERRANEAN: 1,
  FLOATING_ISLAND: 2,
  VESSEL_DECK: 3,
  INTERIOR_INSTANCE: 4,
});

export const MAP_DOMAIN_KEYS = Object.freeze([
  'overworld',
  'interior',
  'subterranean',
  'maritime',
  'floating_island',
]);

const DOMAIN_KEY_TO_SPATIAL_ID = Object.freeze({
  overworld: SPATIAL_DOMAIN_IDS.OVERWORLD,
  subterranean: SPATIAL_DOMAIN_IDS.SUBTERRANEAN,
  floating_island: SPATIAL_DOMAIN_IDS.FLOATING_ISLAND,
  maritime: SPATIAL_DOMAIN_IDS.VESSEL_DECK,
  interior: SPATIAL_DOMAIN_IDS.INTERIOR_INSTANCE,
});

const DOMAIN_META_SPEC = Object.freeze({
  overworld: Object.freeze({
    domainKey: 'overworld',
    spatialDomainId: SPATIAL_DOMAIN_IDS.OVERWORLD,
    titleZh: '四国山河舆图',
    projectionMode: 'continental_topographic',
    radarSpanM: 220,
    scaleRatioLabel: '1:1100',
    backgroundHex: '#b9ad86',
    gridStepM: 40,
    allowSurfaceTerrain: true,
    allowSurfaceSettlements: true,
    legend: Object.freeze([
      Object.freeze({ id: 'settlement', labelZh: '城邦聚落', symbolKind: 'circle', fillHex: '#8c1d1b', strokeHex: '#fde68a' }),
      Object.freeze({ id: 'road', labelZh: '四级官道', symbolKind: 'line', fillHex: '#8c6b3f', strokeHex: '#4d371f' }),
      Object.freeze({ id: 'river', labelZh: '河湾水系', symbolKind: 'band', fillHex: '#5d96b8', strokeHex: '#356c8f' }),
      Object.freeze({ id: 'guild', labelZh: '公会分堂', symbolKind: 'crest', fillHex: '#334d66', strokeHex: '#fde047' }),
    ]),
  }),
  interior: Object.freeze({
    domainKey: 'interior',
    spatialDomainId: SPATIAL_DOMAIN_IDS.INTERIOR_INSTANCE,
    titleZh: '建筑室内分楼层平面图',
    projectionMode: 'architectural_floorplan',
    radarSpanM: 36,
    scaleRatioLabel: '1:180',
    backgroundHex: '#231c15',
    gridStepM: 4,
    allowSurfaceTerrain: false,
    allowSurfaceSettlements: false,
    legend: Object.freeze([
      Object.freeze({ id: 'room', labelZh: '室内厅房', symbolKind: 'rect', fillHex: '#3d3124', strokeHex: '#c8a46e' }),
      Object.freeze({ id: 'portal', labelZh: '门洞通道', symbolKind: 'gate', fillHex: '#eab308', strokeHex: '#fef08a' }),
      Object.freeze({ id: 'furnishing', labelZh: '工坊家具台位', symbolKind: 'square', fillHex: '#6b8e6b', strokeHex: '#d9f99d' }),
      Object.freeze({ id: 'stairs', labelZh: '跨层楼梯', symbolKind: 'steps', fillHex: '#93c5fd', strokeHex: '#1e3a8a' }),
    ]),
  }),
  subterranean: Object.freeze({
    domainKey: 'subterranean',
    spatialDomainId: SPATIAL_DOMAIN_IDS.SUBTERRANEAN,
    titleZh: '地下诸层迷宫拓扑图',
    projectionMode: 'subterranean_fog_topology',
    radarSpanM: 96,
    scaleRatioLabel: '1:480',
    backgroundHex: '#090b10',
    gridStepM: 8,
    allowSurfaceTerrain: false,
    allowSurfaceSettlements: false,
    legend: Object.freeze([
      Object.freeze({ id: 'explored_room', labelZh: '已探索石室', symbolKind: 'rect', fillHex: '#1e2533', strokeHex: '#7c93b8' }),
      Object.freeze({ id: 'fog_unexplored', labelZh: '战争迷雾遮蔽区', symbolKind: 'fog', fillHex: '#090b10', strokeHex: '#151924' }),
      Object.freeze({ id: 'doorway', labelZh: '门洞与封锁石门', symbolKind: 'gate', fillHex: '#d97706', strokeHex: '#fde68a' }),
      Object.freeze({ id: 'stairs_up_down', labelZh: '上下层螺旋石阶', symbolKind: 'stairs', fillHex: '#38bdf8', strokeHex: '#e0f2fe' }),
    ]),
  }),
  maritime: Object.freeze({
    domainKey: 'maritime',
    spatialDomainId: SPATIAL_DOMAIN_IDS.VESSEL_DECK,
    titleZh: '长湾远洋等深航海海图',
    projectionMode: 'nautical_bathymetric_chart',
    radarSpanM: 520,
    scaleRatioLabel: '1:2600',
    backgroundHex: '#102a42',
    gridStepM: 80,
    allowSurfaceTerrain: false,
    allowSurfaceSettlements: false,
    legend: Object.freeze([
      Object.freeze({ id: 'depth_contour', labelZh: '等深线与航道', symbolKind: 'contour', fillHex: '#184266', strokeHex: '#5ea4cf' }),
      Object.freeze({ id: 'reef_shoal', labelZh: '暗礁浅滩警戒', symbolKind: 'triangle', fillHex: '#9a3412', strokeHex: '#fdba74' }),
      Object.freeze({ id: 'harbor_beacon', labelZh: '海港与灯塔信标', symbolKind: 'beacon', fillHex: '#facc15', strokeHex: '#422006' }),
      Object.freeze({ id: 'sea_lane', labelZh: '远洋贸易航线', symbolKind: 'dashed', fillHex: '#7dd3fc', strokeHex: '#bae6fd' }),
    ]),
  }),
  floating_island: Object.freeze({
    domainKey: 'floating_island',
    spatialDomainId: SPATIAL_DOMAIN_IDS.FLOATING_ISLAND,
    titleZh: '高空浮空群岛高度层星图',
    projectionMode: 'sky_archipelago_astrolabe',
    radarSpanM: 360,
    scaleRatioLabel: '1:1800',
    backgroundHex: '#131b30',
    gridStepM: 60,
    allowSurfaceTerrain: false,
    allowSurfaceSettlements: false,
    legend: Object.freeze([
      Object.freeze({ id: 'sky_platform', labelZh: '浮空岩台高度层', symbolKind: 'polygon', fillHex: '#2c3d5e', strokeHex: '#93c5fd' }),
      Object.freeze({ id: 'abyss_rim', labelZh: '云海断崖边界', symbolKind: 'rim', fillHex: '#131b30', strokeHex: '#60a5fa' }),
      Object.freeze({ id: 'wind_bridge', labelZh: '气流风桥航道', symbolKind: 'arc', fillHex: '#5eead4', strokeHex: '#99f6e4' }),
      Object.freeze({ id: 'roost_anchor', labelZh: '狮鹫栖台锚点', symbolKind: 'crest', fillHex: '#f59e0b', strokeHex: '#fef3c7' }),
    ]),
  }),
});

function toFinite(val, fallback = 0) {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

function escapeXml(str) {
  return String(str ?? '')
    .replace(/(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/gu, '')
    .replace(/\s+\u00b7\s+/g, '-')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function extractPlayerCoords(context = {}) {
  const p = context.playerPos || context.focusPos || context.position || {};
  return {
    x: toFinite(p.x ?? p.worldX ?? context.x, 0),
    y: toFinite(p.y ?? p.worldY ?? context.altitudeMeters ?? context.y, 0),
    z: toFinite(p.z ?? p.worldZ ?? context.z, 0),
  };
}

/**
 * Resolves any raw domain identifier, SpatialDomainId enum number, or live world context
 * into one of the 5 canonical MAP_DOMAIN_KEYS.
 */
export function normalizeMapDomainKey(contextOrId = {}) {
  if (typeof contextOrId === 'number' && Number.isInteger(contextOrId)) {
    if (contextOrId === SPATIAL_DOMAIN_IDS.SUBTERRANEAN) return 'subterranean';
    if (contextOrId === SPATIAL_DOMAIN_IDS.FLOATING_ISLAND) return 'floating_island';
    if (contextOrId === SPATIAL_DOMAIN_IDS.VESSEL_DECK) return 'maritime';
    if (contextOrId === SPATIAL_DOMAIN_IDS.INTERIOR_INSTANCE) return 'interior';
    return 'overworld';
  }

  if (typeof contextOrId === 'string') {
    const k = contextOrId.trim().toLowerCase();
    if (k === 'subterranean' || k === 'dungeon' || k === 'labyrinth' || k === 'underdark') return 'subterranean';
    if (k === 'interior' || k === 'interior_instance' || k === 'indoor' || k === 'building') return 'interior';
    if (k === 'maritime' || k === 'vessel_deck' || k === 'pelagic' || k === 'sea' || k === 'seafaring' || k === 'ship') return 'maritime';
    if (k === 'floating_island' || k === 'sky_island' || k === 'floating' || k === 'aerial') return 'floating_island';
    return 'overworld';
  }

  const ctx = contextOrId && typeof contextOrId === 'object' ? contextOrId : {};
  const explicitRaw = ctx.domainId ?? ctx.domainKey ?? ctx.mapDomain ?? ctx.spatialDomainId;
  if (explicitRaw !== undefined && explicitRaw !== null && explicitRaw !== '') {
    return normalizeMapDomainKey(explicitRaw);
  }

  if (
    ctx.inDungeon === true ||
    ctx.isSubterranean === true ||
    Boolean(ctx.labyrinthId || ctx.dungeonId || ctx.stratumId) ||
    (Number.isFinite(Number(ctx.dungeonFloor)) && Number(ctx.dungeonFloor) < 0)
  ) {
    return 'subterranean';
  }

  if (
    ctx.inInterior === true ||
    ctx.isIndoor === true ||
    Boolean(ctx.interiorBuildingId || ctx.activeInteriorRoomId || ctx.premisesInteriorId)
  ) {
    return 'interior';
  }

  if (
    ctx.isAtSea === true ||
    ctx.maritimeMode === true ||
    Boolean(ctx.activeVesselId || ctx.helmControlledVessel)
  ) {
    return 'maritime';
  }

  const coords = extractPlayerCoords(ctx);
  if (
    ctx.onFloatingIsland === true ||
    Boolean(ctx.floatingIslandId) ||
    (coords.y >= 165 && !ctx.inInterior)
  ) {
    return 'floating_island';
  }

  return 'overworld';
}

function buildDefaultInteriorFloorTopology(buildingNameZh, floorIndex, px, pz) {
  const fIdx = Math.trunc(toFinite(floorIndex, 0));
  const rooms = [
    {
      id: `int_f${fIdx}_main_hall`,
      nameZh: fIdx === 0 ? `${buildingNameZh}正厅` : `${buildingNameZh}二层雅座`,
      floorIndex: fIdx,
      x: px,
      z: pz,
      width: 14,
      depth: 12,
      minX: px - 7,
      maxX: px + 7,
      minZ: pz - 6,
      maxZ: pz + 6,
    },
    {
      id: `int_f${fIdx}_back_room`,
      nameZh: fIdx === 0 ? '后厨与库房' : '内侧寝居室',
      floorIndex: fIdx,
      x: px,
      z: pz - 10,
      width: 12,
      depth: 8,
      minX: px - 6,
      maxX: px + 6,
      minZ: pz - 14,
      maxZ: pz - 6,
    },
  ];
  const portals = [
    { id: `int_f${fIdx}_front_door`, floorIndex: fIdx, x: px, z: pz + 6, doorState: 'open', labelZh: '正门出口' },
    { id: `int_f${fIdx}_inner_door`, floorIndex: fIdx, x: px, z: pz - 6, doorState: 'closed', labelZh: '内室木门' },
  ];
  const furnishings = fIdx === 0
    ? [
        { id: 'furn_counter_01', slotType: 'counter', labelZh: '掌柜木柜台', floorIndex: 0, x: px - 3.2, z: pz - 2.4 },
        { id: 'furn_hearth_01', slotType: 'cooking_hearth', labelZh: '石砌壁炉灶', floorIndex: 0, x: px + 4.4, z: pz - 8.5 },
        { id: 'furn_table_01', slotType: 'dining_table', labelZh: '橡木餐桌', floorIndex: 0, x: px + 2.5, z: pz + 1.5 },
      ]
    : [
        { id: 'furn_bed_01', slotType: 'bed_rest', labelZh: '客房木床', floorIndex: fIdx, x: px - 3.5, z: pz - 9.5 },
        { id: 'furn_chest_01', slotType: 'storage_chest', labelZh: '锁扣储物箱', floorIndex: fIdx, x: px + 3.5, z: pz - 9.5 },
      ];
  const stairs = [
    {
      id: `int_f${fIdx}_stairs`,
      floorIndex: fIdx,
      direction: fIdx === 0 ? 'up' : 'down',
      targetFloorIndex: fIdx === 0 ? 1 : fIdx - 1,
      labelZh: fIdx === 0 ? '通往二层木梯' : '返回下层木梯',
      x: px - 5.2,
      z: pz - 4.5,
    },
  ];
  return { floorIndex: fIdx, rooms, portals, furnishings, stairs };
}

function buildDefaultMaritimeChartData(context, px, pz) {
  const ports = Array.isArray(context.harborPorts) && context.harborPorts.length > 0
    ? context.harborPorts
    : [
        { id: 'port_whitegull', nameZh: '白鸥深水港', kind: 'harbor', x: px - 140, z: pz - 95 },
        { id: 'lighthouse_cinder_cape', nameZh: '烬角引航灯塔', kind: 'lighthouse', x: px + 110, z: pz - 130 },
        { id: 'island_mist_atoll', nameZh: '迷雾珊瑚外岛', kind: 'pelagic_island', x: px + 165, z: pz + 125 },
      ];
  const reefs = Array.isArray(context.reefHazards) && context.reefHazards.length > 0
    ? context.reefHazards
    : [
        { id: 'reef_sawtooth_01', nameZh: '锯齿暗礁群', radiusM: 28, depthM: -3.2, x: px + 68, z: pz + 44 },
        { id: 'reef_sunken_bar_02', nameZh: '沉船浅沙洲', radiusM: 22, depthM: -4.5, x: px - 84, z: pz + 72 },
      ];
  const seaLanes = Array.isArray(context.seaLanes) && context.seaLanes.length > 0
    ? context.seaLanes
    : [
        { id: 'lane_whitegull_atoll', from: { x: px - 140, z: pz - 95 }, to: { x: px + 165, z: pz + 125 }, nameZh: '白鸥至外岛航线' },
      ];
  const depthContours = [
    { id: 'contour_10m', depthMeters: -10, radiusM: 75 },
    { id: 'contour_30m', depthMeters: -30, radiusM: 145 },
    { id: 'contour_75m', depthMeters: -75, radiusM: 225 },
  ];
  return {
    vesselId: String(context.activeVesselId || 'sloop_dawn_gull'),
    vesselNameZh: String(context.vesselNameZh || '晨鸥号单桅帆船'),
    speedKnots: toFinite(context.speedKnots, 6.4),
    headingRad: toFinite(context.headingRad ?? context.playerYaw, 0),
    windDirRad: toFinite(context.windDirRad, 0.78),
    windKnots: toFinite(context.windKnots, 14.0),
    keelDepthMeters: toFinite(context.keelDepthMeters, -26.5),
    isAnchored: Boolean(context.isAnchored),
    ports,
    reefs,
    seaLanes,
    depthContours,
  };
}

function buildDefaultFloatingIslandData(context, px, py, pz) {
  const altitudeM = Math.max(170, toFinite(context.altitudeMeters ?? py, 285));
  const platforms = Array.isArray(context.skyPlatforms) && context.skyPlatforms.length > 0
    ? context.skyPlatforms
    : [
        { id: 'sky_plat_sanctum', nameZh: '星陨主浮台', altitudeM, radiusM: 54, x: px, z: pz, stratum: 'mid_stratum' },
        { id: 'sky_plat_roost', nameZh: '狮鹫东栖岩', altitudeM: altitudeM + 42, radiusM: 32, x: px + 96, z: pz - 48, stratum: 'upper_stratum' },
        { id: 'sky_plat_observatory', nameZh: '残破浑仪台', altitudeM: altitudeM - 34, radiusM: 38, x: px - 104, z: pz + 58, stratum: 'lower_stratum' },
      ];
  const windBridges = Array.isArray(context.windBridges) && context.windBridges.length > 0
    ? context.windBridges
    : [
        { id: 'wind_bridge_east', from: { x: px, z: pz }, to: { x: px + 96, z: pz - 48 }, nameZh: '上升暖风流桥' },
        { id: 'wind_bridge_west', from: { x: px, z: pz }, to: { x: px - 104, z: pz + 58 }, nameZh: '星轨滑翔风道' },
      ];
  const roosts = [
    { id: 'griffon_roost_east', nameZh: '狮鹫升降锚台', x: px + 90, z: pz - 44, altitudeM: altitudeM + 42 },
  ];
  return {
    altitudeMeters: altitudeM,
    altitudeBandLabelZh: altitudeM >= 380 ? '高天星流层' : altitudeM >= 250 ? '中空云冠层' : '低空浮岩层',
    platforms,
    windBridges,
    roosts,
  };
}

export class MapDomainResolver {
  constructor(options = {}) {
    this._fogModelsByDungeonId =
      options.fogModelsByDungeon instanceof Map
        ? new Map(options.fogModelsByDungeon)
        : new Map();
    this._defaultDiscoveryRadiusM = toFinite(options.discoveryRadiusMeters, 14.0);
  }

  getOrCreateFogModel(dungeonId = 'default_labyrinth', initialSnapshot = null) {
    const key = String(dungeonId || 'default_labyrinth').trim();
    let model = this._fogModelsByDungeonId.get(key);
    if (!model) {
      model = new SubterraneanFogMapModel({
        defaultDiscoveryRadiusMeters: this._defaultDiscoveryRadiusM,
        initialSnapshot,
      });
      this._fogModelsByDungeonId.set(key, model);
    } else if (initialSnapshot) {
      model.hydrate(initialSnapshot);
    }
    return model;
  }

  /**
   * Resolves domain-isolated projection, legend, floor topology, fog-of-war state,
   * and domain landmarks for the current spatial context.
   */
  resolve(context = {}, options = {}) {
    const domainKey = normalizeMapDomainKey(options.domainId ?? context);
    const spec = DOMAIN_META_SPEC[domainKey] || DOMAIN_META_SPEC.overworld;
    const coords = extractPlayerCoords(context);

    if (domainKey === 'subterranean') {
      const rawFloor = context.floorIndex ?? context.dungeonFloor ?? context.floorId ?? -1;
      const floorIndex = Math.trunc(toFinite(rawFloor, -1)) || -1;
      const dungeonId = String(context.dungeonId || context.labyrinthId || 'deepwell_subterranean');
      const dungeonNameZh = resolveTerm(String(context.dungeonNameZh || context.regionName || t('map.domain.subterranean', {}, '地下诸层')));
      const fogModel =
        context.fogModel instanceof SubterraneanFogMapModel
          ? context.fogModel
          : this.getOrCreateFogModel(dungeonId, context.fogSnapshot || null);

      const rawTopology =
        context.dungeonTopology ||
        (Array.isArray(context.rooms)
          ? {
              floorIndex,
              rooms: context.rooms,
              corridors: context.corridors || [],
              doors: context.doors || [],
              stairs: context.stairs || [],
            }
          : buildDeterministicSubterraneanTopology(context.seed || dungeonId, floorIndex));

      const filtered = fogModel.filterFloorTopology(floorIndex, rawTopology, {
        playerPos: coords,
        autoRevealPlayerPosition: context.autoRevealPlayerPosition !== false,
        discoveryRadiusMeters: context.discoveryRadiusMeters ?? this._defaultDiscoveryRadiusM,
        exploredRooms: context.exploredRooms,
        revealedCells: context.revealedCells,
        revealAll: context.revealAll === true,
        entities: context.entities || [],
      });

      const floorDisplayNum = floorIndex < 0 ? `地下${Math.abs(floorIndex)}层` : `第${floorIndex}层`;
      const landmarks = [
        ...filtered.visibleRooms.map((r) => ({
          id: r.id,
          nameZh: r.nameZh,
          kind: 'subterranean_room',
          floorIndex,
          x: r.x,
          z: r.z,
        })),
        ...filtered.visibleStairs.map((s) => ({
          id: s.id,
          nameZh: s.labelZh,
          kind: s.direction === 'up' ? 'stairs_up' : 'stairs_down',
          floorIndex,
          x: s.x,
          z: s.z,
        })),
      ];

      return {
        domainKey: 'subterranean',
        spatialDomainId: spec.spatialDomainId,
        floorIndex,
        dungeonId,
        titleZh: `${dungeonNameZh} - ${floorDisplayNum}`,
        plaqueRegionLabelZh: `${dungeonNameZh} ${floorDisplayNum}`,
        plaqueCoordLabelZh: `B${Math.abs(floorIndex)} | 已探 ${filtered.visibleRooms.length}/${filtered.totalRoomCount} 室 [M]`,
        projection: {
          mode: spec.projectionMode,
          radarSpanM: toFinite(context.radarSpanM, spec.radarSpanM),
          scaleRatioLabel: spec.scaleRatioLabel,
          backgroundHex: spec.backgroundHex,
          gridStepM: spec.gridStepM,
        },
        legend: spec.legend,
        allowSurfaceTerrain: false,
        allowSurfaceSettlements: false,
        surfaceLandmarks: [],
        rivers: [],
        settlements: [],
        homesteads: [],
        caravans: [],
        landmarks,
        entities: filtered.visibleEntities,
        topology: filtered,
        fogModel,
        fogState: {
          enabled: true,
          floorIndex,
          fogCoverageRatio: filtered.fogCoverageRatio,
          exploredRoomIds: filtered.exploredRoomIds,
          visibleRoomCount: filtered.visibleRooms.length,
          hiddenRoomCount: filtered.hiddenRoomCount,
          totalRoomCount: filtered.totalRoomCount,
          revealedCellCount: filtered.revealedCellCount,
        },
      };
    }

    if (domainKey === 'interior') {
      const floorIndex = Math.trunc(toFinite(context.floorIndex ?? context.floorId, 0));
      const buildingNameZh = resolveTerm(String(context.buildingNameZh || context.interiorNameZh || context.regionName || '城镇室内建筑'));
      const rawFloorPlan = context.interiorTopology || buildDefaultInteriorFloorTopology(buildingNameZh, floorIndex, coords.x, coords.z);
      const rooms = (rawFloorPlan.rooms || []).filter(
        (r) => r.floorIndex === undefined || Math.trunc(Number(r.floorIndex)) === floorIndex
      );
      const portals = (rawFloorPlan.portals || rawFloorPlan.doors || []).filter(
        (p) => p.floorIndex === undefined || Math.trunc(Number(p.floorIndex)) === floorIndex
      );
      const furnishings = (rawFloorPlan.furnishings || context.furnishings || []).filter(
        (f) => f.floorIndex === undefined || Math.trunc(Number(f.floorIndex)) === floorIndex
      );
      const stairs = (rawFloorPlan.stairs || []).filter(
        (s) => s.floorIndex === undefined || Math.trunc(Number(s.floorIndex)) === floorIndex
      );
      const indoorEntities = (Array.isArray(context.entities) ? context.entities : []).filter(
        (e) => e && !e.removed && (e.floorIndex === undefined && e.floorId === undefined ? true : Math.trunc(Number(e.floorIndex ?? e.floorId)) === floorIndex)
      );
      const floorLabel = floorIndex >= 0 ? `${floorIndex + 1}F` : `B${Math.abs(floorIndex)}`;

      return {
        domainKey: 'interior',
        spatialDomainId: spec.spatialDomainId,
        floorIndex,
        titleZh: `${buildingNameZh} - ${floorLabel} 室内平面图`,
        plaqueRegionLabelZh: `${buildingNameZh} (${floorLabel})`,
        plaqueCoordLabelZh: `${floorLabel} | ${rooms.length} 厅 ${furnishings.length} 台位 [M]`,
        projection: {
          mode: spec.projectionMode,
          radarSpanM: toFinite(context.radarSpanM, spec.radarSpanM),
          scaleRatioLabel: spec.scaleRatioLabel,
          backgroundHex: spec.backgroundHex,
          gridStepM: spec.gridStepM,
        },
        legend: spec.legend,
        allowSurfaceTerrain: false,
        allowSurfaceSettlements: false,
        surfaceLandmarks: [],
        rivers: [],
        settlements: [],
        homesteads: [],
        caravans: [],
        landmarks: [
          ...furnishings.map((f) => ({ id: f.id, nameZh: f.labelZh || f.id, kind: 'furnishing', floorIndex, x: f.x, z: f.z })),
          ...stairs.map((s) => ({ id: s.id, nameZh: s.labelZh, kind: 'stairs', floorIndex, x: s.x, z: s.z })),
        ],
        entities: indoorEntities,
        topology: {
          floorIndex,
          rooms,
          portals,
          furnishings,
          stairs,
        },
        fogState: null,
      };
    }

    if (domainKey === 'maritime') {
      const chart = buildDefaultMaritimeChartData(context, coords.x, coords.z);
      return {
        domainKey: 'maritime',
        spatialDomainId: spec.spatialDomainId,
        floorIndex: 0,
        titleZh: `${t('map.domain.maritime', {}, spec.titleZh)} - ${resolveTerm(chart.vesselNameZh)}`,
        plaqueRegionLabelZh: `${chart.vesselNameZh} 远洋航区`,
        plaqueCoordLabelZh: `${chart.speedKnots.toFixed(1)} 节 | 水深 ${Math.abs(chart.keelDepthMeters).toFixed(0)}m [M]`,
        projection: {
          mode: spec.projectionMode,
          radarSpanM: toFinite(context.radarSpanM, spec.radarSpanM),
          scaleRatioLabel: spec.scaleRatioLabel,
          backgroundHex: spec.backgroundHex,
          gridStepM: spec.gridStepM,
        },
        legend: spec.legend,
        allowSurfaceTerrain: false,
        allowSurfaceSettlements: false,
        surfaceLandmarks: [],
        rivers: [],
        settlements: [],
        homesteads: [],
        caravans: [],
        landmarks: [
          ...chart.ports.map((p) => ({ id: p.id, nameZh: p.nameZh, kind: p.kind || 'harbor', x: p.x, z: p.z })),
          ...chart.reefs.map((r) => ({ id: r.id, nameZh: r.nameZh, kind: 'reef_shoal', x: r.x, z: r.z, radiusM: r.radiusM })),
        ],
        entities: Array.isArray(context.entities) ? context.entities : [],
        bathymetry: chart,
        fogState: null,
      };
    }

    if (domainKey === 'floating_island') {
      const sky = buildDefaultFloatingIslandData(context, coords.x, coords.y, coords.z);
      return {
        domainKey: 'floating_island',
        spatialDomainId: spec.spatialDomainId,
        floorIndex: Math.max(1, Math.round(sky.altitudeMeters / 100)),
        titleZh: `${t('map.domain.floating', {}, spec.titleZh)} (${sky.altitudeBandLabelZh})`,
        plaqueRegionLabelZh: `${sky.platforms[0]?.nameZh || '浮空群岛'} ${sky.altitudeBandLabelZh}`,
        plaqueCoordLabelZh: `海拔 ${Math.round(sky.altitudeMeters)}m [M]`,
        projection: {
          mode: spec.projectionMode,
          radarSpanM: toFinite(context.radarSpanM, spec.radarSpanM),
          scaleRatioLabel: spec.scaleRatioLabel,
          backgroundHex: spec.backgroundHex,
          gridStepM: spec.gridStepM,
          altitudeMeters: sky.altitudeMeters,
        },
        legend: spec.legend,
        allowSurfaceTerrain: false,
        allowSurfaceSettlements: false,
        surfaceLandmarks: [],
        rivers: [],
        settlements: [],
        homesteads: [],
        caravans: [],
        landmarks: [
          ...sky.platforms.map((p) => ({ id: p.id, nameZh: p.nameZh, kind: 'sky_platform', x: p.x, z: p.z, altitudeM: p.altitudeM })),
          ...sky.roosts.map((r) => ({ id: r.id, nameZh: r.nameZh, kind: 'griffon_roost', x: r.x, z: r.z, altitudeM: r.altitudeM })),
        ],
        entities: Array.isArray(context.entities) ? context.entities : [],
        skyStrata: sky,
        fogState: null,
      };
    }

    // Default: overworld continental domain
    const rawSurfaceSettlements = Array.isArray(context.locations)
      ? context.locations
      : Array.isArray(context.settlements)
        ? context.settlements
        : [];
    return {
      domainKey: 'overworld',
      spatialDomainId: spec.spatialDomainId,
      floorIndex: 0,
      titleZh: resolveTerm(t('map.domain.overworld', {}, spec.titleZh)),
      plaqueRegionLabelZh: resolveTerm(String(context.regionName || '晨星河谷')),
      plaqueCoordLabelZh: `${Math.round(coords.x)}, ${Math.round(coords.z)} [M]`,
      projection: {
        mode: spec.projectionMode,
        radarSpanM: toFinite(context.radarSpanM, spec.radarSpanM),
        scaleRatioLabel: spec.scaleRatioLabel,
        backgroundHex: spec.backgroundHex,
        gridStepM: spec.gridStepM,
      },
      legend: spec.legend,
      allowSurfaceTerrain: true,
      allowSurfaceSettlements: true,
      surfaceLandmarks: rawSurfaceSettlements,
      settlements: rawSurfaceSettlements,
      landmarks: rawSurfaceSettlements,
      entities: Array.isArray(context.entities) ? context.entities : [],
      fogState: null,
    };
  }

  static _defaultResolver = null;

  static getDefaultResolver() {
    if (!MapDomainResolver._defaultResolver) {
      MapDomainResolver._defaultResolver = new MapDomainResolver();
    }
    return MapDomainResolver._defaultResolver;
  }

  static resolve(context = {}, options = {}) {
    return MapDomainResolver.getDefaultResolver().resolve(context, options);
  }
}

/**
 * Renders non-overworld domains (subterranean, interior, maritime, floating_island) onto a
 * Canvas2D minimap context with strict domain isolation (0 surface river/settlement bleed).
 */
export function paintResolvedDomainMinimapCanvas(ctx, geomOrWidth, domainModelOrHeight, stateOrModel = {}, maybeState = {}) {
  let geom = geomOrWidth;
  let domainModel = domainModelOrHeight;
  let state = stateOrModel;
  if (typeof geomOrWidth === 'number') {
    const S = Math.max(64, geomOrWidth);
    domainModel = stateOrModel;
    state = maybeState || {};
    const coords = extractPlayerCoords(state);
    geom = {
      S,
      halfS: S * 0.5,
      radiusPx: S * 0.5 - 1.5,
      px: coords.x,
      pz: coords.z,
      pAng: toFinite(state.playerHeadingRad ?? state.playerYaw, -Math.PI * 0.5),
    };
  }
  if (!ctx || !geom || !domainModel) return null;
  const { S, halfS, radiusPx, px, pz, pAng } = geom;
  const spanM = domainModel.projection?.radarSpanM || 96;
  const scalePxPerM = S / spanM;
  const toScreenX = (wx) => halfS + (wx - px) * scalePxPerM;
  const toScreenY = (wz) => halfS + (wz - pz) * scalePxPerM;

  ctx.clearRect?.(0, 0, S, S);
  ctx.save?.();
  ctx.beginPath?.();
  ctx.arc?.(halfS, halfS, radiusPx, 0, Math.PI * 2);
  ctx.clip?.();

  // Fill domain-specific base background (obsidian fog for subterranean, blueprint slate for interior, etc.)
  ctx.fillStyle = domainModel.projection?.backgroundHex || '#090b10';
  ctx.fillRect?.(0, 0, S, S);

  // Subtle metric coordinate grid
  const stepPx = Math.max(12, (domainModel.projection?.gridStepM || 16) * scalePxPerM);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.11)';
  ctx.lineWidth = 0.75;
  for (let off = -S; off <= S; off += stepPx) {
    ctx.beginPath?.();
    ctx.moveTo?.(halfS + off, 0);
    ctx.lineTo?.(halfS + off, S);
    ctx.stroke?.();
    ctx.beginPath?.();
    ctx.moveTo?.(0, halfS + off);
    ctx.lineTo?.(S, halfS + off);
    ctx.stroke?.();
  }

  let drawnRooms = 0;
  let drawnLandmarks = 0;

  if (domainModel.domainKey === 'subterranean' && domainModel.topology) {
    const topo = domainModel.topology;
    // 1. Explored corridors
    ctx.strokeStyle = '#3b4963';
    for (const cor of topo.visibleCorridors || []) {
      ctx.lineWidth = Math.max(2.4, (cor.widthMeters || 3.2) * scalePxPerM);
      ctx.beginPath?.();
      ctx.moveTo?.(toScreenX(cor.from.x), toScreenY(cor.from.z));
      ctx.lineTo?.(toScreenX(cor.to.x), toScreenY(cor.to.z));
      ctx.stroke?.();
    }
    // 2. Explored stone chambers (unexplored chambers are completely omitted -> remain under obsidian fog!)
    for (const room of topo.visibleRooms || []) {
      const rx = toScreenX(room.minX);
      const ry = toScreenY(room.minZ);
      const rw = Math.max(4, room.width * scalePxPerM);
      const rh = Math.max(4, room.depth * scalePxPerM);
      ctx.fillStyle = '#1e2636';
      ctx.strokeStyle = '#8aa2c8';
      ctx.lineWidth = 1.35;
      ctx.fillRect?.(rx, ry, rw, rh);
      ctx.strokeRect?.(rx, ry, rw, rh);
      drawnRooms += 1;
    }
    // 3. Discovered doors
    for (const door of topo.visibleDoors || []) {
      const dx = toScreenX(door.x);
      const dy = toScreenY(door.z);
      ctx.fillStyle = door.doorState === 'locked' ? '#dc2626' : door.doorState === 'open' ? '#22c55e' : '#eab308';
      ctx.fillRect?.(dx - 2.4, dy - 2.4, 4.8, 4.8);
    }
    // 4. Discovered stairs up/down
    for (const st of topo.visibleStairs || []) {
      const sx = toScreenX(st.x);
      const sy = toScreenY(st.z);
      ctx.fillStyle = st.direction === 'up' ? '#38bdf8' : '#a855f7';
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 1.1;
      ctx.beginPath?.();
      ctx.moveTo?.(sx, sy + (st.direction === 'up' ? -4.5 : 4.5));
      ctx.lineTo?.(sx + 4.0, sy + (st.direction === 'up' ? 3.5 : -3.5));
      ctx.lineTo?.(sx - 4.0, sy + (st.direction === 'up' ? 3.5 : -3.5));
      ctx.closePath?.();
      ctx.fill?.();
      ctx.stroke?.();
      drawnLandmarks += 1;
    }
  } else if (domainModel.domainKey === 'interior' && domainModel.topology) {
    const topo = domainModel.topology;
    for (const room of topo.rooms || []) {
      const minX = room.minX ?? room.x - (room.width || 12) * 0.5;
      const minZ = room.minZ ?? room.z - (room.depth || 10) * 0.5;
      const rx = toScreenX(minX);
      const ry = toScreenY(minZ);
      const rw = (room.width || 12) * scalePxPerM;
      const rh = (room.depth || 10) * scalePxPerM;
      ctx.fillStyle = '#3b2f23';
      ctx.strokeStyle = '#d4af77';
      ctx.lineWidth = 1.6;
      ctx.fillRect?.(rx, ry, rw, rh);
      ctx.strokeRect?.(rx, ry, rw, rh);
      drawnRooms += 1;
    }
    for (const furn of topo.furnishings || []) {
      const fx = toScreenX(furn.x);
      const fy = toScreenY(furn.z);
      ctx.fillStyle = '#65a30d';
      ctx.strokeStyle = '#ecfccb';
      ctx.lineWidth = 1.0;
      ctx.fillRect?.(fx - 3, fy - 3, 6, 6);
      ctx.strokeRect?.(fx - 3, fy - 3, 6, 6);
      drawnLandmarks += 1;
    }
    for (const p of topo.portals || []) {
      const dx = toScreenX(p.x);
      const dy = toScreenY(p.z);
      ctx.fillStyle = '#facc15';
      ctx.fillRect?.(dx - 3.5, dy - 1.8, 7.0, 3.6);
    }
  } else if (domainModel.domainKey === 'maritime' && domainModel.bathymetry) {
    const bath = domainModel.bathymetry;
    // Bathymetric concentric / contour rings
    for (const c of bath.depthContours || []) {
      ctx.strokeStyle = 'rgba(94, 164, 207, 0.35)';
      ctx.lineWidth = 1.0;
      ctx.beginPath?.();
      ctx.arc?.(halfS, halfS, c.radiusM * scalePxPerM, 0, Math.PI * 2);
      ctx.stroke?.();
    }
    // Sea lanes
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)';
    ctx.lineWidth = 1.3;
    ctx.setLineDash?.([4, 3]);
    for (const lane of bath.seaLanes || []) {
      ctx.beginPath?.();
      ctx.moveTo?.(toScreenX(lane.from.x), toScreenY(lane.from.z));
      ctx.lineTo?.(toScreenX(lane.to.x), toScreenY(lane.to.z));
      ctx.stroke?.();
    }
    ctx.setLineDash?.([]);
    // Reef hazards
    for (const reef of bath.reefs || []) {
      const rx = toScreenX(reef.x);
      const ry = toScreenY(reef.z);
      ctx.fillStyle = 'rgba(180, 62, 28, 0.45)';
      ctx.strokeStyle = '#fdba74';
      ctx.lineWidth = 1.1;
      ctx.beginPath?.();
      ctx.arc?.(rx, ry, Math.max(4, (reef.radiusM || 20) * scalePxPerM), 0, Math.PI * 2);
      ctx.fill?.();
      ctx.stroke?.();
      drawnLandmarks += 1;
    }
    // Ports & lighthouses
    for (const port of bath.ports || []) {
      const sx = toScreenX(port.x);
      const sy = toScreenY(port.z);
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.2;
      ctx.beginPath?.();
      ctx.arc?.(sx, sy, 4.2, 0, Math.PI * 2);
      ctx.fill?.();
      ctx.stroke?.();
      drawnLandmarks += 1;
    }
  } else if (domainModel.domainKey === 'floating_island' && domainModel.skyStrata) {
    const sky = domainModel.skyStrata;
    // Wind bridges
    ctx.strokeStyle = 'rgba(94, 234, 212, 0.62)';
    ctx.lineWidth = 2.0;
    ctx.setLineDash?.([5, 3]);
    for (const wb of sky.windBridges || []) {
      ctx.beginPath?.();
      ctx.moveTo?.(toScreenX(wb.from.x), toScreenY(wb.from.z));
      ctx.lineTo?.(toScreenX(wb.to.x), toScreenY(wb.to.z));
      ctx.stroke?.();
    }
    ctx.setLineDash?.([]);
    // Sky platforms with abyssal rim halo
    for (const plat of sky.platforms || []) {
      const sx = toScreenX(plat.x);
      const sy = toScreenY(plat.z);
      const pr = Math.max(6, (plat.radiusM || 36) * scalePxPerM);
      ctx.fillStyle = '#283959';
      ctx.strokeStyle = '#93c5fd';
      ctx.lineWidth = 1.5;
      ctx.beginPath?.();
      ctx.arc?.(sx, sy, pr, 0, Math.PI * 2);
      ctx.fill?.();
      ctx.stroke?.();
      drawnRooms += 1;
      drawnLandmarks += 1;
    }
  }

  // Domain-filtered entities (e.g., fog-culled enemies in subterranean)
  for (const ent of domainModel.entities || []) {
    const pos = ent.position || ent.worldPos || ent;
    const ex = toFinite(pos?.x ?? pos?.worldX, NaN);
    const ez = toFinite(pos?.z ?? pos?.worldZ, NaN);
    if (!Number.isFinite(ex) || !Number.isFinite(ez)) continue;
    const sx = toScreenX(ex);
    const sy = toScreenY(ez);
    if (Math.hypot(sx - halfS, sy - halfS) > radiusPx - 4) continue;
    const isEnemy = Boolean(ent.isEnemy || ent.hostile || ent.kind === 'enemy' || ent.unit?.team === 'enemy');
    ctx.fillStyle = isEnemy ? '#dc2626' : '#38bdf8';
    ctx.beginPath?.();
    ctx.arc?.(sx, sy, 2.8, 0, Math.PI * 2);
    ctx.fill?.();
  }

  // Player heading chevron at radar center
  ctx.save?.();
  ctx.translate?.(halfS, halfS);
  ctx.rotate?.(Number.isFinite(pAng) ? pAng : 0);
  ctx.fillStyle = '#fff7d6';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.5;
  ctx.beginPath?.();
  ctx.moveTo?.(7.4, 0);
  ctx.lineTo?.(-5.0, 4.8);
  ctx.lineTo?.(-2.5, 0);
  ctx.lineTo?.(-5.0, -4.8);
  ctx.closePath?.();
  ctx.fill?.();
  ctx.stroke?.();
  ctx.restore?.();

  // Bezel rim stroke
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 1.4;
  ctx.beginPath?.();
  ctx.arc?.(halfS, halfS, radiusPx, 0, Math.PI * 2);
  ctx.stroke?.();
  ctx.restore?.();

  const summary = {
    painted: true,
    domainKey: domainModel.domainKey,
    spatialDomainId: domainModel.spatialDomainId,
    floorIndex: domainModel.floorIndex,
    drawnRooms,
    drawnLandmarks,
    surfaceLandmarkCount: 0,
    fogState: domainModel.fogState,
    stateSeed: state?.seed || '',
  };
  if (ctx.canvas) {
    ctx.canvas.__lastDomainRenderSummary = summary;
  }
  return summary;
}

/**
 * Builds domain-isolated Grand Cartographic SVG Atlas HTML for subterranean, interior,
 * maritime, and floating_island domains so opening [M] inside a dungeon NEVER leaks surface rivers/settlements.
 */
export function buildResolvedDomainGrandMapHtml(domainModel, context = {}) {
  const W = 820;
  const H = 490;
  const cx = W * 0.5;
  const cy = H * 0.5;
  const coords = extractPlayerCoords(context);
  const spanM = (domainModel.projection?.radarSpanM || 96) * 1.45;
  const scale = Math.min(W, H) / spanM;
  const sxOf = (wx) => (cx + (wx - coords.x) * scale).toFixed(1);
  const syOf = (wz) => (cy + (wz - coords.z) * scale).toFixed(1);

  const bgHex = domainModel.projection?.backgroundHex || '#090b10';
  let bodySvg = '';

  if (domainModel.domainKey === 'subterranean' && domainModel.topology) {
    const topo = domainModel.topology;
    const corSvg = (topo.visibleCorridors || [])
      .map(
        (c) =>
          `<line class="subterranean-corridor" data-corridor-id="${escapeXml(c.id)}" x1="${sxOf(c.from.x)}" y1="${syOf(c.from.z)}" x2="${sxOf(c.to.x)}" y2="${syOf(c.to.z)}" stroke="#3b4963" stroke-width="${Math.max(4, (c.widthMeters || 3.2) * scale).toFixed(1)}" stroke-linecap="round"/>`
      )
      .join('');
    const roomSvg = (topo.visibleRooms || [])
      .map((r) => {
        const rx = sxOf(r.minX);
        const ry = syOf(r.minZ);
        const rw = Math.max(12, r.width * scale).toFixed(1);
        const rh = Math.max(12, r.depth * scale).toFixed(1);
        const tx = sxOf(r.x);
        const ty = syOf(r.z);
        return `<g class="subterranean-explored-room" data-room-id="${escapeXml(r.id)}"><rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" rx="3" fill="#1e2636" stroke="#8aa2c8" stroke-width="1.8"/><text x="${tx}" y="${ty}" text-anchor="middle" dominant-baseline="middle" fill="#e2e8f0" font-size="10.5" font-weight="700">${escapeXml(r.nameZh)}</text></g>`;
      })
      .join('');
    const doorSvg = (topo.visibleDoors || [])
      .map((d) => {
        const col = d.doorState === 'locked' ? '#dc2626' : d.doorState === 'open' ? '#22c55e' : '#eab308';
        return `<rect class="subterranean-door" data-door-id="${escapeXml(d.id)}" x="${(Number(sxOf(d.x)) - 4).toFixed(1)}" y="${(Number(syOf(d.z)) - 4).toFixed(1)}" width="8" height="8" fill="${col}" stroke="#0f172a" stroke-width="1.2"/>`;
      })
      .join('');
    const stairSvg = (topo.visibleStairs || [])
      .map(
        (s) =>
          `<g class="subterranean-stair" data-stair-id="${escapeXml(s.id)}"><circle cx="${sxOf(s.x)}" cy="${syOf(s.z)}" r="6.5" fill="${s.direction === 'up' ? '#0284c7' : '#7e22ce'}" stroke="#f8fafc" stroke-width="1.4"/><text x="${sxOf(s.x)}" y="${(Number(syOf(s.z)) - 10).toFixed(1)}" text-anchor="middle" fill="#bae6fd" font-size="9.5">${escapeXml(s.labelZh)}</text></g>`
      )
      .join('');
    bodySvg = `${corSvg}${roomSvg}${doorSvg}${stairSvg}`;
  } else if (domainModel.domainKey === 'interior' && domainModel.topology) {
    const topo = domainModel.topology;
    const roomSvg = (topo.rooms || [])
      .map((r) => {
        const minX = r.minX ?? r.x - (r.width || 12) * 0.5;
        const minZ = r.minZ ?? r.z - (r.depth || 10) * 0.5;
        return `<g class="interior-room" data-room-id="${escapeXml(r.id)}"><rect x="${sxOf(minX)}" y="${syOf(minZ)}" width="${((r.width || 12) * scale).toFixed(1)}" height="${((r.depth || 10) * scale).toFixed(1)}" fill="#3b2f23" stroke="#d4af77" stroke-width="2"/><text x="${sxOf(r.x)}" y="${syOf(r.z)}" text-anchor="middle" fill="#fef3c7" font-size="11">${escapeXml(r.nameZh)}</text></g>`;
      })
      .join('');
    const furnSvg = (topo.furnishings || [])
      .map(
        (f) =>
          `<g class="interior-furnishing" data-furnishing-id="${escapeXml(f.id)}"><rect x="${(Number(sxOf(f.x)) - 5).toFixed(1)}" y="${(Number(syOf(f.z)) - 5).toFixed(1)}" width="10" height="10" fill="#65a30d" stroke="#ecfccb" stroke-width="1.2"/><text x="${sxOf(f.x)}" y="${(Number(syOf(f.z)) - 9).toFixed(1)}" text-anchor="middle" fill="#ecfccb" font-size="9">${escapeXml(f.labelZh)}</text></g>`
      )
      .join('');
    bodySvg = `${roomSvg}${furnSvg}`;
  } else if (domainModel.domainKey === 'maritime' && domainModel.bathymetry) {
    const bath = domainModel.bathymetry;
    const contoursSvg = (bath.depthContours || [])
      .map(
        (c) =>
          `<circle cx="${cx}" cy="${cy}" r="${(c.radiusM * scale).toFixed(1)}" fill="none" stroke="#38bdf8" stroke-opacity="0.28" stroke-dasharray="6 4" stroke-width="1.2"/>`
      )
      .join('');
    const lanesSvg = (bath.seaLanes || [])
      .map(
        (l) =>
          `<line x1="${sxOf(l.from.x)}" y1="${syOf(l.from.z)}" x2="${sxOf(l.to.x)}" y2="${syOf(l.to.z)}" stroke="#7dd3fc" stroke-width="2" stroke-dasharray="7 4"/>`
      )
      .join('');
    const portsSvg = (bath.ports || [])
      .map(
        (p) =>
          `<g class="maritime-port" data-port-id="${escapeXml(p.id)}"><circle cx="${sxOf(p.x)}" cy="${syOf(p.z)}" r="6" fill="#facc15" stroke="#0f172a" stroke-width="1.5"/><text x="${sxOf(p.x)}" y="${(Number(syOf(p.z)) - 10).toFixed(1)}" text-anchor="middle" fill="#fef08a" font-size="10.5">${escapeXml(p.nameZh)}</text></g>`
      )
      .join('');
    const reefsSvg = (bath.reefs || [])
      .map(
        (r) =>
          `<g class="maritime-reef" data-reef-id="${escapeXml(r.id)}"><circle cx="${sxOf(r.x)}" cy="${syOf(r.z)}" r="${Math.max(8, (r.radiusM || 20) * scale).toFixed(1)}" fill="rgba(180,62,28,0.38)" stroke="#fdba74" stroke-width="1.3"/><text x="${sxOf(r.x)}" y="${syOf(r.z)}" text-anchor="middle" fill="#fed7aa" font-size="9.5">${escapeXml(r.nameZh)}</text></g>`
      )
      .join('');
    bodySvg = `${contoursSvg}${lanesSvg}${reefsSvg}${portsSvg}`;
  } else if (domainModel.domainKey === 'floating_island' && domainModel.skyStrata) {
    const sky = domainModel.skyStrata;
    const bridgesSvg = (sky.windBridges || [])
      .map(
        (b) =>
          `<line x1="${sxOf(b.from.x)}" y1="${syOf(b.from.z)}" x2="${sxOf(b.to.x)}" y2="${syOf(b.to.z)}" stroke="#5eead4" stroke-width="2.4" stroke-dasharray="8 4"/>`
      )
      .join('');
    const platSvg = (sky.platforms || [])
      .map(
        (p) =>
          `<g class="sky-platform" data-platform-id="${escapeXml(p.id)}"><circle cx="${sxOf(p.x)}" cy="${syOf(p.z)}" r="${Math.max(14, (p.radiusM || 36) * scale).toFixed(1)}" fill="#283959" stroke="#93c5fd" stroke-width="2"/><text x="${sxOf(p.x)}" y="${syOf(p.z)}" text-anchor="middle" fill="#e0f2fe" font-size="10.5">${escapeXml(p.nameZh)} (${Math.round(p.altitudeM)}m)</text></g>`
      )
      .join('');
    bodySvg = `${bridgesSvg}${platSvg}`;
  }

  const legendItemsHtml = (domainModel.legend || [])
    .map(
      (item) =>
        `<span class="domain-map-legend-item" data-legend-id="${escapeXml(item.id)}"><i style="display:inline-block;width:10px;height:10px;background:${escapeXml(item.fillHex)};border:1px solid ${escapeXml(item.strokeHex)};margin-right:4px;"></i>${escapeXml(item.labelZh)}</span>`
    )
    .join('');

  const html = [
    `<div class="atlas-grand-layout atlas-domain-isolated" data-map-domain="${escapeXml(domainModel.domainKey)}" data-floor-index="${domainModel.floorIndex}" data-surface-landmarks="0">`,
    `<div class="atlas-left-column">`,
    `<header class="atlas-single-topbar">`,
    `<div class="atlas-topbar-left">`,
    `<h3 class="forge-title atlas-topbar-title">${escapeXml(domainModel.titleZh)}</h3>`,
    `<div class="domain-map-legend-bar">${legendItemsHtml}</div>`,
    `</div>`,
    `<div class="domain-map-scale-tag">比例尺 ${escapeXml(domainModel.projection?.scaleRatioLabel || '1:480')} | ${escapeXml(domainModel.plaqueCoordLabelZh)}</div>`,
    `</header>`,
    `<div class="cartography-svg-frame">`,
    `<svg class="cartography-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">`,
    `<rect x="0" y="0" width="${W}" height="${H}" fill="${escapeXml(bgHex)}"/>`,
    bodySvg,
    `<circle class="domain-player-marker" cx="${cx}" cy="${cy}" r="5.5" fill="#fff7d6" stroke="#0f172a" stroke-width="1.8"/>`,
    `<rect x="7.5" y="7.5" width="${W - 15}" height="${H - 15}" fill="none" stroke="#64748b" stroke-width="1.5"/>`,
    `</svg>`,
    `</div>`,
    `</div>`,
    `<aside class="atlas-dossier-sidebar" data-hook="atlasDossierSidebar" aria-label="空间域舆图卷宗">`,
    `<div class="dossier-domain-summary">`,
    `<h4>${escapeXml(domainModel.plaqueRegionLabelZh)}</h4>`,
    `<p>${escapeXml(domainModel.plaqueCoordLabelZh)}</p>`,
    `</div>`,
    `</aside>`,
    `</div>`,
  ].join('');

  return {
    domainKey: domainModel.domainKey,
    spatialDomainId: domainModel.spatialDomainId,
    floorIndex: domainModel.floorIndex,
    regions: domainModel.landmarks,
    activeNode: domainModel.landmarks[0] || null,
    labelLayout: [],
    domainModel,
    html,
  };
}

export default MapDomainResolver;
