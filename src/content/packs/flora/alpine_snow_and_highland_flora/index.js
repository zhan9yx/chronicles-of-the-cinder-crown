/**
 * @file src/content/packs/flora/alpine_snow_and_highland_flora/index.js
 * Wave 8 Track C Round C10 Isolated Lazy Asset Pack:
 * `pack_c10_alpine_snow_and_highland_flora` (`domain: 'flora'`), upgraded 32/32 to V3 Mastercraft.
 *
 * 32 Subarctic Alpine Snowline, Conifer Forest, Tundra Understory, Highland Crag,
 * and Geothermal Hot-Spring Micro-Voxel Assets (`c10_alp_*`):
 * - Group 1 (10): Alpine Snowline Conifers & Wind-Sculpted Pines
 * - Group 2 (12): Cold-Heath Dwarf Shrubs, Permafrost Mosses & Alpine Wildflowers
 * - Group 3 (10): Highland Crags, Icicle Pillars, Dwarven Cairns & Geothermal Hot Springs
 *
 * Strict 4-level relative import isolation & hygiene compliance:
 * - Only imports `../../../../contracts/validators.js` and local `./*.js` modules.
 * - Zero Unicode emoji, zero middle-dot characters, zero external IP names.
 * - Zero smooth Three.js primitives (100% stepped micro-voxel greedy quad meshes).
 * - Zero top-level Three.js instantiation.
 */

import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { ALPINE_PALETTE, countUnsupportedFloatingVoxels } from './alpineVoxelEngine.js';
import { CONIFER_AND_SHRUB_ENTRIES as RAW_CONIFER_AND_SHRUB_ENTRIES } from './conifersAndShrubs.js';
import { HIGHLAND_ROCK_AND_SPRING_ENTRIES as RAW_HIGHLAND_ROCK_AND_SPRING_ENTRIES } from './highlandRocksAndSprings.js';
import { upgradeC10AlpineFloraPart1Entry } from './mastercraftPart1.js';
import { upgradeC10AlpineFloraPart2Entry } from './mastercraftPart2.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p3Mod0 from './p3a_frozen_cascade_brook_rock.js';
import * as _p45Mod0 from './p5p_crow_perch_weathered_crag.js';
import * as _p45Mod1 from './p5p_dwarven_boundary_cairn.js';
import * as _p45Mod2 from './p5p_wind_eroded_shale_outcrop.js';
import * as _w7Flr0 from './standalone/w7_flora_c10_alp_creeping_alpine_juniper.js';

import * as _w7bS2Mod0 from './standalone/w7_wonder_c10_alp_blue_ice_crevasse_drift.js';
import * as _w7bS2Mod1 from './standalone/w7_wonder_c10_alp_cliff_welcome_pine.js';
import * as _w7bS2Mod2 from './standalone/w7_wonder_c10_alp_heavy_snow_tower_fir.js';
import * as _w7bS2Mod3 from './standalone/w7_wonder_c10_alp_hoarfrost_jade_white_pine.js';
import * as _w7bS2Mod4 from './standalone/w7_wonder_c10_alp_icicle_draped_pillar.js';
import * as _w7bS2Mod5 from './standalone/w7_wonder_c10_alp_icicle_snag_old_fir.js';
import * as _w7bS2Mod6 from './standalone/w7_wonder_c10_alp_ridge_lightning_pine.js';
import * as _w7bS2Mod7 from './standalone/w7_wonder_c10_alp_rime_silver_spruce.js';
import * as _w7bS2Mod8 from './standalone/w7_wonder_c10_alp_snowcap_ironthorn_cypress.js';
import * as _w7bS2Mod9 from './standalone/w7_wonder_c10_alp_sulfur_warm_mud_spring.js';
import * as _w7bS2Mod10 from './standalone/w7_wonder_c10_alp_twin_trunk_black_pine.js';
import * as _w7bS2Mod11 from './standalone/w7_wonder_c10_alp_wind_twisted_ermans_birch.js';
import * as _w7bS2Mod12 from './standalone/w7_wonder_c10_alp_windbent_slant_larch.js';
import * as _w8aMod0 from './standalone/w8_atomic_c10_alp_red_moss_boulder_pile.js';
import * as _w8aMod1 from './standalone/w8_atomic_c10_alp_snowclad_granite_megalith.js';
import { finish, grid, paint, strand, upgrade } from '../../../../core/VoxelV3SurfaceCraft.js';

