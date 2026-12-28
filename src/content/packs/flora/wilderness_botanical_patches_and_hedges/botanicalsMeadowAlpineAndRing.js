/**
 * @file src/content/packs/flora/wilderness_botanical_patches_and_hedges/botanicalsMeadowAlpineAndRing.js
 * Three museum-grade ecological botanical ground-cover clusters:
 *   1. `bot_meadow_sunpoppy_lavender_mound` (`wildflower_meadow`)
 *   2. `bot_alpine_edelweiss_snow_rockery` (`alpine_frost_ridge`)
 *   3. `bot_silverwoods_mooncap_fairy_ring` (`ancient_dense_pinewood`)
 *
 * Pure data only: zero Three.js imports, zero static fluids, zero fallback solids,
 * strict 6-connectivity (`rawPruned === 0`), grounded at y = 0 on LOD0 & LOD1,
 * even-aligned 2x2x2 emissive_rune caps on all 9 moon-cap toadstools.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  bridgeLine,
  clamp,
  drawTube,
  evalCatmullRom,
  finalizeBotanicalGrid,
  findSurfaceY,
  getMatKey,
  hash2,
  hash3,
  lerp,
  pick,
  safeSet,
  stampEllipsoid,
  stampEvenBlock2,
  stampFernFrond,
  stampFlowerHead,
  stampMossTuft,
  stampNaturalRock,
} from './botanicalHelpers.js';

export const SUNPOPPY_LAVENDER_ID = 'bot_meadow_sunpoppy_lavender_mound';
export const EDELWEISS_ROCKERY_ID = 'bot_alpine_edelweiss_snow_rockery';
export const MOONCAP_RING_ID = 'bot_silverwoods_mooncap_fairy_ring';

// ============================================================================
// 1. Meadow Sun-Poppy & Lavender Mound (`wildflower_meadow`)
//    Low mossy stone-and-loam mound bursting with layered scarlet-gold
//    sun-poppies, tall violet lavender spikes, white clover tufts, and a
//    carved weathered limestone garden marker stele.
// ============================================================================

const MP_DIM_X = 68;
const MP_DIM_Y = 46;
const MP_DIM_Z = 64;
const MP_CX = 34;
const MP_CZ = 32;
const MP_MATS = ['soil', 'sand', 'stone', 'ashlar', 'timber', 'foliage', 'silk'];

const MP_LOAM = [0x2f2519, 0x3c2f20, 0x4b3b29, 0x594732];
const MP_PEBBLE = [0xa49678, 0xb6a88a, 0x928469];
const MP_COBBLE = [0x65645b, 0x79776c, 0x8e8b7e, 0xa29e90];
const MP_MOSS_TURF = [0x2b5726, 0x3a6f31, 0x4d883d, 0x64a04a, 0x7ab459];
const MP_LEAF = [0x2f602b, 0x3f7836, 0x529242, 0x6aa851];
const MP_STEM_SAGE = [0x3d6e47, 0x4e8558, 0x639b6a];
const MP_WOODY = [0x4c3c2d, 0x614d3a, 0x745e47];
const MP_POPPY_PETAL = [0x6e0e14, 0x9b181b, 0xc8281c, 0xe85626, 0xf79634, 0xfcc84e];
const MP_POPPY_ALT = [0x7c1214, 0xb01e1b, 0xd93c1e, 0xf07228, 0xf9b038, 0xfdda64];
const MP_POPPY_CENTER = [0x221818, 0x543818, 0xe8b535, 0xf8d968];
const MP_LAVENDER = [0x4b2f7d, 0x6440a1, 0x7e55be, 0x9970d6, 0xb695e8];
const MP_CLOVER_LEAF = [0x265429, 0x346c35, 0x448543, 0x569a53];
const MP_CLOVER_BLOOM = [0xd8d3c4, 0xeae5d8, 0xf4f0e4];

const paintMarkerStone = paint('ashlar', 0x9b9484, { blockW: 6, courseH: 4, mortar: true, variance: 0.08 });
const paintMarkerCap = paint('ashlar', 0xafa897, { blockW: 5, courseH: 3, mortar: false, variance: 0.07 });
const paintLavenderBark = paint('timber', 0x5e4a38, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.07 });

export function buildMeadowSunpoppyLavenderMound(opts = {}) {
  const g = new VoxelCraftGrid(MP_DIM_X, MP_DIM_Y, MP_DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MP_MATS,
  });

  // 1) Multi-lobed mossy loam mound grounded squarely at y = 0..1 (even minZ=8, odd maxZ=53)
  for (let z = 8; z <= 53; z += 1) {
    for (let x = 6; x < MP_DIM_X - 6; x += 1) {
      const dx = (x - MP_CX) / 26;
      const dz = (z - MP_CZ) / 24;
      const ang = Math.atan2(dz, dx);
      const lobe = 1.0 + Math.sin(ang * 3 + 0.5) * 0.10 + Math.cos(ang * 5 - 0.8) * 0.06;
      const r = Math.hypot(dx, dz) / lobe;
      if (r > 1.0) continue;

      // Higher terrace toward rear-right (+x, -z) cradling the garden marker and lavender
      const slopeBias = clamp(((x - MP_CX) * 0.06 - (z - MP_CZ) * 0.08), -1.2, 2.6);
      const hRaw = Math.pow(1 - r * r, 0.78) * 6.5 + slopeBias * (1 - r * 0.85) + Math.sin(x * 0.25 + z * 0.21) * 0.5;
      const h = Math.max(1, Math.round(hRaw));

      for (let y = 0; y <= h; y += 1) {
        if (y === h) {
          const patch = hash2(Math.floor(x / 2), Math.floor(z / 2), 19);
          if (r > 0.86 && patch > 0.52) {
            g.set(x, y, z, pick(MP_PEBBLE, patch), 'sand');
          } else if (r > 0.90 && patch <= 0.35) {
            g.set(x, y, z, pick(MP_LOAM, hash3(x, y, z, 23)), 'soil');
          } else {
            const mossT = clamp(0.24 + (1 - r) * 0.42 + (patch - 0.5) * 0.32, 0, 0.99);
            g.set(x, y, z, pick(MP_MOSS_TURF, mossT), 'foliage');
          }
        } else if (y === h - 1 && r > 0.72) {
          g.set(x, y, z, pick(MP_MOAM_SAFE(MP_LOAM), hash3(x, y, z, 31)), 'soil');
        } else {
          g.set(x, y, z, pick(MP_LOAM, hash3(x, y, z, 37)), 'soil');
        }
      }
    }
  }

  // 2) Embedded rounded meadow fieldstones bracing the mound flanks
  const fieldstones = [
    [MP_CX - 18, 2.5, MP_CZ + 9, 5.5, 3.8, 4.6, 11],
    [MP_CX + 18, 3.0, MP_CZ + 11, 5.0, 3.5, 4.2, 23],
    [MP_CX - 13, 3.2, MP_CZ - 16, 4.8, 3.4, 4.0, 37],
    [MP_CX + 3, 2.0, MP_CZ + 18, 4.4, 2.6, 3.4, 51],
    [MP_CX + 19, 3.8, MP_CZ - 12, 4.6, 3.8, 4.2, 67],
  ];
  for (const [rx, ry, rz, sx, sy, sz, seed] of fieldstones) {
    stampNaturalRock(g, rx, ry, rz, sx, sy, sz, MP_COBBLE, MP_MOSS_TURF, {
      seed,
      mossThreshold: 0.42,
      strataFreq: 0.45,
    });
  }

  // 3) Carved weathered stone garden marker stele placed clearly beside rear lavender cluster
  const mx = MP_CX + 6;
  const mz = MP_CZ - 7;
  const mBaseY = findSurfaceY(g, mx, mz, 14, 5);
  // Wide stepped plinth collar (grounded solidly down to y = 1)
  for (let y = 1; y <= mBaseY + 3; y += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        if (Math.abs(dx) === 5 && Math.abs(dz) === 4) continue;
        const isRim = y === mBaseY + 3 && (Math.abs(dx) === 5 || Math.abs(dz) === 4);
        if (isRim) continue;
        const mossChance = hash2(Math.floor((mx + dx) / 2), Math.floor((mz + dz) / 2), 91);
        if (y === mBaseY + 3 && mossChance > 0.65) {
          g.set(mx + dx, y, mz + dz, pick(MP_MOSS_TURF, 0.45 + mossChance * 0.45), 'foliage');
        } else {
          g.set(mx + dx, y, mz + dz, pick(MP_COBBLE, clamp(0.28 + (y - mBaseY) * 0.14, 0, 0.99)), 'stone');
        }
      }
    }
  }
  // Carved ashlar body with recessed front arched niche + warm sun-sigil relief
  const steleTop = mBaseY + 21;
  for (let y = mBaseY + 4; y <= steleTop; y += 1) {
    const t = (y - (mBaseY + 4)) / Math.max(1, steleTop - (mBaseY + 4));
    const halfW = t > 0.84 ? Math.max(2, Math.round(4 - (t - 0.84) * 12)) : 4;
    const halfD = t > 0.88 ? 2 : 3;
    for (let dz = -halfD; dz <= halfD; dz += 1) {
      for (let dx = -halfW; dx <= halfW; dx += 1) {
        // Bevel rear & front vertical corners softly
        if (Math.abs(dx) === halfW && Math.abs(dz) === halfD && t < 0.86) continue;
        // Carved arch recess on +Z front face (1 vox deep)
        const inArchX = Math.abs(dx) <= 2;
        const inArchY = y >= mBaseY + 8 && y <= mBaseY + 15;
        const archCut = dz === halfD && inArchX && inArchY && (Math.hypot(dx, Math.max(0, y - (mBaseY + 13))) < 2.25);
        if (archCut) continue;

        const isCap = y >= steleTop - 2;
        if (dz === halfD - 1 && dx === 0 && (y === mBaseY + 12 || y === mBaseY + 13)) {
          // Carved pale-sand sun disc inset inside niche
          g.set(mx + dx, y, mz + dz, 0xd8be78, 'sand');
        } else if (dz === halfD - 1 && Math.abs(dx) <= 1 && y >= mBaseY + 9 && y <= mBaseY + 11) {
          g.set(mx + dx, y, mz + dz, 0x5c7c46, 'foliage');
        } else if (isCap && hash2(mx + dx, mz + dz, 44) > 0.56) {
          g.set(mx + dx, y, mz + dz, pick(MP_MOSS_TURF, 0.52), 'foliage');
        } else if (isCap) {
          g.set(mx + dx, y, mz + dz, paintMarkerCap(mx + dx, y, mz + dz), 'ashlar');
        } else if (y <= mBaseY + 6 && hash3(mx + dx, y, mz + dz, 17) > 0.62) {
          g.set(mx + dx, y, mz + dz, pick(MP_MOSS_TURF, 0.38), 'foliage');
        } else {
          g.set(mx + dx, y, mz + dz, paintMarkerStone(mx + dx, y, mz + dz), 'ashlar');
        }
      }
    }
  }
  // Crowned gable ridge band on marker cap so maxY lands cleanly on odd voxel
  for (let dx = -2; dx <= 2; dx += 1) {
    safeSet(g, mx + dx, steleTop + 1, mz, paintMarkerCap(mx + dx, steleTop + 1, mz), 'ashlar');
    safeSet(g, mx + dx, steleTop + 1, mz - 1, paintMarkerCap(mx + dx, steleTop + 1, mz - 1), 'ashlar');
  }

  // 4) Fallen weathered twig along front-right apron for ecological storytelling
  drawTube(g, [
    [MP_CX + 6, findSurfaceY(g, MP_CX + 6, MP_CZ + 13, 12, 4) + 0.5, MP_CZ + 13],
    [MP_CX + 12, findSurfaceY(g, MP_CX + 12, MP_CZ + 15, 12, 3) + 0.6, MP_CZ + 15],
    [MP_CX + 17, findSurfaceY(g, MP_CX + 17, MP_CZ + 14, 12, 3) + 0.5, MP_CZ + 14],
  ], 1.1, 0.75, (vx, vy, vz) => ({ color: paintLavenderBark(vx, vy, vz), mat: 'timber' }), { steps: 14, minThick2: false });

  // 5) Tall violet lavender spikes in two lush woody sub-shrub fan clusters
  const lavenderClusters = [
    {
      ox: MP_CX - 3, oz: MP_CZ - 13,
      spikes: [
        [-4, -2, 22], [-1, -4, 25], [2, -3, 21], [-5, 1, 18],
        [-2, 1, 20], [1, -1, 23],
      ],
    },
    {
      ox: MP_CX + 16, oz: MP_CZ - 2,
      spikes: [
        [2, -3, 21], [5, -1, 19], [1, 2, 19], [4, 3, 17], [-1, -1, 22],
      ],
    },
  ];
  for (const cluster of lavenderClusters) {
    const baseY = findSurfaceY(g, cluster.ox, cluster.oz, 14, 5);
    // Woody branching base shrub cushion
    stampEllipsoid(g, cluster.ox, baseY + 1.2, cluster.oz, 4.2, 2.2, 3.8, (vx, vy, vz, _nx, ny) => {
      if (ny > 0.25) return { color: pick(MP_STEM_SAGE, clamp(0.35 + ny * 0.5, 0, 0.99)), mat: 'foliage' };
      return { color: pick(MP_WOODY, hash3(vx, vy, vz, 77)), mat: 'timber' };
    });
    for (let i = 0; i < cluster.spikes.length; i += 1) {
      const [ox, oz, height] = cluster.spikes[i];
      const sx = cluster.ox + ox * 0.45;
      const sz = cluster.oz + oz * 0.45;
      const tx = cluster.ox + ox * 1.45;
      const tz = cluster.oz + oz * 1.45;
      const sy = findSurfaceY(g, sx, sz, 14, baseY);
      const topY = Math.min(MP_DIM_Y - 3, sy + height);
      const pts = [
        [sx, sy - 1, sz],
        [lerp(sx, tx, 0.45), lerp(sy, topY, 0.45), lerp(sz, tz, 0.45)],
        [tx, topY, tz],
      ];
      const samples = drawTube(g, pts, 1.0, 0.75, (_vx, _vy, _vz, _dx, _dy, _dz, _r, t) => ({
        color: t < 0.2 ? pick(MP_WOODY, 0.4 + t * 2) : pick(MP_STEM_SAGE, clamp(0.3 + t * 0.55, 0, 0.99)),
        mat: t < 0.2 ? 'timber' : 'foliage',
      }), { steps: 18, minThick2: true });

      // Stacked whorled violet-lilac flower spike tiers along top 45% of each stem
      for (let s = Math.floor(samples.length * 0.52); s < samples.length; s += 1) {
        const [px, py, pz, _r, t] = samples[s];
        const f = (t - 0.52) / 0.48;
        const whorlR = lerp(1.55, 0.85, Math.pow(f, 0.9)) + ((s % 2) === 0 ? 0.35 : -0.1);
        const shade = clamp(0.18 + f * 0.65 + (s % 2) * 0.14, 0, 0.99);
        const col = pick(MP_LAVENDER, shade);
        stampEllipsoid(g, px, py, pz, whorlR, 0.95, whorlR, () => ({ color: col, mat: 'silk' }));
      }
      // Keep top spike tip strictly 2x2 thick capped cleanly at odd voxel height for LOD1 survival
      const [tipX, tipY, tipZ] = samples[samples.length - 1];
      const oddCapY = tipY % 2 === 0 ? tipY + 1 : tipY;
      const tipCol = MP_LAVENDER[MP_LAVENDER.length - 1];
      for (let ty = Math.min(tipY, oddCapY - 1); ty <= oddCapY; ty += 1) {
        safeSet(g, tipX, ty, tipZ, tipCol, 'silk');
        safeSet(g, tipX + 1, ty, tipZ, tipCol, 'silk');
        safeSet(g, tipX, ty, tipZ + 1, tipCol, 'silk');
        safeSet(g, tipX + 1, ty, tipZ + 1, tipCol, 'silk');
      }
    }
  }

  // 6) Seven layered scarlet-gold sun-poppies arcing gracefully over the front-left mound
  const poppies = [
    { x: MP_CX - 10, z: MP_CZ + 1, dx: -4, dz: 3, h: 19, len: 5.8, tiltX: -0.25, tiltZ: 0.32, alt: false },
    { x: MP_CX - 4, z: MP_CZ + 6, dx: -2, dz: 5, h: 16, len: 5.4, tiltX: -0.10, tiltZ: 0.40, alt: true },
    { x: MP_CX - 15, z: MP_CZ - 5, dx: -5, dz: -2, h: 17, len: 5.0, tiltX: -0.35, tiltZ: -0.15, alt: false },
    { x: MP_CX - 2, z: MP_CZ - 1, dx: 0, dz: 2, h: 21, len: 6.0, tiltX: 0.08, tiltZ: 0.24, alt: true },
    { x: MP_CX + 6, z: MP_CZ + 6, dx: 3, dz: 4, h: 15, len: 4.8, tiltX: 0.28, tiltZ: 0.30, alt: false },
    { x: MP_CX - 11, z: MP_CZ + 9, dx: -4, dz: 4, h: 12, len: 4.5, tiltX: -0.28, tiltZ: 0.35, alt: true },
    { x: MP_CX - 6, z: MP_CZ - 9, dx: -2, dz: -4, h: 16, len: 5.2, tiltX: -0.15, tiltZ: -0.25, alt: false },
  ];
  for (let i = 0; i < poppies.length; i += 1) {
    const p = poppies[i];
    const baseY = findSurfaceY(g, p.x, p.z, 14, 5);
    // Basal rosette foliage leaves radiating from stem base
    for (let l = 0; l < 4; l += 1) {
      const lyaw = i * 1.1 + l * (Math.PI * 0.5);
      bridgeLine(g, [p.x, baseY, p.z], [p.x + Math.cos(lyaw) * 4.5, baseY + 1.8, p.z + Math.sin(lyaw) * 4.5], (_x, _y, _z, u) => ({
        color: pick(MP_LEAF, clamp(0.2 + u * 0.65, 0, 0.99)),
        mat: 'foliage',
      }));
      bridgeLine(g, [p.x, baseY + 1, p.z], [p.x + Math.cos(lyaw) * 3.8, baseY + 2.4, p.z + Math.sin(lyaw) * 3.8], (_x, _y, _z, u) => ({
        color: pick(MP_LEAF, clamp(0.3 + u * 0.6, 0, 0.99)),
        mat: 'foliage',
      }));
    }
    const hx = p.x + p.dx;
    const hz = p.z + p.dz;
    const hy = baseY + p.h;
    drawTube(g, [
      [p.x, baseY - 1, p.z],
      [p.x + p.dx * 0.35, baseY + p.h * 0.52, p.z + p.dz * 0.35],
      [hx, hy, hz],
    ], 1.05, 0.85, (_vx, _vy, _vz, _dx, _dy, _dz, _r, t) => ({
      color: pick(MP_LEAF, clamp(0.22 + t * 0.48, 0, 0.99)),
      mat: 'foliage',
    }), { steps: 16, minThick2: true });
    stampFlowerHead(g, hx, hy + 0.5, hz, 5, p.len, {
      petalPal: p.alt ? MP_POPPY_ALT : MP_POPPY_PETAL,
      centerPal: MP_POPPY_CENTER,
      petalMat: 'silk',
      centerMat: 'sand',
      petalWidth: 3.4,
      cupHeight: 0.44,
      yaw: i * 0.92,
      tiltX: p.tiltX,
      tiltZ: p.tiltZ,
      thickCenter: 1.55,
      calyxColor: MP_LEAF[1],
    });
  }

  // 7) Six tufted white clover cushions nestling around the rim and marker plinth
  const clovers = [
    [MP_CX - 17, MP_CZ + 3, 4.4, 2.2, 4.0],
    [MP_CX - 6, MP_CZ + 14, 4.8, 2.4, 4.2],
    [MP_CX + 9, MP_CZ + 13, 4.0, 2.0, 3.8],
    [MP_CX + 18, MP_CZ - 5, 4.2, 2.2, 3.8],
    [MP_CX - 1, MP_CZ - 16, 4.6, 2.2, 4.0],
    [MP_CX + 1, MP_CZ + 1, 3.6, 2.0, 3.5],
  ];
  for (let i = 0; i < clovers.length; i += 1) {
    const [cx, cz, rx, ry, rz] = clovers[i];
    const cy = findSurfaceY(g, cx, cz, 14, 4);
    stampMossTuft(g, cx, cy + 0.8, cz, rx, ry, rz, MP_CLOVER_LEAF, 101 + i * 17, 'foliage');
    // 3 sculpted white clover flower heads per cushion (2x2 crown for crisp LOD1)
    for (let b = 0; b < 3; b += 1) {
      const ba = i * 1.4 + b * 2.15;
      const bx = cx + Math.cos(ba) * (rx * 0.48);
      const bz = cz + Math.sin(ba) * (rz * 0.48);
      const by = findSurfaceY(g, bx, bz, 16, cy + 1) + 1.5;
      bridgeLine(g, [bx, by - 2, bz], [bx, by, bz], () => ({ color: MP_CLOVER_LEAF[2], mat: 'foliage' }));
      stampEllipsoid(g, bx, by + 0.5, bz, 1.3, 1.2, 1.3, (_vx, _vy, _vz, _nx, ny) => ({
        color: pick(MP_CLOVER_BLOOM, clamp(0.25 + (ny + 0.5) * 0.55, 0, 0.99)),
        mat: 'silk',
      }));
    }
  }

  // 8) Upright meadow grass blade arcs tying flowers and rocks together
  for (let i = 0; i < 18; i += 1) {
    const ga = i * 0.36 + 0.2;
    const gr = 12 + (i % 3) * 4.5;
    const gx = Math.round(MP_CX + Math.cos(ga) * gr);
    const gz = Math.round(MP_CZ + Math.sin(ga) * gr * 0.92);
    const gy = findSurfaceY(g, gx, gz, 14, 3);
    if (gy <= 1) continue;
    const tipX = gx + Math.cos(ga) * 2.6;
    const tipZ = gz + Math.sin(ga) * 2.6;
    const tipY = gy + 4.5 + (i % 3) * 1.5;
    bridgeLine(g, [gx, gy - 1, gz], [tipX, tipY, tipZ], (_x, _y, _z, u) => ({
      color: pick(MP_LEAF, clamp(0.22 + u * 0.65, 0, 0.99)),
      mat: 'foliage',
    }));
  }

  return finalizeBotanicalGrid(SUNPOPPY_LAVENDER_ID, g, opts, 'wildflower_meadow');
}

function MP_MOAM_SAFE(arr) {
  return arr;
}

// ============================================================================
// 2. Alpine Edelweiss & Snow Rockery (`alpine_frost_ridge`)
//    Craggy snow-dusted alpine granite outcrop cradling plush star-shaped ivory
//    edelweiss blossoms, tufted glacial moss, cobalt-blue alpine gentians,
//    rime ice teeth, and a wind-bent dwarf juniper spray.
// ============================================================================

const AE_DIM_X = 68;
const AE_DIM_Y = 44;
const AE_DIM_Z = 62;
const AE_CX = 34;
const AE_CZ = 31;
const AE_MATS = ['stone', 'ashlar', 'soil', 'timber', 'foliage', 'snow', 'ice', 'silk'];

const AE_GRANITE = [0x3d4450, 0x505866, 0x667080, 0x7d8898, 0x949fb0];
const AE_QUARTZ_SLAB = [0x7e8794, 0x96a0ae, 0xb0bac7];
const AE_SCREE = [0x353330, 0x46423d, 0x57524c];
const AE_JUNIPER_BARK = [0x3b2c27, 0x523b33, 0x694c40, 0x7d5d4e];
const AE_MOSS = [0x2a452d, 0x395b38, 0x4a7343, 0x5f8950];
const AE_JUNIPER_LEAF = [0x1c3f3d, 0x26544e, 0x336b60, 0x448272];
const AE_SNOW = [0xcad7e8, 0xdce6f2, 0xeef3f9, 0xf8fbff];
const AE_ICE = [0x7bc2e6, 0xa2dcf4, 0xcdf0fc];
const AE_EDELWEISS_PETAL = [0xcfd4ce, 0xe4e8e1, 0xf3f5f0, 0xfbfcf8];
const AE_EDELWEISS_CORE = [0xa87c24, 0xd8a836, 0xf4ce58];
const AE_GENTIAN = [0x182b78, 0x2442ab, 0x3462d6, 0x5a8df2, 0x8fb8ff];
const AE_GENTIAN_CORE = [0xe8c048, 0xf7df7a];

const paintGraniteSlab = paint('ashlar', 0x8d97a6, { blockW: 7, courseH: 5, mortar: false, variance: 0.08 });
const paintJuniperBark = paint('timber', 0x584036, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 });

export function buildAlpineEdelweissSnowRockery(opts = {}) {
  const g = new VoxelCraftGrid(AE_DIM_X, AE_DIM_Y, AE_DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: AE_MATS,
  });

  // 1) Stepped alpine granite talus apron grounded flat at y = 0 (even minZ=10, odd maxZ=53)
  for (let z = 10; z <= 53; z += 1) {
    for (let x = 6; x < AE_DIM_X - 6; x += 1) {
      const dx = (x - AE_CX) / 26;
      const dz = (z - AE_CZ) / 24;
      const ang = Math.atan2(dz, dx);
      const ridgeShape = 1.0 + Math.cos(ang * 2 - 0.6) * 0.14 + Math.sin(ang * 5 + 0.4) * 0.06;
      const r = Math.hypot(dx, dz) / ridgeShape;
      if (r > 1.0) continue;

      const h = Math.max(1, Math.round(Math.pow(1 - r * r, 0.85) * 4.5 + Math.sin(x * 0.3 - z * 0.25) * 0.6));
      for (let y = 0; y <= h; y += 1) {
        if (y === h && r < 0.72 && hash2(Math.floor(x / 2), Math.floor(z / 2), 31) > 0.52) {
          g.set(x, y, z, pick(AE_SCREE, hash3(x, y, z, 37)), 'soil');
        } else {
          g.set(x, y, z, pick(AE_GRANITE, clamp(0.24 + y / 7 + (hash3(x, y, z, 19) - 0.5) * 0.18, 0, 0.99)), 'stone');
        }
      }
    }
  }

  // 2) Dramatic angular stratified granite crags rising toward rear-right
  const crags = [
    // Main tall notched peak (angular granite block face)
    { x: AE_CX + 8, y: 12, z: AE_CZ - 8, rx: 11.5, ry: 14.5, rz: 9.5, seed: 11, flat: 0.45, slab: true },
    // Sharp jutting rear flank tooth breaking up back silhouette
    { x: AE_CX + 16, y: 8.5, z: AE_CZ - 10, rx: 6.5, ry: 10.5, rz: 6.5, seed: 73, flat: 0.38, slab: false },
    // Secondary shoulder crag on left-rear
    { x: AE_CX - 6, y: 8.5, z: AE_CZ - 5, rx: 10.5, ry: 10.5, rz: 9, seed: 23, flat: 0.42, slab: false },
    // Broad front-right shelf cradling hero edelweiss colony
    { x: AE_CX + 9, y: 4.8, z: AE_CZ + 8, rx: 10.5, ry: 6.2, rz: 9.2, seed: 37, flat: 0.38, slab: true },
    // Low left rocky step for gentian + snow pocket
    { x: AE_CX - 11, y: 4.5, z: AE_CZ + 7, rx: 9.5, ry: 5.8, rz: 8.2, seed: 51, flat: 0.40, slab: false },
    // Central angular boulder wedge bridging the tiers
    { x: AE_CX + 1, y: 6.0, z: AE_CZ + 2, rx: 8.5, ry: 7.4, rz: 7.5, seed: 67, flat: 0.46, slab: true },
  ];
  for (const c of crags) {
    stampNaturalRock(g, c.x, c.y, c.z, c.rx, c.ry, c.rz, c.slab ? AE_QUARTZ_SLAB : AE_GRANITE, null, {
      seed: c.seed,
      flatTop: c.flat,
      strataFreq: 0.62,
      mat: c.slab ? 'ashlar' : 'stone',
      angular: true,
    });
  }
  // Ensure clean split quartz slab face texture across outer crag front
  for (let y = 10; y <= 21; y += 1) {
    for (let x = AE_CX + 2; x <= AE_CX + 15; x += 1) {
      for (let z = AE_CZ - 14; z <= AE_CZ - 2; z += 1) {
        if (g.isSolid(x, y, z) && getMatKey(g, x, y, z) === 'ashlar') {
          g.set(x, y, z, paintGraniteSlab(x, y, z), 'ashlar');
        }
      }
    }
  }

  // 3) Translucent rime-ice crystal teeth glinting on shadowed rock overhangs (6-connected)
  const iceClusters = [
    [AE_CX - 6, 7, AE_CZ + 4, 1.8, 5],
    [AE_CX - 3, 9, AE_CZ + 6, 1.6, 5],
    [AE_CX + 15, 7, AE_CZ - 3, 1.7, 5],
    [AE_CX + 12, 12, AE_CZ + 1, 1.5, 4],
    [AE_CX - 11, 5, AE_CZ + 11, 1.5, 4],
  ];
  for (const [ix, iy, iz, rad, h] of iceClusters) {
    // Anchor ice crystal root firmly into nearest rock wall behind (-Z/+X)
    bridgeLine(g, [ix, iy, iz], [AE_CX + 1, iy, AE_CZ], () => ({ color: AE_GRANITE[2], mat: 'stone' }));
    for (let k = -2; k <= h; k += 1) {
      const f = clamp((k + 2) / (h + 2), 0, 1);
      const r = lerp(rad, 0.75, Math.pow(f, 0.85));
      stampEllipsoid(g, ix, iy + k, iz, r, 1.0, r, () => ({
        color: pick(AE_ICE, clamp(0.18 + f * 0.74, 0, 0.99)),
        mat: 'ice',
      }));
    }
  }

  // 4) Soil/humus pockets and plush glacial moss cushions tucked on rock shelves
  const mossPockets = [
    [AE_CX + 9, AE_CZ + 8, 6.2, 2.2, 5.2, 11],
    [AE_CX - 11, AE_CZ + 7, 5.4, 2.1, 4.8, 23],
    [AE_CX + 1, AE_CZ + 2, 4.8, 2.0, 4.2, 37],
    [AE_CX - 6, AE_CZ - 4, 5.6, 2.2, 4.8, 51],
    [AE_CX + 8, AE_CZ - 8, 4.6, 2.0, 4.0, 67],
    [AE_CX - 2, AE_CZ + 14, 4.5, 1.8, 3.8, 83],
  ];
  for (const [mx, mz, rx, ry, rz, seed] of mossPockets) {
    const sy = findSurfaceY(g, mx, mz, 34, 6);
    stampEllipsoid(g, mx, sy - 0.2, mz, rx * 0.86, 1.6, rz * 0.86, (vx, vy, vz) => ({
      color: pick(AE_SCREE, hash3(vx, vy, vz, seed)),
      mat: 'soil',
    }));
    stampMossTuft(g, mx + 0.6, sy + 1.0, mz + 0.4, rx * 0.78, ry * 0.88, rz * 0.76, AE_MOSS, seed, 'foliage');
  }

  // 5) Thick (>= 2 vox!) wind-packed alpine snowdrifts blanketing upper shelves and northern flank
  for (let z = 6; z < AE_DIM_Z - 6; z += 1) {
    for (let x = 6; x < AE_DIM_X - 6; x += 1) {
      const sy = findSurfaceY(g, x, z, 36, -1);
      if (sy < 2) continue;
      // Favor rear/north-facing shelves (-Z) and high ledges, leave sunlit flower pockets bare
      const northBias = clamp((AE_CZ + 4 - z) / 22, -0.4, 1.0);
      const heightBias = clamp((sy - 4) / 18, 0, 1);
      const driftWave = Math.sin(x * 0.22 + z * 0.16) * 0.32 + Math.cos(x * 0.14 - z * 0.27) * 0.22;
      if (northBias * 0.6 + heightBias * 0.65 + driftWave < 0.56) continue;
      // Require flat-enough local top
      const sx1 = findSurfaceY(g, x + 2, z, 36, sy);
      const sz1 = findSurfaceY(g, x, z + 2, 36, sy);
      if (Math.abs(sx1 - sy) > 4 || Math.abs(sz1 - sy) > 4) continue;
      // Skip right on moss cushion interiors
      if (getMatKey(g, x, sy, z) === 'foliage' && sy < 13) continue;
      const thick = sy >= 14 ? 3 : 2;
      for (let k = 1; k <= thick; k += 1) {
        if (sy + k < AE_DIM_Y - 1) {
          g.set(x, sy + k, z, pick(AE_SNOW, clamp(0.28 + (k / thick) * 0.55 + driftWave * 0.18, 0, 0.99)), 'snow');
        }
      }
    }
  }

  // 6) Wind-bent dwarf juniper (`krummholz`) rooted in rear-left shoulder, sweeping across peak
  const jRootX = AE_CX - 6;
  const jRootZ = AE_CZ - 5;
  const jRootY = findSurfaceY(g, jRootX, jRootZ, 30, 14);
  drawTube(g, [
    [jRootX, jRootY - 2, jRootZ],
    [jRootX - 2, jRootY + 6, jRootZ + 1],
    [jRootX + 3, jRootY + 12, jRootZ - 1],
    [jRootX + 10, jRootY + 14, jRootZ - 2],
    [jRootX + 16, jRootY + 12, jRootZ + 1],
  ], 2.2, 1.0, (vx, vy, vz) => ({ color: paintJuniperBark(vx, vy, vz), mat: 'timber' }), { steps: 26, minThick2: true });

  // Secondary wind-swept fork spilling forward-left
  drawTube(g, [
    [jRootX - 2, jRootY + 5, jRootZ + 1],
    [jRootX - 8, jRootY + 8, jRootZ + 4],
    [jRootX - 13, jRootY + 6, jRootZ + 6],
  ], 1.5, 0.85, (vx, vy, vz) => ({ color: paintJuniperBark(vx, vy, vz), mat: 'timber' }), { steps: 14, minThick2: true });

  // Broader, flatter wind-swept blue-green juniper pads dusted with soft sculpted snow drifts
  const jPads = [
    [jRootX + 1, jRootY + 12, jRootZ - 1, 6.2, 2.3, 5.0, 17],
    [jRootX + 8, jRootY + 14.5, jRootZ - 2, 6.6, 2.4, 5.4, 29],
    [jRootX + 16, jRootY + 12.5, jRootZ + 1, 5.6, 2.2, 4.6, 41],
    [jRootX - 7, jRootY + 8.5, jRootZ + 4, 5.8, 2.2, 4.6, 53],
    [jRootX - 13, jRootY + 6.5, jRootZ + 6, 4.8, 2.1, 4.2, 67],
  ];
  for (const [px, py, pz, rx, ry, rz, seed] of jPads) {
    stampMossTuft(g, px, py, pz, rx, ry, rz, AE_JUNIPER_LEAF, seed, 'foliage');
    stampEllipsoid(g, px - 0.6, py + ry * 0.65, pz - 0.5, rx * 0.68, 1.25, rz * 0.64, (vx, _vy, vz, nx, ny) => {
      if (ny < -0.18 || Math.sin(vx * 0.5 + vz * 0.4 + seed) < -0.35 && Math.abs(nx) > 0.5) return null;
      return { color: pick(AE_SNOW, clamp(0.45 + ny * 0.5, 0, 0.99)), mat: 'snow' };
    });
  }

  // 7) Six plush star-shaped ivory edelweiss blossoms on sunlit scree terraces
  const edelweiss = [
    { x: AE_CX + 8, z: AE_CZ + 9, h: 7, len: 5.0, tx: 0.14, tz: 0.34 },
    { x: AE_CX + 13, z: AE_CZ + 6, h: 5, len: 4.5, tx: 0.32, tz: 0.22 },
    { x: AE_CX + 4, z: AE_CZ + 12, h: 6, len: 4.6, tx: -0.08, tz: 0.38 },
    { x: AE_CX + 1, z: AE_CZ + 3, h: 6, len: 4.8, tx: 0.06, tz: 0.28 },
    { x: AE_CX - 10, z: AE_CZ + 8, h: 5, len: 4.4, tx: -0.24, tz: 0.32 },
    { x: AE_CX + 7, z: AE_CZ - 1, h: 5, len: 4.4, tx: 0.22, tz: 0.18 },
  ];
  for (let i = 0; i < edelweiss.length; i += 1) {
    const e = edelweiss[i];
    const sy = findSurfaceY(g, e.x, e.z, 34, 8);
    // Feathery silver-sage basal leaves
    for (let l = 0; l < 4; l += 1) {
      const la = i * 0.9 + l * 1.55;
      bridgeLine(g, [e.x, sy, e.z], [e.x + Math.cos(la) * 3.2, sy + 1.2, e.z + Math.sin(la) * 3.2], () => ({
        color: AE_MOSS[3],
        mat: 'foliage',
      }));
    }
    drawTube(g, [[e.x, sy - 1, e.z], [e.x + e.tx * 2, sy + e.h, e.z + e.tz * 2]], 0.95, 0.85, () => ({
      color: 0x628065,
      mat: 'foliage',
    }), { steps: 10, minThick2: true });
    stampFlowerHead(g, e.x + e.tx * 2, sy + e.h + 0.5, e.z + e.tz * 2, 8, e.len, {
      petalPal: AE_EDELWEISS_PETAL,
      centerPal: AE_EDELWEISS_CORE,
      petalMat: 'silk',
      centerMat: 'sand',
      petalWidth: 2.1,
      cupHeight: 0.16,
      starMode: true,
      yaw: i * 0.65,
      tiltX: e.tx,
      tiltZ: e.tz,
      thickCenter: 1.6,
      calyxColor: 0x5c755e,
    });
  }

  // 8) Eight vivid cobalt-blue trumpet alpine gentians peeking out beside snow & moss
  const gentians = [
    [AE_CX - 14, AE_CZ + 6, 4.5],
    [AE_CX - 9, AE_CZ + 11, 4.0],
    [AE_CX - 1, AE_CZ + 14, 4.2],
    [AE_CX + 12, AE_CZ + 12, 4.0],
    [AE_CX + 16, AE_CZ + 4, 4.8],
    [AE_CX - 3, AE_CZ + 1, 5.2],
    [AE_CX - 8, AE_CZ + 1, 4.5],
    [AE_CX + 3, AE_CZ + 7, 4.4],
  ];
  for (let i = 0; i < gentians.length; i += 1) {
    const [gx, gz, gh] = gentians[i];
    const sy = findSurfaceY(g, gx, gz, 34, 6);
    bridgeLine(g, [gx, sy - 1, gz], [gx, sy + gh, gz], () => ({ color: AE_MOSS[2], mat: 'foliage' }));
    bridgeLine(g, [gx + 1, sy - 1, gz], [gx + 1, sy + gh, gz], () => ({ color: AE_MOSS[1], mat: 'foliage' }));
    stampFlowerHead(g, gx + 0.5, sy + gh + 0.4, gz, 5, 3.0, {
      petalPal: AE_GENTIAN,
      centerPal: AE_GENTIAN_CORE,
      petalMat: 'silk',
      centerMat: 'sand',
      petalWidth: 2.1,
      cupHeight: 0.65,
      yaw: i * 1.15,
      tiltX: (gx - AE_CX) * 0.015,
      tiltZ: 0.25,
      thickCenter: 1.05,
      calyxColor: AE_MOSS[1],
    });
  }

  return finalizeBotanicalGrid(EDELWEISS_ROCKERY_ID, g, opts, 'alpine_frost_ridge');
}

// ============================================================================
// 3. Silverwoods Moon-Cap Fairy Ring (`ancient_dense_pinewood`)
//    Enchanted mossy woodland clearing ring encircled by EXACTLY 9 carved
//    luminous pale-aqua & lilac moon-cap toadstools (`emissive_rune`, even 2x2
//    aligned so caps glow vividly at LOD1!) around a central spiral fern tuft.
// ============================================================================

const MR_DIM_X = 72;
const MR_DIM_Y = 44;
const MR_DIM_Z = 72;
const MR_CX = 36;
const MR_CZ = 36;
const MR_MATS = ['soil', 'sand', 'stone', 'timber', 'endgrain', 'foliage', 'silk', 'emissive_rune'];

const MR_DUFF = [0x221c18, 0x2f2620, 0x3d3129, 0x4b3d32];
const MR_GRAVEL = [0x7e796f, 0x958f83, 0xaba598];
const MR_STONE = [0x4c545b, 0x606972, 0x76808a, 0x8e98a2];
const MR_BARK = [0x2e2a28, 0x413b37, 0x564e48, 0x6d635c];
const MR_MOSS = [0x1c452d, 0x265c3b, 0x33754a, 0x44905c, 0x5aa86e];
const MR_FERN = [0x1f4f2b, 0x2d6d39, 0x3e8c48, 0x56aa56, 0x76c46a];
const MR_STEM = [0xbfb6ca, 0xd4cce0, 0xe7e1f0];
const MR_GILL = [0x7d6d96, 0x9a89b5, 0xb9a8d4];
const MR_CAP_AQUA = [0x195e6a, 0x24828d, 0x36a9b2, 0x59cdd2, 0x8ceae6];
const MR_CAP_LILAC = [0x47286e, 0x623b94, 0x8154b8, 0xa578d9, 0xc9a8f0];
const MR_GLOW_AQUA = [0x5ee8e0, 0x90f8f0, 0xc8fff9];
const MR_GLOW_LILAC = [0xba82ff, 0xd4abff, 0xecd6ff];

const paintWoodRoot = paint('timber', 0x4c443e, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 });

function stampMoonCapToadstool(g, bx, bz, height, capR, leanX, leanZ, isAqua, seed) {
  const baseY = findSurfaceY(g, bx, bz, 12, 3);
  const topX = bx + leanX;
  const topZ = bz + leanZ;
  const topY = baseY + height;
  const stemPal = MR_STEM;
  const capPal = isAqua ? MR_CAP_AQUA : MR_CAP_LILAC;
  const glowPal = isAqua ? MR_GLOW_AQUA : MR_GLOW_LILAC;

  // Bulbous volva base grounding stem cleanly into moss ring
  stampEllipsoid(g, bx, baseY + 1.0, bz, 2.3 + capR * 0.14, 2.2, 2.3 + capR * 0.14, (_vx, _vy, _vz, _nx, ny) => ({
    color: pick(stemPal, clamp(0.18 + (ny + 0.6) * 0.4, 0, 0.99)),
    mat: 'silk',
  }));

  // Curved fluted stem (`silk`) guaranteed 2+ vox thick
  const stemPts = [
    [bx, baseY - 1, bz],
    [bx + leanX * 0.35, baseY + height * 0.48, bz + leanZ * 0.35],
    [topX, topY, topZ],
  ];
  const stemSamples = drawTube(g, stemPts, 1.55 + capR * 0.08, 1.25 + capR * 0.06, (_vx, _vy, _vz, dx, _dy, dz, _r, t) => {
    const flute = Math.sin(Math.atan2(dz, dx) * 6 + seed) * 0.1;
    return {
      color: pick(stemPal, clamp(0.26 + t * 0.54 + flute, 0, 0.99)),
      mat: 'silk',
    };
  }, { steps: 18, minThick2: true });

  // Carved ruffled annulus collar skirt around upper 72% of stem
  const collar = stemSamples[Math.floor(stemSamples.length * 0.72)];
  for (let a = 0; a < 16; a += 1) {
    const ang = (a / 16) * Math.PI * 2;
    const wave = Math.sin(ang * 5 + seed) * 0.45;
    const r = 2.4 + capR * 0.12 + wave;
    const cx = collar[0] + Math.cos(ang) * r;
    const cz = collar[2] + Math.sin(ang) * r;
    bridgeLine(g, [collar[0], collar[1], collar[2]], [cx, collar[1] - 0.8, cz], () => ({
      color: pick(stemPal, 0.62),
      mat: 'silk',
    }));
  }

  // Carved domed toadstool cap (`silk` crown + `endgrain` radial underside gills)
  const capH = Math.max(3.6, capR * 0.72);
  const ir = Math.ceil(capR + 1.5);
  const iH = Math.ceil(capH + 1.5);
  for (let dy = -1; dy <= iH; dy += 1) {
    const ny = dy / capH;
    if (ny > 1.06) continue;
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const horiz = Math.hypot(dx, dz) / capR;
        const scallop = 1.0 + Math.sin(Math.atan2(dz, dx) * 7 + seed) * 0.06;
        const hr = horiz / scallop;
        if (dy < 0) {
          // Slightly overhanging lip rim
          if (hr < 0.78 || hr > 1.02) continue;
        } else {
          // Bell-dome profile
          if (hr * hr + Math.pow(ny, 1.55) > 1.02) continue;
          // Underside radial gill recess cavity under inner cap
          if (dy === 0 && hr > 0.28 && hr < 0.84) {
            const ang = Math.atan2(dz, dx);
            const gill = Math.cos(ang * 10 + seed) > -0.15;
            if (gill) {
              safeSet(g, topX + dx, topY + dy, topZ + dz, pick(MR_GILL, clamp(0.22 + hr * 0.55, 0, 0.99)), 'endgrain');
            }
            continue;
          }
        }
        const vx = Math.round(topX + dx);
        const vy = Math.round(topY + dy);
        const vz = Math.round(topZ + dz);
        if (!g.inBounds(vx, vy, vz)) continue;
        if (dy === 0 && hr >= 0.84) {
          // Luminous underside edge rim hint
          g.set(vx, vy, vz, pick(glowPal, 0.45), 'silk');
        } else {
          const shade = clamp(0.18 + ny * 0.58 + (1 - hr) * 0.22 + Math.sin(Math.atan2(dz, dx) * 6 + seed) * 0.06, 0, 0.99);
          g.set(vx, vy, vz, pick(capPal, shade), 'silk');
        }
      }
    }
  }

  // Stamp even-aligned 2x2x2 luminous `emissive_rune` moon-cap spots & front-facing shoulder shimmer!
  const apexX = Math.floor(topX / 2) * 2;
  const apexY = Math.floor((topY + capH * 0.72) / 2) * 2;
  const apexZ = Math.floor(topZ / 2) * 2;
  stampEvenBlock2(g, apexX, apexY, apexZ, glowPal[2], 'emissive_rune');

  // Orbiting moon-spots around cap shoulder including front (+Z) facing highlight, snapped to even 2x2x2
  const spotCount = capR >= 6.0 ? 4 : 3;
  for (let s = 0; s < spotCount; s += 1) {
    const sa = 0.65 + (s / spotCount) * Math.PI * 2;
    const sr = capR * 0.62;
    const sx = Math.floor((topX + Math.cos(sa) * sr) / 2) * 2;
    const sz = Math.floor((topZ + Math.sin(sa) * sr) / 2) * 2;
    const sy = Math.floor((topY + Math.max(1.2, capH * 0.32)) / 2) * 2;
    stampEvenBlock2(g, sx, sy, sz, glowPal[s % 2 === 0 ? 1 : 2], 'emissive_rune');
  }
}

export function buildSilverwoodsMooncapFairyRing(opts = {}) {
  const g = new VoxelCraftGrid(MR_DIM_X, MR_DIM_Y, MR_DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MR_MATS,
  });

  // 1) Circular mossy woodland clearing mound with raised fairy-ring rim (grounded y = 0)
  for (let z = 6; z < MR_DIM_Z - 6; z += 1) {
    for (let x = 6; x < MR_DIM_X - 6; x += 1) {
      const dx = (x - MR_CX) / 29;
      const dz = (z - MR_CZ) / 29;
      const ang = Math.atan2(dz, dx);
      const wobble = 1.0 + Math.sin(ang * 4 + 0.3) * 0.04 + Math.cos(ang * 3 - 0.6) * 0.04;
      const r = Math.hypot(dx, dz) / wobble;
      if (r > 1.0) continue;

      // Subtle dark-green raised ring ridge right under the 9 mushrooms (r ≈ 0.72)
      const ringRidge = Math.exp(-Math.pow((r - 0.72) / 0.16, 2)) * 2.1;
      const centerBump = Math.exp(-Math.pow(r / 0.32, 2)) * 2.3;
      const h = Math.max(1, Math.round(1.6 + (1 - r * r) * 2.6 + ringRidge + centerBump + Math.sin(x * 0.2 - z * 0.22) * 0.35));

      for (let y = 0; y <= h; y += 1) {
        if (y === h) {
          const patch = hash2(Math.floor(x / 2), Math.floor(z / 2), 43);
          if (r > 0.34 && r < 0.56 && patch > 0.66) {
            g.set(x, y, z, pick(MR_GRAVEL, patch), 'sand');
          } else if (r > 0.88 && patch < 0.35) {
            g.set(x, y, z, pick(MR_DUFF, hash3(x, y, z, 53)), 'soil');
          } else {
            const mossT = clamp(0.22 + (ringRidge * 0.2) + (patch - 0.5) * 0.28 + (1 - r) * 0.2, 0, 0.99);
            g.set(x, y, z, pick(MR_MOSS, mossT), 'foliage');
          }
        } else {
          g.set(x, y, z, pick(MR_DUFF, hash3(x, y, z, 29)), 'soil');
        }
      }
    }
  }

  // 2) Mossy woodland root arcs & outer border stones framing the clearing ring
  const roots = [
    [[MR_CX - 28, 1.5, MR_CZ - 8], [MR_CX - 22, 3.8, MR_CZ - 15], [MR_CX - 14, 2.2, MR_CZ - 21]],
    [[MR_CX + 26, 1.5, MR_CZ + 12], [MR_CX + 21, 3.6, MR_CZ + 19], [MR_CX + 12, 2.0, MR_CZ + 24]],
  ];
  for (const rpts of roots) {
    drawTube(g, rpts, 2.0, 1.2, (vx, vy, vz, _dx, dy) => {
      if (dy > 0.6 && hash2(vx, vz, 19) > 0.45) {
        return { color: pick(MR_MOSS, 0.48), mat: 'foliage' };
      }
      return { color: paintWoodRoot(vx, vy, vz), mat: 'timber' };
    }, { steps: 18, minThick2: true });
  }
  const ringStones = [
    [MR_CX + 23, 2.2, MR_CZ - 14, 4.6, 3.0, 4.0, 13],
    [MR_CX - 22, 2.2, MR_CZ + 16, 4.8, 3.2, 3.8, 29],
    [MR_CX + 2, 2.0, MR_CZ - 25, 4.2, 2.8, 3.6, 41],
  ];
  for (const [rx, ry, rz, sx, sy, sz, seed] of ringStones) {
    stampNaturalRock(g, rx, ry, rz, sx, sy, sz, MR_STONE, MR_MOSS, { seed, mossThreshold: 0.35 });
  }

  // 3) EXACTLY 9 carved luminous pale-aqua & lilac moon-cap toadstools encircling the ring!
  const ringSpecs = [
    { ang: 0.08, rad: 20.5, h: 17, capR: 6.4, lean: 2.6, isAqua: true },
    { ang: 0.78, rad: 21.0, h: 12, capR: 4.8, lean: 2.1, isAqua: false },
    { ang: 1.48, rad: 20.2, h: 21, capR: 7.2, lean: -1.9, isAqua: true },
    { ang: 2.18, rad: 21.4, h: 14, capR: 5.2, lean: 2.2, isAqua: false },
    { ang: 2.88, rad: 20.0, h: 18, capR: 6.2, lean: 2.4, isAqua: true },
    { ang: 3.58, rad: 21.2, h: 13, capR: 5.0, lean: -1.8, isAqua: false },
    { ang: 4.26, rad: 20.6, h: 23, capR: 7.6, lean: 1.8, isAqua: true },
    { ang: 4.96, rad: 21.0, h: 15, capR: 5.4, lean: -2.0, isAqua: false },
    { ang: 5.64, rad: 20.4, h: 19, capR: 6.6, lean: 2.2, isAqua: true },
  ];
  for (let i = 0; i < ringSpecs.length; i += 1) {
    const s = ringSpecs[i];
    const mx = MR_CX + Math.cos(s.ang) * s.rad;
    const mz = MR_CZ + Math.sin(s.ang) * s.rad;
    stampMoonCapToadstool(
      g,
      mx,
      mz,
      s.h,
      s.capR,
      Math.cos(s.ang) * s.lean,
      Math.sin(s.ang) * s.lean,
      s.isAqua,
      17 + i * 23
    );
  }

  // 4) Central spiral fern tuft + two coiled fiddlehead croziers
  const centerY = findSurfaceY(g, MR_CX, MR_CZ, 14, 5);
  stampMossTuft(g, MR_CX, centerY + 1.2, MR_CZ, 5.2, 2.4, 5.2, MR_MOSS, 131, 'foliage');
  for (let f = 0; f < 7; f += 1) {
    const yaw = f * ((Math.PI * 2) / 7) + 0.25;
    const len = 11.5 + (f % 2) * 2.2;
    const archH = 7.5 + (f % 3) * 1.6;
    stampFernFrond(
      g,
      [MR_CX + Math.cos(yaw) * 1.4, centerY + 1.0, MR_CZ + Math.sin(yaw) * 1.4],
      yaw,
      len,
      archH,
      2.6,
      MR_FERN,
      { maxPinna: 3.4, stemColor: MR_FERN[0] }
    );
  }
  // Two graceful coiled spiral fiddlehead croziers rising higher out of the fern heart
  for (let c = 0; c < 2; c += 1) {
    const ca = c * 2.4 + 0.6;
    const h = c === 0 ? 17 : 13;
    const cPts = [];
    for (let k = 0; k <= 10; k += 1) {
      const t = k / 10;
      if (t < 0.62) {
        cPts.push([
          MR_CX + Math.cos(ca) * (1.2 + t * 2.2),
          centerY + 1 + t * h * 1.35,
          MR_CZ + Math.sin(ca) * (1.2 + t * 2.2),
        ]);
      } else {
        const sAng = ((t - 0.62) / 0.38) * Math.PI * 1.85;
        const sR = lerp(2.2, 0.7, (t - 0.62) / 0.38);
        cPts.push([
          MR_CX + Math.cos(ca) * (2.6 + (1 - Math.cos(sAng)) * sR * 0.9),
          centerY + 1 + h * 0.85 + Math.sin(sAng) * sR * 1.05,
          MR_CZ + Math.sin(ca) * (2.6 + (1 - Math.cos(sAng)) * sR * 0.9),
        ]);
      }
    }
    drawTube(g, cPts, 1.05, 0.85, (_vx, _vy, _vz, _dx, _dy, _dz, _r, t) => ({
      color: pick(MR_FERN, clamp(0.35 + t * 0.62, 0, 0.99)),
      mat: 'foliage',
    }), { steps: 20, minThick2: true });
  }

  // Tiny moss-hugging pale-aqua & lilac spore-beads anchored cleanly to the mossy ring floor
  for (let b = 0; b < 6; b += 1) {
    const ba = b * 1.04 + 0.45;
    const br = 12.0;
    const bx = Math.floor((MR_CX + Math.cos(ba) * br) / 2) * 2;
    const bz = Math.floor((MR_CZ + Math.sin(ba) * br) / 2) * 2;
    const by = findSurfaceY(g, bx, bz, 12, 4);
    bridgeLine(g, [bx, by, bz], [bx, by + 2, bz], () => ({ color: MR_MOSS[3], mat: 'foliage' }));
    stampEvenBlock2(g, bx, by + 2, bz, b % 2 === 0 ? MR_GLOW_AQUA[0] : MR_GLOW_LILAC[0], 'emissive_rune');
  }

  return finalizeBotanicalGrid(MOONCAP_RING_ID, g, opts, 'ancient_dense_pinewood');
}
