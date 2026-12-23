import { grid, finish, paint, lockRoof, windowBay, lathe, strand, drape } from '../../../core/VoxelV3SurfaceCraft.js';
import { upgradeSettlementMastercraftEntry } from './mastercraftPart1.js';
/**
 * @file src/content/packs/settlement_layouts/planners.js
 * Section B: Five Settlement Urban & Defensive Topology Planners
 * (`SettlementLayoutPlannerBase`, `category: 'complex'`, `allowSubmergedBelowZero: true`).
 *
 * Implements:
 *   10. c1_settle_planner_pastoral_hamlet       (village, Tier 1)
 *   11. c1_settle_planner_crossroad_market_town (market_town, Tier 3)
 *   12. c1_settle_planner_concentric_royal_capital (grand_city, Tier 5)
 *   13. c1_settle_planner_coastal_harbor_port   (market_town, Tier 4)
 *   14. c1_settle_planner_mountain_bastion_citadel (border_citadel, Tier 5)
 */

import {
  SettlementLayoutPlannerBase,
  PROSPERITY_STATES,
  normalizeProsperityState,
} from '../../../registry/PolymorphicBaseClasses.js';
import {
  MicroVoxelGrid,
  MAT_BUCKET_MATTE,
  MAT_BUCKET_METAL,
  MAT_BUCKET_EMISSIVE,
  buildGreedyVoxelAssetHandle,
  hashCoords3,
  makeAabbCollider,
  makeIconRecipe,
  makeInteractionSocket,
  makeSurfaceSpan,
} from './voxelMesher.js';
import { resolvePolityArchetype } from './polities.js';

function getResolvedPolityFromCtx(ctx) {
  const resolved = resolvePolityArchetype(ctx.polity || ctx.polityId);
  ctx.polity = resolved;
  ctx.polityId = resolved.id;
  return resolved;
}

/**
 * Splits a proposed axis-aligned solid defense wall box around all gate corridors
 * so solid wall segments NEVER obstruct any gate passage corridor.
 */
function pushSafeSolidWallSegments(ctx, rawWallBox, extraProps = {}, gateMargin = 0.65) {
  let segments = [
    {
      minX: Math.min(rawWallBox.minX, rawWallBox.maxX),
      maxX: Math.max(rawWallBox.minX, rawWallBox.maxX),
      minZ: Math.min(rawWallBox.minZ, rawWallBox.maxZ),
      maxZ: Math.max(rawWallBox.minZ, rawWallBox.maxZ),
    },
  ];

  const isHorizontalAlongX =
    segments[0].maxX - segments[0].minX >= segments[0].maxZ - segments[0].minZ;

  for (const gate of ctx.gateCorridors) {
    const nextSegments = [];
    for (const seg of segments) {
      if (!SettlementLayoutPlannerBase.boxesOverlap2D(seg, gate, gateMargin)) {
        nextSegments.push(seg);
        continue;
      }
      if (isHorizontalAlongX) {
        const cutLeft = gate.minX - gateMargin;
        const cutRight = gate.maxX + gateMargin;
        if (cutLeft - seg.minX >= 1.2) {
          nextSegments.push({ ...seg, maxX: cutLeft });
        }
        if (seg.maxX - cutRight >= 1.2) {
          nextSegments.push({ ...seg, minX: cutRight });
        }
      } else {
        const cutNorth = gate.minZ - gateMargin;
        const cutSouth = gate.maxZ + gateMargin;
        if (cutNorth - seg.minZ >= 1.2) {
          nextSegments.push({ ...seg, maxZ: cutNorth });
        }
        if (seg.maxZ - cutSouth >= 1.2) {
          nextSegments.push({ ...seg, minZ: cutSouth });
        }
      }
    }
    segments = nextSegments;
  }

  const added = [];
  for (let i = 0; i < segments.length; i += 1) {
    const seg = segments[i];
    const blocked = ctx.gateCorridors.some((g) =>
      SettlementLayoutPlannerBase.boxesOverlap2D(seg, g, 0.25)
    );
    if (blocked) continue;
    const rec = {
      id: `${rawWallBox.id || 'wall'}_seg_${ctx.defenses.length + 1}`,
      kind: extraProps.kind || 'curtain_wall',
      minX: seg.minX,
      maxX: seg.maxX,
      minZ: seg.minZ,
      maxZ: seg.maxZ,
      elevationY: Number(extraProps.elevationY ?? 0),
      heightM: Number(extraProps.heightM ?? 5.5),
      isGatePassage: false,
      allowsPassage: false,
      ...extraProps,
    };
    ctx.defenses.push(rec);
    added.push(rec);
  }
  return added;
}

function pushSafeBastionTower(ctx, towerBox, extraProps = {}) {
  const box = {
    minX: Math.min(towerBox.minX, towerBox.maxX),
    maxX: Math.max(towerBox.minX, towerBox.maxX),
    minZ: Math.min(towerBox.minZ, towerBox.maxZ),
    maxZ: Math.max(towerBox.minZ, towerBox.maxZ),
  };
  if (ctx.gateCorridors.some((g) => SettlementLayoutPlannerBase.boxesOverlap2D(box, g, 0.35))) {
    return null;
  }
  const rec = {
    id: towerBox.id || `tower_${ctx.defenses.length + 1}`,
    kind: 'bastion_tower',
    ...box,
    elevationY: Number(extraProps.elevationY ?? 0),
    heightM: Number(extraProps.heightM ?? 8.5),
    isGatePassage: false,
    allowsPassage: false,
    ...extraProps,
  };
  ctx.defenses.push(rec);
  return rec;
}

function pushGatehousePassage(ctx, gateCorridor, extraProps = {}) {
  const rec = {
    id: `gatehouse_${gateCorridor.id}`,
    kind: 'gatehouse_arch',
    direction: gateCorridor.direction,
    minX: gateCorridor.minX,
    maxX: gateCorridor.maxX,
    minZ: gateCorridor.minZ,
    maxZ: gateCorridor.maxZ,
    elevationY: Number(gateCorridor.y ?? 0),
    clearWidthM: Math.min(
      gateCorridor.maxX - gateCorridor.minX,
      gateCorridor.maxZ - gateCorridor.minZ
    ),
    isGatePassage: true,
    allowsPassage: true,
    ...extraProps,
  };
  ctx.defenses.push(rec);
  return rec;
}

function pushSafeDecorProp(ctx, candidateProp) {
  const hw = Number(candidateProp.halfExtent ?? 0.75);
  const box = {
    minX: candidateProp.x - hw,
    maxX: candidateProp.x + hw,
    minZ: candidateProp.z - hw,
    maxZ: candidateProp.z + hw,
  };
  if (ctx.gateCorridors.some((g) => SettlementLayoutPlannerBase.boxesOverlap2D(box, g, 0.2))) {
    return null;
  }
  if (
    !candidateProp.allowOnPlaza &&
    ctx.roadCorridors.some((r) => SettlementLayoutPlannerBase.boxesOverlap2D(box, r, 0.1))
  ) {
    return null;
  }
  if (ctx.lots.some((l) => SettlementLayoutPlannerBase.boxesOverlap2D(box, l, 0.15))) {
    return null;
  }
  const prop = {
    id: candidateProp.id || `decor_${ctx.decorProps.length + 1}`,
    ...candidateProp,
    ...box,
  };
  ctx.decorProps.push(prop);
  return prop;
}

/* ============================================================================
 * 10. Pastoral Hamlet Layout Planner (`village`, Tier 1)
 * ========================================================================== */
export class PastoralHamletLayoutPlanner extends SettlementLayoutPlannerBase {
  constructor(config = {}) {
    super({
      id: 'c1_settle_planner_pastoral_hamlet',
      name: '河谷田园农牧村落规划模板',
      nameEn: 'Pastoral River-Valley Hamlet Planner',
      settlementType: 'village',
      tier: 1,
      footprintRadius: 28,
      concentricRings: 1,
      gateDirections: ['+z', '-z'],
      mainStreetWidthM: 4.5,
      minParcelClearanceM: 1.2,
      ...config,
    });
  }

  planCoreZone(ctx) {
    const polity = getResolvedPolityFromCtx(ctx);
    const core = {
      id: 'hamlet_village_green_well',
      label: '村心古井草坪集市坪',
      minX: -5.5,
      maxX: 5.5,
      minZ: -5.5,
      maxZ: 5.5,
      elevationY: 0,
      polityStyleId: polity.canonicalPolityId || polity.id,
    };
    ctx.coreZone = core;
    this.reserveCorridor(ctx, core, 'reserved');
    ctx.walkableFloors.push({
      id: 'floor_hamlet_green',
      minX: -5.5,
      maxX: 5.5,
      minZ: -5.5,
      maxZ: 5.5,
      y: 0,
      label: 'village_green',
    });
  }

  planStreetNetwork(ctx) {
    const r = ctx.footprintRadius;
    const hw = ctx.mainStreetWidthM * 0.5;

    // South & North rural timber-arch gate corridors
    this.reserveCorridor(
      ctx,
      { id: 'gate_south_lane', minX: -hw - 0.6, maxX: hw + 0.6, minZ: r - 4, maxZ: r + 3, y: 0, direction: '+z' },
      'gate'
    );
    this.reserveCorridor(
      ctx,
      { id: 'gate_north_lane', minX: -hw - 0.6, maxX: hw + 0.6, minZ: -r - 3, maxZ: -r + 4, y: 0, direction: '-z' },
      'gate'
    );

    // Main North-South country lane & East-West farmstead footpath
    const nsRoad = this.reserveCorridor(
      ctx,
      { id: 'road_ns_main', minX: -hw, maxX: hw, minZ: -r + 4, maxZ: r - 4, y: 0, direction: 'ns' },
      'road'
    );
    const ewLane = this.reserveCorridor(
      ctx,
      { id: 'road_ew_farm', minX: -r + 5, maxX: r - 5, minZ: -2.0, maxZ: 2.0, y: 0, direction: 'ew' },
      'road'
    );
    ctx.streets.push(nsRoad, ewLane);
  }

  planFunctionalDistrictLots(ctx) {
    const polity = getResolvedPolityFromCtx(ctx);
    const roofType = polity.roofStyle?.profileType || 'tudor_steep';
    const specs = [
      { id: 'lot_elder_hearth', role: 'village_elder_cottage', district: 'civic', minX: 7.0, maxX: 14.5, minZ: 4.0, maxZ: 11.0, facing: '-x' },
      { id: 'lot_barter_barn', role: 'village_barter_stall', district: 'market', minX: -14.5, maxX: -7.0, minZ: 4.0, maxZ: 11.0, facing: '+x' },
      { id: 'lot_smithy_shed', role: 'rural_smithy', district: 'artisan', minX: 7.0, maxX: 14.0, minZ: -11.5, maxZ: -4.5, facing: '-x' },
      { id: 'lot_herb_cottage', role: 'herbalist_hut', district: 'artisan', minX: -14.0, maxX: -7.0, minZ: -11.5, maxZ: -4.5, facing: '+x' },
      { id: 'lot_granary_mill', role: 'grain_barn', district: 'agrarian', minX: 16.0, maxX: 23.0, minZ: 4.5, maxZ: 13.0, facing: '-z' },
      { id: 'lot_shepherd_fold', role: 'livestock_croft', district: 'agrarian', minX: -23.0, maxX: -16.0, minZ: 4.5, maxZ: 13.0, facing: '-z' },
      { id: 'lot_east_farmhouse', role: 'yeoman_cottage', district: 'residential', minX: 7.5, maxX: 15.0, minZ: 14.0, maxZ: 21.0, facing: '-x' },
      { id: 'lot_west_farmhouse', role: 'yeoman_cottage', district: 'residential', minX: -15.0, maxX: -7.5, minZ: 14.0, maxZ: 21.0, facing: '+x' },
      { id: 'lot_north_orchard_hut', role: 'orchard_cottage', district: 'residential', minX: 15.5, maxX: 22.5, minZ: -14.0, maxZ: -6.5, facing: '+z' },
      { id: 'lot_northwest_cot', role: 'woodcutter_cottage', district: 'residential', minX: -22.5, maxX: -15.5, minZ: -14.0, maxZ: -6.5, facing: '+z' },
    ];
    for (const s of specs) {
      this.allocateParcel(ctx, {
        ...s,
        elevationY: 0,
        polityId: polity.id,
        roofProfileType: roofType,
      });
    }
  }

  planPerimeterDefensesAndGates(ctx) {
    const polity = getResolvedPolityFromCtx(ctx);
    const r = ctx.footprintRadius - 1.5;
    const thick = 1.2;
    const fenceMeta = {
      kind: 'rustic_fieldstone_timber_fence',
      heightM: 2.2,
      outerBarrierType: polity.fortificationStyle?.outerBarrierType || 'fieldstone_hedge',
    };

    pushSafeSolidWallSegments(ctx, { id: 'hamlet_fence_south', minX: -r, maxX: r, minZ: r - thick, maxZ: r }, fenceMeta);
    pushSafeSolidWallSegments(ctx, { id: 'hamlet_fence_north', minX: -r, maxX: r, minZ: -r, maxZ: -r + thick }, fenceMeta);
    pushSafeSolidWallSegments(ctx, { id: 'hamlet_fence_east', minX: r - thick, maxX: r, minZ: -r + thick, maxZ: r - thick }, fenceMeta);
    pushSafeSolidWallSegments(ctx, { id: 'hamlet_fence_west', minX: -r, maxX: -r + thick, minZ: -r + thick, maxZ: r - thick }, fenceMeta);

    for (const gate of ctx.gateCorridors) {
      pushGatehousePassage(ctx, gate, {
        kind: 'village_timber_archway',
        heightM: 4.0,
      });
    }
  }

  planProsperityDecorAndDecayDebris(ctx) {
    const state = normalizeProsperityState(ctx.prosperityState);
    // Central stone well sits inside reserved village green
    pushSafeDecorProp(ctx, { id: 'hamlet_stone_well', kind: 'stone_well', x: 0, z: 0, y: 0, halfExtent: 1.1, allowOnPlaza: true });

    if (state === PROSPERITY_STATES.PROSPEROUS) {
      pushSafeDecorProp(ctx, { id: 'hamlet_maypole_garland', kind: 'festival_floral_post', x: 3.6, z: 3.6, y: 0, halfExtent: 0.6, allowOnPlaza: true });
      pushSafeDecorProp(ctx, { id: 'hamlet_harvest_cart', kind: 'harvest_grain_cart', x: -3.8, z: 3.6, y: 0, halfExtent: 0.7, allowOnPlaza: true });
    } else if (state === PROSPERITY_STATES.FLOURISHING) {
      pushSafeDecorProp(ctx, { id: 'hamlet_water_trough', kind: 'oak_water_trough', x: 3.6, z: -3.5, y: 0, halfExtent: 0.6, allowOnPlaza: true });
    } else if (state === PROSPERITY_STATES.WEATHERED) {
      pushSafeDecorProp(ctx, { id: 'hamlet_repair_timber_pile', kind: 'repair_lumber_stack', x: -3.6, z: -3.6, y: 0, halfExtent: 0.7, allowOnPlaza: true });
    } else {
      pushSafeDecorProp(ctx, { id: 'hamlet_burnt_wagon_debris', kind: 'charred_cart_rubble', x: 3.5, z: -3.5, y: 0, halfExtent: 0.8, allowOnPlaza: true });
    }
  }
}

/* ============================================================================
 * 11. Crossroad Market Town Layout Planner (`market_town`, Tier 3)
 * ========================================================================== */
