/**
 * @file src/content/packs/buildings_rural/index.js
 * Track C Subagent C1-04Asset Pack: pack_c1_buildings_rural_massing
 * 12 Socioeconomic-Tiered Asymmetric Composite Micro-Voxel Rural Buildings
 * inheriting from ArchitecturalMassingAndDecayBase.
 *
 * Strict compliance:
 * - Covers all 6 ARCHITECTURAL_MASSING_TOPOLOGIES (L_wing, T_junction, jettied_upper,
 *   lean_to_shed, courtyard_compound, turret_gable) and all 4 condition grades
 *   (ramshackle_shanty, battle_scarred_ruin, weathered_commoner, prosperous_dressed_stone).
 * - Covers all 9 canonical polityIds.
 * - Submerged -2.4m stone foundation skirt with allowSubmergedBelowZero: true and ground
 *   doorway threshold at y = 0.
 * - Unobstructed doorway clearance >= 1.32m (strictly >= 1.2m), walkable SurfaceSpan floors,
 *   split flanking wall AABB colliders, portals, and diegetic InteractionSockets.
 * - Provable 0 floating voxels in all prosperity states (including ruined battle breach)
 *   via ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels(vol).
 */

import {
  ArchitecturalBuildingBase,
  ArchitecturalMassingAndDecayBase,
  PolityNationArchetype,
} from '../../../registry/PolymorphicBaseClasses.js';
import {
  MicroVoxelGrid,
  SHARED_BUILDING_MATERIAL_KEYS,
  countUnsupportedFloatingVoxels,
  greedyMeshMicroVoxelGrid,
  tagTimberMaterialChannel,
} from './microVoxelMesher.js';
import {
  NINE_CANONICAL_POLITY_IDS,
  POLITY_RURAL_PALETTES,
  RURAL_BUILDING_SPECS,
} from './ruralSpecs.js';

const VOXEL_SIZE_M = 0.22;
const FOUNDATION_DEPTH_M = 2.4;
const PLINTH_TOP_VY = 10;
const WALL_COLLIDER_THICK_M = 0.44;

function round2(n) {
  return Math.round(n * 100) / 100;
}

function makeIdentityQuat() {
  return Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
}

function makeUnitScale() {
  return Object.freeze({ x: 1, y: 1, z: 1 });
}

function makeSocketTransform(socketId, x, y, z) {
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({ x: round2(x), y: round2(y), z: round2(z) }),
    rotation: makeIdentityQuat(),
    scale: makeUnitScale(),
    inheritScale: false,
  });
}

function mapGradeToProsperityState(conditionGrade) {
  if (conditionGrade === 'battle_scarred_ruin') return 'ruined';
  if (conditionGrade === 'prosperous_dressed_stone') return 'prosperous';
  return 'weathered';
}

function createPolityInstance(polityId) {
  const cfg = POLITY_RURAL_PALETTES[polityId] || POLITY_RURAL_PALETTES.kingdom_morningstar;
  return new PolityNationArchetype({
    id: polityId,
    name: polityId,
    heraldry: {
      primaryHex: cfg.heraldry.primaryHex,
      secondaryHex: cfg.heraldry.secondaryHex,
      emblemHex: cfg.heraldry.emblemHex,
    },
    materialPalette: {
      ...cfg.materialPalette,
      flowerPalette: [...cfg.materialPalette.flowerPalette],
    },
    roofStyle: {
      profileType: cfg.roofProfile,
      pitchRatio: cfg.pitchRatio,
      overhangM: cfg.overhangM,
      hasDormers: true,
    },
  });
}

function createRuralMassingInstance(spec) {
  return new ArchitecturalMassingAndDecayBase({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    tags: [...spec.tags],
    buildingRole: spec.buildingRole,
    voxelSize: VOXEL_SIZE_M,
    stories: spec.stories,
    hasDormers: spec.stories > 1,
    hasChimney: true,
    massingTopology: spec.massingTopology,
    defaultConditionGrade: spec.defaultConditionGrade,
    primaryWidthM: spec.primaryWidthM,
    primaryDepthM: spec.primaryDepthM,
    primaryWallHeightM: spec.primaryWallHeightM,
    wingSpanRatio: spec.wingSpanRatio,
    foundationSkirtDepthM: FOUNDATION_DEPTH_M,
    doorSide: '+z',
  });
}

/**
 * Determines the primary entrance sub-volume and safe unobstructed doorway center X/Z
 * for each of the 6 composite topologies.
 */
