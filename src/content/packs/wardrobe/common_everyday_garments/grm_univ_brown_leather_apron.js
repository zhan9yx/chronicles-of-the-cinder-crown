import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'grm_univ_brown_leather_apron';
export const VOXEL_SIZE = 0.015625;

const ALLOWED_MATERIALS = Object.freeze(['fur', 'iron']);
const ALLOWED_AGE_COHORTS = Object.freeze(['young_adult', 'adult', 'middle_aged', 'elder']);
const ALLOWED_SEXES = Object.freeze(['male', 'female', 'unisex']);
const ALLOWED_RACES = Object.freeze([
  'human', 'elf', 'half_elf', 'dwarf', 'halfling', 'gnome',
  'half_orc', 'goliath', 'tiefling', 'aasimar', 'dragonborn',
  'bladekin', 'myconid_kin',
]);
const REQUIRED_BONES = Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R']);
const WORLD_TAGS = Object.freeze(['garment', 'common_everyday', 'upper', 'apron', 'leather']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['outer_top', 'upper_outfit']),
    tags: WORLD_TAGS,
  }),
});

export const garmentMeta = Object.freeze({
  category: 'garment',
  subKind: 'upper',
  standardId: 'garment.upper',
  hostSlot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  requiredBones: REQUIRED_BONES,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
});

export const furnishingMeta = Object.freeze({
  category: 'garment',
  subKind: 'upper',
  standardId: 'garment.upper',
});

export const GARMENT_DESCRIPTOR = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  category: 'garment',
  subKind: 'upper',
  standardId: 'garment.upper',
  hostSlot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ALLOWED_MATERIALS,
  requiredBones: REQUIRED_BONES,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
});

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash3(x, y, z, seed = 17) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function mixHex(a, b, t) {
  const k = clamp(t, 0, 1);
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  return (Math.round(ar + (br - ar) * k) << 16) | (Math.round(ag + (bg - ag) * k) << 8) | Math.round(ab + (bb - ab) * k);
}

function createCleanGrid(w, h, d, vs) {
  const g = grid(w, h, d, vs);
  const primary = ALLOWED_MATERIALS[0];
  g.materialKeys = [primary];
  g._matIndexByKey = new Map([[primary, 1]]);
  return g;
}

function groundToZero(g) {
  const { dimX, dimY, dimZ, cells, _strideY, _strideZ } = g;
  let minY = dimY;
  for (let y = 0; y < dimY; y++) {
    for (let z = 0; z < dimZ; z++) {
      for (let x = 0; x < dimX; x++) {
        if (cells[x + y * _strideY + z * _strideZ] >>> 24) {
          minY = y;
          y = dimY; z = dimZ; break;
        }
      }
    }
  }
  if (minY > 0 && minY < dimY) {
    const ng = createCleanGrid(dimX, dimY, dimZ, g.voxelSizeMeters);
    for (let y = minY; y < dimY; y++) {
      for (let z = 0; z < dimZ; z++) {
        for (let x = 0; x < dimX; x++) {
          const v = cells[x + y * _strideY + z * _strideZ];
          const slot = v >>> 24;
          if (!v || slot === 0) continue;
          ng.set(x, y - minY, z, v & 0xffffff, g.materialKeys[slot - 1]);
        }
      }
    }
    return ng;
  }
  return g;
}

function downsampleLod1(src) {
  const nw = Math.max(1, Math.ceil(src.dimX / 2));
  const nh = Math.max(1, Math.ceil(src.dimY / 2));
  const nd = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = createCleanGrid(nw, nh, nd, src.voxelSizeMeters * 2);
  const { dimX, dimY, dimZ, cells, _strideY, _strideZ } = src;
  for (let y = 0; y < nh; y++) {
    for (let z = 0; z < nd; z++) {
      for (let x = 0; x < nw; x++) {
        let pickRgb = 0, pickMat = null, bestCount = 0;
        const counts = new Map();
        for (let oy = 0; oy < 2; oy++) {
          const sy = y * 2 + oy;
          if (sy >= dimY) continue;
          for (let oz = 0; oz < 2; oz++) {
            const sz = z * 2 + oz;
            if (sz >= dimZ) continue;
            for (let ox = 0; ox < 2; ox++) {
              const sx = x * 2 + ox;
              if (sx >= dimX) continue;
              const v = cells[sx + sy * _strideY + sz * _strideZ];
              const slot = v >>> 24;
              if (!v || slot === 0) continue;
              const mk = src.materialKeys[slot - 1];
              const c = (counts.get(mk) || 0) + 1;
              counts.set(mk, c);
              if (c > bestCount) {
                bestCount = c;
                pickMat = mk;
                pickRgb = v & 0xffffff;
              }
            }
          }
        }
        if (pickMat) dst.set(x, y, z, pickRgb, pickMat);
      }
    }
  }
  dst.pruneFloatingVoxels();
  return dst;
}