export class CrossroadMarketTownLayoutPlanner extends SettlementLayoutPlannerBase {
  constructor(config = {}) {
    super({
      id: 'c1_settle_planner_crossroad_market_town',
      name: '十字通衢商贸集镇规划模板',
      nameEn: 'Crossroad Market Town Planner',
      settlementType: 'market_town',
      tier: 3,
      footprintRadius: 46,
      concentricRings: 1,
      gateDirections: ['+z', '-z', '+x', '-x'],
      mainStreetWidthM: 6.0,
      minParcelClearanceM: 1.25,
      ...config,
    });
  }

  planCoreZone(ctx) {
    const polity = getResolvedPolityFromCtx(ctx);
    const core = {
      id: 'market_town_fountain_square',
      label: '十字商衢涌泉市政广场',
      minX: -9.5,
      maxX: 9.5,
      minZ: -9.5,
      maxZ: 9.5,
      elevationY: 0.25,
      polityStyleId: polity.canonicalPolityId || polity.id,
    };
    ctx.coreZone = core;
    this.reserveCorridor(ctx, core, 'reserved');
    ctx.terraces.push({ ...core, y: 0.25 });
    ctx.walkableFloors.push({
      id: 'floor_market_plaza',
      minX: -9.5,
      maxX: 9.5,
      minZ: -9.5,
      maxZ: 9.5,
      y: 0.25,
      label: 'central_market_square',
    });
  }

  planStreetNetwork(ctx) {
    const r = ctx.footprintRadius;
    const hw = ctx.mainStreetWidthM * 0.5;
    const gHalf = hw + 0.8;

    // 4 Cardinal Gate Corridors
    this.reserveCorridor(ctx, { id: 'gate_south', minX: -gHalf, maxX: gHalf, minZ: r - 5, maxZ: r + 3, y: 0, direction: '+z' }, 'gate');
    this.reserveCorridor(ctx, { id: 'gate_north', minX: -gHalf, maxX: gHalf, minZ: -r - 3, maxZ: -r + 5, y: 0, direction: '-z' }, 'gate');
    this.reserveCorridor(ctx, { id: 'gate_east', minX: r - 5, maxX: r + 3, minZ: -gHalf, maxZ: gHalf, y: 0, direction: '+x' }, 'gate');
    this.reserveCorridor(ctx, { id: 'gate_west', minX: -r - 3, maxX: -r + 5, minZ: -gHalf, maxZ: gHalf, y: 0, direction: '-x' }, 'gate');

    // Orthogonal Cross Thoroughfares
    const nsAve = this.reserveCorridor(ctx, { id: 'ave_ns', minX: -hw, maxX: hw, minZ: -r + 5, maxZ: r - 5, y: 0, direction: 'ns' }, 'road');
    const ewAve = this.reserveCorridor(ctx, { id: 'ave_ew', minX: -r + 5, maxX: r - 5, minZ: -hw, maxZ: hw, y: 0, direction: 'ew' }, 'road');

    // Secondary merchant ring lanes at +/- 25m
    const ringDist = 25.0;
    const subHw = 1.6;
    const ringN = this.reserveCorridor(ctx, { id: 'ring_lane_n', minX: -ringDist, maxX: ringDist, minZ: -ringDist - subHw, maxZ: -ringDist + subHw, y: 0 }, 'road');
    const ringS = this.reserveCorridor(ctx, { id: 'ring_lane_s', minX: -ringDist, maxX: ringDist, minZ: ringDist - subHw, maxZ: ringDist + subHw, y: 0 }, 'road');
    const ringE = this.reserveCorridor(ctx, { id: 'ring_lane_e', minX: ringDist - subHw, maxX: ringDist + subHw, minZ: -ringDist, maxZ: ringDist, y: 0 }, 'road');
    const ringW = this.reserveCorridor(ctx, { id: 'ring_lane_w', minX: -ringDist - subHw, maxX: -ringDist + subHw, minZ: -ringDist, maxZ: ringDist, y: 0 }, 'road');

    ctx.streets.push(nsAve, ewAve, ringN, ringS, ringE, ringW);
  }

  planFunctionalDistrictLots(ctx) {
    const polity = getResolvedPolityFromCtx(ctx);
    const roofType = polity.roofStyle?.profileType || 'tudor_steep';
    const specs = [
      // Inner 4 commercial & civic quadrants (between 11m and 22m)
      { id: 'lot_merchant_guildhall', role: 'merchant_guildhall', district: 'civic', minX: 11.0, maxX: 21.5, minZ: 11.0, maxZ: 21.5, facing: '-x' },
      { id: 'lot_banquet_tavern', role: 'banquet_restaurant', district: 'commercial', minX: -21.5, maxX: -11.0, minZ: 11.0, maxZ: 21.5, facing: '+x' },
      { id: 'lot_armory_smithy', role: 'armory_shop', district: 'artisan', minX: 11.0, maxX: 21.5, minZ: -21.5, maxZ: -11.0, facing: '-x' },
      { id: 'lot_apothecary_florist', role: 'florist_apothecary', district: 'commercial', minX: -21.5, maxX: -11.0, minZ: -21.5, maxZ: -11.0, facing: '+x' },

      // Outer 12 district blocks (between 28.5m and 39.5m)
      { id: 'lot_coaching_inn_se', role: 'coaching_post', district: 'logistics', minX: 28.5, maxX: 38.5, minZ: 6.0, maxZ: 16.5, facing: '-z' },
      { id: 'lot_fashion_tailor_se', role: 'fashion_boutique', district: 'commercial', minX: 6.0, maxX: 17.0, minZ: 28.5, maxZ: 38.0, facing: '-x' },
      { id: 'lot_townhouse_se_corner', role: 'burgher_townhouse', district: 'residential', minX: 28.5, maxX: 38.0, minZ: 28.5, maxZ: 38.0, facing: '-x' },

      { id: 'lot_general_emporium_sw', role: 'general_store', district: 'commercial', minX: -17.0, maxX: -6.0, minZ: 28.5, maxZ: 38.0, facing: '+x' },
      { id: 'lot_pet_feed_shop_sw', role: 'pet_emporium', district: 'commercial', minX: -38.5, maxX: -28.5, minZ: 6.0, maxZ: 16.5, facing: '-z' },
      { id: 'lot_townhouse_sw_corner', role: 'burgher_townhouse', district: 'residential', minX: -38.0, maxX: -28.5, minZ: 28.5, maxZ: 38.0, facing: '+x' },

      { id: 'lot_material_yard_ne', role: 'material_yard', district: 'artisan', minX: 28.5, maxX: 38.5, minZ: -16.5, maxZ: -6.0, facing: '+z' },
      { id: 'lot_carpentry_hall_ne', role: 'furniture_hall', district: 'artisan', minX: 6.0, maxX: 17.0, minZ: -38.0, maxZ: -28.5, facing: '-x' },
      { id: 'lot_watch_barracks_ne', role: 'town_watch_barracks', district: 'military', minX: 28.5, maxX: 38.0, minZ: -38.0, maxZ: -28.5, facing: '-x' },

      { id: 'lot_granary_store_nw', role: 'civic_granary', district: 'logistics', minX: -17.0, maxX: -6.0, minZ: -38.0, maxZ: -28.5, facing: '+x' },
      { id: 'lot_luthier_chapel_nw', role: 'luthier_conservatory', district: 'cultural', minX: -38.5, maxX: -28.5, minZ: -16.5, maxZ: -6.0, facing: '+z' },
      { id: 'lot_townhouse_nw_corner', role: 'burgher_townhouse', district: 'residential', minX: -38.0, maxX: -28.5, minZ: -38.0, maxZ: -28.5, facing: '+x' },
    ];

    for (const s of specs) {
      this.allocateParcel(ctx, {
        ...s,
        elevationY: 0,
        polityId: polity.id,
        roofProfileType: roofType,
      });
    }
  }

  planPerimeterDefensesAndGates(ctx) {
    const polity = getResolvedPolityFromCtx(ctx);
    const r = ctx.footprintRadius - 2.0;
    const thick = polity.fortificationStyle?.wallThicknessM || 2.5;
    const wallMeta = {
      kind: 'masonry_curtain_wall',
      heightM: polity.fortificationStyle?.parapetHeightM || 5.5,
      merlonStyle: polity.fortificationStyle?.merlonStyle || 'crenellated_coped',
    };

    pushSafeSolidWallSegments(ctx, { id: 'town_wall_south', minX: -r, maxX: r, minZ: r - thick, maxZ: r }, wallMeta);
    pushSafeSolidWallSegments(ctx, { id: 'town_wall_north', minX: -r, maxX: r, minZ: -r, maxZ: -r + thick }, wallMeta);
    pushSafeSolidWallSegments(ctx, { id: 'town_wall_east', minX: r - thick, maxX: r, minZ: -r + thick, maxZ: r - thick }, wallMeta);
    pushSafeSolidWallSegments(ctx, { id: 'town_wall_west', minX: -r, maxX: -r + thick, minZ: -r + thick, maxZ: r - thick }, wallMeta);

    // 4 Corner Octagonal Watchtowers
    for (const [sx, sz, label] of [[1, 1, 'se'], [-1, 1, 'sw'], [1, -1, 'ne'], [-1, -1, 'nw']]) {
      pushSafeBastionTower(
        ctx,
        {
          id: `town_corner_tower_${label}`,
          minX: sx * (r - 1.5) - 2.8,
          maxX: sx * (r - 1.5) + 2.8,
          minZ: sz * (r - 1.5) - 2.8,
          maxZ: sz * (r - 1.5) + 2.8,
        },
        {
          towerShape: polity.fortificationStyle?.towerShape || 'octagonal_stepped',
          heightM: 9.0,
        }
      );
    }

    for (const gate of ctx.gateCorridors) {
      pushGatehousePassage(ctx, gate, {
        kind: 'market_town_gatehouse',
        hasPortcullis: Boolean(polity.fortificationStyle?.hasPortcullis),
        heightM: 7.5,
      });
    }
  }

  planProsperityDecorAndDecayDebris(ctx) {
    const state = normalizeProsperityState(ctx.prosperityState);
    pushSafeDecorProp(ctx, { id: 'town_plaza_fountain', kind: 'stepped_plaza_fountain', x: 0, z: 0, y: 0.25, halfExtent: 2.2, allowOnPlaza: true });

    const plazaCorners = [
      [6.5, 6.5],
      [-6.5, 6.5],
      [6.5, -6.5],
      [-6.5, -6.5],
    ];
    for (let i = 0; i < plazaCorners.length; i += 1) {
      const [px, pz] = plazaCorners[i];
      const kind =
        state === PROSPERITY_STATES.PROSPEROUS
          ? 'silk_canopy_bazaar_stall'
          : state === PROSPERITY_STATES.FLOURISHING
            ? 'merchant_market_stall'
            : state === PROSPERITY_STATES.WEATHERED
              ? 'repair_masonry_scaffold'
              : 'collapsed_stall_rubble';
      pushSafeDecorProp(ctx, {
        id: `town_plaza_corner_${i}`,
        kind,
        x: px,
        z: pz,
        y: 0.25,
        halfExtent: 1.2,
        allowOnPlaza: true,
      });
    }
  }
}

/* ============================================================================
 * 12. Concentric Royal Capital Layout Planner (`grand_city`, Tier 5)
 * ========================================================================== */
export class ConcentricRoyalCapitalLayoutPlanner extends SettlementLayoutPlannerBase {
  constructor(config = {}) {
    super({
      id: 'c1_settle_planner_concentric_royal_capital',
      name: '同心环城王都首府规划模板',
      nameEn: 'Concentric Royal Capital City Planner',
      settlementType: 'grand_city',
      tier: 5,
      footprintRadius: 76,
      concentricRings: 3,
      gateDirections: ['+z', '-z', '+x', '-x'],
      mainStreetWidthM: 7.5,
      minParcelClearanceM: 1.5,
      ...config,
    });
  }

  planCoreZone(ctx) {
    const polity = getResolvedPolityFromCtx(ctx);
    const core = {
      id: 'royal_citadel_crown_keep_plaza',
      label: '内城王冠堡与枢密圣殿高台',
      minX: -14.0,
      maxX: 14.0,
      minZ: -14.0,
      maxZ: 14.0,
      elevationY: 3.0,
      polityStyleId: polity.canonicalPolityId || polity.id,
    };
    ctx.coreZone = core;
    this.reserveCorridor(ctx, core, 'reserved');
    ctx.terraces.push(
      { id: 'terrace_inner_citadel', minX: -25, maxX: 25, minZ: -25, maxZ: 25, y: 3.0 },
      { id: 'terrace_middle_noble_ring', minX: -50, maxX: 50, minZ: -50, maxZ: 50, y: 1.5 },
      { id: 'terrace_outer_commons_ring', minX: -74, maxX: 74, minZ: -74, maxZ: 74, y: 0.0 }
    );
    ctx.walkableFloors.push(
      { id: 'floor_capital_keep_core', minX: -14, maxX: 14, minZ: -14, maxZ: 14, y: 3.0, label: 'citadel_plaza' },
      { id: 'floor_capital_mid_ring', minX: -50, maxX: 50, minZ: -50, maxZ: 50, y: 1.5, label: 'noble_guild_ring' }
    );
    ctx.stairsAndRamps.push(
      { id: 'stair_citadel_south', minX: -3.5, maxX: 3.5, minZ: 24.0, maxZ: 28.5, fromY: 1.5, toY: 3.0 },
      { id: 'stair_mid_south', minX: -3.5, maxX: 3.5, minZ: 48.0, maxZ: 52.5, fromY: 0.0, toY: 1.5 }
    );
  }

  planStreetNetwork(ctx) {
    const r = ctx.footprintRadius;
    const hw = ctx.mainStreetWidthM * 0.5;
    const gHalf = hw + 1.0;

    // 4 Outer Grand Barbican Gate Corridors + 4 Inner Citadel Ring Gate Corridors
    this.reserveCorridor(ctx, { id: 'gate_outer_south', minX: -gHalf, maxX: gHalf, minZ: r - 6, maxZ: r + 3, y: 0, direction: '+z' }, 'gate');
    this.reserveCorridor(ctx, { id: 'gate_outer_north', minX: -gHalf, maxX: gHalf, minZ: -r - 3, maxZ: -r + 6, y: 0, direction: '-z' }, 'gate');
    this.reserveCorridor(ctx, { id: 'gate_outer_east', minX: r - 6, maxX: r + 3, minZ: -gHalf, maxZ: gHalf, y: 0, direction: '+x' }, 'gate');
    this.reserveCorridor(ctx, { id: 'gate_outer_west', minX: -r - 3, maxX: -r + 6, minZ: -gHalf, maxZ: gHalf, y: 0, direction: '-x' }, 'gate');

    const innerR = 26.0;
    this.reserveCorridor(ctx, { id: 'gate_inner_south', minX: -gHalf, maxX: gHalf, minZ: innerR - 2.5, maxZ: innerR + 2.5, y: 1.5, direction: '+z' }, 'gate');
    this.reserveCorridor(ctx, { id: 'gate_inner_north', minX: -gHalf, maxX: gHalf, minZ: -innerR - 2.5, maxZ: -innerR + 2.5, y: 1.5, direction: '-z' }, 'gate');
    this.reserveCorridor(ctx, { id: 'gate_inner_east', minX: innerR - 2.5, maxX: innerR + 2.5, minZ: -gHalf, maxZ: gHalf, y: 1.5, direction: '+x' }, 'gate');
    this.reserveCorridor(ctx, { id: 'gate_inner_west', minX: -innerR - 2.5, maxX: -innerR + 2.5, minZ: -gHalf, maxZ: gHalf, y: 1.5, direction: '-x' }, 'gate');

    // 4 Processional Cardinal Boulevards
    const nsGrand = this.reserveCorridor(ctx, { id: 'blvd_royal_ns', minX: -hw, maxX: hw, minZ: -r + 6, maxZ: r - 6, y: 0 }, 'road');
    const ewGrand = this.reserveCorridor(ctx, { id: 'blvd_royal_ew', minX: -r + 6, maxX: r - 6, minZ: -hw, maxZ: hw, y: 0 }, 'road');
    ctx.streets.push(nsGrand, ewGrand);

    // Concentric Ring Boulevards at +/- 29.5m and +/- 51.0m
    for (const [ringId, dist, rh] of [['ring_inner', 29.5, 2.0], ['ring_outer', 51.0, 2.2]]) {
      ctx.streets.push(
        this.reserveCorridor(ctx, { id: `${ringId}_n`, minX: -dist, maxX: dist, minZ: -dist - rh, maxZ: -dist + rh, y: 0 }, 'road'),
        this.reserveCorridor(ctx, { id: `${ringId}_s`, minX: -dist, maxX: dist, minZ: dist - rh, maxZ: dist + rh, y: 0 }, 'road'),
        this.reserveCorridor(ctx, { id: `${ringId}_e`, minX: dist - rh, maxX: dist + rh, minZ: -dist, maxZ: dist, y: 0 }, 'road'),
        this.reserveCorridor(ctx, { id: `${ringId}_w`, minX: -dist - rh, maxX: -dist + rh, minZ: -dist, maxZ: dist, y: 0 }, 'road')
      );
    }
  }

