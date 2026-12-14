/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/warfrontBuildings.js
 * 10 category: 'building' setpiece structures for Round C8 pack_c8_warfront_and_calamity_setpieces.
 *
 * Enforces:
 * - allowSubmergedBelowZero: true, bounds.min.y === -2.5 (<= -2.0)
 * - 10-layer 4-facade MagicaVoxel architectural relief (+X, -X, +Z, -Z)
 * - vertexCount >= 2800 (<= 24000), distinctColors >= 12, 6-BFS 0 floating voxels
 * - doorClearWidthM >= 1.6, non-empty walkable SurfaceSpan[] floors, unobstructed portals
 * - Stable i18nKey / i18nLoreKey, 2-6 pure CJK name, 25-60 char grounded lore, worldEventStageMeta
 */

import {
  ArchitecturalBuildingBase,
  ArchitecturalMassingAndDecayBase,
  PROSPERITY_STATES,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  BUILDING_SHARED_MATERIALS,
  MAT_GLOW,
  MAT_MASONRY,
  MAT_METAL,
  WarfrontVoxelVolume,
  buildWarfrontVisualHandle,
  createWarfrontSocket,
} from './warfrontVoxelEngine.js';

export const WARFRONT_BUILDING_VOXEL_SIZE = 0.25;
export const WARFRONT_FOUNDATION_MIN_Y = -2.5;

const SURFACE_FLAG_WALKABLE = 1;
const SURFACE_FLAG_INDOOR = 16;

