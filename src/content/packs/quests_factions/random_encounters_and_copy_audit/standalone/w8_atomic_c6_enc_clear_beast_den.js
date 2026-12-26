/**
 * @file src/content/packs/quests_factions/random_encounters_and_copy_audit/standalone/w8_atomic_c6_enc_clear_beast_den.js
 * Wave 13 (S2W8D-AN08) standalone micro-voxel prop:
 * `c6_enc_clear_beast_den` (rocky hillside beast burrow den)
 */

import { VoxelCraftGrid } from '../../../../../core/VoxelCraftKernel.js';

export const ENTRY_ID = 'c6_enc_clear_beast_den';
export const entryId = ENTRY_ID;
export const ASSET_ID = ENTRY_ID;

const VOXEL_SIZE_M = 0.03;
const DIM_X = 72;
const DIM_Y = 52;
const DIM_Z = 64;

const MATERIAL_KEYS = Object.freeze([
  'soil',
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'fur',
  'foliage',
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'beast_den_clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.05 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.34, z: 0.36 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.05 }) }),
  }),
  Object.freeze({
    id: 'beast_den_resource',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.85, y: 0, z: 0.72 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0.24, z: 0.26 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.85, y: 0, z: 0.72 }) }),
  }),
]);

export const ATOMIC_SPEC = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'beast_den_clue',
      kind: 'clue',
      socket: 'beast_den_clue',
      at: Object.freeze([0, 0.34, 0.36]),
    }),
    Object.freeze({
      id: 'beast_den_resource',
      kind: 'resource',
      socket: 'beast_den_resource',
      at: Object.freeze([0.42, 0.24, 0.26]),
    }),
  ]),
});
export const atomicSpec = ATOMIC_SPEC;

export const spec = Object.freeze({
  id: ENTRY_ID,
  name: '野兽巢穴',
  nameEn: 'Rocky Hillside Beast Den',
  category: 'prop',
  voxelSizeMeters: VOXEL_SIZE_M,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['encounter', 'beast', 'den', 'burrow', 'fur', 'clue', 'resource']),
});

const PAL = Object.freeze({
  SOIL_DEEP: 0x2a1f16,
  SOIL_DARK: 0x3b2c1e,
  SOIL_LOAM: 0x523d28,
  SOIL_CLAY: 0x6b4e34,
  SOIL_DUST: 0x7c5f43,
  SOIL_SHADOW: 0x15110e,
  STONE_DEEP: 0x363634,
  STONE_DARK: 0x4b4a46,
  STONE_GREY: 0x6e6d68,
  STONE_LIGHT: 0x8a877f,
  STONE_WARM: 0x807462,
  STONE_SLATE: 0x585c61,
  WOOD_DARK: 0x3c2919,
  WOOD_BARK: 0x543c26,
  WOOD_GNAWED: 0xb89768,
  BONE_LIGHT: 0xe4dcc6,
  BONE_MID: 0xcabfa3,
  BONE_SHADE: 0x9e9278,
  BONE_HOLLOW: 0x302922,
  FUR_TAWNY: 0x8c6239,
  FUR_RUSSET: 0x714b2b,
  FUR_DARK: 0x4d3420,
  FUR_LIGHT: 0xbd9868,
  MOSS_DEEP: 0x263f1e,
  MOSS_DARK: 0x355428,
  MOSS_LIGHT: 0x4f7836,
  MOSS_OLIVE: 0x687e3c,
  LEAF_DRY: 0x7b5d2e,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function setV(g, x, y, z, color, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (!g.inBounds(ix, iy, iz)) return;
  g.set(ix, iy, iz, color, mat);
}

function clearV(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (!g.inBounds(ix, iy, iz)) return;
  g.clear(ix, iy, iz);
}

function tintHex(hex, mul) {
  const r = Math.max(0, Math.min(255, Math.round(((hex >> 16) & 255) * mul)));
  const g = Math.max(0, Math.min(255, Math.round(((hex >> 8) & 255) * mul)));
  const b = Math.max(0, Math.min(255, Math.round((hex & 255) * mul)));
  return (r << 16) | (g << 8) | b;
}

function fillBoulder(g, cx, cy, cz, rx, ry, rz, baseCol, frostTop = false) {
  const x0 = Math.floor(cx - rx - 1);
  const x1 = Math.ceil(cx + rx + 1);
  const y0 = Math.floor(Math.max(0, cy - ry));
  const y1 = Math.ceil(cy + ry + 1);
  const z0 = Math.floor(cz - rz - 1);
  const z1 = Math.ceil(cz + rz + 1);
  for (let y = y0; y <= y1; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const dz = (z - cz) / rz;
        // Craggy horizontal strata + corner faceting for realistic fractured stone
        const strata = Math.sin(y * 0.72 + x * 0.14) * 0.08;
        const j = (hash3(x >> 1, y >> 1, z >> 1) - 0.5) * 0.22 + strata;
        if (dx * dx + dy * dy + dz * dz + j > 0.96) continue;
        const n = hash3(x, y, z);
        const isMoss = dy > 0.42 && n > 0.56;
        const isFrost = frostTop && dy > 0.68 && n > 0.74;
        if (isFrost) {
          setV(g, x, y, z, PAL.STONE_LIGHT, 'stone');
        } else if (isMoss) {
          const mCol = n > 0.82 ? PAL.MOSS_OLIVE : n > 0.69 ? PAL.MOSS_LIGHT : PAL.MOSS_DARK;
          setV(g, x, y, z, mCol, 'foliage');
        } else {
          const strataShade = (Math.floor(y / 3) & 1) ? 0.93 : 1.05;
          const damp = y <= 2 ? 0.78 : y <= 4 ? 0.89 : 1.0;
          const jitter = 0.94 + n * 0.12;
          const cBase = y <= 1 ? PAL.STONE_DEEP : (dy > 0.28 && n > 0.55 ? PAL.STONE_LIGHT : baseCol);
          setV(g, x, y, z, tintHex(cBase, strataShade * damp * jitter), 'stone');
        }
      }
    }
  }
}

