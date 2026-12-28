/**
 * @file src/content/packs/buildings_rural/regional_steppe_nomad/reg_stp_wind_prayer_cairn.js
 * Steppe Nomad Regional Landmark 3/4: `reg_stp_wind_prayer_cairn`
 * (Sacred Steppe Wind Prayer Cairn / 草原祭风敖包石冢)
 *
 * Iconic sacred Steppe stone ovoo landmark (~3.6m x 3.6m x 4.4m tall)
 * sculpted at 0.03125m micro-voxel precision:
 * - Circular wind-swept kora ritual path lined with pale granite slabs, steppe
 *   bunchgrass tufts, and scattered stacked wish-stone miniatures.
 * - Four-tier organic cairn built from shifted individual rounded river cobbles
 *   and cantilevered dark slate ledges with deep recesses and lichen patches.
 * - Central wind-leaning bouquet of peeling white-bark birch prayer poles bound
 *   mid-height with horsehair rope lashings and crowned by a brass solar wheel.
 * - Fluttering wind-swept cobalt, saffron, and cream silk khadag ribbons and
 *   catenary prayer garlands strung between central poles and angled side stakes.
 * - Prominent bleached wild-horse skull crest facing +Z on an offering ledge,
 *   complete with curved equine cranium, nasal bridge, dark eye orbits, maxilla,
 *   and braided honor ribbons.
 * - Four cardinal carved wind-offering stones inlaid with turquoise rune glyphs
 *   and dry bronze offering bowls.
 *
 * Pure JS, zero `three` imports, zero `matte_voxel`, zero static baked fluid voxels.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'reg_stp_wind_prayer_cairn';

const VS = 0.03125;
const DIM_X = 128;
const DIM_Y = 152;
const DIM_Z = 128;
const CX = 60;
const CZ = 64;

const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'tile',
  'plaster',
  'timber',
  'thatch',
  'silk',
  'fabric',
  'foliage',
  'soil',
  'brass',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '草原祭风敖包石冢',
  nameEn: 'Sacred Steppe Wind Prayer Cairn',
  lore: '草原苍穹下的神圣敖包，层叠河卵石与青石板围护白桦长杆束，迎风悬飘钴蓝、藏红与米白丝绸风带，正中石龛供奉漂白野马头骨并环立铭纹祭风石碑。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'neutral_steppe_nomad_khanate',
  stories: 1,
  footprintW: 3.4063,
  footprintD: 3.4375,
  wallHeightM: 2.3,
  totalHeightM: 4.7188,
  roofStyle: 'stacked_ovoo_cairn_prayer_poles',
  massingTopology: 'circular_tiered_cairn_leaning_birch_pole_crown',
  signatureFeature: 'fluttering_silk_wind_ribbons_and_bleached_horse_skull_crest',
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  biomeIds: Object.freeze([
    'steppe_grassland',
    'windscar_prairie',
    'wind_grassland',
    'windward_meadows',
  ]),
  tags: Object.freeze([
    'regional',
    'steppe',
    'nomad',
    'ovoo',
    'cairn',
    'shrine',
    'prayer',
    'landmark',
    'buildings_rural',
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_ovoo_offering',
    role: 'altar',
    position: Object.freeze({ x: 0, y: 1.05, z: 1.2 }),
    normal: Object.freeze({ x: 0, y: 0, z: 1 }),
  }),
]);

export const frontageSpec = Object.freeze({
  frontageWidthM: 3.6,
  depthM: 3.6,
  storeyHeightsM: Object.freeze([4.375]),
  streetNormal: Object.freeze([0, 0, 1]),
  joinEdges: Object.freeze([
    Object.freeze({ side: 'left', type: 'freestanding' }),
    Object.freeze({ side: 'right', type: 'freestanding' }),
    Object.freeze({ side: 'rear', type: 'freestanding' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({ id: 'sock_ovoo_offering', offsetM: Object.freeze([0, 1.05, 1.2]), widthM: 1.0, heightM: 1.2 }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-1.8, -1.8]),
    Object.freeze([1.8, -1.8]),
    Object.freeze([1.8, 1.8]),
    Object.freeze([-1.8, 1.8]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'cairn_base', materialKey: 'stone' }),
    Object.freeze({ zone: 'slate_ledges', materialKey: 'tile' }),
    Object.freeze({ zone: 'birch_poles', materialKey: 'timber' }),
    Object.freeze({ zone: 'wind_ribbons', materialKey: 'silk' }),
  ]),
  fixtureSockets: Object.freeze([]),
  awningClearanceM: 0,
});

function hash2(x, z, seed = 31) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(x, y, z, seed = 53) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evalCol(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

/** 6-connected tapered beam. */
function drawBeam(g, p0, p1, r0, r1, colFn, matKey) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const span = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const steps = Math.max(1, Math.ceil(span * 1.7));
  let prev = null;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = Math.round(p0[0] + dx * t);
    const cy = Math.round(p0[1] + dy * t);
    const cz = Math.round(p0[2] + dz * t);
    const r = r0 + (r1 - r0) * t;
    if (prev && r < 1.2) {
      let [px, py, pz] = prev;
      while (px !== cx || py !== cy || pz !== cz) {
        if (px !== cx) px += Math.sign(cx - px);
        else if (py !== cy) py += Math.sign(cy - py);
        else if (pz !== cz) pz += Math.sign(cz - pz);
        if (g.inBounds(px, py, pz)) g.set(px, py, pz, evalCol(colFn, px, py, pz), matKey);
      }
    }
    if (r <= 0.55) {
      if (g.inBounds(cx, cy, cz)) g.set(cx, cy, cz, evalCol(colFn, cx, cy, cz), matKey);
    } else {
      const ir = Math.ceil(r + 0.3);
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          for (let ox = -ir; ox <= ir; ox += 1) {
            if (Math.hypot(ox, oy, oz) <= r + 0.12 && g.inBounds(cx + ox, cy + oy, cz + oz)) {
              g.set(cx + ox, cy + oy, cz + oz, evalCol(colFn, cx + ox, cy + oy, cz + oz), matKey);
            }
          }
        }
      }
    }
    prev = [cx, cy, cz];
  }
}

