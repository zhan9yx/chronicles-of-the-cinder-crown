import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_node_coal_vein';

const VS = 0.02;
const SX = 100;
const SY = 72;
const SZ = 90;

const MATERIAL_KEYS = ['stone', 'forged_metal', 'soil'];

function hash3(x, y, z, seed = 101) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function mixHex(a, b, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  return (Math.round(ar + (br - ar) * k) << 16) | (Math.round(ag + (bg - ag) * k) << 8) | Math.round(ab + (bb - ab) * k);
}

export const harvestSocket = {
  id: 'harvest_main',
  kind: 'resource',
  approachLocal: { position: { x: 0.0, y: 0.0, z: 0.98 }, yawRad: Math.PI },
  contactLocal: { position: { x: 0.0, y: 0.56, z: 0.54 }, yawRad: Math.PI },
  exitLocal: { position: { x: 0.0, y: 0.0, z: 1.04 }, yawRad: Math.PI },
};

export const interactionSockets = [harvestSocket];

export const atomicSpec = {
  version: 1,
  ports: [
    {
      id: 'harvest_coal',
      kind: 'resource',
      socket: 'harvest_main',
      at: [0.0, 0.56, 0.54],
    },
  ],
};

export const spec = {
  id: entryId,
  name: '黑曜煤矿脉',
  nameEn: 'Fractured Coal Ore Vein',
  category: 'prop',
  voxelSizeMeters: VS,
  bounds: {
    min: { x: -0.95, y: 0, z: -0.85 },
    max: { x: 0.95, y: 1.35, z: 0.85 },
  },
  footprintMeters: { width: 1.9, depth: 1.7, height: 1.35 },
  tags: ['node', 'coal', 'ore', 'vein', 'mining', 'prop', 'wave25a'],
  harvestSocket,
  interactionSockets,
  atomicSpec,
};