  planFunctionalDistrictLots(ctx) {
    const polity = getResolvedPolityFromCtx(ctx);
    const roofType = polity.roofStyle?.profileType || 'tudor_steep';

    const specs = [
      // Ring 1: Inner Citadel Sanctum & Chancery (15.5m .. 23.5m, elevationY = 3.0)
      { id: 'lot_royal_chancery', role: 'royal_chancery', district: 'citadel', minX: 15.0, maxX: 23.5, minZ: 15.0, maxZ: 23.5, elevationY: 3.0, facing: '-x' },
      { id: 'lot_high_cathedral', role: 'grand_sanctum', district: 'citadel', minX: -23.5, maxX: -15.0, minZ: 15.0, maxZ: 23.5, elevationY: 3.0, facing: '+x' },
      { id: 'lot_crown_treasury', role: 'royal_treasury', district: 'citadel', minX: 15.0, maxX: 23.5, minZ: -23.5, maxZ: -15.0, elevationY: 3.0, facing: '-x' },
      { id: 'lot_arcane_archives', role: 'astral_archive', district: 'citadel', minX: -23.5, maxX: -15.0, minZ: -23.5, maxZ: -15.0, elevationY: 3.0, facing: '+x' },

      // Ring 2: Noble, Grand Auction & Guild Quarter (33.5m .. 46.5m, elevationY = 1.5)
      { id: 'lot_grand_auction_house', role: 'auction_podium', district: 'noble_commercial', minX: 33.5, maxX: 46.5, minZ: 8.0, maxZ: 21.0, elevationY: 1.5, facing: '-z' },
      { id: 'lot_royal_banquet_hall', role: 'banquet_restaurant', district: 'noble_commercial', minX: 8.0, maxX: 21.0, minZ: 33.5, maxZ: 46.5, elevationY: 1.5, facing: '-x' },
      { id: 'lot_noble_estate_se', role: 'patrician_manor', district: 'noble_residential', minX: 33.5, maxX: 46.5, minZ: 33.5, maxZ: 46.5, elevationY: 1.5, facing: '-x' },

      { id: 'lot_silk_fashion_salon', role: 'fashion_boutique', district: 'noble_commercial', minX: -21.0, maxX: -8.0, minZ: 33.5, maxZ: 46.5, elevationY: 1.5, facing: '+x' },
      { id: 'lot_luthier_conservatory', role: 'luthier_shop', district: 'cultural', minX: -46.5, maxX: -33.5, minZ: 8.0, maxZ: 21.0, elevationY: 1.5, facing: '-z' },
      { id: 'lot_noble_estate_sw', role: 'patrician_manor', district: 'noble_residential', minX: -46.5, maxX: -33.5, minZ: 33.5, maxZ: 46.5, elevationY: 1.5, facing: '+x' },

      { id: 'lot_master_armory_guild', role: 'armory_shop', district: 'guild_artisan', minX: 33.5, maxX: 46.5, minZ: -21.0, maxZ: -8.0, elevationY: 1.5, facing: '+z' },
      { id: 'lot_furniture_guild', role: 'furniture_hall', district: 'guild_artisan', minX: 8.0, maxX: 21.0, minZ: -46.5, maxZ: -33.5, elevationY: 1.5, facing: '-x' },
      { id: 'lot_adventurer_grand_hall', role: 'guild_reception_hall', district: 'civic', minX: 33.5, maxX: 46.5, minZ: -46.5, maxZ: -33.5, elevationY: 1.5, facing: '-x' },

      { id: 'lot_royal_florist_sunroom', role: 'florist_shop', district: 'noble_commercial', minX: -21.0, maxX: -8.0, minZ: -46.5, maxZ: -33.5, elevationY: 1.5, facing: '+x' },
      { id: 'lot_royal_menagerie_pets', role: 'pet_emporium', district: 'noble_commercial', minX: -46.5, maxX: -33.5, minZ: -21.0, maxZ: -8.0, elevationY: 1.5, facing: '+z' },
      { id: 'lot_embassy_manor_nw', role: 'diplomatic_embassy', district: 'civic', minX: -46.5, maxX: -33.5, minZ: -46.5, maxZ: -33.5, elevationY: 1.5, facing: '+x' },

      // Ring 3: Outer Garrison, Prison, Coaching & Commons (55.5m .. 68.0m, elevationY = 0.0)
      { id: 'lot_coaching_hub_south', role: 'coaching_post', district: 'outer_logistics', minX: 10.0, maxX: 24.0, minZ: 55.5, maxZ: 67.5, elevationY: 0, facing: '-x' },
      { id: 'lot_commons_housing_sw', role: 'artisan_tenement', district: 'outer_commons', minX: -24.0, maxX: -10.0, minZ: 55.5, maxZ: 67.5, elevationY: 0, facing: '+x' },
      { id: 'lot_royal_bastion_prison', role: 'prison_warden', district: 'outer_military', minX: 55.5, maxX: 67.5, minZ: -24.0, maxZ: -10.0, elevationY: 0, facing: '-x' },
      { id: 'lot_legion_barracks_north', role: 'legion_garrison_barracks', district: 'outer_military', minX: 10.0, maxX: 24.0, minZ: -67.5, maxZ: -55.5, elevationY: 0, facing: '-x' },
      { id: 'lot_timber_stone_yard_nw', role: 'material_yard', district: 'outer_artisan', minX: -24.0, maxX: -10.0, minZ: -67.5, maxZ: -55.5, elevationY: 0, facing: '+x' },
      { id: 'lot_caravan_warehouse_west', role: 'bonded_warehouse', district: 'outer_logistics', minX: -67.5, maxX: -55.5, minZ: 10.0, maxZ: 24.0, elevationY: 0, facing: '+z' },
    ];

    for (const s of specs) {
      this.allocateParcel(ctx, {
        ...s,
        polityId: polity.id,
        roofProfileType: roofType,
      });
    }
  }

  planPerimeterDefensesAndGates(ctx) {
    const polity = getResolvedPolityFromCtx(ctx);
    const outerR = ctx.footprintRadius - 2.0;
    const innerR = 26.0;
    const thick = polity.fortificationStyle?.wallThicknessM || 3.0;
    const wallMeta = {
      kind: 'capital_ashlar_curtain_wall',
      heightM: (polity.fortificationStyle?.parapetHeightM || 5.5) + 1.5,
      merlonStyle: polity.fortificationStyle?.merlonStyle || 'crenellated_coped',
    };

    // Inner Citadel Ring Curtain Wall (at +/- 26m)
    pushSafeSolidWallSegments(ctx, { id: 'inner_wall_s', minX: -innerR, maxX: innerR, minZ: innerR - 1.5, maxZ: innerR + 0.5 }, { ...wallMeta, elevationY: 1.5 });
    pushSafeSolidWallSegments(ctx, { id: 'inner_wall_n', minX: -innerR, maxX: innerR, minZ: -innerR - 0.5, maxZ: -innerR + 1.5 }, { ...wallMeta, elevationY: 1.5 });
    pushSafeSolidWallSegments(ctx, { id: 'inner_wall_e', minX: innerR - 1.5, maxX: innerR + 0.5, minZ: -innerR + 1.5, maxZ: innerR - 1.5 }, { ...wallMeta, elevationY: 1.5 });
    pushSafeSolidWallSegments(ctx, { id: 'inner_wall_w', minX: -innerR - 0.5, maxX: -innerR + 1.5, minZ: -innerR + 1.5, maxZ: innerR - 1.5 }, { ...wallMeta, elevationY: 1.5 });

    // Outer Capital Curtain Wall (at +/- 74m)
    pushSafeSolidWallSegments(ctx, { id: 'outer_wall_s', minX: -outerR, maxX: outerR, minZ: outerR - thick, maxZ: outerR }, wallMeta);
    pushSafeSolidWallSegments(ctx, { id: 'outer_wall_n', minX: -outerR, maxX: outerR, minZ: -outerR, maxZ: -outerR + thick }, wallMeta);
    pushSafeSolidWallSegments(ctx, { id: 'outer_wall_e', minX: outerR - thick, maxX: outerR, minZ: -outerR + thick, maxZ: outerR - thick }, wallMeta);
    pushSafeSolidWallSegments(ctx, { id: 'outer_wall_w', minX: -outerR, maxX: -outerR + thick, minZ: -outerR + thick, maxZ: outerR - thick }, wallMeta);

    // 4 Inner + 4 Outer Corner Octagonal Bastion Towers
    for (const [rad, prefix, elev] of [[innerR, 'inner', 1.5], [outerR - 1.5, 'outer', 0.0]]) {
      for (const [sx, sz, tag] of [[1, 1, 'se'], [-1, 1, 'sw'], [1, -1, 'ne'], [-1, -1, 'nw']]) {
        pushSafeBastionTower(
          ctx,
          {
            id: `capital_${prefix}_tower_${tag}`,
            minX: sx * rad - 3.2,
            maxX: sx * rad + 3.2,
            minZ: sz * rad - 3.2,
            maxZ: sz * rad + 3.2,
          },
          {
            elevationY: elev,
            heightM: 12.0,
            towerShape: polity.fortificationStyle?.towerShape || 'octagonal_stepped',
          }
        );
      }
    }

    for (const gate of ctx.gateCorridors) {
      pushGatehousePassage(ctx, gate, {
        kind: 'royal_barbican_gatehouse',
        hasPortcullis: true,
        heightM: 10.5,
      });
    }
  }

  planProsperityDecorAndDecayDebris(ctx) {
    const state = normalizeProsperityState(ctx.prosperityState);
    pushSafeDecorProp(ctx, {
      id: 'capital_crown_obelisk_fountain',
      kind: 'royal_fountain_obelisk',
      x: 0,
      z: 0,
      y: 3.0,
      halfExtent: 3.0,
      allowOnPlaza: true,
    });

    for (const [sx, sz, idx] of [[1, 1, 1], [-1, 1, 2], [1, -1, 3], [-1, -1, 4]]) {
      const kind =
        state === PROSPERITY_STATES.PROSPEROUS
          ? 'triumphal_silk_banner_pylon'
          : state === PROSPERITY_STATES.FLOURISHING
            ? 'royal_guard_brazier_stand'
            : state === PROSPERITY_STATES.WEATHERED
              ? 'stonemason_hoist_scaffold'
              : 'shattered_statue_rubble';
      pushSafeDecorProp(ctx, {
        id: `capital_core_monument_${idx}`,
        kind,
        x: sx * 9.5,
        z: sz * 9.5,
        y: 3.0,
        halfExtent: 1.4,
        allowOnPlaza: true,
      });
    }
  }
}

/* ============================================================================
 * 13. Coastal Harbor Port Layout Planner (`market_town`, Tier 4)
 * ========================================================================== */
export class CoastalHarborPortLayoutPlanner extends SettlementLayoutPlannerBase {
  constructor(config = {}) {
    super({
      id: 'c1_settle_planner_coastal_harbor_port',
      name: '新月海湾深水商港规划模板',
      nameEn: 'Crescent Bay Deepwater Harbor Port Planner',
      settlementType: 'market_town',
      tier: 4,
      footprintRadius: 58,
      concentricRings: 2,
      gateDirections: ['-z', '+x', '-x', '+z'],
      mainStreetWidthM: 6.5,
      minParcelClearanceM: 1.35,
      ...config,
    });
  }

  planCoreZone(ctx) {
    const polity = getResolvedPolityFromCtx(ctx);
    const core = {
      id: 'harbor_admiralty_customs_esplanade',
      label: '海政司税关与深水石砌码头广场',
      minX: -11.0,
      maxX: 11.0,
      minZ: -6.0,
      maxZ: 9.0,
      elevationY: 1.5,
      polityStyleId: polity.canonicalPolityId || polity.id,
    };
    ctx.coreZone = core;
    this.reserveCorridor(ctx, core, 'reserved');
    // Reserve the southern deepwater harbor basin (z in [16.5, 56]) so land parcels stay on solid quays
    this.reserveCorridor(
      ctx,
      { id: 'harbor_deepwater_basin', minX: -48.0, maxX: 48.0, minZ: 16.5, maxZ: 56.0, y: -2.5 },
      'reserved'
    );

    ctx.terraces.push(
      { id: 'terrace_upper_port_hill', minX: -54, maxX: 54, minZ: -54, maxZ: -16, y: 2.5 },
      { id: 'terrace_quay_waterfront', minX: -54, maxX: 54, minZ: -16, maxZ: 16.0, y: 1.5 }
    );
    ctx.walkableFloors.push(
      { id: 'floor_harbor_quay_deck', minX: -50, maxX: 50, minZ: 9.5, maxZ: 16.0, y: 1.5, label: 'stone_quay_promenade' },
      { id: 'floor_harbor_center_jetty', minX: -2.5, maxX: 2.5, minZ: 16.0, maxZ: 43.0, y: 1.25, label: 'central_deepwater_jetty' },
      { id: 'floor_harbor_west_jetty', minX: -24.5, maxX: -19.5, minZ: 16.0, maxZ: 39.0, y: 1.25, label: 'west_cargo_jetty' },
      { id: 'floor_harbor_east_jetty', minX: 19.5, maxX: 24.5, minZ: 16.0, maxZ: 39.0, y: 1.25, label: 'east_cargo_jetty' }
    );
    ctx.stairsAndRamps.push({
      id: 'ramp_upper_port_to_quay',
      minX: -3.2,
      maxX: 3.2,
      minZ: -18.0,
      maxZ: -13.0,
      fromY: 1.5,
      toY: 2.5,
    });
  }

