/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/p6f_c11_sty_alchemy_hazard_plaque.js
 * Session 5 Overnight Track C (Wave P6F09):
 * `c11_sty_alchemy_hazard_plaque` - Cast-Iron & Red Enamel Alchemy Hazard Plaque (炼金危险警示铸铁红珐琅立牌).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_sty_alchemy_hazard_plaque';

const VS = 0.014;
const NX = 46;
const NY = 66;
const NZ = 24;

// Immediate-evaluated surface paints
const IRON_DARK = paint('metal', 0x2b2d31);
const IRON_FORGED = paint('metal', 0x42464d);
const IRON_RUST = paint('metal', 0x6b4532);
const ENAMEL_RED = paint('glaze', 0xb82022);
const ENAMEL_DEEP = paint('glaze', 0x7d1417);
const ENAMEL_IVORY = paint('plaster', 0xf2e8d2);
const BRASS_BRIGHT = paint('metal', 0xdfb24c);
const BRASS_AGED = paint('metal', 0x9b742b);
const HAZARD_OCHRE = paint('glaze', 0xdca028);
const STONE_PLINTH = paint('ashlar', 0x56544f);
const ALCHEMY_GLOW = paint('glaze', 0x6ee35e);
const GLASS_TINT = paint('glaze', 0xc9dec6);

const MAT_METAL = 'forged_metal';
const MAT_CERAMIC = 'ceramic';
const MAT_STONE = 'stone';
const MAT_EMISSIVE = 'emissive';

const pSet = (g, x, y, z, fn, mat = MAT_METAL) => {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const col = typeof fn === 'function' ? fn(ix, iy, iz) : fn;
  if (!col) return;
  g.set(ix, iy, iz, col, mat);
};

const pBox = (g, x0, y0, z0, x1, y1, z1, fn, mat = MAT_METAL) => {
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        const col = typeof fn === 'function' ? fn(x, y, z) : fn;
        if (col) g.set(x, y, z, col, mat);
      }
    }
  }
};

function bufferToMeasureNode(buf, yOffset = 0) {
  const posArr = buf.positions || [];
  const colArr = buf.colors || [];
  const count = buf.vertexCount ?? Math.floor(posArr.length / 3);
  let minY = Infinity;
  for (let i = 1; i < posArr.length; i += 3) {
    const y = posArr[i] + yOffset;
    if (y < minY) minY = y;
  }
  return {
    name: buf.materialKey || buf.name || 'default',
    geometry: {
      attributes: {
        position: { count },
        color: {
          count,
          getX: (i) => colArr[i * 3] ?? 0,
          getY: (i) => colArr[i * 3 + 1] ?? 0,
          getZ: (i) => colArr[i * 3 + 2] ?? 0,
        },
      },
      boundingBox: { min: { y: Number.isFinite(minY) ? minY : 0 } },
      computeBoundingBox() {},
    },
    children: [],
  };
}

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '炼金危险警示铸铁红珐琅立牌',
  nameEn: 'Cast-Iron Red Enamel Alchemy Hazard Plaque',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c11_living_world_story_props_and_clues',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '炼金危险警示铸铁红珐琅立牌',
  nameEn: 'Cast-Iron Red Enamel Alchemy Hazard Plaque',
  lore: '重铸黑铁双柱铆接警示立牌，底脚锚定于石台，正中嵌猩红釉面珐琅牌，浮雕象牙白沸腾曲颈瓶与三角警徽，侧柱悬垂一枚微光绿焰炼金警示提灯。',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c11_living_world_story_props_and_clues',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  tags: Object.freeze(['story_clue', 'alchemy', 'hazard_sign', 'enamel_plaque', 'prop', 'p6_hard_voxel']),
});

export const kineticParts = Object.freeze([]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c11_sty_alchemy_hazard_plaque_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"inspect_hazard_plaque","kind":"control","socket":"sock_c11_sty_alchemy_hazard_plaque_front","at":[0,0.56,0.14]}),
  ]),
});

function buildAlchemyHazardPlaqueGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Weighted stone-and-iron plinth feet grounded flush at y = 0..5
  pBox(g, 3, 0, 4, 14, 2, 19, STONE_PLINTH, MAT_STONE);
  pBox(g, 31, 0, 4, 42, 2, 19, STONE_PLINTH, MAT_STONE);
  pBox(g, 4, 3, 5, 13, 5, 18, IRON_DARK, MAT_METAL);
  pBox(g, 32, 3, 5, 41, 5, 18, IRON_DARK, MAT_METAL);
  // Connecting lower iron stabilizer beam with diagonal hazard stripes (y = 6..9)
  pBox(g, 8, 6, 10, 37, 9, 13, IRON_DARK, MAT_METAL);
  for (let x = 11; x <= 34; x += 1) {
    for (let y = 6; y <= 9; y += 1) {
      const stripe = ((x + y) % 6) < 3;
      const col = stripe ? HAZARD_OCHRE : IRON_DARK;
      const mat = stripe ? MAT_CERAMIC : MAT_METAL;
      pSet(g, x, y, 10, col, mat);
      pSet(g, x, y, 13, col, mat);
    }
  }

  // 2. Twin fluted cast-iron stanchions (x: 7..9 and 36..38, y: 6..58)
  pBox(g, 7, 6, 10, 9, 58, 13, IRON_FORGED, MAT_METAL);
  pBox(g, 36, 6, 10, 38, 58, 13, IRON_FORGED, MAT_METAL);
  // Rust patina & brass collar rings along stanchions
  for (const py of [15, 22, 54]) {
    pBox(g, 6, py, 9, 10, py + 1, 14, BRASS_AGED, MAT_METAL);
    pBox(g, 35, py, 9, 39, py + 1, 14, BRASS_AGED, MAT_METAL);
  }
  pBox(g, 7, 10, 10, 8, 14, 10, IRON_RUST, MAT_METAL);
  pBox(g, 37, 42, 13, 38, 46, 13, IRON_RUST, MAT_METAL);
  // Finial spikes atop stanchions
  pBox(g, 7, 59, 11, 9, 61, 12, BRASS_BRIGHT, MAT_METAL);
  pSet(g, 8, 62, 11, BRASS_BRIGHT, MAT_METAL);
  pBox(g, 36, 59, 11, 38, 61, 12, BRASS_BRIGHT, MAT_METAL);
  pSet(g, 37, 62, 11, BRASS_BRIGHT, MAT_METAL);

  // 3. Main cast-iron riveted signboard frame (x: 10..35, y: 20..56, z: 9..14)
  pBox(g, 10, 20, 9, 35, 56, 14, IRON_DARK, MAT_METAL);
  // Inner recessed crimson enamel panels on front (z = 14) and back (z = 9)
  pBox(g, 12, 22, 14, 33, 54, 14, ENAMEL_DEEP, MAT_CERAMIC);
  pBox(g, 13, 23, 14, 32, 53, 14, ENAMEL_RED, MAT_CERAMIC);
  pBox(g, 12, 22, 9, 33, 54, 9, ENAMEL_DEEP, MAT_CERAMIC);
  pBox(g, 13, 23, 9, 32, 53, 9, ENAMEL_RED, MAT_CERAMIC);

  // Ivory enamel double border trim on front face (z = 15)
  for (let x = 13; x <= 32; x += 1) {
    pSet(g, x, 23, 15, ENAMEL_IVORY, MAT_CERAMIC);
    pSet(g, x, 53, 15, ENAMEL_IVORY, MAT_CERAMIC);
    pSet(g, x, 23, 8, ENAMEL_IVORY, MAT_CERAMIC);
    pSet(g, x, 53, 8, ENAMEL_IVORY, MAT_CERAMIC);
  }
  for (let y = 23; y <= 53; y += 1) {
    pSet(g, 13, y, 15, ENAMEL_IVORY, MAT_CERAMIC);
    pSet(g, 32, y, 15, ENAMEL_IVORY, MAT_CERAMIC);
    pSet(g, 13, y, 8, ENAMEL_IVORY, MAT_CERAMIC);
    pSet(g, 32, y, 8, ENAMEL_IVORY, MAT_CERAMIC);
  }

  // Brass rivets at the four corners of the cast-iron frame
  for (const [rx, ry] of [[11, 21], [34, 21], [11, 55], [34, 55]]) {
    pSet(g, rx, ry, 15, BRASS_BRIGHT, MAT_METAL);
    pSet(g, rx, ry, 8, BRASS_BRIGHT, MAT_METAL);
  }

  // 4. Relief hazard triangle + boiling alchemy retort flask emblem on front face (z = 15)
  // Warning triangle outline (y: 33..50, centered at cx = 22.5)
  for (let row = 0; row <= 15; row += 1) {
    const y = 34 + row;
    const halfW = Math.round((15 - row) * 0.52);
    const lx = 22 - halfW;
    const rx = 23 + halfW;
    if (row === 0 || row === 1) {
      for (let x = lx; x <= rx; x += 1) {
        pSet(g, x, y, 15, HAZARD_OCHRE, MAT_CERAMIC);
      }
    } else {
      pSet(g, lx, y, 15, HAZARD_OCHRE, MAT_CERAMIC);
      pSet(g, rx, y, 15, HAZARD_OCHRE, MAT_CERAMIC);
      if (lx + 1 < rx - 1) {
        pSet(g, lx + 1, y, 15, ENAMEL_IVORY, MAT_CERAMIC);
        pSet(g, rx - 1, y, 15, ENAMEL_IVORY, MAT_CERAMIC);
      }
    }
  }
  // Alchemical boiling flask silhouette inside the triangle (ivory + green reagent)
  pBox(g, 20, 36, 15, 25, 39, 15, ENAMEL_IVORY, MAT_CERAMIC);
  pBox(g, 21, 37, 15, 24, 38, 15, ALCHEMY_GLOW, MAT_EMISSIVE);
  pBox(g, 22, 40, 15, 23, 44, 15, ENAMEL_IVORY, MAT_CERAMIC);
  pBox(g, 21, 45, 15, 24, 45, 15, BRASS_BRIGHT, MAT_METAL);
  // Stylized vapor puffs above flask neck
  pSet(g, 22, 47, 15, ENAMEL_IVORY, MAT_CERAMIC);
  pSet(g, 23, 48, 15, ENAMEL_IVORY, MAT_CERAMIC);

  // Engraved brass warning nameplate strip below triangle (y: 26..30)
  pBox(g, 15, 26, 15, 30, 30, 15, BRASS_AGED, MAT_METAL);
  pBox(g, 16, 27, 15, 29, 29, 15, BRASS_BRIGHT, MAT_METAL);
  // Engraved lettering dashes on nameplate
  for (let x = 17; x <= 28; x += 2) {
    pSet(g, x, 28, 15, IRON_DARK, MAT_METAL);
  }

  // 5. Arched wrought-iron crest crown atop plaque (y: 57..64)
  pBox(g, 14, 57, 11, 31, 58, 12, IRON_FORGED, MAT_METAL);
  pBox(g, 18, 59, 11, 27, 61, 12, IRON_FORGED, MAT_METAL);
  pBox(g, 21, 62, 11, 24, 63, 12, BRASS_BRIGHT, MAT_METAL);
  pSet(g, 22, 64, 11, BRASS_BRIGHT, MAT_METAL);
  pSet(g, 23, 64, 11, BRASS_BRIGHT, MAT_METAL);

  // 6. Side hanging alchemical warning lantern bracket on right stanchion (x: 39..44, y: 38..52)
  pBox(g, 39, 50, 11, 43, 51, 12, IRON_FORGED, MAT_METAL);
  pSet(g, 42, 49, 11, BRASS_AGED, MAT_METAL);
  pBox(g, 40, 47, 10, 44, 48, 13, BRASS_AGED, MAT_METAL);
  pBox(g, 40, 40, 10, 44, 41, 13, BRASS_AGED, MAT_METAL);
  // Glass cage & glowing green alchemical warning core
  pBox(g, 41, 42, 11, 43, 46, 12, GLASS_TINT, MAT_CERAMIC);
  pBox(g, 42, 43, 11, 42, 45, 12, ALCHEMY_GLOW, MAT_EMISSIVE);
  // Corner lantern bars
  for (let y = 42; y <= 46; y += 1) {
    pSet(g, 40, y, 10, IRON_DARK, MAT_METAL);
    pSet(g, 44, y, 10, IRON_DARK, MAT_METAL);
    pSet(g, 40, y, 13, IRON_DARK, MAT_METAL);
    pSet(g, 44, y, 13, IRON_DARK, MAT_METAL);
  }

  return g;
}

