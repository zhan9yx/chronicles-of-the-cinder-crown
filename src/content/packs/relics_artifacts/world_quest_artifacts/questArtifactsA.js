/**
 * @file src/content/packs/relics_artifacts/world_quest_artifacts/questArtifactsA.js
 * Shared pure-JS micro-voxel sculpting helpers (`VS = 0.01m`) plus the first
 * 3 iconic world-bible quest relics for `pack_world_quest_artifacts`:
 *   1. qart_sundered_cinder_crown_shard
 *   2. qart_sunken_bell_bronze_clapper
 *   3. qart_astral_celestial_chronometer
 *
 * Zero Three.js imports, canonical semantic material keys only, zero matte
 * fallback, zero static fluids, strictly 6-connected and grounded at y === 0
 * with rawPruned === 0 across both LOD0 and LOD1.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const QUEST_ARTIFACT_VOXEL_SIZE = 0.01;

export const CANONICAL_QUEST_MATERIALS = Object.freeze(new Set([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'thatch',
  'metal',
  'forged_metal',
  'brass',
  'iron',
  'fabric',
  'silk',
  'fur',
  'glass',
  'emissive_rune',
  'foliage',
  'soil',
  'sand',
  'glaze',
  'endgrain',
]));

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function hash2(x, z, seed = 17) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(z | 0, 668265263) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 29) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function mixHex(a, b, t) {
  const k = clamp(t, 0, 1);
  const ar = (a >>> 16) & 255;
  const ag = (a >>> 8) & 255;
  const ab = a & 255;
  const br = (b >>> 16) & 255;
  const bg = (b >>> 8) & 255;
  const bb = b & 255;
  return (
    (Math.round(ar + (br - ar) * k) << 16) |
    (Math.round(ag + (bg - ag) * k) << 8) |
    Math.round(ab + (bb - ab) * k)
  ) >>> 0;
}

export function shadeHex(hex, mul) {
  const r = clamp(Math.round(((hex >>> 16) & 255) * mul), 0, 240);
  const g = clamp(Math.round(((hex >>> 8) & 255) * mul), 0, 240);
  const b = clamp(Math.round((hex & 255) * mul), 0, 240);
  return ((r << 16) | (g << 8) | b) >>> 0;
}

export function evalColor(colorOrFn, x, y, z, t = 0) {
  return typeof colorOrFn === 'function' ? colorOrFn(x, y, z, t) : colorOrFn;
}

export function makeQuestRelicGrid(dimX, dimY, dimZ, voxelSizeMeters, materialKeys) {
  const cleanKeys = [...new Set(materialKeys)];
  for (const key of cleanKeys) {
    if (!CANONICAL_QUEST_MATERIALS.has(key)) {
      throw new Error(`Unsupported non-canonical material key "${key}" in pack_world_quest_artifacts`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: cleanKeys,
  });
}

export function setSafe(g, x, y, z, colorOrFn, matKey, t = 0) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (g.inBounds(ix, iy, iz)) {
    g.set(ix, iy, iz, evalColor(colorOrFn, ix, iy, iz, t), matKey);
  }
}

export function clearSafe(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (g.inBounds(ix, iy, iz)) {
    g.clear(ix, iy, iz);
  }
}

export function octagonMetric(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678);
}

export function hexMetric(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax * 0.8660254 + az * 0.5, az);
}

export function drawDisc(g, cx, y, cz, r, colorFn, matKey, innerR = -1) {
  const ir = Math.ceil(r + 0.5);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= r + 0.14 && d >= innerR) {
        setSafe(g, cx + dx, y, cz + dz, colorFn, matKey);
      }
    }
  }
}

export function drawOctLayer(g, cx, y, cz, r, colorFn, matKey, innerR = -1) {
  const ir = Math.ceil(r + 0.5);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      const d = octagonMetric(dx, dz);
      if (d <= r + 0.12 && d >= innerR) {
        setSafe(g, cx + dx, y, cz + dz, colorFn, matKey);
      }
    }
  }
}

export function drawHexLayer(g, cx, y, cz, r, colorFn, matKey, rotRad = 0, innerR = -1) {
  const cosR = Math.cos(rotRad);
  const sinR = Math.sin(rotRad);
  const ir = Math.ceil(r + 0.8);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      const rx = dx * cosR - dz * sinR;
      const rz = dx * sinR + dz * cosR;
      const d = hexMetric(rx, rz);
      if (d <= r + 0.14 && d >= innerR) {
        setSafe(g, cx + dx, y, cz + dz, colorFn, matKey);
      }
    }
  }
}

/**
 * 6-connected tapered beam with optional smooth sinusoidal bow.
 */
export function drawBeam(g, p0, p1, r0, r1, colorFn, matKey, opts = {}) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const maxSpan = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const bendX = opts.bendX ?? 0;
  const bendY = opts.bendY ?? 0;
  const bendZ = opts.bendZ ?? 0;
  const steps = Math.max(1, Math.ceil(maxSpan * 2.0));
  let prev = null;

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bow = Math.sin(t * Math.PI);
    const cx = p0[0] + dx * t + bendX * bow;
    const cy = p0[1] + dy * t + bendY * bow;
    const cz = p0[2] + dz * t + bendZ * bow;
    const r = lerp(r0, r1, t);
    const cur = [Math.round(cx), Math.round(cy), Math.round(cz)];

    if (prev && r < 1.35) {
      let [px, py, pz] = prev;
      while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
        if (px !== cur[0]) px += Math.sign(cur[0] - px);
        else if (py !== cur[1]) py += Math.sign(cur[1] - py);
        else if (pz !== cur[2]) pz += Math.sign(cur[2] - pz);
        setSafe(g, px, py, pz, colorFn, matKey, t);
      }
    }

    if (r <= 0.52) {
      setSafe(g, cur[0], cur[1], cur[2], colorFn, matKey, t);
    } else {
      const ir = Math.ceil(r + 0.35);
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          for (let ox = -ir; ox <= ir; ox += 1) {
            if (Math.hypot(ox, oy, oz) <= r + 0.14) {
              setSafe(g, cur[0] + ox, cur[1] + oy, cur[2] + oz, colorFn, matKey, t);
            }
          }
        }
      }
    }
    prev = cur;
  }
}

/**
 * 6-connected arbitrary-axis circular ring using `strand()` supercover.
 */
export function drawConnectedRing3D(g, cx, cy, cz, radius, uAxis, vAxis, colorFn, matKey, rBrush = 0.85, opts = {}) {
  const segs = opts.segs ?? Math.max(32, Math.round(radius * 10));
  const a0 = opts.a0 ?? 0;
  const a1 = opts.a1 ?? Math.PI * 2;
  const pts = [];
  for (let i = 0; i <= segs; i += 1) {
    const a = lerp(a0, a1, i / segs);
    const ca = Math.cos(a) * radius;
    const sa = Math.sin(a) * radius;
    pts.push([
      Math.round(cx + uAxis[0] * ca + vAxis[0] * sa),
      Math.round(cy + uAxis[1] * ca + vAxis[1] * sa),
      Math.round(cz + uAxis[2] * ca + vAxis[2] * sa),
    ]);
  }
  strand(g, pts, colorFn, rBrush, matKey);
  return pts;
}

/**
 * Faceted octahedron/diamond gem or crystal with base-to-crown luminous shading.
 */