  planStreetNetwork(ctx) {
    const r = ctx.footprintRadius;
    const hw = ctx.mainStreetWidthM * 0.5;
    const gHalf = hw + 0.85;

    // 3 Landward Gates (North, East, West) + 1 Seaward Harbor Chain-Boom Ship Channel (+z)
    this.reserveCorridor(ctx, { id: 'gate_land_north', minX: -gHalf, maxX: gHalf, minZ: -r - 3, maxZ: -r + 5, y: 2.5, direction: '-z' }, 'gate');
    this.reserveCorridor(ctx, { id: 'gate_coast_east', minX: r - 5, maxX: r + 3, minZ: -6.0 - gHalf, maxZ: -6.0 + gHalf, y: 1.5, direction: '+x' }, 'gate');
    this.reserveCorridor(ctx, { id: 'gate_coast_west', minX: -r - 3, maxX: -r + 5, minZ: -6.0 - gHalf, maxZ: -6.0 + gHalf, y: 1.5, direction: '-x' }, 'gate');
    this.reserveCorridor(ctx, { id: 'gate_sea_channel', minX: -8.5, maxX: 8.5, minZ: r - 6, maxZ: r + 3, y: 0, direction: '+z' }, 'gate');

    // North-South Landward Admiralty Road, East-West Coastal Road, and Waterfront Quay Esplanade
    const northRoad = this.reserveCorridor(ctx, { id: 'road_north_admiralty', minX: -hw, maxX: hw, minZ: -r + 5, maxZ: -6.5, y: 2.0 }, 'road');
    const coastRoad = this.reserveCorridor(ctx, { id: 'road_ew_coastal', minX: -r + 5, maxX: r - 5, minZ: -9.2, maxZ: -2.8, y: 1.5 }, 'road');
    const quayPromenade = this.reserveCorridor(ctx, { id: 'road_quay_esplanade', minX: -49.0, maxX: 49.0, minZ: 10.0, maxZ: 16.0, y: 1.5 }, 'road');
    const upperTerraceAve = this.reserveCorridor(ctx, { id: 'road_upper_terrace_ew', minX: -44.0, maxX: 44.0, minZ: -31.0, maxZ: -26.5, y: 2.5 }, 'road');

    ctx.streets.push(northRoad, coastRoad, quayPromenade, upperTerraceAve);
  }

  planFunctionalDistrictLots(ctx) {
    const polity = getResolvedPolityFromCtx(ctx);
    const roofType = polity.roofStyle?.profileType || 'tudor_steep';

    const specs = [
      // Waterfront Quay Warehouses, Shipwrights & Tavern (z in [-0.5, 8.5], elevationY = 1.5)
      { id: 'lot_harbor_dockmaster_hall', role: 'harbor_dockmaster_office', district: 'waterfront', minX: 13.0, maxX: 24.5, minZ: -0.5, maxZ: 8.5, elevationY: 1.5, facing: '+z' },
      { id: 'lot_shipwright_yard', role: 'material_yard', district: 'waterfront', minX: 27.0, maxX: 40.0, minZ: -0.5, maxZ: 8.5, elevationY: 1.5, facing: '+z' },
      { id: 'lot_seafood_banquet_tavern', role: 'banquet_restaurant', district: 'waterfront', minX: -24.5, maxX: -13.0, minZ: -0.5, maxZ: 8.5, elevationY: 1.5, facing: '+z' },
      { id: 'lot_bonded_spice_warehouse', role: 'port_warehouse', district: 'waterfront', minX: -40.0, maxX: -27.0, minZ: -0.5, maxZ: 8.5, elevationY: 1.5, facing: '+z' },

      // Eastern Breakwater Promontory Lighthouse Keep (allowInsideCore = true to sit on headland flank)
      { id: 'lot_headland_lighthouse', role: 'coastal_lighthouse', district: 'navigation', minX: 49.0, maxX: 54.5, minZ: 28.0, maxZ: 35.5, elevationY: 2.0, facing: '-x' },

      // Middle Port Merchant Tier (z in [-24.5, -11.5], elevationY = 2.0)
      { id: 'lot_maritime_auction_exchange', role: 'auction_podium', district: 'commercial', minX: 6.5, maxX: 19.5, minZ: -24.0, maxZ: -12.0, elevationY: 2.0, facing: '-x' },
      { id: 'lot_navigator_chart_guild', role: 'navigator_guildhall', district: 'civic', minX: 22.5, maxX: 35.0, minZ: -24.0, maxZ: -12.0, elevationY: 2.0, facing: '+z' },
      { id: 'lot_captain_tailor_boutique', role: 'fashion_boutique', district: 'commercial', minX: -19.5, maxX: -6.5, minZ: -24.0, maxZ: -12.0, elevationY: 2.0, facing: '+x' },
      { id: 'lot_sailmaker_chandlery', role: 'general_store', district: 'artisan', minX: -35.0, maxX: -22.5, minZ: -24.0, maxZ: -12.0, elevationY: 2.0, facing: '+z' },

      // Upper Hillside Quarters & Marine Garrison (z in [-47.5, -33.5], elevationY = 2.5)
      { id: 'lot_marine_garrison_ne', role: 'naval_barracks', district: 'military', minX: 6.5, maxX: 19.5, minZ: -46.5, maxZ: -33.5, elevationY: 2.5, facing: '-x' },
      { id: 'lot_naval_armory_ne', role: 'armory_shop', district: 'artisan', minX: 22.5, maxX: 35.5, minZ: -46.5, maxZ: -33.5, elevationY: 2.5, facing: '+z' },
      { id: 'lot_port_coaching_post_nw', role: 'coaching_post', district: 'logistics', minX: -19.5, maxX: -6.5, minZ: -46.5, maxZ: -33.5, elevationY: 2.5, facing: '+x' },
      { id: 'lot_merchant_townhouse_nw', role: 'harbor_townhouse', district: 'residential', minX: -35.5, maxX: -22.5, minZ: -46.5, maxZ: -33.5, elevationY: 2.5, facing: '+z' },
      { id: 'lot_harbor_brig_prison', role: 'prison_warden', district: 'military', minX: 38.0, maxX: 48.0, minZ: -46.5, maxZ: -34.5, elevationY: 2.5, facing: '-x' },
      { id: 'lot_sailor_chapel_luthier', role: 'luthier_shop', district: 'cultural', minX: -48.0, maxX: -38.0, minZ: -46.5, maxZ: -34.5, elevationY: 2.5, facing: '+x' },
    ];

    for (const s of specs) {
      this.allocateParcel(
        ctx,
        {
          ...s,
          polityId: polity.id,
          roofProfileType: roofType,
        },
        { allowInsideCore: s.id === 'lot_headland_lighthouse' }
      );
    }
  }

  planPerimeterDefensesAndGates(ctx) {
    const polity = getResolvedPolityFromCtx(ctx);
    const r = ctx.footprintRadius - 2.0;
    const thick = polity.fortificationStyle?.wallThicknessM || 2.8;
    const wallMeta = {
      kind: 'harbor_seawall_curtain',
      heightM: polity.fortificationStyle?.parapetHeightM || 5.6,
      merlonStyle: polity.fortificationStyle?.merlonStyle || 'crenellated_coped',
    };

    // Landward North, East, West Curtain Walls + Seaward Breakwater Mole Arms flanking the ship channel
    pushSafeSolidWallSegments(ctx, { id: 'port_wall_north', minX: -r, maxX: r, minZ: -r, maxZ: -r + thick }, { ...wallMeta, elevationY: 2.5 });
    pushSafeSolidWallSegments(ctx, { id: 'port_wall_east', minX: r - thick, maxX: r, minZ: -r + thick, maxZ: r - thick }, wallMeta);
    pushSafeSolidWallSegments(ctx, { id: 'port_wall_west', minX: -r, maxX: -r + thick, minZ: -r + thick, maxZ: r - thick }, wallMeta);
    pushSafeSolidWallSegments(
      ctx,
      { id: 'port_sea_breakwater', minX: -r, maxX: r, minZ: r - thick, maxZ: r },
      { ...wallMeta, kind: 'granite_sea_breakwater', heightM: 4.2 },
      1.2
    );

    // Twin Chain-Boom Sea Towers flanking the harbor mouth channel (`x = +/- 12.5`)
    for (const [sx, tag] of [[-1, 'west'], [1, 'east']]) {
      pushSafeBastionTower(
        ctx,
        {
          id: `port_chain_boom_tower_${tag}`,
          minX: sx * 13.0 - 2.8,
          maxX: sx * 13.0 + 2.8,
          minZ: r - 4.5,
          maxZ: r + 1.0,
        },
        {
          towerShape: 'octagonal_stepped',
          heightM: 10.0,
        }
      );
    }

    for (const gate of ctx.gateCorridors) {
      pushGatehousePassage(ctx, gate, {
        kind: gate.id === 'gate_sea_channel' ? 'harbor_chain_boom_channel' : 'port_barbican_gatehouse',
        heightM: 8.0,
      });
    }
  }

  planProsperityDecorAndDecayDebris(ctx) {
    const state = normalizeProsperityState(ctx.prosperityState);
    pushSafeDecorProp(ctx, {
      id: 'harbor_admiralty_compass_monument',
      kind: 'compass_capstan_obelisk',
      x: 0,
      z: 1.5,
      y: 1.5,
      halfExtent: 1.8,
      allowOnPlaza: true,
    });

    const craneKind =
      state === PROSPERITY_STATES.RUINED ? 'broken_derrick_rubble' : 'timber_wharf_cargo_crane';
    pushSafeDecorProp(ctx, { id: 'harbor_crane_west', kind: craneKind, x: -7.5, z: 6.5, y: 1.5, halfExtent: 1.2, allowOnPlaza: true });
    pushSafeDecorProp(ctx, { id: 'harbor_crane_east', kind: craneKind, x: 7.5, z: 6.5, y: 1.5, halfExtent: 1.2, allowOnPlaza: true });
  }
}

/* ============================================================================
 * 14. Mountain Bastion Citadel Layout Planner (`border_citadel`, Tier 5)
 * ========================================================================== */
export class MountainBastionCitadelLayoutPlanner extends SettlementLayoutPlannerBase {
  constructor(config = {}) {
    super({
      id: 'c1_settle_planner_mountain_bastion_citadel',
      name: '山岳关隘棱堡巨塞规划模板',
      nameEn: 'Mountain Pass Angular Bastion Citadel Planner',
      settlementType: 'border_citadel',
      tier: 5,
      footprintRadius: 64,
      concentricRings: 2,
      gateDirections: ['+z', '-z'],
      mainStreetWidthM: 6.5,
      minParcelClearanceM: 1.5,
      ...config,
    });
  }

  planCoreZone(ctx) {
    const polity = getResolvedPolityFromCtx(ctx);
    const core = {
      id: 'citadel_high_command_donjon_bailey',
      label: '关隘内瓮城主帅棱堡与军械校场',
      minX: -12.5,
      maxX: 12.5,
      minZ: -12.5,
      maxZ: 12.5,
      elevationY: 4.5,
      polityStyleId: polity.canonicalPolityId || polity.id,
    };
    ctx.coreZone = core;
    this.reserveCorridor(ctx, core, 'reserved');

    // Reserve steep mountain gorge cliff shoulders on far East & West flanks (`|x| > 48`)
    this.reserveCorridor(ctx, { id: 'cliff_east_wall', minX: 49.0, maxX: 63.0, minZ: -62.0, maxZ: 62.0, y: 9.0 }, 'reserved');
    this.reserveCorridor(ctx, { id: 'cliff_west_wall', minX: -63.0, maxX: -49.0, minZ: -62.0, maxZ: 62.0, y: 9.0 }, 'reserved');

    ctx.terraces.push(
      { id: 'terrace_citadel_donjon', minX: -27, maxX: 27, minZ: -27, maxZ: 27, y: 4.5 },
      { id: 'terrace_citadel_outer_ward', minX: -48, maxX: 48, minZ: -60, maxZ: 60, y: 1.5 }
    );
    ctx.walkableFloors.push(
      { id: 'floor_citadel_upper_ward', minX: -27, maxX: 27, minZ: -27, maxZ: 27, y: 4.5, label: 'inner_donjon_bailey' },
      { id: 'floor_citadel_outer_ward', minX: -48, maxX: 48, minZ: -58, maxZ: 58, y: 1.5, label: 'outer_garrison_ward' }
    );
    ctx.stairsAndRamps.push(
      { id: 'ramp_donjon_south', minX: -3.5, maxX: 3.5, minZ: 25.0, maxZ: 31.0, fromY: 1.5, toY: 4.5 },
      { id: 'ramp_donjon_north', minX: -3.5, maxX: 3.5, minZ: -31.0, maxZ: -25.0, fromY: 1.5, toY: 4.5 }
    );
  }

  planStreetNetwork(ctx) {
    const r = ctx.footprintRadius;
    const hw = ctx.mainStreetWidthM * 0.5;
    const gHalf = hw + 1.1;

    // Double-layered North & South Mountain Pass Barbican Gate Corridors (Outer at +/-60m, Inner at +/-28m)
    this.reserveCorridor(ctx, { id: 'gate_pass_south_outer', minX: -gHalf, maxX: gHalf, minZ: r - 6, maxZ: r + 3, y: 0, direction: '+z' }, 'gate');
    this.reserveCorridor(ctx, { id: 'gate_pass_north_outer', minX: -gHalf, maxX: gHalf, minZ: -r - 3, maxZ: -r + 6, y: 0, direction: '-z' }, 'gate');
    this.reserveCorridor(ctx, { id: 'gate_bailey_south_inner', minX: -gHalf, maxX: gHalf, minZ: 25.5, maxZ: 30.5, y: 2.5, direction: '+z' }, 'gate');
    this.reserveCorridor(ctx, { id: 'gate_bailey_north_inner', minX: -gHalf, maxX: gHalf, minZ: -30.5, maxZ: -25.5, y: 2.5, direction: '-z' }, 'gate');

    // Armored North-South Pass Highway + Transverse Garrison Muster Roads
    const passSpine = this.reserveCorridor(ctx, { id: 'road_pass_military_spine', minX: -hw, maxX: hw, minZ: -r + 6, maxZ: r - 6, y: 1.5 }, 'road');
    const innerMusterEw = this.reserveCorridor(ctx, { id: 'road_inner_muster_ew', minX: -25.0, maxX: 25.0, minZ: -2.5, maxZ: 2.5, y: 4.5 }, 'road');
    const southWardEw = this.reserveCorridor(ctx, { id: 'road_south_ward_ew', minX: -45.0, maxX: 45.0, minZ: 39.0, maxZ: 43.5, y: 1.5 }, 'road');
    const northWardEw = this.reserveCorridor(ctx, { id: 'road_north_ward_ew', minX: -45.0, maxX: 45.0, minZ: -43.5, maxZ: -39.0, y: 1.5 }, 'road');

    ctx.streets.push(passSpine, innerMusterEw, southWardEw, northWardEw);
  }

