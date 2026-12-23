/**
 * @file src/content/packs/biomes/random_biome_landmarks/p6b_c8_lnd_rotted_siege_frame.js
 * Phase 6B standalone hard-voxel prop module for `pack_c8_random_biome_landmarks`:
 * `c8_lnd_rotted_siege_frame` (朽木攻城车 / Rotted Timber Siege-Ram Frame).
 *
 * Pure deterministic hard micro-voxel craft (zero `three` imports, zero static water voxels,
 * 1-voxel `paint()` surface sampling via `VoxelV3SurfaceCraft.js`, solidly grounded at y = 0).
 *
 * Semantic materials (ref `docs/architecture_research/semantic_material_table.json`):
 * - `timber`       : weathered rotted oak siege-ram chassis, broken spoked wheels & collapsed pent-roof
 * - `iron`         : rusted wrought-iron wheel tires, gusset brackets, suspension chains & ram head
 * - `ashlar`       : mud-caked battlefield earth mound & sunken cobble stones
 * - `plaster`      : creeping moss patches & rotted wood lichen
 * - `thatch`       : wild vine stems & tangled bramble cords wrapping the derelict frame
 * - `crystal`      : warm scavenger lantern tucked beneath the suspended ram shelter (`emissive_rune`)
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_lnd_rotted_siege_frame';

const VS = 0.030; // 0.030m per voxel (~3.12m x 2.52m x 3.54m)
const GRID_W = 104;
const GRID_H = 84;
const GRID_D = 118;
const CX = 52;
const CZ = 59;

const r4 = (n) => Number(n.toFixed(4));
const toLocal = (vx, vy, vz) => Object.freeze({
  x: r4((vx - CX) * VS),
  y: r4(vy * VS),
  z: r4((vz - CZ) * VS),
});
const toVec3 = (vx, vy, vz) => Object.freeze([
  r4((vx - CX) * VS),
  r4(vy * VS),
  r4((vz - CZ) * VS),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '朽木攻城车',
  nameEn: 'Rotted Timber Siege-Ram Frame',
  category: 'prop',
  subCategory: 'biome_ancient_ruin_landmark',
  polityId: 'marches_ironthorn',
  voxelSizeMeters: VS,
  gridDims: Object.freeze([GRID_W, GRID_H, GRID_D]),
  semanticMaterials: Object.freeze([
    'timber',
    'iron',
    'ashlar',
    'plaster',
    'thatch',
    'crystal',
  ]),
  landmarkSpawnMeta: Object.freeze({
    biomeAffinityTags: Object.freeze(['old_battlefield', 'mud_plain', 'border_pass']),
    rarityTier: 'uncommon',
    minSeedSpacingM: 210,
    shelterCapable: true,
    interactionHookTag: 'salvage_wrought_iron_fittings',
  }),
});

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_siege_salvage_fittings',
    role: 'storage',
    label: '在朽木冲车悬梁下翻找遗留锻铁件与补给箱',
    approachLocal: Object.freeze({ position: toLocal(52, 5, 108) }),
    contactLocal: Object.freeze({ position: toLocal(44, 16, 74) }),
    exitLocal: Object.freeze({ position: toLocal(52, 5, 114) }),
  }),
  Object.freeze({
    id: 'sock_siege_ram_head',
    role: 'clue',
    label: '查验包铁攻城撞锤上的旧军团徽记',
    approachLocal: Object.freeze({ position: toLocal(52, 5, 112) }),
    contactLocal: Object.freeze({ position: toLocal(52, 34, 98) }),
    exitLocal: Object.freeze({ position: toLocal(52, 5, 116) }),
  }),
]);

export const propMeta = Object.freeze({
  familyId: 'random_biome_landmarks',
  variantId: 'p6b_rotted_siege_frame',
  motif: 'siege_frame',
  interactionSockets: INTERACTION_SOCKETS,
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'siege_wreck_landmark',
  familyId: 'random_biome_landmarks',
  variantId: 'p6b_rotted_siege_frame',
  interactionSockets: INTERACTION_SOCKETS,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_siege_salvage_storage',
      kind: 'storage',
      socket: 'sock_siege_salvage_fittings',
      slots: 6,
      accepts: Object.freeze(['iron_scrap', 'wrought_bolt', 'weathered_timber']),
      at: toVec3(44, 16, 74),
    }),
    Object.freeze({
      id: 'port_siege_emblem_clue',
      kind: 'clue',
      socket: 'sock_siege_ram_head',
      at: toVec3(52, 34, 98),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function inBounds(g, x, y, z) {
  return x >= 0 && x < g.dimX && y >= 0 && y < g.dimY && z >= 0 && z < g.dimZ;
}

function setV(g, x, y, z, colorOrFn, mat = 1) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (!inBounds(g, ix, iy, iz)) return;
  const col = typeof colorOrFn === 'function' ? colorOrFn(ix, iy, iz) : colorOrFn;
  g.set(ix, iy, iz, col, mat);
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colorOrFn, mat = 1) {
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        const col = typeof colorOrFn === 'function' ? colorOrFn(x, y, z) : colorOrFn;
        g.set(x, y, z, col, mat);
      }
    }
  }
}

function sculptSiegeWheel(g, cx, cy, cz, radius, brokenTop, pal) {
  for (let dx = -2; dx <= 2; dx += 1) {
    for (let dy = -radius; dy <= radius; dy += 1) {
      for (let dz = -radius; dz <= radius; dz += 1) {
        const d = Math.hypot(dy, dz);
        if (d > radius) continue;
        if (brokenTop && dy > 2 && dz > -3) continue; // Half-shattered rotted rim
        const y = cy + dy;
        if (y < 0) continue;
        const isTire = d >= radius - 1.6;
        const isHub = d <= 3.5;
        const isSpoke = Math.abs(dy) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dy) - Math.abs(dz)) <= 1.2;
        if (isTire || isHub) {
          setV(g, cx + dx, y, cz + dz, isTire ? pal.rustIron : pal.darkIron, 'metallic_forged');
        } else if (d >= radius - 4.0 || isSpoke) {
          setV(g, cx + dx, y, cz + dz, pal.rottedOak, 1);
        }
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;

  // 1-voxel surface-craft painters
  const pal = {
    mudDark: paint('ashlar', 0x3d352c),
    mudMid: paint('ashlar', 0x544a3c),
    mossGreen: paint('plaster', 0x4b693c),
    vineCord: paint('thatch', 0x3e5932),
    rottedOak: paint('timber', 0x574331),
    weatheredBeam: paint('timber', 0x705841),
    paleSplinter: paint('timber', 0x8a7054),
    darkIron: paint('metal', 0x2c3038),
    rustIron: paint('metal', 0x633b29),
    agedBrass: paint('metal', 0x99783c),
    lanternGlow: paint('plaster', 0xffc154),
  };

  // 1. Grounded mud-plain battlefield earth base & wheel ruts (y = 0..6)
  for (let dz = -52; dz <= 52; dz += 1) {
    for (let dx = -44; dx <= 44; dx += 1) {
      const nx = dx / 44;
      const nz = dz / 52;
      if (nx * nx + nz * nz > 1.0) continue;
      const moundH = Math.max(1, Math.round(5.0 * (1 - 0.55 * (nx * nx + nz * nz)) + Math.sin(dx * 0.2) * 0.8));
      for (let y = 0; y <= moundH; y += 1) {
        const isTop = y === moundH;
        const isMoss = isTop && ((dx * 7 + dz * 11) & 7) === 0;
        setV(g, CX + dx, y, CZ + dz, isMoss ? pal.mossGreen : (isTop ? pal.mudMid : pal.mudDark), 1);
      }
    }
  }

  // 2. Four iron-rimmed solid timber siege wheels (front-left wheel broken & sunk into mud)
  sculptSiegeWheel(g, 20, 12, 28, 12, false, pal);
  sculptSiegeWheel(g, 84, 12, 28, 12, false, pal);
  sculptSiegeWheel(g, 20, 10, 88, 12, true, pal);
  sculptSiegeWheel(g, 84, 12, 88, 12, false, pal);

  // Heavy oak axles & longitudinal chassis sill beams (y = 10..17)
  fillBox(g, 18, 10, 26, 86, 15, 31, pal.rottedOak, 1);
  fillBox(g, 18, 10, 85, 86, 15, 90, pal.rottedOak, 1);
  fillBox(g, 24, 12, 16, 30, 18, 100, pal.weatheredBeam, 1);
  fillBox(g, 74, 12, 16, 80, 18, 100, pal.weatheredBeam, 1);
  // Transverse oak deck beams & iron corner straps
  for (const tz of [20, 44, 68, 94]) {
    fillBox(g, 24, 15, tz - 2, 80, 19, tz + 2, pal.rottedOak, 1);
    fillBox(g, 23, 12, tz - 2, 31, 19, tz + 2, pal.rustIron, 'metallic_forged');
    fillBox(g, 73, 12, tz - 2, 81, 19, tz + 2, pal.rustIron, 'metallic_forged');
  }

  // 3. Three pairs of slanted A-frame siege trestle posts & overhead ridge beam (y = 18..76)
  for (const pz of [24, 58, 90]) {
    strand(g, [[27, 18, pz], [40, 56, pz], [CX, 74, pz]], pal.weatheredBeam, 2.8);
    strand(g, [[77, 18, pz], [64, 56, pz], [CX, 74, pz]], pal.weatheredBeam, 2.8);
    // Horizontal collar tie & iron apex bracket
    fillBox(g, 37, 50, pz - 2, 67, 54, pz + 2, pal.rottedOak, 1);
    fillBox(g, CX - 4, 70, pz - 3, CX + 4, 77, pz + 3, pal.rustIron, 'metallic_forged');
  }
  // Heavy longitudinal oak ridge beam (y = 72..78, z = 18..96)
  fillBox(g, CX - 3, 72, 18, CX + 3, 78, 96, pal.rottedOak, 1);

  // 4. Partially collapsed pitched oak pent-roof shelter planking (gaps & splintered boards)
  for (let z = 20; z <= 94; z += 1) {
    // Leave weathered breach gaps on front-west roof slope
    const westBreach = z >= 64 && z <= 82;
    const eastBreach = z >= 34 && z <= 44;
    for (let step = 0; step <= 20; step += 1) {
      const ry = 76 - step * 2;
      const rxOff = 4 + Math.round(step * 1.25);
      if (!westBreach || step < 5 || step > 15) {
        const fn = (z % 7 === 0) ? pal.mossGreen : (step % 4 === 0 ? pal.paleSplinter : pal.rottedOak);
        fillBox(g, CX - rxOff - 1, ry, z, CX - rxOff + 1, ry + 1, z, fn, 1);
      }
      if (!eastBreach || step < 6) {
        const fn = (z % 9 === 0) ? pal.mossGreen : (step % 5 === 0 ? pal.paleSplinter : pal.weatheredBeam);
        fillBox(g, CX + rxOff - 1, ry, z, CX + rxOff + 1, ry + 1, z, fn, 1);
      }
    }
  }

  // 5. Suspended iron-shod oak battering ram hanging crookedly from ridge chains
  strand(g, [[CX, 72, 36], [CX, 38, 36]], pal.rustIron, 1.5, 'metallic_forged');
  strand(g, [[CX, 72, 76], [CX, 32, 76]], pal.rustIron, 1.5, 'metallic_forged');
  // Massive slightly tilted oak ram timber log (z = 24..102)
  for (let z = 24; z <= 98; z += 1) {
    const t = (z - 24) / 74;
    const ry = Math.round(37 - t * 6);
    const isBand = z % 14 === 0;
    for (let dy = -5; dy <= 5; dy += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        if (dx * dx + dy * dy <= 27) {
          setV(g, CX + dx, ry + dy, z, isBand ? pal.rustIron : pal.weatheredBeam, isBand ? 'metallic_forged' : 1);
        }
      }
    }
  }
  // Scarred cast-iron ram head capped onto front (+Z) nose (z = 97..106)
  fillBox(g, CX - 6, 25, 97, CX + 6, 37, 105, pal.darkIron, 'metallic_forged');
  fillBox(g, CX - 5, 27, 105, CX + 5, 35, 108, pal.rustIron, 'metallic_forged');
  fillBox(g, CX - 2, 29, 108, CX + 2, 33, 109, pal.agedBrass, 'metallic_forged');

  // 6. Creeping wild vine cords wrapping frame + scavenger salvage crate & small shelter lantern
  if (!isLod1) {
    strand(g, [[26, 4, 24], [30, 26, 24], [36, 46, 26], [46, 68, 28]], pal.vineCord, 1.4);
    strand(g, [[78, 4, 88], [72, 28, 86], [66, 52, 84], [54, 74, 80]], pal.vineCord, 1.4);
  }
  // Salvage iron-bound crate & warm lantern tucked under sheltered chassis
  fillBox(g, 38, 6, 66, 48, 15, 76, pal.weatheredBeam, 1);
  fillBox(g, 38, 9, 66, 48, 10, 76, pal.rustIron, 'metallic_forged');
  fillBox(g, 41, 16, 69, 45, 17, 73, pal.darkIron, 'metallic_forged');
  fillBox(g, 42, 18, 70, 44, 21, 72, pal.lanternGlow, 'emissive_rune');
  fillBox(g, 41, 22, 69, 45, 23, 73, pal.darkIron, 'metallic_forged');

  ctx?.inspectGrid?.(g, 'root');

  return finish(id, __w25bTagGrid(g, __W25B_RULES),
    { ...ctx, lodLevel },
    {
      roughness: 0.85,
      metalness: 0.25,
      groundOffsetY: 0,
      spec,
      propMeta,
      furnishingMeta,
      atomicSpec,
      kineticParts,
    }
  );
}

export const buildVisual = build;
export default build;




function __w25bClassifyColor(rgb, rules) {
  const r = (rgb >> 16) & 255;
  const g = (rgb >> 8) & 255;
  const b = rgb & 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const s = max === 0 ? 0 : d / max;
  const v = max / 255;
  let h = 0;
  if (d > 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  for (const rule of rules) {
    if (rule(r, g, b, h, s, v)) return rule.key;
  }
  return rules.fallback;
}
function __w25bTagGrid(gridObj, rules) {
  if (!gridObj || !gridObj.cells || !Array.isArray(gridObj.materialKeys)) return gridObj;
  const newKeys = [];
  const keyToId = new Map();
  const getId = (k) => {
    if (keyToId.has(k)) return keyToId.get(k);
    newKeys.push(k);
    const id = newKeys.length;
    keyToId.set(k, id);
    return id;
  };
  const cells = gridObj.cells;
  for (let i = 0; i < cells.length; i++) {
    const val = cells[i];
    if (val === 0) continue;
    const rgb = val & 0xffffff;
    const key = __w25bClassifyColor(rgb, rules);
    const mid = getId(key);
    cells[i] = (((mid & 0xff) << 24) | rgb) >>> 0;
  }
  gridObj.materialKeys = newKeys.length > 0 ? newKeys : [rules.fallback];
  gridObj._matIndexByKey = new Map(gridObj.materialKeys.map((k, idx) => [k, idx + 1]));
  return gridObj;
}
function __w25bRule(key, fn) { fn.key = key; return fn; }
function __w25bWrapHandle(buildFn, rules) {
  return function(...args) {
    let lastGrid = null;
    const ctxIdx = args.length >= 2 ? 1 : (args.length === 1 && args[0] && typeof args[0] === 'object' ? 0 : -1);
    if (ctxIdx >= 0 && args[ctxIdx] && typeof args[ctxIdx] === 'object') {
      const origInspect = args[ctxIdx].inspectGrid;
      args[ctxIdx] = {
        ...args[ctxIdx],
        inspectGrid: (g, name) => {
          __w25bTagGrid(g, rules);
          lastGrid = g;
          if (typeof origInspect === 'function') origInspect(g, name);
        },
      };
    }
    const res = buildFn(...args);
    if (res && res.object3D && lastGrid) {
      const mKeys = lastGrid.materialKeys;
      res.object3D.traverse?.((node) => {
        if (node && node.userData && node.userData.materialKey === 'matte_voxel') {
          node.userData.materialKey = mKeys[0] || rules.fallback;
        }
      });
    }
    return res;
  };
}

const __W25B_RULES = (() => {
      const rules = [
        __w25bRule('emissive_rune', (r,g,b,h,s,v) => h >= 20 && h <= 55 && s > 0.58 && v > 0.72),
        __w25bRule('brass', (r,g,b,h,s,v) => h >= 34 && h <= 56 && s > 0.40 && v > 0.45),
        __w25bRule('foliage', (r,g,b,h,s,v) => h >= 68 && h <= 155 && s > 0.22),
        __w25bRule('iron', (r,g,b,h,s,v) => v < 0.28 && s < 0.24),
        __w25bRule('soil', (r,g,b,h,s,v) => h >= 15 && h <= 42 && s > 0.20 && v < 0.34),
      ]; rules.fallback = 'timber'; return rules;
    })();