export function drawFacetedGem(g, cx, cy, cz, rx, ry, rz, lowHex, highHex, matKey = 'emissive_rune', bezelHex = null, bezelMat = 'glaze') {
  const ix = Math.ceil(rx + 0.5);
  const iy = Math.ceil(ry + 0.5);
  const iz = Math.ceil(rz + 0.5);
  for (let dy = -iy; dy <= iy; dy += 1) {
    for (let dz = -iz; dz <= iz; dz += 1) {
      for (let dx = -ix; dx <= ix; dx += 1) {
        const nx = Math.abs(dx) / Math.max(0.5, rx);
        const ny = Math.abs(dy) / Math.max(0.5, ry);
        const nz = Math.abs(dz) / Math.max(0.5, rz);
        const oct = nx * 0.68 + ny * 0.62 + nz * 0.68;
        const sph = Math.hypot(nx, ny, nz);
        const d = oct * 0.58 + sph * 0.42;
        if (d <= 1.02) {
          const isRim = bezelHex !== null && d > 0.84 && dy <= 0;
          const k = clamp((dy / Math.max(1, ry)) * 0.55 + 0.48 + (nx < 0.35 && nz > 0.25 ? 0.16 : 0), 0, 1);
          const col = isRim ? bezelHex : mixHex(lowHex, highHex, k);
          setSafe(g, cx + dx, cy + dy, cz + dz, col, isRim ? bezelMat : matKey);
        }
      }
    }
  }
}

export function drawSphere(g, cx, cy, cz, rx, ry, rz, colorFn, matKey) {
  const ix = Math.ceil(rx + 0.5);
  const iy = Math.ceil(ry + 0.5);
  const iz = Math.ceil(rz + 0.5);
  for (let dy = -iy; dy <= iy; dy += 1) {
    const ny = dy / Math.max(0.5, ry);
    for (let dz = -iz; dz <= iz; dz += 1) {
      const nz = dz / Math.max(0.5, rz);
      for (let dx = -ix; dx <= ix; dx += 1) {
        const nx = dx / Math.max(0.5, rx);
        if (nx * nx + ny * ny + nz * nz <= 1.02) {
          setSafe(g, cx + dx, cy + dy, cz + dz, colorFn, matKey);
        }
      }
    }
  }
}

export function countOccupiedCells(g) {
  let count = 0;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (g.cells[i] !== 0) count += 1;
  }
  return count;
}

export function makeQuestPalettes() {
  return {
    // Basalt & obsidian
    basaltXY: paint('ashlar', 0x2e313b, { plane: 'xy', courseH: 4, blockW: 9, variance: 0.08 }),
    basaltZY: paint('ashlar', 0x282b34, { plane: 'zy', courseH: 4, blockD: 9, variance: 0.08 }),
    basaltXZ: paint('ashlar', 0x353944, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.07 }),
    basaltDark: paint('ashlar', 0x1d1f28, { plane: 'xy', courseH: 3, blockW: 7, variance: 0.07 }),
    obsidianFacet: (x, y, z) => {
      const b = Math.sin(x * 0.25 + y * 0.21 - z * 0.19);
      return b > 0.35 ? 0x282d3c : (b < -0.35 ? 0x12141c : 0x1b1e29);
    },
    obsidianGlaze: (x, y, z) => {
      const b = Math.sin(x * 0.29 - y * 0.23 + z * 0.24);
      return b > 0.4 ? 0x342c4c : (b < -0.35 ? 0x151320 : 0x211e33);
    },
    obsidianRim: (x, y, z) => (((x + y) & 1) === 0 ? 0x3d4357 : 0x2c3142),
    // White-limestone & mossy abbey ashlar
    limeXY: paint('ashlar', 0xd5ccb8, { plane: 'xy', courseH: 4, blockW: 10, variance: 0.04 }),
    limeZY: paint('ashlar', 0xccC2ae, { plane: 'zy', courseH: 4, blockD: 10, variance: 0.04 }),
    limeXZ: paint('ashlar', 0xdcd4c0, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.04 }),
    limeTrim: paint('ashlar', 0xe2dbc8, { plane: 'xy', courseH: 4, blockW: 10, mortar: false, variance: 0.03 }),
    slateBlue: paint('ashlar', 0x3d485c, { plane: 'xy', courseH: 3, blockW: 8, variance: 0.06 }),
    abbeyStoneXY: paint('ashlar', 0x8f8a7d, { plane: 'xy', courseH: 4, blockW: 10, variance: 0.07 }),
    abbeyStoneZY: paint('ashlar', 0x847f72, { plane: 'zy', courseH: 4, blockD: 10, variance: 0.07 }),
    abbeyStoneXZ: paint('ashlar', 0x999384, { plane: 'xz', blockW: 7, blockD: 7, variance: 0.07 }),
    abbeyDark: paint('ashlar', 0x5c5951, { plane: 'xy', courseH: 3, blockW: 7, variance: 0.07 }),
    // Forest slate & living oak
    forestSlateXY: paint('ashlar', 0x4b5352, { plane: 'xy', courseH: 3, blockW: 8, variance: 0.08 }),
    forestSlateXZ: paint('ashlar', 0x555e5c, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.07 }),
    oakBark: (x, y, z) => {
      const grain = Math.sin(y * 0.22 + Math.sin(x * 0.35 + z * 0.35) * 1.8);
      return grain > 0.35 ? 0x765232 : (grain < -0.35 ? 0x432b19 : 0x5c3e24);
    },
    oakWarm: (x, y, z) => {
      const g = Math.sin(y * 0.28 + Math.atan2(z - 31, x - 31) * 3.0);
      return g > 0.3 ? 0x8b623b : (g < -0.35 ? 0x573a22 : 0x714d2e);
    },
    oakEndgrain: paint('endgrain', 0xb28758, { variance: 0.07 }),
    // Metals (channels <= 0xf0)
    blackBronze: (x, y, z) => {
      const w = Math.sin(x * 0.31 + y * 0.24 - z * 0.22);
      return w > 0.42 ? 0x6e4e2a : (w < -0.35 ? 0x2e2118 : 0x4a3520);
    },
    blackBronzeEdge: paint('metal', 0x996d32, { variance: 0.06 }),
    verdigrisBronze: (x, y, z) => {
      const p = Math.sin(x * 0.22 + z * 0.28) * 0.55 + Math.cos(y * 0.31 - x * 0.14) * 0.45;
      if (p > 0.42) return 0x448f7d;
      if (p > 0.12) return 0x5aa38e;
      if (p < -0.35) return 0x6e5128;
      return 0x8c6734;
    },
    rubbedBronze: paint('metal', 0xae8140, { variance: 0.06 }),
    bronzeDeep: paint('metal', 0x745124, { variance: 0.07 }),
    bronzeBright: paint('metal', 0xc99a49, { variance: 0.05 }),
    brassGilded: paint('metal', 0xd6a742, { variance: 0.05 }),
    brassBright: paint('metal', 0xe6be5c, { variance: 0.04 }),
    brassDeep: paint('metal', 0x9c7224, { variance: 0.06 }),
    iron: paint('metal', 0x353942, { variance: 0.07 }),
    ironDark: paint('metal', 0x22252c, { variance: 0.06 }),
    steel: paint('metal', 0x9aa4b2, { variance: 0.06 }),
    silver: paint('metal', 0xc2cad8, { variance: 0.05 }),
    silverBright: paint('metal', 0xdce4ee, { variance: 0.04 }),
    silverDark: paint('metal', 0x6e7788, { variance: 0.06 }),
    mithril: (x, y, z) => {
      const w = Math.sin(x * 0.24 - y * 0.2 + z * 0.22);
      return w > 0.35 ? 0xd2e2f0 : (w < -0.35 ? 0x8fa8be : 0xb2c9dc);
    },
    // Velvet, trim, glazes
    crimsonVelvet: paint('silk', 0x8f1d27, { variance: 0.06 }),
    crimsonVelvetDeep: paint('silk', 0x5c1118, { variance: 0.05 }),
    crimsonHighlight: paint('silk', 0xb22b36, { variance: 0.05 }),
    plumVelvet: paint('silk', 0x452259, { variance: 0.06 }),
    goldCord: (x, y, z) => (((x + y + z) & 1) === 0 ? 0xd1a13c : 0xa67923),
    lapisGlaze: paint('glaze', 0x1e3f78, { variance: 0.07 }),
    sapphireGlass: (x, y, z) => (((x + y + z) & 1) === 0 ? 0x69b8ec : 0x4592d6),
    emeraldGlass: (x, y, z) => (((x + y + z) & 1) === 0 ? 0x7de0a6 : 0x4bbd7d),
    amethystGlass: (x, y, z) => (((x + y + z) & 1) === 0 ? 0xc884ea : 0x9b46d1),
    // Moss, soil & leaf tendrils
    mossDark: (x, y, z) => (hash3(x, y, z, 11) > 0.5 ? 0x2c4f24 : 0x355c2b),
    mossMid: (x, y, z) => (hash3(x, y, z, 13) > 0.5 ? 0x447533 : 0x548a3c),
    mossBright: (x, y, z) => (((x + y + z) & 1) === 0 ? 0x6aa348 : 0x7cb555),
    silt: paint('plaster', 0x463b2d, { plane: 'xz', variance: 0.09 }),
    refractoryGlaze: paint('glaze', 0x342828, { variance: 0.06 }),
    // Emissive runes & cores
    moltenEmber: (x, y, z) => {
      const s = Math.sin(x * 0.45 + y * 0.35 + z * 0.4);
      return s > 0.38 ? 0xffe06b : (s < -0.3 ? 0xe03d14 : 0xff811e);
    },
    moltenCore: 0xffe880,
    spiritTeal: (x, y, z) => {
      const s = Math.sin(x * 0.42 + y * 0.36 - z * 0.38);
      return s > 0.32 ? 0xc4fff8 : (s < -0.35 ? 0x34bfb8 : 0x6ef0e5);
    },
    sapphireStar: (x, y, z) => {
      const s = Math.sin(x * 0.44 + y * 0.38 + z * 0.34);
      return s > 0.32 ? 0xd2f4ff : (s < -0.32 ? 0x2d86ff : 0x70cfff);
    },
    forgeRuneHot: (x, y, z) => {
      const s = Math.sin(x * 0.5 - y * 0.3 + z * 0.45);
      return s > 0.35 ? 0xffdf6e : (s < -0.35 ? 0xe8480e : 0xff9224);
    },
    heartseedGlow: (x, y, z) => {
      const s = Math.sin(x * 0.38 + y * 0.48 + z * 0.38);
      return s > 0.38 ? 0xfff078 : (s < -0.3 ? 0x2ed16e : 0x9bf276);
    },
    venomAmethyst: (x, y, z) => {
      const s = Math.sin(x * 0.46 + y * 0.34 - z * 0.42);
      return s > 0.35 ? 0xf2c2ff : (s < -0.35 ? 0x7c1ad9 : 0xc65cff);
    },
  };
}