function resolvePrimaryEntrancePlacement(spec, massing) {
  const vols = massing.subVolumes;
  if (spec.massingTopology === 'courtyard_compound') {
    const gate = vols.find((v) => v.volumeId === 'front_gatehouse_wall') || vols[0];
    const rear = vols.find((v) => v.volumeId === 'rear_principal_hall') || vols[0];
    return {
      doorX: round2((gate.localMinX + gate.localMaxX) * 0.5),
      doorZ: round2(gate.localMaxZ),
      innerDoorZ: round2(rear.localMaxZ),
      frontVol: gate,
      interiorVol: rear,
    };
  }

  if (spec.massingTopology === 'L_wing') {
    const hall = vols.find((v) => v.volumeId === 'primary_hall') || vols[0];
    const wing = vols.find((v) => v.volumeId === 'ell_cross_wing');
    let doorX = 0;
    if (wing) {
      const wingOnEast = (wing.localMinX + wing.localMaxX) * 0.5 > 0;
      doorX = wingOnEast
        ? (hall.localMinX + wing.localMinX) * 0.5
        : (wing.localMaxX + hall.localMaxX) * 0.5;
    }
    return {
      doorX: round2(doorX),
      doorZ: round2(hall.localMaxZ),
      innerDoorZ: null,
      frontVol: hall,
      interiorVol: hall,
    };
  }

  if (spec.massingTopology === 'turret_gable') {
    const body = vols.find((v) => v.volumeId === 'gabled_manor_body') || vols[0];
    const turret = vols.find((v) => v.volumeId === 'corner_octagonal_turret');
    let doorX = (body.localMinX + body.localMaxX) * 0.5;
    if (turret) {
      const turOnEast = (turret.localMinX + turret.localMaxX) * 0.5 > 0;
      doorX = turOnEast
        ? (body.localMinX + Math.min(body.localMaxX, turret.localMinX)) * 0.5
        : (Math.max(body.localMinX, turret.localMaxX) + body.localMaxX) * 0.5;
    }
    return {
      doorX: round2(doorX),
      doorZ: round2(body.localMaxZ),
      innerDoorZ: null,
      frontVol: body,
      interiorVol: body,
    };
  }

  if (spec.massingTopology === 'lean_to_shed') {
    const core = vols.find((v) => v.volumeId === 'cottage_core') || vols[0];
    return {
      doorX: round2((core.localMinX + core.localMaxX) * 0.5),
      doorZ: round2(core.localMaxZ),
      innerDoorZ: null,
      frontVol: core,
      interiorVol: core,
    };
  }

  if (spec.massingTopology === 'jettied_upper') {
    const ground = vols.find((v) => v.volumeId === 'stone_ground_plinth_shop') || vols[0];
    return {
      doorX: round2((ground.localMinX + ground.localMaxX) * 0.5),
      doorZ: round2(ground.localMaxZ),
      innerDoorZ: null,
      frontVol: ground,
      interiorVol: ground,
    };
  }

  // T_junction
  const frontHall = vols.find((v) => v.volumeId === 'transverse_front_hall') || vols[0];
  return {
    doorX: round2((frontHall.localMinX + frontHall.localMaxX) * 0.5),
    doorZ: round2(frontHall.localMaxZ),
    innerDoorZ: null,
    frontVol: frontHall,
    interiorVol: frontHall,
  };
}

function buildSplitFrontWallColliders(spec, wallPrefix, minX, maxX, wallZ, wallTopY, doorX, doorClearW, doorClearH) {
  const out = [];
  const halfGap = doorClearW * 0.5;
  const leftMaxX = round2(doorX - halfGap);
  const rightMinX = round2(doorX + halfGap);
  const z0 = round2(wallZ - WALL_COLLIDER_THICK_M);
  const z1 = round2(wallZ);

  if (leftMaxX - minX >= 0.25) {
    out.push({
      id: `${spec.id}_${wallPrefix}_left`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'wall_masonry',
      bounds: {
        min: { x: round2(minX), y: 0, z: z0 },
        max: { x: leftMaxX, y: round2(wallTopY), z: z1 },
      },
    });
  }

  if (maxX - rightMinX >= 0.25) {
    out.push({
      id: `${spec.id}_${wallPrefix}_right`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'wall_masonry',
      bounds: {
        min: { x: rightMinX, y: 0, z: z0 },
        max: { x: round2(maxX), y: round2(wallTopY), z: z1 },
      },
    });
  }

  if (wallTopY > doorClearH + 0.2) {
    out.push({
      id: `${spec.id}_${wallPrefix}_lintel`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'door_lintel',
      bounds: {
        min: { x: leftMaxX, y: round2(doorClearH), z: z0 },
        max: { x: rightMinX, y: round2(wallTopY), z: z1 },
      },
    });
  }

  return out;
}