  planFunctionalDistrictLots(ctx) {
    const polity = getResolvedPolityFromCtx(ctx);
    const roofType = polity.roofStyle?.profileType || 'ironthorn_bastion_pitched';

    const specs = [
      // Inner Donjon Terrace (14.5m .. 24.5m, elevationY = 4.5)
      { id: 'lot_command_war_keep', role: 'warden_command_keep', district: 'inner_citadel', minX: 14.0, maxX: 24.5, minZ: 14.0, maxZ: 23.5, elevationY: 4.5, facing: '-x' },
      { id: 'lot_siege_foundry_hall', role: 'armory_shop', district: 'inner_citadel', minX: -24.5, maxX: -14.0, minZ: 14.0, maxZ: 23.5, elevationY: 4.5, facing: '+x' },
      { id: 'lot_signal_beacon_spire', role: 'watch_beacon_tower', district: 'inner_citadel', minX: 14.0, maxX: 24.5, minZ: -23.5, maxZ: -14.0, elevationY: 4.5, facing: '-x' },
      { id: 'lot_rock_cistern_vault', role: 'fortified_granary_cistern', district: 'inner_citadel', minX: -24.5, maxX: -14.0, minZ: -23.5, maxZ: -14.0, elevationY: 4.5, facing: '+x' },

      // Outer South Bailey Mustering Wards (z in [32..37] and [45.5..55.5], elevationY = 1.5)
      { id: 'lot_vanguard_barracks_se', role: 'heavy_infantry_barracks', district: 'south_ward', minX: 8.0, maxX: 23.0, minZ: 45.5, maxZ: 55.5, elevationY: 1.5, facing: '-z' },
      { id: 'lot_ballista_arsenal_sw', role: 'siege_engine_shed', district: 'south_ward', minX: -23.0, maxX: -8.0, minZ: 45.5, maxZ: 55.5, elevationY: 1.5, facing: '-z' },
      { id: 'lot_cavalry_stables_se', role: 'coaching_post', district: 'south_ward', minX: 26.0, maxX: 43.0, minZ: 45.5, maxZ: 55.5, elevationY: 1.5, facing: '-z' },
      { id: 'lot_mess_banquet_hall_sw', role: 'banquet_restaurant', district: 'south_ward', minX: -43.0, maxX: -26.0, minZ: 45.5, maxZ: 55.5, elevationY: 1.5, facing: '-z' },
      { id: 'lot_field_infirmary_east', role: 'military_apothecary', district: 'flank_ward', minX: 30.5, maxX: 44.5, minZ: 14.0, maxZ: 28.0, elevationY: 1.5, facing: '-x' },
      { id: 'lot_military_dungeon_west', role: 'prison_warden', district: 'flank_ward', minX: -44.5, maxX: -30.5, minZ: 14.0, maxZ: 28.0, elevationY: 1.5, facing: '+x' },

      // Outer North Bailey Mustering Wards (z in [-55.5..-45.5], elevationY = 1.5)
      { id: 'lot_rear_guard_barracks_ne', role: 'crossbow_garrison_barracks', district: 'north_ward', minX: 8.0, maxX: 23.0, minZ: -55.5, maxZ: -45.5, elevationY: 1.5, facing: '+z' },
      { id: 'lot_engineer_yard_nw', role: 'material_yard', district: 'north_ward', minX: -23.0, maxX: -8.0, minZ: -55.5, maxZ: -45.5, elevationY: 1.5, facing: '+z' },
      { id: 'lot_quartermaster_depot_ne', role: 'supply_commissary', district: 'north_ward', minX: 26.0, maxX: 43.0, minZ: -55.5, maxZ: -45.5, elevationY: 1.5, facing: '+z' },
      { id: 'lot_warhound_kennels_nw', role: 'pet_emporium', district: 'north_ward', minX: -43.0, maxX: -26.0, minZ: -55.5, maxZ: -45.5, elevationY: 1.5, facing: '+z' },
      { id: 'lot_east_flank_casemate', role: 'artillery_casemate', district: 'flank_ward', minX: 30.5, maxX: 44.5, minZ: -28.0, maxZ: -14.0, elevationY: 1.5, facing: '-x' },
      { id: 'lot_west_flank_casemate', role: 'artillery_casemate', district: 'flank_ward', minX: -44.5, maxX: -30.5, minZ: -28.0, maxZ: -14.0, elevationY: 1.5, facing: '+x' },
    ];

    for (const s of specs) {
      this.allocateParcel(ctx, {
        ...s,
        polityId: polity.id,
        roofProfileType: roofType,
      });
    }
  }

  planPerimeterDefensesAndGates(ctx) {
    const polity = getResolvedPolityFromCtx(ctx);
    const outerZ = ctx.footprintRadius - 2.0;
    const outerX = 48.0;
    const innerR = 28.0;
    const thick = Math.max(3.2, polity.fortificationStyle?.wallThicknessM || 3.2);
    const wallMeta = {
      kind: 'bastion_battered_curtain_wall',
      heightM: 7.5,
      merlonStyle: polity.fortificationStyle?.merlonStyle || 'ironthorn_spiked_angular',
    };

    // Inner Donjon Curtain Walls
    pushSafeSolidWallSegments(ctx, { id: 'citadel_inner_s', minX: -innerR, maxX: innerR, minZ: innerR - 2.0, maxZ: innerR + 0.5 }, { ...wallMeta, elevationY: 4.5 });
    pushSafeSolidWallSegments(ctx, { id: 'citadel_inner_n', minX: -innerR, maxX: innerR, minZ: -innerR - 0.5, maxZ: -innerR + 2.0 }, { ...wallMeta, elevationY: 4.5 });
    pushSafeSolidWallSegments(ctx, { id: 'citadel_inner_e', minX: innerR - 2.0, maxX: innerR + 0.5, minZ: -innerR + 2.0, maxZ: innerR - 2.0 }, { ...wallMeta, elevationY: 4.5 });
    pushSafeSolidWallSegments(ctx, { id: 'citadel_inner_w', minX: -innerR - 0.5, maxX: -innerR + 2.0, minZ: -innerR + 2.0, maxZ: innerR - 2.0 }, { ...wallMeta, elevationY: 4.5 });

    // Outer Gorge Cross-Walls & Cliff-Tie Flank Walls
    pushSafeSolidWallSegments(ctx, { id: 'citadel_outer_s', minX: -outerX, maxX: outerX, minZ: outerZ - thick, maxZ: outerZ }, { ...wallMeta, elevationY: 1.5 });
    pushSafeSolidWallSegments(ctx, { id: 'citadel_outer_n', minX: -outerX, maxX: outerX, minZ: -outerZ, maxZ: -outerZ + thick }, { ...wallMeta, elevationY: 1.5 });
    pushSafeSolidWallSegments(ctx, { id: 'citadel_flank_e', minX: outerX - thick, maxX: outerX, minZ: -outerZ + thick, maxZ: outerZ - thick }, { ...wallMeta, elevationY: 1.5 });
    pushSafeSolidWallSegments(ctx, { id: 'citadel_flank_w', minX: -outerX, maxX: -outerX + thick, minZ: -outerZ + thick, maxZ: outerZ - thick }, { ...wallMeta, elevationY: 1.5 });

    // 4 Projecting Angular Star-Bastion Salients at Outer Corners + 4 flanking Barbican Towers
    for (const [sx, sz, tag] of [[1, 1, 'se'], [-1, 1, 'sw'], [1, -1, 'ne'], [-1, -1, 'nw']]) {
      pushSafeBastionTower(
        ctx,
        {
          id: `citadel_angular_salient_${tag}`,
          minX: sx * (outerX - 1.5) - 4.0,
          maxX: sx * (outerX - 1.5) + 4.0,
          minZ: sz * (outerZ - 1.5) - 4.0,
          maxZ: sz * (outerZ - 1.5) + 4.0,
        },
        {
          elevationY: 1.5,
          heightM: 13.5,
          towerShape: 'angular_bastion',
        }
      );
    }

    for (const gate of ctx.gateCorridors) {
      pushGatehousePassage(ctx, gate, {
        kind: 'twin_portcullis_gorge_barbican',
        hasPortcullis: true,
        hasMachicolations: true,
        heightM: 11.0,
      });
    }
  }

  planProsperityDecorAndDecayDebris(ctx) {
    const state = normalizeProsperityState(ctx.prosperityState);
    pushSafeDecorProp(ctx, {
      id: 'citadel_command_signal_brazier',
      kind: 'great_iron_signal_brazier',
      x: 0,
      z: 0,
      y: 4.5,
      halfExtent: 2.0,
      allowOnPlaza: true,
    });

    for (const [sx, sz, idx] of [[1, 1, 1], [-1, 1, 2], [1, -1, 3], [-1, -1, 4]]) {
      const kind =
        state === PROSPERITY_STATES.RUINED
          ? 'shattered_ballista_chevaux_rubble'
          : state === PROSPERITY_STATES.WEATHERED
            ? 'iron_chevaux_de_frise_barricade'
            : 'mounted_garrison_ballista_emplacement';
      pushSafeDecorProp(ctx, {
        id: `citadel_bailey_defense_prop_${idx}`,
        kind,
        x: sx * 8.5,
        z: sz * 8.5,
        y: 4.5,
        halfExtent: 1.3,
        allowOnPlaza: true,
      });
    }
  }
}

/**
/**
 * Projects a live generated SettlementLayoutPlannerBase layout onto a V2 3D stepped
 * micro-voxel Architectural Sand-Table Diorama (`72x44x72` at 0.125m = 9.0m x 5.5m x 9.0m,
 * submerged masonry skirt down to y = -1.5m) with VoxelCraftKernel 26-neighbor Baked Vertex AO
 * and zero random terrain/wall checkerboard noise.
 */
