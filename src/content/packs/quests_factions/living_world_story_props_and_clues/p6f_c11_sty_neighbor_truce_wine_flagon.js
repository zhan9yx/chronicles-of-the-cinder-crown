/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/p6f_c11_sty_neighbor_truce_wine_flagon.js
 * Session 5 Overnight Track C (Wave P6F09):
 * `c11_sty_neighbor_truce_wine_flagon` - Neighbor Truce Twin-Handled Pewter & Copper Engraved Wine Flagon Tray (邻里和解双耳锡铜雕花酒壶托盘).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_sty_neighbor_truce_wine_flagon';

const VS = 0.009;
const NX = 54;
const NY = 40;
const NZ = 40;

// Immediate-evaluated surface paints (no static blue water voxels)
const WALNUT_TRAY = paint('timber', 0x52311e);
const WALNUT_DARK = paint('timber', 0x351e11);
const COPPER_WARM = paint('metal', 0xc46b3b);
const COPPER_AGED = paint('metal', 0x8a4826);
const PEWTER_BRIGHT = paint('metal', 0xaab0b5);
const PEWTER_SHADE = paint('metal', 0x767c82);
const BRASS_GOLD = paint('metal', 0xdeb04c);
const WINE_GARNET = paint('glaze', 0x7a1622);
const LINEN_CREAM = paint('silk', 0xede5d2);
const LINEN_BORDER = paint('silk', 0xba9e6a);
const OLIVE_LEAF = paint('scale', 0x5b7a44);
const OLIVE_STEM = paint('timber', 0x6b5335);

const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';
const MAT_CERAMIC = 'ceramic';
const MAT_FABRIC = 'fabric';

const pSet = (g, x, y, z, fn, mat = MAT_METAL) => {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const col = typeof fn === 'function' ? fn(ix, iy, iz) : fn;
  if (!col) return;
  g.set(ix, iy, iz, col, mat);
};

const stampDisc = (g, cx, y, cz, r, fn, mat = MAT_METAL) => {
  const rr = Math.ceil(r);
  for (let dz = -rr; dz <= rr; dz += 1) {
    for (let dx = -rr; dx <= rr; dx += 1) {
      if (Math.hypot(dx, dz) <= r) {
        pSet(g, cx + dx, y, cz + dz, fn, mat);
      }
    }
  }
};

const stampRing = (g, cx, y, cz, rOut, rIn, fn, mat = MAT_METAL) => {
  const rr = Math.ceil(rOut);
  for (let dz = -rr; dz <= rr; dz += 1) {
    for (let dx = -rr; dx <= rr; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= rOut && d >= rIn) {
        pSet(g, cx + dx, y, cz + dz, fn, mat);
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
  name: '邻里和解双耳锡铜雕花酒壶托盘',
  nameEn: 'Neighbor Truce Twin-Handled Pewter & Copper Wine Flagon Tray',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c11_living_world_story_props_and_clues',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '邻里和解双耳锡铜雕花酒壶托盘',
  nameEn: 'Neighbor Truce Twin-Handled Pewter & Copper Wine Flagon Tray',
  lore: '胡桃木嵌红铜双耳圆托盘，中央立一尊锡银胎、赤铜雕花腰带的双耳礼酒壶，旁置两只盛满石榴红陈酿的对饮杯、折巾与橄榄嫩枝，象征邻里冰释前嫌。',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c11_living_world_story_props_and_clues',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  tags: Object.freeze(['story_clue', 'wine_flagon', 'truce_gift', 'pewter_copper', 'prop', 'p6_hard_voxel']),
});

export const kineticParts = Object.freeze([]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c11_sty_neighbor_truce_wine_flagon_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"toast_truce_flagon","kind":"control","socket":"sock_c11_sty_neighbor_truce_wine_flagon_front","at":[0,0.22,0]}),
  ]),
});

function buildTruceFlagonTrayGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });
  const tcx = 27;
  const tcz = 20;

  // 1. Round walnut & hammered-copper serving tray grounded flush at y = 0..4
  stampDisc(g, tcx, 0, tcz, 16.5, WALNUT_DARK, MAT_WOOD);
  stampDisc(g, tcx, 1, tcz, 17.5, WALNUT_TRAY, MAT_WOOD);
  stampDisc(g, tcx, 2, tcz, 17.5, WALNUT_TRAY, MAT_WOOD);
  // Hammered copper raised rim & brass inlay ring (y = 3..4)
  stampRing(g, tcx, 3, tcz, 18.2, 16.2, COPPER_WARM, MAT_METAL);
  stampRing(g, tcx, 4, tcz, 18.2, 16.8, COPPER_AGED, MAT_METAL);
  stampRing(g, tcx, 2, tcz, 15.2, 14.3, BRASS_GOLD, MAT_METAL);

  // Twin arched brass serving handles on left & right of tray
  for (const dir of [-1, 1]) {
    const hx = tcx + dir * 19;
    for (let dz = -4; dz <= 4; dz += 1) {
      const archY = Math.abs(dz) >= 3 ? 3 : 4;
      pSet(g, hx, archY, tcz + dz, BRASS_GOLD, MAT_METAL);
      pSet(g, hx + dir, archY, tcz + dz, COPPER_AGED, MAT_METAL);
    }
  }

  // 2. Folded cream linen truce napkin & olive sprig on tray front-left (y = 3)
  for (let z = 25; z <= 31; z += 1) {
    for (let x = 14; x <= 23; x += 1) {
      const isTrim = x === 14 || x === 23 || z === 25 || z === 31;
      pSet(g, x, 3, z, isTrim ? LINEN_BORDER : LINEN_CREAM, MAT_FABRIC);
    }
  }
  // Small olive branch resting across the linen napkin
  for (let i = 0; i <= 7; i += 1) {
    const sx = 15 + i;
    const sz = 29 - Math.round(i * 0.4);
    pSet(g, sx, 4, sz, OLIVE_STEM, MAT_WOOD);
    if (i % 2 === 1) {
      pSet(g, sx, 4, sz - 1, OLIVE_LEAF, MAT_FABRIC);
      pSet(g, sx, 4, sz + 1, OLIVE_LEAF, MAT_FABRIC);
    }
  }

  // 3. Twin-handled pewter & copper engraved wine flagon (cx = 21, cz = 18, y = 3..37)
  const fx = 21;
  const fz = 18;
  for (let y = 3; y <= 34; y += 1) {
    let r = 4.0;
    let col = PEWTER_BRIGHT;
    if (y <= 5) {
      r = 6.0 - (y - 3) * 0.6;
      col = COPPER_AGED;
    } else if (y <= 8) {
      r = 3.8 + (y - 5) * 0.6;
      col = PEWTER_SHADE;
    } else if (y <= 21) {
      const t = (y - 8) / 13;
      r = 5.4 + Math.sin(t * Math.PI) * 2.8;
      // Embossed copper filigree belly bands at y = 11..12 and y = 17..18
      if (y === 11 || y === 12 || y === 17 || y === 18) {
        col = COPPER_WARM;
      } else if (y === 14 || y === 15) {
        col = BRASS_GOLD; // engraved central medallion band
      } else {
        col = y % 2 === 0 ? PEWTER_BRIGHT : PEWTER_SHADE;
      }
    } else if (y <= 29) {
      const t = (y - 21) / 8;
      r = 4.8 - Math.sin(t * Math.PI) * 1.6;
      col = y === 24 ? COPPER_WARM : PEWTER_BRIGHT;
    } else {
      // Flared pouring collar
      r = 3.6 + (y - 29) * 0.35;
      col = COPPER_WARM;
    }
    stampDisc(g, fx, y, fz, r, col, MAT_METAL);
  }
  // Domed hinged copper lid & brass acorn finial (y = 33..38)
  stampDisc(g, fx, 34, fz, 4.2, COPPER_AGED, MAT_METAL);
  stampDisc(g, fx, 35, fz, 3.2, COPPER_WARM, MAT_METAL);
  stampDisc(g, fx, 36, fz, 2.0, BRASS_GOLD, MAT_METAL);
  pSet(g, fx, 37, fz, BRASS_GOLD, MAT_METAL);
  pSet(g, fx, 38, fz, BRASS_GOLD, MAT_METAL);

  // Symmetrical twin curved ear-handles on left & right of flagon (y = 14..30)
  for (const dir of [-1, 1]) {
    for (let y = 14; y <= 30; y += 1) {
      const t = (y - 14) / 16;
      const reach = Math.round(7 + Math.sin(t * Math.PI) * 4.5);
      const hx = fx + dir * reach;
      const isCollar = y === 14 || y === 22 || y === 30;
      const hCol = isCollar ? BRASS_GOLD : COPPER_WARM;
      pSet(g, hx, y, fz, hCol, MAT_METAL);
      pSet(g, hx, y, fz + 1, COPPER_AGED, MAT_METAL);
      if (y === 14 || y === 30) {
        // Horizontal attachment struts into flagon body
        for (let s = 4; s <= reach; s += 1) {
          pSet(g, fx + dir * s, y, fz, BRASS_GOLD, MAT_METAL);
        }
      }
    }
  }

  // 4. Two matching pewter-and-copper truce goblets filled with ruby-garnet wine
  const goblets = [
    [35, 14],
    [34, 26],
  ];
  for (const [gx, gz] of goblets) {
    // Foot & stem (y = 3..9)
    stampDisc(g, gx, 3, gz, 3.0, COPPER_AGED, MAT_METAL);
    stampDisc(g, gx, 4, gz, 2.2, COPPER_WARM, MAT_METAL);
    for (let y = 5; y <= 9; y += 1) {
      stampDisc(g, gx, y, gz, y === 7 ? 1.6 : 1.1, y === 7 ? BRASS_GOLD : PEWTER_SHADE, MAT_METAL);
    }
    // Cup bowl (y = 10..17)
    for (let y = 10; y <= 17; y += 1) {
      const r = 2.0 + ((y - 10) / 7) * 1.8;
      if (y <= 14) {
        stampDisc(g, gx, y, gz, r, y === 13 ? COPPER_WARM : PEWTER_BRIGHT, MAT_METAL);
      } else {
        stampRing(g, gx, y, gz, r, Math.max(0.8, r - 1.0), y === 17 ? BRASS_GOLD : PEWTER_BRIGHT, MAT_METAL);
      }
    }
    // Warm garnet-red vintage wine surface inside goblet (y = 15, non-blue glaze)
    stampDisc(g, gx, 15, gz, 2.2, WINE_GARNET, MAT_CERAMIC);
  }

  return g;
}

export function build(idOrCtx = {}, maybeCtx = {}) {
  const isObj = idOrCtx && typeof idOrCtx === 'object';
  const id = isObj ? entryId : (idOrCtx || entryId);
  const ctx = isObj ? idOrCtx : maybeCtx;
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildTruceFlagonTrayGrid();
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

export const fluidContainers = Object.freeze([
  Object.freeze({
    "id": "c11_sty_neighbor_truce_wine_flagon_vessel",
    "kind": "wine_vessel",
    "closedShell": true,
    "initialMass": 0,
    "capacityLiters": 11.777,
    "floorY": 0.063,
    "rimY": 0.298,
    "innerBoundsM": {
      "min": [
        -0.133,
        0.063,
        -0.12
      ],
      "max": [
        0.133,
        0.298,
        0.12
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        0.298,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.102
    },
    "pourPort": {
      "localPos": [
        0.12,
        0.298,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.042
    }
  }),
]);
