/**
 * @file src/content/packs/relics_artifacts/p5r_smuggler_false_bottom_ledger_box.js
 * Session 5 Phase 5 - Wave P5F33 Seat 4 (Smuggler Syndicate False-Bottom Cipher Ledger Box).
 *
 * Implements the V3.2 Mastercraft relic prop
 * `c5_rel_smuggler_false_bottom_ledger_box`
 * (`pack_c2_relics_artifacts_curios`):
 * - Heavy dark ironwood ledger lockbox grounded strictly flush at y = 0 across
 *   both LOD0 and LOD1 (`timber_oak`), reinforced with forged-brass corner
 *   straps, twin rear barrel hinges, a front relief sea-anchor lock clasp, a
 *   top carrying handle (`g.clear()` grip), and recessed side cipher-scale
 *   grooves (`metallic_forged`).
 * - Half-pulled stepped double-layer false-bottom secret drawer sliding out of
 *   the hollowed base chamber (`g.clear()`) with a recessed brass pull-ring.
 * - Exposed corner of a tax-evasion cipher ledger (`timber_oak`) bearing a
 *   glossy vermilion private wax seal (`glazed_ceramic`) alongside a miniature
 *   folded pocket pouch with a brass snap-stud in the stepped drawer tray.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c5_rel_smuggler_false_bottom_ledger_box';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_relics_artifacts_curios';
export const VOXEL_SIZE = 0.005;

const VS = VOXEL_SIZE;
const GRID_W = 58;
const GRID_H = 38;
const GRID_D = 62;
const CX = 29;
const CZ = 31;
const BZ = CZ - 6; // Shift main box slightly rearward to balance the half-drawn front secret drawer

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '走私商行暗格双层密码账匣',
  nameEn: 'Smuggler Syndicate False-Bottom Cipher Ledger Box',
  category: 'relic',
  subCategory: 'smuggler_false_bottom_cipher_box',
  voxelSizeMeters: VOXEL_SIZE,
  clue: Object.freeze({ role: 'smuggler_syndicate_tax_evasion_cipher_ledger' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['ledger_box', 'false_bottom', 'smuggler', 'cipher', 'wax_seal', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.24, 0.17, 0.25]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.24, 0.17, 0.25]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_false_bottom_cipher_ledger',
      kind: 'inspect',
      offset: Object.freeze([0, 0.09, 0.19]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'false_bottom_secret_drawer',
    mode: 'actuator',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([0, 0.03, 0.07]),
    description: 'Half-pulled stepped false-bottom secret drawer concealing the sealed cipher ledger',
  }),
]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

function setV(g, x, y, z, col, mat) {
  if (!inBounds(x, y, z)) return;
  const hex = typeof col === 'function' ? col(x & ~1, y & ~1, z & ~1) : col;
  if (hex) g.set(x, y, z, hex, mat);
}

/**
 * 1. Builds the heavy dark ironwood ledger lockbox grounded strictly flush at
 * gy = 0..29 (`timber_oak`), carving out the lower false-bottom drawer slot
 * via `g.clear()`, and adding forged-brass corner straps, rear barrel hinges,
 * side cipher-scale grooves, a front relief sea-anchor lock clasp, and a top
 * forged-brass carrying handle (`metallic_forged`).
 */
