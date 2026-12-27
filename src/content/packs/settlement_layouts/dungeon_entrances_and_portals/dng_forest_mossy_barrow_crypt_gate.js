/**
 * @file src/content/packs/settlement_layouts/dungeon_entrances_and_portals/dng_forest_mossy_barrow_crypt_gate.js
 * Forest Mossy Barrow Crypt Gate (`ancient_dense_pinewood`, `concord_emerald_bough`).
 *
 * Sculpted at VS = 0.05m (6.40m W x 5.20m H x 5.20m D):
 * - Moss-shrouded ancient megalithic hillside barrow mound with stratified granite core,
 *   peat soil flanks, thick moss blankets, fern tufts & rear kerb retaining ring
 * - Cyclopean granite orthostats supporting a carved spiral-rune megalithic lintel slab
 *   and crowned standing-stone crest reaching 5.20m (`y = 103`)
 * - Honest wide clear walkthrough entrance (`1.50m` W x `2.50m` H) descending into a
 *   dry dark vaulted ashlar crypt vestibule with carved stone steps (ZERO static water)
 * - Weathered ajar bronze-and-verdigris crypt doors swung outward against flanking jambs
 * - Gnarled thick pine roots arching organically across the lintel and down into the earth
 * - Four leaning pale-jade `emissive_rune` warning stones lining the stepped stone approach
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  clamp,
  drawBeam6,
  drawLine6,
  drawPolylineTapered6,
  finishPortalHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './portal_helpers.js';

export const entryId = 'dng_forest_mossy_barrow_crypt_gate';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'ancient_dense_pinewood';
export const ATLAS_BELT_ID = 'eastmere_woods';
export const POLITY_ID = 'concord_emerald_bough';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'soil',
  'foliage',
  'timber',
  'endgrain',
  'brass',
  'iron',
  'emissive_rune',
  'plaster',
]);

export const DOOR_PROBE = Object.freeze({
  floorYVox: 4,
  minClearHalfVox: 14, // 29..30 vox clear (>= 1.45m; actual carve is 30 vox = 1.50m)
  xMinOff: -15,
  xMaxOff: 14,
  minClearHeightVox: 48, // y = 5..52 (2.40m clear; actual arch rises to 54+)
  zMinOff: -12,
  zMaxOff: 38,
});

function buildGrid() {
  const dimX = 136;
  const dimY = 112;
  const dimZ = 112;
  const cx = 68;
  const cz = 56;

  // Exact bounds aligned to 2x2x2 LOD1 bins:
  // x: [4..131] = 128 vox = 6.40m, y: [0..103] = 104 vox = 5.20m, z: [4..107] = 104 vox = 5.20m
  const xMin = 4;
  const xMax = 131;
  const zMin = 4;
  const zMax = 107;
  const yMax = 103;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const graniteCol = (x, y, z) => {
    const strata = Math.sin(y * 0.14 + Math.sin(x * 0.08 + z * 0.09) * 1.5) * 0.5 + 0.5;
    const speck = hash3(x >> 1, y >> 1, z >> 1, 311);
    const base = lerpColorHex(0x464d4e, 0x737b77, strata * 0.65 + speck * 0.35);
    const lichen = y > 10 && hash2(x >> 2, z >> 2, 313) > 0.72 && strata > 0.48;
    return lichen ? lerpColorHex(base, 0x829963, 0.34) : base;
  };
  const graniteDark = (x, y, z) => shadeColorHex(graniteCol(x, y, z), 0.44);
  const dressedLintel = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x67706b,
    plane: 'xy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0x2e3633,
    variation: 0.08,
    seed: 317,
  });
  const dressedSide = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x626b66,
    plane: 'zy',
    courseH: 6,
    blockW: 10,
    mortarHex: 0x2c3431,
    variation: 0.08,
    seed: 319,
  });
  const flagstoneXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x5c665f,
    plane: 'xz',
    blockW: 9,
    blockD: 9,
    mortarHex: 0x2b332d,
    variation: 0.09,
    seed: 321,
  });
  const peatSoil = paint('plaster', 0x3b2d22, { plane: 'xz', variance: 0.12 });
  const mossCol = (x, y, z) => {
    const w = Math.sin(x * 0.18 + z * 0.16) + Math.cos(y * 0.21 - x * 0.14);
    if (w > 0.68) return 0x638f42;
    if (w > -0.1) return 0x41682d;
    return 0x29441f;
  };
  const fernCol = (x, y, z) => {
    const v = Math.sin(x * 0.32 - z * 0.28 + y * 0.22) * 0.5 + 0.5;
    return lerpColorHex(0x2d5424, 0x6ea046, v);
  };
  const barkCol = (x, y, z) => {
    const furrow = Math.sin(x * 0.45 + z * 0.4 + Math.sin(y * 0.18) * 1.4) * 0.5 + 0.5;
    return lerpColorHex(0x36271c, 0x5c4230, furrow);
  };
  const endgrainCol = paint('timber', 0x87684a, { plane: 'xz', variance: 0.1 });
  const bronzeVerdigris = (x, y, z) => {
    const patina = Math.sin(x * 0.21 + y * 0.17 + z * 0.23) * 0.5 + 0.5;
    const streak = Math.cos(x * 0.36 + Math.sin(y * 0.14) * 1.2) * 0.5 + 0.5;
    if (patina > 0.58 && streak > 0.42) return lerpColorHex(0x3f7a68, 0x69ab92, (patina - 0.58) * 2.1);
    return lerpColorHex(0x6b4e29, 0xb38740, patina * 0.8 + 0.15);
  };
  const ironForged = paint('metal', 0x2c3036, { plane: 'xy', variance: 0.08 });
  const jadeRune = (x, y, z) => {
    const pulse = Math.sin(x * 0.35 + y * 0.28 + z * 0.32) * 0.5 + 0.5;
    if (pulse > 0.72) return 0xb4ffe8;
    if (pulse > 0.34) return 0x4df2c2;
    return 0x1ea385;
  };
  const carvedBone = (x, y, z) => lerpColorHex(0xbab3a0, 0xdfd8c5, Math.sin(x * 0.22 + y * 0.2 + z * 0.18) * 0.5 + 0.5);

  // ---------------------------------------------------------------------------
  // 1. Forest Barrow Apron, Mossy Soil Base & Flagstone Approach Path
  // ---------------------------------------------------------------------------
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const nd = Math.hypot(dx / 61, dz / 49);
      const ang = Math.atan2(dz, dx);
      const wobble = Math.sin(ang * 5.0 + 0.4) * 0.05 + Math.cos(ang * 9.0) * 0.03;
      const keepCardinal = (Math.abs(dx) >= 59 && Math.abs(dz) <= 7) || (Math.abs(dz) >= 47 && Math.abs(dx) <= 7);
      if (!keepCardinal && nd > 1.0 + wobble) continue;

      const isPath = Math.abs(dx) <= 22 && dz >= 14;
      const isMossPatch = !isPath && hash2(x >> 2, z >> 2, 331) > 0.42;
      g.set(x, 0, z, isPath ? flagstoneXZ(x, 0, z) : peatSoil(x, 0, z), isPath ? 'ashlar' : 'soil');
      g.set(x, 1, z, isPath ? flagstoneXZ(x, 1, z) : (isMossPatch ? mossCol(x, 1, z) : peatSoil(x, 1, z)), isPath ? 'ashlar' : (isMossPatch ? 'foliage' : 'soil'));
      if (isPath && Math.abs(dx) <= 18 && dz >= 18) {
        g.set(x, 2, z, flagstoneXZ(x, 2, z), 'ashlar');
        g.set(x, 3, z, flagstoneXZ(x, 3, z), 'ashlar');
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, graniteCol, 'stone');

  // Broad raised flagstone landing terrace leading to the portal threshold (top y = 4 -> 0.25m)
  const floorY = 4;
  g.box(cx - 24, 2, cz - 26, cx + 24, floorY, cz + 28, flagstoneXZ, 'ashlar');
  // Stepped mossy kerb stones along forecourt sides (+Z)
  for (let s = 0; s < 3; s += 1) {
    const z0 = cz + 29 + s * 6;
    const yTop = Math.max(2, floorY - s);
    g.box(cx - 19 - s * 2, 1, z0, cx + 19 + s * 2, yTop, Math.min(zMax - 2, z0 + 5), flagstoneXZ, 'ashlar');
  }
  // Low kerb boulders edging the walkway sides
  for (const sx of [-1, 1]) {
    for (let k = 0; k < 5; k += 1) {
      const bz = cz + 22 + k * 6;
      const bx = cx + sx * (23 + (k % 2) * 2);
      g.ellipsoid(bx, 3, bz, 3.8, 2.8, 3.2, graniteCol, 'stone');
      g.ellipsoid(bx, 5.2, bz - 0.5, 2.8, 1.2, 2.2, mossCol, 'foliage');
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Megalithic Moss-Shrouded Hillside Barrow Mound (y = 2..86)
  // ---------------------------------------------------------------------------
  const moundCZ = cz - 14;
  for (let z = zMin + 2; z <= cz + 18; z += 1) {
    for (let x = xMin + 4; x <= xMax - 4; x += 1) {
      const dx = x - cx;
      const dz = z - moundCZ;
      // Flatten front slightly at +Z portal face so megaliths protrude heroically
      const nX = dx / 57;
      const nZ = dz / (dz > 0 ? 31 : 36);
      const radial = Math.hypot(nX, nZ);
      const ridgeWave = Math.sin(dx * 0.1 + dz * 0.08) * 0.06 + Math.cos(dz * 0.13 - dx * 0.06) * 0.05;
      if (radial > 1.0 + ridgeWave) continue;
      const topH = Math.round(
        82 * Math.pow(clamp(1 - Math.pow(radial / (1.0 + ridgeWave), 1.95), 0, 1), 0.65) +
        Math.sin(dx * 0.13) * 2.5 +
        Math.cos(dz * 0.14) * 2.0
      );
      if (topH < 3) continue;
      for (let y = 2; y <= topH; y += 1) {
        const isCrust = y >= topH - 4;
        const isMoss = y >= topH - 1 && (dz < 18 || Math.abs(dx) > 20 || topH > 68);
        if (isMoss && Math.sin(dx * 0.15 + dz * 0.12) > -0.45) {
          g.set(x, y, z, mossCol(x, y, z), 'foliage');
        } else if (isCrust && y < topH - 1 && Math.abs(dx) < 48) {
          g.set(x, y, z, peatSoil(x, y, z), 'soil');
        } else {
          g.set(x, y, z, graniteCol(x, y, z), 'stone');
        }
      }
    }
  }

  // Sculpted dry-stone kerb retaining wall wrapping the rear (-Z) & flanks (-X/+X)
  for (let a = 0; a <= 42; a += 1) {
    const ang = Math.PI * (0.95 + (a / 42) * 1.1);
    const kx = Math.round(cx + Math.cos(ang) * 53);
    const kz = Math.round(moundCZ + Math.sin(ang) * 33);
    if (kx < xMin + 3 || kx > xMax - 3 || kz < zMin + 3) continue;
    const h = 15 + Math.round(Math.sin(a * 0.7) * 3);
    g.box(kx - 3, 1, kz - 3, kx + 3, h, kz + 3, (x, y, z) => (Math.abs(Math.cos(ang)) > 0.6 ? dressedSide(x, y, z) : dressedLintel(x, y, z)), 'ashlar');
    if (a % 3 === 0) {
      g.ellipsoid(kx, h + 1, kz, 3.2, 1.8, 3.0, mossCol, 'foliage');
    }
  }
  // Rear stone crypt ventilation shaft & mossy marker cairn protruding boldly on -Z mound slope
  g.box(cx - 10, 2, zMin + 3, cx + 10, 32, zMin + 22, dressedLintel, 'ashlar');
  g.box(cx - 11, 2, zMin + 3, cx + 11, 6, zMin + 22, graniteCol, 'stone');
  g.clearBox(cx - 5, 10, zMin + 2, cx + 5, 24, zMin + 9);
  g.box(cx - 4, 11, zMin + 8, cx + 4, 23, zMin + 9, jadeRune, 'emissive_rune');
  g.box(cx - 1, 10, zMin + 5, cx + 1, 24, zMin + 6, ironForged, 'iron');
  g.box(cx - 4, 16, zMin + 5, cx + 4, 18, zMin + 6, ironForged, 'iron');
  g.box(cx - 11, 31, zMin + 2, cx + 11, 35, zMin + 23, graniteCol, 'stone');
  g.ellipsoid(cx, 36, zMin + 12, 9.0, 2.8, 6.2, mossCol, 'foliage');

  // Heavy mossy flank boulder shoulders reinforcing barrow silhouette
  for (const [ox, oy, oz, rx, ry, rz] of [
    [-42, 20, 4, 14, 18, 14],
    [42, 18, 3, 14, 17, 14],
    [-34, 48, -2, 13, 14, 12],
    [35, 46, -4, 13, 13, 12],
    [-48, 12, -16, 12, 13, 15],
    [48, 11, -18, 12, 12, 14],
  ]) {
    g.ellipsoid(cx + ox, oy, cz + oz, rx, ry, rz, graniteCol, 'stone');
    g.ellipsoid(cx + ox, oy + ry * 0.72, cz + oz - 1, rx * 0.76, 2.5, rz * 0.72, mossCol, 'foliage');
  }

  // ---------------------------------------------------------------------------
  // 3. Cyclopean Megalithic Portal Facade, Carved Lintel & Standing Crest
  // ---------------------------------------------------------------------------
  const portalFaceZ = cz + 18;
  // Massive slightly-battered left & right granite orthostat monolith jambs
  for (const sx of [-1, 1]) {
    for (let y = 2; y <= 60; y += 1) {
      const lean = Math.round((y / 60) * 2) * -sx;
      const xInner = sx < 0 ? cx - 16 : cx + 15;
      const xOuter = sx < 0 ? cx - 32 : cx + 31;
      const bx0 = Math.min(xInner, xOuter) + (y > 28 ? lean : 0);
      const bx1 = Math.max(xInner, xOuter) + (y > 28 ? lean : 0);
      const finalX0 = sx < 0 ? Math.min(bx0, cx - 16) : Math.max(bx0, cx + 15);
      const finalX1 = sx < 0 ? Math.min(bx1, cx - 16) : Math.max(bx1, cx + 15);
      g.box(finalX0, y, portalFaceZ - 14, finalX1, y, portalFaceZ + 3, dressedLintel, 'ashlar');
      // Subtle recessed stone trim pilaster framing inner edge
      g.box(
        sx < 0 ? cx - 19 : cx + 16,
        y,
        portalFaceZ + 2,
        sx < 0 ? cx - 16 : cx + 19,
        y,
        portalFaceZ + 5,
        dressedSide,
        'ashlar'
      );
    }
    // Glowing recessed vertical warning rune carved into each orthostat face
    for (let ry = 18; ry <= 46; ry += 1) {
      const isDash = (ry % 7 < 4) || ry === 32;
      if (isDash) {
        g.set(cx + sx * 24, ry, portalFaceZ + 4, jadeRune(cx + sx * 24, ry, portalFaceZ + 4), 'emissive_rune');
        g.set(cx + sx * 24, ry, portalFaceZ + 3, jadeRune(cx + sx * 24, ry, portalFaceZ + 3), 'emissive_rune');
      }
      if (ry === 25 || ry === 39) {
        g.set(cx + sx * 23, ry, portalFaceZ + 4, jadeRune(cx + sx * 23, ry, portalFaceZ + 4), 'emissive_rune');
        g.set(cx + sx * 25, ry, portalFaceZ + 4, jadeRune(cx + sx * 25, ry, portalFaceZ + 4), 'emissive_rune');
      }
    }
    // Iron door-hinge strap anchors projecting on inner jamb cheeks
    for (const hy of [16, 38]) {
      g.box(cx + sx * 15, hy, portalFaceZ - 2, cx + sx * 19, hy + 2, portalFaceZ + 5, ironForged, 'iron');
    }
  }

  // Colossal carved horizontal megalithic lintel slab (y = 55..70)
  for (let y = 55; y <= 70; y += 1) {
    const jut = (y >= 67 || y <= 57) ? 2 : 0;
    const hw = 33 + (y >= 62 ? 2 : 0);
    g.box(cx - hw, y, portalFaceZ - 16, cx + hw, y, portalFaceZ + 5 + jut, dressedLintel, 'ashlar');
    // Chiseled pale-jade spiral/chevron frieze band across center face
    if (y === 62 || y === 63) {
      for (let dx = -24; dx <= 24; dx += 1) {
        const wave = Math.sin(dx * 0.45);
        if (Math.abs(wave) > 0.55 || Math.abs(dx) <= 2) {
          g.set(cx + dx, y, portalFaceZ + 6, jadeRune(cx + dx, y, portalFaceZ + 6), 'emissive_rune');
          g.set(cx + dx, y, portalFaceZ + 5, jadeRune(cx + dx, y, portalFaceZ + 5), 'emissive_rune');
        }
      }
    }
  }
  // Organic undulating mossy turf mounds softening the lintel brow (no boxy rectangle!)
  g.box(cx - 34, 71, portalFaceZ - 14, cx + 34, 72, portalFaceZ + 5, mossCol, 'foliage');
  for (let mx = cx - 30; mx <= cx + 30; mx += 10) {
    const moundR = 6.5 + hash2(mx, portalFaceZ, 341) * 3.5;
    const moundH = 2.4 + hash2(mx, 17, 343) * 1.8;
    g.ellipsoid(mx, 72.5, portalFaceZ - 4 + Math.sin(mx * 0.2) * 3, moundR, moundH, 7.0, mossCol, 'foliage');
  }
  for (const [lx, lz] of [[-22, -6], [19, -2], [-9, -1]]) {
    g.ellipsoid(cx + lx, 73.5, portalFaceZ + lz, 2.6, 1.4, 2.2, graniteCol, 'stone');
  }
  for (let mx = cx - 32; mx <= cx + 32; mx += 4) {
    const drop = 2 + Math.round(hash2(mx, portalFaceZ, 349) * 9);
    drawLine6(g, mx, 71, portalFaceZ + 6, mx, 71 - drop, portalFaceZ + 6, mossCol, 'foliage', 0.95);
  }

  // Ancient crowned standing-stone crest rising atop the barrow mound to exact y = 103 (5.20m!)
  g.box(cx - 10, 68, cz - 14, cx + 10, 88, cz - 4, dressedLintel, 'ashlar');
  g.box(cx - 7, 87, cz - 12, cx + 7, 97, cz - 6, dressedLintel, 'ashlar');
  g.box(cx - 4, 96, cz - 11, cx + 4, yMax, cz - 7, dressedLintel, 'ashlar'); // >= 2 vox thick at exact y = 103!
  // Twin flanking antler-shaped pale carved stone horns cradling a glowing jade seal
  for (const sx of [-1, 1]) {
    drawPolylineTapered6(
      g,
      [
        [cx + sx * 6, 84, cz - 8],
        [cx + sx * 15, 89, cz - 6],
        [cx + sx * 19, 98, cz - 5],
      ],
      [2.2, 1.7, 1.2],
      carvedBone,
      'plaster'
    );
    drawLine6(g, cx + sx * 15, 89, cz - 6, cx + sx * 12, 95, cz - 5, carvedBone, 'plaster', 1.1);
  }
  // Glowing jade diamond seal recessed in crest face
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      if (Math.abs(dx) * 1.4 + Math.abs(dy) <= 5.2) {
        g.set(cx + dx, 84 + dy, cz - 4, jadeRune(cx + dx, 84 + dy, cz - 4), 'emissive_rune');
        g.set(cx + dx, 84 + dy, cz - 3, jadeRune(cx + dx, 84 + dy, cz - 3), 'emissive_rune');
      }
    }
  }
  // Carved bone guardian skull medallion perched over lintel brow
  g.ellipsoid(cx, 74, portalFaceZ + 3, 4.6, 4.2, 4.0, carvedBone, 'plaster');
  g.box(cx - 3, 73, portalFaceZ + 5, cx - 1, 74, portalFaceZ + 7, jadeRune, 'emissive_rune');
  g.box(cx + 1, 73, portalFaceZ + 5, cx + 3, 74, portalFaceZ + 7, jadeRune, 'emissive_rune');

  // ---------------------------------------------------------------------------
  // 4. Carve Honest Wide Vaulted Crypt Passage & Descending Stone Steps
  // ---------------------------------------------------------------------------
  // Clear unobstructed walkthrough: x in [cx-15..cx+14] (30 vox = 1.50m!), y in [5..54] (2.50m!)
  g.clearBox(cx - 15, floorY + 1, cz - 14, cx + 14, 54, cz + 40);
  // Extra upper vaulted arch clearance toward ceiling
  for (let dx = -15; dx <= 14; dx += 1) {
    const s = Math.abs(dx + 0.5) / 15.5;
    const archY = Math.round(54 + (1 - s * s) * 6);
    g.clearBox(cx + dx, 54, cz - 10, cx + dx, Math.min(54, archY), cz + 38);
  }
  // Line inner crypt tunnel walls with dark mossy ashlar & subtle jade threshold guide strips
  for (let z = cz - 14; z <= portalFaceZ - 1; z += 1) {
    for (let y = floorY; y <= 55; y += 1) {
      for (const sx of [-1, 1]) {
        const wx = sx < 0 ? cx - 16 : cx + 15;
        g.set(wx, y, z, y < 14 ? graniteDark(wx, y, z) : dressedSide(wx, y, z), y < 14 ? 'stone' : 'ashlar');
      }
    }
    // Ceiling vault slab
    g.box(cx - 16, 55, z, cx + 15, 58, z, graniteDark, 'stone');
  }
  // Deep dark rear crypt wall closing chamber + 3 stepped descent blocks leading visually downward
  g.box(cx - 18, 2, cz - 24, cx + 17, 57, cz - 15, graniteDark, 'stone');
  for (let s = 0; s < 3; s += 1) {
    const zStart = cz - 1 + s * 4;
    const stepTop = Math.max(2, floorY - (2 - s));
    g.box(cx - 15, 1, zStart, cx + 14, stepTop, zStart + 3, flagstoneXZ, 'ashlar');
  }
  // Faint pale-jade carved inner arch frame glow drawing eye into the crypt
  for (let y = 8; y <= 46; y += 6) {
    g.box(cx - 16, y, cz - 10, cx - 16, y + 2, cz - 9, jadeRune, 'emissive_rune');
    g.box(cx + 15, y, cz - 10, cx + 15, y + 2, cz - 9, jadeRune, 'emissive_rune');
  }
  // Guarantee floor slab remains flush at y = floorY across the outer entrance corridor
  g.box(cx - 16, 1, cz + 4, cx + 15, floorY, portalFaceZ + 5, flagstoneXZ, 'ashlar');
  // Re-clear exact doorway corridor guarantee
  g.clearBox(cx - 15, floorY + 1, cz - 12, cx + 14, 54, cz + 40);

  // ---------------------------------------------------------------------------
  // 5. Weathered Ajar Bronze-and-Verdigris Crypt Doors (Swung Outward Wide!)
  // ---------------------------------------------------------------------------
  for (const sx of [-1, 1]) {
    // Hinge sits right outside the 30-vox clear corridor (cx-16 / cx+15 at portalFaceZ+2)
    // Doors swing outward ~55 degrees so they frame the entrance boldly with ZERO blocking!
    const hingeX = sx < 0 ? cx - 16 : cx + 15;
    const hingeZ = portalFaceZ + 3;
    const doorLen = 18;
    const doorAngle = sx < 0 ? 0.56 : -0.56; // angled outward along +Z and away from centerline
    for (let s = 0; s <= doorLen; s += 1) {
      const dx = sx * Math.sin(Math.abs(doorAngle)) * s;
      const dz = Math.cos(doorAngle) * s;
      const px = Math.round(hingeX + dx);
      const pz = Math.round(hingeZ + dz);
      for (let y = floorY + 1; y <= 50; y += 1) {
        const isBorder = (y <= floorY + 4 || y >= 47 || s <= 1 || s >= doorLen - 1);
        const isIronStrap = (y === 14 || y === 15 || y === 27 || y === 28 || y === 41 || y === 42);
        const isStud = isIronStrap && (s === 4 || s === 9 || s === 14);
        const isRecessPanel = !isBorder && !isIronStrap && (s >= 4 && s <= 14) && ((y >= 18 && y <= 24) || (y >= 31 && y <= 38));
        let col = bronzeVerdigris(px, y, pz);
        let mat = 'brass';
        if (isIronStrap || isStud) {
          col = isStud ? shadeColorHex(bronzeVerdigris(px, y, pz), 1.25) : ironForged(px, y, pz);
          mat = isStud ? 'brass' : 'iron';
        } else if (isBorder) {
          col = shadeColorHex(col, 0.72);
        } else if (isRecessPanel) {
          col = shadeColorHex(col, 0.82);
        }
        // 2-vox thick bronze leaf for crisp LOD1 retention
        g.set(px, y, pz, col, mat);
        g.set(px + sx, y, pz, shadeColorHex(col, 0.88), mat);
      }
    }
    // Forged iron door-ring knocker anchored on outward face mid-height
    const kx = Math.round(hingeX + sx * Math.sin(Math.abs(doorAngle)) * 12) + sx;
    const kz = Math.round(hingeZ + Math.cos(doorAngle) * 12);
    g.box(kx, 26, kz - 1, kx + sx, 31, kz + 2, ironForged, 'iron');
    g.box(kx, 27, kz, kx + sx, 30, kz + 1, bronzeVerdigris, 'brass');
  }

  // ---------------------------------------------------------------------------
  // 6. Gnarled Overhanging Ancient Pine Roots (Thick, 6-Connected, Grounded!)
  // ---------------------------------------------------------------------------
  const roots = [
    // Massive gnarled left root with organic S-curve elbows cascading over lintel to earth
    [
      [cx - 18, 81, cz - 14],
      [cx - 28, 76, cz - 1],
      [cx - 35, 68, portalFaceZ + 5],
      [cx - 33, 52, portalFaceZ + 8],
      [cx - 42, 34, portalFaceZ + 6],
      [cx - 39, 17, portalFaceZ + 12],
      [cx - 48, 2, portalFaceZ + 16],
    ],
    // Secondary overhanging left root curling toward lintel eyebrow
    [
      [cx - 28, 76, cz + 2],
      [cx - 18, 73, portalFaceZ + 7],
      [cx - 11, 66, portalFaceZ + 8],
    ],
    // Massive gnarled right root with asymmetric S-bend down east shoulder
    [
      [cx + 16, 80, cz - 16],
      [cx + 29, 73, cz - 2],
      [cx + 36, 65, portalFaceZ + 5],
      [cx + 34, 49, portalFaceZ + 9],
      [cx + 44, 30, portalFaceZ + 7],
      [cx + 41, 14, portalFaceZ + 13],
      [cx + 51, 2, portalFaceZ + 16],
    ],
    // Rear root buttresses hugging the mound back slope
    [
      [cx - 14, 75, cz - 22],
      [cx - 26, 56, cz - 31],
      [cx - 38, 32, zMin + 18],
      [cx - 44, 14, zMin + 12],
      [cx - 50, 1, zMin + 9],
    ],
    [
      [cx + 12, 74, cz - 24],
      [cx + 24, 53, cz - 33],
      [cx + 36, 29, zMin + 17],
      [cx + 43, 12, zMin + 11],
      [cx + 49, 1, zMin + 8],
    ],
  ];
  const rootRadii = [
    [2.7, 2.5, 2.3, 2.1, 1.9, 1.7, 1.6],
    [2.1, 1.8, 1.4],
    [2.7, 2.4, 2.2, 2.0, 1.8, 1.7, 1.5],
    [2.5, 2.3, 2.0, 1.8, 1.6],
    [2.4, 2.2, 1.9, 1.7, 1.5],
  ];
  for (let i = 0; i < roots.length; i += 1) {
    drawPolylineTapered6(g, roots[i], rootRadii[i], barkCol, 'timber');
    const last = roots[i][roots[i].length - 1];
    // Grounded cut root collar or earth anchor with endgrain chip accent
    if (last[1] <= 4) {
      g.box(Math.round(last[0]) - 2, 0, Math.round(last[2]) - 2, Math.round(last[0]) + 2, 2, Math.round(last[2]) + 2, barkCol, 'timber');
    } else {
      g.ellipsoid(last[0], last[1], last[2], 1.5, 1.4, 1.4, endgrainCol, 'endgrain');
    }
  }
  // Cut weathered pine root-stub log resting on west boulder shelf (showcasing endgrain!)
  drawBeam6(g, cx - 44, 3, cz + 26, cx - 34, 6, cz + 31, barkCol, 'timber', 2, 2, 2);
  g.box(cx - 33, 6, cz + 31, cx - 32, 8, cz + 33, endgrainCol, 'endgrain');
  g.box(cx - 46, 0, cz + 24, cx - 40, 4, cz + 29, peatSoil, 'soil');

  // ---------------------------------------------------------------------------
  // 7. Glowing Pale-Jade Warning Rune Monolith Stones & Woodland Ferns
  // ---------------------------------------------------------------------------
  const runeStones = [
    [cx - 30, cz + 36, 26, 1],
    [cx + 30, cz + 36, 28, -1],
    [cx - 24, cz + 44, 19, 1],
    [cx + 24, cz + 44, 21, -1],
  ];
  for (const [rx, rz, h, tiltDir] of runeStones) {
    for (let y = 1; y <= h; y += 1) {
      const lean = Math.round((y / h) * 3) * tiltDir;
      const hw = y > h - 5 ? Math.max(2, Math.round((h - y) * 0.7)) : 3;
      g.box(rx + lean - hw, y, rz - 2, rx + lean + hw, y, rz + 2, graniteCol, 'stone');
      // Pale-jade chiseled rune glyph facing forward (+Z) and side
      if (y >= 7 && y <= h - 6 && (y % 5 < 3)) {
        g.box(rx + lean, y, rz + 3, rx + lean + 1, y, rz + 3, jadeRune, 'emissive_rune');
        g.set(rx + lean, y, rz + 2, jadeRune(rx + lean, y, rz + 2), 'emissive_rune');
      }
      if (y === 12 || y === 17) {
        g.box(rx + lean - 1, y, rz + 3, rx + lean + 2, y, rz + 3, jadeRune, 'emissive_rune');
      }
    }
    // Grounding soil/moss collar around stone base
    g.ellipsoid(rx, 2, rz, 4.8, 2.2, 4.2, mossCol, 'foliage');
    g.box(rx - 4, 0, rz - 3, rx + 4, 1, rz + 3, peatSoil, 'soil');
  }

  // Lush layered woodland fern clusters around stones & barrow skirts
  const fernSpots = [
    [-46, 30], [46, 28], [-38, 42], [38, 41],
    [-52, 8], [52, 6], [-44, -28], [44, -26],
  ];
  for (const [fx, fz] of fernSpots) {
    const wx = cx + fx;
    const wz = cz + fz;
    for (let k = 0; k < 5; k += 1) {
      const ang = (k / 5) * Math.PI * 2 + fx * 0.1;
      const ex = wx + Math.cos(ang) * 5.2;
      const ez = wz + Math.sin(ang) * 5.2;
      drawLine6(g, wx, 2, wz, ex, 6, ez, fernCol, 'foliage', 1.15);
    }
    g.ellipsoid(wx, 2, wz, 2.5, 2.0, 2.5, mossCol, 'foliage');
  }

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_approach_path`,
      minX: -1.1,
      maxX: 1.1,
      minZ: 1.45,
      maxZ: 2.5,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_portal_threshold`,
      minX: -0.75,
      maxX: 0.75,
      minZ: 0.2,
      maxZ: 1.45,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_crypt_vestibule`,
      minX: -0.75,
      maxX: 0.75,
      minZ: -0.65,
      maxZ: 0.2,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishPortalHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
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
  name: '密林青苔古冢地宫门',
  nameEn: 'Forest Mossy Barrow Crypt Gate',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  forbidStaticWater,
  surfaceSpans: SURFACE_SPANS,
  doorProbe: DOOR_PROBE,
  buildVisual,
  build,
});

export default entry;