function leatherColor(x, y, z, isStrap) {
  const h = hash3(x, y, z, 29);
  const grain = Math.sin(y * 0.5 + x * 0.7) * 0.5 + 0.5;
  const dark = isStrap ? 0x3b2214 : 0x4b2c1a;
  const mid = isStrap ? 0x5d3720 : 0x724529;
  const hi = isStrap ? 0x805030 : 0x99613a;
  return mixHex(mixHex(dark, mid, clamp(0.45 + grain * 0.35, 0, 1)), hi, h * 0.34);
}

function ironColor(x, y, z) {
  const h = hash3(x, y, z, 71);
  return mixHex(mixHex(0x3a4047, 0x6f7782, h * 0.72), 0xaeb7c2, h > 0.75 ? 0.55 : 0.14);
}

function sculpt(g) {
  const cx = 14;
  const cz = 11;
  const waistY = 32;
  const bibTopY = 46;
  const neckTopY = 54; // 55 * 0.015625 = 0.859m heavy craft apron

  // Split-leg heavy leather skirt (y=0..waistY, split from y=0..16)
  for (let y = 0; y <= waistY; y++) {
    const f = y / waistY;
    const halfW = Math.round(10.8 - f * 1.4);
    const baseZ = cz + 6 + Math.round((1.0 - f) * 1.4);
    for (let dx = -halfW; dx <= halfW; dx++) {
      if (y <= 15 && Math.abs(dx) <= 1) continue; // split-leg freedom gap
      const curve = Math.round((dx * dx) / 38);
      const z = baseZ - curve;
      g.set(cx + dx, y, z, leatherColor(cx + dx, y, z, false), 'fur');
      g.set(cx + dx, y, z - 1, leatherColor(cx + dx, y, z - 1, false), 'fur');
    }
  }

  // Heavy leather chest bib (y=waistY..bibTopY)
  for (let y = waistY; y <= bibTopY; y++) {
    const f = (y - waistY) / (bibTopY - waistY);
    const halfW = Math.round(9.4 - f * 2.2);
    const zFront = cz + 6;
    for (let dx = -halfW; dx <= halfW; dx++) {
      const curve = Math.round((dx * dx) / 48);
      const z = zFront - curve;
      g.set(cx + dx, y, z, leatherColor(cx + dx, y, z, false), 'fur');
      g.set(cx + dx, y, z - 1, leatherColor(cx + dx, y, z - 1, false), 'fur');
    }
  }

  // Forged iron D-rings / chest buckle rivets at bib top corners
  for (const side of [-1, 1]) {
    const rx = cx + side * 6;
    g.set(rx, bibTopY, cz + 6, ironColor(rx, bibTopY, cz + 6), 'iron');
    g.set(rx, bibTopY - 1, cz + 6, ironColor(rx, bibTopY - 1, cz + 6), 'iron');
    g.set(rx, bibTopY - 1, cz + 5, ironColor(rx, bibTopY - 1, cz + 5), 'iron');
  }
  // Iron waist rivets & blacksmith hammer loop on right hip
  for (const rx of [cx - 7, cx + 7]) {
    g.set(rx, waistY, cz + 6, ironColor(rx, waistY, cz + 6), 'iron');
  }
  for (let dy = 0; dy <= 2; dy++) {
    g.set(cx + 10, waistY - 2 - dy, cz + 2, ironColor(cx + 10, waistY - 2 - dy, cz + 2), 'iron');
  }
  g.set(cx + 10, waistY - 4, cz + 1, ironColor(cx + 10, waistY - 4, cz + 1), 'iron');
  g.set(cx + 10, waistY - 4, cz + 0, ironColor(cx + 10, waistY - 4, cz + 0), 'iron');
  g.set(cx + 9, waistY - 2, cz + 2, ironColor(cx + 9, waistY - 2, cz + 2), 'iron');

  // Continuous 360-degree wrap-around waist belt enclosing hollow torso (y=waistY-1..waistY+1)
  const rxWaist = 9.8;
  const rzWaist = 6.5;
  for (let y = waistY - 1; y <= waistY + 1; y++) {
    for (let a = 0; a < Math.PI * 2; a += 0.06) {
      const wx = Math.round(cx + Math.cos(a) * rxWaist);
      const wz = Math.round(cz + Math.sin(a) * rzWaist);
      g.set(wx, y, wz, leatherColor(wx, y, wz, true), 'fur');
      g.set(wx, y, wz + (wz >= cz ? -1 : 1), leatherColor(wx, y, wz, true), 'fur');
    }
  }
  // Rear iron belt buckle
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      if (dy === 0 && Math.abs(dx) <= 1) continue;
      g.set(cx + dx, waistY + dy, cz - 7, ironColor(cx + dx, waistY + dy, cz - 7), 'iron');
    }
  }
  g.set(cx, waistY, cz - 7, ironColor(cx, waistY, cz - 7), 'iron');

  // Continuous 6-connected leather neck halter strap loop rising from bib D-rings over shoulders
  const strapPts = (side) => [
    [cx + side * 6, bibTopY - 1, cz + 5],
    [cx + side * 6, bibTopY + 3, cz + 4],
    [cx + side * 5, neckTopY, cz + 2],
    [cx + side * 5, neckTopY, cz - 2],
    [cx + side * 4, bibTopY + 4, cz - 5],
    [cx + side * 4, bibTopY, cz - 6],
  ];
  const drawStrapSeg = (a, b) => {
    const steps = Math.max(1, Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]) + Math.abs(b[2] - a[2]));
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const sx = Math.round(a[0] + (b[0] - a[0]) * f);
      const sy = Math.round(a[1] + (b[1] - a[1]) * f);
      const sz = Math.round(a[2] + (b[2] - a[2]) * f);
      for (let ox = 0; ox <= 1; ox++) {
        for (let oy = 0; oy <= 1; oy++) {
          for (let oz = 0; oz <= 1; oz++) {
            const tx = sx + ox, ty = sy + oy, tz = sz + oz;
            g.set(tx, ty, tz, leatherColor(tx, ty, tz, true), 'fur');
          }
        }
      }
    }
  };
  for (const side of [-1, 1]) {
    const pts = strapPts(side);
    for (let i = 0; i < pts.length - 1; i++) {
      drawStrapSeg(pts[i], pts[i + 1]);
    }
  }
  drawStrapSeg([cx - 4, bibTopY, cz - 6], [cx + 4, bibTopY, cz - 6]);
}

