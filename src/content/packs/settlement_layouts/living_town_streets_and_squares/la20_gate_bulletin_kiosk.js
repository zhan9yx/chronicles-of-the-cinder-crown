/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/la20_gate_bulletin_kiosk.js
 * Skill 15 Mastercraft standalone architecture module for LA20 Living Town Streets and Squares:
 * `c8_str_gate_bulletin_kiosk` (镇口布告亭 / Town-Gate Municipal Notice Kiosk).
 *
 * Municipal town-gate timber-and-stone civic notice kiosk:
 * - Grounded at y = 0 on a stepped ashlar stone podium with carved stone corner bollards,
 *   wrought-iron curb rails, and flanking stone bench planters with layered foliage and blooms.
 * - Four mortised cedar columns on carved drum-stone plinths with multi-tiered timber eaves
 *   brackets, open carved clerestory lattice frieze, and a walkable covered civic shelter.
 * - Recessed glass-fronted municipal decree and bounty notice boards (`glassPanes`) on front,
 *   rear, and both side bays with pinned parchment edicts, crimson wax seals, and brass lamps.
 * - Hanging octagonal bronze town lanterns, municipal crest banners (`clothParts`), and a
 *   two-tiered clay-tile hipped roof with louvered monitor collar and bronze ridge finial.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_str_gate_bulletin_kiosk';

const VOXEL_SIZE = 1 / 16; // 0.0625m
const DIM_X = 164; // 10.25m
const DIM_Y = 124; // 7.75m
const DIM_Z = 124; // 7.75m

const CX = 82;
const CZ = 62;
const DECK_Y = 12;

export const facadePlan = Object.freeze({
  a: 18,
  b: 145,
  c: 20,
  d: 103,
  grade: 8,
  plate: 92,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3(54 * VOXEL_SIZE)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'covered_civic_notice_shelter',
      name: '镇口布告亭有顶阅览廊',
      floor: 1,
      floorYMeters: r3(DECK_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 36, x1: 127, y0: 13, y1: 66, z0: 36, z1: 87 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'south_reading_veranda',
      name: '南侧布告栏前廊',
      floor: 1,
      floorYMeters: r3(DECK_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 36, x1: 127, y0: 13, y1: 66, z0: 68, z1: 89 }),
      walkable: true,
    }),
    Object.freeze({
      id: 'north_reading_veranda',
      name: '北侧布告栏后廊',
      floor: 1,
      floorYMeters: r3(DECK_Y * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 36, x1: 127, y0: 13, y1: 66, z0: 34, z1: 55 }),
      walkable: true,
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'south_podium_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 54, x1: 109, y0: 4, y1: DECK_Y, z0: 103, z1: 118 }),
      direction: 'north',
    }),
    Object.freeze({
      id: 'north_podium_steps',
      fromFloor: 0,
      toFloor: 1,
      boundsVoxels: Object.freeze({ x0: 54, x1: 109, y0: 4, y1: DECK_Y, z0: 6, z1: 20 }),
      direction: 'south',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_pavilion_archway',
      face: 'front',
      floor: 1,
      clearWidthMeters: r3(86 * VOXEL_SIZE),
      clearHeightMeters: r3(45 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 39, x1: 124, y0: 13, y1: 57, z0: 87, z1: 96 }),
    }),
    Object.freeze({
      id: 'north_pavilion_archway',
      face: 'rear',
      floor: 1,
      clearWidthMeters: r3(86 * VOXEL_SIZE),
      clearHeightMeters: r3(45 * VOXEL_SIZE),
      boundsVoxels: Object.freeze({ x0: 39, x1: 124, y0: 13, y1: 57, z0: 27, z1: 36 }),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '镇口布告亭',
  nameZh: '镇口布告亭',
  nameEn: 'Town-Gate Municipal Notice Kiosk',
  lore: '坐落于镇口青石台阶基座上的双层重檐木石布告亭，四根卯榫红杉主柱配雕花斗拱，亭内设双面与侧翼嵌玻璃市政告示悬赏橱窗，四角立石护桩与花坛长凳，悬铜灯与徽旗。',
  category: 'building',
  archetype: 'ArchitecturalBuildingBase',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'kingdom_greyharbor_south',
  stories: 1,
  footprintW: r3(160 * VOXEL_SIZE),
  footprintD: r3(120 * VOXEL_SIZE),
  wallHeightM: r3(facadePlan.plate * VOXEL_SIZE),
  totalHeightM: r3(120 * VOXEL_SIZE),
  roofStyle: 'tiered_clay_tile_hip',
  massingTopology: 'open_civic_kiosk_pavilion',
  signatureFeature: 'glass_fronted_decree_boards_and_tiered_hip_roof',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['kiosk', 'bulletin', 'municipal', 'street_square', 'pavilion']),
});

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