function _w25e2Hash(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function _w25e2BuildColdwindTussockGrass(id, ctx) {
  const vs = 0.024;
  const g = grid(84, 62, 76, vs);
  const cx = 42;
  const cz = 38;

  const pSoilDk = paint('plaster', 0x3b3129);
  const pSoilMd = paint('plaster', 0x524437);
  const pSlateDk = paint('ashlar', 0x4b535c);
  const pSlateMd = paint('ashlar', 0x6a737d);
  const pSlateLt = paint('ashlar', 0x89939e);
  const pMossDk = paint('scale', 0x3b4e2f);
  const pMossLt = paint('scale', 0x5d7240);
  const pSnow = paint('plaster', 0xeef5fc);
  const pSnowSh = paint('plaster', 0xcbdbe9);

  const pStrawDk = paint('plaster', 0x6e592f);
  const pStrawMd = paint('plaster', 0x9b7e3c);
  const pStrawHi = paint('plaster', 0xc8a958);
  const pSageDk = paint('scale', 0x536339);
  const pSageMd = paint('scale', 0x76864e);
  const pRimeTip = paint('plaster', 0xdbe8f2);

  // Irregular natural alpine turf & rock skirt (zero circular disc, zero concentric rings)
  for (let x = 3; x < 81; x++) {
    for (let z = 3; z < 73; z++) {
      const dx = (x - cx) / 28;
      const dz = (z - cz) / 24;
      const ang = Math.atan2(dz, dx);
      const lobe =
        0.78 +
        0.22 * Math.sin(ang * 3 + 0.6) +
        0.14 * Math.cos(ang * 5 - 1.1) +
        0.09 * Math.sin(ang * 7 + 2.0);
      const rNorm = Math.hypot(dx, dz) / lobe;
      if (rNorm > 1.0) continue;

      const n1 = _w25e2Hash(x, 1, z);
      const n2 = Math.sin(x * 0.21 + z * 0.14) * Math.cos(z * 0.25 - x * 0.11);
      const hEdge = Math.max(0, 1 - rNorm * rNorm);
      let topY = Math.round(1 + hEdge * 9 + n2 * 2.4 + (n1 - 0.5) * 1.4);

      // Asymmetric low slate rock shoulder on back-left (-X, -Z)
      const rockDist = Math.hypot((x - (cx - 10)) / 14, (z - (cz - 6)) / 11);
      const isRockShoulder = rockDist < 1.0;
      if (isRockShoulder) {
        topY = Math.max(topY, Math.round(6 + (1 - rockDist * rockDist) * 13 + n2 * 2.2));
      }

      // Secondary low boulder nudge on front-right (+X, +Z)
      const bDist = Math.hypot((x - (cx + 15)) / 9, (z - (cz + 9)) / 8);
      if (bDist < 1.0) {
        topY = Math.max(topY, Math.round(2 + (1 - bDist * bDist) * 7 + n1 * 1.5));
      }

      if (topY < 1) continue;
      for (let y = 0; y <= topY; y++) {
        const rockZone = isRockShoulder || bDist < 0.9 || (rNorm > 0.65 && n1 > 0.55);
        if (y === topY) {
          if (rockZone && y >= 7 && n1 > 0.58) {
            g.set(x, y, z, n2 > 0.1 ? pSnow(x, y, z) : pSnowSh(x, y, z), 'snow');
          } else if (rockZone) {
            g.set(x, y, z, n1 > 0.62 ? pSlateLt(x, y, z) : n1 > 0.28 ? pSlateMd(x, y, z) : pSlateDk(x, y, z), 'stone');
          } else if (n1 > 0.78 && rNorm > 0.45 && y <= 5) {
            g.set(x, y, z, pSnowSh(x, y, z), 'snow');
          } else if (n2 > -0.15) {
            g.set(x, y, z, n1 > 0.45 ? pMossLt(x, y, z) : pMossDk(x, y, z), 'foliage');
          } else {
            g.set(x, y, z, n1 > 0.5 ? pSoilMd(x, y, z) : pSoilDk(x, y, z), 'soil');
          }
        } else if (rockZone || y < topY - 2) {
          g.set(x, y, z, n1 > 0.5 ? pSlateMd(x, y, z) : pSlateDk(x, y, z), 'stone');
        } else {
          g.set(x, y, z, n1 > 0.4 ? pSoilMd(x, y, z) : pSoilDk(x, y, z), 'soil');
        }
      }
    }
  }

  // Irregular clumped tussock crowns radiating across varied directions (no parallel comb lines)
  const clumps = [
    { x: cx - 2, z: cz + 2, n: 18, hMin: 26, hMax: 44, rBase: 6.5, leanBias: 0.35, leanDir: 0.25 },
    { x: cx + 11, z: cz - 4, n: 15, hMin: 22, hMax: 38, rBase: 5.5, leanBias: 0.28, leanDir: 0.7 },
    { x: cx - 14, z: cz + 7, n: 12, hMin: 18, hMax: 32, rBase: 5.0, leanBias: 0.32, leanDir: -0.5 },
    { x: cx + 5, z: cz + 11, n: 11, hMin: 16, hMax: 28, rBase: 4.5, leanBias: 0.25, leanDir: 1.4 },
    { x: cx + 18, z: cz + 4, n: 9, hMin: 15, hMax: 26, rBase: 4.0, leanBias: 0.42, leanDir: -0.2 },
    { x: cx - 8, z: cz - 11, n: 10, hMin: 16, hMax: 30, rBase: 4.5, leanBias: 0.38, leanDir: 2.2 },
  ];

  let seed = 1337;
  const rnd = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (const clump of clumps) {
    for (let i = 0; i < clump.n; i++) {
      const ang = rnd() * Math.PI * 2;
      const rad = Math.sqrt(rnd()) * clump.rBase;
      const bx = Math.round(clump.x + Math.cos(ang) * rad);
      const bz = Math.round(clump.z + Math.sin(ang) * rad);

      // Ground blade base directly onto the sculpted turf/rock surface
      let by = 1;
      for (let y = 26; y >= 0; y--) {
        if (g.get(bx, y, bz) !== 0) {
          by = y;
          break;
        }
      }

      const h = clump.hMin + rnd() * (clump.hMax - clump.hMin);
      const spreadAng = ang + (rnd() - 0.5) * 1.1;
      const windPush = clump.leanBias * (0.45 + rnd() * 0.9);
      const tipX = bx + Math.cos(spreadAng) * (h * (0.28 + rnd() * 0.36)) + Math.cos(clump.leanDir) * h * windPush;
      const tipZ = bz + Math.sin(spreadAng) * (h * (0.28 + rnd() * 0.36)) + Math.sin(clump.leanDir) * h * windPush;
      const isSage = rnd() < 0.32;
      const hasRime = rnd() < 0.34;
      const droop = 2 + rnd() * 6.5;

      const pts = [];
      const steps = 16;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const arch = Math.sin(t * Math.PI) * (3.5 + rnd() * 0.5);
        const px = Math.round(bx + (tipX - bx) * (t * 0.65 + t * t * 0.35));
        const pz = Math.round(bz + (tipZ - bz) * (t * 0.65 + t * t * 0.35));
        const py = Math.round(by + h * t - droop * t * t + arch * 0.15);
        pts.push([
          Math.max(1, Math.min(82, px)),
          Math.max(0, Math.min(60, py)),
          Math.max(1, Math.min(74, pz)),
          t,
        ]);
      }

      for (let s = 0; s < pts.length; s++) {
        const [px, py, pz, t] = pts[s];
        const col =
          hasRime && t > 0.78
            ? pRimeTip(px, py, pz)
            : isSage
              ? t < 0.35 ? pSageDk(px, py, pz) : pSageMd(px, py, pz)
              : t < 0.28 ? pStrawDk(px, py, pz) : t < 0.68 ? pStrawMd(px, py, pz) : pStrawHi(px, py, pz);
        g.set(px, py, pz, col, 'foliage');
        if (t < 0.38) {
          g.set(Math.min(82, px + (s % 2)), py, pz, col, 'foliage');
        }
        if (s > 0) {
          const [ox, oy, oz] = pts[s - 1];
          if (Math.abs(px - ox) > 1 || Math.abs(py - oy) > 1 || Math.abs(pz - oz) > 1) {
            strand(g, [[ox, oy, oz], [px, py, pz]], col, 0, 'foliage');
          }
        }
      }
    }
  }

  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx);
  return h;
}