function buildWearablePayload(g) {
  const { dimX, dimY, dimZ, cells, _strideY, _strideZ } = g;
  const buckets = Object.fromEntries(REQUIRED_BONES.map((b) => [b, []]));
  for (let y = 0; y < dimY; y++) {
    for (let z = 0; z < dimZ; z++) {
      for (let x = 0; x < dimX; x++) {
        const v = cells[x + y * _strideY + z * _strideZ];
        const slot = v >>> 24;
        if (!v || slot === 0) continue;
        const entryVox = { x, y, z, color: v & 0xffffff, material: g.materialKeys[slot - 1] };
        if (y >= 44) {
          if (x < dimX / 2 - 2) buckets['shoulder.L'].push(entryVox);
          else if (x > dimX / 2 + 2) buckets['shoulder.R'].push(entryVox);
          else buckets.chest.push(entryVox);
        } else if (y >= 32) {
          buckets.chest.push(entryVox);
        } else if (y >= 20) {
          buckets.spine.push(entryVox);
        } else {
          buckets.pelvis.push(entryVox);
        }
      }
    }
  }
  return {
    id: ITEM_ID,
    rigSchema: 'voxel_v3_wearable',
    hostSlot: garmentMeta.hostSlot,
    mountSlot: garmentMeta.mountSlot,
    mountSlots: garmentMeta.mountSlots,
    layer: garmentMeta.layer,
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: ALLOWED_MATERIALS,
    allowedAgeCohorts: ALLOWED_AGE_COHORTS,
    allowedSexes: ALLOWED_SEXES,
    allowedRaces: ALLOWED_RACES,
    wearableParts: REQUIRED_BONES.map((bone) => ({ bone, voxels: buckets[bone] })),
  };
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}, _ctx = {}) {
  const opts = typeof idOrOpts === 'object' && idOrOpts !== null ? idOrOpts : (maybeOpts || {});
  const id = typeof idOrOpts === 'string' ? idOrOpts : ITEM_ID;
  const lod = opts.lodLevel ?? opts.lod ?? 0;

  let g = createCleanGrid(29, 56, 24, VOXEL_SIZE);
  sculpt(g);
  g.pruneFloatingVoxels();
  g = groundToZero(g);
  g.pruneFloatingVoxels();

  if (lod >= 1) {
    g = downsampleLod1(g);
  }
  if (typeof opts.inspectGrid === 'function') {
    opts.inspectGrid(g);
  }
  return finish(id, g, opts, {
    category: 'garment',
    subKind: 'upper',
    materialKeys: ALLOWED_MATERIALS,
    atomicSpec,
    garmentMeta,
    furnishingMeta,
  });
}

export function buildVisual(ctx = {}) {
  if (ctx && ctx.mode === 'wearable') {
    let g = null;
    build(ITEM_ID, { lodLevel: 0, inspectGrid: (gr) => { g = gr; } }, ctx);
    return buildWearablePayload(g);
  }
  return build(ITEM_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_wardrobe_common_everyday_garments',
  name: '旧皮工匠长围裙',
  nameEn: 'Plain Leather Craft Apron',
  category: 'garment',
  subKind: 'upper',
  standardId: 'garment.upper',
  hostSlot: garmentMeta.hostSlot,
  mountSlot: garmentMeta.mountSlot,
  mountSlots: garmentMeta.mountSlots,
  layer: garmentMeta.layer,
  voxelSizeMeters: VOXEL_SIZE,
  materialKeys: ALLOWED_MATERIALS,
  allowedAgeCohorts: ALLOWED_AGE_COHORTS,
  allowedSexes: ALLOWED_SEXES,
  allowedRaces: ALLOWED_RACES,
  atomicSpec,
  garmentMeta,
  furnishingMeta,
  worldTags: WORLD_TAGS,
  build,
  buildVisual,
  createInstance,
});

export const ASSET_ENTRY = entry;
export const ENTRIES = Object.freeze([entry]);
export default entry;
