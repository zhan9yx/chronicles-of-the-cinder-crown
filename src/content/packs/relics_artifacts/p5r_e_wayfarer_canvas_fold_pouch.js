/**
 * @file src/content/packs/relics_artifacts/p5r_e_wayfarer_canvas_fold_pouch.js
 * Session 5 Phase 5 - Wave P5F31 (Wayfarer Waxed-Canvas Folded Waist Pouch).
 *
 * Implements the V3.2 Mastercraft relic
 * `c2_relic_e_wayfarer_canvas_fold_pouch`
 * (`pack_c2_relics_artifacts_curios`):
 * - Two-tier stepped dark-walnut display stand grounded strictly flush at
 *   y = 0 across both LOD0 and LOD1, fitted with an angled rear walnut easel,
 *   a riveted patinated-bronze adventurer nameplate (`metallic_forged`), and a
 *   tufted deep-emerald velvet exhibition cushion (`cloth_velvet`).
 * - Horizontal nomad thick waxed-canvas trifold waist pouch sculpted in solid
 *   micro-voxels with expandable accordion side gusset pleats, stitched russet
 *   leather edging, overlapping beveled flap, and hollowed rear belt-pass loops
 *   carved via `g.clear()`.
 * - Dual forged-brass pin buckles (`g.clear()` apertures with prong pins) and
 *   shoulder brass D-rings (`metallic_forged`).
 * - Side-hung rolled parchment guild inspection scroll hollowed at both ends
 *   via `g.clear()` and stamped with a glossy vermilion wax seal
 *   (`glazed_ceramic`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c2_relic_e_wayfarer_canvas_fold_pouch';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_relics_artifacts_curios';
export const VOXEL_SIZE = 0.008;

const VS = VOXEL_SIZE;
const GRID_W = 56;
const GRID_H = 40;
const GRID_D = 38;
const CX = 28;
const CZ = 19;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '旅人轻便折叠腰囊',
  nameEn: 'Wayfarer Waxed-Canvas Folded Waist Pouch',
  category: 'relic',
  subCategory: 'wayfarer_canvas_waist_pouch',
  voxelSizeMeters: VOXEL_SIZE,
  artifact: Object.freeze({
    rankRequirement: 'bronze_plate',
    capacity: 'rations_and_herbs',
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['pouch', 'canvas', 'wayfarer', 'nomad', 'scroll', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.4, 0.28, 0.24]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.4, 0.28, 0.24]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_wayfarer_pouch',
      kind: 'inspect',
      offset: Object.freeze([0, 0.16, 0.22]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

/**
 * 1. Builds the two-tier stepped dark-walnut display stand grounded strictly
 * flush at gy = 0..4 across both LOD0 and LOD1, a riveted patinated-bronze
 * guild nameplate (`metallic_forged`), an angled rear walnut easel rest, and a
 * plush tufted emerald-velvet exhibition cushion (`cloth_velvet`).
 */
