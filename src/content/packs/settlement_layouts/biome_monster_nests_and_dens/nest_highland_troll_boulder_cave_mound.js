/**
 * @file src/content/packs/settlement_layouts/biome_monster_nests_and_dens/nest_highland_troll_boulder_cave_mound.js
 * Highland Troll Boulder Cave Mound (`white_horn_foothills` / `highland_windswept_larch`, `T2_camp`).
 *
 * Sculpted at VS = 0.05m (20 voxels per meter, 6.20m x 4.60m x 5.60m tall):
 * - Moss-shrouded megalithic granite boulder overhang cave mound with peat humus,
 *   lichen-dappled cliff strata, hanging emerald moss drapes & stunted windswept larch shrub
 * - Piled granite dry-stone cairn arch flanking a wide deeply recessed walk-in cave mouth
 *   (`doorClearWidthM = 2.00m`) containing fur bedding & interior bone debris
 * - Towering curved mammoth-rib trophy archway lashed with forged iron straps and crowned
 *   by a weathered horned skull keystone above the cave brow
 * - Smoldering bone-ash firepit (`emissive_rune`) ringed by soot-blackened cobbles,
 *   crossed charred split logs, ash heap & iron cooking spit
 * - Splintered merchant wagon wheel debris (iron tire, brass hub, snapped spokes)
 *   & broken oak crate planks resting beside the east boulder cheek
 *
 * Strict hygiene: zero Three imports, canonical semantic materials only, zero static fluids,
 * zero fallback untagged slots, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'nest_highland_troll_boulder_cave_mound';
export const VOXEL_SIZE_METERS = 0.05;
export const BIOME_ID = 'highland_windswept_larch';
export const ATLAS_BELT_ID = 'white_horn_foothills';
export const POLITY_ID = 'neutral_astral_monastic_order';
export const LAIR_TIER = 'T2_camp';
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'soil',
  'foliage',
  'timber',
  'endgrain',
  'plaster',
  'iron',
  'brass',
  'fur',
  'emissive_rune',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash2(x, z, seed = 67) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(x, y, z, seed = 73) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function drawLine6(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey, radius = 0.9) {
  let ix = Math.round(x0);
  let iy = Math.round(y0);
  let iz = Math.round(z0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  const tz = Math.round(z1);

  const stamp = (px, py, pz) => {
    const r = Math.ceil(radius);
    const r2 = radius * radius + 0.35;
    for (let dy = -r; dy <= r; dy += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          if (dx * dx + dy * dy + dz * dz > r2) continue;
          const qx = px + dx;
          const qy = py + dy;
          const qz = pz + dz;
          if (!g.inBounds(qx, qy, qz)) continue;
          g.set(qx, qy, qz, typeof colorOrFn === 'function' ? colorOrFn(qx, qy, qz) : colorOrFn, matKey);
        }
      }
    }
  };

  stamp(ix, iy, iz);
  const sx = ix;
  const sy = iy;
  const sz = iz;
  const dxAll = tx - sx;
  const dyAll = ty - sy;
  const dzAll = tz - sz;
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dxAll), Math.abs(dyAll), Math.abs(dzAll))));
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const nx = Math.round(sx + dxAll * t);
    const ny = Math.round(sy + dyAll * t);
    const nz = Math.round(sz + dzAll * t);
    while (ix !== nx) { ix += Math.sign(nx - ix); stamp(ix, iy, iz); }
    while (iy !== ny) { iy += Math.sign(ny - iy); stamp(ix, iy, iz); }
    while (iz !== nz) { iz += Math.sign(nz - iz); stamp(ix, iy, iz); }
  }
}

function drawCurvedRib(g, pts, boneFn, strapCol) {
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    const steps = 16;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const x = a[0] + (b[0] - a[0]) * t;
      const y = a[1] + (b[1] - a[1]) * t;
      const z = a[2] + (b[2] - a[2]) * t;
      const r = a[3] + (b[3] - a[3]) * t;
      const isStrap = i === 0 && s > 6 && s < 11;
      g.ellipsoid(x, y, z, r, r * 0.92, r * 1.15, isStrap ? strapCol : boneFn, isStrap ? 'iron' : 'plaster');
    }
  }
}

function buildGrid() {
  const dimX = 136;
  const dimY = 100;
  const dimZ = 124;
  const cx = 68;
  const cz = 62;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const graniteCol = (x, y, z) => {
    const strata = Math.sin(y * 0.16 + Math.sin(x * 0.09 + z * 0.07) * 1.4) * 0.5 + 0.5;
    const mica = hash3(x >> 1, y >> 1, z >> 1, 211);
    const base = lerpColorHex(0x4b525a, 0x747c85, strata * 0.65 + mica * 0.35);
    if (y > 22 && y < 78 && hash2(x >> 2, z >> 2, 223) > 0.8 && strata > 0.5) {
      return lerpColorHex(base, 0x8d975c, 0.38);
    }
    return base;
  };
  const darkCaveRock = (x, y, z) => shadeColorHex(graniteCol(x, y, z), 0.45);
  const cairnAshlar = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x6f7780,
    plane: 'xy',
    blockW: 9,
    blockH: 6,
    mortarHex: 0x3b4148,
    variation: 0.09,
    seed: 229,
  });
  const peatSoil = (x, y, z) => lerpColorHex(0x3a3026, 0x524436, hash2(x >> 1, z >> 1, 233));
  const mossCol = (x, y, z) => {
    const w = Math.sin(x * 0.19 + z * 0.17) + Math.cos(y * 0.22 - x * 0.15);
    if (w > 0.72) return 0x6f9446;
    if (w > 0.0) return 0x486b30;
    return 0x314a22;
  };
  const larchNeedle = (x, y, z) => {
    const v = hash3(x >> 1, y >> 1, z >> 1, 241);
    return lerpColorHex(0x3e5d2c, 0x988a3c, v > 0.65 ? 0.55 : 0.1);
  };
  const weatheredOak = (x, y, z) => lerpColorHex(0x4c3a2a, 0x735940, Math.sin(x * 0.4 + z * 0.35 + y * 0.2) * 0.5 + 0.5);
  const endgrainCol = paint('timber', 0x8b6e4e, { variance: 0.09 });
  const boneIvory = (x, y, z) => lerpColorHex(0xc8baa0, 0xe8dec5, Math.sin(x * 0.22 + y * 0.19 + z * 0.2) * 0.5 + 0.5);
  const ashHeap = (x, y, z) => lerpColorHex(0x7c7a76, 0xbab4aa, hash2(x, z, 251));
  const ironCol = paint('metal', 0x3c4148, { variance: 0.08 });
  const brassCol = paint('metal', 0xb08b42, { variance: 0.08 });
  const furPelt = (x, y, z) => {
    const tuft = Math.sin(x * 0.45 + z * 0.35) * 0.5 + 0.5;
    return lerpColorHex(0x4a392b, 0x795f46, tuft);
  };
  const emberGlow = (x, y, z) => {
    const pulse = Math.sin(x * 0.42 + y * 0.38 + z * 0.34) * 0.5 + 0.5;
    if (pulse > 0.72) return 0xffdf7a;
    if (pulse > 0.36) return 0xff8324;
    return 0xc93b10;
  };

  // ---------------------------------------------------------------------------
  // 1. Broad Highland Peat-and-Scree Mound Base (6.20m x 5.60m exact footprint!)
  // ---------------------------------------------------------------------------
  const minX = cx - 62;
  const maxX = cx + 61;
  const minZ = cz - 56;
  const maxZ = cz + 55;

  for (let z = minZ; z <= maxZ; z += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const nd = Math.hypot(dx / 59, dz / 53);
      const ang = Math.atan2(dz, dx);
      const edge = Math.sin(ang * 5.0 + 0.3) * 0.06 + Math.cos(ang * 8.0) * 0.04;
      const keepCardinal = (Math.abs(dx) >= 57 && Math.abs(dz) <= 7) || (Math.abs(dz) >= 51 && Math.abs(dx) <= 7);
      if (!keepCardinal && nd > 1.0 + edge) continue;

      const floorH = Math.max(1, Math.round(5.5 * Math.pow(clamp(1 - nd * 0.85, 0, 1), 1.4) + Math.sin(dx * 0.14) * Math.cos(dz * 0.13)));
      for (let y = 0; y <= floorH; y += 1) {
        if (y === floorH) {
          const isForecourt = dz > 16 && Math.abs(dx) < 34;
          const isMoss = nd > 0.48 && Math.sin(dx * 0.16 - dz * 0.18) > -0.1;
          if (isForecourt) g.set(x, y, z, nd < 0.72 ? graniteCol(x, y, z) : peatSoil(x, y, z), nd < 0.72 ? 'stone' : 'soil');
          else if (isMoss) g.set(x, y, z, mossCol(x, y, z), 'foliage');
          else g.set(x, y, z, peatSoil(x, y, z), 'soil');
        } else {
          g.set(x, y, z, y === 0 ? peatSoil(x, y, z) : graniteCol(x, y, z), y === 0 ? 'soil' : 'stone');
        }
      }
    }
  }
  // Exact 6.20m x 5.60m cardinal ground anchor stones (2 vox thick!)
  g.box(minX, 0, cz - 3, minX + 4, 1, cz + 3, graniteCol, 'stone');
  g.box(maxX - 4, 0, cz - 3, maxX, 1, cz + 3, graniteCol, 'stone');
  g.box(cx - 3, 0, minZ, cx + 3, 1, minZ + 4, graniteCol, 'stone');
  g.box(cx - 3, 0, maxZ - 4, cx + 3, 1, maxZ, graniteCol, 'stone');

  // ---------------------------------------------------------------------------
  // 2. Megalithic Granite Boulder Cave Mound & Deep Walk-In Cavity
  // ---------------------------------------------------------------------------
  const caveCZ = cz - 14;
  for (let z = cz - 52; z <= cz + 26; z += 1) {
    for (let x = cx - 54; x <= cx + 54; x += 1) {
      const dx = x - cx;
      const dz = z - caveCZ;
      const nX = dx / 51;
      const nZ = dz / 38;
      // Elongated rocky ridge overhanging slightly forward at +Z brow
      const radial = Math.hypot(nX, nZ);
      const ridgeJag = Math.sin(dx * 0.11 + dz * 0.08) * 0.08 + Math.cos(dz * 0.14 - dx * 0.07) * 0.06;
      if (radial > 1.0 + ridgeJag) continue;
      const moundTop = Math.round(
        78 * Math.pow(clamp(1 - Math.pow(radial / (1.0 + ridgeJag), 1.85), 0, 1), 0.72) +
        Math.sin(dx * 0.15) * 3.0 +
        Math.cos(dz * 0.14) * 2.5
      );
      const clampedTop = Math.min(86, moundTop);
      if (clampedTop < 5) continue;

      for (let y = 4; y <= clampedTop; y += 1) {
        const isTopCrust = y >= clampedTop - 3;
        const mossWave = Math.sin(dx * 0.11 + Math.cos(dz * 0.14) * 2.1) + Math.cos(dz * 0.12 - Math.sin(dx * 0.13) * 1.9);
        const isMossBlanket = isTopCrust && (dz < 14 || Math.abs(dx) > 22) && mossWave > -0.15;
        if (isMossBlanket) g.set(x, y, z, y === clampedTop ? mossCol(x, y, z) : peatSoil(x, y, z), y === clampedTop ? 'foliage' : 'soil');
        else g.set(x, y, z, graniteCol(x, y, z), 'stone');
      }
    }
  }

  // Towering cyclopean granite boulder cheeks & rear buttresses framing the mound
  const sideBoulders = [
    [cx - 38, 22, cz + 6, 16, 20, 16],
    [cx + 38, 21, cz + 5, 16, 19, 15],
    [cx - 28, 52, cz + 4, 15, 14, 13],
    [cx + 28, 50, cz + 3, 14, 14, 12],
    [cx - 46, 12, cz - 14, 13, 15, 16],
    [cx + 46, 11, cz - 16, 12, 14, 15],
    [cx - 24, 24, cz - 36, 15, 22, 13],
    [cx + 26, 18, cz - 34, 14, 17, 13],
    [cx - 10, 68, cz - 8, 22, 15, 17],
    [cx + 12, 66, cz - 14, 20, 14, 16],
  ];
  for (const [bx, by, bz, rx, ry, rz] of sideBoulders) {
    g.ellipsoid(bx, by, bz, rx, ry, rz, graniteCol, 'stone');
    g.ellipsoid(bx, by + ry * 0.72, bz - 1, rx * 0.72, 2.2, rz * 0.68, mossCol, 'foliage');
  }
  // Organic cantilevered granite capstone ridge crowning exact 4.60m height (y = 91!)
  g.ellipsoid(cx - 4, 80, cz - 10, 24, 9.8, 16, graniteCol, 'stone');
  g.ellipsoid(cx - 8, 87, cz - 12, 13, 3.0, 9.5, mossCol, 'foliage');
  g.ellipsoid(cx - 5, 88.5, cz - 10, 5.2, 2.6, 4.2, graniteCol, 'stone');
  g.clearBox(0, 92, 0, dimX - 1, dimY - 1, dimZ - 1);

  // Deep arched walk-in cave tunnel carved cleanly through the front (+Z) face!
  // Width: 40 vox (2.00m) clear opening, height: 52 vox (2.60m) arch crown!
  for (let z = caveCZ - 22; z <= cz + 26; z += 1) {
    const tDepth = clamp((cz + 18 - z) / 40, 0, 1);
    const hw = 20 - tDepth * 4.5;
    const archCrown = 54 - tDepth * 12;
    for (let y = 5; y <= Math.ceil(archCrown); y += 1) {
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x += 1) {
        const dx = (x - cx) / hw;
        const dy = Math.max(0, y - 24) / Math.max(10, archCrown - 24);
        if (y <= 24 || dx * dx + dy * dy <= 1.0) {
          g.clear(x, y, z);
        }
      }
    }
  }
  // Darken deep inner rock shell around cave walls so interior reads cavernously deep
  for (let z = caveCZ - 24; z <= cz + 14; z += 1) {
    for (let y = 5; y <= 55; y += 1) {
      for (let x = cx - 24; x <= cx + 24; x += 1) {
        if (g.get(x, y, z) === 0) continue;
        const nextToAir = (
          g.get(x + 1, y, z) === 0 ||
          g.get(x - 1, y, z) === 0 ||
          g.get(x, y + 1, z) === 0 ||
          g.get(x, y, z + 1) === 0
        );
        if (nextToAir && z < cz + 10) {
          g.set(x, y, z, darkCaveRock(x, y, z), 'stone');
        }
      }
    }
  }
  // Tucked fur bedding pelts & scattered femur bone inside cave floor (visible from front!)
  g.ellipsoid(cx - 5, 6, caveCZ - 6, 10.5, 2.1, 11.5, furPelt, 'fur');
  g.ellipsoid(cx + 4, 6.5, caveCZ - 10, 7.2, 1.8, 7.8, furPelt, 'fur');
  drawLine6(g, cx + 6, 6, caveCZ + 4, cx + 13, 6, caveCZ - 1, boneIvory, 'plaster', 1.15);

  // ---------------------------------------------------------------------------
  // 3. Piled Granite Dry-Stone Cairn Arch & Hanging Moss Drapes
  // ---------------------------------------------------------------------------
  const archZ = cz + 17;
  for (let a = 0; a <= 18; a += 1) {
    const ang = (a / 18) * Math.PI;
    const ax = cx + Math.cos(ang) * 23.5;
    const ay = 24 + Math.sin(ang) * 32.5;
    const blockW = 4.2 + (a % 2) * 1.1;
    const blockH = 3.8 + ((a + 1) % 2) * 0.8;
    g.ellipsoid(ax, ay, archZ, blockW, blockH, 5.2, cairnAshlar, 'ashlar');
  }
  // Stacked dry-stone cairn pillar bases grounding arch cleanly to y = 0..26
  for (const side of [-1, 1]) {
    for (let s = 0; s < 5; s += 1) {
      const bw = 7.2 - s * 0.45;
      g.box(
        Math.round(cx + side * 24 - bw),
        s * 5,
        archZ - 5,
        Math.round(cx + side * 24 + bw),
        s * 5 + 5,
        archZ + 5,
        cairnAshlar,
        'ashlar'
      );
    }
  }
  // Varied organic emerald moss drape curtains anchored deeply into cave brow
  for (let mx = cx - 24; mx <= cx + 24; mx += 4) {
    const dropLen = 3 + Math.round(hash2(mx, archZ, 277) * 11);
    const browY = 58 - Math.round(Math.pow((mx - cx) / 28, 2) * 10);
    const jitterY = Math.round((hash2(archZ, mx, 281) - 0.5) * 3);
    drawLine6(g, mx, browY + 6, archZ - 6, mx, browY + 4 + jitterY, archZ + 5, mossCol, 'foliage', 1.25);
    drawLine6(g, mx, browY + 4 + jitterY, archZ + 5, mx, browY - dropLen, archZ + 5, mossCol, 'foliage', 0.85);
  }

  // ---------------------------------------------------------------------------
  // 4. Curved Mammoth-Rib Trophy Archway & Horned Skull Keystone
  // ---------------------------------------------------------------------------
  const leftRib = [
    [cx - 33, 6, cz + 25, 3.0],
    [cx - 37, 26, cz + 24, 2.7],
    [cx - 34, 48, cz + 23, 2.4],
    [cx - 22, 66, cz + 22, 2.0],
    [cx - 6, 75, cz + 21, 1.5],
  ];
  const rightRib = leftRib.map(([x, y, z, r]) => [cx - (x - cx), y, z, r]);
  drawCurvedRib(g, leftRib, boneIvory, ironCol);
  drawCurvedRib(g, rightRib, boneIvory, ironCol);
  // Secondary lower flanking rib tines grounded at y = 0 framing cave mouth
  drawCurvedRib(g, [
    [cx - 28, 1, cz + 29, 2.3],
    [cx - 31, 22, cz + 28, 1.9],
    [cx - 25, 36, cz + 26, 1.5],
  ], boneIvory, ironCol);
  drawCurvedRib(g, [
    [cx + 28, 1, cz + 29, 2.3],
    [cx + 31, 22, cz + 28, 1.9],
    [cx + 25, 36, cz + 26, 1.5],
  ], boneIvory, ironCol);
  g.box(cx - 30, 0, cz + 26, cx - 26, 3, cz + 31, peatSoil, 'soil');
  g.box(cx + 26, 0, cz + 26, cx + 30, 3, cz + 31, peatSoil, 'soil');

  // Fierce elongated horned beast skull crest lashed above arch keystone
  g.ellipsoid(cx, 72, cz + 21, 5.2, 4.8, 5.2, boneIvory, 'plaster');
  // Prominent brow ridge & deep recessed eye sockets
  g.box(cx - 5, 73, cz + 23, cx + 5, 75, cz + 26, boneIvory, 'plaster');
  g.box(cx - 4, 70, cz + 24, cx - 2, 72, cz + 26, 0x1e1b18, 'stone');
  g.box(cx + 2, 70, cz + 24, cx + 4, 72, cz + 26, 0x1e1b18, 'stone');
  // Narrow tapered nasal bridge / snout + dark nostril cleft
  drawLine6(g, cx, 71, cz + 24, cx, 64, cz + 28, boneIvory, 'plaster', 2.4);
  g.box(cx - 1, 64, cz + 27, cx + 1, 65, cz + 29, 0x1e1b18, 'stone');
  for (const s of [-1, 1]) {
    drawCurvedRib(g, [
      [cx + s * 4.5, 74, cz + 20, 1.9],
      [cx + s * 13, 77, cz + 21, 1.45],
      [cx + s * 19, 85, cz + 22, 1.0],
    ], boneIvory, ironCol);
  }
  // Iron tie collars anchoring skull & ribs back into solid arch masonry
  g.box(cx - 6, 62, archZ, cx + 6, 72, cz + 21, ironCol, 'iron');

  // Stunted windswept highland larch shrub rooted solidly into rear-west boulder crest
  drawLine6(g, cx - 22, 54, cz - 24, cx - 28, 84, cz - 28, weatheredOak, 'timber', 1.45);
  drawLine6(g, cx - 26, 78, cz - 27, cx - 18, 84, cz - 29, weatheredOak, 'timber', 0.95);
  g.ellipsoid(cx - 29, 85, cz - 28, 7.5, 3.2, 6.2, larchNeedle, 'foliage');
  g.ellipsoid(cx - 19, 84, cz - 29, 5.8, 2.6, 5.2, larchNeedle, 'foliage');

  // ---------------------------------------------------------------------------
  // 5. Smoldering Bone-Ash Firepit (`emissive_rune`) in Forecourt Clearing
  // ---------------------------------------------------------------------------
  const fx = cx - 4;
  const fz = cz + 38;
  for (let k = 0; k < 10; k += 1) {
    const ang = (k / 10) * Math.PI * 2;
    const rx = fx + Math.cos(ang) * 9.5;
    const rz = fz + Math.sin(ang) * 8.5;
    g.ellipsoid(rx, 4.2, rz, 2.8, 2.4, 2.6, darkCaveRock, 'stone');
    g.ellipsoid(rx, 1.2, rz, 2.6, 2.0, 2.5, darkCaveRock, 'stone');
  }
  // Layered pale grey-white bone ash mound + glowing coals & crossed charred logs
  g.ellipsoid(fx, 4.0, fz, 7.4, 2.4, 6.8, ashHeap, 'ashlar');
  g.ellipsoid(fx, 5.6, fz, 4.8, 2.1, 4.5, emberGlow, 'emissive_rune');
  drawLine6(g, fx - 5, 5.2, fz - 3, fx + 5, 8.2, fz + 3, weatheredOak, 'timber', 1.1);
  drawLine6(g, fx + 4, 5.0, fz - 4, fx - 4, 7.8, fz + 4, weatheredOak, 'timber', 1.0);
  drawLine6(g, fx - 1, 6.0, fz, fx + 1, 13.0, fz - 1, emberGlow, 'emissive_rune', 1.25);
  drawLine6(g, fx + 2, 6.0, fz + 1, fx + 3, 10.5, fz + 2, emberGlow, 'emissive_rune', 0.9);
  // Half-charred thigh bone tossed beside fire ring
  drawLine6(g, fx - 15, 4.0, fz + 6, fx - 8, 5.0, fz + 9, boneIvory, 'plaster', 1.1);
  // Simple forked iron roasting spit rising beside firepit
  drawLine6(g, fx + 10, 1, fz - 1, fx + 10, 16, fz - 1, ironCol, 'iron', 0.75);
  drawLine6(g, fx - 10, 1, fz - 1, fx - 10, 16, fz - 1, ironCol, 'iron', 0.75);
  drawLine6(g, fx - 11, 15, fz - 1, fx + 11, 15, fz - 1, ironCol, 'iron', 0.65);

  // ---------------------------------------------------------------------------
  // 6. Splintered Wagon Wheel Debris & Broken Crate Planks (east flank!)
  // ---------------------------------------------------------------------------
  const wx = cx + 38;
  const wz = cz + 30;
  const wy = 14;
  // Tilted broken merchant wagon wheel leaning against east boulder cheek
  const wheelR = 11.0;
  for (let k = 0; k < 28; k += 1) {
    const ang = (k / 28) * Math.PI * 2;
    // Break open upper-right arc so wheel clearly reads splintered debris!
    if (ang > 0.35 && ang < 1.15) continue;
    const lx = Math.cos(ang) * wheelR;
    const ly = Math.sin(ang) * wheelR;
    const px = wx + lx * 0.85;
    const py = wy + ly;
    const pz = wz - lx * 0.42;
    g.ellipsoid(px, Math.max(1, py), pz, 1.5, 1.5, 1.5, weatheredOak, 'timber');
    // Outer forged iron tire band
    const ix = wx + Math.cos(ang) * (wheelR + 1.4) * 0.85;
    const iy = wy + Math.sin(ang) * (wheelR + 1.4);
    const iz = wz - Math.cos(ang) * (wheelR + 1.4) * 0.42;
    g.ellipsoid(ix, Math.max(1, iy), iz, 0.9, 0.9, 0.9, ironCol, 'iron');
    // Radiating spokes every 4th step (snapping the broken quadrant!)
    if (k % 4 === 0) {
      drawLine6(g, wx, wy, wz, px, Math.max(1, py), pz, weatheredOak, 'timber', 0.8);
    }
  }
  // Brass wheel hub boss + grounding support pile
  g.ellipsoid(wx, wy, wz, 2.8, 2.8, 2.8, brassCol, 'brass');
  g.box(wx - 4, 0, wz - 4, wx + 4, 4, wz + 4, peatSoil, 'soil');
  // Scattered splintered oak wagon-bed planks & endgrain stubs resting firmly on peat mound
  drawLine6(g, wx - 16, 2, wz + 8, wx - 2, 5, wz + 14, weatheredOak, 'timber', 1.3);
  g.box(wx - 17, 0, wz + 7, wx - 15, 4, wz + 9, endgrainCol, 'endgrain');
  drawLine6(g, wx - 8, 2, wz + 16, wx + 8, 6, wz + 10, weatheredOak, 'timber', 1.2);
  g.box(wx + 6, 0, wz + 9, wx + 9, 4, wz + 12, peatSoil, 'soil');
  drawLine6(g, wx + 4, 2, wz + 2, wx + 12, 16, wz - 4, weatheredOak, 'timber', 1.15);
  g.box(wx + 2, 0, wz + 1, wx + 6, 3, wz + 4, peatSoil, 'soil');

  return g;
}

/**
 * Walkable SurfaceSpan metadata describing the forecourt stone clearing and recessed cave floor.
 */