function buildIronwoodLedgerBox(g, pal) {
  const hw = 21;
  const hd = 14;

  // Main ironwood chest body & stepped lid (gy = 0..29)
  for (let y = 0; y <= 29; y++) {
    const isPlinthFoot = y <= 1;
    const isLidCrown = y >= 25;
    const inset = isLidCrown ? Math.min(3, y - 24) : 0;
    const swell = isPlinthFoot ? 1 : 0;
    const xLim = hw + swell - inset;
    const zLim = hd + swell - inset;

    for (let dx = -xLim; dx <= xLim; dx++) {
      for (let dz = -zLim; dz <= zLim; dz++) {
        if (Math.abs(dx) === xLim && Math.abs(dz) === zLim) continue;
        const x = CX + dx;
        const z = BZ + dz;

        // Cleanly hollow out the lower false-bottom secret drawer channel (gy = 2..10, open at front +Z)
        const inDrawerChannel = y >= 2 && y <= 10 && Math.abs(dx) <= hw - 3 && dz >= -hd + 3;
        if (inDrawerChannel) {
          g.clear(x, y, z);
          continue;
        }

        const isCornerStrap =
          !isLidCrown &&
          Math.abs(dx) >= xLim - 3 &&
          Math.abs(dz) >= zLim - 3 &&
          (y <= 3 || (y >= 11 && y <= 13) || (y >= 22 && y <= 24));
        const isLidSeam = y === 23 && (Math.abs(dx) === xLim || Math.abs(dz) === zLim);

        if (isCornerStrap) {
          const isRivet = (y === 2 || y === 12 || y === 23) && (Math.abs(dx) === xLim || Math.abs(dz) === zLim);
          setV(g, x, y, z, isRivet ? pal.goldBright : pal.brassMid, 'metallic_forged');
        } else if (isLidSeam) {
          setV(g, x, y, z, pal.brassDark, 'metallic_forged');
        } else {
          let col = pal.ironwoodMid;
          if (y === 0 || y === 11) col = pal.ironwoodDark;
          else if (y === 24 || y === 29) col = pal.ironwoodHighlight;
          else if (((x * 5 + y * 7 + z * 3) >>> 0) % 11 === 0) col = pal.ironwoodDark;
          setV(g, x, y, z, col, 'timber_oak');
        }
      }
    }
  }

  // Sidewall cipher calibration scale grooves & sliding brass index dials on left/right walls (gy = 14..21)
  for (const side of [-1, 1]) {
    const wx = CX + side * hw;
    for (let dz = -8; dz <= 8; dz++) {
      const z = BZ + dz;
      // Recessed horizontal scale channel carved 1 voxel inward via g.clear() at gy = 17..18
      g.clear(wx, 17, z);
      g.clear(wx, 18, z);
      // Backing brass scale bar with engraved degree ticks
      const isTick = dz % 2 === 0;
      setV(g, wx - side, 17, z, isTick ? pal.goldBright : pal.brassDark, 'metallic_forged');
      setV(g, wx - side, 18, z, isTick ? pal.brassMid : pal.brassDark, 'metallic_forged');
      // Upper & lower brass bevel rails framing the cipher scale groove
      setV(g, wx + side, 16, z, pal.brassMid, 'metallic_forged');
      setV(g, wx + side, 19, z, pal.brassMid, 'metallic_forged');
      // Sliding brass combination index knob positioned off-center (dz = 3)
      if (Math.abs(dz - 3) <= 1) {
        setV(g, wx, 17, z, pal.goldBright, 'metallic_forged');
        setV(g, wx, 18, z, pal.goldBright, 'metallic_forged');
        setV(g, wx + side, 17, z, pal.goldBright, 'metallic_forged');
        setV(g, wx + side, 18, z, pal.goldBright, 'metallic_forged');
      }
    }
  }

  // Twin heavy forged-brass rear barrel hinges (z = BZ - hd - 1, gy = 18..25)
  for (const hx of [CX - 12, CX + 12]) {
    for (let dx = -3; dx <= 3; dx++) {
      for (let y = 18; y <= 25; y++) {
        const isBarrel = y === 22 || y === 23;
        const col = isBarrel ? pal.goldBright : (Math.abs(dx) === 3 ? pal.brassDark : pal.brassMid);
        setV(g, hx + dx, y, BZ - hd - 1, col, 'metallic_forged');
      }
    }
  }

  // Front forged-brass relief sea-anchor lock clasp (z = BZ + hd + 1..2, gy = 13..24)
  const frontZ = BZ + hd + 1;
  for (let dx = -5; dx <= 5; dx++) {
    for (let y = 13; y <= 24; y++) {
      if (Math.abs(dx) === 5 && (y === 13 || y === 24)) continue;
      const x = CX + dx;
      // Escutcheon backplate
      setV(g, x, y, frontZ, Math.abs(dx) >= 4 || y === 13 || y === 24 ? pal.brassMid : pal.brassDark, 'metallic_forged');

      // Raised relief sea-anchor motif embossed on z = frontZ + 1
      const isRing = y >= 22 && y <= 23 && Math.abs(dx) <= 1;
      const isCrossbar = y === 20 && Math.abs(dx) <= 3;
      const isShank = dx === 0 && y >= 15 && y <= 22;
      const isFlukeArc = (y === 15 && Math.abs(dx) <= 3) || (y === 16 && Math.abs(dx) === 3) || (y === 17 && Math.abs(dx) === 4);
      if (isRing || isCrossbar || isShank || isFlukeArc) {
        setV(g, x, y, frontZ + 1, pal.goldBright, 'metallic_forged');
      }
    }
  }

  // Forged-brass carrying handle mounted atop the domed lid (gy = 29..33, grip hole via g.clear())
  for (let dx = -6; dx <= 6; dx++) {
    for (let y = 29; y <= 33; y++) {
      const isMount = Math.abs(dx) >= 5 && y <= 31;
      const isGripBar = Math.abs(dx) <= 5 && y >= 32;
      if (isMount || isGripBar) {
        setV(g, CX + dx, y, BZ, y === 33 ? pal.goldBright : pal.brassMid, 'metallic_forged');
        setV(g, CX + dx, y, BZ + 1, pal.brassMid, 'metallic_forged');
      } else if (Math.abs(dx) <= 4 && y >= 30 && y <= 31) {
        g.clear(CX + dx, y, BZ);
        g.clear(CX + dx, y, BZ + 1);
      }
    }
  }
}

