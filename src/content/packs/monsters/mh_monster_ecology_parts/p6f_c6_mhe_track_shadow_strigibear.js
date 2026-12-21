/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/p6f_c6_mhe_track_shadow_strigibear.js
 * Session 5 Overnight Wave P6F11 Standalone Hard-Voxel Ecology Track Module:
 * `c6_mhe_track_shadow_strigibear` - Shadow Strigibear Clawed Stump and Molted Feathers Track (暗影枭熊爪痕树桩与落羽生态踪迹簇).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_mhe_track_shadow_strigibear';

const VS = 0.012;
const NX = 58;
const NY = 44;
const NZ = 54;

// Immediate-evaluated surface paint palettes
const SOIL_LOAM = paint('ashlar', 0x3b2c22);
const SOIL_MUD = paint('ashlar', 0x2a1f18);
const MOSS_FOREST = paint('plaster', 0x455c32);
const BARK_DARK = paint('timber', 0x423023);
const BARK_RIDGE = paint('timber', 0x5c4432);
const HEARTWOOD_PALE = paint('timber', 0xc9a87a);
const HEARTWOOD_RING = paint('timber', 0x9b7950);
const CLAW_SHADOW = paint('ashlar', 0x221b26);
const FEATHER_CHARCOAL = paint('fur', 0x2d2838);
const FEATHER_PLUM = paint('fur', 0x544468);
const FEATHER_SILVER = paint('plaster', 0xbab6c6);
const FUNGI_CREAM = paint('plaster', 0xd8cdb4);

const MAT_STONE = 'stone';
const MAT_TIMBER = 'timber';

const pSet = (g, x, y, z, fn, mat = MAT_TIMBER) => {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const col = typeof fn === 'function' ? fn(ix, iy, iz) : fn;
  if (!col) return;
  g.set(ix, iy, iz, col, mat);
};

const pBox = (g, x0, y0, z0, x1, y1, z1, fn, mat = MAT_TIMBER) => {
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

const stampDisc = (g, cx, y, cz, r, fn, mat = MAT_STONE) => {
  const rr = Math.ceil(r);
  for (let dz = -rr; dz <= rr; dz += 1) {
    for (let dx = -rr; dx <= rr; dx += 1) {
      if (Math.hypot(dx, dz) <= r) {
        pSet(g, cx + dx, y, cz + dz, fn, mat);
      }
    }
  }
};

function stampFeather(g, x0, y0, z0, dx, dz, len) {
  for (let i = 0; i <= len; i += 1) {
    const t = i / len;
    const fx = Math.round(x0 + dx * i);
    const fz = Math.round(z0 + dz * i);
    const fy = y0 + (t > 0.7 ? 1 : 0);
    // Central quill shaft
    pSet(g, fx, fy, fz, FEATHER_SILVER, MAT_STONE);
    // Barbed vane width
    const w = t < 0.15 ? 0 : (t > 0.85 ? 1 : 2);
    for (let s = -w; s <= w; s += 1) {
      if (s === 0) continue;
      const vx = fx + (Math.abs(dz) >= Math.abs(dx) ? s : 0);
      const vz = fz + (Math.abs(dz) >= Math.abs(dx) ? 0 : s);
      const fn = t > 0.72 ? FEATHER_SILVER : (i % 3 === 0 ? FEATHER_PLUM : FEATHER_CHARCOAL);
      pSet(g, vx, fy, vz, fn, MAT_STONE);
    }
  }
}

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '暗影枭熊爪痕树桩与落羽生态踪迹簇',
  nameEn: 'Shadow Strigibear Clawed Stump and Molted Feathers Track',
  category: 'prop',
  domain: 'monsters',
  packId: 'pack_c6_mh_monster_ecology_parts',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: ASSET_META.name,
  nameEn: ASSET_META.nameEn,
  lore: '暗影枭熊夜间划地巡境留下的典型生态踪迹簇。粗壮老树桩正面被四道深斜利爪撕开淡色心材，树皮裂隙与苔藓泥地上散落数枚暗紫银斑巨枭落羽，前侧湿泥中清晰压印着宽大四趾熊掌印。',
  category: 'prop',
  domain: 'monsters',
  packId: ASSET_META.packId,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['ecology_track']),
  tags: Object.freeze([
    'monster_track',
    'shadow_strigibear',
    'claw_marks',
    'feathers',
    'ecology',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c6_mhe_track_shadow_strigibear_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"track_strigibear_inspect","kind":"control","socket":"sock_c6_mhe_track_shadow_strigibear_front","at":[0,0.18,0]}),
  ]),
});

function buildStrigibearTrackGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Grounded mossy forest loam mound (y = 0..4)
  stampDisc(g, 29, 0, 27, 25.0, SOIL_MUD, MAT_STONE);
  stampDisc(g, 29, 1, 27, 24.0, SOIL_LOAM, MAT_STONE);
  stampDisc(g, 29, 2, 26, 21.5, SOIL_LOAM, MAT_STONE);
  // Mossy turf patches around stump flanks
  stampDisc(g, 16, 2, 22, 7.2, MOSS_FOREST, MAT_STONE);
  stampDisc(g, 42, 2, 24, 6.8, MOSS_FOREST, MAT_STONE);
  stampDisc(g, 26, 3, 15, 7.5, MOSS_FOREST, MAT_STONE);

  // 2. Heavy weathered forest tree stump (cx = 28, cz = 22, y = 2..34)
  const sx = 28;
  const sz = 22;
  for (let y = 2; y <= 34; y += 1) {
    const flare = y <= 10 ? (10 - y) * 0.72 : 0;
    const baseR = 11.2 + flare;
    const rr = Math.ceil(baseR + 2);
    for (let dz = -rr; dz <= rr; dz += 1) {
      for (let dx = -rr; dx <= rr; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const flutedR = baseR + Math.sin(ang * 7) * 0.9 + (y <= 8 ? Math.cos(ang * 5) * 1.4 : 0);
        const d = Math.hypot(dx, dz);
        if (d > flutedR) continue;
        // Jagged splintered top cut sloping down from back to front
        const topLimit = 31 + Math.round(-dz * 0.22 + Math.sin(dx * 0.6) * 1.4);
        if (y > topLimit) continue;

        const isOuter = d >= flutedR - 1.8;
        const isTopRing = y >= topLimit - 1;
        let fn = isOuter
          ? (((dx + dz + y) & 3) === 0 ? BARK_RIDGE : BARK_DARK)
          : (Math.round(d) % 3 === 0 ? HEARTWOOD_RING : HEARTWOOD_PALE);
        if (isTopRing && !isOuter) {
          fn = Math.round(d) % 2 === 0 ? HEARTWOOD_RING : HEARTWOOD_PALE;
        }
        pSet(g, sx + dx, y, sz + dz, fn, MAT_TIMBER);
      }
    }
  }

  // 3. Four deep diagonal Shadow Strigibear claw gouges across front-right trunk (y = 11..28, z > sz)
  for (let c = 0; c < 4; c += 1) {
    const xStart = sx - 6 + c * 4;
    for (let s = 0; s <= 15; s += 1) {
      const gx = xStart + Math.round(s * 0.35);
      const gy = 27 - s;
      // Carve front bark face at z = sz + 9..sz + 13
      for (let gz = sz + 8; gz <= sz + 14; gz += 1) {
        if (gz <= sz + 10) {
          pSet(g, gx, gy, gz, HEARTWOOD_PALE, MAT_TIMBER);
        } else if (gz === sz + 11) {
          pSet(g, gx, gy, gz, CLAW_SHADOW, MAT_STONE);
        } else {
          // Clear outer bark ridge to show physical carved groove
          g.clear(gx, gy, gz);
        }
      }
    }
  }

  // 4. Shelf fungi brackets on damp left-rear bark (y = 14, 19)
  stampDisc(g, sx - 11, 14, sz - 4, 3.4, FUNGI_CREAM, MAT_STONE);
  stampDisc(g, sx - 10, 19, sz - 6, 2.6, FUNGI_CREAM, MAT_STONE);

  // 5. Four sculpted molted nocturnal strigibear feathers (one wedged in stump crack, three on ground)
  stampFeather(g, 14, 3, 33, 1, 0.4, 12);
  stampFeather(g, 38, 3, 35, 0.5, 1, 11);
  stampFeather(g, 41, 3, 16, 1, -0.3, 10);
  // Feather stuck upright at angle in top splinter crack
  for (let i = 0; i <= 9; i += 1) {
    pSet(g, sx + 5 + Math.floor(i * 0.4), 31 + i, sz + 2, i > 6 ? FEATHER_SILVER : FEATHER_PLUM, MAT_STONE);
    pSet(g, sx + 6 + Math.floor(i * 0.4), 31 + i, sz + 2, FEATHER_CHARCOAL, MAT_STONE);
  }

  // 6. Indented heavy four-toed beast footprint in front mud patch (cx = 28, cz = 41)
  stampDisc(g, 28, 2, 41, 4.2, CLAW_SHADOW, MAT_STONE);
  for (const [tx, tz] of [[24, 46], [27, 47], [30, 47], [33, 45]]) {
    stampDisc(g, tx, 2, tz, 1.4, CLAW_SHADOW, MAT_STONE);
  }

  return g;
}

export function build(arg1 = {}, arg2 = {}) {
  const isCtx = arg1 && typeof arg1 === 'object';
  const id = isCtx ? entryId : (arg1 || entryId);
  const ctx = isCtx ? arg1 : (arg2 || {});
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildStrigibearTrackGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.90,
    heightGroundShade: 0.05,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_TIMBER;
    return { ...b, name: mk, materialKey: mk };
  });

  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: `${id}_p6_root`,
    assetId: id,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    buffers: rootBuffers,
    stats: meshed.stats,
    children: [],
  };

  return {
    id,
    entryId: id,
    lod,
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