/**
 * Shared finalizer: prunes floating voxels (`policy: 'ground'`), stamps exact
 * `rawPruned`, `droppedVoxels`, `pruneStats`, and `occupiedVoxels`, and invokes
 * `finish()` so `ctx.inspectGrid` captures the grounded grid cleanly.
 */
export function finishQuestRelic(id, g, ctx = {}, extra = {}) {
  const before = countOccupiedCells(g);
  const pruneStats = g.pruneFloatingVoxels({ policy: 'ground' });
  const after = countOccupiedCells(g);
  const rawPruned = Math.max(0, pruneStats?.pruned ?? (before - after));
  const handle = finish(id, g, ctx, {
    ...extra,
    forbidStaticWater: true,
    pruneStats: { ...pruneStats, before, after, pruned: rawPruned },
    rawPruned,
    droppedVoxels: rawPruned,
    occupiedVoxels: after,
  });
  if (handle?.object3D?.userData) {
    handle.object3D.userData.rawPruned = rawPruned;
    handle.object3D.userData.droppedVoxels = rawPruned;
    handle.object3D.userData.occupiedVoxels = after;
    handle.object3D.userData.forbidStaticWater = true;
  }
  return handle;
}

/**
 * 1. `qart_sundered_cinder_crown_shard` (~0.60m W x 0.56m D x 0.62m H, VS = 0.01m)
 * Shattered half-arc of the blackened-bronze and obsidian Cinder Crown glowing
 * with a pulsing molten ember fissure, resting on a crimson velvet basalt plinth.
 */