function buildSettlementSandTableDioramaHandle(planner, ctx = {}) {
  const polity = resolvePolityArchetype(ctx?.polityId || 'kingdom_morningstar');
  const state = normalizeProsperityState(ctx?.prosperityState || PROSPERITY_STATES.FLOURISHING);
  const pal = polity.resolveMaterialPalette(state);
  const seedStr = `sandtable_${planner.id}_${ctx?.variantSeed ?? 0}`;
  const plan = planner.generateLayout(polity, state, seedStr);

  const SX = 72;
  const SY = 44;
  const SZ = 72;
  const grid = new MicroVoxelGrid(SX, SY, SZ, 0.125);

  // 1. Submerged dressed-stone strategist sand-table pedestal (vy = 0..11 -> y = -1.50m .. 0.00m)
  grid.box(2, 0, 2, SX - 3, 1, SZ - 3, pal.wallQuoin, MAT_BUCKET_MATTE);
  grid.box(3, 2, 3, SX - 4, 9, SZ - 4, (_vx, vy) =>
    (vy === 5 ? pal.foundationTrim : pal.foundationStone),
    MAT_BUCKET_MATTE
  );
  // Recessed coffered side panels on all 4 table skirts for clean architectural shadow relief
  grid.box(12, 3, 3, SX - 13, 8, 3, pal.cobbleSecondary, MAT_BUCKET_MATTE);
  grid.box(12, 3, SZ - 4, SX - 13, 8, SZ - 4, pal.cobbleSecondary, MAT_BUCKET_MATTE);
  grid.box(3, 3, 12, 3, 8, SZ - 13, pal.cobbleSecondary, MAT_BUCKET_MATTE);
  grid.box(SX - 4, 3, 12, SX - 4, 8, SZ - 13, pal.cobbleSecondary, MAT_BUCKET_MATTE);

  // Overhanging carved stone table molding & brass corner brackets (vy = 10..14 -> y = -0.25m .. +0.375m)
  grid.box(0, 10, 0, SX - 1, 13, SZ - 1, pal.foundationTrim, MAT_BUCKET_MATTE);
  grid.box(1, 13, 1, SX - 2, 13, SZ - 2, pal.wallQuoin, MAT_BUCKET_MATTE);
  for (const cx of [0, SX - 4]) {
    for (const cz of [0, SZ - 4]) {
      grid.box(cx, 0, cz, cx + 3, 14, cz + 3, pal.wallQuoin, MAT_BUCKET_MATTE);
      grid.box(cx, 14, cz, cx + 3, 15, cz + 3, pal.metalAccent, MAT_BUCKET_METAL);
    }
  }

  // Clean contoured terrain interior bed at vy = 12 (y = 0.00m .. 0.125m, zero checkerboard noise!)
  const isHarbor = planner.id === 'c1_settle_planner_coastal_harbor_port';
  const isMountain = planner.id === 'c1_settle_planner_mountain_bastion_citadel';
  grid.box(4, 11, 4, SX - 5, 12, SZ - 5, (vx, _vy, vz) => {
    if (isHarbor && vz >= 44) {
      if (vz >= 56) return 0x264e63;
      if (vz >= 49) return 0x31637a;
      return 0x3f7991;
    }
    const edgeDist = Math.min(vx - 4, SX - 5 - vx, vz - 4, SZ - 5 - vz);
    return edgeDist <= 2 ? pal.vineHex : pal.mossHex;
  }, MAT_BUCKET_MATTE);

  // Coordinate mapper from layout meters [-R, +R] into sand-table interior [4, SX-5]
  const R = Math.max(10, plan.footprintRadius);
  const toVox = (coordM, maxSpan) => {
    const norm = (coordM + R) / (2 * R);
    return Math.max(4, Math.min(maxSpan - 5, Math.round(4 + norm * (maxSpan - 9))));
  };

  // Mountain gorge stepped rock strata ridges on East & West flanks
  if (isMountain) {
    grid.box(4, 13, 4, 10, 23, SZ - 5, pal.foundationStone, MAT_BUCKET_MATTE);
    grid.box(4, 24, 6, 8, 27, SZ - 7, pal.wallQuoin, MAT_BUCKET_MATTE);
    grid.box(SX - 11, 13, 4, SX - 5, 23, SZ - 5, pal.foundationStone, MAT_BUCKET_MATTE);
    grid.box(SX - 9, 24, 6, SX - 5, 27, SZ - 7, pal.wallQuoin, MAT_BUCKET_MATTE);
  }

  // 2. Elevated stepped masonry terraces
  for (const ter of plan.terraces) {
    const x0 = toVox(ter.minX, SX);
    const x1 = toVox(ter.maxX, SX);
    const z0 = toVox(ter.minZ, SZ);
    const z1 = toVox(ter.maxZ, SZ);
    const hSteps = Math.max(0, Math.min(6, Math.round((ter.y || 0) / 0.75)));
    if (hSteps > 0) {
      grid.box(x0, 13, z0, x1, 12 + hSteps, z1, pal.foundationStone, MAT_BUCKET_MATTE);
      grid.box(x0 + 1, 12 + hSteps, z0 + 1, x1 - 1, 12 + hSteps, z1 - 1, pal.mossHex, MAT_BUCKET_MATTE);
    }
  }

  // Harbor wooden jetties & mooring piles extending over southern water basin
  if (isHarbor) {
    for (const jx of [22, 34, 46]) {
      grid.box(jx, 14, 44, jx + 3, 14, 62, pal.timberPlank, MAT_BUCKET_MATTE);
      for (const pz of [48, 54, 60]) {
        grid.set(jx, 13, pz, pal.timberFrame, MAT_BUCKET_MATTE);
        grid.set(jx + 3, 13, pz, pal.timberFrame, MAT_BUCKET_MATTE);
      }
      grid.set(jx, 15, 61, pal.metalPrimary, MAT_BUCKET_METAL);
      grid.set(jx + 3, 15, 61, pal.metalPrimary, MAT_BUCKET_METAL);
    }
  }

  // 3. Clean dressed cobble road corridors
  for (const road of plan.roadCorridors) {
    const x0 = toVox(road.minX, SX);
    const x1 = toVox(road.maxX, SX);
    const z0 = toVox(road.minZ, SZ);
    const z1 = toVox(road.maxZ, SZ);
    for (let vz = z0; vz <= z1; vz += 1) {
      for (let vx = x0; vx <= x1; vx += 1) {
        let topVy = 12;
        while (topVy + 1 < 22 && grid.get(vx, topVy + 1, vz) !== 0) topVy += 1;
        const isEdge = vx === x0 || vx === x1 || vz === z0 || vz === z1;
        grid.set(vx, topVy, vz, isEdge ? pal.cobbleSecondary : pal.cobblePrimary, MAT_BUCKET_MATTE);
      }
    }
  }

  // 4. Central Core Zone Monument / Keep / Fountain
  if (plan.coreZone) {
    const cx0 = toVox(plan.coreZone.minX, SX);
    const cx1 = toVox(plan.coreZone.maxX, SX);
    const cz0 = toVox(plan.coreZone.minZ, SZ);
    const cz1 = toVox(plan.coreZone.maxZ, SZ);
    const midX = (cx0 + cx1) >> 1;
    const midZ = (cz0 + cz1) >> 1;
    const baseY = 13 + Math.min(6, Math.round((plan.coreZone.elevationY || 0) / 0.75));
    grid.box(cx0, baseY - 1, cz0, cx1, baseY - 1, cz1, pal.foundationTrim, MAT_BUCKET_MATTE);

    if (planner.tier >= 5) {
      // Grand miniature citadel keep with 4 corner turrets & pitched spire
      grid.box(midX - 4, baseY, midZ - 4, midX + 4, baseY + 8, midZ + 4, pal.wallPrimary, MAT_BUCKET_MATTE);
      for (const [tx, tz] of [[-4, -4], [3, -4], [-4, 3], [3, 3]]) {
        grid.box(midX + tx, baseY, midZ + tz, midX + tx + 1, baseY + 10, midZ + tz + 1, pal.wallQuoin, MAT_BUCKET_MATTE);
      }
      grid.box(midX - 3, baseY + 9, midZ - 3, midX + 3, baseY + 10, midZ + 3, pal.roofPrimary, MAT_BUCKET_MATTE);
      grid.box(midX - 2, baseY + 11, midZ - 2, midX + 2, baseY + 12, midZ + 2, pal.roofSecondary, MAT_BUCKET_MATTE);
      grid.box(midX - 1, baseY + 13, midZ - 1, midX + 1, baseY + 15, midZ + 1, pal.metalAccent, MAT_BUCKET_METAL);
      grid.set(midX, baseY + 16, midZ, pal.sanctumGlow, MAT_BUCKET_EMISSIVE);
    } else if (planner.tier >= 3) {
      // Stepped civic plaza fountain & tall sundial charter obelisk
      grid.box(midX - 3, baseY, midZ - 3, midX + 3, baseY + 1, midZ + 3, pal.foundationTrim, MAT_BUCKET_MATTE);
      grid.box(midX - 2, baseY + 1, midZ - 2, midX + 2, baseY + 1, midZ + 2, pal.sanctumGlow, MAT_BUCKET_EMISSIVE);
      grid.box(midX - 1, baseY + 2, midZ - 1, midX + 1, baseY + 10, midZ + 1, pal.wallPrimary, MAT_BUCKET_MATTE);
      grid.box(midX - 1, baseY + 11, midZ - 1, midX + 1, baseY + 12, midZ + 1, pal.metalAccent, MAT_BUCKET_METAL);
      grid.set(midX, baseY + 13, midZ, pal.sanctumGlow, MAT_BUCKET_EMISSIVE);
    } else {
      // Village stone wellhouse, pitched timber canopy & bell-vane mast
      grid.box(midX - 2, baseY, midZ - 2, midX + 2, baseY + 2, midZ + 2, pal.foundationStone, MAT_BUCKET_MATTE);
      grid.box(midX - 2, baseY + 3, midZ - 2, midX - 2, baseY + 6, midZ - 2, pal.timberFrame, MAT_BUCKET_MATTE);
      grid.box(midX + 2, baseY + 3, midZ - 2, midX + 2, baseY + 6, midZ - 2, pal.timberFrame, MAT_BUCKET_MATTE);
      grid.box(midX - 2, baseY + 3, midZ + 2, midX - 2, baseY + 6, midZ + 2, pal.timberFrame, MAT_BUCKET_MATTE);
      grid.box(midX + 2, baseY + 3, midZ + 2, midX + 2, baseY + 6, midZ + 2, pal.timberFrame, MAT_BUCKET_MATTE);
      grid.box(midX - 2, baseY + 7, midZ - 2, midX + 2, baseY + 7, midZ + 2, pal.roofPrimary, MAT_BUCKET_MATTE);
      grid.box(midX - 1, baseY + 8, midZ - 1, midX + 1, baseY + 9, midZ + 1, pal.roofSecondary, MAT_BUCKET_MATTE);
      grid.box(midX, baseY + 10, midZ, midX, baseY + 13, midZ, pal.metalAccent, MAT_BUCKET_METAL);
      grid.set(midX, baseY + 3, midZ, pal.sanctumGlow, MAT_BUCKET_EMISSIVE);
    }
  }

  // 5. Miniature District Buildings with True Stepped Pitched Gable Roofs on Allocated Lots
  for (let i = 0; i < plan.lots.length; i += 1) {
    const lot = plan.lots[i];
    const lx0 = toVox(lot.minX, SX);
    const lx1 = Math.max(lx0 + 2, toVox(lot.maxX, SX));
    const lz0 = toVox(lot.minZ, SZ);
    const lz1 = Math.max(lz0 + 2, toVox(lot.maxZ, SZ));
    const baseY = 13 + Math.min(6, Math.round((lot.elevationY || 0) / 0.75));

    if (lot.role === 'coastal_lighthouse') {
      const mX = (lx0 + lx1) >> 1;
      const mZ = (lz0 + lz1) >> 1;
      grid.box(mX - 2, baseY, mZ - 2, mX + 2, baseY + 3, mZ + 2, pal.foundationStone, MAT_BUCKET_MATTE);
      grid.box(mX - 1, baseY + 4, mZ - 1, mX + 1, baseY + 11, mZ + 1, pal.wallPrimary, MAT_BUCKET_MATTE);
      grid.box(mX - 2, baseY + 12, mZ - 2, mX + 2, baseY + 12, mZ + 2, pal.metalAccent, MAT_BUCKET_METAL);
      grid.box(mX - 1, baseY + 13, mZ - 1, mX + 1, baseY + 14, mZ + 1, pal.sanctumGlow, MAT_BUCKET_EMISSIVE);
      grid.set(mX, baseY + 15, mZ, pal.roofPrimary, MAT_BUCKET_MATTE);
      continue;
    }

    const wallH = 3 + ((i + planner.tier) % 3) * 2;
    grid.box(lx0, baseY, lz0, lx1, baseY, lz1, pal.foundationStone, MAT_BUCKET_MATTE);
    grid.box(lx0, baseY + 1, lz0, lx1, baseY + wallH - 1, lz1, pal.wallPrimary, MAT_BUCKET_MATTE);

    // Pitched miniature roof oriented along longer parcel axis
    const ridgeAlongZ = (lz1 - lz0) >= (lx1 - lx0);
    const span = ridgeAlongZ ? (lx1 - lx0) : (lz1 - lz0);
    const steps = Math.max(2, Math.ceil((span + 1) * 0.5));
    for (let s = 0; s < steps; s += 1) {
      const rCol = (s & 1) === 0 ? pal.roofPrimary : pal.roofSecondary;
      if (ridgeAlongZ) {
        if (lx0 + s > lx1 - s) break;
        grid.box(lx0 + s, baseY + wallH + s, lz0, lx1 - s, baseY + wallH + s, lz1, rCol, MAT_BUCKET_MATTE);
      } else {
        if (lz0 + s > lz1 - s) break;
        grid.box(lx0, baseY + wallH + s, lz0 + s, lx1, baseY + wallH + s, lz1 - s, rCol, MAT_BUCKET_MATTE);
      }
    }

    if (state !== PROSPERITY_STATES.RUINED && (i & 1) === 0) {
      const winX = (lx0 + lx1) >> 1;
      grid.set(winX, baseY + Math.max(1, wallH - 2), lz1, pal.windowGlow, MAT_BUCKET_EMISSIVE);
    }
  }

  // 6. Perimeter Curtain Walls, Bastion Towers & Unobstructed Gatehouse Arches
  for (const def of plan.defenses) {
    const dx0 = toVox(def.minX, SX);
    const dx1 = Math.max(dx0 + 1, toVox(def.maxX, SX));
    const dz0 = toVox(def.minZ, SZ);
    const dz1 = Math.max(dz0 + 1, toVox(def.maxZ, SZ));
    const baseY = 13 + Math.min(6, Math.round((def.elevationY || 0) / 0.75));

    if (def.isGatePassage) {
      grid.box(dx0, baseY - 1, dz0, dx1, baseY, dz1, pal.cobblePrimary, MAT_BUCKET_MATTE);
      grid.clearBox(dx0, baseY + 1, dz0, dx1, baseY + 4, dz1);
      grid.box(dx0, baseY + 5, dz0, dx1, baseY + 6, dz1, pal.wallQuoin, MAT_BUCKET_MATTE);
    } else if (def.kind === 'bastion_tower') {
      const topY = Math.min(SY - 3, baseY + 7);
      grid.box(dx0, baseY, dz0, dx1, topY, dz1, pal.wallQuoin, MAT_BUCKET_MATTE);
      if (dx1 - dx0 >= 2 && dz1 - dz0 >= 2) {
        grid.box(dx0 + 1, topY + 1, dz0 + 1, dx1 - 1, topY + 1, dz1 - 1, pal.roofPrimary, MAT_BUCKET_MATTE);
      }
      grid.set((dx0 + dx1) >> 1, Math.min(SY - 1, topY + 2), (dz0 + dz1) >> 1, pal.metalAccent, MAT_BUCKET_METAL);
    } else {
      const wH = planner.tier === 1 ? 2 : 4;
      grid.box(dx0, baseY, dz0, dx1, baseY + wH, dz1, pal.foundationStone, MAT_BUCKET_MATTE);
      grid.box(dx0, baseY + wH, dz0, dx1, baseY + wH, dz1, pal.foundationTrim, MAT_BUCKET_MATTE);
    }
  }

  // Ruined battle fracture on one corner while preserving 100% ground pedestal continuity
  if (state === PROSPERITY_STATES.RUINED) {
    grid.clearBox(SX - 16, 17, SZ - 16, SX - 5, SY - 1, SZ - 5);
    grid.box(SX - 12, 13, SZ - 12, SX - 11, 13, SZ - 11, pal.emberGlow, MAT_BUCKET_EMISSIVE);
  }

  grid.pruneFloatingVoxels('ground');

  return buildGreedyVoxelAssetHandle(planner.id, grid, ctx, {
    yOffset: -1.5,
    maxBuckets: 3,
    materialKeys: {
      matte: 'mat_c1_settle_diorama_matte',
      metal: 'mat_c1_settle_diorama_metal',
      emissive: 'mat_c1_settle_emissive',
    },
  });
}

const PLANNER_SPECS = Object.freeze([
  {
    id: 'c1_settle_planner_pastoral_hamlet',
    ClassRef: PastoralHamletLayoutPlanner,
    name: '河谷田园农牧村落规划模板',
    nameEn: 'Pastoral River-Valley Hamlet Layout Planner',
    lore: '围绕村心青石古井草坪展开的第一级农牧聚落拓扑模板，包含南北村口木牌坊通道、十字乡间土石路、铁匠棚、粮仓与低矮干砌石篱。',
    buildingRole: 'settlement_planner_village_tier1',
    stories: 2,
    tags: ['planner', 'settlement_layout', 'village', 'tier_1', 'pastoral_hamlet', 'sand_table'],
    ownerNumericId: 101,
  },
  {
    id: 'c1_settle_planner_crossroad_market_town',
    ClassRef: CrossroadMarketTownLayoutPlanner,
    name: '十字通衢商贸集镇规划模板',
    nameEn: 'Crossroad Market Town Layout Planner',
    lore: '四门正交大道交汇于中央阶梯喷泉广场的第三级商贸集镇拓扑模板，外设副环街巷、四大职能街区、砌石城垣与四角八角瞭望塔。',
    buildingRole: 'settlement_planner_market_town_tier3',
    stories: 3,
    tags: ['planner', 'settlement_layout', 'market_town', 'tier_3', 'crossroad_town', 'sand_table'],
    ownerNumericId: 102,
  },
  {
    id: 'c1_settle_planner_concentric_royal_capital',
    ClassRef: ConcentricRoyalCapitalLayoutPlanner,
    name: '同心环城王都首府规划模板',
    nameEn: 'Concentric Royal Capital Layout Planner',
    lore: '采用三层台地与内外双层同心环城防卫体系的第五级王都首府拓扑模板，统合内城王冠高台、贵族行会中环与兵营工坊外郭。',
    buildingRole: 'settlement_planner_grand_city_tier5',
    stories: 5,
    tags: ['planner', 'settlement_layout', 'grand_city', 'tier_5', 'royal_capital', 'sand_table'],
    ownerNumericId: 103,
  },
  {
    id: 'c1_settle_planner_coastal_harbor_port',
    ClassRef: CoastalHarborPortLayoutPlanner,
    name: '新月海湾深水商港规划模板',
    nameEn: 'Crescent Bay Deepwater Harbor Port Layout Planner',
    lore: '依山面海的新月形第四级深水海商大港拓扑模板，区分山坡上城商馆、石砌海政码头长廊、三座深水栈桥、防波堤铁链海门与岬角灯塔。',
    buildingRole: 'settlement_planner_coastal_port_tier4',
    stories: 4,
    tags: ['planner', 'settlement_layout', 'market_town', 'tier_4', 'coastal_harbor', 'sand_table'],
    ownerNumericId: 104,
  },
  {
    id: 'c1_settle_planner_mountain_bastion_citadel',
    ClassRef: MountainBastionCitadelLayoutPlanner,
    name: '山岳关隘棱堡巨塞规划模板',
    nameEn: 'Mountain Pass Bastion Citadel Layout Planner',
    lore: '锁钥南北险峻峡谷通道的第五级国家级边防棱堡巨塞拓扑模板，依托两侧峭壁布置南北双重吊闸瓮城、突出星形棱堡角楼与抬升主帅内城。',
    buildingRole: 'settlement_planner_border_citadel_tier5',
    stories: 5,
    tags: ['planner', 'settlement_layout', 'border_citadel', 'tier_5', 'mountain_citadel', 'sand_table'],
    ownerNumericId: 105,
  },
]);


// [phaseB_legacy_buildings_w01] Upgraded voxel builders for the 4 targeted planner entries
const _PB_MAT_METAL = 'forged_metal';
const _PB_MAT_GLOW = 'emissive_lamp';

function _pbOctLayer(g, cx, cz, y0, y1, rOut, rIn, col, mat) {
  for (let z = cz - rOut; z <= cz + rOut; z += 1) {
    for (let x = cx - rOut; x <= cx + rOut; x += 1) {
      const dx = Math.abs(x - cx), dz = Math.abs(z - cz);
      const d = Math.max(dx, dz, Math.floor((dx + dz) * 0.7071));
      if (d <= rOut && d >= rIn) g.box(x, y0, z, x, y1, z, col, mat);
    }
  }
}

function _pbRoof(g, cfg) {
  lockRoof(g, {
    x0: cfg.x0, x1: cfg.x1, z0: cfg.z0, z1: cfg.z1,
    plate: cfg.plate, rise: cfg.rise, hip: !!cfg.hip,
    kick: cfg.kick ?? 0, sag: cfg.sag ?? 0,
    cover: cfg.cover, wall: cfg.wall ?? 0xe8e0d2, over: cfg.over ?? 6,
  });
}