// Coarse-quantized painter preserves masonry & timber variation while keeping greedy meshing lean
function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addHangingBronzeLantern(g, cx, topY, cz, P) {
  clampBox(g, cx, topY - 2, cz, cx, topY, cz, P.iron, 'forged_metal');
  clampBox(g, cx - 2, topY - 4, cz - 2, cx + 2, topY - 3, cz + 2, P.bronze, 'forged_metal');
  clampBox(g, cx - 2, topY - 10, cz - 2, cx + 2, topY - 5, cz + 2, P.lanternGlow, 'emissive_glass');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      clampBox(g, cx + dx, topY - 10, cz + dz, cx + dx, topY - 5, cz + dz, P.iron, 'forged_metal');
    }
  }
  clampBox(g, cx - 3, topY - 11, cz - 3, cx + 3, topY - 11, cz + 3, P.bronze, 'forged_metal');
  clampBox(g, cx - 1, topY - 13, cz - 1, cx + 1, topY - 12, cz + 1, P.bronzeBright, 'forged_metal');
}

function addCarvedBollard(g, cx, cz, P) {
  clampBox(g, cx - 4, 3, cz - 4, cx + 4, 7, cz + 4, P.stoneDarkFlat, 'ashlar');
  clampBox(g, cx - 3, 8, cz - 3, cx + 3, 19, cz + 3, P.stoneLight, 'ashlar');
  clampBox(g, cx - 4, 14, cz - 4, cx + 4, 15, cz + 4, P.bronze, 'forged_metal');
  clampBox(g, cx - 4, 20, cz - 4, cx + 4, 21, cz + 4, P.stoneCap, 'ashlar');
  clampBox(g, cx - 2, 22, cz - 2, cx + 2, 24, cz + 2, P.stoneLight, 'ashlar');
  clampBox(g, cx - 1, 25, cz - 1, cx + 1, 26, cz + 1, P.bronzeBright, 'forged_metal');
}

function addBenchPlanterUnit(g, x0, x1, zCenter, outwardSign, P) {
  // Carved stone bench centered along the side flank (zCenter - 12 .. zCenter + 12)
  const seatZ0 = zCenter - 12;
  const seatZ1 = zCenter + 12;
  clampBox(g, x0 + 1, DECK_Y + 1, seatZ0 + 2, x1 - 1, DECK_Y + 5, seatZ0 + 5, P.stoneDarkFlat, 'ashlar');
  clampBox(g, x0 + 1, DECK_Y + 1, seatZ1 - 5, x1 - 1, DECK_Y + 5, seatZ1 - 2, P.stoneDarkFlat, 'ashlar');
  clampBox(g, x0, DECK_Y + 6, seatZ0, x1, DECK_Y + 7, seatZ1, P.stoneCap, 'ashlar');
  // Flanking stone planter boxes at north & south ends of the bench
  for (const pz of [zCenter - 20, zCenter + 20]) {
    clampBox(g, x0 - 1, 4, pz - 6, x1 + 1, DECK_Y + 8, pz + 6, P.stoneBody, 'ashlar');
    clampBox(g, x0 - 2, DECK_Y + 8, pz - 7, x1 + 2, DECK_Y + 9, pz + 7, P.stoneCap, 'ashlar');
    // Soil bed & layered green foliage with seasonal blossoms
    clampBox(g, x0, DECK_Y + 9, pz - 5, x1, DECK_Y + 10, pz + 5, P.timberDarkFlat, 'soil');
    clampBox(g, x0, DECK_Y + 11, pz - 5, x1, DECK_Y + 15, pz + 5, P.foliageDark, 'foliage');
    clampBox(g, x0 + 1, DECK_Y + 14, pz - 4, x1 - 1, DECK_Y + 18, pz + 4, P.foliageLight, 'foliage');
    const bx = outwardSign > 0 ? x1 : x0;
    clampBox(g, bx, DECK_Y + 14, pz - 3, bx, DECK_Y + 16, pz - 1, P.bloomRed, 'foliage');
    clampBox(g, bx, DECK_Y + 15, pz + 1, bx, DECK_Y + 17, pz + 3, P.bloomGold, 'foliage');
  }
}