export function buildSunderedCinderCrownShard(ctx = {}) {
  const id = 'qart_sundered_cinder_crown_shard';
  const g = makeQuestRelicGrid(68, 66, 64, QUEST_ARTIFACT_VOXEL_SIZE, [
    'stone', 'ashlar', 'brass', 'forged_metal', 'silk', 'fabric', 'glaze', 'emissive_rune',
  ]);
  const P = makeQuestPalettes();
  const cx = 34;
  const cz = 32;

  // Two-tier carved octagonal basalt plinth grounded cleanly at y = 0..10 (2+ vox thick)
  for (let y = 0; y <= 10; y += 1) {
    const r = y <= 1 ? 26.5 : y <= 3 ? 25.0 : y <= 7 ? 23.0 : y <= 8 ? 24.5 : 23.5;
    for (let dz = -28; dz <= 28; dz += 1) {
      for (let dx = -28; dx <= 28; dx += 1) {
        const d = octagonMetric(dx, dz);
        if (d <= r + 0.1) {
          const isEdge = d > r - 1.4;
          let col = y >= 9 ? P.basaltXZ : (Math.abs(dx) >= Math.abs(dz) ? P.basaltZY : P.basaltXY);
          let mat = 'stone';
          if (y === 3 && isEdge) {
            col = P.blackBronzeEdge;
            mat = 'brass';
          } else if (y === 8 && isEdge) {
            col = P.brassGilded;
            mat = 'brass';
          } else if ((y === 0 || y === 10) && d > r - 1.1) {
            col = P.basaltDark;
            mat = 'ashlar';
          }
          setSafe(g, cx + dx, y, cz + dz, col, mat);
        }
      }
    }
  }

  // Carved corner ashlar buttress clamps & gilded brass bolts on plinth
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const kx = cx + sx * 17;
      const kz = cz + sz * 17;
      g.box(kx - 2, 1, kz - 2, kx + 2, 8, kz + 2, P.basaltDark, 'ashlar');
      setSafe(g, kx + sx * 2, 2, kz + sz * 2, P.brassBright, 'brass');
      setSafe(g, kx + sx * 2, 6, kz + sz * 2, P.brassBright, 'brass');
      setSafe(g, kx + sx * 2, 9, kz + sz * 2, P.silver, 'forged_metal');
    }
  }

  // Front (+Z) & Rear (-Z) engraved royal brass plaque recesses
  for (const sz of [-1, 1]) {
    const pz = cz + sz * 23;
    g.box(cx - 8, 4, pz, cx + 8, 7, pz + sz * 1, P.bronzeDeep, 'brass');
    g.box(cx - 6, 5, pz + sz * 1, cx + 6, 6, pz + sz * 1, P.brassGilded, 'brass');
    // Subtle diamond ember inlay on front plaque
    if (sz > 0) {
      setSafe(g, cx, 5, pz + 1, P.moltenEmber, 'emissive_rune');
      setSafe(g, cx, 6, pz + 1, P.moltenCore, 'emissive_rune');
      setSafe(g, cx - 1, 5, pz + 1, P.moltenEmber, 'emissive_rune');
      setSafe(g, cx + 1, 5, pz + 1, P.moltenEmber, 'emissive_rune');
    }
  }

  // Plump tufted crimson velvet cushion seated tightly on plinth top (y = 10..20)
  for (let y = 10; y <= 21; y += 1) {
    for (let dz = -20; dz <= 20; dz += 1) {
      for (let dx = -21; dx <= 21; dx += 1) {
        const nx = dx / 19.5;
        const nz = dz / 17.5;
        // Superellipse pillow footprint with puffy bulging corners
        const pNorm = Math.pow(Math.abs(nx), 2.5) + Math.pow(Math.abs(nz), 2.5);
        if (pNorm > 1.0) continue;
        const arch = Math.sqrt(Math.max(0, 1 - pNorm * 0.78));
        // Gentle central depression where the crown shard rests snugly
        const dimple = Math.exp(-(dx * dx + (dz - 1) * (dz - 1)) / 95) * 2.4;
        const tuft = Math.exp(-Math.pow(Math.hypot(Math.abs(dx) - 9, Math.abs(dz) - 7), 2) / 14) * 1.1;
        const topY = 10.5 + arch * 10.2 - dimple - tuft;
        if (y <= topY) {
          const isMidSeam = y === 14 && pNorm > 0.78;
          if (isMidSeam) {
            setSafe(g, cx + dx, y, cz + dz, P.goldCord, 'fabric');
          } else {
            const col = y <= 12 ? P.crimsonVelvetDeep : (y >= topY - 1.3 ? P.crimsonHighlight : P.crimsonVelvet);
            setSafe(g, cx + dx, y, cz + dz, col, 'silk');
          }
        }
      }
    }
  }

  // Gold-braid piping and 4 draped corner tassels grounded cleanly to plinth rim
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const tx0 = cx + sx * 16;
      const tz0 = cz + sz * 14;
      const tx1 = cx + sx * 19;
      const tz1 = cz + sz * 17;
      drawBeam(g, [tx0, 14, tz0], [tx1, 12, tz1], 1.3, 1.4, P.goldCord, 'fabric');
      drawBeam(g, [tx1, 12, tz1], [tx1 + sx * 1, 9, tz1 + sz * 1], 1.45, 1.8, P.brassGilded, 'brass');
      // Tassel fringe collar seated on plinth shelf
      drawDisc(g, tx1 + sx * 1, 9, tz1 + sz * 1, 2.0, P.goldCord, 'fabric');
    }
  }

  // Slight dramatic display tilt for the shattered Cinder Crown half-arc
  const tiltX = -0.34; // lean back ~19.5 deg toward -Z so interior & fissure face viewer
  const yawY = 0.22;   // subtle heroic turn
  const cosX = Math.cos(tiltX);
  const sinX = Math.sin(tiltX);
  const cosY = Math.cos(yawY);
  const sinY = Math.sin(yawY);
  const pivotX = cx;
  const pivotY = 23.5;
  const pivotZ = cz + 1;

  const toWorld = (lx, ly, lz) => {
    // Tilt around local X, then yaw around Y
    const y1 = ly * cosX - lz * sinX;
    const z1 = ly * sinX + lz * cosX;
    const x2 = lx * cosY + z1 * sinY;
    const z2 = -lx * sinY + z1 * cosY;
    return [pivotX + x2, pivotY + y1, pivotZ + z2];
  };

  // Sculpt shattered 210-degree half-arc centered facing +Z viewer
  // Angle theta = 0 faces +Z; sweeps from -1.82 rad (-104 deg) to +1.82 rad (+104 deg)
  const thetaMin = -1.82;
  const thetaMax = 1.62; // asymmetric jagged break on +X side vs -X side
  const R_MID = 18.0;

  for (let ai = 0; ai <= 150; ai += 1) {
    const t = ai / 150;
    const th = lerp(thetaMin, thetaMax, t);
    const sx = Math.sin(th);
    const czLocal = Math.cos(th);
    const nearLeftBreak = th - thetaMin;
    const nearRightBreak = thetaMax - th;

    // Jagged fractured break heights at both torn ends
    const leftEdgeH = 7.5 + Math.sin(th * 24) * 2.2;
    const rightEdgeH = 9.0 + Math.cos(th * 20) * 2.8;
    let bandTop = 10.5 + 3.2 * Math.pow(Math.max(0, Math.cos(th * 0.85)), 2);
    if (nearLeftBreak < 0.32) bandTop = Math.min(bandTop, lerp(leftEdgeH - 3.5, bandTop, nearLeftBreak / 0.32));
    if (nearRightBreak < 0.36) bandTop = Math.min(bandTop, lerp(rightEdgeH - 2.5, bandTop, nearRightBreak / 0.36));
    const bandBot = -4.5 + (Math.abs(th) > 1.25 ? Math.sin(th * 19) * 1.4 : 0);

    // Branching molten ember fissure cutting diagonally across the front-right crown face
    const fissureY = Math.sin((th - 0.12) * 3.1) * 4.2 + 2.2;
    const fissureDistLeft = nearLeftBreak;
    const fissureDistRight = nearRightBreak;

    for (let ly = Math.floor(bandBot); ly <= Math.ceil(bandTop); ly += 1) {
      // Sculpted crown molding profile (flared lower rim + recessed obsidian band + upper rim ridge)
      const isLowRim = ly <= bandBot + 2.0;
      const isUpRim = ly >= bandTop - 1.8;
      const rIn = R_MID - 2.8;
      const rOut = R_MID + (isLowRim ? 2.6 : isUpRim ? 2.4 : 1.7);

      // Tear notches on broken ends
      const jag = Math.sin(ly * 1.7 + th * 9) * 0.12;
      if (fissureDistLeft < 0.08 + jag * 0.45 && ly > 0.5) continue;
      if (fissureDistRight < 0.09 - jag * 0.4 && ly < 4.5 && ly > -1.5) continue;

      const onLeftCrack = fissureDistLeft < 0.14;
      const onRightCrack = fissureDistRight < 0.15;
      const onDiagonalCrack = th > -0.35 && th < 1.15 && Math.abs(ly - fissureY) <= (Math.abs(th - 0.35) < 0.35 ? 1.25 : 0.85);
      const isSecondaryCrack = th > -1.15 && th < -0.25 && Math.abs(ly - (-th * 3.5 - 1.8)) <= 0.72;

      for (let rr = rIn; rr <= rOut; rr += 0.65) {
        const [wx, wy, wz] = toWorld(sx * rr, ly, czLocal * rr);
        const isOuter = rr >= rOut - 1.1;
        const isInner = rr <= rIn + 0.9;
        let col = P.blackBronze;
        let mat = 'brass';

        if (onLeftCrack || onRightCrack || onDiagonalCrack || isSecondaryCrack) {
          col = (rr < rOut - 0.8 || Math.abs(ly - fissureY) <= 0.55) ? P.moltenCore : P.moltenEmber;
          mat = 'emissive_rune';
        } else if (isLowRim || isUpRim) {
          col = isOuter ? P.blackBronzeEdge : P.blackBronze;
          mat = 'brass';
        } else if (isOuter && !isInner) {
          col = P.obsidianGlaze;
          mat = 'glaze';
          // Silver micro-rivet bands between spires
          if (Math.abs(ly - 2.0) < 0.55 && Math.abs(Math.sin(th * 6.5)) > 0.94) {
            col = P.silver;
            mat = 'forged_metal';
          }
        } else if (isInner) {
          col = P.obsidianFacet;
          mat = 'stone';
        }
        setSafe(g, wx, wy, wz, col, mat);
      }
    }
  }

  // Grounding bolster under back/side crown band recessed strictly inside velvet pillow footprint
  for (let ai = 0; ai <= 80; ai += 1) {
    const th = lerp(thetaMin + 0.14, thetaMax - 0.14, ai / 80);
    const [wx, wy, wz] = toWorld(Math.sin(th) * (R_MID - 0.4), -4.2, Math.cos(th) * (R_MID - 0.4));
    const targetY = Math.min(Math.round(wy), 19);
    for (let y = 13; y <= targetY; y += 1) {
      setSafe(g, wx, y, wz, P.crimsonVelvetDeep, 'silk');
    }
  }

  // 5 Jagged Crown Spires along the unbroken arc (central sovereign spire, flanking lancets, one snapped)
  const spireSpecs = [
    { th: 0.0, h: 31, baseW: 5.2, snapped: false, emberSplit: true },
    { th: -0.68, h: 24, baseW: 4.1, snapped: false, emberSplit: false },
    { th: 0.68, h: 22, baseW: 4.1, snapped: false, emberSplit: true },
    { th: -1.32, h: 17, baseW: 3.4, snapped: false, emberSplit: false },
    { th: 1.24, h: 12, baseW: 3.5, snapped: true, emberSplit: true },
  ];

  for (const sp of spireSpecs) {
    const dirX = Math.sin(sp.th);
    const dirZ = Math.cos(sp.th);
    const tanX = dirZ;
    const tanZ = -dirX;
    for (let h = 0; h <= sp.h; h += 0.65) {
      const k = h / Math.max(1, sp.h);
      const halfW = sp.snapped
        ? sp.baseW * (1 - k * 0.42)
        : sp.baseW * Math.pow(1 - k, 1.15);
      const jagTop = sp.snapped && k > 0.78 ? Math.sin(h * 1.9) * 1.2 : 0;
      const ly = 9.0 + h;
      const flareR = R_MID + Math.pow(k, 1.35) * 3.8; // regal outward flare!
      for (let u = -Math.ceil(halfW); u <= Math.ceil(halfW); u += 0.65) {
        if (sp.snapped && k > 0.85 && u > halfW * 0.2 + jagTop) continue;
        // Lancet gothic piercing inside the tall central spire
        if (!sp.snapped && sp.h >= 24 && h > 5 && h < sp.h * 0.52 && Math.abs(u) < halfW * 0.34) {
          continue;
        }
        const isEdge = Math.abs(u) >= halfW - 1.15;
        const isSpine = Math.abs(u) <= 0.75;
        const thick = isEdge ? 1.7 : 2.1;
        for (let dr = -thick; dr <= thick; dr += 0.7) {
          const rCur = flareR + dr;
          const [wx, wy, wz] = toWorld(dirX * rCur + tanX * u, ly, dirZ * rCur + tanZ * u);
          let col = P.obsidianGlaze;
          let mat = 'glaze';
          if (sp.emberSplit && isSpine && (sp.snapped ? k > 0.45 : (k > 0.08 && k < 0.72))) {
            col = k > 0.4 && sp.snapped ? P.moltenCore : P.moltenEmber;
            mat = 'emissive_rune';
          } else if (isEdge || (sp.snapped && k > 0.82)) {
            col = dr > 0 ? P.blackBronzeEdge : P.blackBronze;
            mat = 'brass';
          } else if (Math.abs(dr) < 0.75) {
            col = P.obsidianFacet;
            mat = 'stone';
          }
          setSafe(g, wx, wy, wz, col, mat);
        }
      }
    }
    // Forged silver claw-pin at spire base
    const [bx, by, bz] = toWorld(dirX * (R_MID + 2.4), 9.5, dirZ * (R_MID + 2.4));
    drawSphere(g, bx, by, bz, 1.4, 1.5, 1.4, P.silverBright, 'forged_metal');
  }

  // Hero front-center (+Z) royal obsidian-and-ember cabochon crest on the brow of the crown
  const [browX, browY, browZ] = toWorld(0, 3.5, R_MID + 3.2);
  drawSphere(g, browX, browY, browZ, 4.1, 5.1, 2.2, P.blackBronzeEdge, 'brass');
  drawFacetedGem(g, browX, browY, browZ + 1.4, 2.5, 3.5, 1.8, 0xc82008, 0xffd058, 'emissive_rune', 0x3a1014, 'glaze');

  // Fallen broken crown tip shard resting cleanly on the front-right crimson velvet cushion
  const shardPts = [
    [cx + 12, 18, cz + 12],
    [cx + 17, 21, cz + 14],
  ];
  drawBeam(g, shardPts[0], shardPts[1], 2.2, 1.1, P.obsidianGlaze, 'glaze');
  drawBeam(g, [cx + 11, 18, cz + 11], [cx + 16, 20, cz + 13], 1.1, 0.85, P.blackBronzeEdge, 'brass');
  // Glowing molten ember fracture seam right on the snapped shard edge
  drawBeam(g, [cx + 10, 18, cz + 12], [cx + 13, 19, cz + 13], 0.9, 0.75, P.moltenEmber, 'emissive_rune');
  setSafe(g, cx + 11, 18, cz + 12, P.moltenCore, 'emissive_rune');
  // Seat shard snugly into cushion
  drawDisc(g, cx + 13, 17, cz + 13, 3.2, P.crimsonVelvetDeep, 'silk');

  return finishQuestRelic(id, g, ctx);
}