function _w25e2BuildHighlandRhododendron(id, ctx) {
  const vs = 0.024;
  const g = grid(82, 64, 78, vs);
  const cx = 41;
  const cz = 39;

  const pGranDk = paint('ashlar', 0x454c54);
  const pGranMd = paint('ashlar', 0x626a73);
  const pGranLt = paint('ashlar', 0x848d96);
  const pMossDk = paint('scale', 0x354b2c);
  const pMossLt = paint('scale', 0x526e3c);
  const pSnow = paint('plaster', 0xf2f7fc);
  const pSnowSh = paint('plaster', 0xcfdce8);
  const pBarkDk = paint('timber', 0x3c271d);
  const pBarkMd = paint('timber', 0x5c3927);
  const pLeafDk = paint('scale', 0x1c452c);
  const pLeafMd = paint('scale', 0x2b623c);
  const pLeafHi = paint('scale', 0x437c4d);

  const pPetDk = paint('plaster', 0x8c2868);
  const pPetMd = paint('plaster', 0xc44b8f);
  const pPetHi = paint('plaster', 0xeb84b7);
  const pPetLt = paint('plaster', 0xf7bfd8);
  const pPetVi = paint('plaster', 0x9b55a8);
  const pStamen = paint('plaster', 0xf0c954);

  // Irregular craggy rocky highland base (zero circular disc, zero concentric rings)
  for (let x = 4; x < 78; x++) {
    for (let z = 4; z < 74; z++) {
      const dx = (x - cx) / 27;
      const dz = (z - cz) / 24;
      const ang = Math.atan2(dz, dx);
      const lobe =
        0.8 +
        0.19 * Math.sin(ang * 3 - 0.5) +
        0.14 * Math.cos(ang * 4 + 1.2) +
        0.08 * Math.sin(ang * 6 + 0.4);
      const rNorm = Math.hypot(dx, dz) / lobe;
      if (rNorm > 1.0) continue;

      const n1 = _w25e2Hash(x, 2, z);
      const crag = Math.sin(x * 0.24 - z * 0.16) * Math.cos(z * 0.22 + x * 0.13);
      let topY = Math.round(1 + (1 - rNorm * rNorm) * 11 + crag * 2.8 + (n1 - 0.5) * 1.6);

      // Angular rocky shelf on +X / -Z
      const sDist = Math.hypot((x - (cx + 12)) / 13, (z - (cz - 9)) / 11);
      if (sDist < 1.0) {
        topY = Math.max(topY, Math.round(5 + (1 - sDist * sDist) * 11 + crag * 2.0));
      }

      // Low mossy boulder lip on -X / +Z
      const lDist = Math.hypot((x - (cx - 14)) / 11, (z - (cz + 10)) / 9);
      if (lDist < 1.0) {
        topY = Math.max(topY, Math.round(3 + (1 - lDist * lDist) * 8 + n1 * 1.6));
      }

      if (topY < 1) continue;
      for (let y = 0; y <= topY; y++) {
        if (y === topY) {
          if (y >= 8 && crag > 0.18 && n1 > 0.46) {
            g.set(x, y, z, n1 > 0.7 ? pSnow(x, y, z) : pSnowSh(x, y, z), 'snow');
          } else if (crag < -0.22 && rNorm < 0.85) {
            g.set(x, y, z, n1 > 0.45 ? pMossLt(x, y, z) : pMossDk(x, y, z), 'foliage');
          } else {
            g.set(x, y, z, n1 > 0.65 ? pGranLt(x, y, z) : n1 > 0.3 ? pGranMd(x, y, z) : pGranDk(x, y, z), 'stone');
          }
        } else {
          g.set(x, y, z, n1 > 0.52 ? pGranMd(x, y, z) : pGranDk(x, y, z), 'stone');
        }
      }
    }
  }

  let seed = 4242;
  const rnd = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // Helper to paint an undulating rosette of broad oblong evergreen leaves
  const addLeafRosette = (rx, ry, rz, count, scaleLen) => {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + (rnd() - 0.5) * 0.45;
      const tilt = -0.28 + rnd() * 0.55;
      const len = scaleLen * (0.72 + rnd() * 0.48);
      for (let s = 1; s <= 10; s++) {
        const t = s / 10;
        const w = Math.sin(t * Math.PI) * 2.1;
        const lx = rx + Math.cos(a) * len * t;
        const lz = rz + Math.sin(a) * len * t;
        const ly = ry + Math.sin(t * Math.PI) * 2.0 + tilt * len * t - t * t * 1.4;
        for (let ww = -Math.ceil(w); ww <= Math.ceil(w); ww++) {
          const px = Math.round(lx - Math.sin(a) * ww * 0.7);
          const pz = Math.round(lz + Math.cos(a) * ww * 0.7);
          const py = Math.round(ly);
          if (px < 1 || px > 80 || py < 1 || py > 62 || pz < 1 || pz > 76) continue;
          const col =
            t < 0.35 ? pLeafDk(px, py, pz) : t > 0.72 ? pLeafHi(px, py, pz) : pLeafMd(px, py, pz);
          g.set(px, py, pz, col, 'foliage');
        }
      }
    }
  };

  // Helper to paint an organic multi-lobed flower truss (breaks uniform hemisphere symmetry)
  const addFlowerCluster = (fx, fy, fz, radius, variant) => {
    const floretCount = 7 + Math.floor(rnd() * 4);
    for (let f = 0; f < floretCount; f++) {
      const phi = rnd() * Math.PI * 0.62;
      const theta = (f / floretCount) * Math.PI * 2 + (rnd() - 0.5) * 0.55;
      const dist = radius * (0.38 + rnd() * 0.58);
      const bx = fx + Math.sin(phi) * Math.cos(theta) * dist;
      const by = fy + Math.cos(phi) * dist * 0.85 - (rnd() * 1.2);
      const bz = fz + Math.sin(phi) * Math.sin(theta) * dist;
      const fr = 2.0 + rnd() * 1.5;

      for (let ox = -3; ox <= 3; ox++) {
        for (let oy = -2; oy <= 3; oy++) {
          for (let oz = -3; oz <= 3; oz++) {
            const d = Math.hypot(ox, oy * 1.15, oz);
            if (d > fr + (rnd() - 0.5) * 0.65) continue;
            const px = Math.round(bx + ox);
            const py = Math.round(by + oy);
            const pz = Math.round(bz + oz);
            if (px < 1 || px > 80 || py < 1 || py > 62 || pz < 1 || pz > 76) continue;
            let col;
            if (d < 0.8 && oy >= 0 && rnd() > 0.35) {
              col = pStamen(px, py, pz);
            } else if (oy < -0.5) {
              col = variant === 2 ? pPetVi(px, py, pz) : pPetDk(px, py, pz);
            } else if (d > fr - 0.75) {
              col = rnd() > 0.45 ? pPetLt(px, py, pz) : pPetHi(px, py, pz);
            } else {
              col = variant === 1 ? pPetVi(px, py, pz) : pPetMd(px, py, pz);
            }
            g.set(px, py, pz, col, 'foliage');
          }
        }
      }
    }
  };

  // Gnarled branching stems rising asymmetrically to 8 organic flower-and-leaf heads
  const heads = [
    { x: cx - 3, y: 47, z: cz - 2, r: 6.4, l: 11, v: 0 },
    { x: cx + 13, y: 42, z: cz + 2, r: 5.8, l: 10, v: 1 },
    { x: cx - 16, y: 38, z: cz + 6, r: 5.4, l: 10, v: 0 },
    { x: cx + 5, y: 36, z: cz - 14, r: 5.5, l: 9, v: 2 },
    { x: cx - 9, y: 31, z: cz - 13, r: 5.0, l: 9, v: 1 },
    { x: cx + 15, y: 30, z: cz - 10, r: 4.8, l: 9, v: 0 },
    { x: cx - 4, y: 32, z: cz + 15, r: 5.2, l: 10, v: 2 },
    { x: cx + 12, y: 27, z: cz + 13, r: 4.6, l: 8, v: 0 },
  ];

  for (const hd of heads) {
    const startX = Math.round(cx + (hd.x - cx) * 0.22 + (rnd() - 0.5) * 3);
    const startZ = Math.round(cz + (hd.z - cz) * 0.22 + (rnd() - 0.5) * 3);
    let startY = 4;
    for (let y = 24; y >= 0; y--) {
      if (g.get(startX, y, startZ) !== 0) {
        startY = y;
        break;
      }
    }
    const midX = Math.round((startX + hd.x) * 0.5 + (rnd() - 0.5) * 6);
    const midY = Math.round((startY + hd.y) * 0.5 + (rnd() - 0.5) * 3);
    const midZ = Math.round((startZ + hd.z) * 0.5 + (rnd() - 0.5) * 6);
    strand(g, [[startX, startY, startZ], [midX, midY, midZ], [hd.x, hd.y - 3, hd.z]], pBarkDk, 1, 'timber');
    strand(g, [[startX, startY + 2, startZ], [midX, midY + 1, midZ]], pBarkMd, 0, 'timber');

    addLeafRosette(hd.x, hd.y - 3, hd.z, 11, hd.l);
    addFlowerCluster(hd.x, hd.y + 1, hd.z, hd.r, hd.v);
  }

  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx);
  return h;
}

