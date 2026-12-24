/**
 * @file src/content/packs/wardrobe/wave9c_v2/c7_cloth_hair_twin_loop_ear_plaits.js
 * Hero Wearable v3 Hair: Twin-Loop Ear Plaits with Brass Beads & Crimson Tassels.
 * Sculpted mahogany-auburn cranial dome with braided crown halo, hollow oval
 * ear-side coiled loops, brass bead collars, and flared crimson silk tassels.
 * Zero three imports. Zero U+00B7. Zero emoji. Zero top-level build().
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  hexNumberToString,
  scaleLinearHex,
} from '../../../../avatar/HumanoidBodyCage.js';

const KEY = 'c7_cloth_hair_twin_loop_ear_plaits';
const UNIT = 0.01;
const MAT_PALETTE = Object.freeze(['silk', 'brass', 'fabric']);
const SUPPORTED_MODES = Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: KEY,
  entryId: KEY,
  name: KEY,
  label: 'Twin-Loop Ear Plaits',
  labelZh: '双环耳侧编辫',
  hostSlot: 'hair',
  slot: 'hair',
  mountSlot: 'hair',
  mountSlots: Object.freeze(['hair']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 1,
  layerToken: 'L1',
  voxelSizeMeters: UNIT,
  materialId: 'silk',
  occludesBodyRegions: Object.freeze([]),
  requiredBones: Object.freeze(['head']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  hairCoexistence: Object.freeze({
    supportedVariants: SUPPORTED_MODES,
    neverCulls: Object.freeze(['HEAD']),
  }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function lerpU24(hexA, hexB, alpha) {
  const w = Math.min(1, Math.max(0, alpha));
  const r = Math.round(((hexA >> 16) & 255) + (((hexB >> 16) & 255) - ((hexA >> 16) & 255)) * w);
  const g = Math.round(((hexA >> 8) & 255) + (((hexB >> 8) & 255) - ((hexA >> 8) & 255)) * w);
  const b = Math.round((hexA & 255) + ((hexB & 255) - (hexA & 255)) * w);
  return (r << 16) | (g << 8) | b;
}

function makeAuburnColors(options) {
  const d = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const hairBase = normalizeHexNumber(d.primary, 0x4f2e22);
  const hairSheen = normalizeHexNumber(d.secondary, 0x9c6449);
  const silkRed = normalizeHexNumber(d.accent, 0xc44338);
  const goldBead = normalizeHexNumber(d.metal, 0xe2ba5e);

  const locks = [
    scaleLinearHex(hairBase, 0.48),
    scaleLinearHex(hairBase, 0.65),
    scaleLinearHex(hairBase, 0.82),
    hairBase,
    lerpU24(hairBase, hairSheen, 0.25),
    lerpU24(hairBase, hairSheen, 0.50),
    lerpU24(hairBase, hairSheen, 0.78),
    hairSheen,
  ];
  const tassels = [
    scaleLinearHex(silkRed, 0.60),
    silkRed,
    lerpU24(silkRed, 0xe87b6f, 0.45),
    lerpU24(silkRed, 0xf29f94, 0.55),
  ];
  const brass = [
    scaleLinearHex(goldBead, 0.68),
    goldBead,
    lerpU24(goldBead, 0xfae6aa, 0.52),
  ];

  return {
    primary: hexNumberToString(hairBase),
    secondary: hexNumberToString(hairSheen),
    accent: hexNumberToString(silkRed),
    metal: hexNumberToString(goldBead),
    locks,
    tassels,
    brass,
  };
}

function composeLoopPlaits(options) {
  const col = makeAuburnColors(options);
  const mode = SUPPORTED_MODES.includes(options?.hairVariant) ? options.hairVariant : 'hair.default';
  const compact = mode !== 'hair.default';
  const store = new Map();

  const write = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 144 || iy > 192) return;
    if (iy >= 173 && iy <= 188 && iz >= -6 && iz <= 3) {
      const ax = Math.abs(ix + 0.5);
      const inner = Math.max(1.5, (iy <= 174 ? 1.5 : iy <= 176 ? 2.5 : iy <= 177 ? 3.5 : iy <= 179 ? 4.5 : iy <= 180 ? 5.5 : iy <= 182 ? 6.5 : iy === 183 ? 7.5 : iy === 184 ? 8.5 : iy === 185 ? 9.5 : iy === 186 ? 10.5 : iy === 187 ? 11.5 : 12.5) - 0.5);
      const outer = (iy <= 179 ? 12.5 : iy <= 184 ? 13.5 : 14.5);
      if (ax >= inner && ax <= outer) return;
    }
    store.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone: 'head', region: 'HEAD' });
  };

  const lockShade = (x, y, z, bump = 0) => {
    const qx = Math.floor(x / 2);
    const qy = Math.floor(y / 2);
    const qz = Math.floor(z / 2);
    const n = Math.sin(qx * 0.8 + qy * 0.9 - qz * 0.5) * 0.14;
    const h = ((y - 156) / 30) * 0.34;
    const t = Math.max(0, Math.min(0.999, 0.30 + h + n + bump));
    return col.locks[Math.floor(t * col.locks.length)];
  };

  const cx = -0.5;
  const cy = 171.0;
  const cz = -1.0;

  // Cranial dome with clear face cavity
  for (let y = 160; y <= (compact ? 185 : 187); y += 1) {
    for (let z = -18; z <= 12; z += 1) {
      for (let x = -15; x <= 14; x += 1) {
        const dx = x - cx;
        const dy = y - cy;
        const dz = z - cz;
        if ((dx / 11.4) ** 2 + (dy / 13.7) ** 2 + (dz / 13.9) ** 2 < 1.0) continue;
        if (y >= 175 && y <= 181 && (dx / 12.1) ** 2 + (dy / 14.1) ** 2 + (dz / 14.1) ** 2 < 1.0) continue;
        if (y >= 175 && y <= 181 && z >= 10 && Math.abs(dx) <= 8.0) continue;
        if (z === -13 && y >= 165 && y <= 178 && Math.abs(dx) <= 9.5) continue;
        const shell = (dx / 13.8) ** 2 + (dy / (compact ? 14.7 : 16.0)) ** 2 + (dz / 15.8) ** 2;
        if (shell > 1.0) continue;
        if (dz > 2.8 && y < 173.6 + 0.04 * dx * dx) continue;
        if (dz > 0.6 && y < 166.5 && Math.abs(dx) < 11.2) continue;

        const isPart = Math.abs(dx) < 1.0 && y > 180.5 && dz > -7;
        write(x, y, z, lockShade(x, y, z, isPart ? -0.25 : 0.04), 'silk');
      }
    }
  }

  // Braided crown halo band curving over top of head behind forehead
  for (let i = 0; i <= 48; i += 1) {
    const phi = -Math.PI * 0.46 + (i / 48) * Math.PI * 0.92;
    const bx = cx + Math.sin(phi) * 13.5;
    const by = cy + 6.0 + Math.cos(phi) * 9.8;
    const bz = cz + 0.5 + Math.sin(i * 0.7) * 0.5;
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          if (dx * dx + dy * dy + dz * dz <= 2.3) {
            const px = Math.round(bx + dx);
            const py = Math.round(by + dy);
            const pz = Math.round(bz + dz);
            const innerCheck = ((px - cx) / 11.6) ** 2 + ((py - cy) / 13.8) ** 2 + ((pz - cz) / 14.0) ** 2;
            if (innerCheck < 1.0) continue;
            if (py >= 175 && py <= 181 && ((px - cx) / 12.1) ** 2 + ((py - cy) / 14.1) ** 2 + ((pz - cz) / 14.1) ** 2 < 1.0) continue;
            write(px, py, pz, lockShade(px, py, pz, i % 4 < 2 ? 0.22 : -0.06), 'silk');
          }
        }
      }
    }
  }

  // Symmetric coiled oval twin-loop ear plaits with brass bead collars and crimson tassels
  for (const sgn of [-1, 1]) {
    const loopCenterX = cx + sgn * 16.0;
    const loopCenterY = 165.0;
    const loopCenterZ = -1.0;

    // Anchor strut connecting temple hair shell firmly to the top of the loop
    for (let s = 0; s <= 12; s += 1) {
      const f = s / 12;
      const ax = cx + sgn * (11.5 + f * 4.5);
      const ay = 171.2 - f * 1.4;
      for (let oy = -2; oy <= 2; oy += 1) {
        for (let oz = -2; oz <= 2; oz += 1) {
          if (oy * oy + oz * oz <= 4.2) {
            const px = Math.round(ax);
            const py = Math.round(ay + oy);
            const pz = Math.round(loopCenterZ + oz);
            if (((px - cx) / 11.4) ** 2 + ((py - cy) / 13.7) ** 2 + ((pz - cz) / 13.9) ** 2 < 1.0) continue;
            write(px, py, pz, lockShade(px, py, pz, -0.05), 'silk');
          }
        }
      }
    }

    // Hollow vertical oval braided ring
    const segs = 54;
    for (let i = 0; i < segs; i += 1) {
      const ang = (i / segs) * Math.PI * 2;
      const rx = loopCenterX + sgn * Math.cos(ang) * 3.6;
      const ry = loopCenterY + Math.sin(ang) * 6.4;
      const rz = loopCenterZ + Math.cos(ang * 2) * 0.7;
      for (let dx = -1; dx <= 1; dx += 1) {
        for (let dy = -1; dy <= 1; dy += 1) {
          for (let dz = -1; dz <= 1; dz += 1) {
            if (dx * dx + dy * dy + dz * dz <= 2.2) {
              const bump = (i % 6 < 3) ? 0.20 : -0.14;
              write(rx + dx, ry + dy, rz + dz, lockShade(rx + dx, ry + dy, rz + dz, bump), 'silk');
            }
          }
        }
      }
    }

    // Brass bead collar clasping the base of each loop
    const beadY = loopCenterY - 7.5;
    for (let by = beadY - 1; by <= beadY + 1; by += 1) {
      const br = by === beadY ? 2.4 : 1.9;
      for (let ox = -2; ox <= 2; ox += 1) {
        for (let oz = -2; oz <= 2; oz += 1) {
          if (ox * ox + oz * oz <= br * br) {
            const bi = by === beadY && (ox + oz) >= 0 ? 2 : by < beadY ? 0 : 1;
            write(loopCenterX + ox, by, loopCenterZ + oz, col.brass[bi], 'brass');
          }
        }
      }
    }

    // Flared crimson silk tassel ending cleanly at y=148 (above shoulder/torso bounds)
    for (let t = 1; t <= 8; t += 1) {
      const ty = beadY - 1 - t;
      const tr = 1.15 + (t / 8) * 1.15;
      for (let ox = -2; ox <= 2; ox += 1) {
        for (let oz = -2; oz <= 2; oz += 1) {
          if (ox * ox + oz * oz <= tr * tr) {
            const ti = Math.min(3, Math.floor(((t / 8) * 2.5 + ((ox + oz) & 1))));
            write(loopCenterX + ox, ty, loopCenterZ + oz, col.tassels[ti], 'fabric');
          }
        }
      }
    }
  }

  // Prune stray floating voxel clusters left disconnected by the ear clearance cutout
  const visited = new Set();
  let best = [];
  const dirs = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  for (const [k, v] of store) {
    if (visited.has(k)) continue;
    const comp = [v];
    visited.add(k);
    for (let i = 0; i < comp.length; i += 1) {
      const cur = comp[i];
      for (const [dx, dy, dz] of dirs) {
        const nk = `${cur.x + dx},${cur.y + dy},${cur.z + dz}`;
        const next = store.get(nk);
        if (next && !visited.has(nk)) {
          visited.add(nk);
          comp.push(next);
        }
      }
    }
    if (comp.length > best.length) best = comp;
  }

  return { voxels: best, palette: col, variant: mode };
}

function formatWearable(voxels) {
  const grouped = new Map();
  for (const v of voxels) {
    if (!grouped.has(v.bone)) grouped.set(v.bone, []);
    grouped.get(v.bone).push(v);
  }
  return {
    id: KEY,
    name: KEY,
    voxelSizeMeters: UNIT,
    hostSlot: 'hair',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hair',
    layer: 1,
    occludesBodyRegions: [],
    wearableParts: [...grouped.entries()].map(([bone, list]) => ({ bone, voxels: list })),
  };
}

function makeVoxelGrid(voxels, lodLevel) {
  let x0 = Infinity;
  let y0 = Infinity;
  let z0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  let z1 = -Infinity;
  for (const v of voxels) {
    x0 = Math.min(x0, v.x);
    y0 = Math.min(y0, v.y);
    z0 = Math.min(z0, v.z);
    x1 = Math.max(x1, v.x);
    y1 = Math.max(y1, v.y);
    z1 = Math.max(z1, v.z);
  }
  const s = lodLevel >= 1 ? 2 : 1;
  const pad = 2;
  const g = new VoxelCraftGrid(
    Math.ceil((x1 - x0 + 1) / s) + pad * 2,
    Math.ceil((y1 - y0 + 1) / s) + pad * 2,
    Math.ceil((z1 - z0 + 1) / s) + pad * 2,
    { voxelSizeMeters: UNIT * s, materialKeys: MAT_PALETTE }
  );
  for (const v of voxels) {
    g.set(
      Math.floor((v.x - x0) / s) + pad,
      Math.floor((v.y - y0) / s) + pad,
      Math.floor((v.z - z0) / s) + pad,
      v.color,
      v.material
    );
  }
  return g;
}

export function buildVisual(options = {}) {
  const args = options && typeof options === 'object' ? options : {};
  const data = composeLoopPlaits(args);
  const wearable = formatWearable(data.voxels);
  if (args.mode === 'wearable') return wearable;

  const lodLevel = args.lodLevel >= 1 || args.lod === 1 ? 1 : 0;
  const grid = makeVoxelGrid(data.voxels, lodLevel);
  const handle = buildCraftAssetHandle(KEY, grid, {
    lodLevel: 0,
    id: KEY,
    entryId: KEY,
    slot: 'hair',
    hostSlot: 'hair',
    mountSlots: ['hair'],
    layer: 1,
    materialId: 'silk',
    hairVariant: data.variant,
    garmentMeta: { ...ASSET_ENTRY, hairVariant: data.variant },
  });

  const meta = { ...ASSET_ENTRY, hairVariant: data.variant };
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats.drawCalls },
    wearable,
    grid,
    materialKeys: MAT_PALETTE,
    dyePalette: {
      primary: data.palette.primary,
      secondary: data.palette.secondary,
      accent: data.palette.accent,
      metal: data.palette.metal,
    },
    garmentMeta: meta,
    meta,
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