function _pbWindow(g, face, plane, u, vBase, halfW, h, wood, shutter) {
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  const box = (u0, v0, d0, u1, v1, d1, col, mat) => {
    if (side) g.box(plane + sign * d0, v0, u0, plane + sign * d1, v1, u1, col, mat);
    else g.box(u0, v0, plane + sign * d0, u1, v1, plane + sign * d1, col, mat);
  };
  const clr = (u0, v0, d0, u1, v1, d1) => {
    if (side) g.clearBox(plane + sign * d0, v0, u0, plane + sign * d1, v1, u1);
    else g.clearBox(u0, v0, plane + sign * d0, u1, v1, plane + sign * d1);
  };
  clr(u - halfW, vBase, -5, u + halfW, vBase + h, 2);
  box(u - halfW, vBase, -3, u + halfW, vBase + h, -3, 0xffd57e, _PB_MAT_GLOW);
  box(u, vBase, -2, u, vBase + h, -1, wood);
  const midV = vBase + Math.floor(h * 0.5);
  box(u - halfW, midV, -2, u + halfW, midV, -1, wood);
  box(u - halfW - 2, vBase - 2, -1, u + halfW + 2, vBase - 1, 3, 0xd8d0c2);
  box(u - halfW - 2, vBase + h + 1, -1, u + halfW + 2, vBase + h + 2, 2, wood);
  if (shutter) {
    box(u - halfW - 5, vBase, 1, u - halfW - 2, vBase + h, 2, shutter);
    box(u + halfW + 2, vBase, 1, u + halfW + 5, vBase + h, 2, shutter);
  }
}

function _buildUpgradedPastoralHamlet(id, ctx) {
  const g = grid(160, 116, 144, 1 / 16);
  const deckY = 5;
  const cobble = paint('ashlar', 0x8f887d, { courseH: 10, blockW: 18, mortar: false, variance: 0.025 });
  const sandstone = paint('ashlar', 0xc7b699, { courseH: 10, blockW: 22, mortar: false, variance: 0.02 });
  const plaster = 0xeee6d5; // smooth clean lime plaster (no checkerboard noise)
  const darkOak = 0x523926;
  const pine = 0x9b7248;
  const thatch = paint('thatch', 0xc79e4f, { variance: 0.03 });
  const moss = 0x627d4e;

  g.box(4, 0, 4, 155, deckY, 139, cobble);
  g.box(12, deckY + 1, 12, 147, deckY + 11, 16, sandstone);
  for (const fx of [12, 144]) g.box(fx, deckY + 1, 16, fx + 3, deckY + 10, 52, sandstone);

  // Half-timbered elder barn with smooth plaster gable & diagonal oak bracing on +X/-X
  g.box(20, deckY + 1, 20, 139, 22, 24, sandstone);
  g.box(20, 23, 20, 139, 58, 24, plaster);
  // Side half-timbered end walls (x=20..24 and x=135..139, z=20..80)
  for (const sx of [20, 135]) {
    g.box(sx, deckY + 1, 20, sx + 4, 22, 80, sandstone);
    g.box(sx, 23, 20, sx + 4, 58, 80, plaster);
    // Horizontal timber beams & diagonal oak braces
    g.box(sx - 1, 22, 20, sx + 5, 24, 80, darkOak);
    g.box(sx - 1, 56, 20, sx + 5, 58, 80, darkOak);
    for (const tz of [20, 40, 60, 78]) g.box(sx - 1, 22, tz, sx + 5, 58, tz + 2, darkOak);
    for (let s = 0; s < 16; s += 1) {
      g.box(sx - 1, 25 + s * 2, 23 + s, sx + 5, 26 + s * 2, 24 + s, darkOak);
      g.box(sx - 1, 25 + s * 2, 76 - s, sx + 5, 26 + s * 2, 77 - s, darkOak);
    }
  }
  _pbWindow(g, 'rear', 20, 52, 28, 7, 18, darkOak, 0x4c6e46);
  _pbWindow(g, 'rear', 20, 108, 28, 7, 18, darkOak, 0x4c6e46);
  _pbWindow(g, 'right', 139, 50, 28, 7, 18, darkOak, 0x4c6e46);
  _pbWindow(g, 'left', 20, 50, 28, 7, 18, darkOak, 0x4c6e46);

  // Front open timber posts & soft muted olive/ochre harvest pennants
  for (const cx of [22, 60, 99, 137]) {
    g.box(cx - 2, deckY + 1, 76, cx + 2, 58, 80, darkOak);
  }
  g.box(20, 54, 76, 139, 58, 80, darkOak);
  for (const bx of [41, 118]) {
    drape(g, 8, 16, (u, v) => [bx - 4 + u, 53 - v, 81 + (v % 5 === 0 ? 1 : 0)], 0x9b6b3f);
  }

  // Steep golden-thatch gable roof with clean smooth plaster gable triangles & oak ridge pins
  _pbRoof(g, { x0: 20, x1: 139, z0: 20, z1: 80, plate: 58, rise: 42, hip: false, kick: 2, sag: 3, cover: thatch, wall: plaster, over: 7 });
  for (let rx = 24; rx <= 136; rx += 18) {
    strand(g, [[rx, 101, 48], [rx, 107, 50], [rx, 101, 52]], darkOak, 1);
  }

  // Central Hamlet Topographic Sand-Table inside barn
  g.box(64, deckY + 1, 40, 95, deckY + 14, 62, pine);
  g.box(62, deckY + 14, 38, 97, deckY + 16, 64, darkOak);
  g.box(65, deckY + 17, 41, 94, deckY + 18, 61, moss);
  for (const [mx, mz, col] of [[70, 46, 0xc99c4a], [88, 47, 0xb85c42], [71, 55, 0x5d6770], [87, 56, 0xc99c4a]]) {
    g.box(mx, deckY + 19, mz, mx + 4, deckY + 23, mz + 4, col);
  }

  // Grain sacks, barrel, dry carved stone village well (no baked water plane) & harvest hay-cart
  g.box(30, deckY + 1, 30, 46, deckY + 13, 46, 0xd8c394);
  g.box(114, deckY + 1, 30, 130, deckY + 15, 46, pine);
  _pbOctLayer(g, 34, 110, deckY + 1, deckY + 13, 10, 7, 0xd2c9b8);
  g.box(25, deckY + 14, 109, 27, deckY + 32, 111, 0x383c40, _PB_MAT_METAL);
  g.box(41, deckY + 14, 109, 43, deckY + 32, 111, 0x383c40, _PB_MAT_METAL);
  g.box(25, deckY + 31, 109, 43, deckY + 33, 111, 0x383c40, _PB_MAT_METAL);
  g.box(112, deckY + 6, 100, 138, deckY + 16, 120, pine);
  g.box(115, deckY + 16, 102, 135, deckY + 23, 118, thatch);
  for (const wz of [99, 121]) g.ellipsoid(125, deckY + 7, wz, 6, 6, 1, darkOak);
  // Warm village lantern post
  g.box(105, deckY + 1, 95, 107, deckY + 42, 97, 0x383c40, _PB_MAT_METAL);
  g.box(104, deckY + 42, 94, 108, deckY + 47, 98, 0xffd57e, _PB_MAT_GLOW);

  return finish(id, g, ctx, { groundOffsetY: 0 });
}

function _buildUpgradedCrossroadMarketTown(id, ctx) {
  const g = grid(176, 138, 176, 1 / 16);
  const deckY = 6;
  const paver = paint('ashlar', 0xc9c2b4, { courseH: 10, blockW: 20, mortar: false, variance: 0.02 });
  const cobble = paint('ashlar', 0x7d7a74, { courseH: 10, blockW: 16, mortar: false, variance: 0.025 });
  const limestone = paint('ashlar', 0xd6c7ad, { courseH: 12, blockW: 26, mortar: false, variance: 0.02 });
  const bluestone = paint('ashlar', 0x5c6670, { courseH: 12, blockW: 24, mortar: false, variance: 0.02 });
  const plaster = 0xeee5d2;
  const darkOak = 0x4a3222;
  const slate = paint('tile', 0x455463, { courseH: 10, blockW: 22, mortar: false, variance: 0.02 });
  const copper = 0x4f8c7a;
  const gold = 0xc99c42;

  g.box(4, 0, 4, 171, deckY, 171, paver);
  g.box(74, deckY, 10, 101, deckY, 165, cobble);
  g.box(10, deckY, 74, 165, deckY, 101, cobble);

  // Main Market Hall (lower ashlar + upper half-timbered frieze to break boxy monotony)
  g.box(32, deckY + 1, 32, 143, 42, 143, limestone);
  g.box(31, 42, 31, 144, 44, 144, bluestone);
  g.box(32, 45, 32, 143, 62, 143, plaster);
  g.clearBox(38, deckY + 1, 38, 137, 60, 137);

  // Timber framing & corner stone quoins on upper frieze
  for (const px of [32, 137]) {
    for (const pz of [32, 137]) g.box(px - 2, deckY + 1, pz - 2, px + 8, 64, pz + 8, bluestone);
  }
  for (let u = 48; u <= 128; u += 20) {
    g.box(u, 45, 31, u + 2, 62, 33, darkOak);
    g.box(u, 45, 142, u + 2, 62, 144, darkOak);
    g.box(31, 45, u, 33, 62, u + 2, darkOak);
    g.box(142, 45, u, 144, 62, u + 2, darkOak);
  }

  // 4 Grand Cardinal Market Archways
  for (let u = 72; u <= 103; u += 1) {
    const du = Math.abs(u - 87.5);
    const archY = 36 + Math.round(Math.sqrt(Math.max(0, 256 - du * du)) * 0.72);
    g.clearBox(u, deckY + 1, 30, u, archY, 40);
    g.clearBox(u, deckY + 1, 135, u, archY, 145);
    g.clearBox(30, deckY + 1, u, 40, archY, u);
    g.clearBox(135, deckY + 1, u, 145, archY, u);
    g.box(u, archY + 1, 31, u, archY + 3, 38, bluestone);
    g.box(u, archY + 1, 137, u, archY + 3, 144, bluestone);
    g.box(31, archY + 1, u, 38, archY + 3, u, bluestone);
    g.box(137, archY + 1, u, 144, archY + 3, u, bluestone);
  }

  // Warm recessed glowing windows on ALL 4 facades
  for (const wu of [54, 121]) {
    _pbWindow(g, 'front', 143, wu, 22, 6, 15, darkOak, 0x8f3a32);
    _pbWindow(g, 'rear', 32, wu, 22, 6, 15, darkOak, 0x8f3a32);
    _pbWindow(g, 'left', 32, wu, 22, 6, 15, darkOak, 0x3b6652);
    _pbWindow(g, 'right', 143, wu, 22, 6, 15, darkOak, 0x3b6652);
  }

  // Asymmetric Projecting Striped Market Stall Awnings & Goods on +Z and +X facades (breaks 4-way symmetry!)
  for (const [sx0, sx1, sz0, sz1, stripeA] of [
    [40, 68, 144, 160, 0x9e3b33],
    [108, 136, 144, 160, 0x356955],
  ]) {
    for (const px of [sx0 + 1, sx1 - 2]) g.box(px, deckY + 1, sz1 - 2, px + 1, 28, sz1, darkOak);
    for (let z = sz0; z <= sz1; z += 1) {
      const ay = 32 - Math.floor((z - sz0) * 0.35);
      for (let x = sx0; x <= sx1; x += 1) {
        const col = Math.floor((x - sx0) / 4) % 2 === 0 ? stripeA : 0xefe7d5;
        g.box(x, ay, z, x, ay + 1, z, col);
      }
    }
    g.box(sx0 + 3, deckY + 1, sz0 + 2, sx1 - 3, deckY + 10, sz1 - 4, 0x9b7248);
    g.box(sx0 + 5, deckY + 11, sz0 + 4, sx0 + 11, deckY + 15, sz0 + 10, 0xd4a348);
    g.box(sx1 - 11, deckY + 11, sz0 + 4, sx1 - 5, deckY + 14, sz0 + 10, 0x7c8f46);
  }
  // East (+X) merchant spice & pottery awning
  for (const pz of [42, 66]) g.box(156, deckY + 1, pz, 158, 28, pz + 1, darkOak);
  for (let x = 144; x <= 158; x += 1) {
    const ay = 32 - Math.floor((x - 144) * 0.35);
    for (let z = 40; z <= 68; z += 1) {
      const col = Math.floor((z - 40) / 4) % 2 === 0 ? 0x3c5d82 : 0xefe7d5;
      g.box(x, ay, z, x, ay + 1, z, col);
    }
  }
  g.box(146, deckY + 1, 44, 155, deckY + 10, 64, 0x9b7248);

  // Hipped slate main roof + front (+Z) & east (+X) dormer gables
  _pbRoof(g, { x0: 32, x1: 143, z0: 32, z1: 143, plate: 62, rise: 36, hip: true, kick: 3, cover: slate, wall: plaster, over: 7 });
  // Front Dormer (+Z)
  g.box(78, 66, 126, 97, 84, 141, plaster);
  g.box(82, 70, 141, 93, 80, 142, 0xffd57e, _PB_MAT_GLOW);
  g.box(87, 70, 142, 88, 80, 142, darkOak);
  _pbRoof(g, { x0: 76, x1: 99, z0: 124, z1: 143, plate: 84, rise: 12, hip: false, cover: slate, wall: plaster, over: 3 });

  // Asymmetric NW Corner Clock-and-Bell Turret (x = 30..62, z = 30..62, y = 62..135)
  g.box(32, 62, 32, 60, 102, 60, limestone);
  g.box(30, 102, 30, 62, 105, 62, bluestone);
  // Warm arched belfry openings & gilded clock face
  g.clearBox(41, 82, 30, 51, 98, 62);
  g.clearBox(30, 82, 41, 62, 98, 51);
  g.box(44, 86, 44, 48, 94, 48, gold, _PB_MAT_METAL);
  g.box(42, 68, 59, 50, 76, 61, 0xffd57e, _PB_MAT_GLOW);
  g.box(45, 70, 61, 47, 75, 61, darkOak);
  // Steep pyramidal copper spire on turret
  for (let s = 0; s < 24; s += 1) {
    const r = Math.max(1, 16 - Math.floor(s * 0.65));
    g.box(46 - r, 106 + s, 46 - r, 46 + r, 106 + s, 46 + r, s % 4 === 0 ? gold : copper);
  }
  lathe(g, 46, 46, [[130, 2], [135, 1]], gold, _PB_MAT_METAL);

  // Central Sand-Table inside rotunda
  g.box(74, deckY + 1, 70, 101, deckY + 14, 97, darkOak);
  g.box(72, deckY + 14, 68, 103, deckY + 16, 99, 0xd8c6a4);
  lathe(g, 87, 83, [[deckY + 17, 4], [deckY + 23, 2], [deckY + 26, 1]], gold, _PB_MAT_METAL);

  return finish(id, g, ctx, { groundOffsetY: 0 });
}