function addCedarColumnAndBrackets(g, cx, cz, P) {
  // Carved octagonal drum-stone plinth base (y = 13..20)
  clampBox(g, cx - 5, DECK_Y + 1, cz - 5, cx + 5, DECK_Y + 3, cz + 5, P.stoneDarkFlat, 'ashlar');
  clampBox(g, cx - 4, DECK_Y + 4, cz - 4, cx + 4, DECK_Y + 7, cz + 4, P.stoneCap, 'ashlar');
  clampBox(g, cx - 3, DECK_Y + 8, cz - 3, cx + 3, DECK_Y + 9, cz + 3, P.bronze, 'forged_metal');

  // Heavy mortised cedar column shaft (y = 22..72)
  clampBox(g, cx - 3, 22, cz - 3, cx + 3, 72, cz + 3, P.cedarDark, 'timber');
  // Decorative carved cedar flute ribs & bronze collar rings
  for (const ry of [34, 52]) {
    clampBox(g, cx - 4, ry, cz - 4, cx + 4, ry + 1, cz + 4, P.bronze, 'forged_metal');
  }

  // Multi-tiered carved dougong eaves brackets flaring outward (y = 62..74)
  clampBox(g, cx - 5, 62, cz - 5, cx + 5, 64, cz + 5, P.cedarWarmFlat, 'timber');
  clampBox(g, cx - 7, 65, cz - 7, cx + 7, 67, cz + 7, P.cedarDarkFlat, 'timber');
  clampBox(g, cx - 9, 68, cz - 9, cx + 9, 70, cz + 9, P.cedarWarmFlat, 'timber');
  clampBox(g, cx - 11, 71, cz - 11, cx + 11, 73, cz + 11, P.cedarDarkFlat, 'timber');
  // Diagonal carved bracket corbel arms along both axes
  for (const s of [-1, 1]) {
    clampBox(g, cx + s * 4, 56, cz - 1, cx + s * 6, 61, cz + 1, P.cedarWarmFlat, 'timber');
    clampBox(g, cx - 1, 56, cz + s * 4, cx + 1, 61, cz + s * 6, P.cedarWarmFlat, 'timber');
  }
}

function addNoticeBoardFace(g, stamp, face, plane, uCenter, vBase, halfW, height, P, glassSpecs) {
  const u0 = uCenter - halfW;
  const u1 = uCenter + halfW;
  const v1 = vBase + height;

  // Molded cedar cabinet frame & stone sill
  stamp(u0 - 3, vBase - 2, -1, u1 + 3, vBase, 3, P.stoneCap, 'ashlar');
  stamp(u0 - 3, vBase, -1, u0 - 1, v1 + 1, 2, P.cedarDarkFlat, 'timber');
  stamp(u1 + 1, vBase, -1, u1 + 3, v1 + 1, 2, P.cedarDarkFlat, 'timber');
  stamp(u0 - 4, v1 + 1, -1, u1 + 4, v1 + 3, 4, P.cedarWarmFlat, 'timber');
  stamp(u0 - 5, v1 + 4, 0, u1 + 5, v1 + 5, 5, P.roofTileFlat, 'tile');

  // Recessed cork & dark felt notice backing board at d = -1
  stamp(u0, vBase + 1, -1, u1, v1, -1, P.boardFelt, 'fabric');

  // Pinned parchment municipal decrees, town edicts & wanted notices with crimson wax seals (d = 0)
  const cols = Math.max(2, Math.floor((halfW * 2 - 4) / 11));
  const spacing = Math.floor((halfW * 2 - 4) / cols);
  for (let i = 0; i < cols; i += 1) {
    const px0 = u0 + 3 + i * spacing;
    const px1 = Math.min(u1 - 2, px0 + spacing - 3);
    // Upper row decree sheet
    stamp(px0, vBase + Math.floor(height * 0.52), 0, px1, v1 - 3, 0, i % 2 === 0 ? P.parchmentA : P.parchmentB, 'plaster');
    stamp(px0 + 1, v1 - 5, 0, px1 - 1, v1 - 5, 0, P.inkDark, 'plaster');
    stamp(Math.round((px0 + px1) * 0.5), vBase + Math.floor(height * 0.55), 0, Math.round((px0 + px1) * 0.5) + 1, vBase + Math.floor(height * 0.55) + 1, 0, P.waxSealRed, 'plaster');
    // Lower row bounty / market notice sheet
    stamp(px0 + 1, vBase + 3, 0, px1 - 1, vBase + Math.floor(height * 0.44), 0, i % 2 === 0 ? P.parchmentB : P.parchmentC, 'plaster');
    stamp(px0 + 2, vBase + Math.floor(height * 0.34), 0, px1 - 2, vBase + Math.floor(height * 0.34), 0, P.inkDark, 'plaster');
    stamp(px0 + 2, vBase + 5, 0, px0 + 3, vBase + 6, 0, P.bronze, 'forged_metal');
  }

  // Timber glazing mullion bars & forged bronze cabinet hinges at d = 1..2
  stamp(uCenter, vBase + 1, 1, uCenter, v1, 2, P.cedarWarmFlat, 'timber');
  stamp(u0, vBase + Math.floor(height * 0.48), 1, u1, vBase + Math.floor(height * 0.48), 2, P.cedarWarmFlat, 'timber');
  // Bronze cabinet hinges on left & right stiles
  stamp(u0 - 2, vBase + 4, 2, u0 - 1, vBase + 6, 3, P.bronze, 'forged_metal');
  stamp(u0 - 2, v1 - 6, 2, u0 - 1, v1 - 4, 3, P.bronze, 'forged_metal');
  stamp(u1 + 1, vBase + 4, 2, u1 + 2, vBase + 6, 3, P.bronze, 'forged_metal');
  stamp(u1 + 1, v1 - 6, 2, u1 + 2, v1 - 4, 3, P.bronze, 'forged_metal');

  // Warm overhead brass reading lamp bar under the notice rain-hood
  stamp(uCenter - 4, v1, 2, uCenter + 4, v1, 3, P.lanternGlow, 'emissive_glass');
  stamp(uCenter - 5, v1 + 1, 2, uCenter + 5, v1 + 1, 4, P.bronze, 'forged_metal');

  // Glass-fronted protective pane record (`glassPanes`)
  glassSpecs.push({
    face,
    plane,
    u: uCenter,
    v: vBase + height * 0.5,
    d: 1.4,
    size: [r3((halfW * 2 - 1) * VOXEL_SIZE), r3((height - 1) * VOXEL_SIZE)],
    tint: 0xdff2fa,
  });
}

