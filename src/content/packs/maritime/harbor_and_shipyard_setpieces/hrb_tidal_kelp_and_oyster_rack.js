/**
 * @file src/content/packs/maritime/harbor_and_shipyard_setpieces/hrb_tidal_kelp_and_oyster_rack.js
 * Wave 9C-1 Maritime Setpiece 4/4: `hrb_tidal_kelp_and_oyster_rack`
 * (Tidal Kelp & Oyster Rack / 潮间带海带晒架与牡蛎笼架)
 *
 * Sculpted at 0.04m micro-voxel pitch (~4.4m x 2.6m x 2.6m):
 * - Organic intertidal shingle, shell-sand, damp barnacle boulders, and mossy skirt pad
 *   anchoring every trestle foot solidly at y = 0 (zero static water voxels).
 * - Twin-bay saltwater-weathered oak & segmented bamboo A-frame drying racks with
 *   rope-lashed cross joints and diagonal sway braces.
 * - Hanging slatted oak-and-iron oyster cages cradling bumpy violet-grey & nacre oyster
 *   shell clusters suspended from thick 2-vox rope hangers.
 * - Lush draped emerald sea-kelp ribbons (deep sea-pine -> emerald -> sunlit lime-jade)
 *   cascading heavily off the upper bamboo rails.
 * - Coiled hemp fishing nets with cork & sea-green glazed floats, 3 woven wicker catch
 *   baskets (silver fish, oyster harvest, coiled gear), leaning clam rake, and a compact
 *   clinker-planked overturned work dinghy resting on notched oak cradle sawhorses.
 *
 * Pure JS, zero `three` imports, zero `matte_voxel`, zero static fluids.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'hrb_tidal_kelp_and_oyster_rack';
export const VOXEL_SIZE = 0.04;

const DIM_X = 122;
const DIM_Y = 74;
const DIM_Z = 78;

// Exactly 12 canonical keys from semantic_material_table.json (zero matte_voxel, zero fluids)
const MATERIAL_KEYS = Object.freeze([
  'timber',
  'endgrain',
  'thatch',
  'foliage',
  'stone',
  'ashlar',
  'sand',
  'iron',
  'brass',
  'fabric',
  'glaze',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '潮间带海带晒架与牡蛎笼架',
  nameEn: 'Tidal Kelp and Oyster Rack',
  lore: '沿海潮间带渔民搭设的橡木与竹竿双跨晾晒架，挂满翠绿海带与装满贝壳的木铁牡蛎笼，旁边堆放盘卷渔网、釉绿浮球、编织渔获筐与倒扣在木马架上的小艇。',
  category: 'complex',
  baseClass: 'PlaceableInteriorFurnishingBase',
  functionalSlotType: 'decor',
  footprintW: 4,
  footprintD: 3,
  polityId: 'kingdom_greyharbor_south',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  biomeIds: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_harbor']),
  tags: Object.freeze([
    'harbor_and_shipyard_setpieces',
    'kelp_rack',
    'oyster_cage',
    'fishing_net',
    'dinghy_cradle',
    'coastal_harbor',
    'coastal_saltmarsh_harbor',
    'kingdom_greyharbor_south',
    'maritime',
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_kelp_harvest_rack',
    role: 'harvest',
    portId: 'oyster_cages',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.9, y: 0.1, z: 1.3 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.9, y: 0.1, z: 0.65 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.9, y: 0.1, z: 1.35 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_dinghy_repair',
    role: 'craft',
    portId: 'dinghy_cradle',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.15, y: 0.1, z: 1.35 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.15, y: 0.1, z: 0.75 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.15, y: 0.1, z: 1.4 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'oyster_cages', kind: 'control', socket: 'sock_kelp_harvest_rack', at: Object.freeze([-0.9, 0.1, 0.65]) }),
    Object.freeze({ id: 'dinghy_cradle', kind: 'control', socket: 'sock_dinghy_repair', at: Object.freeze([1.15, 0.1, 0.75]) }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

function evalCol(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

function hash2(a, b, seed = 67) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function drawBeam(g, p0, p1, r0, r1, colFn, matKey) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const len = Math.hypot(dx, dy, dz);
  const steps = Math.max(2, Math.ceil(len * 2.1));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = p0[0] + dx * t;
    const cy = p0[1] + dy * t;
    const cz = p0[2] + dz * t;
    const r = r0 + (r1 - r0) * t;
    const ir = Math.ceil(r + 0.45);
    for (let oy = -ir; oy <= ir; oy += 1) {
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          if (Math.hypot(ox, oy, oz) <= r + 0.2) {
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

function drawBambooRail(g, x0, x1, y, z, radius, pBamboo, pNode) {
  for (let x = x0; x <= x1; x += 1) {
    const isNode = ((x - x0) % 10 === 0);
    const r = radius + (isNode ? 0.35 : 0);
    g.ellipsoid(x, y, z, 0.7, r, r, isNode ? pNode : pBamboo, 'thatch');
  }
}

function drawOysterCage(g, cx, z, yTop, yBot, w, d, pal) {
  const x0 = cx - Math.floor(w * 0.5);
  const x1 = cx + Math.floor(w * 0.5);
  const z0 = z - Math.floor(d * 0.5);
  const z1 = z + Math.floor(d * 0.5);
  // Twin thick 2-vox rope hangers anchored directly up into bamboo rail (yTop..yRail)
  drawBeam(g, [x0 + 2, yTop + 12, z], [x0 + 2, yTop, z], 1.0, 1.0, pal.rope, 'thatch');
  drawBeam(g, [x1 - 2, yTop + 12, z], [x1 - 2, yTop, z], 1.0, 1.0, pal.rope, 'thatch');
  // Bottom and top wooden slatted frames
  g.box(x0, yBot, z0, x1, yBot + 1, z1, pal.oakDark, 'timber');
  g.box(x0, yTop, z0, x1, yTop + 1, z1, pal.oakMid, 'timber');
  // 4 corner posts + iron mid wire-hoop bands (>= 2 vox thick!)
  for (const px of [x0, x1]) {
    for (const pz of [z0, z1]) {
      g.box(px - (px === x1 ? 1 : 0), yBot, pz - (pz === z1 ? 1 : 0), px + (px === x0 ? 1 : 0), yTop + 1, pz + (pz === z0 ? 1 : 0), pal.oakDark, 'timber');
    }
  }
  const midY = Math.round((yBot + yTop) * 0.5);
  g.box(x0, midY, z0, x1, midY + 1, z0 + 1, pal.iron, 'iron');
  g.box(x0, midY, z1 - 1, x1, midY + 1, z1, pal.iron, 'iron');
  g.box(x0, midY, z0, x0 + 1, midY + 1, z1, pal.iron, 'iron');
  g.box(x1 - 1, midY, z0, x1, midY + 1, z1, pal.iron, 'iron');
  // Bumpy violet-grey & glossy nacre oyster shell mounds piled inside each tier
  for (const base of [yBot + 2, midY + 2]) {
    for (let ox = x0 + 2; ox <= x1 - 2; ox += 2) {
      for (let oz = z0 + 1; oz <= z1 - 1; oz += 2) {
        const h = hash2(ox, oz + base, 17);
        if (h > 0.25) {
          g.box(ox, base, oz, ox + 1, base + (h > 0.65 ? 2 : 1), oz + 1, h > 0.72 ? pal.nacre : pal.oysterShell, h > 0.72 ? 'glaze' : 'ashlar');
        }
      }
    }
  }
}

function drawWickerBasket(g, cx, cz, y0, rBase, h, fillType, pal) {
  for (let y = y0; y <= y0 + h; y += 1) {
    const t = (y - y0) / h;
    const r = rBase + t * 1.4;
    const isRim = y >= y0 + h - 1;
    const isWeaveBand = (y - y0) % 3 === 0;
    for (let dz = -Math.ceil(r + 1); dz <= Math.ceil(r + 1); dz += 1) {
      for (let dx = -Math.ceil(r + 1); dx <= Math.ceil(r + 1); dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + 0.15 && (y <= y0 + 2 || d >= r - 1.6)) {
          g.set(cx + dx, y, cz + dz, isRim ? pal.ropeDark(cx + dx, y, cz + dz) : (isWeaveBand ? pal.bambooNode(cx + dx, y, cz + dz) : pal.wicker(cx + dx, y, cz + dz)), 'thatch');
        }
      }
    }
  }
  // Twin braided ear handles
  for (const s of [-1, 1]) {
    g.box(cx + s * Math.round(rBase + 1.2) - 1, y0 + h - 1, cz - 1, cx + s * Math.round(rBase + 1.2) + 1, y0 + h + 2, cz + 1, pal.ropeDark, 'thatch');
  }
  // Fill contents
  if (fillType === 'oysters') {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= rBase) {
          const top = y0 + h + Math.round((1 - d / (rBase + 1)) * 2.5);
          const n = hash2(cx + dx, cz + dz, 311);
          g.box(cx + dx, y0 + 3, cz + dz, cx + dx, top, cz + dz, n > 0.72 ? pal.nacre : (n > 0.3 ? pal.oysterShell : pal.stoneWet), n > 0.72 ? 'glaze' : (n > 0.3 ? 'ashlar' : 'stone'));
        }
      }
    }
  } else if (fillType === 'fish') {
    g.ellipsoid(cx, y0 + h - 1, cz, rBase, 2.2, rBase, pal.stoneWet, 'stone');
    for (let k = -2; k <= 2; k += 2) {
      g.box(cx - 4, y0 + h, cz + k, cx + 3, y0 + h + 1, cz + k + 1, pal.fishSilver, 'glaze');
      g.set(cx + 4, y0 + h, cz + k, pal.nacre(cx, y0 + h, cz), 'ashlar');
    }
  } else {
    // Kelp bundle stuffed inside basket
    g.ellipsoid(cx, y0 + h, cz, rBase + 0.5, 3.0, rBase + 0.5, pal.kelpMid, 'foliage');
    g.box(cx - 2, y0 + h + 1, cz - 2, cx + 2, y0 + h + 3, cz + 2, pal.kelpBright, 'foliage');
  }
}

function createPalettes() {
  return {
    sandWet: paint('plaster', 0x9b8f74, { plane: 'xz', variance: 0.12 }),
    sandDry: paint('plaster', 0xc2b596, { plane: 'xz', variance: 0.11 }),
    stoneWet: paint('ashlar', 0x454d52, { courseH: 3, blockW: 6, variance: 0.13 }),
    oysterShell: paint('ashlar', 0x89848f, { courseH: 2, blockW: 4, variance: 0.13 }),
    barnacle: paint('ashlar', 0xc5bfb0, { courseH: 2, blockW: 4, variance: 0.10 }),
    nacre: paint('glaze', 0xd5dfe3, { variance: 0.08 }),
    fishSilver: paint('glaze', 0x8fa9b8, { variance: 0.10 }),
    glassFloat: paint('glaze', 0x5ea894, { variance: 0.09 }),
    oakWet: paint('timber', 0x352b22, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.11 }),
    oakDark: paint('timber', 0x4b3826, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.12 }),
    oakMid: paint('timber', 0x6f5136, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.12 }),
    dinghyTeal: paint('silk', 0x3f6e6e, { variance: 0.09 }),
    dinghyOak: paint('timber', 0x7e5a3b, { plane: 'xy', plankW: 2, plankLen: 18, variance: 0.12 }),
    endgrain: paint('endgrain', 0xb89362, { variance: 0.09 }),
    bamboo: paint('thatch', 0xb49f5d, { plane: 'xz', courseH: 2, blockW: 6, variance: 0.10 }),
    bambooNode: paint('thatch', 0x7f6f3b, { variance: 0.09 }),
    wicker: paint('thatch', 0xa6844b, { variance: 0.12 }),
    rope: paint('thatch', 0xbda16f, { variance: 0.11 }),
    ropeDark: paint('thatch', 0x8a7046, { variance: 0.10 }),
    netGreen: paint('silk', 0x4d5e48, { variance: 0.12 }),
    kelpDark: paint('fur', 0x1e4c35, { variance: 0.12 }),
    kelpMid: paint('fur', 0x2f7d4e, { variance: 0.12 }),
    kelpBright: paint('fur', 0x5aa665, { variance: 0.11 }),
    iron: paint('metal', 0x30353b, { variance: 0.10 }),
    brass: paint('metal', 0xcfa03e, { variance: 0.09 }),
    lampCore: (x, y, z) => ((y & 1) === 0 ? 0xffd15c : 0xffe69c),
  };
}

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: [...MATERIAL_KEYS],
  });
  const pal = createPalettes();

  // 1. Organic intertidal shingle, shell-sand & barnacle boulder pad (~110 x 65 vox = 4.4m x 2.6m)
  // X = 6..115, Z = 6..70, grounded cleanly at y = 0..2
  for (let z = 6; z <= 70; z += 1) {
    for (let x = 6; x <= 115; x += 1) {
      const nx = (x - 60.5) / 54.5;
      const nz = (z - 38.0) / 32.0;
      const edgeNoise = (Math.sin(x * 0.14) * Math.cos(z * 0.16) * 0.12) + (hash2(x >> 2, z >> 2, 13) - 0.5) * 0.14;
      const d = Math.hypot(nx, nz * 1.05) + edgeNoise;
      // Keep generous footprint at cardinal extremes for exact ~4.4m x 2.6m dimensions
      const isCornerPad = Math.abs(nx) < 0.88 && Math.abs(nz) < 0.82;
      if (d <= 1.02 || isCornerPad) {
        const isHigh = d < 0.65;
        const sandCol = isHigh ? pal.sandDry(x, 1, z) : pal.sandWet(x, 1, z);
        g.set(x, 0, z, pal.sandWet(x, 0, z), 'sand');
        g.set(x, 1, z, sandCol, 'sand');
        if (d < 0.55 && hash2(x >> 1, z >> 1, 23) > 0.62) {
          g.set(x, 2, z, pal.sandDry(x, 2, z), 'sand');
        }
      }
    }
  }
  // Exact edge tidal anchor boulders guaranteeing crisp ~4.4m x 2.6m grounding
  const boulderSpecs = [
    [10, 12, 4.5, 3.8, 4.0],
    [110, 14, 4.2, 3.6, 3.8],
    [12, 65, 4.4, 3.5, 3.8],
    [109, 64, 4.0, 3.2, 3.6],
    [60, 8, 5.0, 3.8, 3.2],
    [60, 69, 4.2, 2.8, 2.6],
  ];
  for (const [bx, bz, rx, ry, rz] of boulderSpecs) {
    g.ellipsoid(bx, 1, bz, rx, ry, rz, pal.stoneWet, 'stone');
    g.box(bx - 2, 0, bz - 2, bx + 2, 1, bz + 2, pal.stoneWet, 'stone');
    // Barnacle cap & moss tufts
    g.ellipsoid(bx - 1, Math.round(ry), bz, rx * 0.45, 0.9, rz * 0.45, pal.barnacle, 'ashlar');
    g.box(bx + 1, 1, bz + 1, bx + 2, 2, bz + 2, pal.kelpDark, 'foliage');
  }

  // 2. Twin-bay timber & bamboo A-frame drying racks (X = 14..94, Z = 18..42, top y = 64 -> 2.56m!)
  const trestleXs = [16, 54, 92];
  const railZBack = 21;
  const railZFront = 39;
  const apexZ = 30;
  const topY = 62;

  for (let i = 0; i < trestleXs.length; i += 1) {
    const tx = trestleXs[i];
    // Stout A-frame oak legs planted down at y = 0..2 with damp saltwater darkening
    drawBeam(g, [tx, 0, railZBack - 4], [tx, topY, apexZ], 1.55, 1.35, (x, y, z) => (y < 14 ? pal.oakWet(x, y, z) : pal.oakDark(x, y, z)), 'timber');
    drawBeam(g, [tx, 0, railZFront + 4], [tx, topY, apexZ], 1.55, 1.35, (x, y, z) => (y < 14 ? pal.oakWet(x, y, z) : pal.oakDark(x, y, z)), 'timber');
    // Mid cross-tie ledger & rope lashing collar at apex
    drawBeam(g, [tx, 34, railZBack], [tx, 34, railZFront], 1.3, 1.3, pal.oakMid, 'timber');
    g.box(tx - 2, topY - 2, apexZ - 2, tx + 2, topY + 2, apexZ + 2, pal.rope, 'thatch');
    g.box(tx - 2, 32, railZBack - 1, tx + 2, 36, railZBack + 1, pal.ropeDark, 'thatch');
    g.box(tx - 2, 32, railZFront - 1, tx + 2, 36, railZFront + 1, pal.ropeDark, 'thatch');
  }
  // Longitudinal bamboo drying poles spanning both bays
  drawBambooRail(g, 11, 98, topY, apexZ, 1.5, pal.bamboo, pal.bambooNode);
  drawBambooRail(g, 12, 96, 48, railZBack + 4, 1.3, pal.bamboo, pal.bambooNode);
  drawBambooRail(g, 12, 96, 48, railZFront - 4, 1.3, pal.bamboo, pal.bambooNode);
  drawBambooRail(g, 14, 94, 34, railZBack + 2, 1.25, pal.bamboo, pal.bambooNode);
  drawBambooRail(g, 14, 94, 34, railZFront - 2, 1.25, pal.bamboo, pal.bambooNode);
  // Diagonal oak sway braces connecting center trestle to lower rails
  drawBeam(g, [54, 12, apexZ], [36, 34, railZBack + 2], 1.15, 1.15, pal.oakMid, 'timber');
  drawBeam(g, [54, 12, apexZ], [72, 34, railZBack + 2], 1.15, 1.15, pal.oakMid, 'timber');
  // Bright cut endgrain on protruding cross-pole ends
  g.box(10, topY - 1, apexZ - 1, 11, topY + 1, apexZ + 1, pal.endgrain, 'endgrain');
  g.box(98, topY - 1, apexZ - 1, 99, topY + 1, apexZ + 1, pal.endgrain, 'endgrain');

  // 3. Lush draped emerald sea-kelp ribbons hung heavily over top & front rails (>= 2 vox thick!)
  const kelpClusters = [
    { x: 24, z: apexZ, yTop: topY, len: 36, w: 4, phase: 0.4 },
    { x: 32, z: apexZ, yTop: topY, len: 42, w: 4, phase: 1.5 },
    { x: 42, z: apexZ, yTop: topY, len: 32, w: 3, phase: 2.3 },
    { x: 64, z: apexZ, yTop: topY, len: 38, w: 4, phase: 0.9 },
    { x: 74, z: apexZ, yTop: topY, len: 44, w: 4, phase: 2.1 },
    { x: 84, z: apexZ, yTop: topY, len: 34, w: 3, phase: 3.1 },
    { x: 28, z: railZFront - 4, yTop: 48, len: 28, w: 3, phase: 1.1 },
    { x: 70, z: railZFront - 4, yTop: 48, len: 30, w: 3, phase: 2.7 },
  ];
  for (const kl of kelpClusters) {
    for (const s of [-1, 1]) {
      for (let dy = 0; dy <= kl.len; dy += 1) {
        const t = dy / kl.len;
        const swayX = Math.round(Math.sin(t * Math.PI * 2.5 + kl.phase) * 1.4);
        const swayZ = s * (1 + Math.round(Math.sin(t * Math.PI * 1.6 + kl.phase) * 0.9));
        const col = t < 0.35 ? pal.kelpDark : t < 0.72 ? pal.kelpMid : pal.kelpBright;
        const px = kl.x + swayX;
        const py = kl.yTop - dy;
        const pz = kl.z + swayZ;
        const hw = Math.max(1, Math.round((1 - t * 0.45) * kl.w * 0.5));
        if (py >= 2) {
          g.box(px - hw, py, pz - 1, px + hw, py, pz + 1, col, 'foliage');
        }
      }
    }
    // Bridge kelp crown solidly over the bamboo pole
    g.box(kl.x - 2, kl.yTop, kl.z - 2, kl.x + 2, kl.yTop + 2, kl.z + 2, pal.kelpDark, 'foliage');
  }

  // 4. Three hanging slatted oak-and-iron oyster cages (6-connected up to y=48 rails!)
  drawOysterCage(g, 38, railZFront - 4, 36, 14, 15, 11, pal);
  drawOysterCage(g, 76, railZBack + 4, 36, 14, 15, 11, pal);
  drawOysterCage(g, 44, railZBack + 4, 36, 15, 13, 11, pal);

  // 5. Coiled fishing nets draped down rear-left pole + sea-green glazed glass floats (6-connected)
  g.box(23, 33, railZBack + 1, 33, 36, railZBack + 3, pal.netGreen, 'fabric');
  let prevNetZ = railZBack + 2;
  for (let dy = 0; dy <= 33; dy += 1) {
    const t = dy / 33;
    const zPos = Math.round(railZBack + 2 - t * 8);
    const py = 34 - dy;
    if (py < 2) break;
    const zLo = Math.min(prevNetZ, zPos);
    const zHi = Math.max(prevNetZ, zPos);
    const spread = Math.round(5 + t * 4);
    for (let dx = -spread; dx <= spread; dx += 1) {
      // Orthogonal 6-connected net lattice (vertical cords + horizontal knots every 4 vox)
      const isChord = Math.abs(dx) % 3 === 0 || dy % 4 === 0 || dy < 3 || dy > 29;
      if (isChord) {
        g.box(28 + dx, py, zLo, 28 + dx, py, zHi + 1, pal.netGreen, 'fabric');
      }
    }
    prevNetZ = zPos;
  }
  // Sea-green glazed spherical floats & cork buoys laced cleanly into net face
  for (const [fx, fy, fz] of [[25, 18, 18], [28, 14, 16], [34, 12, 16]]) {
    g.ellipsoid(fx, fy, fz, 2.2, 2.2, 2.2, pal.glassFloat, 'glaze');
    g.box(fx - 1, fy + 1, fz - 1, fx + 1, fy + 2, fz + 2, pal.rope, 'thatch');
  }
  // Fat coiled spare hemp rope resting flat on shingle near middle trestle
  for (let dy = 0; dy <= 3; dy += 1) {
    const r = 5.4 - dy * 0.5;
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -6; dx <= 6; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r && d >= 1.5) {
          g.set(55 + dx, 2 + dy, 52 + dz, pal.rope(55 + dx, 2 + dy, 52 + dz), 'thatch');
        }
      }
    }
  }

  // 6. Three woven wicker catch baskets filled with silver fish, oysters & kelp
  drawWickerBasket(g, 24, 52, 2, 5.2, 11, 'oysters', pal);
  drawWickerBasket(g, 38, 56, 2, 4.8, 10, 'fish', pal);
  drawWickerBasket(g, 14, 42, 2, 4.5, 9, 'kelp', pal);

  // Leaning wooden clam rake / gaff pole propped securely against left trestle
  drawBeam(g, [14, 2, 50], [18, 44, 38], 0.9, 0.9, pal.oakMid, 'timber');
  g.box(11, 2, 48, 17, 4, 52, pal.iron, 'iron');
  for (let tx = 11; tx <= 17; tx += 2) {
    g.box(tx, 1, 52, tx, 2, 54, pal.iron, 'iron');
  }

  // 7. Overturned clinker-planked oak work dinghy resting on notched oak cradle sawhorses (+X/+Z foreground!)
  const dx0 = 66;
  const dx1 = 112; // ~1.84m compact tender dinghy
  const dCZ = 54;
  // Twin notched oak cradle sawhorses grounded down to y = 0..1
  for (const sx of [76, 102]) {
    g.box(sx - 2, 0, dCZ - 11, sx + 2, 2, dCZ + 11, pal.oakWet, 'timber');
    drawBeam(g, [sx, 1, dCZ - 10], [sx, 13, dCZ - 7], 1.35, 1.25, pal.oakDark, 'timber');
    drawBeam(g, [sx, 1, dCZ + 10], [sx, 13, dCZ + 7], 1.35, 1.25, pal.oakDark, 'timber');
    g.box(sx - 2, 11, dCZ - 10, sx + 2, 13, dCZ + 10, pal.oakMid, 'timber');
  }
  // Overturned curved hull shell seated upside down across the sawhorse cradle (keel facing UP!)
  for (let x = dx0; x <= dx1; x += 1) {
    const t = (x - dx0) / (dx1 - dx0);
    const beamFrac = Math.sin(Math.pow(t, 0.85) * Math.PI);
    const halfZ = Math.max(1.5, beamFrac * 13.5);
    const rimY = 13;
    const keelY = Math.round(14 + Math.max(0.2, beamFrac) * 14.0);
    for (let s = -1; s <= 1; s += 2) {
      for (let dz = 0; dz <= Math.ceil(halfZ); dz += 1) {
        const u = dz / Math.max(1, halfZ);
        const ySurf = Math.round(rimY + Math.pow(Math.max(0, 1 - u * u), 0.72) * (keelY - rimY));
        const isGunwale = dz >= halfZ - 2.2;
        const isKeelLine = dz <= 1;
        const isStrake = (Math.floor(u * 4) & 1) === 0;
        const col = isKeelLine ? pal.oakDark : isGunwale ? pal.dinghyTeal : (isStrake ? pal.dinghyOak : pal.oakMid);
        const mat = isGunwale ? 'fabric' : 'timber';
        g.box(x, Math.max(rimY, ySurf - 2), dCZ + s * dz, x, ySurf, dCZ + s * dz, col, mat);
        // Thickened overlapping clinker hull flank closing down onto sawhorse rail
        if (dz === Math.ceil(halfZ) || dz === Math.floor(halfZ)) {
          g.box(x, rimY, dCZ + s * dz, x, ySurf, dCZ + s * dz, pal.dinghyTeal, 'fabric');
        }
      }
    }
    // Exposed central oak keel spine crowning the overturned dinghy
    g.box(x, keelY, dCZ - 1, x, keelY + 1, dCZ + 1, pal.oakWet, 'timber');
    // Brass oarlock sockets on port & starboard gunwales at midships
    if (x === 89) {
      g.box(x - 1, rimY + 1, dCZ + Math.round(halfZ), x + 1, rimY + 2, dCZ + Math.round(halfZ) + 1, pal.brass, 'brass');
      g.box(x - 1, rimY + 1, dCZ - Math.round(halfZ) - 1, x + 1, rimY + 2, dCZ - Math.round(halfZ), pal.brass, 'brass');
    }
  }
  // Organic irregular barnacle clusters clinging along overturned dinghy hull rim
  for (const [bx, by, bz] of [[78, 17, dCZ + 10], [80, 18, dCZ + 10], [83, 17, dCZ + 11], [93, 17, dCZ + 10], [95, 16, dCZ + 10], [97, 17, dCZ + 9]]) {
    g.box(bx, by, bz, bx + 1, by + 1, bz + 1, pal.barnacle, 'ashlar');
  }
  // Scattered dark intertidal cobble pebbles & stowed ash oar resting cleanly on shingle pad
  for (const [px, pz] of [[74, 38], [84, 36], [92, 39], [66, 46], [52, 62], [44, 48]]) {
    g.box(px, 1, pz, px + 2, 2, pz + 2, pal.stoneWet, 'stone');
  }
  drawBeam(g, [64, 3, 44], [100, 3, 42], 0.9, 0.9, pal.endgrain, 'endgrain');
  g.box(96, 2, 40, 105, 4, 44, pal.dinghyOak, 'timber');

  // 8. Warm brass harbor tide-lantern hanging from left trestle upright arm
  g.box(16, topY - 1, apexZ - 1, 16, topY + 2, apexZ - 1, pal.iron, 'iron');
  drawBeam(g, [16, topY, apexZ], [10, topY, apexZ], 1.0, 1.0, pal.iron, 'iron');
  g.box(9, topY - 7, apexZ - 1, 11, topY - 2, apexZ + 1, pal.lampCore, 'emissive_rune');
  g.box(8, topY - 8, apexZ - 2, 12, topY - 7, apexZ + 2, pal.brass, 'brass');
  g.box(8, topY - 2, apexZ - 2, 12, topY - 1, apexZ + 2, pal.brass, 'brass');
  g.box(9, topY - 1, apexZ - 1, 11, topY, apexZ + 1, pal.iron, 'iron');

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

export function build(idOrCtx = entryId, ctxArg = {}) {
  const ctx = (idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) ? idOrCtx : (ctxArg || {});
  const g = buildGrid();
  const handle = finish(entryId, g, ctx, {
    interactionSockets,
    atomicSpec,
    groundOffsetY: 0,
  });
  handle.stats = Object.freeze({
    ...handle.stats,
    prunedFloatingVoxels: g._lastPrunedCount ?? 0,
    lod1PrunedFloatingVoxels: g._lastLod1PrunedCount ?? 0,
  });
  handle.buildAtomicBuffers = () => buildAtomicBuffers(ctx);
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  interactionSockets,
  atomicSpec,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
  buildAtomicBuffers,
});
