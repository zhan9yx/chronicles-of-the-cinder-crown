/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/p6f_c11_sty_belled_stray_pigeon_cage.js
 * Phase 6 Standalone Deterministic Hard-Voxel Story Clue Prop Module:
 * `c11_sty_belled_stray_pigeon_cage` - Belled Stray Pigeon Bamboo-Wood Cage (系铜铃迷途信鸽竹木提笼).
 *
 * Pure hard-voxel craft (golden bamboo ribs, cedar tray, burnished brass rings and hook, clay cup,
 * sculpted carrier pigeon on perch, rolled parchment message tube, and crimson cord; zero three imports):
 *  - Four carved cedar feet & slatted base tray grounded cleanly at Y = 0.0m (`groundOffsetY = 0`).
 *  - Cylindrical golden-bamboo bar cage with three brass-bound horizontal hoops and domed crown.
 *  - Sculpted grey-white stray carrier pigeon perched inside beside a clay seed cup and message scroll.
 *  - Articulated swinging brass clue bell (`cage_brass_clue_bell`, `mode: 'oscillate'`).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_sty_belled_stray_pigeon_cage';

const VS = 0.010;
const NX = 45;
const NY = 64;
const NZ = 45;
const CX = 22;
const CZ = 22;
const MID_X = 22.5;
const MID_Z = 22.5;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints
const BAMBOO_GOLD = paint('timber', 0xc9a155);
const BAMBOO_AGED = paint('timber', 0x9b7537);
const CEDAR_BASE = paint('timber', 0x6f472b);
const CEDAR_DARK = paint('timber', 0x4b2e1b);
const BRASS_BRIGHT = paint('metal', 0xe2b64e);
const BRASS_AGED = paint('metal', 0xa27b2c);
const COPPER_CLASP = paint('metal', 0xc26e3d);
const CLAY_CUP = paint('plaster', 0xb66e4e);
const PIGEON_GREY = paint('fur', 0x8d939b);
const PIGEON_DARK = paint('fur', 0x525760);
const PIGEON_WHITE = paint('fur', 0xe6e2d8);
const PARCHMENT = paint('plaster', 0xeadec2);
const CORD_RED = paint('silk', 0xad2b2d);

const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';
const MAT_STONE = 'stone';
const MAT_CLOTH = 'cloth';

const pSet = (g, x, y, z, fn, mat = MAT_WOOD) => {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const col = typeof fn === 'function' ? fn(ix, iy, iz) : fn;
  if (!col) return;
  g.set(ix, iy, iz, col, mat);
};

const pBox = (g, x0, y0, z0, x1, y1, z1, fn, mat = MAT_WOOD) => {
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

const stampDisc = (g, cx, y, cz, r, fn, mat = MAT_WOOD) => {
  const rr = Math.ceil(r);
  for (let dz = -rr; dz <= rr; dz += 1) {
    for (let dx = -rr; dx <= rr; dx += 1) {
      if (Math.hypot(dx, dz) <= r) {
        pSet(g, cx + dx, y, cz + dz, fn, mat);
      }
    }
  }
};

const stampRing = (g, cx, y, cz, rOuter, rInner, fn, mat = MAT_WOOD) => {
  const rr = Math.ceil(rOuter);
  for (let dz = -rr; dz <= rr; dz += 1) {
    for (let dx = -rr; dx <= rr; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= rOuter && d >= rInner) {
        pSet(g, cx + dx, y, cz + dz, fn, mat);
      }
    }
  }
};

const stampSphere = (g, cx, cy, cz, r, fn, mat = MAT_WOOD) => {
  const rr = Math.ceil(r);
  for (let dy = -rr; dy <= rr; dy += 1) {
    for (let dz = -rr; dz <= rr; dz += 1) {
      for (let dx = -rr; dx <= rr; dx += 1) {
        if (Math.hypot(dx, dy, dz) <= r) {
          pSet(g, cx + dx, cy + dy, cz + dz, fn, mat);
        }
      }
    }
  }
};

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '系铜铃迷途信鸽竹木提笼',
  nameEn: 'Belled Stray Pigeon Bamboo-Wood Cage',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c11_living_world_story_props_and_clues',
  scale: VS,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
});

