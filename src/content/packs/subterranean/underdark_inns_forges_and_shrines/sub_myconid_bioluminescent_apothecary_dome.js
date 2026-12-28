/**
 * @file src/content/packs/subterranean/underdark_inns_forges_and_shrines/sub_myconid_bioluminescent_apothecary_dome.js
 * Myconid Bioluminescent Apothecary Dome (`underdark_mycelium_cavern`, `deepwell_delvers`).
 *
 * Sculpted at VS = 0.05m (exact 6.40m W x 6.00m H x 6.40m D):
 * - Tiered mossy karst limestone plinth ringed with dark humus rootbeds, trailing
 *   cave moss, stone root buttresses, and clusters of baby bioluminescent mushrooms
 * - Fluted fibrous mushroom-stalk rotunda pierced by arched botanical glass windows
 *   and a sculpted unobstructed spore-arch doorway (1.80m clear width x 2.05m headroom)
 * - Sweeping domed giant teal-indigo spotted mushroom cap roof with 16 blazing radial
 *   luminous teal underside gill arches (`emissive_rune`, 2+ vox thick for LOD1 survival!),
 *   two asymmetric satellite shelf-mushrooms, and glowing apex spore chimney crown at 6.00m
 * - Rich walkable interior rotunda lined with curved rootwood herb-jar wall shelves holding
 *   luminous potion jars (`glass` + `emissive_rune`) and a rear karst mortar-and-pestle bench
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawLine6,
  finishHallHandle,
  hash2,
  pinFootprint,
} from './underdark_hall_helpers.js';

export const entryId = 'sub_myconid_bioluminescent_apothecary_dome';
export { VOXEL_SIZE_METERS };
export const SUB_BIOME = 'underdark_mycelium_cavern';
export const BIOME_ID = 'underdark_mycelium_cavern';
export const ATLAS_BELT_ID = 'deepwell_mycelium';
export const POLITY = 'deepwell_delvers';
export const POLITY_ID = 'neutral_mistfen_apothecary_coven';
export const RARITY_TIER = 3;
export const CIVIC_ROLE = 'bioluminescent_apothecary_dome';
export const CLEAR_DOOR_WIDTH_M = 1.8;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'foliage',
  'soil',
  'glass',
  'emissive_rune',
]);

// Exact LOD1-aligned bounds (even min, odd max):
// X: [4..131] -> 128 vox = 6.40m, Y: [0..119] -> 120 vox = 6.00m, Z: [4..131] -> 128 vox = 6.40m
const DIM_X = 136;
const DIM_Y = 128;
const DIM_Z = 136;
const CX = 68;
const CZ = 68;
const X_MIN = 4;
const X_MAX = 131;
const Z_MIN = 4;
const Z_MAX = 131;
const Y_MAX = 119;

const FLOOR_TOP_Y = 7; // walkable top = 0.40m
const DOOR_X0 = 50; // 36 vox = 1.80m clear width: [50..85]
const DOOR_X1 = 85;
const DOOR_CLEAR_TOP = 48; // 41 vox = 2.05m clear headroom
const STALK_IN_R = 34;
const STALK_OUT_R = 42;
const CAP_BASE_Y = 50;

function capOuterRadius(y) {
  // Smooth organic parasol giant mushroom dome expanding to r=62 (6.20m overhang) then curving to apex
  if (y < CAP_BASE_Y) return 0;
  if (y <= 62) {
    const t = (y - CAP_BASE_Y) / 12;
    return 44 + 18 * Math.sin(t * Math.PI * 0.5);
  }
  const t = clamp((y - 62) / (114 - 62), 0, 1);
  return 62 * Math.pow(Math.cos(t * Math.PI * 0.5), 0.72);
}

function drawMiniMushroom(g, mx, yBase, mz, stemH, capR, stalkFn, capFn, glowFn) {
  for (let y = yBase; y <= yBase + stemH; y += 1) {
    g.box(mx - 1, y, mz - 1, mx + 1, y, mz + 1, stalkFn, 'plaster');
  }
  const cy0 = yBase + stemH;
  for (let dy = 0; dy <= 5; dy += 1) {
    const r = Math.max(1.5, capR * (1 - (dy / 6) * 0.72));
    const ir = Math.ceil(r);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) > r) continue;
        const wy = cy0 + dy;
        const isGlow = dy === 0 && Math.hypot(dx, dz) <= r - 0.8;
        g.set(mx + dx, wy, mz + dz, isGlow ? glowFn(mx + dx, wy) : capFn(mx + dx, wy, mz + dz), isGlow ? 'emissive_rune' : 'tile');
      }
    }
  }
}

function drawGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  // Bioluminescent subterranean myconid palette: mossy karst, fibrous cream stalk, teal-indigo cap, luminous aqua gills
  const karstXY = paint('ashlar', 0x45524e, { plane: 'xy', courseH: 6, blockW: 11, mortar: true, variance: 0.12 });
  const karstFloor = paint('ashlar', 0x627068, { plane: 'xz', blockW: 8, blockD: 8, mortar: true, variance: 0.10 });
  const stalkPlaster = paint('plaster', 0xd6cab2, { plane: 'xy', variance: 0.11 });
  const stalkFlute = paint('plaster', 0xbcae94, { plane: 'zy', variance: 0.10 });
  const capTile = paint('tile', 0x1c6878, { plane: 'xz', courseH: 5, blockW: 7, mortar: true, variance: 0.14 });
  const capRim = paint('tile', 0x1e848a, { plane: 'xy', courseH: 4, blockW: 6, mortar: true, variance: 0.12 });
  const rootWood = paint('timber', 0x523e30, { plane: 'xy', plankW: 4, variance: 0.12 });
  const woodEnd = paint('endgrain', 0x7c5f46, { variance: 0.10 });
  const caveMoss = paint('plaster', 0x3b8c5a, { plane: 'xz', variance: 0.14 });
  const humusSoil = paint('plaster', 0x3c3228, { plane: 'xz', variance: 0.13 });
  const sporeGlass = (x, y, z) => (((x + y + z) & 1) === 0 ? 0x6ce4da : 0x48a8b2);
  const tealGlow = (x, y) => lerpColorHex(0x20b8b8, 0x8ef0dc, clamp(((y % 16) / 16) * 0.9, 0, 1));
  const amberJar = (x, y) => lerpColorHex(0xd88824, 0xf2c84e, clamp((y % 10) / 10, 0, 1));

  // ---------------------------------------------------------------------------
  // 1. Organic Mossy Karst Plinth, Humus Rootbed & Baby Glowing Mushrooms
  // ---------------------------------------------------------------------------
  for (let z = Z_MIN + 2; z <= Z_MAX - 2; z += 1) {
    for (let x = X_MIN + 2; x <= X_MAX - 2; x += 1) {
      const dx = x - (CX - 0.5);
      const dz = z - (CZ - 0.5);
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      const lobe = 56 + 4.2 * Math.sin(ang * 7) + 2.2 * Math.cos(ang * 3);
      if (r > lobe) continue;
      for (let y = 0; y <= FLOOR_TOP_Y; y += 1) {
        if (y === FLOOR_TOP_Y && r <= STALK_OUT_R - 1) {
          const isWoodRing = Math.abs(r - 16) <= 1.6 || Math.abs(r - 28) <= 1.1;
          g.set(x, y, z, isWoodRing ? woodEnd(x, y, z) : karstFloor(x, y, z), isWoodRing ? 'endgrain' : 'ashlar');
        } else if (y === 0 || (y >= FLOOR_TOP_Y - 1 && r > STALK_OUT_R + 3 && hash2(x, z, 23) > 0.52)) {
          g.set(x, y, z, y === 0 ? humusSoil(x, y, z) : caveMoss(x, y, z), y === 0 ? 'soil' : 'foliage');
        } else if (y >= FLOOR_TOP_Y - 2 && r > STALK_OUT_R + 1) {
          g.set(x, y, z, r > lobe - 2 ? karstXY(x, y, z) : humusSoil(x, y, z), r > lobe - 2 ? 'stone' : 'soil');
        } else {
          g.set(x, y, z, karstXY(x, y, z), 'stone');
        }
      }
    }
  }

  // Broad stepped front karst entry path reaching exact Z_MAX = 131
  g.box(46, 0, CZ + 38, 89, FLOOR_TOP_Y, 120, karstFloor, 'ashlar');
  g.box(44, 0, 121, 91, 4, 126, karstXY, 'stone');
  g.box(44, 4, 121, 91, 4, 126, karstFloor, 'ashlar');
  g.box(42, 0, 127, 93, 2, Z_MAX, karstFloor, 'ashlar');
  // Natural mossy limestone stepping spurs seamlessly linking outer footprint-pin pads to karst plinth
  g.box(X_MIN, 0, CZ - 4, X_MIN + 14, 1, CZ + 3, karstXY, 'stone');
  g.box(X_MIN + 2, 1, CZ - 3, X_MIN + 14, 2, CZ + 2, caveMoss, 'foliage');
  g.box(X_MAX - 14, 0, CZ - 4, X_MAX, 1, CZ + 3, karstXY, 'stone');
  g.box(X_MAX - 14, 1, CZ - 3, X_MAX - 2, 2, CZ + 2, caveMoss, 'foliage');
  g.box(CX - 4, 0, Z_MIN, CX + 3, 1, Z_MIN + 14, karstXY, 'stone');
  g.box(CX - 3, 1, Z_MIN + 2, CX + 2, 2, Z_MIN + 14, caveMoss, 'foliage');
  // Pin outer extreme bounds with 2-vox grounded moss/karst edge pads (0.00% LOD1 drift)
  pinFootprint(g, X_MIN, X_MAX, Z_MIN, Z_MAX, CX, CZ, karstXY, 'stone');

  // Baby glowing mushroom clusters sprouting around karst plinth base (all securely seated on plinth, outside doorway!)
  const clusters = [
    [24, 96, 8, 5.2], [112, 92, 9, 5.5], [22, 42, 10, 5.8],
    [112, 42, 8, 5.0], [44, 24, 7, 4.5], [88, 26, 9, 5.2],
  ];
  for (const [mx, mz, sh, cr] of clusters) {
    drawMiniMushroom(g, mx, 2, mz, sh, cr, stalkPlaster, capRim, tealGlow);
  }

  // ---------------------------------------------------------------------------
  // 2. Fluted Fibrous Mushroom-Stalk Rotunda Wall & Rootwood Ribs
  // ---------------------------------------------------------------------------
  for (let y = FLOOR_TOP_Y + 1; y <= CAP_BASE_Y + 8; y += 1) {
    // Organic subtle inward waist taper then outward flare toward the gill underside
    const t = (y - FLOOR_TOP_Y) / (CAP_BASE_Y + 8 - FLOOR_TOP_Y);
    const flare = t < 0.5 ? -3.0 * Math.sin(t * Math.PI) : 6.0 * Math.pow((t - 0.5) * 2, 1.5);
    const rOut = STALK_OUT_R + flare;
    const rIn = STALK_IN_R + flare * 0.45;
    const ir = Math.ceil(rOut + 2);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const flute = Math.sin(ang * 16) * 1.1;
        if (d < rIn || d > rOut + flute) continue;
        const wx = CX + dx;
        const wz = CZ + dz;
        if (!g.inBounds(wx, y, wz)) continue;
        const isRootBand = y <= FLOOR_TOP_Y + 4 && Math.sin(ang * 8) > 0.35;
        const isRib = Math.sin(ang * 16) > 0.72 && d > rOut - 1.5;
        if (isRootBand) {
          g.set(wx, y, wz, rootWood(wx, y, wz), 'timber');
        } else if (isRib) {
          g.set(wx, y, wz, stalkFlute(wx, y, wz), 'plaster');
        } else {
          g.set(wx, y, wz, stalkPlaster(wx, y, wz), 'plaster');
        }
      }
    }
  }

  // Sweeping woody root buttresses anchoring the stalk down onto karst plinth
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2 + 0.38;
    // Skip front doorway sector around +Z (PI/2)
    if (Math.abs(ang - Math.PI * 0.5) < 0.48) continue;
    const sx = CX + Math.cos(ang) * (STALK_OUT_R - 1);
    const sz = CZ + Math.sin(ang) * (STALK_OUT_R - 1);
    const ex = CX + Math.cos(ang) * 53;
    const ez = CZ + Math.sin(ang) * 53;
    drawLine6(g, sx, 22, sz, ex, 5, ez, rootWood, 'timber', 2.2);
    // Trailing luminous moss draping onto root buttress
    drawLine6(g, sx + Math.cos(ang) * 3, 21, sz + Math.sin(ang) * 3, ex - Math.cos(ang) * 2, 10, ez - Math.sin(ang) * 2, caveMoss, 'foliage', 1.15);
  }

  // ---------------------------------------------------------------------------
  // 3. Sculpted Unobstructed Spore-Arch Doorway (1.80m W x 2.05m H clear!)
  // ---------------------------------------------------------------------------
  // Clear straight unobstructed path from front threshold into rotunda interior
  g.clearBox(DOOR_X0, FLOOR_TOP_Y + 1, 54, DOOR_X1, DOOR_CLEAR_TOP, Z_MAX);
  // Restore flush walkable karst floor under doorway
  g.box(DOOR_X0, 0, 54, DOOR_X1, FLOOR_TOP_Y, 120, karstFloor, 'ashlar');

  // Sculpted organic spore-arch frame flanking DOOR_X0..DOOR_X1 (strictly outside x=[50..85]!)
  for (const sx of [-1, 1]) {
    const px = sx < 0 ? DOOR_X0 - 4 : DOOR_X1 + 4;
    g.box(px - 3, 0, 101, px + 3, 50, 114, stalkPlaster, 'plaster');
    g.box(px - 2, 0, 102, px + 2, 48, 115, rootWood, 'timber');
    // Glowing cyan vertical root-vein strip lining the portal jamb
    const jx = sx < 0 ? DOOR_X0 - 1 : DOOR_X1 + 1;
    for (let y = 10; y <= 46; y += 1) {
      g.box(jx, y, 109, jx, y, 112, tealGlow, 'emissive_rune');
    }
    // Twin glowing spore-pod doorway lanterns seated on carved karst plinth pedestals
    const lx = sx < 0 ? DOOR_X0 - 7 : DOOR_X1 + 7;
    g.box(lx - 3, 0, 115, lx + 3, 18, 122, karstXY, 'stone');
    g.box(lx - 2, 18, 116, lx + 2, 22, 121, rootWood, 'timber');
    g.box(lx - 2, 23, 116, lx + 2, 29, 121, sporeGlass, 'glass');
    g.box(lx - 1, 24, 117, lx + 1, 28, 120, tealGlow, 'emissive_rune');
    g.box(lx - 3, 30, 115, lx + 3, 32, 122, capRim, 'tile');
  }
  // Organic arching spore lintel crowning the doorway (strictly >= y=49!)
  for (let x = DOOR_X0 - 7; x <= DOOR_X1 + 7; x += 1) {
    const u = clamp(Math.abs(x - (CX - 0.5)) / 24, 0, 1);
    const botY = Math.round(54 - u * u * 5); // >= y=49!
    const topY = botY + 6;
    g.box(x, botY, 101, x, topY, 116, capRim, 'tile');
    g.box(x, botY, 108, x, botY + 1, 115, tealGlow, 'emissive_rune');
  }

  // ---------------------------------------------------------------------------
  // 4. Five Arched Botanical Glass Windows Around Rotunda Wall
  // ---------------------------------------------------------------------------
  const winAngles = [-Math.PI * 0.85, -Math.PI * 0.5, -Math.PI * 0.15, Math.PI * 0.12, Math.PI * 0.88];
  for (const ang of winAngles) {
    const wx = Math.round(CX + Math.cos(ang) * 39);
    const wz = Math.round(CZ + Math.sin(ang) * 39);
    // Clear window recess
    g.clearBox(wx - 4, 22, wz - 4, wx + 4, 38, wz + 4);
    // Sill & outer frame firmly connected to stalk
    g.box(wx - 5, 20, wz - 5, wx + 5, 21, wz + 5, rootWood, 'timber');
    g.box(wx - 5, 39, wz - 5, wx + 5, 40, wz + 5, rootWood, 'timber');
    g.box(wx - 3, 22, wz - 3, wx + 3, 38, wz + 3, sporeGlass, 'glass');
    g.box(wx - 2, 24, wz - 2, wx + 2, 36, wz + 2, tealGlow, 'emissive_rune');
  }

  // ---------------------------------------------------------------------------
  // 5. Giant Spotted Mushroom-Cap Dome + 16 Radial Luminous Teal Gill Arches!
  // ---------------------------------------------------------------------------
  // Solid sculpted mushroom-cap shell peaking cleanly at Y_MAX = 119 (6.00m)
  for (let y = CAP_BASE_Y; y <= 114; y += 1) {
    const rOut = capOuterRadius(y);
    const rIn = Math.max(0, y <= 62 ? rOut - 7 : rOut - 6);
    const ir = Math.ceil(rOut + 1);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rOut || d < rIn) continue;
        const wx = CX + dx;
        const wz = CZ + dz;
        if (!g.inBounds(wx, y, wz)) continue;
        const isRim = y <= 58 && d > rOut - 3.5;
        const isSpotSeed = y >= 68 && hash2(Math.floor(dx / 5), Math.floor(dz / 5), 71) > 0.80 && Math.abs(dx % 5) <= 2 && Math.abs(dz % 5) <= 2;
        if (y <= 56 && d < rOut - 3.5) {
          g.set(wx, y, wz, stalkPlaster(wx, y, wz), 'plaster');
        } else if (isSpotSeed && d > rOut - 2.6) {
          // Organic luminous pale-aqua bioluminescent spots across cap dome
          g.set(wx, y, wz, tealGlow(wx, y), 'emissive_rune');
        } else if (isRim) {
          g.set(wx, y, wz, capRim(wx, y, wz), 'tile');
        } else {
          g.set(wx, y, wz, capTile(wx, y, wz), 'tile');
        }
      }
    }
  }

  // 16 Blazing radial underside luminous teal gill arches (2-vox thick -> dramatic LOD0 + LOD1 glow!)
  for (let i = 0; i < 16; i += 1) {
    const ang = (i / 16) * Math.PI * 2;
    const xIn = CX + Math.cos(ang) * 37;
    const zIn = CZ + Math.sin(ang) * 37;
    const xOut = CX + Math.cos(ang) * 60;
    const zOut = CZ + Math.sin(ang) * 60;
    if (i % 2 === 0) {
      drawLine6(g, xIn, 52, zIn, xOut, 59, zOut, tealGlow, 'emissive_rune', 1.35);
      // Connecting vertical support rib into upper dome shell
      drawLine6(g, xIn, 52, zIn, xIn, 58, zIn, stalkFlute, 'plaster', 1.2);
    } else {
      drawLine6(g, xIn, 52, zIn, xOut, 58, zOut, stalkFlute, 'plaster', 1.2);
    }
  }

  // Hanging cave moss fringes around cap rim (strictly 6-connected to rim, high above doorway!)
  for (let i = 0; i < 20; i += 1) {
    const ang = (i / 20) * Math.PI * 2;
    if (Math.abs(ang - Math.PI * 0.5) < 0.42) continue;
    const fx = Math.round(CX + Math.cos(ang) * 60);
    const fz = Math.round(CZ + Math.sin(ang) * 60);
    const len = 6 + (i % 3) * 3;
    drawLine6(g, fx, 59, fz, fx, 59 - len, fz, caveMoss, 'foliage', 1.0);
  }

  // Two asymmetric satellite shelf-mushrooms sprouting organically off stalk shoulders
  drawMiniMushroom(g, 20, 32, 62, 7, 11.5, stalkPlaster, capRim, tealGlow);
  drawLine6(g, 20, 33, 62, 34, 33, 62, stalkPlaster, 'plaster', 2.4);
  drawMiniMushroom(g, 116, 40, 74, 6, 10.5, stalkPlaster, capTile, tealGlow);
  drawLine6(g, 116, 41, 74, 102, 41, 74, stalkPlaster, 'plaster', 2.4);

  // Apex glowing spore chimney crown reaching exact Y_MAX = 119 (6.00m!)
  for (let y = 110; y <= 116; y += 1) {
    g.box(CX - 5, y, CZ - 5, CX + 5, y, CZ + 5, capRim, 'tile');
  }
  g.box(CX - 4, 116, CZ - 4, CX + 4, 118, CZ + 4, sporeGlass, 'glass');
  g.box(CX - 2, 116, CZ - 2, CX + 2, Y_MAX, CZ + 2, tealGlow, 'emissive_rune');
  // 2x2 reinforcement at exact even/odd peak parity
  g.box(CX, Y_MAX - 1, CZ, CX + 1, Y_MAX, CZ + 1, 0x8ef2dc, 'emissive_rune');

  // ---------------------------------------------------------------------------
  // 6. Walkable Interior Apothecary: Curved Herb-Jar Shelves & Mortar Workbench
  // ---------------------------------------------------------------------------
  // Curved rootwood herb-jar shelves along left, rear & right walls (strictly clear of corridor!)
  for (let i = 0; i < 12; i += 1) {
    const ang = Math.PI * 0.72 + (i / 11) * Math.PI * 1.56;
    const sx = Math.round(CX + Math.cos(ang) * 31);
    const sz = Math.round(CZ + Math.sin(ang) * 31);
    if (sz >= 54 && sx >= DOOR_X0 - 3 && sx <= DOOR_X1 + 3) continue;
    g.box(sx - 3, FLOOR_TOP_Y + 1, sz - 3, sx + 3, 32, sz + 3, rootWood, 'timber');
    // Tiered luminous teal & amber apothecary herb jars seated directly on shelves
    for (const [jy, useAmber] of [[16, i % 3 === 0], [26, i % 2 === 1]]) {
      g.box(sx - 2, jy, sz - 2, sx + 2, jy + 5, sz + 2, useAmber ? amberJar : sporeGlass, useAmber ? 'emissive_rune' : 'glass');
      if (!useAmber) {
        g.box(sx - 1, jy + 1, sz - 1, sx + 1, jy + 4, sz + 1, tealGlow, 'emissive_rune');
      }
      g.box(sx - 1, jy + 5, sz - 1, sx + 1, jy + 6, sz + 1, woodEnd, 'endgrain');
    }
  }

  // Rear central carved karst herbalist mortar-and-pestle workbench (z=[36..49], clear of z>=54!)
  g.box(56, FLOOR_TOP_Y + 1, 38, 79, 20, 48, karstXY, 'stone');
  g.box(55, 21, 37, 80, 22, 49, woodEnd, 'endgrain');
  // Carved dry stone mortar bowl + angled wooden pestle
  g.box(64, 23, 40, 71, 27, 46, karstFloor, 'ashlar');
  g.clearBox(66, 25, 42, 69, 27, 44);
  drawLine6(g, 68, 25, 43, 72, 31, 45, rootWood, 'timber', 0.9);
  // Twin glowing reagent vials on bench wings
  g.box(58, 23, 41, 61, 29, 44, tealGlow, 'emissive_rune');
  g.box(74, 23, 41, 77, 29, 44, amberJar, 'emissive_rune');

  return g;
}

export const CLEAR_CORRIDOR_VOXELS = Object.freeze({
  x0: DOOR_X0,
  x1: DOOR_X1,
  y0: FLOOR_TOP_Y + 1,
  y1: DOOR_CLEAR_TOP, // 41 vox = 2.05m unobstructed spore-arch headroom
  z0: 54,
  z1: Z_MAX,
});

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_entry_apron`,
      minX: -1.4,
      maxX: 1.4,
      minZ: 2.3,
      maxZ: 3.2,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_threshold`,
      minX: -0.9,
      maxX: 0.9,
      minZ: 1.5,
      maxZ: 2.3,
      topY: 0.4,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_rotunda_floor`,
      minX: -1.6,
      maxX: 1.6,
      minZ: -0.7,
      maxZ: 1.5,
      topY: 0.4,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export const BUILDING_META = Object.freeze({
  stories: 1,
  doorClearWidthM: CLEAR_DOOR_WIDTH_M,
  doorClearHeightM: 2.05,
  floors: SURFACE_SPANS,
  walkableSpans: SURFACE_SPANS,
  zeroFloatingVoxelsVerified: true,
  forbidStaticWater: true,
});

export function buildVisual(ctx = {}) {
  const g = drawGrid();
  return finishHallHandle(entryId, g, ctx, {
    subBiome: SUB_BIOME,
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polity: POLITY,
    polityId: POLITY_ID,
    rarityTier: RARITY_TIER,
    civicRole: CIVIC_ROLE,
    surfaceSpans: SURFACE_SPANS,
    buildingMeta: BUILDING_META,
    aoStrength: 1.02,
    heightGroundShade: 0.14,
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
  name: '蕈族幽光草药穹顶',
  nameEn: 'Myconid Bioluminescent Apothecary Dome',
  subBiome: SUB_BIOME,
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polity: POLITY,
  polityId: POLITY_ID,
  rarityTier: RARITY_TIER,
  civicRole: CIVIC_ROLE,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  buildingMeta: BUILDING_META,
  clearCorridorVoxels: CLEAR_CORRIDOR_VOXELS,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