function drawBoneSegment(g, x0, y0, z0, x1, y1, z1, r = 0.65) {
  const steps = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.8));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bx = x0 + (x1 - x0) * t;
    const by = y0 + (y1 - y0) * t;
    const bz = z0 + (z1 - z0) * t;
    const isKnob = t < 0.16 || t > 0.84;
    const rr = isKnob ? r + 0.35 : r;
    const sp = Math.ceil(rr);
    for (let dy = -sp; dy <= sp; dy += 1) {
      for (let dz = -sp; dz <= sp; dz += 1) {
        for (let dx = -sp; dx <= sp; dx += 1) {
          if (Math.hypot(dx, dy, dz) > rr + 0.15) continue;
          const col = dy < 0 ? PAL.BONE_SHADE : isKnob ? PAL.BONE_LIGHT : PAL.BONE_MID;
          setV(g, bx + dx, by + dy, bz + dz, col, 'ashlar');
        }
      }
    }
  }
}

function drawGnawedSkull(g, cx, cy, cz) {
  // Compact weathered horned beast skull resting on front apron
  for (let dy = -1; dy <= 3; dy += 1) {
    for (let dz = -2; dz <= 3; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const snoutT = dz > 0 ? 0.62 : 1.0;
        const d = Math.hypot(dx / (2.2 * snoutT), dy / 2.2, dz / 3.0);
        if (d > 1.0) continue;
        // Hollow eye sockets & snout bridge
        if (dy === 1 && dz === 1 && Math.abs(dx) === 1) {
          setV(g, cx + dx, cy + dy, cz + dz, PAL.BONE_HOLLOW, 'stone');
          continue;
        }
        const col = dy >= 2 ? PAL.BONE_LIGHT : dy <= 0 ? PAL.BONE_SHADE : PAL.BONE_MID;
        setV(g, cx + dx, cy + dy, cz + dz, col, 'ashlar');
      }
    }
  }
  // Curved swept horns flanking skull
  for (const s of [-1, 1]) {
    setV(g, cx + s * 2, cy + 2, cz - 1, PAL.BONE_SHADE, 'ashlar');
    setV(g, cx + s * 3, cy + 3, cz - 1, PAL.BONE_MID, 'ashlar');
    setV(g, cx + s * 3, cy + 4, cz - 2, PAL.BONE_LIGHT, 'ashlar');
  }
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_M,
    materialKeys: MATERIAL_KEYS,
  });

  const cx = 36;
  const moundZ = 25;

  // 1. Organic rocky hillside mound grounded at y = 0 (footprint x=5..67, z=5..57, peak y~31)
  for (let z = 5; z <= 57; z += 1) {
    for (let x = 5; x <= 67; x += 1) {
      const warp = Math.sin(x * 0.22 + z * 0.17) * 0.08 + Math.cos(x * 0.37 - z * 0.29) * 0.05;
      const dx = (x - cx) / 29;
      const dz = (z - moundZ) / 19;
      const d = Math.hypot(dx, dz) + warp;

      // Clawed front talus apron extending toward +Z
      const apronZ = (z - 38) / 18;
      const apronX = (x - cx) / 25;
      const ad = Math.hypot(apronX, apronZ) + warp * 0.6;
      const inApron = z >= 28 && z <= 57 && ad <= 1.0;

      if (d > 1.02 && !inApron) continue;

      let h = 0;
      if (d <= 1.02) {
        const ridge = Math.cos((x - cx) * 0.12) * 1.8;
        h = Math.max(h, Math.round((30 + ridge) * Math.pow(Math.max(0, 1 - d * d), 0.72)));
      }
      if (inApron) {
        const clawGroove = (z > 38 && z < 53 && Math.abs(Math.sin((x - cx) * 0.85)) < 0.28) ? 1 : 0;
        const ah = Math.max(1, Math.round(5 * Math.pow(Math.max(0, 1 - ad), 0.8) - clawGroove));
        h = Math.max(h, ah);
      }

      for (let y = 0; y <= h; y += 1) {
        const n = hash3(x, y, z);
        const strata = (Math.floor((y + Math.sin(x * 0.2) * 1.5) / 4) & 1) ? 0.91 : 1.06;
        const damp = y <= 1 ? 0.76 : y <= 3 ? 0.88 : 1.0;
        let col = PAL.SOIL_LOAM;
        let mat = 'soil';
        if (y === h && d < 0.82 && z < 36 && n > 0.36) {
          col = n > 0.78 ? PAL.MOSS_OLIVE : n > 0.56 ? PAL.MOSS_LIGHT : PAL.MOSS_DARK;
          mat = 'foliage';
        } else if (y === h && z >= 38) {
          col = tintHex(n > 0.62 ? PAL.SOIL_DUST : n > 0.3 ? PAL.SOIL_CLAY : PAL.SOIL_DARK, damp);
        } else if (y < h - 1 && (n > 0.76 || (y <= 5 && n > 0.55))) {
          col = tintHex(n > 0.88 ? PAL.STONE_SLATE : PAL.STONE_DARK, strata * damp);
          mat = 'stone';
        } else {
          col = tintHex(n > 0.58 ? PAL.SOIL_CLAY : n > 0.26 ? PAL.SOIL_LOAM : PAL.SOIL_DARK, strata * damp);
        }
        setV(g, x, y, z, col, mat);
      }
    }
  }

  // 2. Heavy fractured crag boulders framing the cave mouth (strictly outside clear mouth!)
  fillBoulder(g, 19, 10, 31, 7.6, 10.2, 8.2, PAL.STONE_GREY, true);
  fillBoulder(g, 53, 9, 32, 7.2, 9.4, 8.0, PAL.STONE_WARM, true);
  fillBoulder(g, 24, 19, 29, 6.4, 6.0, 6.6, PAL.STONE_DARK, false);
  fillBoulder(g, 48, 18, 29, 6.2, 5.8, 6.4, PAL.STONE_GREY, false);
  fillBoulder(g, 36, 24, 28, 11.4, 5.4, 7.6, PAL.STONE_GREY, true); // Overhanging rocky cave lintel arch
  fillBoulder(g, 36, 22, 36, 7.8, 3.6, 5.0, PAL.STONE_SLATE, true); // Jutting crag brow framing cave shadow
  fillBoulder(g, 14, 5, 42, 5.0, 4.6, 4.8, PAL.STONE_WARM, false);
  fillBoulder(g, 57, 4, 43, 4.8, 4.2, 4.6, PAL.STONE_DARK, false);
  fillBoulder(g, 20, 6, 16, 6.2, 5.2, 5.6, PAL.STONE_SLATE, false);
  fillBoulder(g, 50, 7, 17, 6.4, 5.6, 5.8, PAL.STONE_DARK, false);

  // 3. Carve WIDE-OPEN deep recessed +Z burrow tunnel AFTER boulders so mouth is 100% unobstructed!
  for (let z = 14; z <= 57; z += 1) {
    // Tunnel tapers slightly deeper inside and flares gently at outer rocky brow (z = 34..42)
    const t = Math.max(0, Math.min(1, (z - 14) / 28));
    const rx = 8.4 + t * 4.4;
    const ry = 8.5 + t * 4.2;
    const floorY = z <= 36 ? 2 : 1;
    for (let y = floorY; y <= 24; y += 1) {
      for (let x = 18; x <= 54; x += 1) {
        const dx = (x - cx) / rx;
        const dy = (y - (floorY + 3.2)) / ry;
        const archJit = (Math.sin(x * 0.45 + z * 0.3) * 0.06);
        if (dx * dx + dy * dy + archJit > 1.0) continue;
        if (z === 14 || z === 15) {
          setV(g, x, y, z, PAL.SOIL_SHADOW, 'soil');
        } else if (z <= 19 && dx * dx + dy * dy > 0.78) {
          setV(g, x, y, z, PAL.SOIL_DEEP, 'soil');
        } else {
          clearV(g, x, y, z);
        }
      }
    }
  }
  // Smooth shadowed earthen cave threshold floor dipping outward toward +Z
  for (let z = 16; z <= 42; z += 1) {
    for (let x = 25; x <= 47; x += 1) {
      if (Math.abs(x - cx) > 12) continue;
      const n = hash3(x, 2, z);
      const col = z < 24 ? PAL.SOIL_SHADOW : z < 32 ? PAL.SOIL_DEEP : n > 0.5 ? PAL.SOIL_DARK : PAL.SOIL_LOAM;
      setV(g, x, 1, z, col, 'soil');
      if (z <= 34 && Math.abs(x - cx) <= 10) setV(g, x, 2, z, col, 'soil');
    }
  }

  // 4. Matted pelt bedding & dry leaf litter nested visibly inside the shadowed burrow mouth
  for (let z = 20; z <= 36; z += 1) {
    for (let x = 27; x <= 45; x += 1) {
      const pd = Math.hypot((x - (cx + 1)) / 8.5, (z - 28) / 7.5);
      if (pd > 1.0) continue;
      const n = hash3(x, 3, z);
      if (pd > 0.72 && n < 0.35) continue;
      const isLeafRim = pd > 0.62 && n > 0.52;
      const fCol = isLeafRim
        ? (n > 0.75 ? PAL.LEAF_DRY : PAL.MOSS_DARK)
        : (n > 0.72 ? PAL.FUR_LIGHT : n > 0.44 ? PAL.FUR_TAWNY : n > 0.2 ? PAL.FUR_RUSSET : PAL.FUR_DARK);
      setV(g, x, 2, z, fCol, isLeafRim ? 'foliage' : 'fur');
      if (pd < 0.65 && n > 0.45) {
        setV(g, x, 3, z, n > 0.78 ? PAL.FUR_LIGHT : PAL.FUR_TAWNY, 'fur');
      }
    }
  }

  // 5. Twisted overhanging dark timber roots gripping the rocky arch brow
  const roots = [
    [[23, 22, 34], [25, 17, 36], [24, 10, 38], [22, 3, 41]],
    [[49, 21, 34], [47, 15, 36], [48, 9, 39], [50, 3, 42]],
    [[30, 27, 31], [34, 23, 37], [39, 21, 39]],
  ];
  for (const pts of roots) {
    for (let s = 0; s < pts.length - 1; s += 1) {
      const a = pts[s];
      const b = pts[s + 1];
      const steps = 14;
      for (let i = 0; i <= steps; i += 1) {
        const t = i / steps;
        const rx = a[0] + (b[0] - a[0]) * t;
        const ry = a[1] + (b[1] - a[1]) * t;
        const rz = a[2] + (b[2] - a[2]) * t;
        setV(g, rx, ry, rz, PAL.WOOD_DARK, 'timber');
        setV(g, rx, ry + 1, rz, PAL.WOOD_BARK, 'timber');
        setV(g, rx + (s & 1 ? 1 : -1), ry, rz, PAL.WOOD_DARK, 'timber');
      }
    }
  }

  // 6. Gnawed bleached bone scatter & horned beast skull on front entrance apron
  drawGnawedSkull(g, 28, 3, 44);
  drawBoneSegment(g, 36, 3, 43, 43, 2, 49, 0.7);
  drawBoneSegment(g, 41, 2, 41, 47, 2, 45, 0.6);
  drawBoneSegment(g, 24, 2, 48, 31, 2, 51, 0.55);
  // Curved discarded rib bones near right apron
  for (const rzOff of [0, 3]) {
    drawBoneSegment(g, 45, 2, 37 + rzOff, 49, 4, 38 + rzOff, 0.45);
    drawBoneSegment(g, 49, 4, 38 + rzOff, 51, 2, 40 + rzOff, 0.45);
  }

  // 7. Gnawed timber branches scattered outside the den entrance
  const branches = [
    { x0: 21, z0: 44, x1: 12, z1: 50, y0: 3, y1: 2 },
    { x0: 49, z0: 42, x1: 60, z1: 49, y0: 3, y1: 2 },
    { x0: 32, z0: 49, x1: 40, z1: 54, y0: 2, y1: 1 },
  ];
  for (const br of branches) {
    const steps = 16;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const bx = br.x0 + (br.x1 - br.x0) * t;
      const by = br.y0 + (br.y1 - br.y0) * t;
      const bz = br.z0 + (br.z1 - br.z0) * t;
      const isEnd = s === 0 || s === steps;
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (Math.hypot(dx, dz) > 1.05) continue;
          setV(g, bx + dx, by, bz + dz, isEnd ? PAL.WOOD_GNAWED : PAL.WOOD_BARK, isEnd ? 'endgrain' : 'timber');
        }
      }
    }
  }

  // 8. Scattered wild beast fur tufts snagged on flanking boulders & ground apron
  const furTufts = [
    [25, 9, 37],
    [47, 8, 37],
    [33, 3, 41],
    [41, 3, 42],
    [30, 2, 47],
    [45, 2, 48],
    [36, 17, 39],
  ];
  for (let i = 0; i < furTufts.length; i += 1) {
    const [fx, fy, fz] = furTufts[i];
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        const n = hash3(fx + dx, fy, fz + dz);
        if (n < 0.35) continue;
        const col = n > 0.72 ? PAL.FUR_LIGHT : n > 0.48 ? PAL.FUR_TAWNY : PAL.FUR_DARK;
        setV(g, fx + dx, fy, fz + dz, col, 'fur');
        if (n > 0.68) setV(g, fx + dx, fy + 1, fz + dz, PAL.FUR_LIGHT, 'fur');
      }
    }
  }

  // 9. Rich dry moss & fern tufts crowning the hillside rim and boulder shoulders
  const mossSpots = [
    [16, 12, 22], [29, 27, 17], [44, 26, 19], [53, 14, 25], [36, 29, 15],
    [22, 18, 32], [50, 17, 33], [36, 26, 35],
  ];
  for (const [mx, my, mz] of mossSpots) {
    for (let dy = 0; dy < 3; dy += 1) {
      setV(g, mx, my + dy, mz, dy === 2 ? PAL.MOSS_OLIVE : dy === 1 ? PAL.MOSS_LIGHT : PAL.MOSS_DARK, 'foliage');
      setV(g, mx + 1, my, mz + 1, PAL.MOSS_DEEP, 'foliage');
      setV(g, mx - 1, my, mz, PAL.MOSS_DARK, 'foliage');
    }
  }

  // Ground any stray floating tuft cleanly
  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