function upgradeAlpineEntry(entry) {
  if (entry.id === 'c10_alp_coldwind_tussock_grass') {
    return upgrade(entry, _w25e2BuildColdwindTussockGrass, 0.024, [64, 49, 49]);
  }
  if (entry.id === 'c10_alp_highland_rhododendron') {
    return upgrade(entry, _w25e2BuildHighlandRhododendron, 0.024, [50, 55, 49]);
  }
  return upgradeC10AlpineFloraPart2Entry(upgradeC10AlpineFloraPart1Entry(entry));
}

const CONIFER_AND_SHRUB_ENTRIES = Object.freeze(
  RAW_CONIFER_AND_SHRUB_ENTRIES.map(upgradeAlpineEntry)
);
const HIGHLAND_ROCK_AND_SPRING_ENTRIES = Object.freeze(
  RAW_HIGHLAND_ROCK_AND_SPRING_ENTRIES.map(upgradeAlpineEntry)
);

export const PACK_ID = 'pack_c10_alpine_snow_and_highland_flora';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'flora';

export const PACK_POLITY_IDS = Object.freeze([
  'polity_ironthorn',
  'polity_copperanvil',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze(['BiomeAndLandformBase']);

export const ALPINE_HIGHLAND_FLORA_ENTRIES = Object.freeze([
  ...CONIFER_AND_SHRUB_ENTRIES,
  ...HIGHLAND_ROCK_AND_SPRING_ENTRIES,
]);

export const entries = ALPINE_HIGHLAND_FLORA_ENTRIES;

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: ALPINE_HIGHLAND_FLORA_ENTRIES,

  async load(scope = null) {
    let disposed = false;
    const instances = Object.freeze(
      ALPINE_HIGHLAND_FLORA_ENTRIES.map((entry) => entry.createInstance())
    );
    const disposeLoaded = () => {
      if (disposed) return;
      disposed = true;
    };
    if (scope && typeof scope.onDispose === 'function') {
      scope.onDispose(disposeLoaded);
    }
    return Object.freeze({
      packId: PACK_ID,
      entries: ALPINE_HIGHLAND_FLORA_ENTRIES,
      instances,
      dispose: disposeLoaded,
    });
  },

  dispose() {},
});