/**
 * 2. Builds the half-pulled stepped double-layer false-bottom secret drawer
 * protruding forward from the hollowed base (`z = BZ + 2..BZ + 28`,
 * `gy = 1..10`, `timber_oak` + `metallic_forged` concealed pull-ring).
 */
function buildHalfPulledFalseBottomDrawer(g, pal) {
  const xHalf = 17;
  const zBack = BZ + 2;
  const zFront = BZ + 27;

  for (let y = 1; y <= 10; y++) {
    for (let dx = -xHalf; dx <= xHalf; dx++) {
      for (let z = zBack; z <= zFront; z++) {
        const x = CX + dx;
        const isWall = Math.abs(dx) >= xHalf - 1 || z === zBack || z >= zFront - 1;
        const isLowerFloor = y <= 2;
        // Stepped inner double-layer divider shelf at the rear-right of the secret drawer (gy = 3..5)
        const isSteppedShelf = y <= 4 && dx >= 4 && z <= zBack + 12;

        if (isLowerFloor || isWall || isSteppedShelf) {
          const isBrassCorner = Math.abs(dx) >= xHalf - 2 && z >= zFront - 2 && (y === 2 || y === 9);
          if (isBrassCorner) {
            setV(g, x, y, z, pal.goldBright, 'metallic_forged');
          } else {
            let col = pal.drawerWoodMid;
            if (y === 1 || z === zFront) col = pal.ironwoodDark;
            else if (y === 10) col = pal.drawerWoodLight;
            setV(g, x, y, z, col, 'timber_oak');
          }
        } else if (y === 3) {
          // Dark charcoal-slate lining pad inside the secret drawer tray
          const hash = ((x * 11 + z * 13) >>> 0) % 7;
          setV(g, x, y, z, hash <= 2 ? pal.liningDark : pal.liningMid, 'cloth_linen');
        } else {
          g.clear(x, y, z);
        }
      }
    }
  }

  // Concealed forged-brass pull-ring mounted on the front face of the false-bottom drawer (z = zFront + 1)
  for (let dx = -3; dx <= 3; dx++) {
    for (let y = 4; y <= 8; y++) {
      const d = Math.hypot(dx, y - 6);
      if (d <= 1.1) {
        g.clear(CX + dx, y, zFront + 1);
      } else if (d <= 2.5) {
        setV(g, CX + dx, y, zFront + 1, y >= 7 ? pal.goldBright : pal.brassMid, 'metallic_forged');
      }
    }
  }
}