function buildWalnutStandAndCushion(g, pal) {
  const tiers = [
    { y0: 0, y1: 2, rx: 24, rz: 13 },
    { y0: 3, y1: 4, rx: 21, rz: 10 },
  ];
  for (const tier of tiers) {
    for (let y = tier.y0; y <= tier.y1; y++) {
      for (let dx = -tier.rx; dx <= tier.rx; dx++) {
        for (let dz = -tier.rz; dz <= tier.rz; dz++) {
          if (Math.abs(dx) + Math.abs(dz) > tier.rx + tier.rz - 2) continue;
          const x = CX + dx;
          const z = CZ + dz;
          if (!inBounds(x, y, z)) continue;

          const grain = ((x * 13 + z * 29) >>> 0) % 17;
          const isRim = Math.abs(dx) === tier.rx || Math.abs(dz) === tier.rz;
          let col = pal.walnutMid;
          if (y === 0) col = pal.walnutDark;
          else if (isRim && y === tier.y1) col = pal.walnutLight;
          else col = grain <= 4 ? pal.walnutDark : (grain >= 14 ? pal.walnutLight : pal.walnutMid);
          g.set(x, y, z, col, 'cloth_linen');
        }
      }
    }
  }

  // Riveted patinated-bronze adventurer-rank nameplate on the front walnut step
  for (let dx = -6; dx <= 6; dx++) {
    for (let y = 3; y <= 4; y++) {
      const x = CX + dx;
      const z = CZ + 10;
      if (!inBounds(x, y, z)) continue;
      const isRivet = Math.abs(dx) === 5;
      g.set(x, y, z, isRivet ? pal.brassBright : (y === 4 ? pal.bronzeMid : pal.bronzeDark), 'metallic_forged');
    }
  }

  // Angled rear walnut easel brace propping the folded waist pouch cleanly (y = 5..21)
  for (let y = 5; y <= 21; y++) {
    const zBack = CZ - 8 - Math.floor((y - 5) * 0.14);
    for (let dx = -13; dx <= 9; dx++) {
      // Twin upright walnut easel struts + top cross-rail (openwork center via g.clear())
      const isStrut = Math.abs(dx + 2) >= 8 || y >= 19 || y <= 6;
      const x = CX + dx;
      if (!inBounds(x, y, zBack)) continue;
      if (!isStrut) {
        g.clear(x, y, zBack);
        continue;
      }
      g.set(x, y, zBack, y === 21 ? pal.walnutLight : pal.walnutMid, 'timber_walnut');
    }
  }

  // Tufted deep-emerald velvet pillow cushion cradling the waist pouch (gy = 5..7)
  for (let dx = -19; dx <= 19; dx++) {
    for (let dz = -8; dz <= 8; dz++) {
      const d = Math.hypot(dx / 19.5, dz / 8.5);
      if (d > 1.0) continue;
      const x = CX + dx;
      const z = CZ + dz;
      const topY = d < 0.78 ? 7 : 6;
      for (let y = 5; y <= topY; y++) {
        if (!inBounds(x, y, z)) continue;
        const isTuft = y === topY && ((Math.abs(dx + dz) % 5 === 0) || (Math.abs(dx - dz) % 5 === 0));
        const col = isTuft
          ? pal.velvetDark
          : (y === 7 ? pal.velvetPlush : pal.velvetMid);
        g.set(x, y, z, col, 'cloth_linen');
      }
    }
  }
}

/**
 * 2. Builds the horizontal nomad thick waxed-canvas trifold waist pouch
 * (`cord_hemp`) with accordion folded side gussets, stitched russet leather
 * binding, overlapping beveled storm flap, hollowed rear belt-pass loops
 * (`g.clear()`), dual pierced brass pin buckles, and shoulder brass D-rings
 * (`metallic_forged`).
 */