function _buildUpgradedConcentricRoyalCapital(id, ctx) {
  const g = grid(200, 160, 168, 1 / 16);
  const deckY = 7;
  const marble = paint('ashlar', 0xe6e1d8, { courseH: 14, blockW: 28, mortar: false, variance: 0.015 });
  const alabaster = paint('ashlar', 0xf0ece4, { courseH: 14, blockW: 28, mortar: false, variance: 0.015 });
  const ashlar = 0xd6cfc2;
  const royalBlue = paint('tile', 0x2c4d78, { courseH: 10, blockW: 22, mortar: false, variance: 0.02 });
  const gold = 0xd4a948;
  const darkOak = 0x4a3324;

  g.box(4, 0, 4, 195, deckY, 163, marble);

  // 4 Corner Concentric Octagonal Bastion Turrets
  for (const [tx, tz] of [[20, 20], [179, 20], [20, 147], [179, 147]]) {
    _pbOctLayer(g, tx, tz, deckY + 1, 52, 11, 0, alabaster);
    _pbOctLayer(g, tx, tz, 53, 56, 12, 9, ashlar);
    for (let s = 0; s < 10; s += 1) _pbOctLayer(g, tx, tz, 57 + s, 57 + s, Math.max(2, 11 - s), 0, royalBlue);
    lathe(g, tx, tz, [[67, 2], [72, 1]], gold, _PB_MAT_METAL);
  }

  // Grand Royal Chancery Colonnade Hall + rear/side pilasters & belt courses
  g.box(36, deckY + 1, 20, 163, 66, 26, alabaster);
  g.box(35, 34, 18, 164, 37, 27, ashlar);
  g.box(35, 62, 18, 164, 66, 27, ashlar);
  for (const px of [38, 80, 120, 161]) g.box(px - 2, deckY + 1, 18, px + 2, 65, 20, ashlar);
  for (const wx of [60, 100, 140]) _pbWindow(g, 'rear', 20, wx, 26, 7, 20, darkOak, 0x2c4d78);

  // Front & mid colonnade columns
  for (const cx of [38, 70, 130, 162]) {
    lathe(g, cx, 110, [[deckY + 1, 5], [deckY + 6, 3.5], [60, 3.2], [65, 5]], alabaster);
    lathe(g, cx, 66, [[deckY + 1, 4.5], [deckY + 5, 3.2], [60, 3], [65, 4.5]], alabaster);
  }
  for (const bx of [44, 156]) {
    drape(g, 8, 24, (u, v) => [bx - 4 + u, 56 - v, 113 + (v % 4 === 0 ? 1 : 0)], 0x2c4d78);
  }

  // Concentric Royal Capital Relief Sand-Table
  g.box(74, deckY + 1, 42, 125, deckY + 15, 84, alabaster);
  g.box(72, deckY + 15, 40, 127, deckY + 17, 86, gold, _PB_MAT_METAL);
  _pbOctLayer(g, 100, 63, deckY + 18, deckY + 20, 20, 17, ashlar);
  _pbOctLayer(g, 100, 63, deckY + 18, deckY + 23, 13, 10, 0xd4be9a);
  lathe(g, 100, 63, [[deckY + 18, 6], [deckY + 27, 4], [deckY + 33, 1.5]], gold, _PB_MAT_METAL);

  // Colonnade hip roof + Clerestory Drum with recessed mullioned glowing windows & pilasters
  _pbRoof(g, { x0: 36, x1: 163, z0: 20, z1: 112, plate: 66, rise: 30, hip: true, kick: 4, cover: royalBlue, wall: alabaster, over: 7 });
  _pbOctLayer(g, 100, 66, 86, 112, 27, 21, alabaster);
  _pbOctLayer(g, 100, 66, 110, 112, 28, 21, ashlar);
  for (let a = 0; a < 8; a += 1) {
    const ang = (a / 8) * Math.PI * 2;
    const wx = Math.round(100 + Math.cos(ang) * 24);
    const wz = Math.round(66 + Math.sin(ang) * 24);
    g.box(wx - 3, 93, wz - 3, wx + 3, 107, wz + 3, 0xffe082, _PB_MAT_GLOW);
    g.box(wx, 93, wz, wx, 107, wz, darkOak);
    const pang = ang + Math.PI / 8;
    const px = Math.round(100 + Math.cos(pang) * 27);
    const pz = Math.round(66 + Math.sin(pang) * 27);
    g.box(px - 1, 88, pz - 1, px + 1, 111, pz + 1, ashlar);
  }
  for (let dy = 0; dy <= 28; dy += 1) {
    const t = dy / 28;
    const rad = Math.max(2, Math.round(Math.sqrt(Math.max(0, 1 - t * t)) * 27));
    lathe(g, 100, 66, [[113 + dy, rad], [113 + dy, rad]], dy % 6 === 0 ? gold : royalBlue);
  }
  for (let r = 0; r < 8; r += 1) {
    const ang = (r / 8) * Math.PI * 2;
    const pts = [];
    for (let s = 0; s <= 7; s += 1) {
      const t = s / 7;
      const rad = Math.sqrt(Math.max(0, 1 - t * t)) * 27.5;
      pts.push([100 + Math.cos(ang) * rad, 113 + t * 28, 66 + Math.sin(ang) * rad]);
    }
    strand(g, pts, gold, 1, _PB_MAT_METAL);
  }
  lathe(g, 100, 66, [[141, 5], [147, 3], [153, 4], [157, 1]], gold, _PB_MAT_METAL);

  return finish(id, g, ctx, { groundOffsetY: 0 });
}

function _buildUpgradedCoastalHarborPort(id, ctx) {
  const g = grid(186, 148, 138, 1 / 16);
  const deckY = 6;
  const cobble = paint('ashlar', 0x7d7a74, { courseH: 10, blockW: 18, mortar: false, variance: 0.025 });
  const coral = paint('ashlar', 0xd6c7ad, { courseH: 12, blockW: 26, mortar: false, variance: 0.02 });
  const ashlar = 0xd2cbbd;
  const bluestone = 0x5c6670;
  const plaster = 0xeee5d2;
  const teak = 0x5a3e28;
  const pine = 0x9b7248;
  const copper = paint('tile', 0x458070, { courseH: 10, blockW: 20, mortar: false, variance: 0.02 });
  const iron = 0x35393e;

  // Carved dry quay apron & Harbor Quay Esplanade (no baked MAT_WATER plane)
  g.box(4, 0, 4, 181, 3, 133, cobble);
  g.box(6, 3, 6, 179, deckY, 113, coral);
  g.box(10, deckY, 10, 175, deckY, 110, cobble);

  // Quay bollards, capstan, cargo crates & barrels
  for (let bx = 18; bx <= 168; bx += 30) g.box(bx, deckY + 1, 111, bx + 3, deckY + 8, 113, iron, _PB_MAT_METAL);
  lathe(g, 24, 98, [[deckY + 1, 5], [deckY + 8, 3.5], [deckY + 12, 6]], teak);
  g.box(152, deckY + 1, 90, 168, deckY + 12, 106, pine);
  g.box(156, deckY + 13, 94, 164, deckY + 19, 102, 0xb88b54);
  lathe(g, 142, 98, [[deckY + 1, 4], [deckY + 6, 5], [deckY + 11, 4]], teak);

  // Ground-floor Admiralty Customs Building + rear stone buttresses & belt course
  g.box(34, deckY + 1, 14, 166, 56, 78, coral);
  for (const bx of [36, 76, 120, 162]) g.box(bx, deckY + 1, 11, bx + 4, 55, 14, bluestone);
  g.box(33, 52, 12, 167, 56, 15, ashlar);
  for (let x = 82; x <= 114; x += 1) {
    const dx = Math.abs(x - 98);
    const archY = 38 + Math.round(Math.sqrt(Math.max(0, 289 - dx * dx)) * 0.65);
    g.clearBox(x, deckY + 1, 12, x, archY, 80);
  }
  for (const wx of [54, 142]) {
    _pbWindow(g, 'front', 78, wx, 24, 6, 18, teak, 0x325b69);
    _pbWindow(g, 'rear', 14, wx, 24, 6, 18, teak, 0x325b69);
  }

  // Exterior West stone quay stair
  for (let step = 0; step < 17; step += 1) {
    const sy = 7 + step * 3;
    const sz1 = 88 - step * 4;
    const sz0 = Math.max(16, sz1 - 5);
    g.box(16, 7, sz0, 33, sy, sz1, ashlar);
    g.box(15, sy + 1, sz0, 17, sy + 11, sz1, bluestone);
  }
  g.box(16, 7, 14, 33, 56, 28, coral);

  // Upper Admiralty Chart Deck with full perimeter timber railings, stacked crates & barrels
  g.box(34, 56, 14, 166, 56, 78, ashlar);
  g.box(34, 65, 76, 166, 67, 78, teak);
  g.box(164, 65, 44, 166, 67, 78, teak);
  g.box(34, 65, 44, 36, 67, 78, teak);
  for (let x = 36; x <= 164; x += 8) g.box(x, 57, 77, x + 2, 65, 78, ashlar);
  for (let z = 46; z <= 74; z += 8) {
    g.box(164, 57, z, 166, 65, z + 2, ashlar);
    g.box(34, 57, z, 36, 65, z + 2, ashlar);
  }
  // Upper terrace crates & barrels
  g.box(40, 57, 52, 52, 66, 64, pine);
  lathe(g, 58, 58, [[57, 4], [62, 4.5], [66, 4]], teak);
  g.box(144, 57, 54, 158, 65, 66, pine);
  g.box(148, 66, 56, 155, 72, 63, 0xb88b54);

  // North Upper Harbor-Master Navigation Cabin + Teak Semaphore Signal Mast
  g.box(40, 57, 16, 142, 98, 44, plaster);
  g.clearBox(46, 57, 22, 136, 94, 38);
  g.clearBox(82, 57, 38, 100, 86, 46);
  _pbWindow(g, 'front', 44, 60, 68, 6, 16, teak, 0x325b69);
  _pbWindow(g, 'front', 44, 122, 68, 6, 16, teak, 0x325b69);
  _pbWindow(g, 'rear', 16, 91, 68, 7, 16, teak, 0x325b69);
  _pbRoof(g, { x0: 40, x1: 142, z0: 16, z1: 44, plate: 98, rise: 26, hip: true, kick: 3, cover: copper, wall: plaster, over: 5 });

  g.box(150, 57, 26, 156, 70, 32, bluestone);
  lathe(g, 153, 29, [[70, 3.5], [110, 2.5], [142, 1.5]], teak);
  g.box(136, 118, 28, 170, 120, 30, teak);
  g.box(142, 132, 28, 164, 134, 30, teak);
  drape(g, 10, 12, (u, v) => [138 + u, 117 - v, 29 + (u % 3 === 0 ? 1 : 0)], 0x3b7a62);
  drape(g, 8, 10, (u, v) => [160 + u, 117 - v, 29 + (v % 3 === 0 ? 1 : 0)], 0xd4a348);
  g.box(150, 142, 26, 156, 146, 32, 0xffe28a, _PB_MAT_GLOW);

  return finish(id, g, ctx, { groundOffsetY: 0 });
}

const _PHASEB_W01_PLANNER_OVERRIDES = Object.freeze({
  c1_settle_planner_pastoral_hamlet: _buildUpgradedPastoralHamlet,
  c1_settle_planner_crossroad_market_town: _buildUpgradedCrossroadMarketTown,
  c1_settle_planner_concentric_royal_capital: _buildUpgradedConcentricRoyalCapital,
  c1_settle_planner_coastal_harbor_port: _buildUpgradedCoastalHarborPort,
});

export const PLANNER_ENTRIES = Object.freeze(
  PLANNER_SPECS.map((spec) => {
    const upgraded = upgradeSettlementMastercraftEntry((() => {
    const bounds = {
      min: { x: -4.5, y: -1.5, z: -4.5 },
      max: { x: 4.5, y: 4.0, z: 4.5 },
    };
    const tableCollider = makeAabbCollider(
      `${spec.id}_col_sandtable`,
      spec.id,
      { x: -4.5, y: -1.5, z: -4.5 },
      { x: 4.5, y: 0.25, z: 4.5 },
      0,
      false
    );
    const floors = [
      makeSurfaceSpan(1, spec.ownerNumericId, 0, -1.5, 0.25, 1),
      makeSurfaceSpan(2, spec.ownerNumericId, 1, 0.25, 1.0, 1),
    ];
    const portals = [
      {
        id: `${spec.id}_portal_south_gate`,
        fromRoom: 0,
        toRoom: 1,
        center: { x: 0, y: 1.0, z: 4.25 },
        normal: { x: 0, y: 0, z: 1 },
        width: 2.0,
        height: 2.5,
        thresholdY: 0.25,
        doorState: 'open',
      },
    ];
    const rooms = [
      {
        roomId: 1,
        floorId: 0,
        bounds: {
          center: { x: 0, y: 1.5, z: 0 },
          halfExtents: { x: 4.0, y: 1.5, z: 4.0 },
          orientation: { x: 0, y: 0, z: 0, w: 1 },
        },
        roofIds: [1],
        wallIds: [1, 2, 3, 4],
        adjacentPortals: [`${spec.id}_portal_south_gate`],
      },
    ];

    return Object.freeze({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      category: 'complex',
      domain: 'settlement_layouts',
      baseClass: 'SettlementLayoutPlannerBase',
      tags: [...spec.tags],
      units: 'meter',
      upAxis: '+Y',
      forwardAxis: '+Z',
      pivotOrigin: 'feet_bottom_center',
      pivot: { x: 0, y: 0, z: 0 },
      allowSubmergedBelowZero: true,
      bounds,
      colliders: [tableCollider],
      interactionSockets: [
        makeInteractionSocket({
          id: `${spec.id}_sock_strategist_table`,
          entityId: spec.id,
          floorId: 0,
          actionId: 'inspect_settlement_plan',
          approachPos: { x: 0, y: 0, z: 5.2 },
          contactPos: { x: 0, y: 0, z: 4.7 },
          exitPos: { x: 0, y: 0, z: 5.4 },
          approachRadius: 1.4,
        }),
      ],
      budget: {
        category: 'complex',
        geometryMode: 'greedy_micro_voxel',
        maxPrimitives: 640,
        declaredPrimitives: 460,
        maxVertices: 48000,
        declaredVertices: 17800,
        maxDrawCalls: 12,
        declaredDrawCalls: 3,
        sharedMaterialKeys: [
          'mat_c1_settle_diorama_matte',
          'mat_c1_settle_diorama_metal',
          'mat_c1_settle_emissive',
        ],
        instanced: false,
        voxelSizeMeters: 0.125,
        usesSmoothPrimitives: false,
        geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      },
      iconRecipe: makeIconRecipe(
        spec.id,
        'mat_c1_settle_diorama_matte',
        'mat_c1_settle_diorama_metal',
        { elevationDeg: 38, azimuthDeg: 45, outputSizePx: 128, bakeResolutionPx: 512 }
      ),
      buildingMeta: {
        buildingRole: spec.buildingRole,
        polityId: 'kingdom_morningstar',
        stories: spec.stories,
        prosperityStatesSupported: ['ruined', 'weathered', 'flourishing', 'prosperous'],
        doorClearWidthM: 2.0,
        doorClearHeightM: 2.5,
        floors,
        colliders: [tableCollider],
        portals,
        rooms,
        zeroFloatingVoxelsVerified: true,
      },
      createInstance: () => new spec.ClassRef({ icon: `icon_${spec.id}`, lore: spec.lore }),
      buildVisual: (ctx = {}) => {
        const inst = new spec.ClassRef({ icon: `icon_${spec.id}`, lore: spec.lore });
        return buildSettlementSandTableDioramaHandle(inst, ctx);
      },
    });
    })());
    const overrideFn = _PHASEB_W01_PLANNER_OVERRIDES[spec.id];
    return overrideFn ? Object.freeze({ ...upgraded, buildVisual: (ctx = {}) => overrideFn(spec.id, ctx) }) : upgraded;
  })
);