/**
 * 3. Places the hidden tax-evasion cipher ledger with a glossy vermilion
 * private wax seal (`glazed_ceramic`) and a miniature folded pocket pouch
 * inside the exposed half-drawn false-bottom drawer (`gy = 4..12`).
 */
function buildCipherLedgerWaxSealAndPouch(g, pal) {
  const zMid = BZ + 19;

  // Stacked cream-parchment tax-evasion cipher ledger in the left-front of the secret drawer (gy = 4..9)
  for (let y = 4; y <= 9; y++) {
    // Slight organic page-stack offset on the top sheets
    const shiftX = y >= 8 ? 1 : 0;
    const shiftZ = y >= 8 ? 1 : 0;
    for (let dx = -14; dx <= 2; dx++) {
      for (let dz = -6; dz <= 5; dz++) {
        const x = CX + dx + shiftX;
        const z = zMid + dz + shiftZ;

        if (y < 9) {
          const isEdge = dx === -14 || dx === 2 || dz === -6 || dz === 5;
          setV(g, x, y, z, isEdge ? pal.parchmentEdge : pal.parchmentCream, 'parchment_aged');
        } else {
          // Top exposed sheet: ruled ledger margin & sepia-ink cipher columns
          const isMargin = dx === -11 || dz === -4;
          const isCipherRow =
            dz >= -2 && dz <= 4 && (dz % 2 === 0) && dx >= -10 && dx <= -1 && ((dx * 3 + dz) % 4 !== 0);
          if (isMargin) {
            setV(g, x, y, z, pal.inkRedRule, 'parchment_aged');
          } else if (isCipherRow) {
            setV(g, x, y, z, pal.inkSepia, 'parchment_aged');
          } else {
            const isAged = dx <= -13 || dx >= 1 || dz <= -5 || dz >= 4;
            setV(g, x, y, z, isAged ? pal.parchmentEdge : pal.parchmentCream, 'parchment_aged');
          }
        }
      }
    }
  }

  // Glossy vermilion private wax seal stamped onto the exposed front-right corner of the cipher ledger (gy = 10..11)
  const sealX = CX - 1;
  const sealZ = zMid + 3;
  for (let dx = -3; dx <= 3; dx++) {
    for (let dz = -3; dz <= 3; dz++) {
      const d = Math.hypot(dx, dz);
      if (d > 2.95) continue;
      const isOuterRim = d >= 1.85;
      setV(g, sealX + dx, 10, sealZ + dz, isOuterRim ? pal.waxDeep : pal.waxVermilion, 'glazed_ceramic');
      if (isOuterRim || d <= 0.95) {
        setV(g, sealX + dx, 11, sealZ + dz, d <= 0.95 ? pal.waxBright : pal.waxVermilion, 'glazed_ceramic');
      }
    }
  }

  // Miniature folded leather pocket pouch tucked beside the ledger on the right compartment (gy = 4..10)
  const pouchX = CX + 10;
  const pouchZ = BZ + 19;
  for (let y = 4; y <= 9; y++) {
    for (let dx = -5; dx <= 5; dx++) {
      for (let dz = -5; dz <= 5; dz++) {
        // Tapered pillowed pouch corners
        if (Math.abs(dx) === 5 && Math.abs(dz) === 5) continue;
        if (y === 9 && (Math.abs(dx) >= 4 || Math.abs(dz) >= 4)) continue;
        const x = pouchX + dx;
        const z = pouchZ + dz;

        // Folded triangular envelope flap across the top face (gy = 8..9)
        const onFlapSeam = y >= 8 && Math.abs(dz - (Math.abs(dx) - 2)) <= 0.6;
        const isSnapStud = y === 9 && Math.abs(dx) <= 1 && Math.abs(dz - 1) <= 1;

        if (isSnapStud) {
          setV(g, x, y, z, pal.goldBright, 'metallic_forged');
        } else if (onFlapSeam) {
          setV(g, x, y, z, pal.pouchStitch, 'cloth_linen');
        } else {
          let col = pal.pouchMid;
          if (y === 4 || Math.abs(dx) === 5 || Math.abs(dz) === 5) col = pal.pouchDark;
          else if (y === 9) col = pal.pouchLight;
          setV(g, x, y, z, col, 'timber_oak');
        }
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

  const pal = {
    // Dark ironwood ledger lockbox & stepped secret drawer (`timber_oak`)
    ironwoodDark: paint('timber', 0x241410),
    ironwoodMid: paint('timber', 0x3e221b),
    ironwoodHighlight: paint('timber', 0x5c3429),
    drawerWoodMid: paint('timber', 0x523123),
    drawerWoodLight: paint('timber', 0x704632),
    // Secret drawer charcoal lining (`cloth_linen`)
    liningDark: paint('silk', 0x1e222a),
    liningMid: paint('silk', 0x313844),
    // Tax-evasion cipher ledger parchment & inks (`parchment_aged`)
    parchmentCream: paint('plaster', 0xf0e4c8),
    parchmentEdge: paint('plaster', 0xd1bd94),
    inkSepia: paint('timber', 0x362418),
    inkRedRule: paint('silk', 0x9c3228),
    // Miniature folded pocket pouch (`cloth_linen`)
    pouchDark: paint('timber', 0x3a2618),
    pouchMid: paint('timber', 0x62422a),
    pouchLight: paint('timber', 0x825b3d),
    pouchStitch: paint('plaster', 0xbda682),
    // Forged-brass hinges, anchor lock clasp, cipher scale & pull ring (`metallic_forged`)
    brassDark: paint('metal', 0x6c4e1e),
    brassMid: paint('metal', 0xbd8f36),
    goldBright: paint('metal', 0xf2ce64),
    // Glossy vermilion private wax seal (`glazed_ceramic`)
    waxDeep: paint('glaze', 0x821414),
    waxVermilion: paint('glaze', 0xc8241e),
    waxBright: paint('glaze', 0xe84838),
  };

  // 1. Dark ironwood ledger lockbox, brass hinges, relief anchor clasp & side cipher scales
  buildIronwoodLedgerBox(g, pal);

  // 2. Half-pulled stepped double-layer false-bottom secret drawer
  buildHalfPulledFalseBottomDrawer(g, pal);

  // 3. Tax-evasion cipher ledger with glossy vermilion wax seal & miniature folded pocket pouch
  buildCipherLedgerWaxSealAndPouch(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts,
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = kineticParts;
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.115, y: 0, z: -0.115 }),
  max: Object.freeze({ x: 0.115, y: 0.17, z: 0.115 }),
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
  name: '走私商行暗格双层密码账匣',
  nameEn: 'Smuggler Syndicate False-Bottom Cipher Ledger Box',
  lore: '外饰黄铜合页、浮雕海锚锁扣与侧壁刻度凹槽的铁梨木账匣，底座暗藏半抽出的阶梯双层夹底抽屉，夹层内露出一角钤有朱红火漆私印的逃税密码暗账与微缩折叠夹袋。',
  category: 'relic',
  domain: 'relics_artifacts',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'ledger_box', 'false_bottom', 'smuggler', 'cipher', 'wax_seal']),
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
    maxVertices: 60000,
    declaredVertices: 32000,
    maxDrawCalls: 4,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['timber_oak', 'metallic_forged', 'glazed_ceramic']),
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