export const spec = Object.freeze({
  id: entryId,
  name: '系铜铃迷途信鸽竹木提笼',
  nameEn: 'Belled Stray Pigeon Bamboo-Wood Cage',
  lore: '驿站外拾获的竹木信鸽提笼。雪松木底座嵌有铜箍与陶制食盂，细密金竹笼条间栖着一只羽色灰白的迷途信鸽，笼门铜环旁悬着一枚红绳系紧的暗纹黄铜线索铃与未拆羊皮信筒。',
  category: 'prop',
  domain: 'quests_factions',
  packId: 'pack_c11_living_world_story_props_and_clues',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['clue', 'story_prop']),
  tags: Object.freeze([
    'prop',
    'story_clue',
    'pigeon_cage',
    'bamboo',
    'brass_bell',
    'phase6_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'cage_brass_clue_bell',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.24,
    cycleSeconds: 2.5,
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_c11_sty_belled_stray_pigeon_cage_front","role":"interact","approachLocal":{"position":{"x":0,"y":0,"z":0.95}},"contactLocal":{"position":{"x":0,"y":0,"z":0.55}},"exitLocal":{"position":{"x":0,"y":0,"z":1.05}}}),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"inspect_pigeon_message","kind":"clue","socket":"sock_c11_sty_belled_stray_pigeon_cage_front","at":[-0.005,0.24,0.155]}),
    Object.freeze({"id":"chime_cage_bell","kind":"control","socket":"sock_c11_sty_belled_stray_pigeon_cage_front","node":"cage_brass_clue_bell","at":[0.085,0.27,0.155]}),
  ]),
});

function buildPigeonCageGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Four Carved Cedar Feet grounded cleanly at y = 0..3
  for (let i = 0; i < 4; i += 1) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const fx = Math.round(CX + Math.cos(ang) * 14.5);
    const fz = Math.round(CZ + Math.sin(ang) * 14.5);
    pBox(g, fx - 2, 0, fz - 2, fx + 2, 3, fz + 2, CEDAR_DARK, MAT_WOOD);
    pBox(g, fx - 2, 0, fz - 2, fx + 2, 1, fz + 2, BRASS_AGED, MAT_METAL);
  }

  // 2. Circular Cedar & Brass-Banded Cage Base Tray (y: 3..10, radius 16.5)
  for (let y = 3; y <= 10; y += 1) {
    if (y <= 6) {
      stampDisc(g, CX, y, CZ, 16.5, y === 3 ? CEDAR_DARK : CEDAR_BASE, MAT_WOOD);
    } else {
      const fn = y === 9 ? BRASS_BRIGHT : (y === 10 ? BAMBOO_AGED : CEDAR_BASE);
      const mat = y === 9 ? MAT_METAL : MAT_WOOD;
      stampRing(g, CX, y, CZ, 16.6, 13.8, fn, mat);
    }
  }
  // Inner floor reed mat at y = 7
  stampDisc(g, CX, 7, CZ, 13.8, BAMBOO_AGED, MAT_WOOD);

  // 3. Clay Seed Cup & Rolled Parchment Message Tube inside base (y: 8..13)
  for (let y = 8; y <= 12; y += 1) {
    stampRing(g, CX - 7, y, CZ + 5, 3.2, 1.8, CLAY_CUP, MAT_STONE);
  }
  stampDisc(g, CX - 7, 8, CZ + 5, 2.2, CLAY_CUP, MAT_STONE);
  stampDisc(g, CX - 7, 10, CZ + 5, 2.0, BAMBOO_GOLD, MAT_WOOD);

  // Rolled parchment scroll tied with crimson cord on right side of tray
  pBox(g, CX + 4, 8, CZ + 3, CX + 10, 10, CZ + 6, PARCHMENT, MAT_CLOTH);
  pBox(g, CX + 7, 8, CZ + 3, CX + 7, 10, CZ + 6, CORD_RED, MAT_CLOTH);

  // 4. Horizontal Wooden Perch & Sculpted Stray Carrier Pigeon inside cage (y: 17..35)
  pBox(g, CX - 14, 17, CZ - 1, CX + 14, 18, CZ + 1, CEDAR_DARK, MAT_WOOD);

  // Pigeon plump torso perched at (CX, 24, CZ) facing +Z
  for (let z = CZ - 7; z <= CZ + 5; z += 1) {
    const t = (z - (CZ - 7)) / 12;
    const ry = 4.6 * Math.sin(t * Math.PI) + 1.2;
    const rx = 4.2 * Math.sin(t * Math.PI) + 1.0;
    const cy = 22.0 + t * 3.5;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y += 1) {
      for (let x = Math.floor(CX - rx); x <= Math.ceil(CX + rx); x += 1) {
        const d = Math.hypot((x - CX) / rx, (y - cy) / ry);
        if (d > 1.0) continue;
        const isWingBar = Math.abs(x - CX) > rx * 0.68 && (z === CZ - 2 || z === CZ + 1);
        const fn = isWingBar ? PIGEON_DARK : (y < cy - 1.2 ? PIGEON_WHITE : PIGEON_GREY);
        pSet(g, x, y, z, fn, MAT_CLOTH);
      }
    }
  }
  // Pigeon tail feathers sloping back (-Z)
  pBox(g, CX - 2, 19, CZ - 10, CX + 2, 21, CZ - 6, PIGEON_DARK, MAT_CLOTH);
  // Pigeon neck & head with crimson message-cord collar
  stampSphere(g, CX, 28, CZ + 4, 3.0, PIGEON_WHITE, MAT_CLOTH);
  stampDisc(g, CX, 26, CZ + 4, 2.8, CORD_RED, MAT_CLOTH);
  stampSphere(g, CX, 31, CZ + 5, 2.6, PIGEON_GREY, MAT_CLOTH);
  // Beak & dark eyes
  pBox(g, CX, 30, CZ + 7, CX, 31, CZ + 9, BRASS_AGED, MAT_STONE);
  pSet(g, CX - 2, 31, CZ + 6, CEDAR_DARK, MAT_STONE);
  pSet(g, CX + 2, 31, CZ + 6, CEDAR_DARK, MAT_STONE);
  // Feet gripping perch
  pBox(g, CX - 2, 18, CZ, CX - 2, 20, CZ, COPPER_CLASP, MAT_STONE);
  pBox(g, CX + 2, 18, CZ, CX + 2, 20, CZ, COPPER_CLASP, MAT_STONE);

  // 5. Sixteen Vertical Golden-Bamboo Cage Bars & Three Horizontal Hoops (y: 11..43)
  const barCount = 16;
  for (let i = 0; i < barCount; i += 1) {
    const ang = (i / barCount) * Math.PI * 2;
    const bx = Math.round(CX + Math.cos(ang) * 15.2);
    const bz = Math.round(CZ + Math.sin(ang) * 15.2);
    const isPillar = i % 4 === 0;
    const fn = isPillar ? CEDAR_BASE : BAMBOO_GOLD;
    pBox(g, bx, 11, bz, bx, 43, bz, fn, MAT_WOOD);
  }
  // Horizontal reinforcement rings at y = 21, 33, 43
  stampRing(g, CX, 21, CZ, 16.0, 14.3, BAMBOO_AGED, MAT_WOOD);
  stampRing(g, CX, 33, CZ, 16.0, 14.3, BAMBOO_AGED, MAT_WOOD);
  stampRing(g, CX, 43, CZ, 16.4, 14.0, BRASS_BRIGHT, MAT_METAL);
  stampRing(g, CX, 44, CZ, 16.2, 14.2, CEDAR_DARK, MAT_WOOD);

  // Small front sliding gate frame & copper latch on +Z face
  pBox(g, CX - 4, 12, CZ + 15, CX + 4, 24, CZ + 16, (x, y, z) => {
    if (x > CX - 3 && x < CX + 3 && y > 13 && y < 23) return null;
    return BRASS_AGED(x, y, z);
  }, MAT_METAL);
  pBox(g, CX + 4, 33, CZ + 15, CX + 9, 34, CZ + 16, COPPER_CLASP, MAT_METAL);

  // 6. Domed Bamboo Crown Roof & Curved Brass Carrying Hook (y: 45..63)
  for (let y = 45; y <= 55; y += 1) {
    const t = (y - 45) / 10;
    const r = Math.max(2.5, 15.6 * Math.cos(t * Math.PI * 0.46));
    if (y === 55 || y === 54) {
      stampDisc(g, CX, y, CZ, r, BRASS_BRIGHT, MAT_METAL);
    } else {
      // Ribbed dome struts
      for (let i = 0; i < 8; i += 1) {
        const ang = (i / 8) * Math.PI * 2;
        const rx = Math.round(CX + Math.cos(ang) * r);
        const rz = Math.round(CZ + Math.sin(ang) * r);
        pBox(g, rx, y, rz, rx, y, rz, BAMBOO_GOLD, MAT_WOOD);
      }
      if (y === 49) stampRing(g, CX, y, CZ, r + 0.5, r - 0.8, BAMBOO_AGED, MAT_WOOD);
    }
  }
  // Curved brass hanging hook atop crown (y: 56..63)
  pBox(g, CX - 1, 56, CZ - 1, CX + 1, 59, CZ + 1, BRASS_BRIGHT, MAT_METAL);
  pBox(g, CX - 3, 60, CZ, CX + 3, 63, CZ, (x, y, z) => {
    if (Math.abs(x - CX) <= 1 && y <= 61) return null;
    return BRASS_BRIGHT(x, y, z);
  }, MAT_METAL);

  return g;
}

