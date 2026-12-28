/**
 * @file src/content/packs/buildings_civic/cultural_pavilions_and_clocktowers/pav_greyharbor_tideclock_bandstand.js
 * Greyharbor Tide-Clock Bandstand (`coastal_saltmarsh_harbor`, `kingdom_greyharbor_south`).
 *
 * Sculpted at VS = 0.05m (7.60m W x 7.40m H x 7.60m D -> 152 x 148 x 152 vox):
 * - Open octagonal sea-granite harbor waterfront concert bandstand (ZERO static fluids!)
 * - Crowned by a scalloped oxidized verdigris-copper ogee dome with standing brass ribs
 *   and a maritime compass weathervane peaking at exact 7.40m (y = 147)
 * - Turned dark-timber railings, 8 fluted harbor columns with scrolled knee braces,
 *   wide front/rear entry stair openings (1.60m clear width)
 * - Brass tide-dial frieze wrapping the octagonal entablature (`emissive_rune` glowing
 *   sea-glass dials) and 8 glowing perimeter nautical sea-lanterns
 * - Inlaid brass maritime compass deck, curved musician benches, and corner bollard planters
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  clearBox,
  clearOctagon,
  drawBeam6,
  drawHangingLantern,
  drawPostLantern,
  drawTurnedBalustrade,
  fillBox,
  fillCylinder,
  fillOctagon,
  finishPavilionHandle,
  hash2,
  makeToneNoise,
  pinFootprintBounds,
} from './pavilion_helpers.js';

export const entryId = 'pav_greyharbor_tideclock_bandstand';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const CANONICAL_SUB_BIOME_ID = 'coastal_saltmarsh_harbor';
export const ATLAS_BELT_ID = 'eastmere_lowlands';
export const POLITY_ID = 'kingdom_greyharbor_south';
export const DOOR_CLEAR_WIDTH_M = 1.6; // 32 vox unobstructed (x = 64..95)
export const DOOR_CLEAR_HEIGHT_M = 2.5; // 50 vox unobstructed (y = 14..63)

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'tile',
  'brass',
  'iron',
  'fabric',
  'glass',
  'foliage',
  'glaze',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function buildGrid() {
  // Occupied exact bounds: X = 4..155 (152 = 7.60m), Y = 0..147 (148 = 7.40m), Z = 4..155 (152 = 7.60m)
  const g = new VoxelCraftGrid(160, 154, 160, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 155;
  const zMin = 4;
  const zMax = 155;
  const cx = 80;
  const cz = 80;

  const seaStoneXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x6f777b,
    plane: 'xz',
    blockW: 10,
    blockD: 10,
    mortarHex: 0x454b4f,
    variation: 0.06,
    seed: 3203,
  });
  const seaStoneXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x666e73,
    plane: 'xy',
    courseH: 5,
    blockW: 12,
    mortarHex: 0x3e4448,
    variation: 0.06,
    seed: 3209,
  });
  const trimStone = (x, y, z) => lerpColorHex(0x8e9696, 0xb7beb9, hash2(x >> 2, (y + z) >> 2, 3217));
  const teakDeck = paint('timber', 0x6a4930, { plane: 'xz', grainAxis: 'x', plankW: 4, plankLen: 20, variance: 0.07 });
  const darkTimber = paint('timber', 0x2b221e, { plane: 'xy', plankW: 4, plankLen: 14, variance: 0.06 });
  const navyFrieze = paint('timber', 0x1e3347, { plane: 'xy', plankW: 5, plankLen: 16, variance: 0.05 });
  const endgrainFn = paint('endgrain', 0x5c3e26, { variance: 0.06 });
  const verdigrisFn = (x, y, z) => {
    const course = Math.floor(y / 3);
    const col = Math.floor((x + z + (course & 1) * 3) / 6);
    const h = hash2(col, course, 3229);
    const heightPatina = clamp((y - 78) / 42, 0, 1);
    const base = lerpColorHex(0x2d786b, 0x68baa3, clamp(0.28 + h * 0.42 + heightPatina * 0.25, 0, 1));
    return shadeColorHex(base, (course % 2 === 0) ? 0.93 : 1.07);
  };
  const brassFn = (x, y, z) => {
    const b = Math.floor(y / 5) % 2 === 0 ? 0 : 0.14;
    return lerpColorHex(0xb5832c, 0xf2cb64, clamp(0.45 + b + 0.18 * Math.sin(x * 0.2 + z * 0.2), 0, 1));
  };
  const ironFn = paint('metal', 0x262c34, { variance: 0.05 });
  const pennantNavy = (x, y) => shadeColorHex(0x1f3f5c, ((x + y) % 5 === 0) ? 0.94 : 1.06);
  const compassGlaze = (x, y, z) => {
    const dx = x - cx;
    const dz = z - cz;
    const r = Math.hypot(dx, dz);
    if (r < 4.5) return 0xf2ca5e;
    const ang = Math.atan2(dz, dx);
    const star = Math.abs(Math.cos(ang * 4));
    if (r < 17) return star > 0.56 ? 0x1e5370 : 0xe4dcc6;
    return (Math.floor(r / 3) & 1) === 0 ? 0x2b7578 : 0xcfc4a8;
  };
  const seaGrass = makeToneNoise(0x3e6f4a, 0x689159, 3251, 2);
  const tideGlow = (u, v) => {
    const wave = Math.sin(u * 0.65) * 0.5 + 0.5;
    return lerpColorHex(0x63d9d2, 0xe8fbff, clamp(0.35 + wave * 0.5, 0, 1));
  };
  const lanternGlow = (x, y) => lerpColorHex(0x9cebd8, 0xfff1ba, clamp((y % 5) / 4, 0, 1));
  const beaconGlass = (x, y) => lerpColorHex(0x88deda, 0xd8ffff, 0.4 + 0.35 * Math.sin((x + y) * 0.25));

  // ---------------------------------------------------------------------------
  // 1. Octagonal Sea-Granite Podium, Unified Quay Terrace & Wide Entry Stairs (y = 0..13)
  // ---------------------------------------------------------------------------
  // Unified low dry granite harbor quay terrace tying all four corner mooring bollards together
  fillBox(g, xMin + 4, 0, zMin + 4, xMax - 4, 3, zMax - 4, seaStoneXZ, 'stone');
  fillOctagon(g, cx, cz, 0, 5, 68, seaStoneXZ, 'stone');
  fillOctagon(g, cx, cz, 6, 9, 60, seaStoneXY, 'stone');
  fillOctagon(g, cx, cz, 10, 13, 55, seaStoneXY, 'ashlar');
  fillOctagon(g, cx, cz, 12, 13, 57, trimStone, 'ashlar', 52);
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, seaStoneXY, 'stone');

  // Four grounded harbor mooring-bollard corner piers connected seamlessly via stone causeways
  for (const [bx, bz] of [[12, 12], [134, 12], [12, 134], [134, 134]]) {
    fillBox(g, bx, 0, bz, bx + 13, 7, bz + 13, seaStoneXY, 'stone');
    fillBox(g, bx + 2, 8, bz + 2, bx + 11, 10, bz + 11, trimStone, 'ashlar');
    fillBox(g, bx + 3, 10, bz + 3, bx + 10, 12, bz + 10, seaGrass, 'foliage');
    for (let dx = 3; dx <= 9; dx += 3) {
      fillBox(g, bx + dx, 12, bz + 4, bx + dx + 1, 14, bz + 5, seaGrass, 'foliage');
    }
    fillCylinder(g, bx + 6, bz + 6, 10, 17, 2.3, ironFn, 'iron');
    fillCylinder(g, bx + 6, bz + 6, 18, 19, 3.0, brassFn, 'brass');
  }

  // Broad unobstructed front (+Z) and rear (-Z) quay entry stairs (x = 64..95 = 1.60m clear!)
  for (const dir of [1, -1]) {
    for (let step = 0; step < 4; step += 1) {
      const topY = 4 + step * 3;
      const zStart = dir > 0 ? 155 - step * 6 : 4 + step * 6;
      const zEnd = dir > 0 ? 128 : 31;
      fillBox(g, 60, 0, Math.min(zStart, zEnd), 99, topY, Math.max(zStart, zEnd), seaStoneXZ, 'stone');
    }
    // Flanking stone stair cheek walls + harbor cap-post sea-lanterns (outside x = 64..95!)
    const zOuter = dir > 0 ? 148 : 11;
    const zInner = dir > 0 ? 128 : 31;
    for (const wx of [58, 96]) {
      fillBox(g, wx, 0, Math.min(zOuter, zInner), wx + 5, 17, Math.max(zOuter, zInner), seaStoneXY, 'ashlar');
      fillBox(g, wx - 1, 17, Math.min(zOuter, zInner), wx + 6, 18, Math.max(zOuter, zInner), trimStone, 'ashlar');
      drawPostLantern(g, wx + 3, 19, zOuter, 12, trimStone, 'ashlar', ironFn, 'iron', lanternGlow);
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Elevated Teak Concert Deck, Brass Compass Rose & Musician Benches (y = 14)
  // ---------------------------------------------------------------------------
  fillOctagon(g, cx, cz, 14, 14, 53, teakDeck, 'timber');
  fillCylinder(g, cx, cz, 13, 14, 19, compassGlaze, 'glaze');
  fillCylinder(g, cx, cz, 14, 14, 5.5, brassFn, 'brass', 2.8);
  fillCylinder(g, cx, cz, 14, 14, 19.5, brassFn, 'brass', 18.0);

  // Subtle curved low musician benches tucked along E and W inner perimeter (clear of N-S aisle!)
  for (const sx of [-1, 1]) {
    const bx = cx + sx * 30;
    fillBox(g, bx - 4, 15, cz - 14, bx + 4, 18, cz + 14, darkTimber, 'timber');
    fillBox(g, bx - 5, 19, cz - 15, bx + 5, 20, cz + 15, endgrainFn, 'endgrain');
    // Small brass music stand anchored adjacent to each bench
    const mx = cx + sx * 21;
    fillBox(g, mx - 1, 15, cz - 1, mx + 1, 27, cz + 1, brassFn, 'brass');
    fillBox(g, mx - 2, 27, cz - 4, mx + 2, 31, cz + 4, darkTimber, 'timber');
  }

  // ---------------------------------------------------------------------------
  // 3. 8 Fluted Timber Columns, Turned Railings & Knee Braces (y = 15..67)
  // ---------------------------------------------------------------------------
  const colRingR = 49;
  const colCoords = [];
  for (let i = 0; i < 8; i += 1) {
    const ang = ((i + 0.5) / 8) * Math.PI * 2;
    const colX = Math.round(cx + Math.cos(ang) * colRingR);
    const colZ = Math.round(cz + Math.sin(ang) * colRingR);
    colCoords.push([colX, colZ, ang]);

    // Stone pedestal base + turned dark timber shaft + brass rings
    fillBox(g, colX - 4, 14, colZ - 4, colX + 3, 24, colZ + 3, trimStone, 'ashlar');
    fillBox(g, colX - 3, 25, colZ - 3, colX + 2, 26, colZ + 2, brassFn, 'brass');
    fillBox(g, colX - 2, 27, colZ - 2, colX + 1, 61, colZ + 1, darkTimber, 'timber');
    fillBox(g, colX - 3, 44, colZ - 3, colX + 2, 45, colZ + 2, brassFn, 'brass');
    fillBox(g, colX - 4, 61, colZ - 4, colX + 3, 63, colZ + 3, brassFn, 'brass');
    fillBox(g, colX - 4, 64, colZ - 4, colX + 3, 66, colZ + 3, darkTimber, 'timber');

    // Scrolled diagonal knee braces linking column top to ring beam
    const nextAng = ((i + 1.5) / 8) * Math.PI * 2;
    const prevAng = ((i - 0.5) / 8) * Math.PI * 2;
    for (const neighborAng of [nextAng, prevAng]) {
      const tx = Math.round(colX + (Math.cos(neighborAng) * colRingR + cx - colX) * 0.28);
      const tz = Math.round(colZ + (Math.sin(neighborAng) * colRingR + cz - colZ) * 0.28);
      drawBeam6(g, colX, 51, colZ, tx, 64, tz, darkTimber, 'timber', 1, 1, 1);
    }

    // Exterior wrought-iron bracket + hanging perimeter glowing nautical sea-lantern
    const lx = Math.round(cx + Math.cos(ang) * (colRingR + 10));
    const lz = Math.round(cz + Math.sin(ang) * (colRingR + 10));
    drawBeam6(g, colX, 65, colZ, lx, 65, lz, ironFn, 'iron', 1, 1, 1);
    drawHangingLantern(g, lx, 65, lz, 4, ironFn, 'iron', brassFn, lanternGlow);
  }

  // Turned dark-timber balustrades on 6 side bays (leaving +Z front bay i=1 and -Z rear bay i=5 wide OPEN!)
  for (let i = 0; i < 8; i += 1) {
    if (i === 1 || i === 5) continue;
    const [x0, z0] = colCoords[i];
    const [x1, z1] = colCoords[(i + 1) % 8];
    drawTurnedBalustrade(g, x0, z0, x1, z1, 16, 17, darkTimber, 'timber', brassFn, 'brass');
  }

  // ---------------------------------------------------------------------------
  // 4. Navy Timber & Brass Tide-Dial Entablature Frieze (y = 64..77)
  // ---------------------------------------------------------------------------
  fillOctagon(g, cx, cz, 64, 67, 54, darkTimber, 'timber', 43);
  fillOctagon(g, cx, cz, 66, 67, 56, brassFn, 'brass', 52);
  fillOctagon(g, cx, cz, 68, 74, 53, navyFrieze, 'timber', 45);
  fillOctagon(g, cx, cz, 75, 76, 57, brassFn, 'brass', 45);
  // Subtle nautical pennant bannerets draped beneath side eaves
  for (const sx of [-1, 1]) {
    fillBox(g, cx + sx * 51, 56, cz - 4, cx + sx * 52, 65, cz + 3, pennantNavy, 'fabric');
    fillBox(g, cx + sx * 51, 64, cz - 5, cx + sx * 52, 65, cz + 4, brassFn, 'brass');
  }

  // Brass circular tide-clock dials embossed around all 4 cardinal frieze faces!
  for (const [fx, fz, isZ, dir] of [
    [cx, 132, true, 1],
    [cx, 27, true, -1],
    [132, cz, false, 1],
    [27, cz, false, -1],
  ]) {
    const r = 4.6;
    for (let dy = -5; dy <= 5; dy += 1) {
      for (let du = -5; du <= 5; du += 1) {
        const d = Math.hypot(du, dy);
        if (d > 5.8) continue;
        const isCore = d <= r - 0.8;
        const mat = isCore ? 'emissive_rune' : 'brass';
        const col = isCore ? tideGlow(du, dy) : brassFn(fx + du, 71 + dy, fz);
        if (isZ) {
          g.set(fx + du, 71 + dy, fz, col, mat);
          g.set(fx + du, 71 + dy, fz - dir, col, mat);
          g.set(fx + du, 71 + dy, fz - dir * 2, col, mat);
        } else {
          g.set(fx, 71 + dy, fz + du, col, mat);
          g.set(fx - dir, 71 + dy, fz + du, col, mat);
          g.set(fx - dir * 2, 71 + dy, fz + du, col, mat);
        }
      }
    }
    // High/low tide bar pointer proud at center
    if (isZ) {
      fillBox(g, fx - 2, 71, fz + dir, fx + 2, 72, fz + dir, ironFn, 'iron');
    } else {
      fillBox(g, fx + dir, 71, fz - 2, fx + dir, 72, fz + 2, ironFn, 'iron');
    }
  }

  // Interior coffered ceiling soffit bracing beneath the dome
  fillOctagon(g, cx, cz, 75, 76, 48, darkTimber, 'timber');
  for (let i = 0; i < 8; i += 1) {
    const ang = ((i + 0.5) / 8) * Math.PI * 2;
    drawBeam6(g, cx, 75, cz, Math.round(cx + Math.cos(ang) * 48), 75, Math.round(cz + Math.sin(ang) * 48), brassFn, 'brass', 1, 1, 1);
  }

  // ---------------------------------------------------------------------------
  // 5. Scalloped Verdigris-Copper Ogee Dome & Brass Ribs (y = 76..118)
  // ---------------------------------------------------------------------------
  // Scalloped copper eave valance fringe around all 8 sides
  for (let deg = 0; deg < 360; deg += 2) {
    const rad = (deg * Math.PI) / 180;
    const scallop = Math.round(Math.sin(rad * 16) * 1.5 + 1.5);
    const px = Math.round(cx + Math.cos(rad) * 56);
    const pz = Math.round(cz + Math.sin(rad) * 56);
    for (let y = 76 - scallop; y <= 77; y += 1) {
      fillBox(g, px, y, pz, px + 1, y, pz + 1, y === 76 - scallop ? brassFn : verdigrisFn, y === 76 - scallop ? 'brass' : 'tile');
    }
  }

  // Graceful curved ogee dome silhouette (t=0..1 -> y=77..117)
  for (let y = 77; y <= 117; y += 1) {
    const t = (y - 77) / 40;
    // Ogee curve: broad swelling bell shoulder gracefully curving inward to reverse flare
    const r = Math.max(9.5, 56 * Math.pow(1 - t, 0.78) * (1 + 0.14 * Math.sin(t * Math.PI)) - 4 * t * t);
    const innerR = Math.max(-1, r - 4.0);
    const isBand = y === 77 || y === 93 || y === 107 || y === 117;
    fillOctagon(g, cx, cz, y, y, r, isBand ? brassFn : verdigrisFn, isBand ? 'brass' : 'tile', innerR);
    // 8 proud gilded-brass standing ribs climbing the dome corners
    for (let i = 0; i < 8; i += 1) {
      const ang = ((i + 0.5) / 8) * Math.PI * 2;
      const rx = Math.round(cx + Math.cos(ang) * (r + 0.4));
      const rz = Math.round(cz + Math.sin(ang) * (r + 0.4));
      fillBox(g, rx - 1, y, rz - 1, rx + 1, y, rz + 1, brassFn, 'brass');
    }
  }
  // Hollow lower dome belly safely without slicing through the narrow upper cupola neck
  clearOctagon(g, cx, cz, 78, 99, 18);

  // ---------------------------------------------------------------------------
  // 6. Open Harbor Beacon Cupola & Maritime Compass Weathervane (y = 118..147)
  // ---------------------------------------------------------------------------
  fillOctagon(g, cx, cz, 116, 119, 14, brassFn, 'brass');
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2;
    const px = Math.round(cx + Math.cos(ang) * 10);
    const pz = Math.round(cz + Math.sin(ang) * 10);
    fillBox(g, px, 120, pz, px + 1, 127, pz + 1, brassFn, 'brass');
  }
  // 4x8x4 luminous harbor beacon glass & 2x6x2 emissive_rune core
  fillCylinder(g, cx, cz, 120, 126, 5.2, beaconGlass, 'glass', 3.1);
  fillBox(g, cx - 2, 120, cz - 2, cx + 1, 126, cz + 1, lanternGlow, 'emissive_rune');
  fillOctagon(g, cx, cz, 127, 130, 13, verdigrisFn, 'tile');
  fillOctagon(g, cx, cz, 131, 133, 8, verdigrisFn, 'tile');
  fillCylinder(g, cx, cz, 133, 136, 4.2, brassFn, 'brass');

  // Maritime compass rose weathervane mast peaking cleanly at y = 146..147 (exact 7.40m!)
  fillBox(g, cx - 1, 136, cz - 1, cx, 147, cz, brassFn, 'brass');
  // Cardinal N-S-E-W compass arms (2-vox thick surviving LOD1)
  fillBox(g, cx - 13, 139, cz - 1, cx + 12, 140, cz, ironFn, 'iron');
  fillBox(g, cx - 1, 139, cz - 13, cx, 140, cz + 12, ironFn, 'iron');
  fillBox(g, cx - 14, 138, cz - 2, cx - 12, 142, cz + 1, brassFn, 'brass');
  fillBox(g, cx + 11, 138, cz - 2, cx + 13, 142, cz + 1, brassFn, 'brass');
  fillBox(g, cx - 2, 138, cz - 14, cx + 1, 142, cz - 12, brassFn, 'brass');
  fillBox(g, cx - 2, 138, cz + 11, cx + 1, 142, cz + 13, brassFn, 'brass');
  // Sweeping gilded arrow weathervane blade above compass arms
  fillBox(g, cx - 10, 143, cz - 1, cx + 10, 144, cz, brassFn, 'brass');
  fillBox(g, cx + 8, 142, cz - 1, cx + 13, 145, cz, brassFn, 'brass');
  fillBox(g, cx - 12, 142, cz - 1, cx - 8, 146, cz, brassFn, 'brass');

  // Final safety sweep ensuring unobstructed 1.60m clear N-S entry approaches & concert aisle
  clearBox(g, 64, 15, 4, 95, 63, 155);
  clearBox(g, 64, 10, 128, 95, 63, 155);
  clearBox(g, 64, 10, 4, 95, 63, 31);

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_harbor_podium`,
      minX: -3.2,
      maxX: 3.2,
      minZ: -3.2,
      maxZ: 3.2,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_entry_stair_south`,
      minX: -0.8,
      maxX: 0.8,
      minZ: 2.35,
      maxZ: 3.75,
      topY: 0.7,
      bottomY: 0.2,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_concert_deck`,
      minX: -2.4,
      maxX: 2.4,
      minZ: -2.4,
      maxZ: 2.4,
      topY: 0.75,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'timber',
    }),
    Object.freeze({
      id: `span_${entryId}_compass_medallion`,
      minX: -0.95,
      maxX: 0.95,
      minZ: -0.95,
      maxZ: 0.95,
      topY: 0.75,
      bottomY: 0.65,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'glaze',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishPavilionHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.12,
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '灰港潮钟海滨乐亭',
  nameEn: 'Greyharbor Tide-Clock Bandstand',
  biomeId: BIOME_ID,
  canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  fluidContainers,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
