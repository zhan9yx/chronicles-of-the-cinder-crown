/**
 * @file src/content/packs/buildings_civic/urban_section_kit/u_sec_verge_moss_cobble_transition.js
 * Wave BLD-URBAN-SECTION-32 / Slice U05: Verge Moss Cobble Transition
 *
 * Footprint: 2.4m (W) x 0.30m (H) x 1.2m (D), Voxel size: 0.05m.
 * Organic stepped transition from rounded cobble stones through mossy joints
 * and packed dark soil into tufted meadow grass and clover.
 * Strictly dry-shell, zero three imports, zero top-level build().
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'u_sec_verge_moss_cobble_transition';
const VOXEL_SIZE = 0.05;

export const spec = Object.freeze({
  id: entryId,
  nameZh: '青苔鹅卵石路肩草地过渡带',
  subGroup: 'greenbelt',
  worldRole: 'street_prop',
  zones: Object.freeze(['residential', 'village', 'post_road']),
  footprintM: Object.freeze([2.4, 0.3, 1.2]),
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
});

function hash2(x, z, seed = 17) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const COBBLE_PALETTE = Object.freeze([
  0x6b6f75, 0x777b80, 0x828486, 0x8c8a84, 0x73706a, 0x61656b, 0x959188,
]);
const SOIL_PALETTE = Object.freeze([
  0x3b2f24, 0x45372a, 0x4f3f30, 0x32271d, 0x574636,
]);
const MOSS_PALETTE = Object.freeze([
  0x3b542b, 0x476332, 0x53733a, 0x314624, 0x5f7d42,
]);
const GRASS_PALETTE = Object.freeze([
  0x486e33, 0x557d3c, 0x638c46, 0x3d5e2b, 0x70994f,
]);
const FLOWER_PALETTE = Object.freeze([
  0xe6dfb8, 0xd9b84e, 0xc7a7c9,
]);

export function build(id = entryId, ctx = {}) {
  const W = 48; // 2.4m
  const H = 7;  // 0.35m headroom, occupied max y = 5 (0.30m)
  const D = 24; // 1.2m
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = ['stone'];
  g._matIndexByKey = new Map([['stone', 1]]);

  const cobblePaint = paint('ashlar', 0x787b7e, {
    plane: 'xz',
    blockW: 5,
    blockD: 4,
    variance: 0.06,
    mortar: false,
  });

  // Solid grounded sub-base at y = 0..1 across entire footprint (minY === 0)
  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const h = hash2(x, z, 11);
      const edgeWave = 11.2 + Math.sin(x * 0.22) * 1.6 + Math.cos(x * 0.51 + 1.2) * 0.8;
      if (z < edgeWave + 1.5) {
        const subCol = z < edgeWave - 1.5
          ? (h < 0.45 ? 0x4e5154 : 0x5a5c5e)
          : SOIL_PALETTE[Math.min(SOIL_PALETTE.length - 1, Math.floor(h * SOIL_PALETTE.length))];
        g.set(x, 0, z, subCol, z < edgeWave - 1.5 ? 'stone' : 'soil');
        g.set(x, 1, z, z < edgeWave ? 0x3b352e : SOIL_PALETTE[Math.floor(h * 3)], 'soil');
      } else {
        const soilCol = SOIL_PALETTE[Math.min(SOIL_PALETTE.length - 1, Math.floor(h * SOIL_PALETTE.length))];
        g.set(x, 0, z, soilCol, 'soil');
        g.set(x, 1, z, soilCol, 'soil');
      }
    }
  }

  // Sculpt individual rounded cobble stones on the z = 0..13 side
  const rowStep = 3;
  for (let rz = 0; rz < 5; rz += 1) {
    const cz = 1.5 + rz * rowStep;
    const offset = (rz & 1) * 2.5;
    for (let rx = -1; rx < 13; rx += 1) {
      const cx = rx * 4.2 + offset + (hash2(rx, rz, 31) - 0.5) * 0.7;
      if (cx < -1 || cx > W) continue;
      const edgeWave = 11.2 + Math.sin(cx * 0.22) * 1.6 + Math.cos(cx * 0.51 + 1.2) * 0.8;
      // Organic drop-off of stray cobbles near the verge line
      if (cz > edgeWave + 1.1) continue;
      if (cz > edgeWave - 1.2 && hash2(rx, rz, 47) > 0.55) continue;

      const radX = 1.65 + hash2(rx, rz, 53) * 0.35;
      const radZ = 1.2 + hash2(rx, rz, 59) * 0.25;
      const topH = cz < edgeWave - 2.5 ? (hash2(rx, rz, 67) > 0.3 ? 3 : 2) : 2;
      const baseHex = COBBLE_PALETTE[Math.floor(hash2(rx, rz, 71) * COBBLE_PALETTE.length)];

      for (let z = Math.max(0, Math.floor(cz - radZ)); z <= Math.min(D - 1, Math.ceil(cz + radZ)); z += 1) {
        for (let x = Math.max(0, Math.floor(cx - radX)); x <= Math.min(W - 1, Math.ceil(cx + radX)); x += 1) {
          const dx = (x - cx) / radX;
          const dz = (z - cz) / radZ;
          const d2 = dx * dx + dz * dz;
          if (d2 > 1.0) continue;
          const crown = d2 < 0.55 ? topH : 2;
          const tone = hash2(x, z, 83) > 0.7 ? cobblePaint(x, crown, z) : baseHex;
          g.set(x, 1, z, baseHex, 'stone');
          g.set(x, 2, z, tone, 'stone');
          if (crown >= 3) {
            const topTone = d2 < 0.25 ? COBBLE_PALETTE[6] : tone;
            g.set(x, 3, z, topTone, 'stone');
          }
        }
      }
    }
  }

  // Creeping moss cushions tucked into cobble joints and transition verge
  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const edgeWave = 11.2 + Math.sin(x * 0.22) * 1.6 + Math.cos(x * 0.51 + 1.2) * 0.8;
      const dist = z - edgeWave;
      const h = hash2(x, z, 103);
      if (dist >= -6.5 && dist <= 2.2) {
        const mossChance = dist > -2.5 ? 0.62 : 0.28;
        if (!g.isSolid(x, 2, z) && h < mossChance) {
          const mc = MOSS_PALETTE[Math.floor(hash2(x, z, 109) * MOSS_PALETTE.length)];
          g.set(x, 2, z, mc, 'foliage');
          if (dist > -1.0 && hash2(x, z, 113) < 0.35) {
            g.set(x, 3, z, MOSS_PALETTE[2], 'foliage');
          }
        } else if (dist > -2.0 && dist <= 2.0 && h < 0.16 && g.isSolid(x, 2, z)) {
          // Slight moss overlap onto stone shoulder
          g.set(x, 2, z, MOSS_PALETTE[Math.floor(h * 5)], 'foliage');
        }
      }
    }
  }

  // Packed soil mound and layered meadow grass/clover carpet on z = 12..23
  for (let z = 0; z < D; z += 1) {
    for (let x = 0; x < W; x += 1) {
      const edgeWave = 11.2 + Math.sin(x * 0.22) * 1.6 + Math.cos(x * 0.51 + 1.2) * 0.8;
      const dist = z - edgeWave;
      if (dist < 0.5) continue;

      const h = hash2(x, z, 131);
      const slope = Math.min(1, (dist - 0.5) / 7.5);
      const moundY = dist > 2.2 && slope > 0.35 ? 3 : 2;
      const soilCol = SOIL_PALETTE[Math.min(SOIL_PALETTE.length - 1, Math.floor(h * SOIL_PALETTE.length))];
      g.set(x, 2, z, soilCol, 'soil');

      const grassChance = Math.min(0.98, 0.42 + slope * 0.58);
      if (h < grassChance) {
        const gc = GRASS_PALETTE[Math.floor(hash2(x, z, 137) * GRASS_PALETTE.length)];
        g.set(x, moundY, z, gc, 'foliage');
        if (moundY === 3) {
          g.set(x, 2, z, SOIL_PALETTE[0], 'soil');
        }
      }

      // Scattered pebbles embedded in soil transition band
      if (dist >= 1.0 && dist <= 4.2 && h > 0.90) {
        g.set(x, 2, z, COBBLE_PALETTE[Math.floor(hash2(x, z, 149) * 4)], 'stone');
      }

      // Tufted grass blades & clover clusters rising to y = 4..5 (max 0.30m)
      if (dist > 3.5) {
        const tuft = hash2(x, z, 163);
        if (tuft > 0.78) {
          const bladeCol = GRASS_PALETTE[tuft > 0.9 ? 4 : 2];
          g.set(x, moundY + 1, z, bladeCol, 'foliage');
          if (tuft > 0.92 && moundY + 2 <= 5) {
            g.set(x, moundY + 2, z, GRASS_PALETTE[4], 'foliage');
          }
        }
        // Occasional micro-voxel clover/wildflower blossom speck
        const fl = hash2(x, z, 191);
        if (dist > 5.0 && fl > 0.965 && moundY + 1 <= 5) {
          const fc = FLOWER_PALETTE[Math.floor(hash2(x, z, 197) * FLOWER_PALETTE.length)];
          g.set(x, moundY + 1, z, fc, 'foliage');
        }
      }
    }
  }

  return finish(id, g, ctx, {
    entryId,
    spec,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
