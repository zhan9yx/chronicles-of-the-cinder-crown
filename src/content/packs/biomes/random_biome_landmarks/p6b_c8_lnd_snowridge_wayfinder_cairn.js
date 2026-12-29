/**
 * @file src/content/packs/biomes/random_biome_landmarks/p6b_c8_lnd_snowridge_wayfinder_cairn.js
 * Pack: pack_c8_random_biome_landmarks
 * Standalone hard-surface micro-voxel prop:
 * `c8_lnd_snowridge_wayfinder_cairn` (雪岭引路玛尼石堆 / Snowridge Wayfinder Cairn).
 *
 * Semantic Materials (ref: docs/architecture_research/semantic_material_table.json):
 *  - ashlar / stone: stacked alpine blue-grey schist & frost-slate cairn tiers, direction pointer slab, and offering tablets
 *  - plaster: wind-packed snowdrift mound and windward blizzard snow rims
 *  - timber: weathered larch wayfinder pole and crossbar
 *  - thatch: hemp cord lashing and hanging bell cord
 *  - brass: cast-bronze mountain wind bell
 *  - fabric: wind-whipped crimson and faded-ochre prayer pennants
 */

import { grid, paint, lathe, strand, relief, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_lnd_snowridge_wayfinder_cairn';

const VS = 0.016; // 1.6cm micro-voxel -> ~1.55m x 1.98m x 1.45m alpine stone cairn
const GRID_W = 104;
const GRID_H = 128;
const GRID_D = 100;

export const spec = Object.freeze({
  id: entryId,
  name: '雪岭引路玛尼石堆',
  nameEn: 'Snowridge Wayfinder Cairn',
  category: 'prop',
  subCategory: 'biome_landmark_prop',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze([
    'ashlar',
    'stone',
    'plaster',
    'timber',
    'thatch',
    'brass',
    'fabric',
  ]),
  tags: Object.freeze(['biome', 'alpine', 'snowridge', 'cairn', 'wayfinder']),
});

export const propMeta = Object.freeze({
  category: 'prop',
  subcategory: 'biome_landmark_prop',
  functionalSlotType: 'alpine_wayfinder_cairn',
  socketRole: 'check_wayfinder',
  actionId: 'read_snowridge_cairn',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_cairn_front',
      role: 'check_wayfinder',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.96 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.62, z: 0.42 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.08 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"read_snowridge_cairn","kind":"clue","socket":"sock_cairn_front","at":[0,0.78,0.24],"rotation":[0,0,0,1]}),
    Object.freeze({"id":"ring_wind_bell","kind":"control","socket":"sock_cairn_front","at":[-0.14,1.56,0.02],"rotation":[0,0,0,1]}),
  ]),
});

export const kineticParts = Object.freeze([]);