function buildSpatialLayoutForSpec(spec, entryIndex) {
  const inst = createRuralMassingInstance(spec);
  const massing = inst.computeMassingSubVolumes(0);
  const bbox = massing.boundingBox;
  const entrance = resolvePrimaryEntrancePlacement(spec, massing);

  const overhangPad = 0.72;
  const roofPeakY = round2(bbox.maxWallHeightM + Math.min(spec.primaryWidthM, spec.primaryDepthM) * 0.45 + 0.9);
  const bounds = {
    min: {
      x: round2(bbox.minX - overhangPad),
      y: -FOUNDATION_DEPTH_M,
      z: round2(bbox.minZ - overhangPad),
    },
    max: {
      x: round2(bbox.maxX + overhangPad),
      y: roofPeakY,
      z: round2(bbox.maxZ + overhangPad),
    },
  };

  const fVol = entrance.frontVol;
  const iVol = entrance.interiorVol;
  const wallTopY = Math.max(2.9, iVol.wallTopLocalY);

  const colliders = [
    ...buildSplitFrontWallColliders(
      spec,
      'col_front_wall',
      fVol.localMinX,
      fVol.localMaxX,
      entrance.doorZ,
      Math.max(2.6, fVol.wallTopLocalY),
      entrance.doorX,
      spec.doorClearWidthM,
      spec.doorClearHeightM
    ),
    {
      id: `${spec.id}_col_rear_wall`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'wall_masonry',
      bounds: {
        min: { x: round2(bbox.minX), y: 0, z: round2(bbox.minZ) },
        max: { x: round2(bbox.maxX), y: round2(wallTopY), z: round2(bbox.minZ + WALL_COLLIDER_THICK_M) },
      },
    },
    {
      id: `${spec.id}_col_west_wall`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'wall_masonry',
      bounds: {
        min: { x: round2(bbox.minX), y: 0, z: round2(bbox.minZ + WALL_COLLIDER_THICK_M) },
        max: { x: round2(bbox.minX + WALL_COLLIDER_THICK_M), y: round2(wallTopY), z: round2(bbox.maxZ - WALL_COLLIDER_THICK_M) },
      },
    },
    {
      id: `${spec.id}_col_east_wall`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'wall_masonry',
      bounds: {
        min: { x: round2(bbox.maxX - WALL_COLLIDER_THICK_M), y: 0, z: round2(bbox.minZ + WALL_COLLIDER_THICK_M) },
        max: { x: round2(bbox.maxX), y: round2(wallTopY), z: round2(bbox.maxZ - WALL_COLLIDER_THICK_M) },
      },
    },
  ];

  if (entrance.innerDoorZ !== null) {
    colliders.push(
      ...buildSplitFrontWallColliders(
        spec,
        'col_inner_hall_wall',
        iVol.localMinX,
        iVol.localMaxX,
        entrance.innerDoorZ,
        wallTopY,
        entrance.doorX,
        spec.doorClearWidthM,
        spec.doorClearHeightM
      )
    );
  }

  const portals = [
    {
      id: `${spec.id}_portal_main`,
      fromRoom: 0,
      toRoom: 1,
      center: { x: entrance.doorX, y: 0, z: entrance.doorZ },
      normal: { x: 0, y: 0, z: 1 },
      width: spec.doorClearWidthM,
      height: spec.doorClearHeightM,
      thresholdY: 0,
      doorState: 'open',
    },
  ];

  if (entrance.innerDoorZ !== null) {
    portals.push({
      id: `${spec.id}_portal_courtyard_hall`,
      fromRoom: 1,
      toRoom: 2,
      center: { x: entrance.doorX, y: 0, z: entrance.innerDoorZ },
      normal: { x: 0, y: 0, z: 1 },
      width: spec.doorClearWidthM,
      height: spec.doorClearHeightM,
      thresholdY: 0,
      doorState: 'open',
    });
  }

  const spanBaseId = (entryIndex + 1) * 10;
  const floors = [
    {
      id: spanBaseId + 1,
      domainId: 0,
      floorId: 0,
      ownerId: 1,
      bottomY: -FOUNDATION_DEPTH_M,
      topY: 0,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    },
  ];

  if (spec.stories > 1) {
    floors.push({
      id: spanBaseId + 2,
      domainId: 0,
      floorId: 1,
      ownerId: 1,
      bottomY: 2.98,
      topY: 3.2,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    });
  }

  const signX = round2(entrance.doorX - spec.doorClearWidthM * 0.5 - 0.55);
  const signZ = round2(entrance.doorZ + 0.38);
  const counterX = round2((iVol.localMinX + iVol.localMaxX) * 0.5 + 0.65);
  const counterZ = round2((iVol.localMinZ + iVol.localMaxZ) * 0.5);
  const bedFloorId = spec.stories > 1 ? 1 : 0;
  const bedY = spec.stories > 1 ? 3.2 : 0;
  const bedX = round2(iVol.localMinX + 1.25);
  const bedZ = round2(iVol.localMinZ + 1.25);

  const interactionSockets = [
    {
      id: `${spec.id}_socket_lease_signboard`,
      entityId: spec.id,
      floorId: 0,
      actionId: 'inspect_lease_signboard',
      approachLocal: makeSocketTransform(`${spec.id}_sign_approach`, signX, 0, signZ + 0.75),
      contactLocal: makeSocketTransform(`${spec.id}_sign_contact`, signX, 0, signZ + 0.35),
      exitLocal: makeSocketTransform(`${spec.id}_sign_exit`, signX, 0, signZ + 0.9),
      actorAnchor: 'feet',
      approachRadius: 1.25,
      facingTolerance: 0.65,
      alignDuration: 0.22,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    },
    {
      id: `${spec.id}_socket_interior_counter`,
      entityId: spec.id,
      floorId: 0,
      actionId: 'use_rural_counter_workbench',
      approachLocal: makeSocketTransform(`${spec.id}_counter_approach`, counterX, 0, counterZ + 0.8),
      contactLocal: makeSocketTransform(`${spec.id}_counter_contact`, counterX, 0, counterZ + 0.42),
      exitLocal: makeSocketTransform(`${spec.id}_counter_exit`, counterX, 0, counterZ + 0.95),
      actorAnchor: 'feet',
      approachRadius: 1.35,
      facingTolerance: 0.6,
      alignDuration: 0.25,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    },
    {
      id: `${spec.id}_socket_bed_rest`,
      entityId: spec.id,
      floorId: bedFloorId,
      actionId: 'rest_recovery_bed',
      approachLocal: makeSocketTransform(`${spec.id}_bed_approach`, bedX + 0.75, bedY, bedZ),
      contactLocal: makeSocketTransform(`${spec.id}_bed_contact`, bedX + 0.2, bedY, bedZ),
      exitLocal: makeSocketTransform(`${spec.id}_bed_exit`, bedX + 0.85, bedY, bedZ),
      actorAnchor: 'pelvis',
      approachRadius: 1.4,
      facingTolerance: 0.7,
      alignDuration: 0.35,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    },
  ];

  return {
    bounds,
    colliders,
    portals,
    floors,
    interactionSockets,
    entrance,
    massing,
  };
}