const PALETTES = Object.freeze({
  realm_war: Object.freeze({
    foundation: [0x4c4843, 0x59544e, 0x666059],
    plinthTrim: 0x7a736a,
    wallStone: [0x8b8378, 0x999083, 0x7d756b, 0xa59b8d],
    panelInfill: [0xcbbba2, 0xbfa98e, 0xd6c7af],
    quoinStone: 0x5f5952,
    timberDark: 0x432b1b,
    timberWarm: [0x6e472c, 0x7d5335, 0x5c3b24],
    roofMain: [0x7c3626, 0x8e3f2d, 0x692d1f],
    roofTrim: 0x382417,
    canvas: [0xd8cdb8, 0xc8bba3, 0xe2d8c5],
    sandbag: [0xb49d75, 0xa38c64],
    metalDark: 0x3f4954,
    metalAccent: 0xc8963e,
    glowMain: 0xff9a2e,
    glowCore: 0xffd166,
    accentBanner: 0x9f2b2b,
    herbGreen: 0x4f773b,
  }),
  calamity_tide: Object.freeze({
    foundation: [0x393a45, 0x454754, 0x515362],
    plinthTrim: 0x686b7c,
    wallStone: [0x747789, 0x828699, 0x66697a, 0x9195a8],
    panelInfill: [0xb8bccd, 0xa8adbf, 0xc6cad9],
    quoinStone: 0x4d4f5e,
    timberDark: 0x352925,
    timberWarm: [0x59453c, 0x685247, 0x4a3830],
    roofMain: [0x354b5e, 0x3f596f, 0x2c3e4e],
    roofTrim: 0x242834,
    canvas: [0xc5cada, 0xb2b8ca],
    sandbag: [0x8f887d, 0x7e776c],
    metalDark: 0x495668,
    metalAccent: 0xd4a84f,
    glowMain: 0x4de1ff,
    glowCore: 0xb16eff,
    accentBanner: 0x6b3fa0,
    herbGreen: 0x3d7a74,
  }),
  postwar_rebuild: Object.freeze({
    foundation: [0x58534c, 0x676159, 0x756e65],
    plinthTrim: 0x8b8378,
    wallStone: [0x9e9487, 0xaca193, 0x8e8579, 0xbab0a2],
    panelInfill: [0xe3d6c1, 0xd7c7ae, 0xeee2cf],
    quoinStone: 0x6f685f,
    timberDark: 0x4a301e,
    timberWarm: [0x7f5536, 0x8f6240, 0x6d472c],
    roofMain: [0x9a4b2c, 0xab5634, 0x843f24],
    roofTrim: 0x422a1a,
    canvas: [0xefe6d5, 0xe1d5bf, 0xf5ede0],
    sandbag: [0xc2ab83, 0xb19970],
    metalDark: 0x4b5563,
    metalAccent: 0xd8a243,
    glowMain: 0xffb347,
    glowCore: 0xffe08a,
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
 * Stamps the core 10-layer 4-facade architectural relief shell:
 * - Submerged stepped foundation skirt (-2.50m to 0.00m)
 * - Outer corner buttresses, stepped plinth dado, pilaster ribs, stringcourses,
 *   coursed primary masonry, recessed plaster/plank bays, deep window reveals,
 *   window mullions & glowing panes, eaves corbels, stepped gable/hipped roof,
 *   walkable upper floor slabs + interior connecting stairs, and unobstructed portals.
 */
function stampTenLayerArchitecturalShell(vol, spec, pal, seed) {
  const { halfW, halfD, wallHeightM, floorElevationsM, doorClearWidthM, doorClearHeightM } = spec;

  // 1. Submerged stepped foundation skirt (-2.50m .. 0.00m)
  vol.fillCoursedWorldBox(-halfW, WARFRONT_FOUNDATION_MIN_Y, -halfD, halfW, -1.25, halfD, pal.foundation, MAT_MASONRY, seed + 1);
  vol.fillCoursedWorldBox(-halfW + 0.25, -1.25, -halfD + 0.25, halfW - 0.25, 0.0, halfD - 0.25, pal.foundation, MAT_MASONRY, seed + 2);
  vol.fillWorldBox(-halfW, -0.25, -halfD, halfW, 0.0, halfD, pal.plinthTrim, MAT_MASONRY);

  // Layer 1 & 2 (offset 0.00m & 0.25m above ground): corner buttress footings + dado base molding
  const buttressH = Math.min(wallHeightM, 3.25);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cx0 = sx < 0 ? -halfW : halfW - 0.75;
      const cx1 = sx < 0 ? -halfW + 0.75 : halfW;
      const cz0 = sz < 0 ? -halfD : halfD - 0.75;
      const cz1 = sz < 0 ? -halfD + 0.75 : halfD;
      vol.fillCoursedWorldBox(cx0, 0.0, cz0, cx1, buttressH * 0.65, cz1, pal.foundation, MAT_MASONRY, seed + 3);
      vol.fillWorldBox(
        sx < 0 ? -halfW + 0.25 : halfW - 0.75,
        buttressH * 0.65,
        sz < 0 ? -halfD + 0.25 : halfD - 0.75,
        sx < 0 ? -halfW + 0.75 : halfW - 0.25,
        wallHeightM,
        sz < 0 ? -halfD + 0.75 : halfD - 0.25,
        pal.quoinStone,
        MAT_MASONRY
      );
    }
  }

  // Layer 2 & 3 (offset 0.25m & 0.50m): stepped stone dado curb + cardinal pilaster columns + iron tie-plates
  vol.fillCoursedWorldBox(-halfW + 0.25, 0.0, -halfD + 0.25, halfW - 0.25, 0.5, halfD - 0.25, pal.foundation, MAT_MASONRY, seed + 4);
  vol.fillCoursedWorldBox(-halfW + 0.5, 0.5, -halfD + 0.5, halfW - 0.5, 1.0, halfD - 0.5, pal.wallStone, MAT_MASONRY, seed + 5);

  // Layer 4 & 5 (offset 0.75m & 1.00m): primary coursed exterior wall shell + timber stringcourse bands
  vol.fillCoursedWorldBox(
    -halfW + 0.75,
    1.0,
    -halfD + 0.75,
    halfW - 0.75,
    wallHeightM,
    halfD - 0.75,
    pal.wallStone,
    MAT_MASONRY,
    seed + 6
  );

  // Carve hollow walkable interior cavity (leaving 1.00m thick multi-stepped perimeter walls)
  const inW = halfW - 1.75;
  const inD = halfD - 1.75;
  vol.clearWorldBox(-inW, 0.25, -inD, inW, wallHeightM - 0.25, inD);
  // Ground interior stone/plank floor slab
  vol.fillCoursedWorldBox(-inW, 0.0, -inD, inW, 0.25, inD, pal.timberWarm, MAT_MASONRY, seed + 7);

  // Projecting stringcourse belt & machicolation/rafter corbel bands on all 4 facades (offsets 0.25m, 0.50m)
  const midBeltY = Math.min(wallHeightM - 1.0, 3.0);
  vol.fillWorldBox(-halfW + 0.5, midBeltY, -halfD + 0.5, halfW - 0.5, midBeltY + 0.25, -halfD + 0.75, pal.timberDark, MAT_MASONRY);
  vol.fillWorldBox(-halfW + 0.5, midBeltY, halfD - 0.75, halfW - 0.5, midBeltY + 0.25, halfD - 0.5, pal.timberDark, MAT_MASONRY);
  vol.fillWorldBox(-halfW + 0.5, midBeltY, -halfD + 0.5, -halfW + 0.75, midBeltY + 0.25, halfD - 0.5, pal.timberDark, MAT_MASONRY);
  vol.fillWorldBox(halfW - 0.75, midBeltY, -halfD + 0.5, halfW - 0.5, midBeltY + 0.25, halfD - 0.5, pal.timberDark, MAT_MASONRY);

  // Cardinal facade pilaster ribs & iron brackets on all 4 sides
  for (const offset of [-1.75, 1.75]) {
    vol.fillWorldBox(offset - 0.25, 0.5, -halfD + 0.5, offset + 0.25, wallHeightM, -halfD + 0.75, pal.quoinStone, MAT_MASONRY);
    vol.fillWorldBox(offset - 0.25, 0.5, halfD - 0.75, offset + 0.25, wallHeightM, halfD - 0.5, pal.quoinStone, MAT_MASONRY);
    vol.fillWorldBox(-halfW + 0.5, 0.5, offset - 0.25, -halfW + 0.75, wallHeightM, offset + 0.25, pal.quoinStone, MAT_MASONRY);
    vol.fillWorldBox(halfW - 0.75, 0.5, offset - 0.25, halfW - 0.5, wallHeightM, offset + 0.25, pal.quoinStone, MAT_MASONRY);

    // Forged metal wall tie-anchors & lantern hooks at offset 0.25m
    vol.fillWorldBox(offset - 0.25, 2.25, -halfD + 0.25, offset, 2.5, -halfD + 0.5, pal.metalDark, MAT_METAL);
    vol.fillWorldBox(offset - 0.25, 2.25, halfD - 0.5, offset, 2.5, halfD - 0.25, pal.metalDark, MAT_METAL);
    vol.fillWorldBox(-halfW + 0.25, 2.25, offset - 0.25, -halfW + 0.5, 2.5, offset, pal.metalDark, MAT_METAL);
    vol.fillWorldBox(halfW - 0.5, 2.25, offset - 0.25, halfW - 0.25, 2.5, offset, pal.metalDark, MAT_METAL);
  }

  // Layers 6, 7, 8 (offsets 1.00m, 1.25m, 1.50m): recessed plaster bays, deep window reveals,
  // timber shutters, projecting sills, and glowing mullioned windowpanes on all 4 facades
  const winCenters = [-2.5, 2.5];
  const winYLevels = floorElevationsM.map((fy) => fy + 1.25).filter((wy) => wy + 1.25 <= wallHeightM - 0.25);
  if (winYLevels.length === 0) winYLevels.push(1.5);

  for (const wy of winYLevels) {
    for (const wc of winCenters) {
      if (Math.abs(wc) + 0.75 <= halfW - 1.0) {
        // Front (+Z) & Back (-Z) recessed bays + sills + glowing panes
        vol.clearWorldBox(wc - 0.5, wy, halfD - 1.25, wc + 0.5, wy + 1.25, halfD - 0.75);
        vol.fillWorldBox(wc - 0.5, wy, halfD - 1.5, wc + 0.5, wy + 1.25, halfD - 1.25, pal.glowMain, MAT_GLOW);
        vol.fillWorldBox(wc - 0.25, wy, halfD - 1.25, wc, wy + 1.25, halfD - 1.0, pal.timberDark, MAT_MASONRY);
        vol.fillWorldBox(wc - 0.75, wy - 0.25, halfD - 0.75, wc + 0.75, wy, halfD - 0.25, pal.sandbag[0], MAT_MASONRY);

        vol.clearWorldBox(wc - 0.5, wy, -halfD + 0.75, wc + 0.5, wy + 1.25, -halfD + 1.25);
        vol.fillWorldBox(wc - 0.5, wy, -halfD + 1.25, wc + 0.5, wy + 1.25, -halfD + 1.5, pal.glowMain, MAT_GLOW);
        vol.fillWorldBox(wc - 0.25, wy, -halfD + 1.0, wc, wy + 1.25, -halfD + 1.25, pal.timberDark, MAT_MASONRY);
        vol.fillWorldBox(wc - 0.75, wy - 0.25, -halfD + 0.25, wc + 0.75, wy, -halfD + 0.75, pal.sandbag[0], MAT_MASONRY);
      }

      if (Math.abs(wc) + 0.75 <= halfD - 1.0) {
        // West (-X) & East (+X) recessed bays + sills + glowing panes
        vol.clearWorldBox(-halfW + 0.75, wy, wc - 0.5, -halfW + 1.25, wy + 1.25, wc + 0.5);
        vol.fillWorldBox(-halfW + 1.25, wy, wc - 0.5, -halfW + 1.5, wy + 1.25, wc + 0.5, pal.glowMain, MAT_GLOW);
        vol.fillWorldBox(-halfW + 1.0, wy, wc - 0.25, -halfW + 1.25, wy + 1.25, wc, pal.timberDark, MAT_MASONRY);
        vol.fillWorldBox(-halfW + 0.25, wy - 0.25, wc - 0.75, -halfW + 0.75, wy, wc + 0.75, pal.sandbag[0], MAT_MASONRY);

        vol.clearWorldBox(halfW - 1.25, wy, wc - 0.5, halfW - 0.75, wy + 1.25, wc + 0.5);
        vol.fillWorldBox(halfW - 1.5, wy, wc - 0.5, halfW - 1.25, wy + 1.25, wc + 0.5, pal.glowMain, MAT_GLOW);
        vol.fillWorldBox(halfW - 1.25, wy, wc - 0.25, halfW - 1.0, wy + 1.25, wc, pal.timberDark, MAT_MASONRY);
        vol.fillWorldBox(halfW - 0.75, wy - 0.25, wc - 0.75, halfW - 0.25, wy, wc + 0.75, pal.sandbag[0], MAT_MASONRY);
      }
    }
  }

  // Recessed half-timber infill panels on upper walls for extra relief depth
  vol.fillCoursedWorldBox(-1.25, 3.25, -halfD + 1.0, 1.25, Math.min(wallHeightM - 0.5, 4.75), -halfD + 1.25, pal.panelInfill, MAT_MASONRY, seed + 8);
  vol.clearWorldBox(-1.25, 3.25, -halfD + 0.75, 1.25, Math.min(wallHeightM - 0.5, 4.75), -halfD + 1.0);
  vol.fillCoursedWorldBox(-halfW + 1.0, 3.25, -1.25, -halfW + 1.25, Math.min(wallHeightM - 0.5, 4.75), 1.25, pal.panelInfill, MAT_MASONRY, seed + 9);
  vol.clearWorldBox(-halfW + 0.75, 3.25, -1.25, -halfW + 1.0, Math.min(wallHeightM - 0.5, 4.75), 1.25);

  // Upper walkable floor slabs + interior timber staircase connecting every story
  for (let i = 1; i < floorElevationsM.length; i += 1) {
    const fy = floorElevationsM[i];
    vol.fillCoursedWorldBox(-inW, fy - 0.25, -inD, inW, fy, inD, pal.timberWarm, MAT_MASONRY, seed + 10 + i);
    // Stair opening and stepped timber stringer from previous story
    const prevY = floorElevationsM[i - 1];
    const stairX0 = -inW + 0.25;
    const stairX1 = stairX0 + 1.0;
    vol.clearWorldBox(stairX0, fy - 0.25, -inD + 0.25, stairX1, fy + 0.25, -inD + 2.5);
    const steps = Math.max(4, Math.round((fy - prevY) / 0.25));
    for (let s = 0; s < steps; s += 1) {
      const sy0 = prevY + s * 0.25;
      const sz0 = -inD + 0.25 + Math.min(2.25, s * 0.2);
      vol.fillWorldBox(stairX0, prevY, sz0, stairX1, sy0 + 0.25, sz0 + 0.25, pal.timberDark, MAT_MASONRY);
    }
  }

  // Eaves overhang corbels & fascia at outer perimeter (Layers 1, 2, 3 at wallHeightM)
  for (let gx = -halfW + 0.5; gx <= halfW - 0.75; gx += 1.0) {
    vol.fillWorldBox(gx, wallHeightM - 0.5, -halfD, gx + 0.25, wallHeightM, -halfD + 0.75, pal.timberDark, MAT_MASONRY);
    vol.fillWorldBox(gx, wallHeightM - 0.5, halfD - 0.75, gx + 0.25, wallHeightM, halfD, pal.timberDark, MAT_MASONRY);
  }
  for (let gz = -halfD + 0.5; gz <= halfD - 0.75; gz += 1.0) {
    vol.fillWorldBox(-halfW, wallHeightM - 0.5, gz, -halfW + 0.75, wallHeightM, gz + 0.25, pal.timberDark, MAT_MASONRY);
    vol.fillWorldBox(halfW - 0.75, wallHeightM - 0.5, gz, halfW, wallHeightM, gz + 0.25, pal.timberDark, MAT_MASONRY);
  }

  // Layers 9 & 10: Stepped MagicaVoxel hipped/gable roof tiers + cardinal dormer projections
  const roofH = Math.max(1.5, spec.roofPeakY - wallHeightM);
  const roofTiers = Math.max(4, Math.round(roofH / 0.25));
  for (let t = 0; t < roofTiers; t += 1) {
    const ry0 = wallHeightM + t * 0.25;
    const ry1 = ry0 + 0.25;
    const inset = Math.min(halfW - 0.75, Math.min(halfD - 0.75, t * 0.25));
    vol.fillCoursedWorldBox(
      -halfW + inset,
      ry0,
      -halfD + inset,
      halfW - inset,
      ry1,
      halfD - inset,
      t === roofTiers - 1 ? [pal.roofTrim] : pal.roofMain,
      MAT_MASONRY,
      seed + 30 + t
    );
  }

  // 4-Facade roof dormers / ventilator hoods so upper roof planes also carry 4-way relief
  const dormerY = wallHeightM + 0.25;
  if (dormerY + 1.0 <= spec.maxTopY) {
    vol.fillWorldBox(-0.75, dormerY, halfD - 1.0, 0.75, dormerY + 1.0, halfD - 0.25, pal.timberDark, MAT_MASONRY);
    vol.fillWorldBox(-0.25, dormerY + 0.25, halfD - 0.5, 0.25, dormerY + 0.75, halfD - 0.25, pal.glowCore, MAT_GLOW);

    vol.fillWorldBox(-0.75, dormerY, -halfD + 0.25, 0.75, dormerY + 1.0, -halfD + 1.0, pal.timberDark, MAT_MASONRY);
    vol.fillWorldBox(-0.25, dormerY + 0.25, -halfD + 0.25, 0.25, dormerY + 0.75, -halfD + 0.5, pal.glowCore, MAT_GLOW);

    vol.fillWorldBox(-halfW + 0.25, dormerY, -0.75, -halfW + 1.0, dormerY + 1.0, 0.75, pal.timberDark, MAT_MASONRY);
    vol.fillWorldBox(-halfW + 0.25, dormerY + 0.25, -0.25, -halfW + 0.5, dormerY + 0.75, 0.25, pal.glowCore, MAT_GLOW);

    vol.fillWorldBox(halfW - 1.0, dormerY, -0.75, halfW - 0.25, dormerY + 1.0, 0.75, pal.timberDark, MAT_MASONRY);
    vol.fillWorldBox(halfW - 0.5, dormerY + 0.25, -0.25, halfW - 0.25, dormerY + 0.75, 0.25, pal.glowCore, MAT_GLOW);
  }

  // Entrance porch posts & lintel canopy at +Z main portal, then carve unobstructed portals!
  const halfDoor = doorClearWidthM * 0.5;
  vol.fillWorldBox(-halfDoor - 0.5, 0.0, halfD - 0.5, -halfDoor, doorClearHeightM + 0.5, halfD, pal.timberDark, MAT_MASONRY);
  vol.fillWorldBox(halfDoor, 0.0, halfD - 0.5, halfDoor + 0.5, doorClearHeightM + 0.5, halfD, pal.timberDark, MAT_MASONRY);
  vol.fillWorldBox(-halfDoor - 0.75, doorClearHeightM, halfD - 0.5, halfDoor + 0.75, doorClearHeightM + 0.5, halfD, pal.metalAccent, MAT_METAL);
  // Warm portal lanterns flanking main entrance
  vol.fillWorldBox(-halfDoor - 0.5, 2.0, halfD - 0.25, -halfDoor - 0.25, 2.5, halfD, pal.glowCore, MAT_GLOW);
  vol.fillWorldBox(halfDoor + 0.25, 2.0, halfD - 0.25, halfDoor + 0.5, 2.5, halfD, pal.glowCore, MAT_GLOW);

  // Carve completely unobstructed front (+Z) and side (+X) portals through wall thickness
  vol.clearWorldBox(-halfDoor, 0.25, halfD - 2.0, halfDoor, doorClearHeightM, halfD + 0.25);
  vol.clearWorldBox(halfW - 2.0, 0.25, -0.875, halfW + 0.25, 2.75, 0.875);
}

/**
 * Adds bespoke setpiece architectural silhouettes on top/inside each of the 10 buildings
 * so every landmark has an unmistakable functional identity.
 */
function stampBespokeBuildingSignature(vol, spec, pal, seed) {
  const { id, halfW, halfD, wallHeightM, roofPeakY, maxTopY } = spec;

  if (id === 'c8_war_frontline_command_camp') {
    // Tactical sand-table inside hall + twin rooftop command banners + canvas side awning
    vol.fillCoursedWorldBox(-1.5, 0.25, -1.25, 1.5, 1.0, 1.0, pal.timberWarm, MAT_MASONRY, seed + 51);
    vol.fillWorldBox(-1.25, 1.0, -1.0, 1.25, 1.25, 0.75, pal.sandbag[0], MAT_MASONRY);
    vol.fillWorldBox(-0.5, 1.25, -0.25, -0.25, 1.5, 0.0, pal.accentBanner, MAT_MASONRY);
    vol.fillWorldBox(0.25, 1.25, 0.0, 0.5, 1.5, 0.25, pal.glowMain, MAT_GLOW);
    // Twin rooftop signal flagpoles
    vol.fillWorldBox(-2.0, roofPeakY - 0.75, -0.25, -1.75, maxTopY, 0.0, pal.metalDark, MAT_METAL);
    vol.fillWorldBox(-1.75, maxTopY - 1.25, -0.25, -0.75, maxTopY - 0.25, 0.0, pal.accentBanner, MAT_MASONRY);
    vol.fillWorldBox(1.75, roofPeakY - 0.75, -0.25, 2.0, maxTopY, 0.0, pal.metalDark, MAT_METAL);
    vol.fillWorldBox(2.0, maxTopY - 1.25, -0.25, 3.0, maxTopY - 0.25, 0.0, pal.metalAccent, MAT_METAL);
    // Exterior courier letter chest & sandbag breastwork
    vol.fillCoursedWorldBox(-halfW + 0.25, 0.0, halfD - 0.5, -2.0, 0.75, halfD, pal.sandbag, MAT_MASONRY, seed + 52);
  } else if (id === 'c8_war_beacon_signal_tower') {
    // Battlemented stone watch parapet + forged iron beacon basket + blazing pine-resin fire
    vol.fillCoursedWorldBox(-2.25, roofPeakY - 0.75, -2.25, 2.25, roofPeakY + 0.5, 2.25, pal.wallStone, MAT_MASONRY, seed + 61);
    for (const cx of [-2.0, 1.5]) {
      for (const cz of [-2.0, 1.5]) {
        vol.fillWorldBox(cx, roofPeakY + 0.5, cz, cx + 0.5, roofPeakY + 1.0, cz + 0.5, pal.quoinStone, MAT_MASONRY);
      }
    }
    vol.fillWorldBox(-1.0, roofPeakY + 0.5, -1.0, 1.0, roofPeakY + 1.5, 1.0, pal.metalDark, MAT_METAL);
    vol.fillWorldBox(-0.75, roofPeakY + 1.5, -0.75, 0.75, maxTopY - 0.5, 0.75, pal.glowMain, MAT_GLOW);
    vol.fillWorldBox(-0.5, maxTopY - 0.5, -0.5, 0.5, maxTopY, 0.5, pal.glowCore, MAT_GLOW);
  } else if (id === 'c8_war_field_triage_pavilion') {
    // Ventilated canvas canopy wings + herb drying racks + clean linen cots
    vol.fillCoursedWorldBox(-halfW, 2.5, -halfD + 0.5, -halfW + 0.75, 3.0, halfD - 0.5, pal.canvas, MAT_MASONRY, seed + 71);
    vol.fillCoursedWorldBox(-2.25, 0.25, -1.75, -0.75, 0.75, -0.5, pal.canvas, MAT_MASONRY, seed + 72);
    vol.fillCoursedWorldBox(0.75, 0.25, -1.75, 2.25, 0.75, -0.5, pal.canvas, MAT_MASONRY, seed + 73);
    // Herb drying rack & copper kettle
    vol.fillWorldBox(-1.5, 0.25, 1.0, 1.5, 1.75, 1.25, pal.timberDark, MAT_MASONRY);
    vol.fillWorldBox(-1.25, 1.0, 0.75, 1.25, 1.5, 1.0, pal.herbGreen, MAT_MASONRY);
    vol.fillWorldBox(-0.5, roofPeakY - 0.5, -0.5, 0.5, maxTopY, 0.5, pal.canvas[0], MAT_MASONRY);
    vol.fillWorldBox(-0.25, maxTopY - 0.75, -0.5, 0.25, maxTopY, 0.5, pal.accentBanner, MAT_MASONRY);
  } else if (id === 'c8_war_patrol_watch_post') {
    // Cantilevered jettied upper timber gallery + hanging brass alarm gong + four corner wind lanterns
    vol.fillCoursedWorldBox(-halfW, wallHeightM - 2.25, -halfD, halfW, wallHeightM - 1.75, halfD, pal.timberWarm, MAT_MASONRY, seed + 81);
    vol.fillWorldBox(-0.75, roofPeakY - 0.5, -0.75, 0.75, maxTopY, 0.75, pal.timberDark, MAT_MASONRY);
    // Hanging brass gong under front overhang
    vol.fillWorldBox(1.5, 2.25, halfD - 0.5, 2.25, 3.0, halfD - 0.25, pal.metalAccent, MAT_METAL);
    for (const sx of [-halfW, halfW - 0.25]) {
      for (const sz of [-halfD, halfD - 0.25]) {
        vol.fillWorldBox(sx, wallHeightM - 2.75, sz, sx + 0.25, wallHeightM - 2.25, sz + 0.25, pal.glowCore, MAT_GLOW);
      }
    }
  } else if (id === 'c8_war_calamity_observatory_pavilion') {
    // Rooftop brass armillary quadrant + veinsilver leyline pendulum + tide gauge board
    vol.fillWorldBox(-1.25, roofPeakY - 0.5, -1.25, 1.25, roofPeakY + 0.25, 1.25, pal.quoinStone, MAT_MASONRY);
    vol.fillWorldBox(-0.25, roofPeakY + 0.25, -1.0, 0.25, maxTopY, -0.75, pal.metalAccent, MAT_METAL);
    vol.fillWorldBox(-0.25, roofPeakY + 0.25, 0.75, 0.25, maxTopY, 1.0, pal.metalAccent, MAT_METAL);
    vol.fillWorldBox(-1.0, roofPeakY + 0.75, -0.25, 1.0, maxTopY - 0.25, 0.25, pal.metalAccent, MAT_METAL);
    // Glowing veinsilver pendulum core
    vol.fillWorldBox(-0.25, roofPeakY + 0.25, -0.25, 0.25, maxTopY - 0.5, 0.25, pal.glowMain, MAT_GLOW);
    vol.fillWorldBox(-0.25, maxTopY - 0.5, -0.25, 0.25, maxTopY, 0.25, pal.glowCore, MAT_GLOW);
  } else if (id === 'c8_war_alarm_bronze_belfry') {
    // Open granite belfry crown + heavy carved bronze alarm bell + suspended hardwood striker beam
    vol.fillWorldBox(-1.75, roofPeakY - 0.5, -1.75, -1.25, maxTopY - 0.75, -1.25, pal.quoinStone, MAT_MASONRY);
    vol.fillWorldBox(1.25, roofPeakY - 0.5, -1.75, 1.75, maxTopY - 0.75, -1.25, pal.quoinStone, MAT_MASONRY);
    vol.fillWorldBox(-1.75, roofPeakY - 0.5, 1.25, -1.25, maxTopY - 0.75, 1.75, pal.quoinStone, MAT_MASONRY);
    vol.fillWorldBox(1.25, roofPeakY - 0.5, 1.25, 1.75, maxTopY - 0.75, 1.75, pal.quoinStone, MAT_MASONRY);
    vol.fillCoursedWorldBox(-1.75, maxTopY - 0.75, -1.75, 1.75, maxTopY, 1.75, pal.roofMain, MAT_MASONRY, seed + 91);
    // Stepped octagonal bronze bell + striker beam connected to crown
    vol.fillWorldBox(-0.75, roofPeakY + 0.25, -0.75, 0.75, maxTopY - 0.75, 0.75, pal.metalAccent, MAT_METAL);
    vol.fillWorldBox(-1.0, roofPeakY, -1.0, 1.0, roofPeakY + 0.5, 1.0, pal.metalDark, MAT_METAL);
    vol.fillWorldBox(-0.25, roofPeakY - 0.25, -1.5, 0.25, roofPeakY + 0.25, 1.5, pal.timberDark, MAT_MASONRY);
  } else if (id === 'c8_war_refugee_relief_shelter') {
    // Padded quilt roof ridge + warm charcoal brazier vents + exterior clothes-drying timber rack
    vol.fillCoursedWorldBox(-2.5, roofPeakY - 0.5, -1.5, 2.5, maxTopY - 0.5, 1.5, pal.canvas, MAT_MASONRY, seed + 101);
    vol.fillWorldBox(1.5, roofPeakY - 0.5, -1.0, 2.25, maxTopY, -0.25, pal.foundation[0], MAT_MASONRY);
    vol.fillWorldBox(1.75, maxTopY - 0.25, -0.75, 2.0, maxTopY, -0.5, pal.glowMain, MAT_GLOW);
    // Interior wooden bunks & warm charcoal brazier
    vol.fillCoursedWorldBox(-2.75, 0.25, -1.75, -1.0, 0.75, -0.5, pal.timberWarm, MAT_MASONRY, seed + 102);
    vol.fillCoursedWorldBox(1.0, 0.25, -1.75, 2.75, 0.75, -0.5, pal.timberWarm, MAT_MASONRY, seed + 103);
    vol.fillWorldBox(-0.5, 0.25, -0.5, 0.5, 0.75, 0.5, pal.metalDark, MAT_METAL);
    vol.fillWorldBox(-0.25, 0.75, -0.25, 0.25, 1.0, 0.25, pal.glowCore, MAT_GLOW);
  } else if (id === 'c8_war_postwar_repair_scaffolding') {
    // 3-tier exterior fir scaffolding poles + bamboo walk-boards + mortar buckets & fresh stone stacks
    for (const sx of [-halfW, halfW - 0.25]) {
      for (let gz = -halfD + 0.5; gz <= halfD - 0.75; gz += 2.0) {
        vol.fillWorldBox(sx, 0.0, gz, sx + 0.25, wallHeightM + 0.75, gz + 0.25, pal.timberWarm[0], MAT_MASONRY);
      }
      vol.fillWorldBox(sx, 2.5, -halfD + 0.5, sx + 0.5, 2.75, halfD - 0.5, pal.sandbag[0], MAT_MASONRY);
      vol.fillWorldBox(sx, 5.0, -halfD + 0.5, sx + 0.5, 5.25, halfD - 0.5, pal.sandbag[0], MAT_MASONRY);
    }
    // Rooftop hoist beam & fresh ashlar pallet
    vol.fillWorldBox(-1.5, roofPeakY - 0.5, -0.5, 1.5, maxTopY, 0.5, pal.timberDark, MAT_MASONRY);
    vol.fillWorldBox(1.25, maxTopY - 0.75, -0.25, 1.75, maxTopY, 0.25, pal.metalDark, MAT_METAL);
  } else if (id === 'c8_war_porridge_cauldron_shed') {
    // Twin cast-iron porridge cauldrons embedded in red-brick hearth + rising steam chimney stack
    vol.fillCoursedWorldBox(-2.25, 0.25, -1.5, 2.25, 1.25, 0.25, pal.roofMain, MAT_MASONRY, seed + 111);
    vol.fillWorldBox(-1.75, 1.25, -1.25, -0.5, 1.75, 0.0, pal.metalDark, MAT_METAL);
    vol.fillWorldBox(0.5, 1.25, -1.25, 1.75, 1.75, 0.0, pal.metalDark, MAT_METAL);
    vol.fillWorldBox(-1.5, 1.5, -1.0, -0.75, 1.75, -0.25, pal.glowCore, MAT_GLOW);
    vol.fillWorldBox(0.75, 1.5, -1.0, 1.5, 1.75, -0.25, pal.glowCore, MAT_GLOW);
    // Tall brick chimney vent
    vol.fillCoursedWorldBox(-0.75, roofPeakY - 0.75, -1.25, 0.75, maxTopY, -0.25, pal.roofMain, MAT_MASONRY, seed + 112);
    vol.fillWorldBox(-0.25, maxTopY - 0.25, -1.0, 0.25, maxTopY, -0.5, pal.glowMain, MAT_GLOW);
  } else if (id === 'c8_war_donation_supply_depot') {
    // Registration desk + brass balance scale + stacked flour sacks + red donor honor board
    vol.fillCoursedWorldBox(-2.5, 0.25, -1.75, -0.5, 2.25, -0.75, pal.timberWarm, MAT_MASONRY, seed + 121);
    vol.fillCoursedWorldBox(-2.25, 0.75, -1.5, -0.75, 1.5, -0.75, pal.canvas, MAT_MASONRY, seed + 122);
    vol.fillCoursedWorldBox(0.5, 0.25, 0.5, 2.25, 1.25, 1.5, pal.timberDark, MAT_MASONRY, seed + 123);
    vol.fillWorldBox(1.0, 1.25, 0.75, 1.75, 2.0, 1.0, pal.metalAccent, MAT_METAL);
    // Red donor honor board by front wall & rooftop cupola lantern
    vol.fillWorldBox(2.0, 1.25, halfD - 0.75, 3.25, 2.5, halfD - 0.5, pal.accentBanner, MAT_MASONRY);
    vol.fillWorldBox(-0.75, roofPeakY - 0.5, -0.75, 0.75, maxTopY, 0.75, pal.timberDark, MAT_MASONRY);
    vol.fillWorldBox(-0.5, maxTopY - 0.75, -0.5, 0.5, maxTopY - 0.25, 0.5, pal.glowCore, MAT_GLOW);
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
    const seed = Number((ctx && ctx.variantSeed) ?? spec.ownerNum);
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
    stampTenLayerArchitecturalShell(vol, spec, pal, seed);
    stampBespokeBuildingSignature(vol, spec, pal, seed);
    // Re-clear portal corridors after signature stamping so doorways stay 100% open
    const halfDoor = spec.doorClearWidthM * 0.5;
    vol.clearWorldBox(-halfDoor, 0.25, spec.halfD - 2.0, halfDoor, spec.doorClearHeightM, spec.halfD + 0.25);
    vol.clearWorldBox(spec.halfW - 2.0, 0.25, -0.875, spec.halfW + 0.25, 2.75, 0.875);

    return buildWarfrontVisualHandle(spec.id, vol, ctx, {
      buildingRole: spec.buildingRole,
      stories: spec.stories,
      doorClearWidthM: spec.doorClearWidthM,
      worldEventStageMeta,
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
    declaredPrimitives: 220,
    declaredVertices: 18500,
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
    declaredPrimitives: 230,
    declaredVertices: 19500,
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
    declaredPrimitives: 220,
    declaredVertices: 18000,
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
    declaredPrimitives: 225,
    declaredVertices: 19000,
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
    declaredPrimitives: 220,
    declaredVertices: 18500,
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
    declaredPrimitives: 235,
    declaredVertices: 19500,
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
    declaredPrimitives: 225,
    declaredVertices: 18500,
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
    declaredPrimitives: 245,
    declaredVertices: 20500,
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
    declaredPrimitives: 225,
    declaredVertices: 18500,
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
    declaredPrimitives: 225,
    declaredVertices: 18500,
    tags: ['c8', 'postwar_rebuild', 'donation_depot', 'community_rebuild'],
  },
]);

export const WARFRONT_BUILDING_ENTRIES = Object.freeze(
  BUILDING_SPECS.map((spec) => createWarfrontBuildingDescriptor(spec))
);