/**
 * 2. `qart_sunken_bell_bronze_clapper` (~0.76m W x 0.44m D x 0.56m H, VS = 0.01m)
 * Heavy verdigris-bronze abbey cathedral bell clapper bound in wrought-iron
 * rune bands, emitting cold pale-teal spirit sigils, cradled on mossy abbey stone.
 */
export function buildSunkenBellBronzeClapper(ctx = {}) {
  const id = 'qart_sunken_bell_bronze_clapper';
  const g = makeQuestRelicGrid(84, 62, 54, QUEST_ARTIFACT_VOXEL_SIZE, [
    'stone', 'ashlar', 'foliage', 'soil', 'brass', 'iron', 'forged_metal', 'emissive_rune',
  ]);
  const P = makeQuestPalettes();
  const cx = 42;
  const cz = 27;

  // Stepped gothic mossy abbey stone plinth (y = 0..9, 72 x 40 vox = 0.72m x 0.40m)
  for (let y = 0; y <= 9; y += 1) {
    const hw = y <= 1 ? 36 : y <= 3 ? 34 : y <= 7 ? 32 : 33;
    const hd = y <= 1 ? 20 : y <= 3 ? 18 : y <= 7 ? 16 : 17;
    for (let dz = -hd; dz <= hd; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        // Subtle chamfered corner cuts
        if (Math.abs(dx) + Math.abs(dz) > hw + hd - 4) continue;
        // Carved recessed trefoil lancet panels on front & rear faces (y = 4..6)
        const isRecessZ = y >= 4 && y <= 6 && Math.abs(dz) === hd &&
          ((Math.abs(dx) >= 4 && Math.abs(dx) <= 13) || (Math.abs(dx) >= 18 && Math.abs(dx) <= 26));
        if (isRecessZ) continue;
        const col = y >= 8 ? P.abbeyStoneXZ : (Math.abs(dx) >= hw - 2 ? P.abbeyStoneZY : P.abbeyStoneXY);
        const mat = y <= 1 || y === 8 ? 'stone' : 'ashlar';
        setSafe(g, cx + dx, y, cz + dz, col, mat);
      }
    }
  }

  // Iron plinth corner tie-clamps
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      g.box(cx + sx * 30, 1, cz + sz * 14, cx + sx * 32, 6, cz + sz * 16, P.ironDark, 'iron');
      setSafe(g, cx + sx * 32, 4, cz + sz * 16, P.steel, 'forged_metal');
    }
  }

  // Twin sculpted U-shaped abbey limestone cradle stanchions at x = cx - 19 and cx + 17
  const stanchions = [
    { x: cx - 19, halfW: 3, padY: 22, cupR: 6.5 },
    { x: cx + 15, halfW: 4, padY: 24, cupR: 11.5 },
  ];
  for (const st of stanchions) {
    for (let y = 9; y <= st.padY + 9; y += 1) {
      for (let dz = -15; dz <= 15; dz += 1) {
        const outerLimit = y <= 12 ? 15 : y <= 20 ? 13 : 14;
        if (Math.abs(dz) > outerLimit) continue;
        // Arched gothic underside notch through stanchion waist
        const inArch = y >= 9 && y <= 15 && Math.abs(dz) <= 5 - (y - 9) * 0.65;
        if (inArch) continue;
        // Smooth U-shaped saddle cradle cutout matching the tilted clapper radius
        const cradleDist = Math.hypot(dz, y - (st.padY + 10));
        if (cradleDist < st.cupR) continue;
        if (y > st.padY + 8) continue;
        // Subtle horizontal cornice cap lip at stanchion waist & shoulder
        const isCapLip = y === 12 || y === st.padY + 6;
        for (let dx = -st.halfW - (isCapLip ? 1 : 0); dx <= st.halfW + (isCapLip ? 1 : 0); dx += 1) {
          const isTrim = Math.abs(dx) >= st.halfW && (y === 10 || y === 12 || y === st.padY + 6 || y === st.padY + 7);
          setSafe(
            g,
            st.x + dx,
            y,
            cz + dz,
            isTrim ? P.abbeyDark : (Math.abs(dx) >= st.halfW ? P.abbeyStoneZY : P.abbeyStoneXY),
            isTrim ? 'stone' : 'ashlar'
          );
        }
      }
    }
    // Wrought-iron saddle cushion straps lining the stone cups
    drawConnectedRing3D(
      g,
      st.x,
      st.padY + 10,
      cz,
      st.cupR + 0.3,
      [0, 0, 1],
      [0, -1, 0],
      P.iron,
      'iron',
      1.05,
      { a0: 0.15, a1: Math.PI - 0.15, segs: 28 }
    );
  }

  // Heavy verdigris-bronze abbey cathedral clapper tilted slightly (+8 deg) across cradle
  // x runs from cx - 35 (shackle loop) to cx + 35 (striker tip)
  const clapperAxisY = (lx) => 31.5 + (lx + 19) * 0.105; // matches left stanchion ~31.5, right ~35.1

  const clapperProfileR = (lx) => {
    // lx in [-26 .. +31] relative to cx
    if (lx < -22) return 4.4;                           // neck shackle collar
    if (lx < -17) return lerp(4.6, 5.2, (lx + 22) / 5); // upper collar boss
    if (lx < -11) return lerp(5.2, 4.1, (lx + 17) / 6); // tapered waist
    if (lx < 2) return lerp(4.1, 6.2, (lx + 11) / 13);  // shaft swelling to striker shoulder
    if (lx < 9) return lerp(6.2, 11.4, (lx - 2) / 7);   // dramatic flared striker bulb
    if (lx < 20) return 11.4 + Math.sin(((lx - 9) / 11) * Math.PI) * 1.4; // heavy bell striker ball
    if (lx < 27) return lerp(11.4, 5.4, (lx - 20) / 7); // rounded nose crown
    return lerp(5.4, 2.2, (lx - 27) / 5);               // blunted tip finial lug
  };

  for (let lx = -26; lx <= 31; lx += 0.65) {
    const wyCenter = clapperAxisY(lx);
    const r = clapperProfileR(lx);
    const ir = Math.ceil(r + 0.5);
    const isIronBand =
      (lx >= -19.8 && lx <= -17.0) ||
      (lx >= -4.5 && lx <= -1.2) ||
      (lx >= 8.2 && lx <= 11.6) ||
      (lx >= 18.8 && lx <= 21.6);
    const isStrikePolish = lx >= 13.5 && lx <= 16.8;
    const isSigilGroove =
      (lx >= -10.0 && lx <= -7.2) ||
      (lx >= 2.2 && lx <= 5.0) ||
      (lx >= 12.6 && lx <= 17.8);

    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        const dist = Math.hypot(dy, dz);
        if (dist > r + 0.14) continue;
        // Octagonal fluting along shaft neck for crisp silhouette & baked AO
        const angle = Math.atan2(dy, dz);
        const onShaft = lx > -17 && lx < 3;
        if (onShaft && dist > r - 0.5 && Math.cos(angle * 8) < -0.55) continue;

        let col = P.verdigrisBronze;
        let mat = 'brass';

        if (isIronBand) {
          col = Math.abs(Math.sin(angle * 4)) > 0.88 && dist > r - 0.8 ? P.steel : P.iron;
          mat = col === P.steel ? 'forged_metal' : 'iron';
        } else if (isSigilGroove && dist > r - 1.35) {
          // Cold pale-teal spirit sigil rune bands around shaft & bulbous striker head
          const runeWave = Math.sin(angle * 6 + lx * 1.1);
          const glyphCut = Math.cos(angle * 3 - lx * 0.7);
          if (runeWave > 0.35 || (lx >= 12.6 && lx <= 17.8 && Math.abs(glyphCut) > 0.82 && Math.sin(lx * 1.4) > -0.2)) {
            col = P.spiritTeal;
            mat = 'emissive_rune';
          } else if (isStrikePolish) {
            col = P.rubbedBronze;
            mat = 'brass';
          }
        } else if (isStrikePolish && dist > r - 1.2) {
          col = Math.abs(dy) < 4.5 ? P.bronzeBright : P.rubbedBronze;
          mat = 'brass';
        }
        setSafe(g, cx + lx, wyCenter + dy, cz + dz, col, mat);
      }
    }
  }

  // Heavy forged-iron suspension eye-loop & twisted ring projecting left (-X)
  const loopCx = cx - 31;
  const loopCy = clapperAxisY(-29);
  drawBeam(g, [cx - 25, clapperAxisY(-25), cz], [cx - 27, loopCy, cz], 3.0, 2.8, P.ironDark, 'iron');
  drawConnectedRing3D(g, loopCx, loopCy, cz, 5.2, [1, 0, 0], [0, 1, 0], P.iron, 'iron', 1.25, { segs: 32 });
  // Highlighted steel rivet pin inside shackle neck & boss rivets on iron bands
  drawBeam(g, [cx - 26, loopCy, cz - 3.6], [cx - 26, loopCy, cz + 3.6], 1.15, 1.15, P.steel, 'forged_metal');
  for (const bx of [-18.4, -2.8, 9.9, 20.2]) {
    const by = clapperAxisY(bx);
    const br = clapperProfileR(bx) + 0.15;
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2 + 0.25;
      drawSphere(g, cx + bx, by + Math.sin(a) * br, cz + Math.cos(a) * br, 1.05, 1.05, 1.05, P.steel, 'forged_metal');
    }
  }

  // Right terminal forged cap boss, wrought-iron collar ring & pale-teal diamond sigil crest
  const tipX = cx + 31.5;
  const tipY = clapperAxisY(31.5);
  drawSphere(g, tipX, tipY, cz, 2.9, 2.9, 2.9, P.bronzeDeep, 'brass');
  drawConnectedRing3D(g, tipX + 0.6, tipY, cz, 2.7, [0, 0, 1], [0, 1, 0], P.iron, 'iron', 0.8, { segs: 20 });
  drawFacetedGem(g, tipX + 1.8, tipY, cz, 1.5, 2.2, 2.2, 0x24b4b0, 0xc8fff9, 'emissive_rune');

  // Organic multi-lobe creeping abbey moss drapes spilling across stepped plinth corners & stanchions
  const mossClusters = [
    // Corner drapes stepping down over plinth rims
    [cx - 32, 9, cz + 12, 4.2, 2.4, 3.6], [cx - 34, 7, cz + 14, 3.0, 2.4, 2.8], [cx - 28, 9, cz + 14, 3.2, 1.8, 2.8],
    [cx - 27, 9, cz - 13, 4.6, 2.5, 3.4], [cx - 31, 7, cz - 15, 2.8, 2.6, 2.6],
    [cx + 27, 9, cz + 12, 4.8, 2.6, 3.8], [cx + 31, 7, cz + 14, 3.0, 2.5, 2.8], [cx + 22, 9, cz + 15, 3.0, 1.8, 2.6],
    [cx + 30, 9, cz - 12, 4.2, 2.4, 3.2], [cx + 33, 7, cz - 14, 2.8, 2.4, 2.6],
    // Organic patches climbing stanchion bases & mid-corners
    [cx - 19, 10, cz + 12, 4.0, 2.2, 3.2], [cx - 19, 13, cz + 13, 2.6, 2.6, 2.2],
    [cx + 15, 10, cz - 12, 4.4, 2.4, 3.2], [cx + 15, 14, cz - 13, 2.8, 2.8, 2.2],
    [cx - 19, 23, cz + 12, 2.6, 2.8, 2.2], [cx + 15, 25, cz - 13, 2.8, 2.5, 2.2],
    // Lower ledge cushions anchored into step corners
    [cx - 32, 3, cz + 17, 3.6, 2.0, 2.4], [cx + 28, 3, cz - 17, 4.0, 2.2, 2.6],
  ];
  for (let mi = 0; mi < mossClusters.length; mi += 1) {
    const [mx, my, mz, rx, ry, rz] = mossClusters[mi];
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy += 1) {
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
          // Slight scalloped botanical silhouette rather than smooth discs
          const ang = Math.atan2(dz, dx);
          const sc = 0.85 + Math.sin(ang * 3 + mi * 1.4) * 0.14;
          const d = (dx * dx) / (rx * rx * sc * sc) + (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz * sc * sc);
          if (d <= 0.72 || (d <= 0.94 && dy <= 0 && hash3(mx + dx, my + dy, mz + dz, 73) > 0.30)) {
            const col = dy > 0 ? P.mossBright : (dy === 0 ? P.mossMid : P.mossDark);
            setSafe(g, mx + dx, my + dy, mz + dz, col, 'foliage');
          }
        }
      }
    }
    if (my === 9) {
      drawDisc(g, mx, 8, mz, Math.max(1.8, rx * 0.52), P.silt, 'soil');
    }
  }

  return finishQuestRelic(id, g, ctx);
}

