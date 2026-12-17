/**
 * c8_shop_furn_bullion_assay_table — 金银成色鉴定工作台 (Mahogany and Brass Bullion Assay Table)
 * Phase 3 Wave P3A10 (neon04) standalone atomic host rework.
 *
 * Key rework highlights:
 * - Symmetric 2x2 even-aligned left and right vertical suspension rods with brass shackles and
 *   dished 2-voxel-thick weighing pans inside the glazed draft-shield vitrine, staying solid and
 *   unbroken from balance beam (Y=71) to pans (Y=58) at both LOD0 and LOD1
 * - Glazed draft-shield vitrine via glassPanes (rotation: [rx, ry, rz], numeric tint)
 * - Top-level static exports of atomicSpec (v1), furnishingMeta (with interactionSockets), and
 *   kineticParts so readAtomicSpec(entry) validates without invoking build()
 * - Dual-signature build(idOrCtx, maybeCtx) with strict LOD1 < LOD0 <= 90k, draws <= 4, colors >= 12
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.016;
const W = 112;
const H = 84;
const D = 58;

const CX = 56;
const CZ = 29;

const TOP_Y = 50;

function toWorldX(vx) {
  return +((vx - CX) * VS).toFixed(4);
}

function toWorldY(vy) {
  return +(vy * VS).toFixed(4);
}

function toWorldZ(vz) {
  return +((vz - CZ) * VS).toFixed(4);
}

export const entryId = 'c8_shop_furn_bullion_assay_table';

export const spec = Object.freeze({
  id: entryId,
  name: '金银成色鉴定工作台',
  nameEn: 'Mahogany and Brass Bullion Assay Table',
  category: 'furnishing',
  functionalSlotType: 'appraisal_counter',
  lore: '重型红木打造并包覆铜边的成色鉴定工作台，台面镶嵌防酸黑玄武岩板与深绿呢绒清分垫并围以三面防滚边铜栏，中央立玻璃防风罩黄铜双盘天平，下层配双锁砝码抽屉与铁箍防盗金库底柜。',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 1,
  heightM: toWorldY(80),
  palette: Object.freeze({
    mahoganyDark: 0x3b1f18,
    mahoganyTrim: 0x4b271e,
    mahoganyMid: 0x5c3024,
    mahoganyLight: 0x7c4534,
    slateDark: 0x383e45,
    slateMid: 0x4b535c,
    slateBevel: 0x2c3238,
    baizeEmerald: 0x265845,
    baizeShade: 0x1e4738,
    copperTrim: 0xb96c40,
    copperRivet: 0xd08454,
    brassGold: 0xe2b446,
    brassBright: 0xf2cb64,
    agedBronze: 0x7e6334,
    bronzeDark: 0x5d4825,
    wroughtIron: 0x2a2f35,
  }),
});

export const furnishingMeta = Object.freeze({
  surfaceTopY: toWorldY(TOP_Y),
  storageProfile: Object.freeze({
    slots: 12,
    kind: 'assay_vault_table',
  }),
  articulations: Object.freeze([
    Object.freeze({
      node: 'assay_balance_beam',
      kind: 'balance_tilt',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([toWorldX(56), toWorldY(72), toWorldZ(23)]),
      minRad: -0.18,
      maxRad: 0.18,
    }),
    Object.freeze({
      node: 'weight_drawer_left',
      kind: 'slide_drawer',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([toWorldX(34), toWorldY(39), toWorldZ(46)]),
      minM: 0,
      maxM: 0.34,
    }),
    Object.freeze({
      node: 'vault_cabinet_door',
      kind: 'hinge_door',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([toWorldX(16), toWorldY(19), toWorldZ(46)]),
      minRad: 0,
      maxRad: 1.75,
    }),
  ]),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_assay_front',
      actionId: 'assay_bullion_purity',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.92 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.6 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 1.06 }),
      }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_balance_pan',
      actionId: 'weigh_bullion_on_balance',
      part: 'assay_balance_beam',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.88 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.56 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 1.02 }),
      }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_weight_drawer',
      actionId: 'open_assay_weight_drawer',
      part: 'weight_drawer_left',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: -0.34, y: 0.0, z: 0.94 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: -0.34, y: 0.0, z: 0.64 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: -0.34, y: 0.0, z: 1.08 }),
      }),
      yawRad: Math.PI,
    }),
    Object.freeze({
      id: 'sock_vault_cabinet',
      actionId: 'unlock_bullion_vault_cabinet',
      part: 'vault_cabinet_door',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.96 }),
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 0.66 }),
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.0, y: 0.0, z: 1.1 }),
      }),
      yawRad: Math.PI,
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const kineticMetadata = Object.freeze([
  Object.freeze({
    id: 'assay_balance_beam_oscillate',
    targetNode: 'assay_balance_beam',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toWorldX(56), toWorldY(72), toWorldZ(23)]),
    amplitudeRad: 0.12,
    periodSeconds: 2.8,
  }),
  Object.freeze({
    id: 'weight_drawer_left_slide',
    targetNode: 'weight_drawer_left',
    mode: 'translate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([toWorldX(34), toWorldY(39), toWorldZ(46)]),
    minM: 0,
    maxM: 0.34,
  }),
  Object.freeze({
    id: 'vault_cabinet_door_hinge',
    targetNode: 'vault_cabinet_door',
    mode: 'hinge',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([toWorldX(16), toWorldY(19), toWorldZ(46)]),
    minRad: 0,
    maxRad: 1.75,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'assay_station',
      kind: 'station',
      socket: 'sock_assay_front',
      at: Object.freeze([toWorldX(56), toWorldY(TOP_Y), toWorldZ(38)]),
      domain: 'appraisal',
    }),
    Object.freeze({
      id: 'bullion_assay_input',
      kind: 'input',
      socket: 'sock_balance_pan',
      node: 'assay_balance_beam',
      at: Object.freeze([toWorldX(46), toWorldY(58), toWorldZ(23)]),
      slots: 2,
      accepts: Object.freeze(['gold_ingot', 'silver_ingot', 'bullion_bar', 'coin_pouch', 'gemstone', 'ore_sample']),
    }),
    Object.freeze({
      id: 'certified_bullion_output',
      kind: 'output',
      socket: 'sock_balance_pan',
      node: 'assay_balance_beam',
      at: Object.freeze([toWorldX(66), toWorldY(58), toWorldZ(23)]),
      slots: 2,
      accepts: Object.freeze(['gold_ingot', 'silver_ingot', 'bullion_bar', 'certified_coin', 'assay_certificate']),
    }),
    Object.freeze({
      id: 'weight_drawer_storage',
      kind: 'storage',
      socket: 'sock_weight_drawer',
      node: 'weight_drawer_left',
      at: Object.freeze([toWorldX(34), toWorldY(39), toWorldZ(46)]),
      slots: 4,
      accepts: Object.freeze(['brass_weight', 'touchstone', 'reagent_vial', 'assay_needle', 'loupe', 'coin_pouch']),
    }),
    Object.freeze({
      id: 'vault_cabinet_storage',
      kind: 'storage',
      socket: 'sock_vault_cabinet',
      node: 'vault_cabinet_door',
      at: Object.freeze([toWorldX(56), toWorldY(19), toWorldZ(44)]),
      slots: 8,
      accepts: Object.freeze(['gold_ingot', 'silver_ingot', 'bullion_bar', 'coin_pouch', 'gemstone', 'ledger']),
    }),
    Object.freeze({
      id: 'balance_pan_display',
      kind: 'display',
      socket: 'sock_balance_pan',
      node: 'assay_balance_beam',
      at: Object.freeze([toWorldX(56), toWorldY(58), toWorldZ(23)]),
      clearanceM: Object.freeze([0.34, 0.24, 0.2]),
      accepts: Object.freeze(['gold_ingot', 'silver_ingot', 'bullion_bar', 'gemstone', 'coin_stack']),
    }),
    Object.freeze({
      id: 'slate_assay_surface',
      kind: 'surface',
      socket: 'sock_assay_front',
      at: Object.freeze([toWorldX(24), toWorldY(TOP_Y), toWorldZ(32)]),
      clearanceM: Object.freeze([0.38, 0.32, 0.44]),
      accepts: Object.freeze(['touchstone', 'reagent_vial', 'assay_needle', 'gold_ingot', 'silver_ingot', 'loupe']),
    }),
    Object.freeze({
      id: 'baize_counting_surface',
      kind: 'surface',
      socket: 'sock_assay_front',
      at: Object.freeze([toWorldX(86), toWorldY(TOP_Y), toWorldZ(32)]),
      clearanceM: Object.freeze([0.42, 0.32, 0.44]),
      accepts: Object.freeze(['coin_stack', 'coin_pouch', 'gold_ingot', 'silver_ingot', 'ledger', 'scale_weight_box']),
    }),
  ]),
});

const GLASS_PANES = Object.freeze([
  Object.freeze({
    position: Object.freeze([toWorldX(56), toWorldY(65), toWorldZ(14)]),
    rotation: Object.freeze([0, 0, 0]),
    size: Object.freeze([0.52, 0.4]),
    tint: 0xb8e4ed,
    opacity: 0.34,
  }),
  Object.freeze({
    position: Object.freeze([toWorldX(39), toWorldY(65), toWorldZ(23)]),
    rotation: Object.freeze([0, Math.PI / 2, 0]),
    size: Object.freeze([0.28, 0.4]),
    tint: 0xb8e4ed,
    opacity: 0.34,
  }),
  Object.freeze({
    position: Object.freeze([toWorldX(73), toWorldY(65), toWorldZ(23)]),
    rotation: Object.freeze([0, Math.PI / 2, 0]),
    size: Object.freeze([0.28, 0.4]),
    tint: 0xb8e4ed,
    opacity: 0.34,
  }),
]);

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) & 255;
}

function setBox(g, x0, y0, z0, x1, y1, z1, colorOrFn, mat) {
  const bx0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const by0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const bz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  const isFn = typeof colorOrFn === 'function';
  for (let y = by0; y <= by1; y++) {
    for (let z = bz0; z <= bz1; z++) {
      for (let x = bx0; x <= bx1; x++) {
        const col = isFn ? colorOrFn(x, y, z) : colorOrFn;
        g.set(x, y, z, col, mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const bx0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const by0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const bz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  for (let y = by0; y <= by1; y++) {
    for (let z = bz0; z <= bz1; z++) {
      for (let x = bx0; x <= bx1; x++) {
        g.clear(x, y, z);
      }
    }
  }
}

function pickSlate(x, y, z, coarse) {
  if (coarse) return (x + z) % 8 < 4 ? 0x383e45 : 0x4b535c;
  const h = hash3(x >> 2, y, z >> 2);
  return h < 128 ? 0x383e45 : 0x4b535c;
}

function buildAssayTableVoxels(lodLevel) {
  const coarse = lodLevel >= 1;
  const g = grid(W, H, D, VS);
  const slateFn = (x, y, z) => pickSlate(x, y, z, coarse);

  // 1. Heavy Bronze-Shod Fluted Mahogany Corner Legs & Grounded Base Plinth (Y: 0..45 -> flush Y = 0.0m)
  for (const lx of [10, 102]) {
    for (const lz of [11, 47]) {
      setBox(g, lx - 4, 0, lz - 4, lx + 4, 1, lz + 4, 0x5d4825, 'metal');
      setBox(g, lx - 4, 2, lz - 4, lx + 4, 4, lz + 4, 0x7e6334, 'metal');
      setBox(g, lx - 3, 5, lz - 3, lx + 3, 45, lz + 3, 0x3b1f18, 'wood');
    }
  }
  // Base plinth rail uniting legs
  setBox(g, 11, 2, 12, 101, 6, 46, 0x4b271e, 'wood');

  // 2. Anti-Theft Iron-Bound Vault Base Cabinet (Y: 6..33, X: 14..98, Z: 13..45)
  setBox(g, 14, 6, 13, 98, 33, 45, 0x5c3024, 'wood');
  // Recessed mahogany back panels for clean 360-degree rear finish
  if (!coarse) {
    setBox(g, 20, 10, 12, 52, 29, 13, 0x3b1f18, 'wood');
    setBox(g, 60, 10, 12, 92, 29, 13, 0x3b1f18, 'wood');
  }
  // Twin iron-bound anti-theft vault doors on front (+Z = 45..47)
  setBox(g, 17, 8, 45, 54, 31, 46, 0x3b1f18, 'wood');
  setBox(g, 58, 8, 45, 95, 31, 46, 0x3b1f18, 'wood');
  // Wrought-iron vault straps & corner brackets across doors
  for (const sy of [11, 27]) {
    setBox(g, 17, sy, 46, 54, sy + 1, 47, 0x2a2f35, 'metal');
    setBox(g, 58, sy, 46, 95, sy + 1, 47, 0x2a2f35, 'metal');
  }
  // Central brass vault lock escutcheon & rotary latch handle
  setBox(g, 52, 17, 46, 60, 23, 47, 0xe2b446, 'metal');
  setBox(g, 54, 18, 46, 58, 22, 47, 0xf2cb64, 'metal');
  setBox(g, 55, 19, 47, 57, 21, 48, 0x2a2f35, 'metal');

  // 3. Twin Lockable Calibration-Weight Drawers (Y: 34..44, Left & Right)
  setBox(g, 12, 33, 12, 100, 45, 46, 0x5c3024, 'wood');
  for (const [dx0, dx1] of [
    [16, 53],
    [59, 96],
  ]) {
    const dmid = Math.floor((dx0 + dx1) / 2);
    setBox(g, dx0, 35, 46, dx1, 43, 47, 0x7c4534, 'wood');
    // Brass drawer frame trim, keyhole lockplate & bail pull handle
    setBox(g, dmid - 4, 38, 47, dmid + 4, 40, 48, 0xe2b446, 'metal');
    setBox(g, dmid - 1, 41, 47, dmid + 1, 42, 48, 0x2a2f35, 'metal');
  }

  // 4. Copper-Bound Acid-Proof Slate & Emerald Baize Tabletop (Y: 45..49)
  setBox(g, 6, 45, 8, 106, 48, 50, 0x3b1f18, 'wood');
  // Riveted copper edge binding around entire tabletop perimeter
  setBox(g, 5, 46, 7, 107, 48, 8, 0xb96c40, 'metal');
  setBox(g, 5, 46, 50, 107, 48, 51, 0xb96c40, 'metal');
  setBox(g, 5, 46, 7, 6, 48, 51, 0xb96c40, 'metal');
  setBox(g, 106, 46, 7, 107, 48, 51, 0xb96c40, 'metal');
  // Corner copper reinforcement caps (survive LOD1)
  for (const rx of [5, 106]) {
    for (const rz of [7, 50]) {
      setBox(g, rx, 46, rz, rx + 1, 48, rz + 1, 0xd08454, 'metal');
    }
  }

  // Left/Center inset acid-proof dark basalt slate slab (X: 9..69, Z: 11..47, Y: 48..49)
  setBox(g, 9, 48, 11, 69, 49, 47, slateFn, 'stone');
  setBox(g, 9, 49, 11, 69, 49, 12, 0x2c3238, 'stone');
  setBox(g, 9, 49, 46, 69, 49, 47, 0x2c3238, 'stone');
  // Brass divider inlay strip between slate slab and baize counting pad
  setBox(g, 70, 48, 11, 71, 49, 47, 0xe2b446, 'metal');
  // Right inset emerald-baize counting pad (X: 72..103, Z: 11..47, Y: 48..49)
  setBox(g, 72, 48, 11, 103, 49, 47, 0x265845, undefined);
  setBox(g, 74, 49, 12, 101, 49, 13, 0x1e4738, undefined);
  setBox(g, 74, 49, 45, 101, 49, 46, 0x1e4738, undefined);

  // Low Three-Sided Anti-Roll Curb & Brass Gallery Rail (-Z, -X, +X edges; front +Z open)
  setBox(g, 6, 49, 8, 106, 52, 10, 0x3b1f18, 'wood');
  setBox(g, 6, 49, 8, 8, 52, 49, 0x3b1f18, 'wood');
  setBox(g, 104, 49, 8, 106, 52, 49, 0x3b1f18, 'wood');
  // Slender brass gallery rail perched atop the three-sided anti-roll curb
  setBox(g, 6, 53, 8, 106, 54, 9, 0xe2b446, 'metal');
  setBox(g, 6, 53, 8, 7, 54, 48, 0xe2b446, 'metal');
  setBox(g, 105, 53, 8, 106, 54, 48, 0xe2b446, 'metal');

  // 5. Central Precision Brass Assay Balance Pedestal & Glazed Draft-Shield Frame (X: 38..74, Z: 13..33)
  setBox(g, 38, 50, 13, 74, 52, 33, 0x3b1f18, 'wood');
  setBox(g, 39, 52, 14, 73, 52, 32, 0x7e6334, 'metal');
  // Four corner brass posts & top cornice of draft-shield vitrine (Y: 52..80)
  for (const px of [39, 72]) {
    for (const pz of [14, 31]) {
      setBox(g, px, 52, pz, px + 1, 78, pz + 1, 0xe2b446, 'metal');
    }
  }
  setBox(g, 39, 78, 14, 73, 80, 32, 0x7e6334, 'metal');
  clearBox(g, 41, 78, 16, 71, 80, 30);

  // 6. Central Turned Brass Balance Pillar, Articulated Beam & Symmetric Suspended Pans (ZERO baked ingots/coins!)
  // Stepped bronze base & turned central brass column (even-aligned across X=56, Z=22..24)
  setBox(g, 53, 52, 20, 59, 55, 26, 0x7e6334, 'metal');
  setBox(g, 55, 55, 22, 57, 74, 24, 0xe2b446, 'metal');
  setBox(g, 54, 74, 21, 58, 75, 25, 0xf2cb64, 'metal');

  // Articulated horizontal precision balance beam (X: 43..69, Y: 71..73, Z: 22..24)
  setBox(g, 43, 71, 22, 69, 73, 24, 0xe2b446, 'metal');
  // Central knife-edge fulcrum cap & vertical index pointer (2x2 even-aligned so LOD1 keeps it intact)
  setBox(g, 55, 62, 22, 56, 71, 23, 0x2a2f35, 'metal');
  setBox(g, 54, 60, 22, 58, 61, 23, 0xf2cb64, 'metal');

  // Symmetric Left (X=45..46) & Right (X=66..67) Vertical Suspension Rods + Dished Weighing Pans
  // Each rod is 2x2 even-aligned in X and Z (containing even X=46/66 and even Z=22), continuously
  // connected from the beam stirrup (Y=72) down into the 2-voxel-thick weighing pan (Y=57..58)
  // so neither left nor right rod ever breaks or disappears at LOD0 or LOD1.
  const panSpecs = [
    { rodX0: 45, rodX1: 46, panCx: 46 },
    { rodX0: 66, rodX1: 67, panCx: 66 },
  ];
  for (const { rodX0, rodX1, panCx } of panSpecs) {
    // Beam end stirrup & shackle collar at top of suspension rod (Y: 69..73)
    setBox(g, rodX0, 70, 22, rodX1, 73, 23, 0xf2cb64, 'metal');
    // Continuous vertical suspension rod (Y: 59..70, 2x2 thick, warm copper-bronze for crisp contrast)
    setBox(g, rodX0, 59, 22, rodX1, 70, 23, 0xb96c40, 'metal');
    // Lower pan-yoke collar joining rod directly into pan floor (Y: 58..60)
    setBox(g, rodX0 - 1, 59, 22, rodX1 + 1, 60, 23, 0xf2cb64, 'metal');
    // 2-voxel-thick empty dished brass weighing pan (Y: 57..58, plus raised perimeter lip at Y: 59)
    for (let dz = -3; dz <= 3; dz++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d2 = dx * dx + dz * dz;
        if (d2 <= 10) {
          g.set(panCx + dx, 57, 23 + dz, 0x7e6334, 'metal');
          g.set(panCx + dx, 58, 23 + dz, 0xe2b446, 'metal');
          if (!coarse && d2 >= 7) {
            g.set(panCx + dx, 59, 23 + dz, 0xf2cb64, 'metal');
          }
        }
      }
    }
  }

  return { g };
}

function alignBuffersGroundZero(handle) {
  if (!handle?.object3D?.buffers) return;
  let minY = Infinity;
  for (let bi = 0; bi < handle.object3D.buffers.length; bi++) {
    const pos = handle.object3D.buffers[bi].positions;
    if (!pos) continue;
    for (let i = 1; i < pos.length; i += 3) {
      if (pos[i] < minY) minY = pos[i];
    }
  }
  const deltaY = Number.isFinite(minY) ? -minY : 0;
  if (Math.abs(deltaY) > 1e-6) {
    for (let bi = 0; bi < handle.object3D.buffers.length; bi++) {
      const buf = handle.object3D.buffers[bi];
      const pos = buf.positions;
      if (pos) {
        for (let i = 1; i < pos.length; i += 3) {
          pos[i] += deltaY;
        }
      }
      if (buf.bounds) {
        buf.bounds.min.y = +(buf.bounds.min.y + deltaY).toFixed(4);
        buf.bounds.max.y = +(buf.bounds.max.y + deltaY).toFixed(4);
      }
    }
    if (handle.bounds) {
      handle.bounds.min.y = +(handle.bounds.min.y + deltaY).toFixed(4);
      handle.bounds.max.y = +(handle.bounds.max.y + deltaY).toFixed(4);
    }
  }
  handle.groundOffsetY = 0;
  if (handle.object3D) {
    handle.object3D.bounds = handle.bounds;
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const id = typeof idOrCtx === 'string' ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const { g } = buildAssayTableVoxels(lod);
  ctx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, { ...ctx, lodLevel: lod }, {
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: GLASS_PANES,
    clothParts: [],
    kineticParts,
  });

  alignBuffersGroundZero(handle);

  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;
  handle.kineticMetadata = kineticMetadata;

  return handle;
}

export default {
  entryId,
  spec,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  kineticMetadata,
  build,
};