function buildWaxedCanvasPouch(g, pal) {
  const pxCenter = CX - 2; // Offset slightly left to balance the right-hung scroll

  // A. Horizontal trifold waxed-canvas pouch body (y = 7..25, dx in [-15..+15], dz in [-6..+6])
  for (let y = 7; y <= 25; y++) {
    const ty = (y - 7) / 18.0;
    // Slight natural backward lean onto the walnut easel
    const zShift = Math.round((ty - 0.3) * -2.2);
    const halfX = 14.5 + Math.sin(ty * Math.PI) * 0.8;
    const halfZ = 5.8 + Math.sin(ty * Math.PI) * 1.1;

    for (let dx = -16; dx <= 16; dx++) {
      for (let dz = -8; dz <= 8; dz++) {
        // Accordion folded gusset ribs indented along the left & right flanks
        const isFlank = Math.abs(dx) >= 13;
        const gussetIndent = isFlank && ((y % 4) === 0) ? 1.1 : 0;
        const d = Math.pow(
          Math.pow(Math.abs(dx) / (halfX - gussetIndent), 3.0) +
          Math.pow(Math.abs(dz) / halfZ, 3.0),
          1 / 3,
        );
        if (d > 1.0) continue;

        const x = pxCenter + dx;
        const z = CZ + dz + zShift;
        if (!inBounds(x, y, z)) continue;

        // Stitched russet leather reinforcement along bottom edge & corner piping
        const isLeatherTrim = y <= 9 || (Math.abs(dx) >= 14 && Math.abs(dz) >= 4);
        const hash = ((x * 23 + y * 17 + z * 31) >>> 0) % 19;
        if (isLeatherTrim) {
          g.set(x, y, z, y === 7 ? pal.leatherDark : pal.leatherMid, 'leather_dark');
        } else {
          // Waxed canvas weave with subtle fold-crease shading
          const weave = ((x + y) & 1) === 0;
          let col = pal.canvasMid;
          if (isFlank && (y % 4) === 1) col = pal.canvasDark;
          else if (hash <= 3) col = pal.canvasDark;
          else if (hash >= 15 || (weave && y >= 22)) col = pal.canvasLight;
          else if (hash === 7) col = pal.canvasWaxCrease;
          g.set(x, y, z, col, 'cloth_linen');
        }
      }
    }
  }

  // B. Overlapping Beveled Nomad Top Fold-Flap draping across the front (y = 14..26)
  for (let y = 14; y <= 26; y++) {
    const ty = (y - 14) / 12.0;
    const halfX = 14.2 - Math.pow(1 - ty, 2.0) * 2.4;
    const zFront = CZ + 6 + Math.round((ty - 0.3) * -2.0);
    for (let dx = -15; dx <= 15; dx++) {
      if (Math.abs(dx) > halfX) continue;
      const x = pxCenter + dx;
      for (let oz = 0; oz <= 2; oz++) {
        const z = zFront + oz;
        if (!inBounds(x, y, z)) continue;
        const isTrim = y === 14 || Math.abs(dx) >= Math.floor(halfX);
        const hash = ((x * 19 + y * 13 + z * 23) >>> 0) % 13;
        if (isTrim) {
          g.set(x, y, z, pal.leatherMid, 'leather_dark');
        } else {
          const col = hash <= 3 ? pal.canvasDark : (hash >= 10 ? pal.canvasLight : pal.canvasMid);
          g.set(x, y, z, col, 'cloth_linen');
        }
      }
    }
  }

  // C. Dual Russet Leather Straps & Pierced Brass Pin Buckles (`双道黄铜针扣`)
  const strapXs = [-8, 8];
  for (const sdx of strapXs) {
    // Vertical russet leather belting strap over the flap down to y = 9
    for (let y = 9; y <= 26; y++) {
      const ty = (y - 14) / 12.0;
      const zStrap = y >= 14 ? CZ + 8 + Math.round((ty - 0.3) * -2.0) : CZ + 7;
      for (let ox = -1; ox <= 1; ox++) {
        const x = pxCenter + sdx + ox;
        if (!inBounds(x, y, zStrap)) continue;
        const isPinHole = y >= 10 && y <= 13 && ox === 0 && (y % 2 === 0);
        if (isPinHole) {
          g.set(x, y, zStrap, pal.brassBright, 'metallic_forged');
        } else {
          g.set(x, y, zStrap, ox === 0 ? pal.leatherMid : pal.leatherDark, 'leather_dark');
        }
      }
    }

    // Forged-brass rectangular pin buckle frame at y = 13..18 with g.clear() opening + prong
    for (let ox = -2; ox <= 2; ox++) {
      for (let y = 13; y <= 18; y++) {
        const x = pxCenter + sdx + ox;
        const zBuckle = CZ + 9;
        if (!inBounds(x, y, zBuckle)) continue;
        const inWindow = Math.abs(ox) <= 1 && y >= 15 && y <= 16;
        if (inWindow) {
          if (ox === 0 && y === 15) {
            // Center brass buckle pin prong
            g.set(x, y, zBuckle, pal.brassBright, 'metallic_forged');
          } else {
            g.clear(x, y, zBuckle);
          }
          continue;
        }
        const col = (y === 18 || Math.abs(ox) === 2) ? pal.brassBright : pal.brassMid;
        g.set(x, y, zBuckle, col, 'metallic_forged');
      }
    }
  }

  // D. Twin Rear Belt-Pass Loops (hollowed via g.clear()) & Shoulder Brass D-Rings
  for (const ldx of [-9, 9]) {
    for (let y = 25; y <= 29; y++) {
      for (let ox = -2; ox <= 2; ox++) {
        const x = pxCenter + ldx + ox;
        for (let oz = -1; oz <= 1; oz++) {
          const z = CZ - 4 + oz;
          if (!inBounds(x, y, z)) continue;
          if (Math.abs(ox) <= 1 && y >= 26 && y <= 27) {
            g.clear(x, y, z);
            continue;
          }
          g.set(x, y, z, y === 29 ? pal.leatherMid : pal.leatherDark, 'leather_dark');
        }
      }
    }
  }

  // Shoulder brass D-rings mounted on left (dx = -16) and right (dx = +15) upper flanks
  for (const side of [-1, 1]) {
    const rx = pxCenter + side * 16;
    for (let oy = -2; oy <= 2; oy++) {
      for (let oz = -2; oz <= 2; oz++) {
        const r = Math.hypot(oy, oz);
        if (r > 2.3) continue;
        const y = 22 + oy;
        const z = CZ + oz;
        if (!inBounds(rx, y, z)) continue;
        if (r < 1.15) {
          g.clear(rx, y, z);
          continue;
        }
        g.set(rx, y, z, oy >= 1 ? pal.brassBright : pal.brassMid, 'metallic_forged');
      }
    }
  }
}