function paintPennantRibbon(g, startX, startY, startZ, lenU, heightV, swayAmp, swayPhase, colFn, mat) {
  for (let u = 0; u <= lenU; u += 1) {
    const s = u / lenU;
    const curH = Math.max(2, Math.round(heightV * (1 - 0.52 * s)));
    const yBase = Math.round(startY - s * 4.5 + 1.8 * Math.sin(s * 5.0 + swayPhase));
    const zBase = Math.round(startZ + swayAmp * Math.sin(s * 4.2 + swayPhase));
    const x = startX + u;
    for (let v = 0; v < curH; v += 1) {
      const y = yBase - v;
      const z = zBase + Math.round(0.4 * Math.sin(v * 0.35 + s * 3.0));
      g.box(x, y, z, x, y, z + 1, colFn, mat);
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const targetId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = (typeof id === 'object' && id !== null) ? id : (ctx || {});

  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  // 1-voxel fine paint() surface shaders
  const darkSchist = paint('ashlar', 0x3b4654);
  const blueSchist = paint('ashlar', 0x5c6b7d);
  const frostSlate = paint('ashlar', 0x7e8fa3);
  const snowPack = paint('plaster', 0xddeaf5);
  const snowShadow = paint('plaster', 0xaec6db);
  const larchPole = paint('timber', 0x63452d);
  const redCloth = paint('silk', 0xb33b2e);
  const fadedOchre = paint('silk', 0xc99242);
  const hempCord = paint('thatch', 0xc9b386);
  const bronzeBell = paint('metal', 0xb88b3c);

  const cx = 50;
  const cz = 50;

  // =========================================================================
  // 1. ALPINE SCHIST BEDROCK & BLIZZARD SNOWDRIFT MOUND (y = 0..17)
  // =========================================================================
  for (let z = 8; z <= 92; z += 1) {
    for (let x = 8; x <= 94; x += 1) {
      const dx = (x - cx) / 42;
      const dz = (z - cz) / 38;
      const d = Math.hypot(dx, dz);
      const ridge = 0.08 * Math.sin(x * 0.16 + z * 0.11);
      if (d + ridge > 1.0) continue;
      const moundH = Math.max(4, Math.round(16 * (1 - Math.pow(d, 1.55))));
      g.box(x, 0, z, x, Math.min(6, moundH), z, darkSchist, 'stone');
      if (moundH > 6) {
        g.box(x, 7, z, x, moundH - 2, z, snowShadow, 'plaster');
        g.box(x, moundH - 1, z, x, moundH, z, snowPack, 'plaster');
      }
    }
  }

  // =========================================================================
  // 2. EIGHT STACKED ROTATED SCHIST CAIRN TIERS WITH SNOW RIMS (y = 14..78)
  // =========================================================================
  const tiers = [
    { cx: 49, cz: 50, y0: 14, y1: 23, rx: 27, rz: 24, yaw: 0.12 },
    { cx: 50, cz: 49, y0: 23, y1: 31, rx: 23, rz: 21, yaw: 0.44 },
    { cx: 48, cz: 51, y0: 31, y1: 39, rx: 20, rz: 18, yaw: -0.26 },
    { cx: 49, cz: 50, y0: 39, y1: 47, rx: 17, rz: 15, yaw: 0.30 },
    { cx: 50, cz: 49, y0: 47, y1: 55, rx: 14, rz: 13, yaw: -0.38 },
    { cx: 49, cz: 50, y0: 55, y1: 63, rx: 12, rz: 10.5, yaw: 0.22 },
    { cx: 49, cz: 50, y0: 63, y1: 70, rx: 9.5, rz: 8.5, yaw: -0.18 },
    { cx: 49, cz: 50, y0: 70, y1: 77, rx: 7.5, rz: 6.8, yaw: 0.34 },
  ];

  for (let ti = 0; ti < tiers.length; ti += 1) {
    const t = tiers[ti];
    const cosA = Math.cos(t.yaw);
    const sinA = Math.sin(t.yaw);
    for (let y = t.y0; y <= t.y1; y += 1) {
      const bevel = (y === t.y0 || y === t.y1) ? 0.90 : 1.0;
      for (let dz = -Math.ceil(t.rz) - 1; dz <= Math.ceil(t.rz) + 1; dz += 1) {
        for (let dx = -Math.ceil(t.rx) - 1; dx <= Math.ceil(t.rx) + 1; dx += 1) {
          const ux = (dx * cosA - dz * sinA) / (t.rx * bevel);
          const uz = (dx * sinA + dz * cosA) / (t.rz * bevel);
          const metric = Math.pow(Math.abs(ux), 2.5) + Math.pow(Math.abs(uz), 2.5);
          if (metric > 1.0) continue;
          const isSnowRim = y === t.y1 && dx < t.rx * 0.42 && metric > 0.42;
          const col = isSnowRim
            ? snowPack
            : ti % 3 === 0
              ? blueSchist
              : ti % 3 === 1
                ? darkSchist
                : frostSlate;
          const mat = isSnowRim ? 'plaster' : 'ashlar';
          const gx = Math.round(t.cx + dx);
          const gz = Math.round(t.cz + dz);
          g.set(gx, y, gz, col(gx, y, gz), mat);
        }
      }
    }
  }

  // Protruding wayfinder direction pointer stone slab
  strand(g, [[49, 44, 50], [72, 44, 59]], frostSlate, 2.5, 'stone');

  // Flanking mani-stone prayer tablets leaning against lower cairn skirt
  for (const [ox, oz, w, h] of [
    [25, 58, 9, 13],
    [73, 62, 8, 12],
  ]) {
    const hw = Math.floor(w / 2);
    g.box(ox - hw, 14, oz - 2, ox + hw, 14 + h, oz + 2, frostSlate, 'stone');
    const rx = ox - 2;
    const ry = 17;
    const rz = oz + 2;
    const rw = 5;
    const rh = h - 5;
    for (let i = 0; i < 2; i += 1) {
      strand(g, [
        [rx + i, ry + i, rz + i],
        [rx + rw - i, ry + i, rz + i],
        [rx + rw - i, ry + rh - i, rz + i],
        [rx + i, ry + rh - i, rz + i],
        [rx + i, ry + i, rz + i],
      ], redCloth, 0, 'fabric');
    }
  }

  // =========================================================================
  // 3. LARCH WAYFINDER POLE, BRONZE WIND BELL & BILLOWING PRAYER PENNANTS
  // =========================================================================
  lathe(g, 49, 50, [[74, 2.4], [123, 2.0]], larchPole, 'timber');
  lathe(g, 49, 50, [[77, 3.2], [82, 3.2]], hempCord, 'thatch');
  strand(g, [[39, 110, 50], [59, 110, 50]], larchPole, 1.5, 'timber');
  lathe(g, 49, 50, [[108, 2.8], [112, 2.8]], hempCord, 'thatch');

  // Hanging cast-bronze wind bell on west crossbar arm
  strand(g, [[41, 109, 50], [41, 102, 50]], hempCord, 0.8, 'thatch');
  lathe(g, 41, 50, [[95, 3.4], [98, 2.6], [102, 1.4]], bronzeBell, 'brass');

  // Twin wind-whipped crimson & faded-ochre prayer pennants
  paintPennantRibbon(g, 51, 120, 50, 34, 11, 4.0, 0.0, redCloth, 'fabric');
  paintPennantRibbon(g, 51, 104, 51, 26, 8, -3.2, 1.4, fadedOchre, 'fabric');

  g.pruneFloatingVoxels?.({ policy: 'ground' });
  effectiveCtx?.inspectGrid?.(g, 'root');

  const handle = finish(targetId, g, effectiveCtx, {
    spec,
    propMeta,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    groundOffsetY: 0,
  });
  handle.spec = spec;
  handle.propMeta = propMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;
  handle.groundOffsetY = 0;
  return handle;
}

export const buildVisual = build;
export default build;