function buildHandle(idOrOpts = {}, maybeOpts) {
  const opts = (typeof idOrOpts === 'string' ? maybeOpts : idOrOpts) || {};
  const lod = opts.lodLevel ?? opts.lod ?? 0;
  const rawGrid = buildGrid();
  opts.inspectGrid?.(rawGrid, 'root');
  const meshGrid = lod >= 1 ? rawGrid.downsample(2) : rawGrid;
  const mesh = meshGrid.meshWithBakedAO();
  const s = mesh.stats || {};
  return {
    assetId: ENTRY_ID,
    entryId: ENTRY_ID,
    ENTRY_ID,
    spec,
    buffers: mesh.buffers,
    bounds: mesh.bounds,
    stats: {
      vertexCount: s.vertexCount ?? 0,
      triangleCount: s.triangleCount ?? 0,
      quadCount: s.quadCount ?? 0,
      drawCalls: s.drawCalls ?? mesh.buffers.length,
      solidVoxels: s.solidVoxels ?? 0,
      distinctColorCount: s.distinctColorCount ?? 0,
      voxelSizeMeters: meshGrid.voxelSizeMeters,
      hasBakedAO: Boolean(s.hasBakedAO ?? true),
    },
    interactionSockets,
    atomicSpec: ATOMIC_SPEC,
    ATOMIC_SPEC,
    disposed: false,
    isDisposed: false,
    dispose() {
      this.disposed = true;
      this.isDisposed = true;
    },
  };
}

export function build(idOrOpts = {}, maybeOpts) {
  return buildHandle(idOrOpts, maybeOpts);
}

export function buildVisual(idOrOpts = {}, maybeOpts) {
  return buildHandle(idOrOpts, maybeOpts);
}

export default {
  ENTRY_ID,
  entryId,
  ASSET_ID,
  spec,
  interactionSockets,
  ATOMIC_SPEC,
  atomicSpec,
  build,
  buildVisual,
};
