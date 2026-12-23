import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_node_luminous_herb_cluster';

const VS = 0.012;
const SX = 96;
const SY = 64;
const SZ = 92;

const MATERIAL_KEYS = ['soil', 'stone', 'timber', 'foliage', 'emissive_rune', 'glaze'];

function hash3(x, y, z, seed = 61) {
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
  approachLocal: { position: { x: 0.0, y: 0.0, z: 0.62 }, yawRad: Math.PI },
  contactLocal: { position: { x: 0.0, y: 0.28, z: 0.22 }, yawRad: Math.PI },
  exitLocal: { position: { x: 0.0, y: 0.0, z: 0.66 }, yawRad: Math.PI },
};

export const interactionSockets = [harvestSocket];

export const atomicSpec = {
  version: 1,
  ports: [
    {
      id: 'harvest_herb',
      kind: 'resource',
      socket: 'harvest_main',
      at: [0.0, 0.28, 0.22],
    },
  ],
};

export const spec = {
  id: entryId,
  name: '微光草药丛',
  nameEn: 'Luminous Medicinal Herb Cluster',
  category: 'flora',
  voxelSizeMeters: VS,
  bounds: {
    min: { x: -0.55, y: 0, z: -0.525 },
    max: { x: 0.55, y: 0.72, z: 0.525 },
  },
  footprintMeters: { width: 1.1, depth: 1.05, height: 0.72 },
  tags: ['node', 'herb', 'luminous', 'flora', 'gatherable', 'wave25a'],
  harvestSocket,
  interactionSockets,
  atomicSpec,
};