/** 6-connected catenary fluttering wind ribbon with optional tapered pennant tail. */
function drawRibbon(g, p0, p1, sag, windZ, widthV, colFn, matKey = 'silk', seed = 0, taperTail = false) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const dist = Math.hypot(dx, dy, dz);
  const steps = Math.max(10, Math.ceil(dist * 2.0));
  let prev = null;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const wave = Math.sin(t * Math.PI * 3.2 + seed) * 2.1 * Math.sin(t * Math.PI);
    const cx = Math.round(p0[0] + dx * t);
    const cy = Math.round(p0[1] + dy * t - Math.sin(t * Math.PI) * sag + wave * 0.65);
    const cz = Math.round(p0[2] + dz * t + Math.sin(t * Math.PI) * windZ + wave * 0.75);
    const curW = taperTail ? Math.max(1, Math.round(widthV * (1 - Math.max(0, t - 0.35) * 1.15))) : widthV;
    if (prev) {
      let [px, py, pz] = prev;
      while (px !== cx || py !== cy || pz !== cz) {
        if (px !== cx) px += Math.sign(cx - px);
        else if (py !== cy) py += Math.sign(cy - py);
        else if (pz !== cz) pz += Math.sign(cz - pz);
        for (let wy = 0; wy < curW; wy += 1) {
          if (g.inBounds(px, py - wy, pz)) {
            g.set(px, py - wy, pz, evalCol(colFn, px, py - wy, pz), matKey);
          }
        }
      }
    }
    for (let wy = 0; wy < curW; wy += 1) {
      if (g.inBounds(cx, cy - wy, cz)) {
        g.set(cx, cy - wy, cz, evalCol(colFn, cx, cy - wy, cz), matKey);
      }
    }
    prev = [cx, cy, cz];
  }
}

/** Draw a weathered rounded river-cobble boulder. */
function drawCobble(g, cx, cy, cz, rx, ry, rz, colFn, matKey, seed) {
  const x0 = Math.max(0, Math.floor(cx - rx - 1));
  const x1 = Math.min(DIM_X - 1, Math.ceil(cx + rx + 1));
  const y0 = Math.max(0, Math.floor(cy - ry - 1));
  const y1 = Math.min(DIM_Y - 1, Math.ceil(cy + ry + 1));
  const z0 = Math.max(0, Math.floor(cz - rz - 1));
  const z1 = Math.min(DIM_Z - 1, Math.ceil(cz + rz + 1));
  for (let y = y0; y <= y1; y += 1) {
    const ny = (y - cy) / Math.max(0.8, ry);
    for (let z = z0; z <= z1; z += 1) {
      const nz = (z - cz) / Math.max(0.8, rz);
      for (let x = x0; x <= x1; x += 1) {
        const nx = (x - cx) / Math.max(0.8, rx);
        const wobble = Math.sin(x * 0.41 + seed) * 0.08 + Math.cos(z * 0.37 - y * 0.31 + seed) * 0.08;
        if (nx * nx + ny * ny + nz * nz + wobble <= 0.96) {
          g.set(x, y, z, evalCol(colFn, x, y, z), matKey);
        }
      }
    }
  }
}

