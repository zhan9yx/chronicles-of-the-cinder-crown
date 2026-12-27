/**
 * @file src/content/packs/buildings_civic/regional_bazaar_pavilions_and_plazas/bzr_sunspire_spice_souk_vault_arch.js
 * Sunspire Spice Souk Vault Arch (`amber_canyon_badlands`, `sunspire_sultanate`).
 *
 * Sculpted at VS = 0.05m (7.60m W x 6.00m H x 6.00m D -> 152 x 120 x 120 occupied vox):
 * - Vaulted ochre sandstone desert souk hall with grand pointed horseshoe vault arches
 * - Broad unobstructed central mosaic promenade (`x = 58..97`, 40 vox = 2.00m clear!)
 * - Orientation-matched saffron-and-cobalt woven drapes and scalloped shade awnings
 * - Terraced brass spice bowls heaped with vibrant spices, ceramic rug displays & amphorae
 * - Ribbed turquoise-glazed clerestory dome, hanging pierced brass lanterns (`emissive_rune`),
 *   desert merlons & projecting toron cedar poles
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
  drawAmphora,
  drawBeam6,
  drawFabricRoll,
  drawHangingLantern,
  drawPedestalBrazier,
  drawSpiceBowlHeap,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  fillOctagon,
  finishBazaarHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './bazaar_helpers.js';

export const entryId = 'bzr_sunspire_spice_souk_vault_arch';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'amber_canyon_badlands';
export const CANONICAL_SUB_BIOME_ID = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'sunspire_sultanate';
export const DOOR_CLEAR_WIDTH_M = 2.0; // 40 vox unobstructed central vault promenade (x = 58..97)

export const MATERIAL_KEYS = Object.freeze([
  'sand',
  'stone',
  'ashlar',
  'plaster',
  'glaze',
  'tile',
  'fabric',
  'silk',
  'timber',
  'brass',
  'iron',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([]);

function drawWovenRugPanel(g, x0, x1, y0, y1, z0, z1, matKey = 'silk') {
  const w = Math.max(1, x1 - x0);
  const h = Math.max(1, y1 - y0);
  const d = Math.max(1, z1 - z0);
  const rugFn = (x, y, z) => {
    const u = Math.min(x - x0, x1 - x);
    const v = d >= h ? Math.min(z - z0, z1 - z) : Math.min(y - y0, y1 - y);
    const edge = Math.min(u, v);
    if (edge === 0) return 0x1e3f78; // deep cobalt border
    if (edge === 1) return 0xe3a830; // saffron stripe
    if (edge === 2) return 0x9e2528; // madder crimson frame
    const rx = Math.abs(x - (x0 + w * 0.5));
    const rz = d >= h ? Math.abs(z - (z0 + d * 0.5)) : Math.abs(y - (y0 + h * 0.5));
    const man = rx + rz;
    if (man <= 5) return 0x1d6882;
    if (man <= 8) return 0xe8b944;
    if (man % 6 === 0) return 0xeadfc5;
    return 0xa82a2c;
  };
  fillBox(g, x0, y0, z0, x1, y1, z1, rugFn, matKey);
}

function drawStripedDrapeWing(g, x0, x1, z0, z1, yWall, yOuter, dirX, stripeZFn, cedarFn, brassFn) {
  const span = Math.abs(x1 - x0);
  for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x += 1) {
    const t = dirX > 0 ? (x - x0) / Math.max(1, span) : (x1 - x) / Math.max(1, span);
    const sag = Math.sin(t * Math.PI) * 3.2;
    const cy = Math.round(yWall + (yOuter - yWall) * t - sag);
    fillBox(g, x, cy, z0, x, cy + 2, z1, stripeZFn, 'fabric');
  }
  const hemX = dirX > 0 ? x1 : x0;
  const hemIn = dirX > 0 ? hemX - 1 : hemX + 1;
  for (let z = z0; z <= z1; z += 1) {
    const drop = 4 + ((Math.round(z / 3) % 2) * 2);
    fillBox(g, Math.min(hemX, hemIn), yOuter - drop, z, Math.max(hemX, hemIn), yOuter + 1, z, stripeZFn, 'fabric');
  }
  drawBeam6(g, hemX, yOuter - 1, z0, hemX, yOuter - 1, z1, cedarFn, 'timber', 0, 1, 0);
  for (const pz of [z0 + 3, z1 - 5]) {
    fillBox(g, hemX - 2, 2, pz - 1, hemX + 2, 5, pz + 3, cedarFn, 'stone');
    fillBox(g, hemX - 1, 5, pz, hemX + 1, yOuter + 1, pz + 2, cedarFn, 'timber');
    fillBox(g, hemX - 2, 6, pz - 1, hemX + 2, 9, pz + 3, brassFn, 'brass');
    fillBox(g, hemX - 1, yOuter + 1, pz, hemX + 1, yOuter + 3, pz + 2, brassFn, 'brass');
    drawBeam6(g, x0, yWall - 1, pz, x1, yOuter - 1, pz, cedarFn, 'timber', 0, 1, 1);
  }
}

function buildGrid() {
  // Exact even-odd aligned grid: occupied x: 2..153 (7.60m), y: 0..119 (6.00m), z: 2..121 (6.00m)
  const g = new VoxelCraftGrid(156, 124, 124, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 2;
  const xMax = 153;
  const zMin = 2;
  const zMax = 121;
  const cx = 77.5;
  const cz = 61.5;

  // Sunspire ochre sandstone, turquoise zellige tile, saffron-and-cobalt silk drapes
  const sandFn = (x, y, z) => lerpColorHex(0xe2b979, 0xc79552, hash2(x >> 1, z >> 1, 1709));
  const plinthStone = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xa66940,
    plane: 'xy',
    courseH: 5,
    blockW: 10,
    mortarHex: 0x6c3f24,
    variation: 0.08,
    seed: 1721,
  });
  const sandstoneXY = (x, y, z) => shadeColorHex(dressedBlockColor(x, y, z, {
    baseHex: 0xdeab6d,
    plane: 'xy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0x9b6b3a,
    variation: 0.08,
    seed: 1723,
  }), y <= 14 ? 0.9 : 1.0);
  const sandstoneZY = (x, y, z) => shadeColorHex(dressedBlockColor(x, y, z, {
    baseHex: 0xd5a162,
    plane: 'zy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0x926334,
    variation: 0.08,
    seed: 1733,
  }), y <= 14 ? 0.9 : 1.0);
  const sandstoneXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xe4b87d,
    plane: 'xz',
    blockW: 8,
    blockD: 8,
    mortarHex: 0xa07444,
    variation: 0.07,
    seed: 1741,
  });
  const plasterFn = paint('plaster', 0xf2e4c8, { plane: 'xy', variance: 0.04 });
  const terracottaFn = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xb95932,
    plane: 'xy',
    courseH: 4,
    blockW: 6,
    mortarHex: 0x7e371b,
    variation: 0.09,
    seed: 1747,
  });
  const zelligeGlaze = (x, y, z) => {
    const p = Math.abs(((x + z) % 8) - 4) + Math.abs((y % 8) - 4);
    if (p <= 1) return 0x154d60;
    if (p === 2) return 0x1e8c9e;
    if (p === 3) return 0x42c2c6;
    return lerpColorHex(0x1b7988, 0x2ca2ae, hash3(x >> 1, y >> 1, z >> 1, 1753));
  };
  const domeGlaze = (x, y, z) => {
    const ang = Math.atan2(z - cz, x - cx);
    const rib = Math.abs(Math.sin(ang * 8));
    if (rib < 0.16) return 0xe8b542; // saffron-gold dome meridian ribs
    return lerpColorHex(0x166d80, 0x35b3be, Math.sin(y * 0.25 + ang * 2) * 0.5 + 0.5);
  };
  // Orientation-matched saffron-and-cobalt drapes!
  const drapeX = (x, y, z) => {
    const band = Math.floor(x / 5) % 2;
    const edge = Math.abs(x % 5);
    if (edge === 0) return 0xefe3c6;
    return band === 0 ? 0xe4a626 : 0x1b4280;
  };
  const drapeZ = (x, y, z) => {
    const band = Math.floor(z / 5) % 2;
    const edge = Math.abs(z % 5);
    if (edge === 0) return 0xefe3c6;
    return band === 0 ? 0xe4a626 : 0x1b4280;
  };
  const cedarFn = paint('timber', 0x6b4122, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 });
  const brassFn = (x, y, z) => lerpColorHex(0xc8952e, 0xf5d46f, Math.sin(x * 0.3 + y * 0.32 + z * 0.3) * 0.5 + 0.5);
  const ironFn = paint('metal', 0x2b3036, { variance: 0.05 });
  const warmGlow = (x, y, z) => {
    const p = Math.sin(x * 0.36 + y * 0.38 + z * 0.34) * 0.5 + 0.5;
    return p > 0.6 ? 0xfff3c6 : p > 0.26 ? 0xffbf4c : 0xe37d1e;
  };

  // ---------------------------------------------------------------------------
  // 1. Desert Sand Apron & Stepped Mosaic Sandstone Souk Floor (y = 0..5)
  // ---------------------------------------------------------------------------
  fillBox(g, xMin, 0, zMin, xMax, 1, zMax, sandFn, 'sand');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, sandFn, 'sand');

  fillBox(g, 10, 2, 10, 145, 3, 113, plinthStone, 'stone');
  fillBox(g, 12, 4, 12, 143, 5, 111, sandstoneXZ, 'ashlar');
  // Entry sandstone ramps
  fillBox(g, 56, 2, 2, 99, 3, 12, sandstoneXZ, 'ashlar');
  fillBox(g, 56, 4, 4, 99, 5, 12, sandstoneXZ, 'ashlar');
  fillBox(g, 56, 2, 111, 99, 3, 121, sandstoneXZ, 'ashlar');
  fillBox(g, 56, 4, 111, 99, 5, 119, sandstoneXZ, 'ashlar');
  // Corner wind-blown amber sand drifts hugging terrace edges
  for (const [sx, sz] of [[10, 12], [145, 12], [10, 111], [145, 111]]) {
    fillEllipsoid(g, sx, 2, sz, 6.5, 3.0, 5.5, sandFn, 'sand');
  }

  // ---------------------------------------------------------------------------
  // 2. Massive Vaulted Ochre Sandstone Souk Structure (x = 24..131, z = 14..109)
  // ---------------------------------------------------------------------------
  const bx0 = 24;
  const bx1 = 131;
  const bz0 = 14;
  const bz1 = 109;
  const corniceY = 70;

  // Solid base vault shell with corner bastion buttresses
  fillBox(g, bx0, 5, bz0, bx1, 13, bz1, plinthStone, 'stone');
  fillBox(g, bx0, 14, bz0, bx1, corniceY, bz1, sandstoneXY, 'ashlar');
  // Hollow spacious souk interior hall (`x = 32..123, y = 6..58, z = 19..104`)
  g.clearBox(32, 6, 19, 123, 58, 104);
  // Restore sandstone interior floor & central turquoise-and-terracotta glazed mosaic runner (y = 4..5!)
  fillBox(g, 32, 4, 19, 123, 5, 104, sandstoneXZ, 'ashlar');
  fillBox(g, 58, 4, 4, 97, 5, 119, (x, y, z) => {
    const ax = Math.abs(x - cx);
    const mod = ((Math.round(ax) + (z % 12)) % 12);
    if (ax > 16) return 0x1e7d8e;
    if (mod < 2) return 0xdeab6d;
    return mod < 5 ? 0x1f8e9f : 0xc05c34;
  }, 'glaze');
  // Carve wide pointed central barrel vault (`x = 58..97, y = 6..50` guaranteed clear!)
  for (let y = 6; y <= 72; y += 1) {
    for (let x = 58; x <= 97; x += 1) {
      const dx = Math.abs(x - cx) / 20.0;
      const archTop = 51 + Math.round(16 * Math.pow(Math.max(0, 1 - dx * dx), 0.72));
      if (y <= archTop) {
        g.clearBox(x, y, bz0 - 2, x, y, bz1 + 2);
      }
    }
  }
  // Carve soaring east/west market bay arches (`z = 26..97`) opening directly onto side awnings
  for (let y = 6; y <= 46; y += 1) {
    for (let z = 30; z <= 93; z += 1) {
      const inSouth = z >= 66 && z <= 93;
      const inNorth = z >= 30 && z <= 57;
      if (!inSouth && !inNorth) continue;
      const mid = inSouth ? 79.5 : 43.5;
      const dz = Math.abs(z - mid) / 14.0;
      const top = 34 + Math.round(10 * Math.sqrt(Math.max(0, 1 - dz * dz)));
      if (y <= top) {
        g.clearBox(bx0 - 2, y, z, bx0 + 8, y, z);
        g.clearBox(bx1 - 8, y, z, bx1 + 2, y, z);
      }
    }
  }
  // Interior lime-plaster upper vault soffits & inner masonry arcade ribs dividing spice bays
  for (const rz of [20, 46, 74, 102]) {
    fillBox(g, 32, 54, rz, 57, 58, rz + 3, plasterFn, 'plaster');
    fillBox(g, 98, 54, rz, 123, 58, rz + 3, plasterFn, 'plaster');
    // Transverse vault stone ribs spanning high across central arch
    fillBox(g, 58, 63, rz, 97, 67, rz + 3, sandstoneXZ, 'ashlar');
  }
  // Front (+Z) & Rear (-Z) grand horseshoe portal turquoise mosaic spandrels & brass bands
  for (const [z0, z1, dir] of [[bz0, bz0 + 5, -1], [bz1 - 5, bz1, 1]]) {
    const faceZ = dir > 0 ? z1 : z0;
    // Stepped turquoise mosaic framing portal panel
    fillBox(g, bx0 + 6, 18, faceZ + dir, bx0 + 26, 62, faceZ + dir, sandstoneXY, 'ashlar');
    fillBox(g, bx0 + 10, 22, faceZ + dir, bx0 + 22, 58, faceZ + dir, zelligeGlaze, 'glaze');
    fillBox(g, bx1 - 26, 18, faceZ + dir, bx1 - 6, 62, faceZ + dir, sandstoneXY, 'ashlar');
    fillBox(g, bx1 - 22, 22, faceZ + dir, bx1 - 10, 58, faceZ + dir, zelligeGlaze, 'glaze');
    // Ornate central horseshoe arch keystone border (`x = 55..100`)
    for (let x = 55; x <= 100; x += 1) {
      const dx = Math.abs(x - cx) / 20.0;
      const hTop = dx <= 1 ? 51 + Math.round(16 * Math.pow(Math.max(0, 1 - dx * dx), 0.72)) : 50;
      if (dx <= 1.05) {
        fillBox(g, x, hTop + 1, faceZ + dir, x, hTop + 3, faceZ + dir, zelligeGlaze, 'glaze');
      }
    }
    // Proud brass portal lintel medallions
    fillBox(g, 74, 70, faceZ + dir, 81, 74, faceZ + dir, brassFn, 'brass');
    // Stepped high pishtaq gateway parapet above central vault
    fillBox(g, 52, corniceY, z0 - 1, 103, corniceY + 12, z1 + 1, sandstoneXY, 'ashlar');
    fillBox(g, 55, corniceY + 3, faceZ + dir * 2, 100, corniceY + 9, faceZ + dir * 2, zelligeGlaze, 'glaze');
    fillBox(g, 50, corniceY + 12, z0 - 2, 105, corniceY + 14, z1 + 2, sandstoneXZ, 'ashlar');
    // Scalloped saffron-and-cobalt woven front/rear shade valance (orientation-matched X stripes!)
    for (let x = 56; x <= 99; x += 1) {
      const drop = 4 + (Math.floor(x / 4) % 2) * 2;
      fillBox(g, x, 67 - drop, faceZ + dir * 2, x, 68, faceZ + dir * 3, drapeX, 'fabric');
    }
    // Hanging brass lamps in corner portal sconces
    drawPedestalBrazier(g, 48, 5, faceZ + dir * 6, 17, sandstoneXY, 'ashlar', ironFn, brassFn, warmGlow);
    drawPedestalBrazier(g, 107, 5, faceZ + dir * 6, 17, sandstoneXY, 'ashlar', ironFn, brassFn, warmGlow);
  }

  // Projecting desert toron cedar poles along outer corner walls
  for (const x of [bx0 + 6, bx0 + 18, bx1 - 18, bx1 - 6]) {
    fillBox(g, x, 58, bz0 - 4, x + 2, 60, bz0, cedarFn, 'timber');
    fillBox(g, x, 58, bz1, x + 2, 60, bz1 + 4, cedarFn, 'timber');
  }

  // Stepped cornice parapet, turquoise frieze & desert merlon crenellations
  fillBox(g, bx0 - 2, corniceY, bz0 - 2, bx1 + 2, corniceY + 3, bz1 + 2, sandstoneXZ, 'ashlar');
  fillBox(g, bx0 - 1, corniceY - 4, bz0 - 1, bx1 + 1, corniceY - 1, bz1 + 1, zelligeGlaze, 'glaze');
  // Keep roof flat deck open around dome drum & clear central skywell
  fillBox(g, bx0, corniceY + 1, bz0 + 6, bx1, corniceY + 3, bz1 - 6, sandstoneXZ, 'ashlar');
  g.clearBox(59, corniceY, 44, 96, corniceY + 4, 79);
  for (let mz = bz0 + 6; mz <= bz1 - 8; mz += 8) {
    fillBox(g, bx0 - 1, corniceY + 4, mz, bx0 + 2, corniceY + 8, mz + 4, sandstoneZY, 'ashlar');
    fillBox(g, bx1 - 2, corniceY + 4, mz, bx1 + 1, corniceY + 8, mz + 4, sandstoneZY, 'ashlar');
  }
  // Ornate brass corner bastion bands
  for (const [cx0, cz0] of [[bx0, bz0], [bx1 - 6, bz0], [bx0, bz1 - 6], [bx1 - 6, bz1 - 6]]) {
    fillBox(g, cx0 - 1, 50, cz0 - 1, cx0 + 7, 52, cz0 + 7, brassFn, 'brass');
    fillBox(g, cx0, corniceY + 4, cz0, cx0 + 6, corniceY + 9, cz0 + 6, sandstoneXY, 'ashlar');
    fillBox(g, cx0 + 2, corniceY + 10, cz0 + 2, cx0 + 4, corniceY + 12, cz0 + 4, brassFn, 'brass');
  }

  // Side saffron-and-cobalt woven awning wings supported on cedar posts (`x = 4..24` & `131..151`)
  drawStripedDrapeWing(g, 6, bx0, 26, 97, 52, 43, -1, drapeZ, cedarFn, brassFn);
  drawStripedDrapeWing(g, bx1, 149, 26, 97, 52, 43, 1, drapeZ, cedarFn, brassFn);

  // ---------------------------------------------------------------------------
  // 3. Ventilated Clerestory Dome & Pierced Brass Hanging Lanterns (y = 70..119)
  // ---------------------------------------------------------------------------
  fillOctagon(g, cx, cz, 69, 82, 22.0, sandstoneXY, 'ashlar', 17.0);
  fillOctagon(g, cx, cz, 78, 80, 22.6, zelligeGlaze, 'glaze', 18.0);
  // Warm golden clerestory windows around octagonal drum
  for (let a = 0; a < 360; a += 45) {
    const rad = (a * Math.PI) / 180;
    const vx = Math.round(cx + Math.cos(rad) * 20.5);
    const vz = Math.round(cz + Math.sin(rad) * 20.5);
    fillBox(g, vx - 1, 74, vz - 1, vx + 1, 77, vz + 1, warmGlow, 'emissive_rune');
  }
  // Ribbed turquoise-and-gold onion-profile souk dome (`y = 82..108`)
  for (let y = 82; y <= 108; y += 1) {
    const t = (y - 82) / 26;
    const r = Math.max(2.2, 20.5 * Math.sqrt(Math.max(0, 1 - Math.pow(t, 1.55) * 0.94)));
    const isBand = y === 84 || y === 104;
    fillCylinder(g, cx, cz, y, y, r, isBand ? brassFn : domeGlaze, isBand ? 'brass' : 'glaze', Math.max(0, r - 3.8));
  }
  // Gilded brass lotus collar & graceful upward-curving crescent moon finial (y = 118..119!)
  fillCylinder(g, cx, cz, 107, 110, 4.4, brassFn, 'brass');
  fillCylinder(g, cx, cz, 111, 112, 2.8, brassFn, 'brass');
  fillBox(g, 77, 112, 61, 78, 114, 62, brassFn, 'brass');
  // Curved golden crescent cradle cradling a turquoise ceramic star orb
  fillBox(g, 74, 113, 61, 81, 114, 62, brassFn, 'brass');
  drawBeam6(g, 73, 114, 61, 72, 118, 61, brassFn, 'brass', 1, 1, 1);
  drawBeam6(g, 81, 114, 61, 82, 118, 61, brassFn, 'brass', 1, 1, 1);
  // Even-odd aligned crown tip pads (`y = 118..119`) for exact 0.00% LOD1 drift
  fillBox(g, 72, 118, 61, 73, 119, 62, brassFn, 'brass');
  fillBox(g, 82, 118, 61, 83, 119, 62, brassFn, 'brass');
  fillBox(g, 76, 115, 61, 79, 117, 62, zelligeGlaze, 'glaze');

  // Three ornate pierced brass lanterns suspended high down central vault spine (`bot >= 54 > 50`)
  for (const lz of [34, 61, 89]) {
    if (lz === 61) {
      drawBeam6(g, 58, 68, lz, 97, 68, lz, cedarFn, 'timber', 0, 2, 1);
    }
    drawHangingLantern(g, 77, 67, lz, 4, brassFn, 'brass', ironFn, warmGlow, 'brass');
  }

  // ---------------------------------------------------------------------------
  // 4. Twin Recessed Bays: West Spice Plinths & East Rug/Ceramic Market
  // ---------------------------------------------------------------------------
  // WEST SPICE BAY (`x = 34..54`): Terraced sandstone plinths holding vibrant brass spice bowls
  fillBox(g, 33, 6, 30, 52, 15, 92, sandstoneXZ, 'ashlar');
  fillBox(g, 33, 16, 34, 44, 24, 88, terracottaFn, 'tile');
  const spiceColors = [0xe89b1e, 0xc42d27, 0x8b1e3f, 0xd8a822, 0x2f5a99, 0x5c8a3c];
  let sIdx = 0;
  for (let pz = 38; pz <= 84; pz += 11) {
    drawSpiceBowlHeap(g, 47, 16, pz, 3.6, 3, 6, brassFn, spiceColors[sIdx % spiceColors.length], 'tile');
    drawSpiceBowlHeap(g, 39, 25, pz + 2, 3.2, 3, 5, brassFn, spiceColors[(sIdx + 2) % spiceColors.length], 'tile');
    sIdx += 1;
  }
  // Clustered exterior terracotta amphorae under west shade awning
  drawAmphora(g, 16, 6, 36, 15, 3.8, terracottaFn, 'tile', brassFn);
  drawAmphora(g, 18, 6, 46, 12, 3.1, zelligeGlaze, 'glaze', brassFn);
  drawAmphora(g, 15, 6, 82, 14, 3.5, terracottaFn, 'tile', brassFn);

  // EAST RUG & CERAMIC BAY (`x = 102..123`): Carpet rolls, glazed urns & woven floor rugs
  fillBox(g, 104, 6, 32, 122, 11, 90, cedarFn, 'timber');
  drawFabricRoll(g, 116, 12, 38, 2.8, 20, () => 0x1e4a8c, brassFn, 'silk');
  drawFabricRoll(g, 110, 12, 42, 2.6, 18, () => 0xe0a124, brassFn, 'silk');
  drawFabricRoll(g, 117, 12, 48, 2.7, 22, () => 0xa3262c, brassFn, 'silk');
  drawAmphora(g, 111, 12, 62, 14, 3.6, zelligeGlaze, 'glaze', brassFn);
  drawAmphora(g, 117, 12, 74, 12, 3.2, terracottaFn, 'tile', brassFn);
  drawAmphora(g, 108, 12, 82, 11, 3.0, zelligeGlaze, 'glaze', brassFn);

  // Draped prayer rugs displayed flat under east & west exterior awnings
  drawWovenRugPanel(g, 10, 23, 6, 6, 56, 76, 'silk');
  drawWovenRugPanel(g, 132, 145, 6, 6, 52, 74, 'silk');
  // Tall hanging rug tapestries mounted flush on inner rear bastion walls (`z = 18`) with cedar hanging rods
  fillBox(g, 32, 52, 18, 52, 53, 21, cedarFn, 'timber');
  fillBox(g, 103, 52, 18, 123, 53, 21, cedarFn, 'timber');
  drawWovenRugPanel(g, 33, 51, 28, 51, 19, 20, 'silk');
  drawWovenRugPanel(g, 104, 122, 28, 51, 19, 20, 'silk');

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_central_mosaic_walk`,
      minX: -1.0,
      maxX: 1.0,
      minZ: -2.9,
      maxZ: 2.9,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'glaze',
    }),
    Object.freeze({
      id: `span_${entryId}_west_spice_bay`,
      minX: -3.2,
      maxX: -1.2,
      minZ: -2.3,
      maxZ: 2.3,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_east_rug_bay`,
      minX: 1.2,
      maxX: 3.2,
      minZ: -2.3,
      maxZ: 2.3,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_sand_apron`,
      minX: -3.8,
      maxX: 3.8,
      minZ: 2.3,
      maxZ: 3.0,
      topY: 0.1,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'sand',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishBazaarHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.1,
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
  name: '日尖香料穹廊集市',
  nameEn: 'Sunspire Spice Souk Vault Arch',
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