function _buildRoomKitBase(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    plinthDark: coarsePaint('ashlar', 0x54595e, 4),
    stoneBody: coarsePaint('ashlar', 0x7e8388, 4),
    stoneDarkFlat: 0x5c6268,
    stoneLight: 0xa2a7ab,
    stoneCap: 0xc4c7c9,
    paverCobble: coarsePaint('ashlar', 0x8e8b82, 4),
    paverAccent: 0xb2aa9a,
    cedarDark: coarsePaint('timber', 0x563524, 4),
    cedarDarkFlat: 0x563524,
    cedarWarm: coarsePaint('timber', 0x855236, 4),
    cedarWarmFlat: 0x855236,
    timberDarkFlat: 0x432b1d,
    boardFelt: 0x3b483d,
    parchmentA: 0xf1e5c6,
    parchmentB: 0xe6d4ab,
    parchmentC: 0xd9c293,
    inkDark: 0x3a322a,
    waxSealRed: 0xb5322c,
    roofTile: coarsePaint('tile', 0xa84b31, 4),
    roofTileAlt: coarsePaint('tile', 0xbd5d3f, 4),
    roofTileFlat: 0xa84b31,
    roofRidge: 0x7d3622,
    iron: 0x333940,
    bronze: 0xc29345,
    bronzeBright: 0xdcb15c,
    lanternGlow: 0xffe49a,
    bannerCrimson: 0x9b2d2b,
    bannerBlue: 0x295477,
    foliageDark: 0x3b6e39,
    foliageLight: 0x5e9452,
    bloomRed: 0xd94e5a,
    bloomGold: 0xf2c549,
  };

  const glassSpecs = [];
  const clothSpecs = [];

  // =========================================================================
  // 1. GROUNDED STEPPED ASHLAR STONE PODIUM & CORNER BOLLARDS (y = 0..12)
  // =========================================================================
  // Broad grounded stone apron at y = 0..3 (occupied x = 2..161, z = 2..121)
  clampBox(g, 2, 0, 2, 161, 3, 121, P.plinthDark, 'ashlar');
  // First raised podium tier (y = 4..7)
  clampBox(g, 10, 4, 12, 153, 7, 111, P.stoneBody, 'ashlar');
  clampBox(g, 10, 7, 12, 153, 7, 111, P.stoneCap, 'ashlar');
  // Second upper pavilion podium deck (y = 8..12)
  clampBox(g, 18, 8, 20, 145, DECK_Y, 103, P.stoneBody, 'ashlar');
  // Checkered stone paving inlays across the covered civic deck
  for (let z = 22; z <= 101; z += 8) {
    for (let x = 20; x <= 143; x += 8) {
      const alt = ((Math.floor(x / 8) + Math.floor(z / 8)) % 2) === 0;
      clampBox(g, x, DECK_Y, z, Math.min(143, x + 7), DECK_Y, Math.min(101, z + 7), alt ? P.paverCobble : P.paverAccent, 'ashlar');
    }
  }
  // Carved podium coping rim around y = 12
  clampBox(g, 17, 11, 19, 146, 12, 21, P.stoneCap, 'ashlar');
  clampBox(g, 17, 11, 102, 146, 12, 104, P.stoneCap, 'ashlar');
  clampBox(g, 17, 11, 19, 19, 12, 104, P.stoneCap, 'ashlar');
  clampBox(g, 144, 11, 19, 146, 12, 104, P.stoneCap, 'ashlar');

  // Grand south & north stone approach stairs (x = 54..109)
  clampBox(g, 54, 4, 104, 109, 9, 108, P.stoneLight, 'ashlar');
  clampBox(g, 54, 4, 109, 109, 6, 113, P.stoneLight, 'ashlar');
  clampBox(g, 54, 4, 114, 109, 4, 118, P.stoneCap, 'ashlar');
  clampBox(g, 54, 4, 15, 109, 9, 19, P.stoneLight, 'ashlar');
  clampBox(g, 54, 4, 10, 109, 6, 14, P.stoneLight, 'ashlar');
  clampBox(g, 54, 4, 6, 109, 4, 9, P.stoneCap, 'ashlar');
  // Flanking stair cheek walls with bronze finial studs
  for (const sx of [50, 110]) {
    clampBox(g, sx, 4, 103, sx + 3, 14, 116, P.stoneBody, 'ashlar');
    clampBox(g, sx - 1, 15, 103, sx + 4, 16, 116, P.stoneCap, 'ashlar');
    clampBox(g, sx, 4, 7, sx + 3, 14, 20, P.stoneBody, 'ashlar');
    clampBox(g, sx - 1, 15, 7, sx + 4, 16, 20, P.stoneCap, 'ashlar');
  }

  // Four carved stone corner bollards & wrought-iron curb rails
  for (const [bx, bz] of [
    [8, 10],
    [155, 10],
    [8, 113],
    [155, 113],
  ]) {
    addCarvedBollard(g, bx, bz, P);
  }
  // Low wrought-iron curb rails linking bollards toward the stair cheeks
  for (const bz of [10, 113]) {
    clampBox(g, 12, 14, bz, 49, 15, bz, P.iron, 'forged_metal');
    clampBox(g, 114, 14, bz, 151, 15, bz, P.iron, 'forged_metal');
  }

  // Flanking stone bench planters on West & East podium ledges
  addBenchPlanterUnit(g, 10, 22, CZ, -1, P);
  addBenchPlanterUnit(g, 141, 153, CZ, 1, P);

  // =========================================================================
  // 2. FOUR MORTISED CEDAR COLUMNS, EAVES BRACKETS & CLERESTORY FRIEZE
  // =========================================================================
  const COL_X0 = 32;
  const COL_X1 = 131;
  const COL_Z0 = 32;
  const COL_Z1 = 91;

  for (const cx of [COL_X0, COL_X1]) {
    for (const cz of [COL_Z0, COL_Z1]) {
      addCedarColumnAndBrackets(g, cx, cz, P);
    }
  }

  // Perimeter mortised cedar ring beams & carved open clerestory lattice frieze (y = 58..73)
  // Front (z = 91) & Rear (z = 32)
  for (const rz of [COL_Z0, COL_Z1]) {
    clampBox(g, COL_X0 - 4, 58, rz - 2, COL_X1 + 4, 60, rz + 2, P.cedarDarkFlat, 'timber');
    clampBox(g, COL_X0 - 5, 69, rz - 3, COL_X1 + 5, 72, rz + 3, P.cedarDarkFlat, 'timber');
    // Open carved lattice frieze verticals & horizontal middle rail
    clampBox(g, COL_X0 + 4, 64, rz - 1, COL_X1 - 4, 65, rz + 1, P.cedarWarmFlat, 'timber');
    for (let x = COL_X0 + 6; x <= COL_X1 - 6; x += 5) {
      clampBox(g, x, 61, rz - 1, x + 1, 68, rz + 1, P.cedarWarmFlat, 'timber');
    }
    // Central carved municipal lintel plaque ("镇口布告亭" civic crest board)
    const dir = rz === COL_Z1 ? 1 : -1;
    clampBox(g, CX - 18, 60, rz + dir * 2, CX + 18, 69, rz + dir * 4, P.cedarDarkFlat, 'timber');
    clampBox(g, CX - 16, 62, rz + dir * 4, CX + 16, 67, rz + dir * 5, P.bronze, 'forged_metal');
    clampBox(g, CX - 12, 63, rz + dir * 5, CX + 12, 66, rz + dir * 5, P.cedarDarkFlat, 'timber');
    clampBox(g, CX - 3, 63, rz + dir * 5, CX + 3, 66, rz + dir * 6, P.bronzeBright, 'forged_metal');
  }
  // West (x = 32) & East (x = 131)
  for (const rx of [COL_X0, COL_X1]) {
    clampBox(g, rx - 2, 58, COL_Z0 - 4, rx + 2, 60, COL_Z1 + 4, P.cedarDarkFlat, 'timber');
    clampBox(g, rx - 3, 69, COL_Z0 - 5, rx + 3, 72, COL_Z1 + 5, P.cedarDarkFlat, 'timber');
    clampBox(g, rx - 1, 64, COL_Z0 + 4, rx + 1, 65, COL_Z1 - 4, P.cedarWarmFlat, 'timber');
    for (let z = COL_Z0 + 6; z <= COL_Z1 - 6; z += 5) {
      clampBox(g, rx - 1, 61, z, rx + 1, 68, z + 1, P.cedarWarmFlat, 'timber');
    }
  }
  // Interior exposed ceiling tie-beams spanning across the covered shelter (y = 68..71)
  for (const tx of [56, 82, 108]) {
    clampBox(g, tx - 1, 68, COL_Z0 + 3, tx + 1, 71, COL_Z1 - 3, P.cedarDarkFlat, 'timber');
  }
  clampBox(g, COL_X0 + 3, 68, CZ - 1, COL_X1 - 3, 71, CZ + 1, P.cedarDarkFlat, 'timber');

  // =========================================================================
  // 3. RECESSED GLASS-FRONTED MUNICIPAL DECREE & BOUNTY NOTICE BOARDS
  // =========================================================================
  // A. Central double-sided municipal decree cabinet inside the pavilion (x = 50..113, z = 58..66)
  // Solid stone dado plinth (y = 13..22) + cedar cabinet core (y = 23..56)
  clampBox(g, 48, DECK_Y + 1, 57, 115, 22, 67, P.stoneBody, 'ashlar');
  clampBox(g, 47, 22, 56, 116, 23, 68, P.stoneCap, 'ashlar');
  clampBox(g, 50, 24, 59, 113, 55, 65, P.cedarDark, 'timber');
  // Decorative carved side end-posts on the central notice monolith
  for (const mx of [48, 114]) {
    clampBox(g, mx - 1, 24, 58, mx + 2, 56, 66, P.cedarWarmFlat, 'timber');
    clampBox(g, mx - 2, 57, 57, mx + 3, 58, 67, P.bronze, 'forged_metal');
  }
  // Front (south) & Rear (north) glass-fronted municipal decree boards on central monolith
  const fBoardFront = wallFrame(g, 'front', 65);
  const fBoardRear = wallFrame(g, 'rear', 59);
  addNoticeBoardFace(g, fBoardFront, 'front', 65, CX, 25, 28, 28, P, glassSpecs);
  addNoticeBoardFace(g, fBoardRear, 'rear', 59, CX, 25, 28, 28, P, glassSpecs);

  // B. West & East Side-Wing Bounty and Guild Notice Cabinets (between corner columns)
  for (const [xBox0, xBox1, face, plane] of [
    [29, 35, 'left', 29],
    [128, 134, 'right', 134],
  ]) {
    // Stone dado base (y = 13..22) & timber cabinet housing (y = 23..55)
    clampBox(g, xBox0 - 1, DECK_Y + 1, 41, xBox1 + 1, 22, 83, P.stoneBody, 'ashlar');
    clampBox(g, xBox0 - 2, 22, 40, xBox1 + 2, 23, 84, P.stoneCap, 'ashlar');
    clampBox(g, xBox0, 24, 42, xBox1, 55, 82, P.cedarDark, 'timber');
    const stamp = wallFrame(g, face, plane);
    addNoticeBoardFace(g, stamp, face, plane, CZ, 25, 16, 27, P, glassSpecs);
  }

  // =========================================================================
  // 4. HANGING BRONZE TOWN LANTERNS & HERALDIC CREST BANNERS
  // =========================================================================
  // Central covered reading-veranda lanterns (south & north of decree monolith)
  addHangingBronzeLantern(g, CX, 68, 79, P);
  addHangingBronzeLantern(g, CX, 68, 45, P);
  // Four outer eaves corner lanterns
  for (const lx of [22, 141]) {
    for (const lz of [24, 99]) {
      addHangingBronzeLantern(g, lx, 71, lz, P);
    }
  }

  // Municipal crest banners (`clothParts`) hanging from forged bronze brackets on all 4 eaves
  clothSpecs.push(
    { pos: [48, 63, COL_Z1 + 5.5], size: [0.52, 1.05], tint: P.bannerCrimson, pin: 'top', amplitude: 0.05 },
    { pos: [116, 63, COL_Z1 + 5.5], size: [0.52, 1.05], tint: P.bannerBlue, pin: 'top', amplitude: 0.05 },
    { pos: [48, 63, COL_Z0 - 5.5], size: [0.52, 1.05], tint: P.bannerBlue, pin: 'top', amplitude: 0.05 },
    { pos: [116, 63, COL_Z0 - 5.5], size: [0.52, 1.05], tint: P.bannerCrimson, pin: 'top', amplitude: 0.05 },
    {
      pos: [COL_X0 - 5.5, 63, CZ],
      size: [0.56, 1.05],
      rotation: [0, -Math.PI * 0.5, 0],
      tint: P.bannerCrimson,
      pin: 'top',
      amplitude: 0.05,
    },
    {
      pos: [COL_X1 + 5.5, 63, CZ],
      size: [0.56, 1.05],
      rotation: [0, Math.PI * 0.5, 0],
      tint: P.bannerBlue,
      pin: 'top',
      amplitude: 0.05,
    }
  );

  // =========================================================================
  // 5. TWO-TIERED CLAY-TILE HIPPED ROOF & LOUVERED MONITOR COLLAR (y = 72..119)
  // =========================================================================
  // Exposed cedar rafter tails under all 4 lower eaves (y = 71..73)
  for (let x = 20; x <= 143; x += 6) {
    clampBox(g, x, 71, 18, x + 1, 72, COL_Z0, P.cedarDarkFlat, 'timber');
    clampBox(g, x, 71, COL_Z1, x + 1, 72, 105, P.cedarDarkFlat, 'timber');
  }
  for (let z = 22; z <= 101; z += 6) {
    clampBox(g, 16, 71, z, COL_X0, 72, z + 1, P.cedarDarkFlat, 'timber');
    clampBox(g, COL_X1, 71, z, 147, 72, z + 1, P.cedarDarkFlat, 'timber');
  }

  // Lower tier sweeping hipped clay-tile roof (x = 14..149, z = 16..107, y = 73..92)
  const lowHalfX = 67.5;
  const lowHalfZ = 45.5;
  for (let z = 16; z <= 107; z += 1) {
    for (let x = 14; x <= 149; x += 1) {
      const u = Math.abs(x - CX) / lowHalfX;
      const v = Math.abs(z - CZ) / lowHalfZ;
      const t = Math.max(u, v);
      if (t > 1.01) continue;
      // Subtle concave curved eave sweep
      const curve = Math.pow(Math.max(0, 1 - t), 0.85);
      const h = 73 + Math.round(19 * curve);
      const rib = (Math.floor(x / 5) % 2 === 0 && v > 0.25) || (Math.floor(z / 5) % 2 === 0 && u > 0.25) ? 1 : 0;
      clampBox(g, x, Math.max(73, h - 2), z, x, Math.min(92, h + rib), z, rib ? P.roofTile : P.roofTileAlt, 'tile');
    }
  }
  // Upturned decorative terracotta corner hip-ridge tiles on lower roof
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      clampBox(g, CX + sx * 65, 74, CZ + sz * 43, CX + sx * 68, 77, CZ + sz * 46, P.roofRidge, 'tile');
      clampBox(g, CX + sx * 67, 78, CZ + sz * 45, CX + sx * 68, 79, CZ + sz * 46, P.bronze, 'forged_metal');
    }
  }

  // Clerestory louvered timber-and-stone monitor collar (x = 44..119, z = 38..85, y = 90..99)
  clampBox(g, 44, 90, 38, 119, 99, 85, P.cedarDark, 'timber');
  // Projecting horizontal louvers & corner posts around the monitor collar
  for (const [mx, mz] of [
    [44, 38],
    [117, 38],
    [44, 83],
    [117, 83],
  ]) {
    clampBox(g, mx - 1, 90, mz - 1, mx + 3, 99, mz + 3, P.cedarWarmFlat, 'timber');
  }
  for (let ly = 92; ly <= 97; ly += 2) {
    clampBox(g, 47, ly, 37, 116, ly, 37, P.cedarWarmFlat, 'timber');
    clampBox(g, 47, ly, 86, 116, ly, 86, P.cedarWarmFlat, 'timber');
    clampBox(g, 43, ly, 41, 43, ly, 82, P.cedarWarmFlat, 'timber');
    clampBox(g, 120, ly, 41, 120, ly, 82, P.cedarWarmFlat, 'timber');
  }

  // Upper tier hipped clay-tile pavilion roof (x = 34..129, z = 30..93, y = 98..113)
  const upHalfX = 47.5;
  const upHalfZ = 31.5;
  for (let z = 30; z <= 93; z += 1) {
    for (let x = 34; x <= 129; x += 1) {
      const u = Math.abs(x - CX) / upHalfX;
      const v = Math.abs(z - CZ) / upHalfZ;
      const t = Math.max(v, Math.max(0, (u - 0.34) / 0.66));
      if (t > 1.01) continue;
      const h = 98 + Math.round(15 * Math.max(0, 1 - t));
      const rib = Math.floor(x / 4) % 2 === 0 ? 1 : 0;
      clampBox(g, x, Math.max(98, h - 2), z, x, h + rib, z, rib ? P.roofTile : P.roofTileAlt, 'tile');
    }
  }
  // Ornate terracotta ridge spine & bronze municipal finial spire (y = 113..119)
  clampBox(g, 64, 113, CZ - 2, 100, 115, CZ + 2, P.roofRidge, 'tile');
  clampBox(g, 66, 116, CZ - 1, 98, 116, CZ + 1, P.bronze, 'forged_metal');
  for (const fx of [66, 98]) {
    clampBox(g, fx - 1, 116, CZ - 1, fx + 1, 118, CZ + 1, P.bronzeBright, 'forged_metal');
  }
  clampBox(g, CX - 2, 116, CZ - 2, CX + 2, 117, CZ + 2, P.bronze, 'forged_metal');
  clampBox(g, CX - 1, 118, CZ - 1, CX + 1, 118, CZ + 1, P.bronzeBright, 'forged_metal');
  clampBox(g, CX, 119, CZ, CX, 119, CZ, P.bronzeBright, 'forged_metal');

  // =========================================================================
  // 6. LOCAL WORLD-SPACE MAPPING FOR `glassPanes` & `clothParts`
  // =========================================================================
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - cx) * VOXEL_SIZE),
      r4((y - minVY) * VOXEL_SIZE),
      r4((z - cz) * VOXEL_SIZE),
    ]);

  const glassPanes = Object.freeze(
    glassSpecs.map((gs) => {
      const side = gs.face === 'left' || gs.face === 'right';
      const sign = gs.face === 'left' || gs.face === 'rear' ? -1 : 1;
      const vx = side ? gs.plane + sign * gs.d : gs.u;
      const vz = side ? gs.u : gs.plane + sign * gs.d;
      const pane = {
        position: local(vx, gs.v, vz),
        size: Object.freeze(gs.size),
        tint: gs.tint,
      };
      if (side) {
        pane.rotation = Object.freeze([0, r4(Math.PI * 0.5), 0]);
      }
      return Object.freeze(pane);
    })
  );

  const clothParts = Object.freeze(
    clothSpecs.map((cs, idx) => {
      const part = {
        position: local(cs.pos[0], cs.pos[1], cs.pos[2]),
        size: Object.freeze(cs.size),
        tint: cs.tint,
        pin: cs.pin,
        amplitude: cs.amplitude,
        phase: r3(idx * 0.79),
      };
      if (cs.rotation) {
        part.rotation = Object.freeze(cs.rotation.map((v) => r4(v)));
      }
      return Object.freeze(part);
    })
  );

  const h = finish(entryId, g, ctx, {
    facadePlan,
    interiorMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.kineticParts = kineticParts;
  h.roomKit = roomKit;
  return h;
}

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  build,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_gate_bulletin_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.8 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.2 }) }),
  }),
  Object.freeze({
    id: 'sock_gate_bulletin_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 0.7 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.9 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  functionalSlotType: 'workbench_anvil',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'gate_bulletin_kiosk_station',
      kind: 'station',
      domain: 'civic_notice',
      socket: 'sock_gate_bulletin_station',
      at: Object.freeze([0, 0.9, 0.7]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[8.5,7.5,7.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"covered_civic_notice_shelter","floorId":0,"kind":"hall","x":0,"z":0,"hx":3,"hz":2.4,"floorY":0,"ceiling":3.5}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"covered_civic_notice_shelter"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"covered_civic_notice_shelter","floorId":0,"kind":"hall","x":-1.3825,"z":0,"hx":1.6175,"hz":2.4,"floorY":0,"ceiling":3.5},{"roomId":"covered_civic_notice_shelter_alcove","floorId":0,"floorY":0,"ceiling":3.5,"kind":"alcove","x":1.7425,"z":0,"hx":1.2575,"hz":2.4}],"connectors":[{"id":"door_alt_covered_civic_notice_shelter_alcove","kind":"doorway","from":"covered_civic_notice_shelter","to":"covered_civic_notice_shelter_alcove","points":[[-0.412,0,0],[0.988,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.3825,0,0]},{"id":"covered_civic_notice_shelter_alcove_target","kind":"room","at":[1.7425,0,0]}],"parts":[{"id":"finish_trim","roomId":"covered_civic_notice_shelter"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

const _ROOMKIT_FLOORS = Object.freeze([0]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
  }
  return handle;
}
export const buildVisual = build;
