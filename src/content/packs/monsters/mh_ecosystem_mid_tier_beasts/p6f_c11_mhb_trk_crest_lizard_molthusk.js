/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/p6f_c11_mhb_trk_crest_lizard_molthusk.js
 * Session 5 Phase 6 Standalone Hard-Voxel Monster Ecology Track Module:
 * `c11_mhb_trk_crest_lizard_molthusk` - Crest Lizard Intact Reef Molt-Husk & Dorsal Crest Scales (冠蜥完整岩礁蜕壳与脊冠鳞片生态踪迹).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mhb_trk_crest_lizard_molthusk';

const VS = 0.014;
const NX = 56;
const NY = 34;
const NZ = 46;
const MID_X = NX / 2;
const MID_Z = NZ / 2;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints
const REEF_BASALT = paint('ashlar', 0x3b4046);
const REEF_GREY = paint('ashlar', 0x5c636a);
const REEF_LICHEN = paint('ashlar', 0x7b8c58);
const HUSK_PARCHMENT = paint('plaster', 0xdfd4b8);
const HUSK_SAGE = paint('scale', 0x7a8c68);
const HUSK_SHADOW = paint('scale', 0x525e48);
const CREST_OCHRE = paint('scale', 0xc98c38);
const CREST_BRONZE = paint('scale', 0x8f622c);
const SCALE_JADE = paint('glaze', 0x4b8a6b);
const CLAW_BONE = paint('plaster', 0xe8e0ce);

const MAT_STONE = 'stone';

const pSet = (g, x, y, z, fn, mat = MAT_STONE) => {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const col = typeof fn === 'function' ? fn(ix, iy, iz) : fn;
  if (!col) return;
  g.set(ix, iy, iz, col, mat);
};

const pBox = (g, x0, y0, z0, x1, y1, z1, fn, mat = MAT_STONE) => {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        const col = typeof fn === 'function' ? fn(x, y, z) : fn;
        if (col) g.set(x, y, z, col, mat);
      }
    }
  }
};

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '冠蜥完整岩礁蜕壳与脊冠鳞片生态踪迹',
  nameEn: 'Crest Lizard Intact Reef Molt-Husk and Dorsal Crest Scales',
  category: 'prop',
  domain: 'monsters',
  packId: 'pack_c11_mh_ecosystem_mid_tier_beasts',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '冠蜥完整岩礁蜕壳与脊冠鳞片生态踪迹',
  nameEn: 'Crest Lizard Intact Reef Molt-Husk and Dorsal Crest Scales',
  lore: '日光炙烤的玄武岩礁石上紧附一具近乎完整的冠蜥干蜕壳。淡褐灰绿半透明状蜕皮沿岩脊拱起，背脊保留锯齿状赭黄脊冠与四肢爪套空壳，周边礁面散落数枚光泽青翠背鳞。',
  category: 'prop',
  domain: 'monsters',
  packId: 'pack_c11_mh_ecosystem_mid_tier_beasts',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['track', 'ecology']),
  tags: Object.freeze([
    'prop',
    'monster_track',
    'ecology',
    'crest_lizard',
    'molthusk',
    'reef',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'crest_frill_molt',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.13,
    cycleSeconds: 2.7,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c11_mhb_trk_crest_lizard_molthusk_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"inspect_molt_husk","kind":"clue","socket":"sock_c11_mhb_trk_crest_lizard_molthusk_front","at":[0,0.21,-0.014]}),
    Object.freeze({"id":"inspect_crest_frill","kind":"clue","socket":"sock_c11_mhb_trk_crest_lizard_molthusk_front","node":"crest_frill_molt","at":[0.112,0.294,-0.014]}),
  ]),
});

function buildCrestLizardMoltGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Sun-Baked Coastal Basalt & Lichen Reef Outcrop grounded flush at y = 0..10
  for (let z = 5; z <= 40; z += 1) {
    for (let x = 5; x <= 50; x += 1) {
      const dx = (x - 28) / 23;
      const dz = (z - 22) / 18;
      const d = Math.hypot(dx, dz) + Math.sin(x * 0.22) * 0.06;
      if (d > 1.0) continue;
      // Stepped arched basalt ridge rising highest near center-right
      const ridgeH = Math.round(3 + (1 - d) * 7.2 + Math.sin(x * 0.14) * 1.4);
      for (let y = 0; y <= ridgeH; y += 1) {
        let fn = REEF_GREY;
        if (y <= 1) fn = REEF_BASALT;
        else if (y === ridgeH && ((x * 5 + z * 7) % 11 === 0)) fn = REEF_LICHEN;
        else if ((x + y) % 5 === 0) fn = REEF_BASALT;
        pSet(g, x, y, z, fn, MAT_STONE);
      }
    }
  }

  // 2. Intact Arched Hollow Dorsal Molt-Husk clinging along the Reef Ridge (x = 12..44, z = 17..28)
  for (let s = 0; s <= 32; s += 1) {
    const t = s / 32; // 0 = tail tip (-X), 1 = snout crest (+X)
    const hx = 12 + s;
    const hz = Math.round(22 + Math.sin(t * Math.PI * 1.3) * 3.0);
    const baseH = Math.round(10 + Math.sin(t * Math.PI) * 5.0);
    const bodyR = t < 0.25 ? 2.0 + t * 10 : (t < 0.78 ? 4.8 : 4.8 - (t - 0.78) * 10);

    // Hollow-feeling arched dorsal carapace shell
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dy = 0; dy <= 6; dy += 1) {
        const dist = Math.hypot(dz, dy * 1.1);
        if (dist <= bodyR && dist >= bodyR - 1.6) {
          const fn = (s % 4 === 0)
            ? HUSK_SHADOW
            : (dy >= 3 ? HUSK_SAGE : HUSK_PARCHMENT);
          pSet(g, hx, baseH + dy, hz + dz, fn, MAT_STONE);
        }
      }
    }

    // Serrated dorsal ochre spine-crest ridge along top of molt husk
    if (s >= 6 && s <= 28 && s % 3 === 0) {
      const crestH = 3 + (s >= 14 && s <= 24 ? 2 : 0);
      for (let cy = 0; cy <= crestH; cy += 1) {
        pSet(g, hx, baseH + Math.round(bodyR) + cy, hz, cy === crestH ? CREST_OCHRE : CREST_BRONZE, MAT_STONE);
      }
    }
  }

  // 3. Four Shed Clawed-Foot Molt Cuffs gripping the basalt flanks
  for (const [fx, fz] of [[21, 14], [21, 31], [35, 13], [35, 30]]) {
    pBox(g, fx - 1, 9, fz - 1, fx + 2, 12, fz + 2, HUSK_PARCHMENT, MAT_STONE);
    pBox(g, fx - 2, 8, fz, fx + 2, 9, fz + 1, CLAW_BONE, MAT_STONE);
  }

  // 4. Scattered Iridescent Jade-Green & Ochre Shed Crest Scales on Reef Ledge
  for (const [sx, sy, sz] of [[14, 9, 32], [27, 10, 35], [41, 10, 31], [44, 10, 15], [17, 9, 13]]) {
    pBox(g, sx, sy, sz, sx + 1, sy + 1, sz + 1, SCALE_JADE, MAT_STONE);
    pSet(g, sx + 2, sy, sz + 1, CREST_OCHRE, MAT_STONE);
  }

  return g;
}

function buildCrestFrillChild(lodStep) {
  // Uplifted papery dorsal crest-frill crown fluttering at the head apex of the molt husk (11 x 11 x 5)
  const g = new VoxelCraftGrid(11, 11, 5, { voxelSizeMeters: VS });
  const cz = 2;
  for (let x = 1; x <= 9; x += 1) {
    const h = 3 + Math.round(Math.sin(((x - 1) / 8) * Math.PI) * 6);
    for (let y = 0; y <= h; y += 1) {
      const isSpine = x % 2 === 1;
      const fn = y >= h - 1 ? CREST_OCHRE : (isSpine ? CREST_BRONZE : HUSK_PARCHMENT);
      pSet(g, x, y, cz, fn, MAT_STONE);
      if (y <= 3) pSet(g, x, y, cz + 1, HUSK_SAGE, MAT_STONE);
    }
  }

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.85,
    heightGroundShade: 0.03,
    pivotOrigin: 'feet_bottom_center',
  });
  const buffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_STONE;
    return { ...b, name: mk, materialKey: mk };
  });

  return {
    isObject3D: true,
    isBone: true,
    type: 'Group',
    name: 'crest_frill_molt',
    position: { x: wx(36), y: wy(17), z: wz(22) },
    pivot: [0, 0, 0],
    rotation: { x: 0, y: 0, z: 0 },
    buffers,
    stats: meshed.stats,
    children: [],
  };
}

export function build(idOrCtx = {}, maybeCtx = {}) {
  const isObj = idOrCtx && typeof idOrCtx === 'object';
  const id = isObj ? entryId : (idOrCtx || entryId);
  const ctx = isObj ? idOrCtx : (maybeCtx || {});
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lodLevel >= 1 ? 2 : 1;

  const g = buildCrestLizardMoltGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.90,
    heightGroundShade: 0.05,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_STONE;
    return { ...b, name: mk, materialKey: mk };
  });

  const children = [buildCrestFrillChild(lodStep)];

  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: `${id}_p6_root`,
    assetId: id,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    buffers: rootBuffers,
    stats: meshed.stats,
    children,
  };

  return {
    id,
    entryId: id,
    lod: lodLevel,
    lodLevel,
    groundOffsetY: 0,
    bounds: meshed.bounds,
    craftTier: 'v3_mastercraft',
    stats: { voxelSizeMeters: VS * lodStep, ...computeMeshStats(object3D) },
    ASSET_META,
    spec,
    atomicSpec,
    kineticParts,
    object3D,
    dispose() {},
  };
}

export default {
  entryId,
  ASSET_META,
  spec,
  atomicSpec,
  kineticParts,
  build,
};

function computeMeshStats(node) {
  let vertexCount = 0;
  let drawCalls = 0;
  if (!node) return { vertexCount, drawCalls };
  if (node.stats && Number.isFinite(node.stats.vertexCount) && Number.isFinite(node.stats.drawCalls)) {
    vertexCount += node.stats.vertexCount;
    drawCalls += node.stats.drawCalls;
  } else if (Array.isArray(node.buffers)) {
    for (const buf of node.buffers) {
      const pos = buf?.positions || buf?.geometry?.attributes?.position?.array;
      const vc = pos ? Math.floor(pos.length / 3) : 0;
      if (vc > 0) {
        vertexCount += vc;
        drawCalls += 1;
      }
    }
  }
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      const cs = computeMeshStats(child);
      vertexCount += cs.vertexCount;
      drawCalls += cs.drawCalls;
    }
  }
  return { vertexCount, drawCalls };
}