function buildClueBellChild(lodStep) {
  // Local grid 7 x 9 x 7 swinging brass clue bell on crimson cord
  const g = new VoxelCraftGrid(7, 9, 7, { voxelSizeMeters: VS });
  stampDisc(g, 3, 1, 3, 2.5, BRASS_BRIGHT, MAT_METAL);
  stampDisc(g, 3, 2, 3, 2.2, BRASS_BRIGHT, MAT_METAL);
  stampDisc(g, 3, 3, 3, 1.8, BRASS_AGED, MAT_METAL);
  stampDisc(g, 3, 4, 3, 1.4, COPPER_CLASP, MAT_METAL);
  pSet(g, 3, 0, 3, CEDAR_DARK, MAT_METAL);
  pBox(g, 3, 5, 3, 3, 8, 3, CORD_RED, MAT_CLOTH);

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.85,
    heightGroundShade: 0.03,
    pivotOrigin: 'feet_bottom_center',
  });
  const buffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_METAL;
    return { ...b, name: mk, materialKey: mk };
  });

  return {
    isObject3D: true,
    isBone: true,
    type: 'Group',
    name: 'cage_brass_clue_bell',
    position: { x: wx(CX + 9), y: wy(25), z: wz(CZ + 16) },
    pivot: [0, 0, 0],
    rotation: { x: 0, y: 0, z: 0 },
    buffers,
    stats: meshed.stats,
    children: [],
  };
}

export function build(idOrCtx = {}, maybeCtx = {}) {
  const isId = typeof idOrCtx === 'string';
  const id = isId ? idOrCtx : entryId;
  const ctx = isId ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildPigeonCageGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.88,
    heightGroundShade: 0.05,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_WOOD;
    return { ...b, name: mk, materialKey: mk };
  });

  const children = [buildClueBellChild(lodStep)];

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
    children,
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