function buildGrid() {
  const g = new VoxelCraftGrid(SX, SY, SZ, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });
  const paintStone = paint('ashlar', 0x676b68, { plane: 'xz', blockW: 9, blockD: 9, mortar: false, seed: 83 });

  const cx = 48;
  const cz = 46;

  // Grounded mossy loam mound (y = 0..15)
  for (let y = 0; y <= 15; y += 1) {
    for (let z = 6; z <= SZ - 7; z += 1) {
      const dz = (z - cz) / 36;
      for (let x = 6; x <= SX - 7; x += 1) {
        const dx = (x - cx) / 38;
        const lobe = 0.14 * Math.sin(Math.atan2(dz, dx) * 3.0 + 0.5) + 0.08 * Math.cos(x * 0.14 - z * 0.12);
        const r = Math.hypot(dx, dz) + lobe;
        const maxH = (1 - r * r) * 14.5;
        if (r > 1.0 || y > maxH) continue;

        const isTopSurface = y >= maxH - 1.6;
        if (isTopSurface && hash3(x, y, z, 17) > 0.25) {
          const mossMix = hash3(x, y, z, 23);
          const col = mixHex(0x284f2c, 0x4c8241, mossMix * 0.8 + (y / 16) * 0.2);
          g.set(x, y, z, col, 'foliage');
        } else {
          const sHash = hash3(x, y, z, 31);
          const col = sHash < 0.4 ? 0x3b2d22 : sHash < 0.78 ? 0x4d3b2c : 0x5d4736;
          g.set(x, y, z, col, 'soil');
        }
      }
    }
  }

  // Mossy rock outcrop anchored into the rear-left of the mound (host for shelf mushrooms)
  const rocks = [
    { x: 34, y: 11, z: 34, rx: 14, ry: 12, rz: 12 },
    { x: 56, y: 8, z: 31, rx: 10, ry: 9, rz: 9 },
    { x: 64, y: 5, z: 54, rx: 8, ry: 6, rz: 7 },
    { x: 28, y: 4, z: 58, rx: 7, ry: 5, rz: 6 },
  ];
  for (const rk of rocks) {
    g.ellipsoid(rk.x, rk.y, rk.z, rk.rx, rk.ry, rk.rz, (x, y, z, dx, dy) => {
      return mixHex(0x4b504e, paintStone(x, y, z), 0.55 + Math.max(0, dy) * 0.35);
    }, 'stone');
    // Re-drape mossy cap across rock upper slopes
    for (let z = Math.floor(rk.z - rk.rz); z <= Math.ceil(rk.z + rk.rz); z += 1) {
      for (let x = Math.floor(rk.x - rk.rx); x <= Math.ceil(rk.x + rk.rx); x += 1) {
        const dx = (x - rk.x) / rk.rx;
        const dz = (z - rk.z) / rk.rz;
        const d2 = dx * dx + dz * dz;
        if (d2 > 0.85) continue;
        const topY = Math.round(rk.y + Math.sqrt(Math.max(0, 1 - d2)) * rk.ry);
        if (hash3(x, topY, z, 73) > 0.18) {
          g.set(x, topY, z, mixHex(0x2f5e32, 0x5d9a4a, hash3(x, topY, z, 79)), 'foliage');
          g.set(x, topY + 1, z, mixHex(0x3a6f39, 0x6ead56, hash3(x, topY + 1, z, 81)), 'foliage');
        }
      }
    }
  }

  // Ensure rock/soil base stays crisp at y = 0
  for (let z = 18; z <= SZ - 19; z += 1) {
    for (let x = 18; x <= SX - 19; x += 1) {
      if (g.isSolid(x, 1, z) && !g.isSolid(x, 0, z)) {
        g.set(x, 0, z, 0x3b2d22, 'soil');
      }
    }
  }

  // Shelf mushrooms bracketed on the front-left rock outcrop
  const shelves = [
    { x: 38, y: 15, z: 44, r: 5.5, dirZ: 1 },
    { x: 30, y: 19, z: 43, r: 4.5, dirZ: 1 },
    { x: 43, y: 11, z: 42, r: 3.8, dirZ: 1 },
    { x: 52, y: 12, z: 38, r: 4.0, dirZ: 1 },
  ];
  for (const sh of shelves) {
    const rInt = Math.ceil(sh.r);
    for (let dz = -1; dz <= rInt; dz += 1) {
      for (let dx = -rInt; dx <= rInt; dx += 1) {
        const d = Math.hypot(dx, dz * 0.92);
        if (d > sh.r) continue;
        // Glowing gills underneath
        g.set(sh.x + dx, sh.y, sh.z + dz * sh.dirZ, mixHex(0x63f2c8, 0xb8ffe9, 1 - d / sh.r), 'emissive_rune');
        // Glazed amber-ivory upper cap
        if (d <= sh.r * 0.94) {
          const capCol = mixHex(0xc88d48, 0xf1d6a7, d / sh.r);
          g.set(sh.x + dx, sh.y + 1, sh.z + dz * sh.dirZ, capCol, 'glaze');
        }
        if (d <= sh.r * 0.55) {
          g.set(sh.x + dx, sh.y + 2, sh.z + dz * sh.dirZ, 0xd8a35a, 'glaze');
        }
      }
    }
  }

  // Arched luminous medicinal herb fronds with serrated leaves & hanging glowing bell-blossoms
  const frondSpecs = [
    { ang: 0.25, len: 28, h: 40, bell: true },
    { ang: 1.15, len: 30, h: 45, bell: true },
    { ang: 2.05, len: 26, h: 38, bell: true },
    { ang: 2.95, len: 27, h: 36, bell: false },
    { ang: 3.85, len: 24, h: 42, bell: true },
    { ang: 4.75, len: 29, h: 48, bell: true },
    { ang: 5.55, len: 25, h: 34, bell: true },
  ];

  for (let fi = 0; fi < frondSpecs.length; fi += 1) {
    const f = frondSpecs[fi];
    const dirX = Math.cos(f.ang);
    const dirZ = Math.sin(f.ang);
    const sideX = -dirZ;
    const sideZ = dirX;
    const bx = cx + dirX * 4;
    const bz = cz + dirZ * 4;

    const pts = [];
    const segs = 12;
    for (let s = 0; s <= segs; s += 1) {
      const t = s / segs;
      const out = t * f.len;
      const arcY = 9 + Math.sin(t * Math.PI * 0.78) * f.h - t * t * 9;
      pts.push([bx + dirX * out, arcY, bz + dirZ * out]);
    }
    strand(g, pts, 0x3f6132, 0.9, 'timber');

    // Attach paired serrated leaf blades along stem
    for (let s = 2; s <= segs - 1; s += 1) {
      const t = s / segs;
      const [px, py, pz] = pts[s];
      const leafLen = Math.sin(t * Math.PI) * 9.5 + 3.0;
      for (const side of [-1, 1]) {
        const lx = dirX * 0.35 + sideX * side * 0.92;
        const lz = dirZ * 0.35 + sideZ * side * 0.92;
        for (let k = 1; k <= Math.ceil(leafLen); k += 1) {
          const kt = k / leafLen;
          const vx = Math.round(px + lx * k);
          const vy = Math.round(py + (1 - kt) * 1.4 - kt * kt * 1.5);
          const vz = Math.round(pz + lz * k);
          const col = mixHex(0x1f5f47, 0x56d19e, kt * 0.75 + t * 0.25);
          g.set(vx, vy, vz, col, kt > 0.78 ? 'emissive_rune' : 'foliage');
          if (kt < 0.7) {
            g.set(vx + Math.round(dirX), vy, vz + Math.round(dirZ), mixHex(0x194e3a, 0x3aa37b, kt), 'foliage');
          }
        }
      }
    }

    // Hanging luminous bell-blossom at tip of arching frond
    if (f.bell) {
      const [tx, ty, tz] = pts[segs];
      const dropY = Math.max(12, Math.round(ty - 4));
      strand(g, [[tx, ty, tz], [tx, dropY + 3, tz]], 0x4b7740, 0, 'timber');
      // Outer glazed petal cup
      for (let by = 0; by <= 4; by += 1) {
        const r = by === 0 ? 3.2 : by === 1 ? 2.8 : by === 2 ? 2.2 : 1.5;
        for (let dz = -4; dz <= 4; dz += 1) {
          for (let dx = -4; dx <= 4; dx += 1) {
            const d = Math.hypot(dx, dz);
            if (d > r) continue;
            const isCore = by <= 1 && d <= r - 1.0;
            if (isCore) {
              g.set(Math.round(tx + dx), dropY + by, Math.round(tz + dz), by === 0 ? 0xcafff3 : 0x62f5d4, 'emissive_rune');
            } else {
              g.set(Math.round(tx + dx), dropY + by, Math.round(tz + dz), mixHex(0x28a49c, 0x8ef5de, by / 4), 'glaze');
            }
          }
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