export {
  ALPINE_PALETTE,
  CONIFER_AND_SHRUB_ENTRIES,
  HIGHLAND_ROCK_AND_SPRING_ENTRIES,
  countUnsupportedFloatingVoxels,
};

const _PHASE2_OVERRIDES = Object.freeze({
  c10_alp_frozen_cascade_brook_rock: Object.freeze({ mod: _p3Mod0, vs: 0.0075, span: Object.freeze([114, 72, 104]), bounds: Object.freeze({ min: Object.freeze({ x: -0.405, y: 0.0, z: -0.36 }), max: Object.freeze({ x: 0.405, y: 0.5175, z: 0.36 }) }), kineticParts: [] }),
  c10_alp_crow_perch_weathered_crag: Object.freeze({ mod: _p45Mod0, vs: 0.025, span: Object.freeze([78, 86, 72]), bounds: Object.freeze({ min: Object.freeze({ x: -0.8125, y: 0.0, z: -0.625 }), max: Object.freeze({ x: 0.8125, y: 1.975, z: 0.625 }) }) }),
  c10_alp_dwarven_boundary_cairn: Object.freeze({ mod: _p45Mod1, vs: 0.016, span: Object.freeze([84, 128, 84]), bounds: Object.freeze({ min: Object.freeze({ x: -0.512, y: 0.0, z: -0.512 }), max: Object.freeze({ x: 0.512, y: 1.584, z: 0.512 }) }) }),
  c10_alp_wind_eroded_shale_outcrop: Object.freeze({ mod: _p45Mod2, vs: 0.025, span: Object.freeze([88, 88, 76]), bounds: Object.freeze({ min: Object.freeze({ x: -0.9375, y: 0.0, z: -0.7625 }), max: Object.freeze({ x: 0.9375, y: 1.675, z: 0.7625 }) }) }),
  c10_alp_creeping_alpine_juniper: Object.freeze({ mod: _w7Flr0, vs: 0.05, span: Object.freeze([79, 42, 63]), bounds: Object.freeze({ min: Object.freeze({ x: -1.975, y: 0, z: -1.575 }), max: Object.freeze({ x: 1.975, y: 2.1, z: 1.575 }) }) }),
  c10_alp_blue_ice_crevasse_drift: Object.freeze({ mod: _w7bS2Mod0, vs: 0.05, span: Object.freeze([78, 52, 76]), bounds: Object.freeze({ min: Object.freeze({ x: -1.95, y: 0, z: -1.9 }), max: Object.freeze({ x: 1.95, y: 2.6, z: 1.9 }) }) }),
  c10_alp_cliff_welcome_pine: Object.freeze({ mod: _w7bS2Mod1, vs: 0.05, span: Object.freeze([85, 99, 65]), bounds: Object.freeze({ min: Object.freeze({ x: -2.125, y: 0, z: -1.625 }), max: Object.freeze({ x: 2.125, y: 4.95, z: 1.625 }) }) }),
  c10_alp_heavy_snow_tower_fir: Object.freeze({ mod: _w7bS2Mod2, vs: 0.05, span: Object.freeze([76, 145, 77]), bounds: Object.freeze({ min: Object.freeze({ x: -1.9, y: 0, z: -1.925 }), max: Object.freeze({ x: 1.9, y: 7.25, z: 1.925 }) }) }),
  c10_alp_hoarfrost_jade_white_pine: Object.freeze({ mod: _w7bS2Mod3, vs: 0.05, span: Object.freeze([89, 106, 77]), bounds: Object.freeze({ min: Object.freeze({ x: -2.225, y: 0, z: -1.925 }), max: Object.freeze({ x: 2.225, y: 5.3, z: 1.925 }) }) }),
  c10_alp_icicle_draped_pillar: Object.freeze({ mod: _w7bS2Mod4, vs: 0.05, span: Object.freeze([73, 129, 74]), bounds: Object.freeze({ min: Object.freeze({ x: -1.825, y: 0, z: -1.85 }), max: Object.freeze({ x: 1.825, y: 6.45, z: 1.85 }) }) }),
  c10_alp_icicle_snag_old_fir: Object.freeze({ mod: _w7bS2Mod5, vs: 0.05, span: Object.freeze([66, 98, 61]), bounds: Object.freeze({ min: Object.freeze({ x: -1.65, y: 0, z: -1.525 }), max: Object.freeze({ x: 1.65, y: 4.9, z: 1.525 }) }) }),
  c10_alp_ridge_lightning_pine: Object.freeze({ mod: _w7bS2Mod6, vs: 0.05, span: Object.freeze([83, 106, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -2.075, y: 0, z: -1.2 }), max: Object.freeze({ x: 2.075, y: 5.3, z: 1.2 }) }) }),
  c10_alp_rime_silver_spruce: Object.freeze({ mod: _w7bS2Mod7, vs: 0.05, span: Object.freeze([91, 124, 91]), bounds: Object.freeze({ min: Object.freeze({ x: -2.275, y: 0, z: -2.275 }), max: Object.freeze({ x: 2.275, y: 6.2, z: 2.275 }) }) }),
  c10_alp_snowcap_ironthorn_cypress: Object.freeze({ mod: _w7bS2Mod8, vs: 0.05, span: Object.freeze([91, 118, 90]), bounds: Object.freeze({ min: Object.freeze({ x: -2.275, y: 0, z: -2.25 }), max: Object.freeze({ x: 2.275, y: 5.9, z: 2.25 }) }) }),
  c10_alp_sulfur_warm_mud_spring: Object.freeze({ mod: _w7bS2Mod9, vs: 0.05, span: Object.freeze([135, 34, 127]), bounds: Object.freeze({ min: Object.freeze({ x: -3.375, y: 0, z: -3.175 }), max: Object.freeze({ x: 3.375, y: 1.7, z: 3.175 }) }) }),
  c10_alp_twin_trunk_black_pine: Object.freeze({ mod: _w7bS2Mod10, vs: 0.05, span: Object.freeze([110, 162, 111]), bounds: Object.freeze({ min: Object.freeze({ x: -2.75, y: 0, z: -2.775 }), max: Object.freeze({ x: 2.75, y: 8.1, z: 2.775 }) }) }),
  c10_alp_wind_twisted_ermans_birch: Object.freeze({ mod: _w7bS2Mod11, vs: 0.05, span: Object.freeze([114, 139, 100]), bounds: Object.freeze({ min: Object.freeze({ x: -2.85, y: 0, z: -2.5 }), max: Object.freeze({ x: 2.85, y: 6.95, z: 2.5 }) }) }),
  c10_alp_windbent_slant_larch: Object.freeze({ mod: _w7bS2Mod12, vs: 0.05, span: Object.freeze([113, 120, 109]), bounds: Object.freeze({ min: Object.freeze({ x: -2.825, y: 0, z: -2.725 }), max: Object.freeze({ x: 2.825, y: 6, z: 2.725 }) }) }),
  c10_alp_red_moss_boulder_pile: Object.freeze({ mod: _w8aMod0, vs: 0.02, span: Object.freeze([77, 46, 67]), bounds: Object.freeze({ min: Object.freeze({ x: -0.77, y: 0, z: -0.67 }), max: Object.freeze({ x: 0.77, y: 0.92, z: 0.67 }) }) }),
  c10_alp_snowclad_granite_megalith: Object.freeze({ mod: _w8aMod1, vs: 0.02, span: Object.freeze([59, 134, 51]), bounds: Object.freeze({ min: Object.freeze({ x: -0.59, y: 0, z: -0.51 }), max: Object.freeze({ x: 0.59, y: 2.68, z: 0.51 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