export function build(idOrCtx = {}, maybeCtx = {}) {
  const isObj = idOrCtx && typeof idOrCtx === 'object';
  const id = isObj ? entryId : (idOrCtx || entryId);
  const ctx = isObj ? idOrCtx : maybeCtx;
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildAlchemyHazardPlaqueGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.88,
    heightGroundShade: 0.05,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_METAL;
    return { ...b, name: mk, materialKey: mk };
  });

  const object3D = {
    craftTier: 'v3_mastercraft',
    userData: { craftTier: 'v3_mastercraft' },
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

  const root = {
    name: `${id}_measure_root`,
    children: rootBuffers.map((b) => bufferToMeasureNode(b, 0)),
  };

  return {
    id,
    entryId: id,
    lod,
    groundOffsetY: 0,
    bounds: meshed.bounds,
    craftTier: 'v3_mastercraft',
    stats: (() => {
      let vc = 0;
      let dc = 0;
      const walk = (n) => {
        if (!n) return;
        if (n.stats && Number.isFinite(n.stats.vertexCount) && Number.isFinite(n.stats.drawCalls)) {
          vc += n.stats.vertexCount;
          dc += n.stats.drawCalls;
        } else {
          for (const buf of n.buffers || []) {
            const p = buf?.positions || buf?.geometry?.attributes?.position?.array;
            vc += p ? Math.floor(p.length / 3) : 0;
            dc += 1;
          }
        }
        for (const c of n.children || []) walk(c);
      };
      walk(object3D);
      return { voxelSizeMeters: VS * lodStep, vertexCount: vc, drawCalls: dc };
    })(),
    ASSET_META,
    spec,
    atomicSpec,
    kineticParts,
    object3D,
    root,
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