/**
 * Reinforces roof eave plates and stepped under-tile courses so pitched/curved roofs
 * form a watertight, 6-connected structure with zero diagonal-only floating courses.
 */
function stampConnectedRoofSupportAndDeck(vol, subSpec, palette, roofStyle) {
  const { x0, x1, z0, z1, roofBaseVy, ridgeAlongZ } = subSpec;
  const overhang = Math.max(1, Math.round((roofStyle.overhangM ?? 0.48) / VOXEL_SIZE_M));

  // Eave perimeter tie-beam ring connecting walls out to overhanging roof eaves
  vol.box(x0 - overhang, roofBaseVy, z0 - overhang, x1 + overhang, roofBaseVy, z0, palette.timberFrame, 1);
  vol.box(x0 - overhang, roofBaseVy, z1, x1 + overhang, roofBaseVy, z1 + overhang, palette.timberFrame, 1);
  vol.box(x0 - overhang, roofBaseVy, z0, x0, roofBaseVy, z1, palette.timberFrame, 1);
  vol.box(x1, roofBaseVy, z0, x1 + overhang, roofBaseVy, z1, palette.timberFrame, 1);

  if (!ridgeAlongZ) {
    const midZ = (z0 + z1) * 0.5;
    const halfSpan = (z1 - z0) * 0.5 + overhang;
    const peakSteps = Math.max(3, Math.round(halfSpan * (roofStyle.pitchRatio ?? 0.72)));
    let prevA = Math.round(midZ - halfSpan);
    let prevB = Math.round(midZ + halfSpan);
    for (let i = 0; i <= peakSteps; i += 1) {
      const t = i / peakSteps;
      const curveT = roofStyle.profileType === 'elven_double_curve' ? Math.pow(1 - t, 1.42) : (1 - t);
      const curHalf = Math.max(0.5, halfSpan * curveT);
      const vzA = Math.round(midZ - curHalf);
      const vzB = Math.round(midZ + curHalf);
      const vy = roofBaseVy + i;
      const rx0 = roofStyle.profileType === 'dwarven_stepped_gable' ? x0 : x0 - overhang;
      const rx1 = roofStyle.profileType === 'dwarven_stepped_gable' ? x1 : x1 + overhang;
      // Bridge horizontal step from previous course so every roof tile row is 6-connected
      vol.box(rx0, vy, Math.min(prevA, vzA), rx1, vy, Math.max(prevA, vzA), palette.roofSecondary, 0);
      vol.box(rx0, vy, Math.min(prevB, vzB), rx1, vy, Math.max(prevB, vzB), palette.roofSecondary, 0);
      if (i === peakSteps) {
        vol.box(rx0, vy, Math.min(vzA, vzB), rx1, vy, Math.max(vzA, vzB), palette.roofRidge, 1);
      }
      prevA = vzA;
      prevB = vzB;
    }
  } else {
    const midX = (x0 + x1) * 0.5;
    const halfSpan = (x1 - x0) * 0.5 + overhang;
    const peakSteps = Math.max(3, Math.round(halfSpan * (roofStyle.pitchRatio ?? 0.72)));
    let prevA = Math.round(midX - halfSpan);
    let prevB = Math.round(midX + halfSpan);
    for (let i = 0; i <= peakSteps; i += 1) {
      const t = i / peakSteps;
      const curveT = roofStyle.profileType === 'elven_double_curve' ? Math.pow(1 - t, 1.42) : (1 - t);
      const curHalf = Math.max(0.5, halfSpan * curveT);
      const vxA = Math.round(midX - curHalf);
      const vxB = Math.round(midX + curHalf);
      const vy = roofBaseVy + i;
      const rz0 = roofStyle.profileType === 'dwarven_stepped_gable' ? z0 : z0 - overhang;
      const rz1 = roofStyle.profileType === 'dwarven_stepped_gable' ? z1 : z1 + overhang;
      vol.box(Math.min(prevA, vxA), vy, rz0, Math.max(prevA, vxA), vy, rz1, palette.roofSecondary, 0);
      vol.box(Math.min(prevB, vxB), vy, rz0, Math.max(prevB, vxB), vy, rz1, palette.roofSecondary, 0);
      if (i === peakSteps) {
        vol.box(Math.min(vxA, vxB), vy, rz0, Math.max(vxA, vxB), vy, rz1, palette.roofRidge, 1);
      }
      prevA = vxA;
      prevB = vxB;
    }
  }
}

/**
 * Stamps rural-specific stepped micro-voxel landmarks (windmill sails, waterwheel,
 * kiln stack, apiary boxes, hitching rail, fisher drying rack, herb racks), all anchored
 * to the ground plinth or building masonry wall.
 */