export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_forecourt`,
      minX: -1.65,
      maxX: 1.65,
      minZ: 0.9,
      maxZ: 2.5,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_cave_threshold`,
      minX: -1.0,
      maxX: 1.0,
      minZ: 0.25,
      maxZ: 0.95,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_cave_interior`,
      minX: -0.9,
      maxX: 0.9,
      minZ: -1.5,
      maxZ: 0.25,
      topY: 0.3,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'fur',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? ctx?.lod ?? 0;
  const g = buildGrid();
  const pruneReport = g.pruneFloatingVoxels({ policy: 'ground' });
  const prunedCount = typeof pruneReport === 'number' ? pruneReport : (pruneReport?.pruned ?? 0);
  if (typeof ctx?.inspectGrid === 'function') {
    ctx.inspectGrid(g, 'root');
  }
  const handle = buildCraftAssetHandle(entryId, g, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.12,
    pivotOrigin: 'feet_bottom_center',
  });
  handle.craftTier = 'v3_mastercraft';
  handle.prunedFloatingVoxels = prunedCount;
  handle.surfaceSpans = SURFACE_SPANS;
  handle.forbidStaticWater = true;
  if (handle.object3D) {
    handle.object3D.name = entryId;
    handle.object3D.craftTier = 'v3_mastercraft';
    if (handle.object3D.userData) {
      handle.object3D.userData.craftTier = 'v3_mastercraft';
      handle.object3D.userData.biomeId = BIOME_ID;
      handle.object3D.userData.atlasBeltId = ATLAS_BELT_ID;
      handle.object3D.userData.polityId = POLITY_ID;
      handle.object3D.userData.lairTier = LAIR_TIER;
      handle.object3D.userData.forbidStaticWater = true;
      handle.object3D.userData.prunedFloatingVoxels = prunedCount;
      handle.object3D.userData.surfaceSpans = SURFACE_SPANS;
    }
  }
  return handle;
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '高地巨魔巨石洞窟丘',
  nameEn: 'Highland Troll Boulder Cave Mound',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  lairTier: LAIR_TIER,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