/** Draw a flat cantilevered slate slab. */
function drawSlateSlab(g, cx, y0, y1, cz, rx, rz, colFn) {
  const irx = Math.ceil(rx + 1);
  const irz = Math.ceil(rz + 1);
  for (let y = y0; y <= y1; y += 1) {
    for (let dz = -irz; dz <= irz; dz += 1) {
      for (let dx = -irx; dx <= irx; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const warp = Math.sin(ang * 3 + y * 0.7) * 0.14 + Math.cos(ang * 5 + cx * 0.2) * 0.09;
        const d = Math.hypot(dx / rx, dz / rz) + warp;
        if (d <= 0.98 && g.inBounds(cx + dx, y, cz + dz)) {
          g.set(cx + dx, y, cz + dz, evalCol(colFn, cx + dx, y, cz + dz), 'tile');
        }
      }
    }
  }
}

function createPalettes() {
  return {
    soil: paint('plaster', 0x5c4c38, { plane: 'xz', variance: 0.11 }),
    grass: paint('fur', 0x6b713e, { variance: 0.12 }),
    grassDry: paint('thatch', 0x9b8c4e, { plane: 'xz', courseH: 2, blockW: 4, variance: 0.12 }),
    cobbleLight: paint('ashlar', 0x949085, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.10 }),
    cobbleMid: paint('ashlar', 0x77746c, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.11 }),
    cobbleWarm: paint('ashlar', 0x8a7d6a, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.10 }),
    slateDark: paint('tile', 0x454a52, { plane: 'xz', courseH: 3, blockW: 8, variance: 0.10 }),
    slateMid: paint('tile', 0x5c626a, { plane: 'xz', courseH: 3, blockW: 8, variance: 0.10 }),
    lichen: paint('fur', 0x6d7d4a, { variance: 0.12 }),
    birchBark: (x, y, z) => {
      // Iconic white birch bark with dark horizontal lenticel bands
      const band = ((y + Math.floor(hash2(x >> 1, z >> 1, y >> 2) * 3)) % 9);
      if (band === 0 && hash2(x, z, y) > 0.42) return 0x38322c;
      if (band === 4 && hash2(x, z, y + 5) > 0.65) return 0x685f54;
      return hash2(x >> 1, y >> 1, z) > 0.5 ? 0xe0d8c8 : 0xd0c6b4;
    },
    horseRope: paint('thatch', 0x4b3d30, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.10 }),
    boneBleached: paint('plaster', 0xe2dac6, { plane: 'xy', variance: 0.06 }),
    boneAged: paint('plaster', 0xc7bba2, { plane: 'xy', variance: 0.08 }),
    darkOrbit: () => 0x1e1917,
    cobalt: paint('silk', 0x245aa8, { variance: 0.08 }),
    saffron: paint('silk', 0xd99b26, { variance: 0.08 }),
    creamSilk: paint('silk', 0xe6dcc6, { variance: 0.06 }),
    crimsonRibbon: paint('silk', 0x9b2826, { variance: 0.08 }),
    turquoiseRune: (x, y, z) => (((x + y + z) & 1) === 0 ? 0x38c2b8 : 0x7ef0e6),
    brass: paint('metal', 0xc2953a, { variance: 0.08 }),
    brassDark: paint('metal', 0x896624, { variance: 0.09 }),
  };
}