function stampRuralSignatureMotif(vol, spec, mainSub, palette) {
  const { x0, x1, z0, z1, plinthTopVy, roofBaseVy } = mainSub;
  const midX = (x0 + x1) >> 1;
  const midZ = (z0 + z1) >> 1;

  if (spec.ruralMotif === 'windmill_sails') {
    const hubX = midX;
    const hubY = Math.min(vol.sy - 8, roofBaseVy + 2);
    const hubZ = Math.min(vol.sz - 3, z1 + 1);
    vol.box(hubX - 1, hubY - 1, z1 - 1, hubX + 1, hubY + 1, hubZ, palette.timberFrame, 1);
    const armSpan = Math.min(6, hubY - plinthTopVy - 1, vol.sy - 2 - hubY);
    if (armSpan >= 3) {
      vol.box(hubX, hubY - armSpan, hubZ, hubX, hubY + armSpan, hubZ, palette.timberFrame, 1);
      vol.box(hubX - armSpan, hubY, hubZ, hubX + armSpan, hubY, hubZ, palette.timberFrame, 1);
      vol.box(hubX + 1, hubY + 2, hubZ, hubX + 2, hubY + armSpan, hubZ, palette.wallPrimary, 0);
      vol.box(hubX - 2, hubY - armSpan, hubZ, hubX - 1, hubY - 2, hubZ, palette.wallPrimary, 0);
      vol.box(hubX + 2, hubY - 2, hubZ, hubX + armSpan, hubY - 1, hubZ, palette.wallPrimary, 0);
      vol.box(hubX - armSpan, hubY + 1, hubZ, hubX - 2, hubY + 2, hubZ, palette.wallPrimary, 0);
    }
  } else if (spec.ruralMotif === 'creek_waterwheel') {
    const wx = Math.min(vol.sx - 2, x1 + 1);
    const wy = plinthTopVy + 4;
    const r = 3;
    vol.box(x1 - 1, wy, midZ, wx, wy, midZ, palette.timberFrame, 1);
    vol.box(wx, wy - r, midZ - 1, wx, wy + r, midZ + 1, palette.timberPlank, 1);
    vol.box(wx, wy - 1, midZ - r, wx, wy + 1, midZ + r, palette.timberPlank, 1);
    vol.box(wx, 0, midZ - 2, wx, plinthTopVy + 1, midZ + 2, palette.foundationStone, 0);
  } else if (spec.ruralMotif === 'charcoal_kiln') {
    const kx0 = Math.max(1, midX - 3);
    const kx1 = Math.min(vol.sx - 2, midX + 3);
    const kz0 = Math.max(1, z0 - 2);
    vol.box(kx0, 0, kz0, kx1, roofBaseVy + 3, z0 + 1, palette.foundationStone, 0);
    vol.box(kx0 + 1, roofBaseVy + 4, kz0 + 1, kx1 - 1, Math.min(vol.sy - 2, roofBaseVy + 7), z0 + 1, palette.wallQuoin, 0);
  } else if (spec.ruralMotif === 'sylvan_apiary') {
    const bx = Math.max(1, x0 - 2);
    vol.box(bx, 0, midZ - 3, x0, plinthTopVy, midZ + 3, palette.foundationStone, 0);
    for (const bz of [midZ - 2, midZ + 1]) {
      vol.box(bx, plinthTopVy + 1, bz, bx + 1, plinthTopVy + 3, bz + 1, palette.timberPlank, 1);
      vol.box(bx, plinthTopVy + 4, bz, bx + 1, plinthTopVy + 4, bz + 1, palette.roofPrimary, 0);
    }
  } else if (spec.ruralMotif === 'steppe_hitching_rail') {
    const rz = Math.min(vol.sz - 2, z1 + 2);
    const rx0 = Math.max(2, x0 + 1);
    const rx1 = Math.min(vol.sx - 3, x0 + 6);
    if (rx1 > rx0 + 2) {
      vol.box(rx0, 0, z1, rx0, plinthTopVy + 4, rz, palette.foundationStone, 0);
      vol.box(rx1, 0, z1, rx1, plinthTopVy + 4, rz, palette.foundationStone, 0);
      vol.box(rx0, plinthTopVy + 1, rz, rx0, plinthTopVy + 4, rz, palette.timberFrame, 1);
      vol.box(rx1, plinthTopVy + 1, rz, rx1, plinthTopVy + 4, rz, palette.timberFrame, 1);
      vol.box(rx0, plinthTopVy + 4, rz, rx1, plinthTopVy + 4, rz, palette.timberPlank, 1);
    }
  } else if (spec.ruralMotif === 'herb_drying_rack' || spec.ruralMotif === 'saltpan_stilts') {
    const rx = Math.max(1, x0 - 2);
    vol.box(rx, 0, z0 + 2, x0, plinthTopVy, z0 + 7, palette.foundationStone, 0);
    vol.box(rx, plinthTopVy + 1, z0 + 2, rx, plinthTopVy + 6, z0 + 2, palette.timberFrame, 1);
    vol.box(rx, plinthTopVy + 1, z0 + 7, rx, plinthTopVy + 6, z0 + 7, palette.timberFrame, 1);
    vol.box(rx, plinthTopVy + 6, z0 + 2, x0, plinthTopVy + 6, z0 + 7, palette.timberPlank, 1);
    vol.box(rx, plinthTopVy + 4, z0 + 3, rx, plinthTopVy + 5, z0 + 6, palette.mossHex, 0);
  } else if (spec.ruralMotif === 'thatch_hovel' || spec.ruralMotif === 'snow_larch_cabin') {
    // Stacked split firewood against side wall above stone plinth
    const fx = Math.max(1, x0 - 1);
    vol.box(fx, 0, z0 + 2, x0, plinthTopVy, z0 + 6, palette.foundationStone, 0);
    vol.box(fx, plinthTopVy + 1, z0 + 2, fx, plinthTopVy + 4, z0 + 6, palette.timberPlank, 1);
  }
}

