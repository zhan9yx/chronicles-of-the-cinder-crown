import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'prop_univ_muddy_wood_wheelbarrow';
export const VOXEL_SIZE = 0.02;
const SUB_KIND = 'yard_clutter';
const STANDARD_ID = 'prop.yard';
const MATERIAL_KEYS = Object.freeze(['timber', 'iron', 'soil']);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['prop', 'common_everyday', SUB_KIND]),
    mounts: Object.freeze(['floor']),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'prop',
  subKind: SUB_KIND,
  dryShell: true,
  dryShellOnly: true,
  fluidContainers: Object.freeze([]),
});

function hash3(x, y, z, seed = 0) {
  let h = (Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647) ^ Math.imul(seed, 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

function rgb(r, g, b) {
  return (clampByte(r) << 16) | (clampByte(g) << 8) | clampByte(b);
}

function timberColor(x, y, z, dark = false, shift = 0) {
  const n = (hash3(x, y, Math.floor(z / 3), 17) - 0.5) * 16;
  const g = Math.sin(x * 1.1 + y * 0.9) * 7;
  const d = (dark ? -18 : 4) + shift;
  return rgb(142 + g + d + n, 102 + g * 0.72 + d * 0.65 + n, 62 + g * 0.45 + d * 0.4 + n);
}

function ironColor(x, y, z, bright = false) {
  const n = (hash3(x, y, z, 31) - 0.5) * 14;
  const b = bright ? 24 : 0;
  return rgb(72 + b + n, 76 + b + n, 84 + b + n);
}

function mudColor(x, y, z, wet = false) {
  const n = (hash3(x, y, z, 47) - 0.5) * 18;
  const d = wet ? -14 : 6;
  return rgb(94 + d + n, 72 + d * 0.8 + n, 50 + d * 0.6 + n);
}

function downsampleGrid2x(src, primaryKey) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);
  dg.materialKeys = [primaryKey];
  dg._matIndexByKey = new Map([[primaryKey, 1]]);
  for (let dy = 0; dy < dh; dy += 1) {
    for (let dz = 0; dz < dd; dz += 1) {
      for (let dx = 0; dx < dw; dx += 1) {
        let bestHex = 0;
        let bestMat = primaryKey;
        let bestScore = -1;
        for (let oy = 0; oy < 2; oy += 1) {
          const sy = dy * 2 + oy;
          if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = dz * 2 + oz;
            if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = dx * 2 + ox;
              if (sx >= src.dimX) continue;
              const v = src.get(sx, sy, sz);
              if (!v) continue;
              const mk = src.materialKeys[(v >>> 24) - 1] || primaryKey;
              const score = (mk !== primaryKey ? 3 : 1) + oy;
              if (score > bestScore) {
                bestScore = score;
                bestHex = v & 0xffffff;
                bestMat = mk;
              }
            }
          }
        }
        if (bestHex) dg.set(dx, dy, dz, bestHex, bestMat);
      }
    }
  }
  dg.pruneFloatingVoxels();
  return dg;
}

function drawLine3D(g, x0, y0, z0, x1, y1, z1, r, colorFn, mat) {
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = x0 + (x1 - x0) * t;
    const cy = y0 + (y1 - y0) * t;
    const cz = z0 + (z1 - z0) * t;
    const cr = Math.ceil(r);
    for (let dx = -cr; dx <= cr; dx++) {
      for (let dy = -cr; dy <= cr; dy++) {
        for (let dz = -cr; dz <= cr; dz++) {
          if (dx * dx + dy * dy + dz * dz <= r * r + 0.35) {
            const x = Math.round(cx + dx);
            const y = Math.round(cy + dy);
            const z = Math.round(cz + dz);
            if (x >= 0 && x < g.dimX && y >= 0 && y < g.dimY && z >= 0 && z < g.dimZ) {
              g.set(x, y, z, colorFn(x, y, z, t), mat);
            }
          }
        }
      }
    }
  }
}