/** Sculpt a detailed bleached wild-horse skull facing +Z resting on a stone shelf. */
function buildHorseSkull(g, sx, sy, sz, pal) {
  // Base pedestal stone collar so skull seats solidly at sy
  drawSlateSlab(g, sx, sy - 2, sy, sz - 1, 7.2, 8.5, pal.slateDark);

  // Cranium vault (rear upper dome)
  drawCobble(g, sx, sy + 7, sz - 2, 4.8, 4.6, 5.8, pal.boneBleached, 'plaster', 81);
  // Subtle forehead crest ridge
  g.box(sx - 2, sy + 10, sz - 1, sx + 2, sy + 12, sz + 3, pal.boneBleached, 'plaster');

  // Elongated swept equine nasal bridge & snout tapering forward (+Z) and slightly downward
  for (let i = 0; i <= 14; i += 1) {
    const t = i / 14;
    const z = sz + 1 + i;
    const yc = sy + 7.5 - t * 4.8;
    const hw = 4.2 * (1 - t * 0.45);
    const hh = 3.4 * (1 - t * 0.42);
    for (let dy = -Math.ceil(hh); dy <= Math.ceil(hh); dy += 1) {
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx += 1) {
        if ((dx * dx) / (hw * hw) + (dy * dy) / (hh * hh) <= 0.96) {
          const yy = Math.round(yc + dy);
          // Carve recessed nasal cavity hollow at tip
          if (i >= 11 && Math.abs(dx) <= 1.2 && dy >= 0 && dy <= 1.5) continue;
          const col = dy < -hh * 0.4 ? pal.boneAged : pal.boneBleached;
          g.set(sx + dx, yy, z, col(sx + dx, yy, z), 'plaster');
        }
      }
    }
  }
  // Dark interior behind flared nostril opening
  g.box(sx - 1, sy + 3, sz + 10, sx + 1, sy + 5, sz + 12, pal.darkOrbit, 'stone');

  // Zygomatic cheekbones & deep recessed horse eye orbits on left/right
  for (const s of [-1, 1]) {
    g.box(sx + s * 4, sy + 5, sz - 1, sx + s * 6, sy + 8, sz + 2, pal.boneBleached, 'plaster');
    // Dark concave eye socket recess
    g.box(sx + s * 4, sy + 6, sz + 2, sx + s * 5, sy + 8, sz + 4, pal.darkOrbit, 'stone');
    g.box(sx + s * 3, sy + 6, sz + 3, sx + s * 4, sy + 7, sz + 4, pal.darkOrbit, 'stone');
    // Flared orbital brow rim above socket
    g.box(sx + s * 4, sy + 9, sz + 1, sx + s * 6, sy + 9, sz + 4, pal.boneBleached, 'plaster');
    // Sweeping cheek crest curving down to jaw
    drawBeam(g, [sx + s * 4.5, sy + 4.5, sz + 1], [sx + s * 2.5, sy + 1.5, sz + 8], 1.1, 0.9, pal.boneAged, 'plaster');
  }

  // Lower mandible/jaw anchor resting solidly onto slate shelf at sy
  g.box(sx - 3, sy + 1, sz - 3, sx + 3, sy + 4, sz + 5, pal.boneAged, 'plaster');
  g.box(sx - 2, sy + 1, sz + 5, sx + 2, sy + 3, sz + 11, pal.boneAged, 'plaster');
  // Sculpted upper & lower front incisor teeth notches
  for (let tx = -2; tx <= 2; tx += 1) {
    if (Math.abs(tx) === 1) continue;
    g.set(sx + tx, sy + 1, sz + 14, pal.boneBleached(sx + tx, sy + 1, sz + 14), 'plaster');
    g.set(sx + tx, sy + 2, sz + 13, pal.darkOrbit(sx + tx, sy + 2, sz + 13), 'stone');
  }

  // Braided cobalt & saffron silk honor cord knotted around skull brow/cranium
  for (let x = -5; x <= 5; x += 1) {
    const col = Math.abs(x) % 2 === 0 ? pal.cobalt : pal.saffron;
    g.set(sx + x, sy + 10, sz - 2, col(sx + x, sy + 10, sz - 2), 'silk');
    g.set(sx + x, sy + 10, sz - 1, col(sx + x, sy + 10, sz - 1), 'silk');
  }
  drawRibbon(g, [sx - 5, sy + 10, sz - 2], [sx - 12, sy + 3, sz + 2], 4, 2.5, 2, pal.cobalt, 'silk', 1.2);
  drawRibbon(g, [sx + 5, sy + 10, sz - 2], [sx + 13, sy + 4, sz + 3], 3.5, 2.5, 2, pal.saffron, 'silk', 2.4);
}