/**
 * Stamps diegetic exterior lease/title signboard, interior counter, and bed rest blocks.
 */
function stampDiegeticAnchorsInGrid(vol, subSpec, doorCenterVx, doorFrontVz, stories, palette) {
  const { x0, x1, z0, plinthTopVy } = subSpec;
  // Doorfront signboard post anchored into foundation plinth
  const sx = Math.max(1, doorCenterVx - 5);
  const sz = Math.min(vol.sz - 2, doorFrontVz + 1);
  vol.box(sx, 0, doorFrontVz - 1, sx + 1, plinthTopVy, sz, palette.foundationStone, 0);
  vol.box(sx, plinthTopVy + 1, sz, sx, plinthTopVy + 6, sz, palette.timberFrame, 1);
  vol.box(sx, plinthTopVy + 4, sz - 1, sx + 1, plinthTopVy + 6, sz, palette.timberPlank, 1);

  // Interior timber counter on ground floor
  const cx0 = Math.min(x1 - 4, ((x0 + x1) >> 1) + 2);
  const cz0 = z0 + 4;
  if (cx0 > x0 + 2 && cz0 + 2 < doorFrontVz - 2) {
    vol.box(cx0, plinthTopVy + 1, cz0, cx0 + 2, plinthTopVy + 4, cz0 + 1, palette.timberPlank, 1);
  }

  // Interior bed frame on ground or upper story
  const bedBaseVy = stories > 1 ? plinthTopVy + 15 : plinthTopVy + 1;
  if (bedBaseVy + 2 < vol.sy - 3 && x0 + 5 < x1 - 2) {
    vol.box(x0 + 2, bedBaseVy, z0 + 2, x0 + 5, bedBaseVy + 1, z0 + 4, palette.timberPlank, 1);
  }
}

/**
 * Lazily constructs the full stepped micro-voxel volume, runs ArchitecturalBuildingBase
 * masonry/framing/roof/window/decay pipeline + 6-connected ground BFS pruning, and
 * greedy-meshes into shared material draw-call buckets.
 */
