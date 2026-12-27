/**
 * @file src/content/packs/maritime/shipwrecks_and_sea_stacks/mar_sea_stack_arch_and_tide_shrine.js
 * Wave 11B-3 Maritime Exploration Setpiece 2/4: `mar_sea_stack_arch_and_tide_shrine`
 * (Sea-Stack Arch & Tide Shrine / 海蚀石拱潮汐祭坛)
 *
 * Sculpted at 0.05m micro-voxel pitch (6.40m x 6.00m tall x 4.20m deep):
 * - Wave-carved dark coastal basalt natural sea-arch rising cleanly from dry
 *   barnacle-encrusted pebble shingle with kelp drapes (ZERO static water).
 * - Dramatic unobstructed central arch (`>= 2.00m` clear span x `>= 3.20m` tall)
 *   piercing straight through along the Z axis so sky frames the silhouette.
 * - Stratified hexagonal cliff ribs capped with loam soil, overhanging wind-swept
 *   emerald moss grass crown, and gnarled sea-cliff coastal scrub.
 * - Sturdy timber scramble ladder anchored cleanly up the west stack flank to a
 *   timber lookout landing and rope-posted stone bridge crest.
 * - Weathered sailor memorial cairn stele with crossed driftwood oars, prayer
 *   ribbons, timber belfry A-frame cradling a flared verdigris-brass tide-bell,
 *   and a glowing brass tide-bell lantern (`emissive_rune`) plus base alcove candle.
 *
 * Strict hygiene: zero three imports, canonical semantic materials only, zero static
 * fluids, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mar_sea_stack_arch_and_tide_shrine';
export const VOXEL_SIZE = 0.05;
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const POLITY_ID = 'kingdom_greyharbor_south';

const DIM_X = 136;
const DIM_Y = 128;
const DIM_Z = 92;

// Exactly 12 canonical keys from semantic_material_table.json (zero matte, zero fluids)
export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'sand',
  'soil',
  'foliage',
  'timber',
  'endgrain',
  'iron',
  'brass',
  'fabric',
  'glass',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '海蚀石拱潮汐祭坛',
  nameEn: 'Sea-Stack Arch & Tide Shrine',
  lore: '矗立在干燥鹅卵石滩上的深色玄武岩海蚀石拱，中央拱洞宽敞通透，崖顶覆盖翠绿苔草，西侧架设木质攀爬梯通往海员纪念碑、铜绿潮钟与发出暖光的黄铜潮汐灯笼。',
  category: 'complex',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'coastal_shrine_arch',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  stories: 2,
  hasDormers: false,
  hasChimney: false,
  windowStyle: 'open_sea_arch',
  biomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
  tags: Object.freeze([
    'shipwrecks_and_sea_stacks',
    'sea_stack',
    'coastal_arch',
    'shrine',
    'coastal_saltmarsh_harbor',
    'kingdom_greyharbor_south',
    'maritime',
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_arch_passage',
    role: 'enter',
    portId: 'arch_passage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 2.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 0.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: -2.0 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_arch_shrine_bell',
    role: 'interact',
    portId: 'tide_bell',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.75, y: 4.3, z: 0.45 }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.15, y: 4.3, z: 0.0 }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.85, y: 4.3, z: 0.5 }), yaw: Math.PI * 0.5 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'arch_passage', kind: 'control', socket: 'sock_arch_passage', at: Object.freeze([0.0, 0.2, 0.0]) }),
    Object.freeze({ id: 'tide_bell', kind: 'clue', socket: 'sock_arch_shrine_bell', at: Object.freeze([-0.15, 4.3, 0.0]) }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `span_${entryId}_arch_shingle_passage`,
    minX: -1.1,
    maxX: 1.1,
    minZ: -2.05,
    maxZ: 2.05,
    topY: 0.2,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'sand',
  }),
  Object.freeze({
    id: `span_${entryId}_west_offering_ledge`,
    minX: -2.9,
    maxX: -1.25,
    minZ: -1.5,
    maxZ: 1.5,
    topY: 0.6,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'stone',
  }),
  Object.freeze({
    id: `span_${entryId}_arch_crown_shrine_terrace`,
    minX: -1.6,
    maxX: 1.4,
    minZ: -1.1,
    maxZ: 1.1,
    topY: 4.35,
    bottomY: 3.4,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'foliage',
  }),
  Object.freeze({
    id: `span_${entryId}_east_lookout_shelf`,
    minX: 1.4,
    maxX: 2.75,
    minZ: -0.95,
    maxZ: 0.95,
    topY: 4.1,
    bottomY: 3.2,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'stone',
  }),
]);

function hash3(x, y, z, seed = 83) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evalCol(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

function drawThickBeam(g, p0, p1, r0, r1, colFn, matKey) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const len = Math.hypot(dx, dy, dz);
  const steps = Math.max(2, Math.ceil(len * 2.2));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = p0[0] + dx * t;
    const cy = p0[1] + dy * t;
    const cz = p0[2] + dz * t;
    const r = r0 + (r1 - r0) * t;
    const ir = Math.ceil(r + 0.5);
    for (let oy = -ir; oy <= ir; oy += 1) {
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          if (Math.hypot(ox, oy, oz) <= r + 0.18) {
            const px = Math.round(cx + ox);
            const py = Math.round(cy + oy);
            const pz = Math.round(cz + oz);
            if (g.inBounds(px, py, pz)) {
              g.set(px, py, pz, evalCol(colFn, px, py, pz), matKey);
            }
          }
        }
      }
    }
  }
}

function createPalettes() {
  return {
    basaltWet: paint('ashlar', 0x262d33, { courseH: 5, blockW: 9, mortar: true, variance: 0.12 }),
    basaltMid: paint('ashlar', 0x454e57, { courseH: 6, blockW: 10, mortar: true, variance: 0.13 }),
    basaltSun: paint('ashlar', 0x677078, { courseH: 6, blockW: 10, mortar: true, variance: 0.12 }),
    steleStone: paint('ashlar', 0x9aa0a4, { courseH: 4, blockW: 7, mortar: true, variance: 0.09 }),
    barnacle: paint('ashlar', 0xc4beac, { courseH: 2, blockW: 4, mortar: false, variance: 0.10 }),
    shingleDry: paint('plaster', 0xb3a58c, { plane: 'xz', variance: 0.11 }),
    shingleWet: paint('ashlar', 0x515554, { plane: 'xz', blockW: 5, blockD: 5, mortar: false, variance: 0.12 }),
    soilDark: paint('plaster', 0x4a3b2c, { variance: 0.12 }),
    mossDark: paint('fur', 0x285430, { variance: 0.13 }),
    mossMid: paint('fur', 0x4a7f42, { variance: 0.13 }),
    mossSun: paint('fur', 0x6fa152, { variance: 0.12 }),
    kelp: paint('fur', 0x2f5331, { variance: 0.12 }),
    driftwood: paint('timber', 0x7a6a58, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.12 }),
    oakDark: paint('timber', 0x4c3726, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.11 }),
    oakEnd: paint('endgrain', 0x987b59, { variance: 0.12 }),
    iron: paint('metal', 0x393f47, { variance: 0.10 }),
    brass: paint('metal', 0xcf9f3e, { variance: 0.09 }),
    verdigris: paint('metal', 0x4f8c7d, { variance: 0.12 }),
    ribbonTeal: paint('silk', 0x3f7b84, { variance: 0.10 }),
    ribbonCream: paint('plaster', 0xdcd2bc, { variance: 0.08 }),
    glass: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xaedcd8 : 0x77aba8,
    tideGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xffd268 : 0x72f0dc,
    candleGlow: (x, y, z) => ((x + y) & 1) === 0 ? 0xffcf5a : 0xff9f30,
  };
}

const CX = 68;
const CZ = 46;

function cliffBaseTopAt(x, z) {
  const dx = x - CX;
  const dz = z - CZ;
  // Slightly humped across X arch crown, sloping gently outward at ends
  const archCrown = 84.5 - ((dx - 2) ** 2) * 0.0042;
  const edgeWave = Math.sin(x * 0.13 + z * 0.11) * 2.2 + Math.cos(x * 0.09 - z * 0.14) * 1.8;
  const zSlope = -Math.abs(dz) * 0.08;
  return archCrown + edgeWave + zSlope;
}

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: [...MATERIAL_KEYS],
  });
  const pal = createPalettes();

  // 1. Dry shingle & tidal boulder apron (X: 4..131 = 6.40m, Z: 4..87 = 4.20m)
  for (let z = 4; z <= 87; z += 1) {
    for (let x = 4; x <= 131; x += 1) {
      const nx = (x - 67.5) / 64.0;
      const nz = (z - 45.5) / 42.0;
      const lobe = Math.sin(Math.atan2(nz, nx) * 4.0 + 0.4) * 0.05;
      if (Math.hypot(nx, nz) > 1.0 + lobe) continue;
      // Clean flat thoroughfare path right through central arch (|dx| <= 22)
      const inPath = Math.abs(x - CX) <= 22;
      const bump = Math.sin(x * 0.14) * Math.cos(z * 0.14) * 1.1;
      const topY = Math.round(inPath ? Math.max(2, 3.2 + bump * 0.4) : Math.max(2, 4.4 + bump));
      for (let y = 0; y <= topY; y += 1) {
        const wet = (Math.abs(z - CZ) > 22 || Math.abs(x - CX) > 48) && y <= 2;
        const p = hash3(x >> 1, y, z >> 1, 17);
        let col = pal.shingleDry(x, y, z);
        let mat = 'sand';
        if (wet || p > 0.78) {
          col = wet ? pal.shingleWet(x, y, z) : lerpColorHex(pal.shingleDry(x, y, z), pal.shingleWet(x, y, z), 0.45);
          mat = p > 0.65 ? 'stone' : 'sand';
        }
        g.set(x, y, z, col, mat);
      }
    }
  }
  // Exact grounding rock anchors around perimeter edges
  for (const [ax, az, rx, ry, rz] of [
    [10, 46, 6.2, 5.0, 5.5], [125, 46, 6.2, 5.0, 5.5],
    [68, 9, 6.5, 3.5, 5.2], [68, 82, 6.5, 3.5, 5.2],
  ]) {
    for (let y = 0; y <= Math.ceil(ry); y += 1) {
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
          const px = ax + dx;
          const pz = az + dz;
          if (px < 4 || px > 131 || pz < 4 || pz > 87) continue;
          if ((dx / rx) ** 2 + (dz / rz) ** 2 + (y / ry) ** 2 <= 1.05) {
            g.set(px, y, pz, y <= 3 ? pal.basaltWet(px, y, pz) : pal.basaltMid(px, y, pz), 'stone');
          }
        }
      }
    }
  }

  // 2. Twin Wave-Carved Dark Basalt Sea-Stacks & Natural Spanning Arch (unobstructed >= 2.0m clear span!)
  for (let y = 1; y <= 92; y += 1) {
    for (let z = 12; z <= 80; z += 1) {
      for (let x = 8; x <= 128; x += 1) {
        const dx = x - CX;
        const dz = z - CZ;
        const top = cliffBaseTopAt(x, z);
        if (y > top + 6) continue;

        // Columnar basalt vertical ribs (6-10 vox facets) + gentle wave stratification
        const rib = Math.sin(x * 0.24) * 1.6 + Math.cos(z * 0.26) * 1.5;
        const strata = Math.sin(y * 0.17 + x * 0.03) * 1.4;
        const hNorm = Math.min(1, y / 84);

        // Two battered piers joining into an overhanging sea-bridge above y = 52
        const flareBase = Math.max(0, 1.0 - hNorm * 1.4) * 7.5;
        const bridgeSwell = y > 54 ? Math.sin(Math.min(1, (y - 54) / 28) * Math.PI) * 5.2 : 0.0;
        const westHalfX = 24 + flareBase - hNorm * 3.5;
        const eastHalfX = 21 + flareBase - hNorm * 4.5;
        const stackHalfZ = 20 + flareBase * 0.8 + bridgeSwell;

        const inWest = Math.hypot((dx + 37) / westHalfX, dz / stackHalfZ) <= 1.0 + (rib + strata) * 0.04;
        const inEast = Math.hypot((dx - 39) / eastHalfX, dz / (stackHalfZ * 0.92)) <= 1.0 + (rib - strata) * 0.04;
        const inBridge = y >= 50 && Math.abs(dx) <= 55 && Math.abs(dz) <= (19 + bridgeSwell * 0.5 + rib * 0.65);

        if (!inWest && !inEast && !inBridge) continue;

        // Carve dramatic wide clear central sea-arch along Z (0 blocked cells inside 37x43 vox = 1.85m x 2.15m!)
        const archHalfW = 23.8 + Math.sin((y / 70) * Math.PI * 0.5) * 1.2;
        const archTopY = 70.0;
        const archMetric = (dx / archHalfW) ** 2 + Math.max(0, (y - 30) / (archTopY - 30)) ** 2;
        if (y <= 30 && Math.abs(dx) < archHalfW - 0.5) continue;
        if (y > 30 && archMetric < 1.0 + rib * 0.02) continue;

        // Sculpt rugged overhanging top cap (soil + thick moss turf drape)
        const isSoilLayer = y > top - 3.5 && y <= top - 1.2 && Math.abs(dx) <= 56;
        const overhangTurf = y > top - 1.2 && y <= top + 2.6 + (hash3(x >> 1, 0, z >> 1, 91) > 0.45 ? 1 : 0);

        if (overhangTurf && y > 62) {
          const mVal = hash3(x >> 1, y, z >> 1, 47);
          const col = mVal > 0.65 ? pal.mossSun(x, y, z) : mVal > 0.25 ? pal.mossMid(x, y, z) : pal.mossDark(x, y, z);
          g.set(x, y, z, col, 'foliage');
          // Lush overhanging moss lip + asymmetric trailing cliff vines dropping down arch shoulders
          if (Math.abs(dz) > 15 && hash3(x >> 1, 3, z >> 1, 55) > 0.36) {
            const shoulderExtra = Math.abs(dx) > 18 && Math.abs(dx) < 34 ? 4 : 0;
            const drop = 2 + Math.floor(hash3(x, 7, z, 59) * (5 + shoulderExtra));
            for (let d = 1; d <= drop; d += 1) {
              if (g.inBounds(x, y - d, z)) g.set(x, y - d, z, pal.mossDark(x, y - d, z), 'foliage');
            }
          }
          continue;
        }
        if (isSoilLayer && y > 60) {
          g.set(x, y, z, pal.soilDark(x, y, z), 'soil');
          continue;
        }
        if (y > top - 1.2) continue;

        // Rock shading: wet dark basalt waterline grading up to sunlit sea-cliff gray
        let col;
        let mat = 'stone';
        if (y <= 15) {
          col = lerpColorHex(pal.basaltWet(x, y, z), pal.basaltMid(x, y, z), y / 15);
          // Barnacle & kelp fouling on outer lower flanks
          const isOuter = Math.abs(dz) >= 16 || Math.abs(dx) >= 48 || Math.abs(Math.abs(dx) - archHalfW) <= 3;
          if (isOuter && y >= 2 && y <= 12) {
            const bio = Math.sin(x * 0.22 + y * 0.18) * 0.5 + hash3(x >> 1, y, z >> 1, 61);
            if (bio > 0.85 && y <= 10) {
              col = pal.kelp(x, y, z);
              mat = 'foliage';
            } else if (bio < 0.2 && y >= 4) {
              col = pal.barnacle(x, y, z);
              mat = 'ashlar';
            }
          }
        } else {
          col = lerpColorHex(pal.basaltMid(x, y, z), pal.basaltSun(x, y, z), Math.min(1, (y - 15) / 62));
          if (Math.abs(y % 11) <= 1 && Math.abs(rib) > 0.8) mat = 'ashlar';
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // Sculpt stepped rock-ledge apron on west stack base & tide-worn sea pebbles through arch
  for (let y = 0; y <= 12; y += 1) {
    for (let z = 22; z <= 70; z += 1) {
      for (let x = 14; x <= 42; x += 1) {
        if ((x - 28) ** 2 / 196 + (z - 46) ** 2 / 576 <= 1.0 && y <= 11) {
          g.set(x, y, z, y <= 6 ? pal.basaltWet(x, y, z) : pal.basaltMid(x, y, z), 'stone');
        }
      }
    }
  }
  const steppingStones = [[62, 18, 4.2], [72, 28, 3.8], [64, 42, 4.0], [72, 56, 3.8], [65, 68, 4.2]];
  for (const [sx, sz, sr] of steppingStones) {
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        if (Math.hypot(dx, dz) <= sr) {
          g.box(sx + dx, 2, sz + dz, sx + dx, 4, sz + dz, pal.steleStone, 'ashlar');
        }
      }
    }
  }

  // Base west-arch offering alcove carved & lit with warm candle lantern
  g.clearBox(40, 12, 42, 49, 26, 50);
  g.box(40, 12, 41, 49, 13, 51, pal.steleStone, 'ashlar');
  g.box(42, 14, 44, 45, 19, 47, pal.candleGlow, 'emissive_rune');
  g.box(42, 19, 44, 45, 20, 47, pal.iron, 'iron');
  g.box(43, 20, 45, 44, 24, 46, pal.iron, 'iron');

  // 3. Timber Scramble Ladder ascending front (+Z) west sea-stack face to crown terrace
  const lxBase = 34;
  const lzBase = 71;
  const lzTop = 64;
  // Grounded stone ladder landing pad at y = 0..7
  g.box(lxBase - 8, 0, lzBase - 5, lxBase + 8, 7, lzBase + 4, pal.basaltWet, 'stone');
  // Twin thick stringers (2-vox radius -> survives LOD1 crisply)
  drawThickBeam(g, [lxBase - 5, 5, lzBase], [lxBase - 5, 89, lzTop], 1.25, 1.2, pal.oakDark, 'timber');
  drawThickBeam(g, [lxBase + 5, 5, lzBase], [lxBase + 5, 89, lzTop], 1.25, 1.2, pal.oakDark, 'timber');
  // Solid iron/timber wall tie-brackets every 18 vox into west basalt stack
  for (const ty of [22, 44, 66, 84]) {
    const t = (ty - 5) / 84;
    const cz = lzBase + (lzTop - lzBase) * t;
    drawThickBeam(g, [lxBase - 5, ty, cz], [lxBase - 5, ty, 52], 1.2, 1.2, pal.oakDark, 'timber');
    drawThickBeam(g, [lxBase + 5, ty, cz], [lxBase + 5, ty, 52], 1.2, 1.2, pal.oakDark, 'timber');
  }
  // Sturdy 2-vox rungs spaced every 7 vox
  for (let ry = 12; ry <= 82; ry += 7) {
    const t = (ry - 5) / 84;
    const cz = lzBase + (lzTop - lzBase) * t;
    drawThickBeam(g, [lxBase - 5, ry, cz], [lxBase + 5, ry, cz], 1.0, 1.0, pal.driftwood, 'timber');
  }
  // Timber top landing platform tying ladder cleanly onto mossy arch crown
  g.box(lxBase - 8, 82, 54, lxBase + 8, 85, lzTop + 2, pal.driftwood, 'timber');
  g.box(lxBase - 8, 82, 52, lxBase + 8, 85, 56, pal.oakDark, 'timber');

  // 4. Arch-Crown Shrine Terrace: Sailor Memorial Stele, Crossed Oars & Rope Posts
  const stX = 48;
  const stZ = 42;
  g.box(stX - 6, 82, stZ - 5, stX + 6, 87, stZ + 5, pal.basaltMid, 'stone');
  g.box(stX - 4, 87, stZ - 3, stX + 4, 102, stZ + 3, pal.steleStone, 'ashlar');
  // Tapered gable memorial cap + carved brass anchor crest
  g.box(stX - 3, 102, stZ - 2, stX + 3, 105, stZ + 2, pal.steleStone, 'ashlar');
  g.box(stX - 1, 91, stZ + 3, stX + 1, 98, stZ + 4, pal.brass, 'brass');
  g.box(stX - 3, 96, stZ + 3, stX + 3, 97, stZ + 4, pal.brass, 'brass');
  g.box(stX - 2, 91, stZ + 3, stX + 2, 92, stZ + 4, pal.brass, 'brass');
  // Weathered crossed driftwood oars resting behind memorial
  drawThickBeam(g, [stX - 8, 85, stZ - 4], [stX + 6, 103, stZ - 4], 0.95, 0.95, pal.driftwood, 'timber');
  drawThickBeam(g, [stX + 8, 85, stZ - 4], [stX - 6, 103, stZ - 4], 0.95, 0.95, pal.driftwood, 'timber');
  // Rope-rail timber posts framing crown arch path
  const railPosts = [[52, 57], [68, 57], [84, 57], [52, 34], [68, 34], [84, 34]];
  for (const [px, pz] of railPosts) {
    drawThickBeam(g, [px, 82, pz], [px, 95, pz], 1.15, 1.05, pal.oakDark, 'timber');
    g.box(px - 1, 95, pz - 1, px + 1, 96, pz + 1, pal.brass, 'brass');
  }
  for (let i = 0; i < 2; i += 1) {
    drawThickBeam(g, [railPosts[i][0], 92, 57], [railPosts[i + 1][0], 92, 57], 0.9, 0.9, pal.ribbonCream, 'fabric');
    drawThickBeam(g, [railPosts[i + 3][0], 92, 34], [railPosts[i + 4][0], 92, 34], 0.9, 0.9, pal.ribbonCream, 'fabric');
  }

  // 5. Timber & Iron Tide-Bell A-Frame Belfry + Verdigris Bell + Glowing Brass Lantern (reaches Y = 119 -> 6.00m!)
  const bfX = 76;
  const bfZ = 45;
  g.box(bfX - 8, 80, bfZ - 8, bfX + 8, 87, bfZ + 8, pal.basaltMid, 'stone');
  g.box(bfX - 7, 87, bfZ - 7, bfX + 7, 89, bfZ + 7, pal.steleStone, 'ashlar');
  // Four sturdy leaning belfry timber legs reaching crossbeam at y = 113
  drawThickBeam(g, [bfX - 6, 87, bfZ - 6], [bfX - 4, 113, bfZ], 1.45, 1.25, pal.oakDark, 'timber');
  drawThickBeam(g, [bfX - 6, 87, bfZ + 6], [bfX - 4, 113, bfZ], 1.45, 1.25, pal.oakDark, 'timber');
  drawThickBeam(g, [bfX + 6, 87, bfZ - 6], [bfX + 4, 113, bfZ], 1.45, 1.25, pal.oakDark, 'timber');
  drawThickBeam(g, [bfX + 6, 87, bfZ + 6], [bfX + 4, 113, bfZ], 1.45, 1.25, pal.oakDark, 'timber');
  // Thick top ridge crossbeam & pitched mini shingle rain cap reaching y = 119 (120 * 0.05 = 6.00m!)
  drawThickBeam(g, [bfX - 8, 113, bfZ], [bfX + 8, 113, bfZ], 1.6, 1.6, pal.oakDark, 'timber');
  for (let dy = 0; dy <= 5; dy += 1) {
    const hw = 7 - dy;
    g.box(bfX - 9, 114 + dy, bfZ - hw, bfX + 9, 114 + dy, bfZ + hw, dy === 5 ? pal.brass : pal.driftwood, dy === 5 ? 'brass' : 'timber');
  }
  // Flared verdigris-brass tide-bell suspended firmly from beam down to y = 96
  drawThickBeam(g, [bfX, 113, bfZ], [bfX, 108, bfZ], 1.35, 1.35, pal.iron, 'iron');
  for (let y = 96; y <= 108; y += 1) {
    const t = (108 - y) / 12;
    const r = 2.0 + t * t * 3.8 + (y === 96 ? 0.6 : 0);
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r && (y >= 106 || d >= r - 1.6)) {
          const col = y <= 97 ? pal.brass(bfX + dx, y, bfZ + dz) : pal.verdigris(bfX + dx, y, bfZ + dz);
          g.set(bfX + dx, y, bfZ + dz, col, 'brass');
        }
      }
    }
  }
  // Iron clapper suspended inside bell cavity (anchored to crown)
  drawThickBeam(g, [bfX, 107, bfZ], [bfX, 94, bfZ], 1.0, 1.2, pal.iron, 'iron');
  // Tide-prayer cloth ribbons hanging from side belfry beam (2-vox thick)
  for (let r = 0; r < 11; r += 1) {
    const sway = Math.round(Math.sin(r * 0.45) * 1.4);
    g.box(bfX - 8, 111 - r, bfZ + sway, bfX - 7, 112 - r, bfZ + sway + 1, pal.ribbonTeal, 'fabric');
    g.box(bfX + 7, 110 - r, bfZ - sway, bfX + 8, 111 - r, bfZ - sway + 1, pal.ribbonCream, 'fabric');
  }

  // Projecting forged-iron arm cradling glowing brass tide-bell lantern (+Z seaward face!)
  drawThickBeam(g, [bfX + 4, 109, bfZ + 2], [bfX + 4, 109, bfZ + 12], 1.05, 1.0, pal.iron, 'iron');
  drawThickBeam(g, [bfX + 4, 101, bfZ + 4], [bfX + 4, 108, bfZ + 11], 0.9, 0.9, pal.iron, 'iron');
  const glX = bfX + 4;
  const glZ = bfZ + 12;
  drawThickBeam(g, [glX, 108, glZ], [glX, 104, glZ], 0.95, 0.95, pal.iron, 'iron');
  g.box(glX - 3, 103, glZ - 3, glX + 3, 104, glZ + 3, pal.brass, 'brass');
  g.box(glX - 2, 97, glZ - 2, glX + 2, 102, glZ + 2, pal.glass, 'glass');
  g.box(glX - 1, 98, glZ - 1, glX + 1, 101, glZ + 1, pal.tideGlow, 'emissive_rune');
  for (const [cx, cz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    g.box(glX + cx, 97, glZ + cz, glX + cx, 103, glZ + cz, pal.brass, 'brass');
  }
  g.box(glX - 3, 96, glZ - 3, glX + 3, 97, glZ + 3, pal.brass, 'brass');

  // 6. Gnarled wind-bent coastal sea-shrub perched on the east arch shoulder
  const trX = 104;
  const trZ = 44;
  drawThickBeam(g, [trX, 78, trZ], [trX + 4, 92, trZ - 2], 1.9, 1.2, pal.driftwood, 'timber');
  drawThickBeam(g, [trX + 4, 91, trZ - 2], [trX + 11, 98, trZ + 1], 1.2, 0.9, pal.driftwood, 'timber');
  drawThickBeam(g, [trX + 2, 87, trZ - 1], [trX - 5, 95, trZ - 4], 1.1, 0.9, pal.driftwood, 'timber');
  for (const [cx, cy, cz, rx, ry, rz] of [
    [trX + 11, 99, trZ + 1, 7.5, 4.5, 6.5],
    [trX - 5, 96, trZ - 4, 6.5, 4.0, 5.5],
    [trX + 3, 96, trZ - 2, 6.0, 3.8, 5.8],
  ]) {
    for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy += 1) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
          const d = (dx / rx) ** 2 + (dy / ry) ** 2 + (dz / rz) ** 2;
          if (d <= 0.95 + hash3(cx + dx, cy + dy, cz + dz, 37) * 0.25) {
            const col = dy > 1 ? pal.mossSun(cx + dx, cy + dy, cz + dz) : dy > -1 ? pal.mossMid(cx + dx, cy + dy, cz + dz) : pal.mossDark(cx + dx, cy + dy, cz + dz);
            g.set(cx + dx, cy + dy, cz + dz, col, 'foliage');
          }
        }
      }
    }
  }

  const pruned = g.pruneFloatingVoxels({ policy: 'ground' });
  const lod1Pruned = g.downsample(2).pruneFloatingVoxels({ policy: 'ground' }).pruned;
  g._lastPrunedCount = pruned.pruned;
  g._lastLod1PrunedCount = lod1Pruned;
  return g;
}

export function buildAtomicBuffers(ctx = {}) {
  const g = buildGrid();
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 1.0,
    heightGroundShade: 0.11,
    pivotOrigin: 'feet_bottom_center',
  });
  return {
    buffers: meshed.buffers,
    bounds: meshed.bounds,
    stats: {
      ...meshed.stats,
      prunedFloatingVoxels: g._lastPrunedCount ?? 0,
      lod1PrunedFloatingVoxels: g._lastLod1PrunedCount ?? 0,
    },
    voxelGrid: g,
  };
}

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  const handle = finish(entryId, g, ctx, {
    interactionSockets,
    atomicSpec,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    fluidSources,
    forbidStaticWater: true,
    groundOffsetY: 0,
  });
  handle.stats = Object.freeze({
    ...handle.stats,
    prunedFloatingVoxels: g._lastPrunedCount ?? 0,
    lod1PrunedFloatingVoxels: g._lastLod1PrunedCount ?? 0,
  });
  handle.prunedFloatingVoxels = g._lastPrunedCount ?? 0;
  if (handle.object3D?.userData) {
    handle.object3D.userData.biomeId = BIOME_ID;
    handle.object3D.userData.polityId = POLITY_ID;
    handle.object3D.userData.surfaceSpans = SURFACE_SPANS;
    handle.object3D.userData.fluidContainers = fluidContainers;
    handle.object3D.userData.forbidStaticWater = true;
    handle.object3D.userData.prunedFloatingVoxels = g._lastPrunedCount ?? 0;
  }
  handle.buildAtomicBuffers = () => buildAtomicBuffers(ctx);
  return handle;
}

export function build(idOrCtx = entryId, ctxArg = {}) {
  const ctx = (idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) ? idOrCtx : (ctxArg || {});
  return buildVisual(ctx);
}

export default Object.freeze({
  entryId,
  spec,
  interactionSockets,
  atomicSpec,
  fluidContainers,
  fluidSources,
  SURFACE_SPANS,
  build,
  buildVisual,
  buildAtomicBuffers,
});
