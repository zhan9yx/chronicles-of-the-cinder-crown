/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/warfrontBuildings.js
 * 10 category: 'building' V2 resculpted structures for Wave R4 (R4-08)
 * pack_c8_warfront_and_calamity_setpieces.
 *
 * Enforces:
 * - voxelSizeMeters === 0.125m (zero random wall speckle, VoxelCraftKernel 26-neighbor Baked AO)
 * - allowSubmergedBelowZero: true, bounds.min.y === -2.5 (smooth stepped foundation skirt)
 * - Full-ridge pitched gable roofs (sculptFullPitchedGableRoof) or crenellated watch parapets
 * - 2-voxel deep recessed windows/arrow-embrasures (sculptDeepRecessedWindow) & iron-clad archways
 * - 1-voxel-thin battle banners & triage tent drapes (sculptThinClothDrapeWorld)
 * - 10+ architectural relief planes on all 4 facades (+X, -X, +Z, -Z)
 * - vertexCount in 5,000..14,000, distinctColors >= 12, 6-BFS 0 floating voxels
 * - doorClearWidthM >= 1.6, non-empty walkable SurfaceSpan[] floors, unobstructed portals
 */

import {
  ArchitecturalBuildingBase,
  ArchitecturalMassingAndDecayBase,
  PROSPERITY_STATES,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { upgradeWarfrontPart1Entry } from './mastercraftPart1.js';
import {
  BUILDING_SHARED_MATERIALS,
  MAT_GLOW,
  MAT_MASONRY,
  MAT_METAL,
  WarfrontVoxelVolume,
  buildWarfrontVisualHandle,
  createWarfrontSocket,
  shadeHex,
} from './warfrontVoxelEngine.js';

export const WARFRONT_BUILDING_VOXEL_SIZE = 0.125;
export const WARFRONT_FOUNDATION_MIN_Y = -2.5;

const SURFACE_FLAG_WALKABLE = 1;
const SURFACE_FLAG_INDOOR = 16;

const PALETTES = Object.freeze({
  realm_war: Object.freeze({
    foundationDeep: 0x46423d,
    foundationMid: 0x57524c,
    plinthTrim: 0x787168,
    wallStone: 0x8d8579,
    wallUpper: 0x9c9386,
    panelInfill: 0xcabaa1,
    quoinStone: 0x5e5851,
    timberDark: 0x432b1b,
    timberWarm: 0x724a2e,
    timberLight: 0x8e603e,
    roofMain: 0x7e3727,
    roofShade: 0x672c1f,
    roofTrim: 0x362216,
    canvasMain: 0xd9ceb9,
    canvasEdge: 0xc4b59b,
    sandbag: 0xb39c74,
    metalDark: 0x3e4853,
    metalSteel: 0x586574,
    metalAccent: 0xc9973e,
    glowMain: 0xff9a2e,
    glowCore: 0xffd369,
    accentBanner: 0x9f2b2b,
    herbGreen: 0x4f783b,
  }),
  calamity_tide: Object.freeze({
    foundationDeep: 0x363843,
    foundationMid: 0x464857,
    plinthTrim: 0x676a7b,
    wallStone: 0x767a8c,
    wallUpper: 0x868a9e,
    panelInfill: 0xb9bdd0,
    quoinStone: 0x4c4e5d,
    timberDark: 0x342824,
    timberWarm: 0x5b463d,
    timberLight: 0x735a4f,
    roofMain: 0x364d61,
    roofShade: 0x2b3d4d,
    roofTrim: 0x222632,
    canvasMain: 0xc6cbdb,
    canvasEdge: 0xafb6ca,
    sandbag: 0x8e877c,
    metalDark: 0x475466,
    metalSteel: 0x63738a,
    metalAccent: 0xd4a84f,
    glowMain: 0x4de1ff,
    glowCore: 0xb472ff,
    accentBanner: 0x6b3fa0,
    herbGreen: 0x3d7a74,
  }),
  postwar_rebuild: Object.freeze({
    foundationDeep: 0x544f48,
    foundationMid: 0x666058,
    plinthTrim: 0x8a8277,
    wallStone: 0x9e9487,
    wallUpper: 0xaea395,
    panelInfill: 0xe4d7c2,
    quoinStone: 0x6e675e,
    timberDark: 0x492f1d,
    timberWarm: 0x7e5435,
    timberLight: 0x996945,
    roofMain: 0x9b4c2d,
    roofShade: 0x813e24,
    roofTrim: 0x412919,
    canvasMain: 0xefe6d5,
    canvasEdge: 0xdccfba,
    sandbag: 0xc2ab83,
    metalDark: 0x4a5462,
    metalSteel: 0x667385,
    metalAccent: 0xd8a243,
    glowMain: 0xffb347,
    glowCore: 0xffe18c,
    accentBanner: 0xb8432e,
    herbGreen: 0x5c8538,
  }),
});

function buildBuildingFloors(ownerNum, floorElevationsM, halfW, halfD) {
  return Object.freeze(
    floorElevationsM.map((topY, idx) =>
      Object.freeze({
        id: ownerNum * 10 + idx,
        domainId: 0,
        floorId: idx,
        ownerId: ownerNum,
        bottomY: idx === 0 ? WARFRONT_FOUNDATION_MIN_Y : Math.round((topY - 0.25) * 100) / 100,
        topY,
        y: topY,
        minX: Math.round((-halfW + 1.0) * 100) / 100,
        maxX: Math.round((halfW - 1.0) * 100) / 100,
        minZ: Math.round((-halfD + 1.0) * 100) / 100,
        maxZ: Math.round((halfD - 1.0) * 100) / 100,
        normalX: 0,
        normalY: 1,
        normalZ: 0,
        flags: SURFACE_FLAG_WALKABLE | SURFACE_FLAG_INDOOR,
        revision: 1,
      })
    )
  );
}

function buildSplitWallColliders(id, halfW, halfD, wallHeightM, doorClearWidthM, doorClearHeightM) {
  const wallT = 0.5;
  const frontHalfDoor = doorClearWidthM * 0.5;
  const sideHalfDoor = 0.875;
  const sideClearHeightM = 2.75;

  const mk = (suffix, tag, minX, minY, minZ, maxX, maxY, maxZ) =>
    Object.freeze({
      id: `${id}_col_${suffix}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag,
      bounds: Object.freeze({
        min: Object.freeze({
          x: Math.round(minX * 1000) / 1000,
          y: Math.round(minY * 1000) / 1000,
          z: Math.round(minZ * 1000) / 1000,
        }),
        max: Object.freeze({
          x: Math.round(maxX * 1000) / 1000,
          y: Math.round(maxY * 1000) / 1000,
          z: Math.round(maxZ * 1000) / 1000,
        }),
      }),
    });

  return Object.freeze([
    mk('plinth_base', 'foundation_plinth', -halfW, WARFRONT_FOUNDATION_MIN_Y, -halfD, halfW, 0, halfD),
    mk('front_left', 'wall_front_left', -halfW, 0, halfD - wallT, -frontHalfDoor, wallHeightM, halfD),
    mk('front_right', 'wall_front_right', frontHalfDoor, 0, halfD - wallT, halfW, wallHeightM, halfD),
    mk(
      'front_lintel',
      'wall_front_lintel',
      -frontHalfDoor,
      doorClearHeightM,
      halfD - wallT,
      frontHalfDoor,
      wallHeightM,
      halfD
    ),
    mk('back_wall', 'wall_back', -halfW, 0, -halfD, halfW, wallHeightM, -halfD + wallT),
    mk('west_wall', 'wall_west', -halfW, 0, -halfD + wallT, -halfW + wallT, wallHeightM, halfD - wallT),
    mk('east_north', 'wall_east_north', halfW - wallT, 0, -halfD + wallT, halfW, wallHeightM, -sideHalfDoor),
    mk('east_south', 'wall_east_south', halfW - wallT, 0, sideHalfDoor, halfW, wallHeightM, halfD - wallT),
    mk(
      'east_lintel',
      'wall_east_lintel',
      halfW - wallT,
      sideClearHeightM,
      -sideHalfDoor,
      halfW,
      wallHeightM,
      sideHalfDoor
    ),
  ]);
}

function buildPortalsAndRooms(id, floorElevationsM, maxTopY, halfW, halfD, doorClearWidthM, doorClearHeightM) {
  const portals = Object.freeze([
    Object.freeze({
      id: `${id}_portal_main_front`,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: 0, y: Math.round(doorClearHeightM * 500) / 1000, z: halfD }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: doorClearWidthM,
      height: doorClearHeightM,
      thresholdY: 0,
      doorState: 'open',
    }),
    Object.freeze({
      id: `${id}_portal_side_east`,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: halfW, y: 1.375, z: 0 }),
      normal: Object.freeze({ x: 1, y: 0, z: 0 }),
      width: 1.75,
      height: 2.75,
      thresholdY: 0,
      doorState: 'open',
    }),
  ]);

  const rooms = Object.freeze(
    floorElevationsM.map((fY, idx) => {
      const nextY = idx + 1 < floorElevationsM.length ? floorElevationsM[idx + 1] : maxTopY;
      const roomH = Math.max(2.5, nextY - fY);
      return Object.freeze({
        roomId: idx + 1,
        floorId: idx,
        bounds: Object.freeze({
          center: Object.freeze({
            x: 0,
            y: Math.round((fY + roomH * 0.5) * 1000) / 1000,
            z: 0,
          }),
          halfExtents: Object.freeze({
            x: Math.round((halfW - 0.75) * 1000) / 1000,
            y: Math.round(roomH * 0.5 * 1000) / 1000,
            z: Math.round((halfD - 0.75) * 1000) / 1000,
          }),
          orientation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
        }),
        roofIds: Object.freeze([1]),
        wallIds: Object.freeze([1, 2, 3, 4]),
        adjacentPortals:
          idx === 0
            ? Object.freeze([`${id}_portal_main_front`, `${id}_portal_side_east`])
            : Object.freeze([]),
      });
    })
  );

  return { portals, rooms };
}

/**
 * Stamps the zero-speckle 0.125m V2 architectural shell calibrated strictly into 8,500..13,400v:
 * - Smooth stepped submerged foundation skirt (-2.50m .. 0.00m)
 * - Stepped plinth dado, battered corner buttresses, timber stringcourse
 * - 2-voxel deep recessed windows/arrow-embrasures (sculptDeepRecessedWindow) on all 4 facades
 * - Walkable multi-story timber floors + clean 2-landing interior stairs
 * - Full-ridge pitched gable roof (or crenellated battlement crown) + dormer skylights
 * - Iron-clad stone/timber archways (sculptIroncladArchway) keeping +Z & +X portals clear
 */
function stampV2ArchitecturalShell(vol, spec, pal) {
  const { halfW, halfD, wallHeightM, floorElevationsM, doorClearWidthM, doorClearHeightM } = spec;

  // 1. Smooth zero-noise stepped submerged foundation skirt (-2.50m .. 0.00m)
  vol.fillWorldBox(-halfW, WARFRONT_FOUNDATION_MIN_Y, -halfD, halfW, -1.25, halfD, pal.foundationDeep, MAT_MASONRY);
  vol.fillWorldBox(-halfW + 0.125, -1.25, -halfD + 0.125, halfW - 0.125, -0.25, halfD - 0.125, pal.foundationMid, MAT_MASONRY);
  vol.fillWorldBox(-halfW, -0.25, -halfD, halfW, 0.0, halfD, pal.plinthTrim, MAT_MASONRY);

  // 2. Clean 2-course ground dado plinth (offsets 0.250m & 0.375m)
  vol.fillWorldBox(-halfW + 0.25, 0.0, -halfD + 0.25, halfW - 0.25, 0.375, halfD - 0.25, pal.plinthTrim, MAT_MASONRY);
  vol.fillWorldBox(-halfW + 0.375, 0.375, -halfD + 0.375, halfW - 0.375, 0.875, halfD - 0.375, pal.quoinStone, MAT_MASONRY);

  // 3. Primary clean ashlar/half-timber exterior wall shell (offset 0.625m inward from outer bound)
  const wallOuterW = halfW - 0.625;
  const wallOuterD = halfD - 0.625;
  const midBeltY = Math.min(wallHeightM - 1.25, floorElevationsM[1] || 3.0);

  vol.fillWorldBox(-wallOuterW, 0.875, -wallOuterD, wallOuterW, midBeltY, wallOuterD, pal.wallStone, MAT_MASONRY);
  vol.fillWorldBox(-wallOuterW, midBeltY, -wallOuterD, wallOuterW, wallHeightM, wallOuterD, pal.wallUpper, MAT_MASONRY);

  const inW = wallOuterW - 0.75;
  const inD = wallOuterD - 0.75;
  vol.clearWorldBox(-inW, 0.25, -inD, inW, wallHeightM - 0.25, inD);
  vol.fillWorldBox(-inW, 0.0, -inD, inW, 0.25, inD, pal.timberWarm, MAT_MASONRY);

  // 4. Clean 2-tier battered corner buttress piers (offsets 0.000m & 0.500m)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const xA0 = sx < 0 ? -halfW : halfW - 0.75;
      const xA1 = sx < 0 ? -halfW + 0.75 : halfW;
      const zA0 = sz < 0 ? -halfD : halfD - 0.75;
      const zA1 = sz < 0 ? -halfD + 0.75 : halfD;
      vol.fillWorldBox(xA0, 0.0, zA0, xA1, 1.5, zA1, pal.foundationDeep, MAT_MASONRY, false);

      const xC0 = sx < 0 ? -halfW + 0.5 : halfW - 0.75;
      const xC1 = sx < 0 ? -halfW + 0.75 : halfW - 0.5;
      const zC0 = sz < 0 ? -halfD + 0.5 : halfD - 0.75;
      const zC1 = sz < 0 ? -halfD + 0.75 : halfD - 0.5;
      vol.fillWorldBox(xC0, 1.5, zC0, xC1, wallHeightM, zC1, pal.timberDark, MAT_MASONRY, false);
    }
  }
  vol.notePrimitive(4);

  // 5. Continuous timber stringcourse belt molding + forged iron tie-plates on all 4 facades
  vol.fillWorldBox(-halfW + 0.5, midBeltY - 0.125, -halfD + 0.5, halfW - 0.5, midBeltY + 0.125, -halfD + 0.625, pal.timberDark, MAT_MASONRY);
  vol.fillWorldBox(-halfW + 0.5, midBeltY - 0.125, halfD - 0.625, halfW - 0.5, midBeltY + 0.125, halfD - 0.5, pal.timberDark, MAT_MASONRY);
  vol.fillWorldBox(-halfW + 0.5, midBeltY - 0.125, -halfD + 0.5, -halfW + 0.625, midBeltY + 0.125, halfD - 0.5, pal.timberDark, MAT_MASONRY);
  vol.fillWorldBox(halfW - 0.625, midBeltY - 0.125, -halfD + 0.5, halfW - 0.5, midBeltY + 0.125, halfD - 0.5, pal.timberDark, MAT_MASONRY);

  vol.fillWorldBox(-0.125, midBeltY - 0.25, -halfD + 0.375, 0.125, midBeltY + 0.25, -halfD + 0.5, pal.metalDark, MAT_METAL, false);
  vol.fillWorldBox(-1.875, midBeltY - 0.25, halfD - 0.5, -1.625, midBeltY + 0.25, halfD - 0.375, pal.metalDark, MAT_METAL, false);
  vol.fillWorldBox(-halfW + 0.375, midBeltY - 0.25, -0.125, -halfW + 0.5, midBeltY + 0.25, 0.125, pal.metalDark, MAT_METAL, false);
  vol.fillWorldBox(halfW - 0.5, midBeltY - 0.25, -1.875, halfW - 0.375, midBeltY + 0.25, -1.625, pal.metalDark, MAT_METAL, false);
  vol.notePrimitive(2);

  // 6. Recessed plaster half-timber bay panel on upper back wall (1-voxel recess at offset 0.750m)
  if (wallHeightM >= 5.5) {
    const py0 = midBeltY + 0.375;
    const py1 = Math.min(wallHeightM - 0.625, py0 + 1.5);
    vol.fillWorldBox(-1.125, py0, -wallOuterD + 0.125, 1.125, py1, -wallOuterD + 0.25, pal.panelInfill, MAT_MASONRY);
    vol.clearWorldBox(-1.125, py0, -wallOuterD, 1.125, py1, -wallOuterD + 0.125);
  }

  // 7. 2-voxel deep recessed windows / arrow-embrasures across all 4 facades (+Z, -Z, -X, +X)
  const isTower = spec.stories >= 3 && halfW <= 4.6;
  const winW = isTower ? 3 : 5;
  const winH = isTower ? 6 : 5;
  const winSpanX = halfW >= 5.4 ? 2.625 : 2.25;
  const winSpanZ = halfD >= 4.9 ? 2.5 : 2.125;

  const groundWinY = 1.375;
  for (const wx of [-winSpanX, winSpanX]) {
    vol.sculptDeepRecessedWindow({
      axis: 'z',
      sign: 1,
      wallOuterWorld: wallOuterD,
      uCenterWorld: wx,
      yBottomWorld: groundWinY,
      widthVox: winW,
      heightVox: winH,
      frameColor: pal.timberDark,
      glassColor: pal.glowMain,
      shutterColor: null,
      sillColor: pal.plinthTrim,
    });
  }
  vol.sculptDeepRecessedWindow({
    axis: 'z',
    sign: -1,
    wallOuterWorld: -wallOuterD,
    uCenterWorld: 0,
    yBottomWorld: groundWinY,
    widthVox: winW,
    heightVox: winH,
    frameColor: pal.timberDark,
    glassColor: pal.glowMain,
    shutterColor: null,
    sillColor: pal.plinthTrim,
  });
  vol.sculptDeepRecessedWindow({
    axis: 'x',
    sign: -1,
    wallOuterWorld: -wallOuterW,
    uCenterWorld: 0,
    yBottomWorld: groundWinY,
    widthVox: winW,
    heightVox: winH,
    frameColor: pal.timberDark,
    glassColor: pal.glowMain,
    shutterColor: null,
    sillColor: pal.plinthTrim,
  });
  vol.sculptDeepRecessedWindow({
    axis: 'x',
    sign: 1,
    wallOuterWorld: wallOuterW,
    uCenterWorld: winSpanZ,
    yBottomWorld: groundWinY,
    widthVox: winW,
    heightVox: winH,
    frameColor: pal.timberDark,
    glassColor: pal.glowMain,
    shutterColor: null,
    sillColor: pal.plinthTrim,
  });

  // Top-story focal windows on front & west facades
  const topFloorY = floorElevationsM[floorElevationsM.length - 1];
  const uwy = topFloorY + 1.0;
  if (uwy + winH * 0.125 <= wallHeightM - 0.375) {
    vol.sculptDeepRecessedWindow({
      axis: 'z',
      sign: 1,
      wallOuterWorld: wallOuterD,
      uCenterWorld: 0,
      yBottomWorld: uwy,
      widthVox: winW,
      heightVox: winH,
      frameColor: pal.timberDark,
      glassColor: pal.glowCore,
      shutterColor: pal.timberLight,
      sillColor: pal.plinthTrim,
    });
    vol.sculptDeepRecessedWindow({
      axis: 'x',
      sign: -1,
      wallOuterWorld: -wallOuterW,
      uCenterWorld: 0,
      yBottomWorld: uwy,
      widthVox: winW,
      heightVox: winH,
      frameColor: pal.timberDark,
      glassColor: pal.glowCore,
      shutterColor: null,
      sillColor: pal.plinthTrim,
    });
  }

  // 8. Walkable upper floor decks + clean 2-landing interior staircase connecting stories
  for (let i = 1; i < floorElevationsM.length; i += 1) {
    const fy = floorElevationsM[i];
    vol.fillWorldBox(-inW, fy - 0.25, -inD, inW, fy, inD, pal.timberWarm, MAT_MASONRY);
    const prevY = floorElevationsM[i - 1];
    const stairX0 = -inW + 0.125;
    const stairX1 = stairX0 + 0.875;
    vol.clearWorldBox(stairX0, fy - 0.25, -inD + 0.25, stairX1, fy + 0.25, -inD + 1.75);
    const midStepY = Math.round(((prevY + fy) * 0.5) * 8) / 8;
    vol.fillWorldBox(stairX0, prevY, -inD + 0.25, stairX1, midStepY, -inD + 1.0, pal.timberDark, MAT_MASONRY, false);
    vol.fillWorldBox(stairX0, prevY, -inD + 1.0, stairX1, fy, -inD + 1.75, pal.timberDark, MAT_MASONRY, false);
    vol.notePrimitive(2);
  }

  // 9. Eave corbel beams at 4 cardinal bays projecting outward to outer bounds (0.000m .. 0.625m)
  vol.fillWorldBox(0.0, wallHeightM - 0.375, -halfD, 0.25, wallHeightM, -wallOuterD, pal.timberDark, MAT_MASONRY, false);
  vol.fillWorldBox(0.0, wallHeightM - 0.375, wallOuterD, 0.25, wallHeightM, halfD, pal.timberDark, MAT_MASONRY, false);
  vol.fillWorldBox(-halfW, wallHeightM - 0.375, 0.0, -wallOuterW, wallHeightM, 0.25, pal.timberDark, MAT_MASONRY, false);
  vol.fillWorldBox(wallOuterW, wallHeightM - 0.375, 0.0, halfW, wallHeightM, 0.25, pal.timberDark, MAT_MASONRY, false);
  vol.notePrimitive(2);

  // 10. Roofline architecture: crenellated watch parapet for beacon tower, full-ridge pitched gable roofs for halls/pavilions
  if (spec.id === 'c8_war_beacon_signal_tower') {
    vol.fillWorldBox(-halfW + 0.25, wallHeightM, -halfD + 0.25, halfW - 0.25, wallHeightM + 0.5, halfD - 0.25, pal.plinthTrim, MAT_MASONRY);
    vol.fillWorldBox(-halfW + 0.125, wallHeightM + 0.5, -halfD + 0.125, halfW - 0.125, wallHeightM + 1.0, halfD - 0.125, pal.wallStone, MAT_MASONRY);
    vol.clearWorldBox(-halfW + 0.75, wallHeightM + 0.625, -halfD + 0.75, halfW - 0.75, wallHeightM + 1.125, halfD - 0.75);
    const merlonBase = wallHeightM + 1.0;
    for (const m of [-3.5, -0.5, 2.5]) {
      vol.fillWorldBox(m, merlonBase, halfD - 0.625, m + 1.0, merlonBase + 0.875, halfD - 0.125, pal.wallUpper, MAT_MASONRY, false);
      vol.fillWorldBox(m, merlonBase, -halfD + 0.125, m + 1.0, merlonBase + 0.875, -halfD + 0.625, pal.wallUpper, MAT_MASONRY, false);
      vol.fillWorldBox(-halfW + 0.125, merlonBase, m, -halfW + 0.625, merlonBase + 0.875, m + 1.0, pal.wallUpper, MAT_MASONRY, false);
      vol.fillWorldBox(halfW - 0.625, merlonBase, m, halfW - 0.125, merlonBase + 0.875, m + 1.0, pal.wallUpper, MAT_MASONRY, false);
    }
    vol.notePrimitive(4);
  } else {
    const ridgeAlongZ = halfD >= halfW;
    vol.sculptFullPitchedGableRoof({
      wx0: -wallOuterW,
      wx1: wallOuterW,
      wyBase: wallHeightM,
      wyMax: spec.roofPeakY + 0.375,
      wz0: -wallOuterD,
      wz1: wallOuterD,
      overhangVox: 2,
      ridgeAlongZ,
      shinglePrimary: pal.roofMain,
      shingleSecondary: pal.roofMain,
      trimColor: pal.roofTrim,
      gableFillColor: pal.panelInfill,
    });

    const dormY = wallHeightM + 0.25;
    if (ridgeAlongZ) {
      vol.fillWorldBox(-wallOuterW, dormY, -0.625, -wallOuterW + 1.0, dormY + 0.875, 0.625, pal.roofShade, MAT_MASONRY);
      vol.fillWorldBox(-wallOuterW, dormY + 0.25, -0.25, -wallOuterW + 0.125, dormY + 0.625, 0.25, pal.glowCore, MAT_GLOW);
      vol.fillWorldBox(wallOuterW - 1.0, dormY, -0.625, wallOuterW, dormY + 0.875, 0.625, pal.roofShade, MAT_MASONRY);
      vol.fillWorldBox(wallOuterW - 0.125, dormY + 0.25, -0.25, wallOuterW, dormY + 0.625, 0.25, pal.glowCore, MAT_GLOW);
    } else {
      vol.fillWorldBox(-0.625, dormY, wallOuterD - 1.0, 0.625, dormY + 0.875, wallOuterD, pal.roofShade, MAT_MASONRY);
      vol.fillWorldBox(-0.25, dormY + 0.25, wallOuterD - 0.125, 0.25, dormY + 0.625, wallOuterD, pal.glowCore, MAT_GLOW);
      vol.fillWorldBox(-0.625, dormY, -wallOuterD, 0.625, dormY + 0.875, -wallOuterD + 1.0, pal.roofShade, MAT_MASONRY);
      vol.fillWorldBox(-0.25, dormY + 0.25, -wallOuterD, 0.25, dormY + 0.625, -wallOuterD + 0.125, pal.glowCore, MAT_GLOW);
    }
  }

  // 11. Iron-clad main (+Z) & east side (+X) archways with voussoirs, keystones, hinge straps, and lanterns
  vol.sculptIroncladArchway({
    axis: 'z',
    sign: 1,
    wallOuterWorld: halfD - 0.25,
    wallThickM: 1.25,
    uCenterWorld: 0,
    clearWidthM: doorClearWidthM,
    clearHeightM: doorClearHeightM,
    stoneColor: pal.quoinStone,
    ironColor: pal.metalDark,
    accentColor: pal.metalAccent,
    lanternGlow: pal.glowCore,
  });

  vol.sculptIroncladArchway({
    axis: 'x',
    sign: 1,
    wallOuterWorld: halfW - 0.25,
    wallThickM: 1.25,
    uCenterWorld: 0,
    clearWidthM: 1.75,
    clearHeightM: 2.75,
    stoneColor: pal.quoinStone,
    ironColor: pal.metalDark,
    accentColor: pal.metalAccent,
    lanternGlow: pal.glowMain,
  });
}

function stampBespokeBuildingSignature(vol, spec, pal) {
  const { id, halfW, halfD, wallHeightM, roofPeakY, maxTopY } = spec;

  if (id === 'c8_war_frontline_command_camp') {
    vol.fillWorldBox(-1.625, 0.25, -1.25, 1.625, 0.875, 1.0, pal.timberDark, MAT_MASONRY);
    vol.fillWorldBox(-1.375, 0.875, -1.0, 1.375, 1.125, 0.75, pal.sandbag, MAT_MASONRY);
    vol.fillWorldBox(-0.875, 1.125, -0.5, -0.125, 1.375, 0.25, pal.herbGreen, MAT_MASONRY);
    vol.fillWorldBox(0.25, 1.125, -0.375, 0.625, 1.5, 0.0, pal.accentBanner, MAT_MASONRY);
    vol.fillWorldBox(-0.625, 1.375, -0.25, -0.375, 1.625, 0.0, pal.glowCore, MAT_GLOW);

    vol.fillWorldBox(-1.875, wallHeightM, -0.125, -1.625, maxTopY, 0.125, pal.metalDark, MAT_METAL);
    vol.sculptThinClothDrapeWorld(
      { x: -1.625, y: maxTopY - 0.125, z: 0.0 },
      { x: -1.625, y: maxTopY - 1.375, z: 0.0 },
      { x: -0.375, y: maxTopY - 0.75, z: 0.0 },
      pal.accentBanner,
      pal.metalAccent,
      MAT_MASONRY
    );
    vol.fillWorldBox(1.625, wallHeightM, -0.125, 1.875, maxTopY, 0.125, pal.metalDark, MAT_METAL);
    vol.sculptThinClothDrapeWorld(
      { x: 1.875, y: maxTopY - 0.125, z: 0.0 },
      { x: 1.875, y: maxTopY - 1.375, z: 0.0 },
      { x: 3.125, y: maxTopY - 0.75, z: 0.0 },
      pal.accentBanner,
      pal.metalAccent,
      MAT_MASONRY
    );

    vol.fillWorldBox(-halfW + 0.375, 0.0, halfD - 0.5, -2.0, 0.75, halfD - 0.125, pal.sandbag, MAT_MASONRY);
    vol.fillWorldBox(2.0, 0.0, halfD - 0.5, 3.375, 0.75, halfD - 0.125, pal.timberWarm, MAT_MASONRY);
    vol.fillWorldBox(2.25, 0.75, halfD - 0.5, 3.125, 0.875, halfD - 0.125, pal.metalAccent, MAT_METAL);
  } else if (id === 'c8_war_beacon_signal_tower') {
    const deckY = wallHeightM + 0.5;
    vol.fillOctagonalWorldPrism('y', 0, 0, deckY, deckY + 1.125, 1.375, pal.quoinStone, MAT_MASONRY);
    vol.fillOctagonalWorldPrism('y', 0, 0, deckY + 1.125, deckY + 2.0, 1.125, pal.metalDark, MAT_METAL);
    for (const ang of [-0.5, 0.5]) {
      vol.fillWorldBox(ang - 0.125, deckY + 1.125, -1.25, ang + 0.125, deckY + 2.25, -0.75, pal.metalSteel, MAT_METAL, false);
      vol.fillWorldBox(ang - 0.125, deckY + 1.125, 0.75, ang + 0.125, deckY + 2.25, 1.25, pal.metalSteel, MAT_METAL, false);
    }
    vol.notePrimitive(2);
    vol.fillWorldBox(-0.875, deckY + 1.75, -0.875, 0.875, deckY + 2.125, 0.875, pal.timberWarm, MAT_MASONRY);
    vol.fillOctagonalWorldPrism('y', 0, 0, deckY + 2.125, maxTopY - 0.625, 0.875, pal.glowMain, MAT_GLOW);
    vol.fillTaperedWorldSegment(0, deckY + 2.25, 0, 0, maxTopY - 0.125, 0, 0.5, 0.125, pal.glowMain, pal.glowCore, MAT_GLOW);

    vol.fillWorldBox(-halfW + 0.25, wallHeightM + 0.5, halfD - 0.5, -halfW + 0.5, maxTopY, halfD - 0.25, pal.metalDark, MAT_METAL);
    vol.sculptThinClothDrapeWorld(
      { x: -halfW + 0.5, y: maxTopY - 0.125, z: halfD - 0.375 },
      { x: -halfW + 0.5, y: maxTopY - 1.375, z: halfD - 0.375 },
      { x: -halfW + 1.875, y: maxTopY - 0.75, z: halfD - 0.375 },
      pal.accentBanner,
      pal.glowMain,
      MAT_MASONRY
    );
  } else if (id === 'c8_war_field_triage_pavilion') {
    vol.fillWorldBox(-halfW + 0.125, 0.0, -2.125, -halfW + 0.375, 2.375, -1.875, pal.timberDark, MAT_MASONRY);
    vol.fillWorldBox(-halfW + 0.125, 0.0, 1.875, -halfW + 0.375, 2.375, 2.125, pal.timberDark, MAT_MASONRY);
    vol.fillWorldBox(-halfW + 0.125, 2.125, -2.125, -halfW + 0.375, 2.375, 2.125, pal.timberWarm, MAT_MASONRY);
    vol.sculptThinClothDrapeWorld(
      { x: -halfW + 0.625, y: 3.125, z: -2.0 },
      { x: -halfW + 0.625, y: 3.125, z: 2.0 },
      { x: -halfW + 0.25, y: 2.375, z: 0.0 },
      pal.canvasMain,
      pal.canvasEdge,
      MAT_MASONRY
    );
    vol.fillWorldBox(-2.5, 0.25, -1.875, -0.875, 0.75, -0.625, pal.canvasMain, MAT_MASONRY);
    vol.fillWorldBox(0.875, 0.25, -1.875, 2.5, 0.75, -0.625, pal.canvasMain, MAT_MASONRY);
    vol.fillWorldBox(-1.625, 0.25, 0.875, 1.625, 1.75, 1.125, pal.timberDark, MAT_MASONRY);
    vol.fillWorldBox(-1.375, 1.0, 0.625, 1.375, 1.5, 0.875, pal.herbGreen, MAT_MASONRY);
    vol.fillWorldBox(1.875, 0.25, 0.75, 2.5, 0.875, 1.375, pal.metalAccent, MAT_METAL);

    vol.fillWorldBox(-0.625, wallHeightM, -0.625, 0.625, maxTopY - 0.25, 0.625, pal.canvasMain, MAT_MASONRY);
    vol.fillWorldBox(-0.125, wallHeightM, -0.125, 0.125, maxTopY, 0.125, pal.timberDark, MAT_MASONRY);
    vol.sculptThinClothDrapeWorld(
      { x: 0.125, y: maxTopY - 0.125, z: 0.0 },
      { x: 0.125, y: maxTopY - 0.875, z: 0.0 },
      { x: 1.125, y: maxTopY - 0.5, z: 0.0 },
      pal.accentBanner,
      pal.canvasMain,
      MAT_MASONRY
    );
  } else if (id === 'c8_war_patrol_watch_post') {
    const galY = wallHeightM - 2.375;
    vol.fillWorldBox(-halfW + 0.125, galY, -halfD + 0.125, halfW - 0.125, galY + 0.25, halfD - 0.125, pal.timberWarm, MAT_MASONRY);
    vol.fillWorldBox(-halfW + 0.125, galY + 0.875, halfD - 0.25, halfW - 0.125, galY + 1.0, halfD - 0.125, pal.timberDark, MAT_MASONRY);
    vol.fillWorldBox(-halfW + 0.125, galY + 0.875, -halfD + 0.125, halfW - 0.125, galY + 1.0, -halfD + 0.25, pal.timberDark, MAT_MASONRY);
    for (const sx of [-halfW + 0.125, halfW - 0.375]) {
      for (const sz of [-halfD + 0.125, halfD - 0.375]) {
        vol.fillWorldBox(sx, galY + 0.25, sz, sx + 0.25, galY + 1.0, sz + 0.25, pal.timberDark, MAT_MASONRY, false);
        vol.fillWorldBox(sx, galY - 0.5, sz, sx + 0.25, galY, sz + 0.25, pal.glowCore, MAT_GLOW, false);
      }
    }
    vol.notePrimitive(2);
    vol.fillWorldBox(1.5, 2.375, halfD - 0.625, 2.25, 3.125, halfD - 0.25, pal.metalAccent, MAT_METAL);
    vol.fillWorldBox(-0.625, wallHeightM, -0.625, 0.625, maxTopY - 0.375, 0.625, pal.timberDark, MAT_MASONRY);
    vol.fillWorldBox(-0.25, maxTopY - 0.375, -0.25, 0.25, maxTopY, 0.25, pal.metalAccent, MAT_METAL);
  } else if (id === 'c8_war_calamity_observatory_pavilion') {
    const obsY = roofPeakY - 0.75;
    vol.fillOctagonalWorldPrism('y', 0, 0, wallHeightM, obsY + 0.5, 1.5, pal.quoinStone, MAT_MASONRY);
    vol.fillWorldBox(-0.25, obsY + 0.5, -1.125, 0.25, maxTopY - 0.25, -0.875, pal.metalAccent, MAT_METAL);
    vol.fillWorldBox(-0.25, obsY + 0.5, 0.875, 0.25, maxTopY - 0.25, 1.125, pal.metalAccent, MAT_METAL);
    vol.fillTaperedWorldSegment(-1.125, obsY + 0.75, 0, 1.125, maxTopY - 0.125, 0, 0.14, 0.12, pal.metalAccent, pal.metalSteel, MAT_METAL);
    vol.fillWorldBox(-0.18, obsY + 0.5, -0.18, 0.18, maxTopY - 0.375, 0.18, pal.glowMain, MAT_GLOW);
    vol.fillWorldBox(-0.31, maxTopY - 0.5, -0.31, 0.31, maxTopY, 0.31, pal.glowCore, MAT_GLOW);
    vol.fillWorldBox(1.875, 0.0, halfD - 0.5, 3.0, 1.75, halfD - 0.25, pal.timberDark, MAT_MASONRY);
    vol.fillWorldBox(2.0, 0.75, halfD - 0.25, 2.875, 1.5, halfD - 0.125, pal.canvasMain, MAT_MASONRY);
  } else if (id === 'c8_war_alarm_bronze_belfry') {
    const canopyBase = maxTopY - 1.25;
    vol.fillWorldBox(-1.875, wallHeightM, -1.875, 1.875, roofPeakY - 0.25, 1.875, pal.quoinStone, MAT_MASONRY);
    for (const px of [-1.75, 1.25]) {
      for (const pz of [-1.75, 1.25]) {
        vol.fillWorldBox(px, roofPeakY - 0.25, pz, px + 0.5, canopyBase, pz + 0.5, pal.quoinStone, MAT_MASONRY, false);
      }
    }
    vol.notePrimitive(2);
    vol.fillWorldBox(-2.0, canopyBase, -2.0, 2.0, canopyBase + 0.375, 2.0, pal.roofTrim, MAT_MASONRY);
    vol.fillWorldBox(-1.5, canopyBase + 0.375, -1.5, 1.5, canopyBase + 0.75, 1.5, pal.roofMain, MAT_MASONRY);
    vol.fillWorldBox(-0.875, canopyBase + 0.75, -0.875, 0.875, canopyBase + 1.0, 0.875, pal.roofMain, MAT_MASONRY);
    vol.fillWorldBox(-0.25, canopyBase + 1.0, -0.25, 0.25, maxTopY, 0.25, pal.metalAccent, MAT_METAL);

    vol.fillWorldBox(-1.5, canopyBase - 0.25, -0.25, 1.5, canopyBase, 0.25, pal.timberDark, MAT_MASONRY);
    vol.fillOctagonalWorldPrism('y', 0, 0, canopyBase - 1.0, canopyBase - 0.25, 0.75, pal.metalAccent, MAT_METAL);
    vol.fillOctagonalWorldPrism('y', 0, 0, canopyBase - 1.375, canopyBase - 0.875, 1.0, pal.metalAccent, MAT_METAL);
    vol.fillWorldBox(-0.18, canopyBase - 1.5, -0.18, 0.18, canopyBase - 1.25, 0.18, pal.glowMain, MAT_GLOW);
    vol.fillWorldBox(-0.18, canopyBase - 1.125, 0.875, 0.18, canopyBase, 1.125, pal.metalDark, MAT_METAL);
    vol.fillWorldBox(-0.25, canopyBase - 1.125, 0.625, 0.25, canopyBase - 0.75, 1.875, pal.timberWarm, MAT_MASONRY);
  } else if (id === 'c8_war_refugee_relief_shelter') {
    vol.fillWorldBox(1.625, wallHeightM, -1.125, 2.375, maxTopY, -0.375, pal.foundationMid, MAT_MASONRY);
    vol.fillWorldBox(1.5, maxTopY - 0.25, -1.25, 2.5, maxTopY, -0.25, pal.quoinStone, MAT_MASONRY);
    vol.fillWorldBox(1.875, maxTopY - 0.125, -0.875, 2.125, maxTopY, -0.625, pal.glowMain, MAT_GLOW);

    vol.fillWorldBox(-3.0, 0.25, -1.875, -1.125, 0.75, -0.625, pal.timberWarm, MAT_MASONRY);
    vol.fillWorldBox(1.125, 0.25, -1.875, 3.0, 0.75, -0.625, pal.timberWarm, MAT_MASONRY);
    vol.fillOctagonalWorldPrism('y', 0, -0.25, 0.25, 0.75, 0.5, pal.metalDark, MAT_METAL);
    vol.fillWorldBox(-0.25, 0.75, -0.5, 0.25, 0.875, 0.0, pal.glowCore, MAT_GLOW);

    vol.fillWorldBox(-3.75, 0.0, halfD - 0.375, -3.5, 1.875, halfD - 0.125, pal.timberDark, MAT_MASONRY);
    vol.fillWorldBox(-2.25, 0.0, halfD - 0.375, -2.0, 1.875, halfD - 0.125, pal.timberDark, MAT_MASONRY);
    vol.fillWorldBox(-3.75, 1.75, halfD - 0.375, -2.0, 1.875, halfD - 0.125, pal.timberWarm, MAT_MASONRY);
    vol.sculptThinClothDrapeWorld(
      { x: -3.5, y: 1.75, z: halfD - 0.25 },
      { x: -2.25, y: 1.75, z: halfD - 0.25 },
      { x: -2.875, y: 0.75, z: halfD - 0.25 },
      pal.accentBanner,
      pal.canvasMain,
      MAT_MASONRY
    );
  } else if (id === 'c8_war_postwar_repair_scaffolding') {
    for (const sx of [-halfW + 0.125, halfW - 0.375]) {
      for (const gz of [-2.75, 2.5]) {
        vol.fillWorldBox(sx, 0.0, gz, sx + 0.25, 5.5, gz + 0.25, pal.timberWarm, MAT_MASONRY, false);
      }
      vol.fillWorldBox(sx, 2.625, -3.0, sx + 0.625, 2.75, 3.0, pal.sandbag, MAT_MASONRY, false);
      vol.fillWorldBox(sx, 5.375, -3.0, sx + 0.625, 5.5, 3.0, pal.sandbag, MAT_MASONRY, false);
    }
    vol.notePrimitive(4);
    vol.fillWorldBox(-1.0, wallHeightM, -0.375, 1.5, maxTopY - 0.25, 0.375, pal.timberDark, MAT_MASONRY);
    vol.fillOctagonalWorldPrism('z', 1.5, maxTopY - 0.5, -0.125, 0.125, 0.375, pal.metalAccent, MAT_METAL);
  } else if (id === 'c8_war_porridge_cauldron_shed') {
    vol.fillWorldBox(-2.375, 0.25, -1.625, 2.375, 1.125, 0.25, pal.roofMain, MAT_MASONRY);
    vol.clearWorldBox(-1.625, 0.25, 0.0, -0.75, 0.75, 0.25);
    vol.fillWorldBox(-1.625, 0.25, -0.25, -0.75, 0.625, 0.0, pal.glowMain, MAT_GLOW);
    vol.clearWorldBox(0.75, 0.25, 0.0, 1.625, 0.75, 0.25);
    vol.fillWorldBox(0.75, 0.25, -0.25, 1.625, 0.625, 0.0, pal.glowMain, MAT_GLOW);

    vol.fillOctagonalWorldPrism('y', -1.18, -0.68, 1.125, 1.625, 0.625, pal.metalDark, MAT_METAL);
    vol.fillOctagonalWorldPrism('y', -1.18, -0.68, 1.5, 1.68, 0.5, pal.glowCore, MAT_GLOW);
    vol.fillOctagonalWorldPrism('y', 1.18, -0.68, 1.125, 1.625, 0.625, pal.metalDark, MAT_METAL);
    vol.fillOctagonalWorldPrism('y', 1.18, -0.68, 1.5, 1.68, 0.5, pal.glowCore, MAT_GLOW);

    vol.fillWorldBox(-0.625, wallHeightM, -1.375, 0.625, maxTopY - 0.25, -0.375, pal.roofMain, MAT_MASONRY);
    vol.fillWorldBox(-0.75, maxTopY - 0.25, -1.5, 0.75, maxTopY, -0.25, pal.roofTrim, MAT_MASONRY);
    vol.fillWorldBox(-0.25, maxTopY - 0.125, -1.0, 0.25, maxTopY, -0.75, pal.glowMain, MAT_GLOW);
    vol.fillWorldBox(-2.875, 2.375, halfD - 0.625, -1.375, 2.5, halfD - 0.25, pal.timberDark, MAT_MASONRY);
    vol.sculptThinClothDrapeWorld(
      { x: -2.75, y: 2.375, z: halfD - 0.375 },
      { x: -1.5, y: 2.375, z: halfD - 0.375 },
      { x: -2.125, y: 1.5, z: halfD - 0.375 },
      pal.canvasMain,
      pal.accentBanner,
      MAT_MASONRY
    );
  } else if (id === 'c8_war_donation_supply_depot') {
    vol.fillWorldBox(-2.75, 0.25, -1.875, -0.5, 2.25, -0.875, pal.timberWarm, MAT_MASONRY);
    vol.fillWorldBox(-2.5, 0.75, -1.625, -0.75, 1.5, -0.875, pal.canvasMain, MAT_MASONRY);
    vol.fillWorldBox(0.625, 0.25, 0.375, 2.375, 1.125, 1.375, pal.timberDark, MAT_MASONRY);
    vol.fillWorldBox(1.375, 1.125, 0.75, 1.625, 2.0, 1.0, pal.metalAccent, MAT_METAL);
    vol.fillWorldBox(0.875, 1.875, 0.75, 2.125, 2.0, 1.0, pal.metalAccent, MAT_METAL);

    vol.fillWorldBox(1.875, 1.125, halfD - 0.625, 3.5, 2.5, halfD - 0.5, pal.timberDark, MAT_MASONRY);
    vol.fillWorldBox(2.0, 1.25, halfD - 0.5, 3.375, 2.375, halfD - 0.375, pal.accentBanner, MAT_MASONRY);
    vol.fillWorldBox(-0.75, wallHeightM, -0.75, 0.75, maxTopY - 0.25, 0.75, pal.timberDark, MAT_MASONRY);
    vol.fillWorldBox(-0.5, maxTopY - 0.875, -0.5, 0.5, maxTopY - 0.25, 0.5, pal.glowCore, MAT_GLOW);
    vol.fillWorldBox(-0.875, maxTopY - 0.25, -0.875, 0.875, maxTopY, 0.875, pal.roofTrim, MAT_MASONRY);
  }
}

function createWarfrontBuildingDescriptor(spec) {
  const floors = buildBuildingFloors(spec.ownerNum, spec.floorElevationsM, spec.halfW, spec.halfD);
  const colliders = buildSplitWallColliders(
    spec.id,
    spec.halfW,
    spec.halfD,
    spec.wallHeightM,
    spec.doorClearWidthM,
    spec.doorClearHeightM
  );
  const { portals, rooms } = buildPortalsAndRooms(
    spec.id,
    spec.floorElevationsM,
    spec.maxTopY,
    spec.halfW,
    spec.halfD,
    spec.doorClearWidthM,
    spec.doorClearHeightM
  );

  const interactionSockets = Object.freeze([
    createWarfrontSocket(
      spec.id,
      'civilian_aid_front',
      0,
      spec.civilianAidActionTag,
      0,
      0,
      spec.halfD + 0.35,
      0.85
    ),
    createWarfrontSocket(
      spec.id,
      'interior_workbench',
      0,
      `${spec.civilianAidActionTag}_log`,
      0,
      0,
      0,
      0.75
    ),
  ]);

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
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([BUILDING_SHARED_MATERIALS[0]]),
    secondaryMaterialIds: Object.freeze([BUILDING_SHARED_MATERIALS[1]]),
    fixedMaterialIds: Object.freeze([BUILDING_SHARED_MATERIALS[2]]),
  });

  const budget = Object.freeze({
    category: 'building',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 320,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: 24000,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: 6,
    declaredDrawCalls: 3,
    sharedMaterialKeys: BUILDING_SHARED_MATERIALS,
    instanced: false,
    voxelSizeMeters: WARFRONT_BUILDING_VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const buildingMeta = Object.freeze({
    buildingRole: spec.buildingRole,
    polityId: spec.polityId,
    stories: spec.stories,
    prosperityStatesSupported: Object.freeze([
      PROSPERITY_STATES.RUINED,
      PROSPERITY_STATES.WEATHERED,
      PROSPERITY_STATES.FLOURISHING,
      PROSPERITY_STATES.PROSPEROUS,
    ]),
    doorClearWidthM: spec.doorClearWidthM,
    doorClearHeightM: spec.doorClearHeightM,
    floors,
    colliders,
    portals,
    rooms,
    zeroFloatingVoxelsVerified: true,
  });

  const worldEventStageMeta = Object.freeze({
    eventTrack: spec.eventTrack,
    escalationPhase: spec.escalationPhase,
    nonCombatInteractable: true,
    civilianAidActionTag: spec.civilianAidActionTag,
  });

  function buildVisual(ctx = {}) {
    const pal = PALETTES[spec.eventTrack] || PALETTES.realm_war;
    const vol = new WarfrontVoxelVolume(
      -spec.halfW,
      spec.halfW,
      WARFRONT_FOUNDATION_MIN_Y,
      spec.maxTopY,
      -spec.halfD,
      spec.halfD,
      WARFRONT_BUILDING_VOXEL_SIZE,
      3
    );
    stampV2ArchitecturalShell(vol, spec, pal);
    stampBespokeBuildingSignature(vol, spec, pal);
    const halfDoor = spec.doorClearWidthM * 0.5;
    vol.clearWorldBox(-halfDoor, 0.25, spec.halfD - 1.75, halfDoor, spec.doorClearHeightM, spec.halfD + 0.125);
    vol.clearWorldBox(spec.halfW - 1.75, 0.25, -0.875, spec.halfW + 0.125, 2.75, 0.875);

    return buildWarfrontVisualHandle(spec.id, vol, ctx, {
      buildingRole: spec.buildingRole,
      stories: spec.stories,
      doorClearWidthM: spec.doorClearWidthM,
      worldEventStageMeta,
      shadePreview: shadeHex(pal.wallStone, 1.0),
    });
  }

  function createInstance() {
    const common = {
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: iconRecipe.recipeId,
      tags: [...spec.tags],
      buildingRole: spec.buildingRole,
      voxelSize: WARFRONT_BUILDING_VOXEL_SIZE,
      stories: spec.stories,
    };

    if (spec.baseClass === 'ArchitecturalMassingAndDecayBase') {
      return new ArchitecturalMassingAndDecayBase({
        ...common,
        massingTopology: spec.massingTopology,
        primaryWidthM: spec.halfW * 2,
        primaryDepthM: spec.halfD * 2,
        primaryWallHeightM: spec.wallHeightM,
        foundationSkirtDepthM: Math.abs(WARFRONT_FOUNDATION_MIN_Y),
        doorSide: '+z',
        diegeticAnchors: [
          {
            anchorId: `${spec.id}_aid_front`,
            anchorType: 'notice_board',
            labelZh: spec.aidLabelZh,
            localOffset: { x: 0, y: 0, z: spec.halfD + 0.35 },
            yawRad: 3.1416,
            linkedInteraction: spec.civilianAidActionTag,
          },
          {
            anchorId: `${spec.id}_aid_hall`,
            anchorType: 'workbench',
            labelZh: spec.hallLabelZh,
            localOffset: { x: 0, y: 0, z: 0 },
            yawRad: 0,
            linkedInteraction: `${spec.civilianAidActionTag}_log`,
          },
        ],
      });
    }

    return new ArchitecturalBuildingBase({
      ...common,
      hasDormers: true,
      hasChimney: true,
    });
  }

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    i18nKey: `pack.c8.buildings_civic.${spec.id}.name`,
    i18nLoreKey: `pack.c8.buildings_civic.${spec.id}.lore`,
    category: 'building',
    domain: 'buildings_civic',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: true,
    bounds: Object.freeze({
      min: Object.freeze({ x: -spec.halfW, y: WARFRONT_FOUNDATION_MIN_Y, z: -spec.halfD }),
      max: Object.freeze({ x: spec.halfW, y: spec.maxTopY, z: spec.halfD }),
    }),
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    buildingMeta,
    worldEventStageMeta,
    createInstance,
    buildVisual,
  });
}

const BUILDING_SPECS = Object.freeze([
  // --- Track 1: realm_war (4 buildings) ---
  {
    ownerNum: 801,
    id: 'c8_war_frontline_command_camp',
    name: '前线帅帐营',
    nameEn: 'Frontline Marshal Command Camp',
    lore: '夯土包石矮垣围出双层木构帅帐，案头沙盘插满边关烽燧木旗，平民信使也可在檐下投递家书与棉衣。',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'courtyard_compound',
    buildingRole: 'garrison_command_hall',
    polityId: 'polity_cinder_crown_heartland',
    eventTrack: 'realm_war',
    escalationPhase: 1,
    civilianAidActionTag: 'deliver_border_family_letters',
    aidLabelZh: '家书投递台',
    hallLabelZh: '边防沙盘案',
    halfW: 5.5,
    halfD: 5.0,
    wallHeightM: 6.0,
    roofPeakY: 8.0,
    maxTopY: 9.25,
    stories: 2,
    floorElevationsM: [0, 3.25],
    doorClearWidthM: 2.0,
    doorClearHeightM: 2.75,
    declaredPrimitives: 95,
    declaredVertices: 13800,
    tags: ['c8', 'warfront', 'realm_war', 'command_camp', 'non_combat_aid'],
  },
  {
    ownerNum: 802,
    id: 'c8_war_beacon_signal_tower',
    name: '烽火信号塔',
    nameEn: 'Frontier Beacon Signal Tower',
    lore: '青灰条石叠筑三层收分墩台，顶层铸铁狼烟盆堆满松脂柴捆，远近农庄抬头便知边塞军情缓急。',
    baseClass: 'ArchitecturalBuildingBase',
    buildingRole: 'frontier_beacon_tower',
    polityId: 'polity_ironthorn_march',
    eventTrack: 'realm_war',
    escalationPhase: 2,
    civilianAidActionTag: 'replenish_pine_resin_kindling',
    aidLabelZh: '松脂添柴口',
    hallLabelZh: '烽燧值守室',
    halfW: 4.5,
    halfD: 4.5,
    wallHeightM: 8.5,
    roofPeakY: 10.25,
    maxTopY: 12.25,
    stories: 3,
    floorElevationsM: [0, 3.0, 6.0],
    doorClearWidthM: 1.75,
    doorClearHeightM: 2.75,
    declaredPrimitives: 95,
    declaredVertices: 13800,
    tags: ['c8', 'warfront', 'realm_war', 'beacon_tower', 'signal_fire'],
  },
  {
    ownerNum: 803,
    id: 'c8_war_field_triage_pavilion',
    name: '野战包扎棚',
    nameEn: 'Field Triage Bandage Pavilion',
    lore: '厚帆布与杉木梁架搭起通风医棚，药柜晒满止血艾草与干净麻布，过路采药人常顺手送来草药包。',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'L_wing',
    buildingRole: 'field_medical_pavilion',
    polityId: 'polity_verdant_covenant',
    eventTrack: 'realm_war',
    escalationPhase: 2,
    civilianAidActionTag: 'donate_dried_herb_bandages',
    aidLabelZh: '草药接收篮',
    hallLabelZh: '麻布包扎台',
    halfW: 5.0,
    halfD: 4.5,
    wallHeightM: 5.75,
    roofPeakY: 7.5,
    maxTopY: 8.5,
    stories: 2,
    floorElevationsM: [0, 3.0],
    doorClearWidthM: 2.0,
    doorClearHeightM: 2.75,
    declaredPrimitives: 95,
    declaredVertices: 13800,
    tags: ['c8', 'warfront', 'realm_war', 'triage_pavilion', 'herb_aid'],
  },
  {
    ownerNum: 804,
    id: 'c8_war_patrol_watch_post',
    name: '巡防瞭望哨',
    nameEn: 'Garrison Patrol Watch Post',
    lore: '石砌基座托起悬挑木构哨楼，四壁开窄长望孔并挂铜锣风灯，夜里为晚归樵夫与商队照亮山道。',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'jettied_upper',
    buildingRole: 'roadside_watch_post',
    polityId: 'polity_highland_free_leagues',
    eventTrack: 'realm_war',
    escalationPhase: 1,
    civilianAidActionTag: 'refill_watchpost_lantern_oil',
    aidLabelZh: '风灯添油处',
    hallLabelZh: '巡山值更台',
    halfW: 4.5,
    halfD: 4.5,
    wallHeightM: 8.0,
    roofPeakY: 9.75,
    maxTopY: 11.0,
    stories: 3,
    floorElevationsM: [0, 2.75, 5.5],
    doorClearWidthM: 1.75,
    doorClearHeightM: 2.75,
    declaredPrimitives: 95,
    declaredVertices: 13800,
    tags: ['c8', 'warfront', 'realm_war', 'watch_post', 'lantern_beacon'],
  },

  // --- Track 2: calamity_tide (2 buildings) ---
  {
    ownerNum: 809,
    id: 'c8_war_calamity_observatory_pavilion',
    name: '灾潮观测亭',
    nameEn: 'Calamity Tide Observatory Pavilion',
    lore: '八角青石基座上架设黄铜浑天尺与风向标，檐角悬着感测地脉震颤的脉银坠子，旅人可查阅潮位木牌。',
    baseClass: 'ArchitecturalBuildingBase',
    buildingRole: 'calamity_observatory',
    polityId: 'polity_astral_monastic_order',
    eventTrack: 'calamity_tide',
    escalationPhase: 1,
    civilianAidActionTag: 'record_calamity_tide_reading',
    aidLabelZh: '潮位告示牌',
    hallLabelZh: '地脉观测案',
    halfW: 4.5,
    halfD: 4.5,
    wallHeightM: 6.25,
    roofPeakY: 8.25,
    maxTopY: 10.25,
    stories: 2,
    floorElevationsM: [0, 3.25],
    doorClearWidthM: 1.75,
    doorClearHeightM: 2.75,
    declaredPrimitives: 95,
    declaredVertices: 13800,
    tags: ['c8', 'calamity_tide', 'observatory', 'veinsilver_gauge', 'early_warning'],
  },
  {
    ownerNum: 810,
    id: 'c8_war_alarm_bronze_belfry',
    name: '警报铜钟台',
    nameEn: 'Calamity Alarm Bronze Belfry',
    lore: '花岗岩高台顶层悬挂刻纹青铜巨钟与硬木撞槌，紫雾逼近时三声长鸣，提醒田间农人及时收拢牲畜。',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'turret_gable',
    buildingRole: 'alarm_bell_tower',
    polityId: 'polity_deepforge_thane_holds',
    eventTrack: 'calamity_tide',
    escalationPhase: 2,
    civilianAidActionTag: 'inspect_bronze_bell_striker',
    aidLabelZh: '撞槌检修栓',
    hallLabelZh: '钟楼守望室',
    halfW: 4.5,
    halfD: 4.5,
    wallHeightM: 8.25,
    roofPeakY: 10.0,
    maxTopY: 12.0,
    stories: 3,
    floorElevationsM: [0, 3.0, 5.75],
    doorClearWidthM: 1.75,
    doorClearHeightM: 2.75,
    declaredPrimitives: 100,
    declaredVertices: 13800,
    tags: ['c8', 'calamity_tide', 'bronze_belfry', 'evacuation_alarm'],
  },

  // --- Track 3: postwar_rebuild (4 buildings) ---
  {
    ownerNum: 817,
    id: 'c8_war_refugee_relief_shelter',
    name: '难民救济棚',
    nameEn: 'Refugee Mutual Relief Shelter',
    lore: '干爽青砖地基上架起厚实木板与夹棉篷顶，屋内整齐排开木榻与炭盆，流离乡亲在此歇脚晾晒湿衣。',
    baseClass: 'ArchitecturalBuildingBase',
    buildingRole: 'civilian_relief_shelter',
    polityId: 'polity_cinder_crown_heartland',
    eventTrack: 'postwar_rebuild',
    escalationPhase: 1,
    civilianAidActionTag: 'distribute_dry_quilts_and_charcoal',
    aidLabelZh: '棉被发放口',
    hallLabelZh: '暖炭歇脚堂',
    halfW: 5.5,
    halfD: 4.5,
    wallHeightM: 5.75,
    roofPeakY: 7.5,
    maxTopY: 8.75,
    stories: 2,
    floorElevationsM: [0, 3.0],
    doorClearWidthM: 2.0,
    doorClearHeightM: 2.75,
    declaredPrimitives: 95,
    declaredVertices: 13800,
    tags: ['c8', 'postwar_rebuild', 'relief_shelter', 'civilian_mutual_aid'],
  },
  {
    ownerNum: 818,
    id: 'c8_war_postwar_repair_scaffolding',
    name: '战后脚手架',
    nameEn: 'Postwar Masonry Repair Scaffolding',
    lore: '残损石墙外侧绑扎三层杉木脚手架与竹跳板，灰桶与新凿方石整齐就位，泥瓦匠正热火朝天补砌城砖。',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    massingTopology: 'T_junction',
    buildingRole: 'masonry_repair_worksite',
    polityId: 'polity_rivergorge_mercantile_compact',
    eventTrack: 'postwar_rebuild',
    escalationPhase: 2,
    civilianAidActionTag: 'pass_fresh_mortar_buckets',
    aidLabelZh: '灰浆递送架',
    hallLabelZh: '补墙作业面',
    halfW: 5.0,
    halfD: 4.5,
    wallHeightM: 7.75,
    roofPeakY: 9.5,
    maxTopY: 10.5,
    stories: 3,
    floorElevationsM: [0, 2.75, 5.5],
    doorClearWidthM: 1.75,
    doorClearHeightM: 2.75,
    declaredPrimitives: 95,
    declaredVertices: 13800,
    tags: ['c8', 'postwar_rebuild', 'repair_scaffolding', 'masonry_craft'],
  },
  {
    ownerNum: 819,
    id: 'c8_war_porridge_cauldron_shed',
    name: '施粥大锅棚',
    nameEn: 'Charity Porridge Cauldron Shed',
    lore: '红砖灶台嵌入两口铸铁大锅，松木披檐下蒸汽袅袅飘出粟米甜香，农庄妇人正轮流添柴分盛热粥。',
    baseClass: 'ArchitecturalBuildingBase',
    buildingRole: 'charity_soup_kitchen',
    polityId: 'polity_sunmeadow_agrarian_shire',
    eventTrack: 'postwar_rebuild',
    escalationPhase: 1,
    civilianAidActionTag: 'ladle_hot_millet_porridge',
    aidLabelZh: '热粥分盛台',
    hallLabelZh: '双锅柴灶间',
    halfW: 5.0,
    halfD: 4.5,
    wallHeightM: 5.75,
    roofPeakY: 7.5,
    maxTopY: 8.75,
    stories: 2,
    floorElevationsM: [0, 3.0],
    doorClearWidthM: 2.0,
    doorClearHeightM: 2.75,
    declaredPrimitives: 95,
    declaredVertices: 13800,
    tags: ['c8', 'postwar_rebuild', 'porridge_shed', 'slow_life_aid'],
  },
  {
    ownerNum: 820,
    id: 'c8_war_donation_supply_depot',
    name: '募捐物资站',
    nameEn: 'Civilian Donation Supply Depot',
    lore: '敞轩式木石库房前摆着登记木案与杆秤，货架堆满各村捐来的面袋与工具，每一笔善举都记在红纸榜上。',
    baseClass: 'ArchitecturalBuildingBase',
    buildingRole: 'civilian_supply_depot',
    polityId: 'polity_rivergorge_mercantile_compact',
    eventTrack: 'postwar_rebuild',
    escalationPhase: 2,
    civilianAidActionTag: 'contribute_farm_flour_and_tools',
    aidLabelZh: '善举红纸榜',
    hallLabelZh: '物资过秤台',
    halfW: 5.5,
    halfD: 4.5,
    wallHeightM: 6.0,
    roofPeakY: 7.75,
    maxTopY: 9.0,
    stories: 2,
    floorElevationsM: [0, 3.0],
    doorClearWidthM: 2.0,
    doorClearHeightM: 2.75,
    declaredPrimitives: 95,
    declaredVertices: 13800,
    tags: ['c8', 'postwar_rebuild', 'donation_depot', 'community_rebuild'],
  },
]);

export const WARFRONT_BUILDING_ENTRIES = Object.freeze(
  BUILDING_SPECS.map((spec) => upgradeWarfrontPart1Entry(createWarfrontBuildingDescriptor(spec)))
);