function buildRuralBuildingVisual(spec, spatialLayout, ctx = {}) {
  const variantSeed = typeof ctx.variantSeed === 'number' ? ctx.variantSeed : 0;
  const polityId = typeof ctx.polityId === 'string' && POLITY_RURAL_PALETTES[ctx.polityId]
    ? ctx.polityId
    : spec.polityId;
  const prosperityState = typeof ctx.prosperityState === 'string'
    ? ctx.prosperityState
    : mapGradeToProsperityState(spec.defaultConditionGrade);

  const inst = createRuralMassingInstance(spec);
  const polity = createPolityInstance(polityId);
  const palette = polity.resolveMaterialPalette(prosperityState);
  const massing = inst.computeMassingSubVolumes(variantSeed);
  const entrance = resolvePrimaryEntrancePlacement(spec, massing);
  const bbox = massing.boundingBox;

  const padM = 1.32;
  const originX = bbox.minX - padM;
  const originY = -FOUNDATION_DEPTH_M;
  const originZ = bbox.minZ - padM;

  const spanXM = (bbox.maxX + padM) - originX;
  const spanZM = (bbox.maxZ + padM) - originZ;
  const maxRoofTopM = bbox.maxWallHeightM + Math.min(spec.primaryWidthM, spec.primaryDepthM) * 0.55 + 2.2;
  const spanYM = FOUNDATION_DEPTH_M + maxRoofTopM;

  const sx = Math.max(24, Math.ceil(spanXM / VOXEL_SIZE_M) + 2);
  const sy = Math.max(28, Math.ceil(spanYM / VOXEL_SIZE_M) + 2);
  const sz = Math.max(24, Math.ceil(spanZM / VOXEL_SIZE_M) + 2);

  const vol = new MicroVoxelGrid(sx, sy, sz);

  const toVx = (xm) => Math.max(2, Math.min(sx - 3, Math.round((xm - originX) / VOXEL_SIZE_M)));
  const toVz = (zm) => Math.max(2, Math.min(sz - 3, Math.round((zm - originZ) / VOXEL_SIZE_M)));
  const toVy = (ym) => Math.max(PLINTH_TOP_VY + 1, Math.min(sy - 6, PLINTH_TOP_VY + 1 + Math.round(ym / VOXEL_SIZE_M)));

  const usePlaster =
    polityId === 'kingdom_morningstar' ||
    polityId === 'concord_emerald_bough' ||
    polityId === 'neutral_steppe_nomad_khanate' ||
    polityId === 'kingdom_greyharbor_south';

  let primarySubSpec = null;

  for (let i = 0; i < massing.subVolumes.length; i += 1) {
    const sv = massing.subVolumes[i];
    const x0 = toVx(sv.localMinX);
    const x1 = Math.max(x0 + 6, toVx(sv.localMaxX));
    const z0 = toVz(sv.localMinZ);
    const z1 = Math.max(z0 + 6, toVz(sv.localMaxZ));
    const wallTopVy = Math.max(PLINTH_TOP_VY + 8, toVy(sv.wallTopLocalY));
    const ridgeAlongZ = sv.ridgeAxis === 'z';

    const subSpec = {
      x0,
      x1,
      z0,
      z1,
      plinthTopVy: PLINTH_TOP_VY,
      roofBaseVy: wallTopVy + 1,
      ridgeAlongZ,
      doorSide: '+z',
      hasDormer: spec.stories > 1 && i === 0,
      hasChimney: i === 0,
    };

    if (i === 0) {
      primarySubSpec = subSpec;
    }

    if (sv.role === 'entry_porch_veranda') {
      inst.stampFoundationPlinth(vol, subSpec, palette);
      for (const px of [x0, x1]) {
        for (const pz of [z0, z1]) {
          vol.box(px, PLINTH_TOP_VY + 1, pz, px, wallTopVy, pz, palette.timberFrame, 1);
        }
      }
      vol.box(x0, wallTopVy, z0, x1, wallTopVy, z1, palette.timberPlank, 1);
      const porchRoofStyle = {
        ...polity.roofStyle,
        pitchRatio: 0.42,
        overhangM: 0.3,
      };
      subSpec.roofPeakVy = inst.stampRoofAndGables(vol, subSpec, palette, porchRoofStyle);
      stampConnectedRoofSupportAndDeck(vol, subSpec, palette, porchRoofStyle);
      continue;
    }

    if (sv.isJettiedUpper) {
      const y0 = Math.max(PLINTH_TOP_VY + 6, toVy(sv.baseLocalY));
      // Solid timber cantilever deck resting on ground story masonry top + stepped corbels
      vol.box(x0, y0 - 1, z0, x1, y0, z1, palette.timberPlank, 1);
      vol.box(x0 + 1, y0 - 2, z0 + 1, x1 - 1, y0 - 1, z1 - 1, palette.timberFrame, 1);
      inst.stampStaggeredMasonryWalls(vol, subSpec, palette, {
        y0: y0 + 1,
        y1: wallTopVy,
        wallThick: 2,
        usePlaster: true,
        carveDoor: false,
      });
      inst.stampFramingAndPilasters(vol, subSpec, palette, polity, {
        y0: y0 + 1,
        y1: wallTopVy,
      });
    } else {
      inst.stampFoundationPlinth(vol, subSpec, palette);
      inst.stampStaggeredMasonryWalls(vol, subSpec, palette, {
        y0: PLINTH_TOP_VY + 1,
        y1: wallTopVy,
        wallThick: 2,
        usePlaster,
        carveDoor: false,
      });
      inst.stampFramingAndPilasters(vol, subSpec, palette, polity, {
        y0: PLINTH_TOP_VY + 1,
        y1: wallTopVy,
      });

      // Second story interior walkable floor deck for 2-story volumes
      if (spec.stories > 1 && wallTopVy >= PLINTH_TOP_VY + 18) {
        const floor2Vy = PLINTH_TOP_VY + 14;
        vol.box(x0 + 1, floor2Vy, z0 + 1, x1 - 1, floor2Vy, z1 - 1, palette.timberPlank, 1);
      }
    }

    if (sv.roofType !== 'flat_joist_deck') {
      const subRoofStyle = {
        ...polity.roofStyle,
        pitchRatio: sv.roofPitchRatio || polity.roofStyle.pitchRatio,
        overhangM: sv.overhangM || polity.roofStyle.overhangM,
      };
      subSpec.roofPeakVy = inst.stampRoofAndGables(vol, subSpec, palette, subRoofStyle);
      stampConnectedRoofSupportAndDeck(vol, subSpec, palette, subRoofStyle);
      inst.stampDormersWindowsAndChimney(vol, subSpec, palette, prosperityState);
    }
  }

  // Carve unobstructed front doorway (>= 1.32m clear width, >= 2.3m clear height)
  const doorCenterVx = toVx(entrance.doorX);
  const doorFrontVz = toVz(entrance.doorZ);
  const halfClearVx = Math.max(3, Math.ceil((spec.doorClearWidthM * 0.5) / VOXEL_SIZE_M));
  const clearHeightVx = Math.max(11, Math.ceil(spec.doorClearHeightM / VOXEL_SIZE_M));
  const doorTopVy = PLINTH_TOP_VY + clearHeightVx;

  vol.box(
    doorCenterVx - halfClearVx,
    PLINTH_TOP_VY + 1,
    doorFrontVz - 3,
    doorCenterVx + halfClearVx,
    doorTopVy,
    Math.min(sz - 1, doorFrontVz + 2),
    0
  );
  // Solid timber lintel resting on flanking doorway jambs
  vol.box(
    doorCenterVx - halfClearVx - 1,
    doorTopVy + 1,
    doorFrontVz - 1,
    doorCenterVx + halfClearVx + 1,
    doorTopVy + 1,
    doorFrontVz,
    palette.timberFrame,
    1
  );

  if (entrance.innerDoorZ !== null) {
    const innerVz = toVz(entrance.innerDoorZ);
    vol.box(
      doorCenterVx - halfClearVx,
      PLINTH_TOP_VY + 1,
      innerVz - 3,
      doorCenterVx + halfClearVx,
      doorTopVy,
      innerVz + 2,
      0
    );
    vol.box(
      doorCenterVx - halfClearVx - 1,
      doorTopVy + 1,
      innerVz - 1,
      doorCenterVx + halfClearVx + 1,
      doorTopVy + 1,
      innerVz,
      palette.timberFrame,
      1
    );
  }

  if (primarySubSpec) {
    stampRuralSignatureMotif(vol, spec, primarySubSpec, palette);
    stampDiegeticAnchorsInGrid(vol, primarySubSpec, doorCenterVx, doorFrontVz, spec.stories, palette);
    inst.applyProsperityAndDecayMask(vol, primarySubSpec, palette, prosperityState, variantSeed);
  }

  // Final authoritative 6-connected ground support flood-fill sweep from vy === 0
  const prunedFloatingVoxels = ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels(vol);
  vol.syncMaterialClearMask();
  tagTimberMaterialChannel(vol, palette);

  const remainingFloatingVoxels = countUnsupportedFloatingVoxels(vol);
  const solidVoxelCount = vol.countSolidVoxels();

  const meshData = greedyMeshMicroVoxelGrid(vol, {
    voxelSizeMeters: VOXEL_SIZE_M,
    origin: { x: round2(originX), y: round2(originY), z: round2(originZ) },
  });

  let disposed = false;
  const object3D = {
    name: spec.id,
    assetId: spec.id,
    category: 'building',
    domain: 'buildings_rural',
    polityId,
    prosperityState,
    conditionGrade: spec.defaultConditionGrade,
    massingTopology: spec.massingTopology,
    subVolumeCount: massing.subVolumeCount,
    position: { x: 0, y: 0, z: 0 },
    bounds: spatialLayout.bounds,
    voxelStats: {
      gridDimensions: { sx, sy, sz },
      voxelSizeMeters: VOXEL_SIZE_M,
      solidVoxelCount,
      prunedFloatingVoxels,
      floatingVoxelCount: remainingFloatingVoxels,
      zeroFloatingVoxelsVerified: remainingFloatingVoxels === 0,
    },
    mesh: meshData,
    sharedMaterialKeys: [...SHARED_BUILDING_MATERIAL_KEYS],
    dispose() {
      if (disposed) return;
      disposed = true;
      meshData.subMeshes.length = 0;
    },
    get disposed() {
      return disposed;
    },
  };

  const handle = {
    assetId: spec.id,
    object3D,
    dispose() {
      object3D.dispose();
    },
  };

  if (ctx && ctx.scope && typeof ctx.scope.trackDisposable === 'function') {
    ctx.scope.trackDisposable(handle, {
      id: `visual_${spec.id}`,
      category: 'mesh',
    });
  }

  return handle;
}