/** Sculpt a cardinal carved wind-offering stele with recessed rune inlay. */
function buildOfferingStone(g, ox, oz, faceDirX, faceDirZ, pal, seed) {
  const h = 21 + Math.round(hash2(ox, oz, seed) * 6);
  // Wide rooted stone foot
  drawCobble(g, ox, 2, oz, 5.2, 3.2, 5.2, pal.cobbleMid, 'stone', seed);
  // Dressed tapered upright offering stone slab
  const perpX = Math.abs(faceDirZ) > 0 ? 4 : 2;
  const perpZ = Math.abs(faceDirX) > 0 ? 4 : 2;
  for (let y = 0; y <= h; y += 1) {
    const taper = y > h * 0.7 ? Math.floor(((y - h * 0.7) / (h * 0.3)) * 2) : 0;
    const rx = Math.max(1, perpX - (perpX > 2 ? taper : 0));
    const rz = Math.max(1, perpZ - (perpZ > 2 ? taper : 0));
    g.box(ox - rx, y, oz - rz, ox + rx, y, oz + rz, pal.cobbleLight, 'ashlar');
  }
  // Carved wind-spiral rune inlay on outward face
  const rfx = ox + faceDirX * (perpX + 0);
  const rfz = oz + faceDirZ * (perpZ + 0);
  for (let dy = 6; dy <= h - 6; dy += 2) {
    if (g.inBounds(rfx, dy, rfz)) g.set(rfx, dy, rfz, pal.turquoiseRune(rfx, dy, rfz), 'emissive_rune');
  }
  if (Math.abs(faceDirZ) > 0) {
    g.box(rfx - 1, Math.round(h * 0.55), rfz, rfx + 1, Math.round(h * 0.55), rfz, pal.turquoiseRune, 'emissive_rune');
  } else {
    g.box(rfx, Math.round(h * 0.55), rfz - 1, rfx, Math.round(h * 0.55), rfz + 1, pal.turquoiseRune, 'emissive_rune');
  }
  // Tiny dry bronze offering bowl resting beside the stele
  const bx = ox + faceDirX * 6;
  const bz = oz + faceDirZ * 6;
  if (g.inBounds(bx, 2, bz)) {
    drawCobble(g, bx, 1, bz, 3.0, 1.5, 3.0, pal.brassDark, 'brass', seed + 9);
    g.box(bx - 1, 2, bz - 1, bx + 1, 2, bz + 1, pal.brass, 'brass');
    g.clear(bx, 2, bz);
  }
}

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });
  const pal = createPalettes();

  // 1. Sacred circular wind-swept kora ritual apron (r <= 55 => ~3.5m diameter)
  for (let dz = -55; dz <= 55; dz += 1) {
    for (let dx = -55; dx <= 55; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 54.5) continue;
      const px = CX + dx;
      const pz = CZ + dz;
      const h = hash2(dx >> 1, dz >> 1, 13);
      if (r <= 46.5) {
        g.set(px, 0, pz, pal.soil(px, 0, pz), 'soil');
        if (r > 39 && h > 0.72) g.set(px, 0, pz, pal.cobbleMid(px, 0, pz), 'stone');
      } else if (r <= 53.5 + Math.sin(dx * 0.25 + dz * 0.22) * 1.4) {
        g.set(px, 0, pz, h > 0.45 ? pal.grassDry(px, 0, pz) : pal.grass(px, 0, pz), 'foliage');
        if (h > 0.86) {
          g.set(px, 1, pz, pal.grassDry(px, 1, pz), 'foliage');
          if (h > 0.94) g.set(px, 2, pz, pal.grassDry(px, 2, pz), 'foliage');
        }
      }
    }
  }

  // Ring of partially buried pale granite flagstones framing the inner circle
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2 + 0.12;
    const sx = Math.round(CX + Math.cos(a) * 44);
    const sz = Math.round(CZ + Math.sin(a) * 44);
    drawCobble(g, sx, 0.8, sz, 4.5, 1.8, 3.8, pal.cobbleLight, 'stone', 20 + i);
  }

  // 2. Four-tier stacked river-cobble & dark slate ovoo cairn (y = 0..76)
  // Core rock fill so crevices stay deeply shadowed without hollow leaks
  const tiers = [
    { yBase: 0, yTop: 22, rBase: 36, rTop: 28, cobbleR: 6.8, count: 16 },
    { yBase: 19, yTop: 40, rBase: 27, rTop: 21, cobbleR: 5.8, count: 14 },
    { yBase: 37, yTop: 58, rBase: 20, rTop: 14.5, cobbleR: 4.8, count: 12 },
    { yBase: 55, yTop: 72, rBase: 14, rTop: 9.2, cobbleR: 3.9, count: 10 },
  ];

  // Solid tapered rubble core
  for (let y = 0; y <= 70; y += 1) {
    const t = y / 70;
    const rCore = 30 * (1 - t * 0.72);
    const ir = Math.ceil(rCore);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) <= rCore) {
          g.set(CX + dx, y, CZ + dz, pal.slateDark(CX + dx, y, CZ + dz), 'stone');
        }
      }
    }
  }

  // Individual shifted cobbles & cantilevered flat slate ledges wrapping each tier
  for (let ti = 0; ti < tiers.length; ti += 1) {
    const tr = tiers[ti];
    for (let row = 0; row < 3; row += 1) {
      const rt = row / 2.2;
      const y = Math.round(tr.yBase + (tr.yTop - tr.yBase) * rt);
      const rad = tr.rBase + (tr.rTop - tr.rBase) * rt;
      const n = Math.max(8, tr.count - row);
      for (let k = 0; k < n; k += 1) {
        const a = (k / n) * Math.PI * 2 + ti * 0.41 + row * 0.29;
        const jitterR = (hash2(k, row, ti * 11 + 5) - 0.5) * 3.0;
        const bx = Math.round(CX + Math.cos(a) * (rad - 2 + jitterR));
        const bz = Math.round(CZ + Math.sin(a) * (rad - 2 + jitterR));
        const colPick = hash3(bx, y, bz, 77);
        const col = colPick < 0.35 ? pal.cobbleLight : colPick < 0.7 ? pal.cobbleMid : pal.cobbleWarm;
        const ry = tr.cobbleR * (0.62 + hash2(k, ti, 19) * 0.25);
        const rx = tr.cobbleR * (0.85 + hash2(ti, k, 23) * 0.35);
        const rz = tr.cobbleR * (0.82 + hash2(k, row, 29) * 0.32);
        drawCobble(g, bx, y, bz, rx, ry, rz, col, 'stone', k * 13 + ti * 7 + row);
        // Subtle moss/lichen tufts on north-facing ledges
        if (bz < CZ - 4 && hash2(k, row, 91) > 0.65) {
          drawCobble(g, bx, y + ry * 0.85, bz, rx * 0.5, 1.1, rz * 0.5, pal.lichen, 'foliage', k + 40);
        }
      }
    }
    // Flat cantilevered slate collar dividing each tier
    drawSlateSlab(
      g,
      CX,
      tr.yTop - 2,
      tr.yTop,
      CZ,
      tr.rTop + 4.5,
      tr.rTop + 4.0,
      ti % 2 === 0 ? pal.slateMid : pal.slateDark
    );
  }

  // Stacked miniature balanced wish-stone cairns clustered around base
  const miniStacks = [
    [CX - 34, CZ + 24],
    [CX + 32, CZ + 27],
    [CX - 30, CZ - 29],
    [CX + 33, CZ - 24],
  ];
  for (let i = 0; i < miniStacks.length; i += 1) {
    const [mx, mz] = miniStacks[i];
    drawCobble(g, mx, 2, mz, 5.2, 2.5, 4.8, pal.cobbleMid, 'stone', 100 + i);
    drawCobble(g, mx + 0.5, 5.5, mz, 3.8, 1.9, 3.6, pal.cobbleLight, 'stone', 110 + i);
    drawCobble(g, mx, 8.2, mz, 2.4, 1.4, 2.2, pal.cobbleWarm, 'stone', 120 + i);
    drawCobble(g, mx, 10.2, mz, 1.4, 0.9, 1.4, pal.slateMid, 'tile', 130 + i);
  }

  // 3. Central peeling white-bark birch prayer poles leaning into the wind (+X)
  const poleSpecs = [
    { ox: 0, oz: 0, h: 138, lx: 8, lz: 1, r0: 2.3, r1: 1.2 },
    { ox: -4, oz: -3, h: 130, lx: 4, lz: -5, r0: 1.7, r1: 0.9 },
    { ox: 4, oz: -2, h: 126, lx: 12, lz: -4, r0: 1.7, r1: 0.9 },
    { ox: -3, oz: 4, h: 121, lx: 5, lz: 6, r0: 1.6, r1: 0.85 },
    { ox: 4, oz: 4, h: 124, lx: 13, lz: 7, r0: 1.6, r1: 0.85 },
    { ox: -6, oz: 1, h: 112, lx: -2, lz: 2, r0: 1.4, r1: 0.75 },
    { ox: 6, oz: 0, h: 115, lx: 15, lz: 1, r0: 1.4, r1: 0.75 },
    { ox: 0, oz: -6, h: 118, lx: 6, lz: -10, r0: 1.4, r1: 0.75 },
  ];

  const poleTips = [];
  for (const p of poleSpecs) {
    const p0 = [CX + p.ox, 32, CZ + p.oz];
    const p1 = [CX + p.ox + p.lx, p.h, CZ + p.oz + p.lz];
    drawBeam(g, p0, p1, p.r0, p.r1, pal.birchBark, 'timber');
    poleTips.push(p1);
  }

  // Heavy braided horsehair rope lashings cinched tightly around the leaning pole bouquet
  for (const [ly, lr] of [[78, 6.8], [96, 5.8]]) {
    const t = (ly - 32) / 106;
    const lcx = CX + Math.round(t * 8);
    for (let s = 0; s < 24; s += 1) {
      const a0 = (s / 24) * Math.PI * 2;
      const a1 = ((s + 1) / 24) * Math.PI * 2;
      drawBeam(
        g,
        [Math.round(lcx + Math.cos(a0) * lr), ly, Math.round(CZ + Math.sin(a0) * lr)],
        [Math.round(lcx + Math.cos(a1) * lr), ly, Math.round(CZ + Math.sin(a1) * lr)],
        0.75,
        0.75,
        pal.horseRope,
        'thatch'
      );
    }
    // Cross-lash tie directly into central core pole
    drawBeam(g, [lcx - lr, ly, CZ], [lcx + lr, ly, CZ], 0.65, 0.65, pal.horseRope, 'thatch');
    drawBeam(g, [lcx, ly, CZ - lr], [lcx, ly, CZ + lr], 0.65, 0.65, pal.horseRope, 'thatch');
  }

  // Airy open-centered brass solar ring & crescent finial atop central tall birch pole (6-connected!)
  const mainTip = poleTips[0];
  g.box(mainTip[0], mainTip[1] - 1, mainTip[2], mainTip[0], mainTip[1] + 2, mainTip[2], pal.brassDark, 'brass');
  const ringSegs = 20;
  for (let s = 0; s < ringSegs; s += 1) {
    const a0 = (s / ringSegs) * Math.PI * 2;
    const a1 = ((s + 1) / ringSegs) * Math.PI * 2;
    drawBeam(
      g,
      [Math.round(mainTip[0] + Math.cos(a0) * 4.2), Math.round(mainTip[1] + 5.5 + Math.sin(a0) * 4.2), mainTip[2]],
      [Math.round(mainTip[0] + Math.cos(a1) * 4.2), Math.round(mainTip[1] + 5.5 + Math.sin(a1) * 4.2), mainTip[2]],
      0.55,
      0.55,
      pal.brass,
      'brass'
    );
  }
  // Upper needle flame spear welded cleanly onto top of solar ring
  g.box(mainTip[0], mainTip[1] + 9, mainTip[2], mainTip[0], mainTip[1] + 12, mainTip[2], pal.brass, 'brass');
  drawBeam(g, [mainTip[0] - 4, mainTip[1] + 5, mainTip[2]], [mainTip[0] + 4, mainTip[1] + 5, mainTip[2]], 0.55, 0.55, pal.brass, 'brass');

  // 4. Outer angled anchor stakes grounded cleanly around the cairn apron
  const anchorStakes = [
    [CX - 34, CZ + 8, CX - 41, 46, CZ + 10],
    [CX + 35, CZ + 6, CX + 43, 48, CZ + 8],
    [CX + 8, CZ - 34, CX + 13, 45, CZ - 41],
    [CX - 22, CZ - 29, CX - 29, 43, CZ - 37],
  ];
  const stakeTips = [];
  for (const [bx, bz, tx, ty, tz] of anchorStakes) {
    drawCobble(g, bx, 2, bz, 4.5, 3.0, 4.5, pal.cobbleMid, 'stone', bx + bz);
    drawBeam(g, [bx, 0, bz], [tx, ty, tz], 1.4, 0.85, pal.birchBark, 'timber');
    g.box(tx - 1, ty - 1, tz - 1, tx + 1, ty, tz + 1, pal.horseRope, 'thatch');
    stakeTips.push([tx, ty, tz]);
  }

  // 5. Dramatic fluttering cobalt, saffron, cream, and crimson silk wind-ribbons
  // Catenary garlands strung from central poles down to outer anchor stakes
  drawRibbon(g, [CX + 4, 118, CZ + 2], stakeTips[1], 16, 4.5, 3, pal.cobalt, 'silk', 0.4);
  drawRibbon(g, [CX + 3, 108, CZ + 3], stakeTips[1], 14, 3.5, 3, pal.saffron, 'silk', 1.3);
  drawRibbon(g, [CX - 2, 114, CZ + 2], stakeTips[0], 18, 4.0, 3, pal.creamSilk, 'silk', 2.2);
  drawRibbon(g, [CX - 3, 104, CZ + 1], stakeTips[0], 15, 3.0, 3, pal.cobalt, 'silk', 0.9);
  drawRibbon(g, [CX + 2, 112, CZ - 3], stakeTips[2], 15, -3.5, 3, pal.saffron, 'silk', 1.8);
  drawRibbon(g, [CX - 3, 106, CZ - 3], stakeTips[3], 17, -3.0, 3, pal.creamSilk, 'silk', 3.0);

  // Free-streaming long tapered wind-flags flying dynamically toward +X from the tall birch tips
  const windFlags = [
    { start: [CX + 7, 134, CZ + 1], end: [CX + 52, 125, CZ + 11], sag: 5, wz: 5, w: 4, col: pal.cobalt, s: 0.2 },
    { start: [CX + 10, 124, CZ - 2], end: [CX + 50, 113, CZ + 5], sag: 6, wz: 4, w: 4, col: pal.saffron, s: 1.5 },
    { start: [CX + 11, 121, CZ + 6], end: [CX + 48, 111, CZ + 16], sag: 5, wz: 5, w: 3, col: pal.creamSilk, s: 2.7 },
    { start: [CX + 6, 114, CZ - 6], end: [CX + 44, 103, CZ - 2], sag: 6, wz: 3, w: 3, col: pal.crimsonRibbon, s: 0.8 },
    { start: [CX + 5, 100, CZ + 4], end: [CX + 40, 91, CZ + 14], sag: 5, wz: 4, w: 3, col: pal.cobalt, s: 1.9 },
  ];
  for (const f of windFlags) {
    drawRibbon(g, f.start, f.end, f.sag, f.wz, f.w, f.col, 'silk', f.s, true);
  }

  // Tightly knotted prayer-scarf khadags anchored directly onto rope rings & birch poles
  drawRibbon(g, [CX - 3, 78, CZ + 4], [CX - 22, 54, CZ + 18], 5, 4, 2, pal.cobalt, 'silk', 0.6);
  drawRibbon(g, [CX + 7, 78, CZ + 4], [CX + 23, 52, CZ + 19], 5, 4, 2, pal.saffron, 'silk', 1.4);
  drawRibbon(g, [CX + 4, 96, CZ + 5], [CX + 19, 76, CZ + 15], 4, 3, 2, pal.creamSilk, 'silk', 2.6);

  // 6. Prominent bleached wild-horse skull crest facing +Z on stone offering shelf
  buildHorseSkull(g, CX, 59, CZ + 17, pal);

  // 7. Four cardinal carved wind-offering stones & dry bronze offering bowls
  buildOfferingStone(g, CX, CZ + 46, 0, 1, pal, 41);
  buildOfferingStone(g, CX, CZ - 46, 0, -1, pal, 42);
  buildOfferingStone(g, CX - 46, CZ, -1, 0, pal, 43);
  buildOfferingStone(g, CX + 46, CZ, 1, 0, pal, 44);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

export function buildAtomicBuffers(ctx = {}) {
  const g = buildGrid();
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 1.0,
    heightGroundShade: 0.09,
    pivotOrigin: 'feet_bottom_center',
  });
  return {
    buffers: meshed.buffers,
    bounds: meshed.bounds,
    stats: meshed.stats,
    voxelGrid: g,
  };
}

export function build(idOrCtx = entryId, ctxArg = {}) {
  const ctx = (idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) ? idOrCtx : (ctxArg || {});
  const g = buildGrid();
  const handle = finish(entryId, g, ctx, {
    frontageSpec,
    interactionSockets,
    groundOffsetY: 0,
  });
  handle.object3D.userData.frontageSpec = frontageSpec;
  handle.buildAtomicBuffers = () => buildAtomicBuffers(ctx);
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  frontageSpec,
  interactionSockets,
  build,
  buildVisual,
  buildAtomicBuffers,
});