/**
 * 3. `qart_astral_celestial_chronometer` (~0.56m W x 0.56m D x 0.82m H, VS = 0.01m)
 * Miniature gilded-brass Astral Monastery nested 6-connected armillary clockwork
 * sphere enclosing a luminous sapphire star core on a white-limestone base.
 */
export function buildAstralCelestialChronometer(ctx = {}) {
  const id = 'qart_astral_celestial_chronometer';
  const g = makeQuestRelicGrid(64, 86, 64, QUEST_ARTIFACT_VOXEL_SIZE, [
    'ashlar', 'stone', 'brass', 'forged_metal', 'iron', 'glaze', 'glass', 'emissive_rune',
  ]);
  const P = makeQuestPalettes();
  const cx = 32;
  const cz = 32;

  // Stepped circular/octagonal Astral white-limestone observatory base (y = 0..14)
  for (let y = 0; y <= 14; y += 1) {
    const r = y <= 1 ? 23.5 : y <= 3 ? 22.0 : y <= 7 ? 19.5 : y <= 9 ? 20.8 : y <= 12 ? 17.5 : 18.8;
    for (let dz = -24; dz <= 24; dz += 1) {
      for (let dx = -24; dx <= 24; dx += 1) {
        const oct = octagonMetric(dx, dz);
        const rad = Math.hypot(dx, dz);
        const metric = y <= 7 ? oct : rad;
        if (metric <= r + 0.1) {
          const isEdge = metric > r - 1.4;
          let col = y >= 13 ? P.limeXZ : (Math.abs(dx) >= Math.abs(dz) ? P.limeZY : P.limeXY);
          let mat = 'ashlar';
          if (y <= 1) {
            col = P.slateBlue;
            mat = 'stone';
          } else if (y === 8 && isEdge) {
            col = P.brassGilded;
            mat = 'brass';
          } else if (y === 14 && rad > 14.5 && rad < 17.2) {
            // Inlaid lapis azimuth dial ring on limestone terrace
            col = P.lapisGlaze;
            mat = 'glaze';
          } else if (y === 14 && rad >= 17.2) {
            col = P.brassBright;
            mat = 'brass';
          }
          setSafe(g, cx + dx, y, cz + dz, col, mat);
        }
      }
    }
  }

  // 4 cardinal inlaid brass compass pips + glowing sapphire orientation diamonds on base
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2;
    const ux = Math.cos(a);
    const uz = Math.sin(a);
    drawBeam(g, [cx + ux * 11, 14, cz + uz * 11], [cx + ux * 19, 14, cz + uz * 19], 0.9, 0.8, P.brassBright, 'brass');
    drawSphere(g, cx + ux * 19, 11, cz + uz * 19, 1.3, 1.3, 1.3, P.sapphireStar, 'emissive_rune');
    drawSphere(g, cx + ux * 21, 3, cz + uz * 21, 2.0, 2.0, 2.0, P.limeTrim, 'ashlar');
  }

  // Fluted tapering white-limestone drum column (y = 14..26) with inlaid brass collar
  for (let y = 14; y <= 26; y += 1) {
    const t = (y - 14) / 12;
    const r = lerp(11.0, 7.6, t) + (y === 20 ? 1.1 : 0) + (y >= 25 ? 2.4 : 0);
    for (let dz = -13; dz <= 13; dz += 1) {
      for (let dx = -13; dx <= 13; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.12) continue;
        const angle = Math.atan2(dz, dx);
        if (y >= 16 && y <= 23 && y !== 20 && d > r - 0.7 && Math.cos(angle * 8) < -0.5) continue;
        let col = P.limeXY;
        let mat = 'ashlar';
        if (y === 20 || y === 26) {
          col = P.brassGilded;
          mat = 'brass';
        } else if (y === 25) {
          col = P.lapisGlaze;
          mat = 'glaze';
        }
        setSafe(g, cx + dx, y, cz + dz, col, mat);
      }
    }
  }

  // Center of nested armillary sphere
  const sy = 53;

  // Exposed interlocked brass & steel clockwork micro-gears nestled prominently beneath armillary cradle
  const gearCenters = [
    [cx - 4.8, 31.2, cz + 3.2, 5.1, [1, 0, 0], [0, 1, 0], P.brassBright, 'brass'],
    [cx + 4.4, 31.6, cz - 2.6, 4.3, [1, 0, 0], [0, 1, 0], P.silver, 'forged_metal'],
  ];
  for (const [gx, gy, gz, gr, uAx, vAx, gCol, gMat] of gearCenters) {
    drawConnectedRing3D(g, gx, gy, gz, gr, uAx, vAx, gCol, gMat, 0.85, { segs: 26 });
    drawSphere(g, gx, gy, gz, 1.5, 1.5, 1.5, P.iron, 'iron');
    // Radial spokes + teeth around rim
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      const ex = gx + Math.cos(a) * (gr + 1.25);
      const ey = gy + Math.sin(a) * (gr + 1.25);
      drawBeam(g, [gx, gy, gz], [ex, ey, gz], 0.78, 0.78, gCol, gMat);
    }
  }
  // Gear bridge pins into pedestal collar
  drawBeam(g, [cx - 5.5, 26, cz], [cx + 5.5, 26, cz], 1.5, 1.5, P.ironDark, 'iron');
  drawBeam(g, [cx - 4.8, 26, cz + 3.2], [cx - 4.8, 31.2, cz + 3.2], 1.15, 1.05, P.iron, 'iron');
  drawBeam(g, [cx + 4.4, 26, cz - 2.6], [cx + 4.4, 31.6, cz - 2.6], 1.15, 1.05, P.iron, 'iron');

  // Swept gilded-brass meridian cradle arms supporting equator from pedestal (y = 26 -> 53)
  for (const sx of [-1, 1]) {
    const pts = [];
    for (let i = 0; i <= 24; i += 1) {
      const t = i / 24;
      const ang = lerp(-Math.PI * 0.5, 0.0, t);
      pts.push([
        cx + sx * Math.cos(ang) * 23.5,
        sy + Math.sin(ang) * 24.5,
        cz,
      ]);
    }
    strand(g, pts, P.brassGilded, 1.25, 'brass');
    // Ornate lower lyre brace strut connecting arm to pedestal top
    drawBeam(g, [cx + sx * 8, 25, cz], [cx + sx * 19, 36, cz], 1.15, 0.95, P.brassDeep, 'brass');
    // Riveted iron equatorial trunnion bearing cap
    drawSphere(g, cx + sx * 23.5, sy, cz, 2.3, 2.3, 2.3, P.iron, 'iron');
    drawSphere(g, cx + sx * 24.8, sy, cz, 1.2, 1.2, 1.2, P.brassBright, 'brass');
  }

  // Outer 6-connected gilded-brass Meridian Ring (X-Y plane, R = 21.5)
  drawConnectedRing3D(g, cx, sy, cz, 21.5, [1, 0, 0], [0, 1, 0], P.brassGilded, 'brass', 1.15, { segs: 60 });
  // Degree calibration notches along outer meridian ring
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    drawSphere(g, cx + Math.cos(a) * 22.8, sy + Math.sin(a) * 22.8, cz, 0.85, 0.85, 0.95, P.silverBright, 'forged_metal');
  }

  // Horizontal Equator Collar Ring (X-Z plane, R = 20.5)
  drawConnectedRing3D(g, cx, sy, cz, 20.5, [1, 0, 0], [0, 0, 1], P.brassBright, 'brass', 1.05, { segs: 56 });
  // Front (+Z) vernier pointer gear wheel on equator rim
  drawConnectedRing3D(g, cx, sy, cz + 21.2, 3.0, [1, 0, 0], [0, 1, 0], P.silver, 'forged_metal', 0.75, { segs: 20 });
  drawBeam(g, [cx, sy, cz + 20.0], [cx, sy, cz + 22.5], 0.9, 0.9, P.iron, 'iron');

  // Inclined Ecliptic Zodiac Band Ring (tilted ~28 deg around Z, wider brass + lapis glaze inlay)
  const eTilt = 0.49;
  const uEcl = [Math.cos(eTilt), Math.sin(eTilt), 0];
  const vEcl = [0, 0, 1];
  const eclR = 17.5;
  drawConnectedRing3D(g, cx, sy, cz, eclR, uEcl, vEcl, P.brassGilded, 'brass', 1.0, { segs: 52 });
  // Parallel thin lapis zodiac inlay ring offset along normal for rich multi-material read
  const nEcl = [-Math.sin(eTilt), Math.cos(eTilt), 0];
  drawConnectedRing3D(
    g,
    cx + nEcl[0] * 1.15,
    sy + nEcl[1] * 1.15,
    cz,
    eclR - 0.15,
    uEcl,
    vEcl,
    P.lapisGlaze,
    'glaze',
    0.85,
    { segs: 52 }
  );
  drawConnectedRing3D(
    g,
    cx - nEcl[0] * 1.15,
    sy - nEcl[1] * 1.15,
    cz,
    eclR - 0.15,
    uEcl,
    vEcl,
    P.lapisGlaze,
    'glaze',
    0.85,
    { segs: 52 }
  );

  // Inner Colure Ring (passes through N-S polar spindle, rotated 62 deg around Y, R = 13.0, forged silver!)
  const iYaw = 1.08;
  const uIn = [0, 1, 0];
  const vIn = [Math.cos(iYaw), 0, Math.sin(iYaw)];
  drawConnectedRing3D(g, cx, sy, cz, 13.0, uIn, vIn, P.silver, 'forged_metal', 0.95, { segs: 48 });
  // Silver polar bearing collars clasping inner colure ring onto the spindle
  for (const sySign of [-1, 1]) {
    drawSphere(g, cx, sy + sySign * 13.0, cz, 1.55, 1.4, 1.55, P.brassBright, 'brass');
  }

  // Solid polar axis spindle needle linking plinth column -> south pole -> star core -> north pole -> finial
  drawBeam(g, [cx, 25, cz], [cx, 78, cz], 1.1, 0.95, P.silverBright, 'forged_metal');
  // Cross-trunnion braces tying outer, ecliptic, and inner rings into the axis so every ring is 6-connected!
  drawBeam(g, [cx - 21.5, sy, cz], [cx + 21.5, sy, cz], 0.85, 0.85, P.brassDeep, 'brass');
  drawBeam(g, [cx, sy, cz - 20.5], [cx, sy, cz + 20.5], 0.8, 0.8, P.brassDeep, 'brass');

  // Luminous 8-pointed Sapphire Star Core framed inside translucent faceted glass mantle
  drawSphere(g, cx, sy, cz, 5.2, 5.2, 5.2, P.sapphireStar, 'emissive_rune');
  drawFacetedGem(g, cx, sy, cz, 6.2, 6.2, 6.2, 0x2a78e8, 0xcff4ff, 'glass');
  // 6 radiant sharp sapphire crystal rays radiating cardinally from the star core
  const starDirs = [
    [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1],
  ];
  for (const [dx, dy, dz] of starDirs) {
    drawBeam(
      g,
      [cx + dx * 4.2, sy + dy * 4.2, cz + dz * 4.2],
      [cx + dx * 8.6, sy + dy * 8.6, cz + dz * 8.6],
      1.6,
      0.7,
      P.sapphireStar,
      'emissive_rune'
    );
  }
  // Tiny delicate brass equatorial ring clasping the sapphire core
  drawConnectedRing3D(g, cx, sy, cz, 6.6, [1, 0, 0], [0, 0, 1], P.brassBright, 'brass', 0.72, { segs: 28 });

  // Crowning north-pole gilded-brass crescent & star astrolabe apex finial (y = 75..83)
  drawSphere(g, cx, 75.5, cz, 2.5, 2.0, 2.5, P.brassGilded, 'brass');
  drawConnectedRing3D(g, cx, 79.2, cz, 3.0, [1, 0, 0], [0, 1, 0], P.brassBright, 'brass', 0.85, { a0: -Math.PI * 0.85, a1: Math.PI * 0.85, segs: 20 });
  drawBeam(g, [cx, 75.5, cz], [cx, 83.0, cz], 1.1, 0.7, P.brassBright, 'brass');
  drawSphere(g, cx, 80.5, cz, 1.3, 1.3, 1.3, P.sapphireStar, 'emissive_rune');

  return finishQuestRelic(id, g, ctx);
}

export const QUEST_ARTIFACTS_A_BUILDERS = Object.freeze({
  qart_sundered_cinder_crown_shard: buildSunderedCinderCrownShard,
  qart_sunken_bell_bronze_clapper: buildSunkenBellBronzeClapper,
  qart_astral_celestial_chronometer: buildAstralCelestialChronometer,
});