function buildGrid() {
  const g = new VoxelCraftGrid(SX, SY, SZ, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });
  const paintShaleXY = paint('ashlar', 0x3f434a, { plane: 'xy', blockW: 11, courseH: 4, mortar: false, seed: 21 });
  const paintShaleZY = paint('ashlar', 0x373a40, { plane: 'zy', blockW: 10, courseH: 4, mortar: false, seed: 23 });

  const cx = 50;
  const cz = 45;

  // Fractured multi-lobe dark shale/slate host rock with craggy asymmetric ridges
  const lobes = [
    { x: 47, y: 20, z: 42, rx: 31, ry: 40, rz: 26, shearX: 0.14, shearZ: -0.08 },
    { x: 29, y: 12, z: 50, rx: 20, ry: 23, rz: 19, shearX: -0.22, shearZ: 0.15 },
    { x: 69, y: 16, z: 47, rx: 21, ry: 31, rz: 20, shearX: 0.18, shearZ: 0.10 },
    { x: 54, y: 11, z: 27, rx: 24, ry: 26, rz: 17, shearX: -0.10, shearZ: -0.20 },
    { x: 40, y: 28, z: 36, rx: 16, ry: 28, rz: 16, shearX: 0.08, shearZ: 0.06 },
  ];

  // Protruding angular coal crystal/chunk cluster centers (also anchor the coal pockets)
  const coalChunks = [
    { x: 47, y: 31, z: 65, rx: 6, ry: 6, rz: 5 },
    { x: 55, y: 22, z: 66, rx: 6, ry: 6, rz: 5 },
    { x: 39, y: 40, z: 57, rx: 7, ry: 7, rz: 5 },
    { x: 64, y: 24, z: 59, rx: 6, ry: 5, rz: 5 },
    { x: 33, y: 16, z: 61, rx: 6, ry: 5, rz: 5 },
    { x: 57, y: 46, z: 47, rx: 7, ry: 8, rz: 5 },
    { x: 45, y: 22, z: 22, rx: 6, ry: 6, rz: 5 },
    { x: 62, y: 34, z: 31, rx: 6, ry: 6, rz: 5 },
  ];

  for (let y = 0; y <= 66; y += 1) {
    for (let z = 6; z <= SZ - 7; z += 1) {
      for (let x = 6; x <= SX - 7; x += 1) {
        let best = 999;
        // Craggy angular rock surface displacement to break smooth dome layering
        const crag = (
          Math.sin(x * 0.21 + z * 0.14) * 0.09 +
          Math.cos(z * 0.25 - y * 0.17) * 0.07 +
          (Math.floor(x / 6) % 2 === 0 ? 0.025 : -0.025)
        );
        for (const lb of lobes) {
          const strataShift = Math.sin(y * 0.19 + lb.x * 0.13) * 0.06;
          const dx = ((x - lb.x) - (y - lb.y) * lb.shearX) / lb.rx + strataShift;
          const dy = (y - lb.y) / (y < lb.y ? lb.ry * 1.15 : lb.ry * 1.02);
          const dz = ((z - lb.z) - (y - lb.y) * lb.shearZ) / lb.rz;
          const l2 = Math.hypot(dx, dy, dz);
          const linf = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
          const d = l2 * 0.50 + linf * 0.50 + crag * 0.65;
          if (d < best) best = d;
        }
        if (best > 1.0) continue;

        // Carve organic fractured coal pockets & irregular branching seams anchored to coal chunks
        let minChunkD = 999;
        for (const ch of coalChunks) {
          const d = Math.hypot((x - ch.x) / (ch.rx * 2.1), (y - ch.y) / (ch.ry * 2.2), (z - ch.z) / (ch.rz * 2.6));
          if (d < minChunkD) minChunkD = d;
        }
        const warp = Math.sin(x * 0.23 + y * 0.19) * 0.22 + Math.cos(z * 0.27 - y * 0.15) * 0.20 + (hash3(x >> 1, y >> 1, z >> 1, 77) - 0.5) * 0.18;
        const veinNoise = Math.sin(x * 0.16 - z * 0.14 + warp * 3.1) * Math.cos(y * 0.15 + warp * 2.2);
        const strata = (y + Math.floor(x * 0.11 + z * 0.07)) % 8;

        const isCoalPocket = (minChunkD + warp * 0.35 < 0.78) || (veinNoise > 0.74 && y >= 5 && y <= 54) || (strata === 0 && veinNoise > 0.38 && best > 0.74 && y >= 8 && y <= 46);
        const isBaseSoil = y <= 3 && best > 0.78;

        if (isBaseSoil) {
          g.set(x, y, z, mixHex(0x2a241f, 0x3b322a, hash3(x, y, z, 11)), 'soil');
        } else if (isCoalPocket) {
          // Glossy obsidian-black angular coal facet differentiation
          const facet = Math.floor((x + y * 2 - z) / 3) & 3;
          const h = hash3(x, y, z, 41);
          let col;
          if (facet === 0) col = 0x101318; // deep anthracite
          else if (facet === 1) col = 0x181c23; // mid obsidian coal
          else if (facet === 2) col = h > 0.55 ? 0x313946 : 0x202630; // glossy specular facet
          else col = 0x14171d;
          g.set(x, y, z, col, 'forged_metal');
        } else {
          // Dark slate/shale host rock with varied fractured striations
          const band = strata === 0 || strata === 1 ? 0.76 : strata === 7 ? 1.12 : 0.94;
          const base = (Math.abs(x - cx) > Math.abs(z - cz)) ? paintShaleZY(x, y, z) : paintShaleXY(x, y, z);
          const col = mixHex(0x2a2e36, base, Math.min(1, 0.58 + (y / 66) * 0.35) * band);
          g.set(x, y, z, col, 'stone');
        }
      }
    }
  }

  for (const ch of coalChunks) {
    for (let y = ch.y - ch.ry; y <= ch.y + ch.ry; y += 1) {
      for (let z = ch.z - ch.rz; z <= ch.z + ch.rz; z += 1) {
        for (let x = ch.x - ch.rx; x <= ch.x + ch.rx; x += 1) {
          const dx = Math.abs(x - ch.x) / ch.rx;
          const dy = Math.abs(y - ch.y) / ch.ry;
          const dz = Math.abs(z - ch.z) / ch.rz;
          if (dx + dy + dz > 1.32) continue; // crisp octahedral-like coal chunk
          const facet = (x > ch.x ? 1 : 0) + (y > ch.y ? 2 : 0) + (z > ch.z ? 4 : 0);
          const col = facet % 3 === 0 ? 0x313946 : facet % 2 === 0 ? 0x181c23 : 0x0f1216;
          g.set(x, y, z, col, 'forged_metal');
        }
      }
    }
  }

  // Naturally clustered coal & shale rubble chips hugging the base skirt at y = 0
  const chips = [
    { x: 26, z: 65, r: 5.5, coal: true },
    { x: 35, z: 69, r: 3.8, coal: false },
    { x: 58, z: 68, r: 5.0, coal: true },
    { x: 68, z: 64, r: 4.5, coal: false },
    { x: 22, z: 46, r: 4.8, coal: false },
    { x: 76, z: 44, r: 5.0, coal: true },
    { x: 51, z: 18, r: 4.5, coal: true },
    { x: 37, z: 22, r: 4.0, coal: false },
  ];
  for (const cp of chips) {
    const r = cp.r;
    const h = Math.max(3, Math.round(r * 0.9));
    for (let y = 0; y <= h; y += 1) {
      const shrink = 1 - (y / (h + 1)) * 0.48;
      for (let dz = -Math.ceil(r); dz <= Math.ceil(r); dz += 1) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx += 1) {
          if (Math.hypot(dx, dz) > r * shrink) continue;
          const col = cp.coal
            ? (y === h ? 0x2d3540 : 0x14171d)
            : (y === h ? 0x525862 : 0x363a42);
          g.set(cp.x + dx, y, cp.z + dz, col, cp.coal ? 'forged_metal' : 'stone');
        }
      }
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

export function build(idOrOpts = entryId, maybeOpts = {}) {
  const ctx = (idOrOpts && typeof idOrOpts === 'object') ? idOrOpts : (maybeOpts || {});
  const id = typeof idOrOpts === 'string' ? idOrOpts : entryId;
  const g = buildGrid();
  return finish(id, g, ctx, { category: spec.category, voxelSizeMeters: VS });
}

export function buildVisual(idOrOpts = entryId, maybeOpts = {}) {
  return build(idOrOpts, maybeOpts);
}

export default {
  id: entryId,
  ...spec,
  build,
  buildVisual,
};