/**
 * 3. Builds the side-hung rolled parchment guild inspection scroll suspended
 * from the right shoulder brass D-ring (`dx = +16, y = 7..25`), hollowed at
 * both ends via `g.clear()` and stamped with a glossy vermilion wax seal
 * (`glazed_ceramic`).
 */
function buildSideInspectionScroll(g, pal) {
  const sx = CX + 15;
  const sz = CZ + 2;
  const rOut = 2.95;
  const rIn = 1.3;

  // Short leather lanyard loop connecting the right brass D-ring to the scroll top
  for (let y = 22; y <= 25; y++) {
    const x = sx - (y >= 24 ? 1 : 0);
    if (inBounds(x, y, sz - 1)) g.set(x, y, sz - 1, pal.leatherDark, 'leather_dark');
  }

  // Rolled aged parchment cylinder (y = 7..24)
  for (let y = 7; y <= 24; y++) {
    const isEndHollow = y <= 9 || y >= 22;
    const isTieBand = y === 15 || y === 16;

    for (let ox = -3; ox <= 3; ox++) {
      for (let oz = -3; oz <= 3; oz++) {
        const r = Math.hypot(ox, oz);
        if (r > (isTieBand ? rOut + 0.4 : rOut)) continue;
        const x = sx + ox;
        const z = sz + oz;
        if (!inBounds(x, y, z)) continue;

        if (isEndHollow && r < rIn) {
          g.clear(x, y, z);
          continue;
        }

        if (isTieBand && r >= rOut - 0.5) {
          g.set(x, y, z, y === 16 ? pal.waxRedBright : pal.waxRedDark, 'glazed_ceramic');
          continue;
        }

        const hash = ((x * 23 + y * 17 + z * 13) >>> 0) % 13;
        const col = (y <= 8 || y >= 23)
          ? pal.parchmentEdge
          : (hash <= 3 ? pal.parchmentWarm : pal.parchmentBase);
        g.set(x, y, z, col, 'cloth_linen');
      }
    }
  }

  // Raised glossy vermilion guild inspection wax seal medallion on front of scroll
  for (let ox = -2; ox <= 2; ox++) {
    for (let oy = -2; oy <= 2; oy++) {
      const r = Math.hypot(ox, oy);
      if (r > 2.2) continue;
      const x = sx + ox;
      const y = 15 + oy;
      for (let z = sz + 3; z <= sz + 4; z++) {
        if (z === sz + 4 && r > 1.35) continue;
        if (!inBounds(x, y, z)) continue;
        g.set(x, y, z, z === sz + 4 ? pal.waxRedBright : pal.waxRedMid, 'glazed_ceramic');
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;

  const g = grid(GRID_W, GRID_H, GRID_D, VS, { lodStep: isLod1 ? 2 : 1 });
  const rawSet = g.set.bind(g);
  g.set = (x, y, z, color, mat) =>
    rawSet(x, y, z, typeof color === 'function' ? color(x, y, z) : color, mat);

  const pal = {
    // Stepped dark-walnut display stand & rear easel (timber_walnut)
    walnutDark: paint('timber', 0x2c1b12),
    walnutMid: paint('timber', 0x4e301e),
    walnutLight: paint('timber', 0x73492e),
    // Tufted deep-emerald velvet cushion (cloth_velvet)
    velvetDark: paint('silk', 0x0f3228),
    velvetMid: paint('silk', 0x1c5442),
    velvetPlush: paint('silk', 0x2c7860),
    // Nomad thick waxed canvas, russet leather straps & parchment scroll (wax_seal)
    canvasDark: paint('silk', 0x5c5838),
    canvasMid: paint('silk', 0x827d52),
    canvasLight: paint('silk', 0xa6a072),
    canvasWaxCrease: paint('silk', 0x6c623e),
    leatherDark: paint('timber', 0x3e1e10),
    leatherMid: paint('timber', 0x6e381c),
    parchmentBase: paint('plaster', 0xe4d4b0),
    parchmentWarm: paint('plaster', 0xcbb688),
    parchmentEdge: paint('plaster', 0xa4885a),
    // Dual forged-brass pin buckles, D-rings & bronze nameplate (metallic_forged)
    brassDark: paint('metal', 0x75541a),
    brassMid: paint('metal', 0xba8d32),
    brassBright: paint('metal', 0xebd070),
    bronzeDark: paint('metal', 0x5c4224),
    bronzeMid: paint('metal', 0x986e3c),
    // Glossy vermilion guild inspection wax seal & tie cord (glazed_ceramic)
    waxRedDark: paint('glaze', 0x6e1018),
    waxRedMid: paint('glaze', 0xa81c24),
    waxRedBright: paint('glaze', 0xde2e34),
  };

  // 1. Stepped dark-walnut display stand, bronze nameplate & emerald velvet cushion
  buildWalnutStandAndCushion(g, pal);

  // 2. Nomad thick waxed-canvas trifold waist pouch & dual brass pin buckles
  buildWaxedCanvasPouch(g, pal);

  // 3. Side-hung vermilion-wax-sealed parchment guild inspection scroll
  buildSideInspectionScroll(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = [];
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.2, y: 0, z: -0.11 }),
  max: Object.freeze({ x: 0.2, y: 0.25, z: 0.11 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 2,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'prop_relic',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '旅人轻便折叠腰囊',
  nameEn: 'Wayfarer Waxed-Canvas Folded Waist Pouch',
  lore: '陈列于胡桃木阶梯展托与天鹅绒软垫上的游牧厚蜡帆布折叠腰囊，囊盖配双道黄铜针扣、侧挂朱红火漆验讫羊皮卷筒，青铜铭牌冒险者即可佩挂收纳干粮草药。',
  category: 'relic',
  domain: 'relics_artifacts',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'pouch', 'canvas', 'wayfarer', 'nomad', 'scroll']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'small_prop',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 3,
    maxVertices: 40000,
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze([
      'cloth_linen',
      'metallic_forged',
      'glazed_ceramic',
    ]),
    instanced: true,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads']),
  }),
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