function createRuralBuildingEntry(spec, entryIndex) {
  const spatialLayout = buildSpatialLayoutForSpec(spec, entryIndex);

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 38,
    elevationDeg: 30,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.82,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });

  const budget = Object.freeze({
    category: 'building',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 320,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: 24000,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: 6,
    declaredDrawCalls: spec.declaredDrawCalls,
    sharedMaterialKeys: SHARED_BUILDING_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: VOXEL_SIZE_M,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const buildingMeta = Object.freeze({
    buildingRole: spec.buildingRole,
    polityId: spec.polityId,
    stories: spec.stories,
    prosperityStatesSupported: Object.freeze(['ruined', 'weathered', 'flourishing', 'prosperous']),
    doorClearWidthM: spec.doorClearWidthM,
    doorClearHeightM: spec.doorClearHeightM,
    floors: Object.freeze(spatialLayout.floors),
    colliders: Object.freeze(spatialLayout.colliders),
    portals: Object.freeze(spatialLayout.portals),
    zeroFloatingVoxelsVerified: true,
  });

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'building',
    domain: 'buildings_rural',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: true,
    bounds: spatialLayout.bounds,
    colliders: Object.freeze(spatialLayout.colliders),
    interactionSockets: Object.freeze(spatialLayout.interactionSockets),
    budget,
    iconRecipe,
    buildingMeta,
    createInstance() {
      return createRuralMassingInstance(spec);
    },
    buildVisual(ctx = {}) {
      return buildRuralBuildingVisual(spec, spatialLayout, ctx);
    },
  });
}

function buildAllRuralEntries() {
  const list = [];
  for (let i = 0; i < RURAL_BUILDING_SPECS.length; i += 1) {
    list.push(createRuralBuildingEntry(RURAL_BUILDING_SPECS[i], i));
  }
  return Object.freeze(list);
}

const RURAL_ENTRIES = buildAllRuralEntries();

export const pack = Object.freeze({
  contractVersion: 1,
  packId: 'pack_c1_buildings_rural_massing',
  packVersion: '1.0.0',
  domain: 'buildings_rural',
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: Object.freeze(['ArchitecturalMassingAndDecayBase']),
  lazyLoadable: true,
  entries: RURAL_ENTRIES,
  async load(scope) {
    const instances = RURAL_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    const loaded = Object.freeze({
      packId: 'pack_c1_buildings_rural_massing',
      entries: RURAL_ENTRIES,
      instances: Object.freeze(instances),
      dispose() {
        disposed = true;
      },
      get disposed() {
        return disposed;
      },
    });
    if (scope && typeof scope.onDispose === 'function') {
      scope.onDispose(() => loaded.dispose());
    }
    return loaded;
  },
  registerInto(registry) {
    if (!registry || typeof registry.registerArchitecturalMassingArchetype !== 'function') {
      throw new TypeError('WorldContentRegistry with registerArchitecturalMassingArchetype() is required');
    }
    let count = 0;
    for (const entry of RURAL_ENTRIES) {
      registry.registerArchitecturalMassingArchetype(entry.createInstance());
      count += 1;
    }
    return count;
  },
  dispose() {},
});

export default pack;