function buildGrid() {
  // ~1.44m long (Z) x 0.68m tall (Y) x 0.66m wide (X) at 0.02m/vox
  const W = 34;
  const H = 35;
  const D = 73;
  const g = grid(W, H, D, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const cx = 17;
  const wheelY = 9;
  const wheelZ = 60;
  const wheelR = 9;

  // Spoked front wheel (timber felloe + +1v proud iron tire band + hub + 6 spokes)
  for (let y = 0; y <= wheelY + wheelR; y++) {
    for (let z = wheelZ - wheelR; z <= wheelZ + wheelR; z++) {
      const d = Math.hypot(y - wheelY, z - wheelZ);
      if (d >= wheelR - 1.0 && d <= wheelR + 0.15) {
        // Proud iron outer tire band
        const isMud = y <= 4 && hash3(cx, y, z, 5) > 0.3;
        for (let x = cx - 1; x <= cx + 1; x++) {
          g.set(x, y, z, isMud ? mudColor(x, y, z, y === 0) : ironColor(x, y, z, x === cx), isMud ? 'soil' : 'iron');
        }
      } else if (d >= wheelR - 2.6 && d < wheelR - 1.0) {
        // Timber wheel felloe
        const isMud = y <= 5 && hash3(cx, y, z, 9) > 0.45;
        for (let x = cx - 1; x <= cx + 1; x++) {
          g.set(x, y, z, isMud ? mudColor(x, y, z, false) : timberColor(x, y, z, false), isMud ? 'soil' : 'timber');
        }
      } else if (d <= 2.3) {
        // Wooden hub
        for (let x = cx - 2; x <= cx + 2; x++) {
          g.set(x, y, z, timberColor(x, y, z, true), 'timber');
        }
      }
    }
  }
  // 6 spokes connecting hub to felloe
  for (let k = 0; k < 6; k++) {
    const ang = (k * Math.PI) / 3;
    drawLine3D(
      g,
      cx, wheelY, wheelZ,
      cx, wheelY + Math.sin(ang) * (wheelR - 1.8), wheelZ + Math.cos(ang) * (wheelR - 1.8),
      0.7,
      (x, y, z) => (y <= 4 ? mudColor(x, y, z, false) : timberColor(x, y, z, false)),
      'timber'
    );
  }
  // Iron axle through wheel hub out to frame rails
  for (let x = cx - 5; x <= cx + 5; x++) {
    g.set(x, wheelY, wheelZ, ironColor(x, wheelY, wheelZ, true), 'iron');
    g.set(x, wheelY + 1, wheelZ, ironColor(x, wheelY + 1, wheelZ, false), 'iron');
  }

  // Twin long rear handle shafts angling gently from axle brackets back to rear handles
  for (const side of [-1, 1]) {
    const xFront = cx + side * 4.5;
    const xRear = cx + side * 13;
    drawLine3D(
      g,
      xFront, wheelY + 1, wheelZ,
      xRear, 19, 3,
      1.25,
      (x, y, z, t) => (t < 0.08 ? ironColor(x, y, z, true) : timberColor(x, y, z, t > 0.85, side * 5)),
      'timber'
    );
    // Iron axle bracket plates
    for (let y = wheelY; y <= wheelY + 3; y++) {
      for (let z = wheelZ - 1; z <= wheelZ + 1; z++) {
        g.set(Math.round(xFront), y, z, ironColor(xFront, y, z, y === wheelY + 3), 'iron');
      }
    }
    // Rear A-frame support legs down to minY === 0
    drawLine3D(
      g,
      cx + side * 10, 14, 21,
      cx + side * 10, 0, 21,
      1.25,
      (x, y, z) => (y <= 4 ? mudColor(x, y, z, y <= 1) : timberColor(x, y, z, true)),
      'timber'
    );
    // Diagonal leg brace forward
    drawLine3D(
      g,
      cx + side * 10, 4, 21,
      cx + side * 8, 12, 32,
      0.85,
      (x, y, z) => (y <= 5 ? mudColor(x, y, z, false) : timberColor(x, y, z, true)),
      'timber'
    );
  }
  // Crossbar tying rear legs together
  drawLine3D(g, cx - 10, 6, 21, cx + 10, 6, 21, 0.9, (x, y, z) => mudColor(x, y, z, false), 'soil');

  // Hollow open-tray flared plank wooden box (z=18..52, y=13..28)
  const zBack = 18;
  const zFront = 52;
  // Floor planks at y=13..14
  for (let z = zBack + 2; z <= zFront - 4; z++) {
    const seam = (z % 6 === 0);
    for (let x = cx - 9; x <= cx + 9; x++) {
      const isMud = hash3(x, 14, z, 61) > 0.72;
      g.set(x, 13, z, isMud ? mudColor(x, 13, z, true) : timberColor(x, 13, z, true), isMud ? 'soil' : 'timber');
      if (!seam) {
        g.set(x, 14, z, isMud ? mudColor(x, 14, z, false) : timberColor(x, 14, z, false, (Math.floor(z / 6) % 2) * 8), isMud ? 'soil' : 'timber');
      }
    }
  }
  // Flared side walls (left & right)
  for (let y = 14; y <= 28; y++) {
    const flareX = Math.round(((y - 14) / 14) * 4.5);
    const zTopFront = zFront - 4 + Math.round(((y - 14) / 14) * 4);
    for (const side of [-1, 1]) {
      const wx = cx + side * (9 + flareX);
      for (let z = zBack; z <= zTopFront; z++) {
        const isRim = y === 28;
        const isMud = y <= 17 && hash3(wx, y, z, 71) > 0.55;
        g.set(wx, y, z, isMud ? mudColor(wx, y, z, false) : timberColor(wx, y, z, isRim), isMud ? 'soil' : 'timber');
        g.set(wx - side, y, z, timberColor(wx - side, y, z, true), 'timber');
      }
    }
    // Front angled bulkhead wall
    for (let x = cx - (9 + flareX); x <= cx + (9 + flareX); x++) {
      g.set(x, y, zTopFront, timberColor(x, y, zTopFront, y === 28 || y === 21), 'timber');
    }
    // Rear vertical bulkhead wall
    for (let x = cx - (9 + flareX); x <= cx + (9 + flareX); x++) {
      g.set(x, y, zBack, timberColor(x, y, zBack, y === 28 || y === 21), 'timber');
    }
  }

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const isObj = idOrOpts && typeof idOrOpts === 'object';
  const id = isObj ? (idOrOpts.id || ITEM_ID) : (idOrOpts || ITEM_ID);
  const ctx = isObj ? idOrOpts : (maybeOpts || {});
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g0 = buildGrid();
  const targetGrid = isLod1 ? downsampleGrid2x(g0, 'timber') : g0;
  return finish(id, targetGrid, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts: [],
  });
}

export function buildVisual(ctx = {}) {
  return build(ITEM_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_props_common_street_yard_clutter',
  name: '沾泥单轮木推车',
  nameEn: 'Muddy Wooden Wheelbarrow',
  category: 'prop',
  subKind: SUB_KIND,
  standardId: STANDARD_ID,
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  materialKeys: MATERIAL_KEYS,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['prop', 'common_everyday', SUB_KIND]),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
