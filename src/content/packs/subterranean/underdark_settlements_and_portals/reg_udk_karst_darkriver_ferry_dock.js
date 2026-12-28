/**
 * @file src/content/packs/subterranean/underdark_settlements_and_portals/reg_udk_karst_darkriver_ferry_dock.js
 * Underground salt-karst darkriver stone landing (~6.4m x 4.4m x 3.6m tall) at 0.05m voxel pitch.
 * Features pale salt-crusted limestone steps & quay wall (zero static water baked), dripping
 * stalactite overhang arch, timber ferry-pole rack with leaning punt poles, glowing teal-crystal
 * navigation beacon post, and catenary iron boat chain.
 * Zero Three.js imports, zero matte_voxel, strictly canonical semantic_material_table.json keys.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import { UDK_PALETTE } from '../underdark_fungi_and_crystals/underdarkVoxelMesher.js';

export const entryId = 'reg_udk_karst_darkriver_ferry_dock';
export const VOXEL_SIZE = 0.05;

const DIM_X = 136;
const DIM_Y = 82;
const DIM_Z = 96;
const CX = 68;
const CZ = 48;

const MAT_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'iron',
  'forged_metal',
  'emissive_rune',
  'foliage',
]);

const r4 = (v) => Number(v.toFixed(4));
const toLocal = (vx, vy, vz) =>
  Object.freeze({
    x: r4((vx - CX) * VOXEL_SIZE),
    y: r4(vy * VOXEL_SIZE),
    z: r4((vz - CZ) * VOXEL_SIZE),
  });

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_karst_ferry_boarding',
    kind: 'transport',
    label: 'Board Darkriver Skiff at Salt-Karst Landing',
    approachLocal: Object.freeze({ position: toLocal(CX, 16, CZ - 16), yaw: 0 }),
    contactLocal: Object.freeze({ position: toLocal(CX, 8, CZ + 32), yaw: 0 }),
    exitLocal: Object.freeze({ position: toLocal(CX, 16, CZ - 20), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_karst_pole_rack',
    kind: 'clue',
    label: 'Take Ferry Punt-Pole from Rack',
    approachLocal: Object.freeze({ position: toLocal(CX - 34, 16, CZ - 2), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: toLocal(CX - 40, 26, CZ - 10), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: toLocal(CX - 30, 16, CZ), yaw: Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'sock_karst_beacon',
    kind: 'light',
    label: 'Inspect Teal-Crystal Navigation Beacon',
    approachLocal: Object.freeze({ position: toLocal(CX + 38, 12, CZ + 18), yaw: -Math.PI * 0.25 }),
    contactLocal: Object.freeze({ position: toLocal(CX + 46, 40, CZ + 24), yaw: -Math.PI * 0.25 }),
    exitLocal: Object.freeze({ position: toLocal(CX + 34, 12, CZ + 14), yaw: Math.PI * 0.75 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'ferry_board',
      kind: 'door',
      socket: 'sock_karst_ferry_boarding',
      at: Object.freeze([0, 0.4, 1.6]),
    }),
    Object.freeze({
      id: 'punt_pole_rack',
      kind: 'clue',
      socket: 'sock_karst_pole_rack',
      at: Object.freeze([-2.0, 1.3, -0.5]),
    }),
    Object.freeze({
      id: 'nav_beacon',
      kind: 'light',
      socket: 'sock_karst_beacon',
      at: Object.freeze([2.3, 2.0, 1.2]),
    }),
  ]),
});

function hash2(x, z, seed = 557) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function drawStalactite(g, sx, yTop, sz, length, baseR, paints) {
  for (let dy = 0; dy <= length; dy += 1) {
    const t = dy / Math.max(1, length);
    const r = Math.max(0.55, baseR * Math.pow(1 - t, 0.78));
    const ir = Math.ceil(r);
    const col = t < 0.35
      ? paints.travertine(sx, yTop - dy, sz)
      : t < 0.78
        ? paints.calcite(sx, yTop - dy, sz)
        : UDK_PALETTE.calciteIvory;
    const mat = t > 0.45 ? 'plaster' : 'stone';
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          g.set(sx + dx, yTop - dy, sz + dz, col, mat);
        }
      }
    }
  }
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: [...MAT_KEYS],
  });

  const paints = {
    basaltWet: paint('ashlar', UDK_PALETTE.basaltBase, { plane: 'xy', courseH: 5, blockW: 11, variance: 0.11 }),
    limestoneXY: paint('ashlar', UDK_PALETTE.limestoneWarm, { plane: 'xy', courseH: 4, blockW: 10, variance: 0.11 }),
    limestoneXZ: paint('ashlar', UDK_PALETTE.limestoneWarm, { plane: 'xz', blockW: 9, blockD: 9, variance: 0.10 }),
    limestoneDark: paint('ashlar', UDK_PALETTE.limestoneDark, { plane: 'xy', courseH: 4, blockW: 9, variance: 0.11 }),
    calcite: paint('plaster', UDK_PALETTE.calciteCream, { plane: 'xy', variance: 0.09 }),
    saltCrust: paint('plaster', 0xede6d5, { plane: 'xz', variance: 0.06 }),
    travertine: paint('ashlar', UDK_PALETTE.travertineGold, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.11 }),
    plankXZ: paint('timber', UDK_PALETTE.fungalPlank, { plane: 'xz', plankW: 4, plankLen: 20, variance: 0.10 }),
    timberDark: paint('timber', UDK_PALETTE.fungalTimber, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.11 }),
    iron: paint('metal', UDK_PALETTE.duergarCastIron, { variance: 0.09 }),
    forged: paint('metal', 0x5c6675, { variance: 0.08 }),
    moss: paint('fur', UDK_PALETTE.glowAzureMoss, { variance: 0.13 }),
    mossGreen: paint('fur', 0x2e756c, { variance: 0.12 }),
  };

  // 1. Dry basalt river-edge footing (y = 0..4, ZERO static water baked!)
  for (let z = 6; z <= 88; z += 1) {
    for (let x = 6; x <= 130; x += 1) {
      const edgeWarp = Math.sin(x * 0.075) * 2.5 + Math.cos(z * 0.09) * 2.0;
      if (x < 9 + edgeWarp || x > 127 - edgeWarp || z < 8 + edgeWarp * 0.5 || z > 84 + Math.sin(x * 0.09) * 2.8) continue;
      // Subtle lower dry landing apron along +Z river bank
      const topY = z > 66 ? 4 : 5;
      for (let y = 0; y <= topY; y += 1) {
        const col = y === topY && z > 64 ? paints.limestoneDark : paints.basaltWet;
        g.set(x, y, z, col, y === topY ? 'ashlar' : 'stone');
      }
    }
  }

  // 2. Pale salt-crusted limestone quay wall & upper terrace deck (z = 10..62, y = 4..18)
  for (let z = 10; z <= 62; z += 1) {
    for (let x = 10; x <= 124; x += 1) {
      // Sculpt natural curved riverfront wall face and chamfered back bluff corner
      const wallZ = 60 + (x > 90 ? 12 : 0) + (x < 34 ? 6 : 0);
      if (z > wallZ) continue;
      if (Math.hypot((x - CX) / 62, (z - 36) / 38) > 1.08) continue;
      for (let y = 4; y <= 18; y += 1) {
        const isFrontWall = z >= wallZ - 1;
        const saltWave = Math.sin(x * 0.16 + z * 0.12) * Math.cos(x * 0.08 - z * 0.14);
        const isSaltLine = (y >= 6 && y <= 8 && isFrontWall) || (y === 18 && (z <= 18 || isFrontWall) && saltWave > 0.36);
        const isDripStain = isFrontWall && Math.abs(Math.sin(x * 0.23)) > 0.92 && y <= 16;
        if (isSaltLine) {
          g.set(x, y, z, paints.saltCrust, 'plaster');
        } else if (isDripStain) {
          g.set(x, y, z, paints.limestoneDark, 'ashlar');
        } else {
          g.set(x, y, z, y === 18 ? paints.limestoneXZ : paints.limestoneXY, 'ashlar');
        }
      }
    }
  }

  // Recessed central pale limestone stair flight descending toward +Z darkriver landing apron
  g.clearBox(CX - 18, 6, 40, CX + 18, 20, 66);
  const numSteps = 5;
  for (let s = 0; s < numSteps; s += 1) {
    const sy = 16 - s * 3;
    const sz0 = 40 + s * 5;
    const sz1 = sz0 + 5;
    g.box(CX - 17, 4, sz0, CX + 17, sy, sz1, paints.limestoneXZ, 'ashlar');
    // Pale salt-crust efflorescence along stair treads & cheek corners
    for (let x = CX - 17; x <= CX + 17; x += 1) {
      if (hash2(x, sz0, 569) > 0.62) {
        g.set(x, sy, sz0, paints.saltCrust, 'plaster');
      }
    }
  }
  // Low chamfered parapet curb walls framing stair descent
  for (const sx of [CX - 20, CX + 18]) {
    g.box(sx, 10, 40, sx + 2, 22, 62, paints.travertine, 'ashlar');
    g.box(sx - 1, 22, 39, sx + 3, 23, 63, paints.saltCrust, 'plaster');
  }

  // 3. Weathered timber boarding pier planks extending along +Z ferry slip
  g.box(CX - 14, 4, 66, CX + 14, 5, 78, paints.timberDark, 'timber');
  g.box(CX - 15, 6, 65, CX + 15, 6, 79, paints.plankXZ, 'timber');
  // Timber dock pilings anchored cleanly into river-edge basalt footing
  for (const px of [CX - 14, CX, CX + 14]) {
    g.box(px - 1, 0, 77, px + 1, 9, 79, paints.timberDark, 'timber');
    g.box(px - 1, 9, 77, px + 1, 9, 79, paints.saltCrust, 'plaster');
  }
  // Iron tie bolts on plank edges
  for (let px = CX - 12; px <= CX + 12; px += 6) {
    g.set(px, 6, 67, paints.iron, 'iron');
    g.set(px, 6, 76, paints.iron, 'iron');
  }

  // 4. Dramatic salt-karst stalactite overhang arch spanning behind and over the landing!
  // Left anchor bluff (-X, -Z) and right anchor pillar (+X, -Z)
  for (let y = 18; y <= 66; y += 1) {
    const t = (y - 18) / 48;
    // Left karst pillar curving inward as it rises
    const lx = Math.round(24 + Math.pow(t, 1.45) * 18);
    const lr = 14 - t * 4.5;
    for (let dz = -14; dz <= 14; dz += 1) {
      for (let dx = -15; dx <= 15; dx += 1) {
        const d = Math.hypot(dx * 0.9, dz * 1.05);
        if (d > lr + Math.sin(y * 0.25 + dz * 0.2) * 1.3) continue;
        const c = y > 40 ? paints.travertine : (d > lr - 2 ? paints.calcite : paints.limestoneXY);
        g.set(lx + dx, y, 24 + dz, c, y > 42 ? 'plaster' : 'stone');
      }
    }
    // Right karst pillar curving inward
    const rx = Math.round(112 - Math.pow(t, 1.45) * 18);
    const rr = 12 - t * 4.0;
    for (let dz = -13; dz <= 13; dz += 1) {
      for (let dx = -14; dx <= 14; dx += 1) {
        const d = Math.hypot(dx * 0.9, dz * 1.05);
        if (d > rr + Math.cos(y * 0.22 + dx * 0.2) * 1.2) continue;
        const c = y > 38 ? paints.travertine : (d > rr - 2 ? paints.calcite : paints.limestoneXY);
        g.set(rx + dx, y, 24 + dz, c, y > 38 ? 'plaster' : 'stone');
      }
    }
  }
  // Sweeping organic overhang arch bridge vault curving slightly forward toward +Z over the steps
  for (let x = 22; x <= 114; x += 1) {
    const u = (x - CX) / 46;
    if (Math.abs(u) > 1.0) continue;
    const archY = Math.round(54 + Math.sqrt(Math.max(0, 1 - u * u)) * 13);
    const thickY = Math.round(8 + (1 - Math.abs(u)) * 3);
    const archZ = 24 + Math.round((1 - u * u) * 10);
    const archD = Math.round(10 + (1 - u * u) * 6);
    for (let y = archY - 2; y <= archY + thickY; y += 1) {
      for (let z = archZ - archD; z <= archZ + archD; z += 1) {
        const edgeFade = Math.abs(z - archZ) / archD;
        // Round top shoulders organically so arch silhouette is smooth natural limestone
        const topCurve = Math.round(edgeFade * edgeFade * 3.5);
        if (y > archY + thickY - topCurve) continue;
        const mossWave = Math.sin(x * 0.12 + z * 0.16) + Math.cos(x * 0.08 - z * 0.21);
        const isTopMoss = y >= archY + thickY - topCurve - 1 && mossWave > 0.25;
        if (isTopMoss) {
          g.set(x, y, z, mossWave > 1.05 ? paints.moss : paints.mossGreen, 'foliage');
        } else {
          g.set(x, y, z, y <= archY + 1 ? paints.calcite : paints.travertine, y <= archY + 1 ? 'plaster' : 'stone');
        }
      }
    }
  }

  // Hanging calcite stalactites dripping smoothly from the karst arch underside!
  const drips = [
    [38, 60, 26, 13, 2.2],
    [47, 63, 30, 17, 2.5],
    [55, 65, 34, 11, 1.9],
    [62, 66, 36, 19, 2.8],
    [69, 67, 32, 14, 2.1],
    [76, 65, 35, 16, 2.4],
    [84, 63, 30, 12, 1.8],
    [92, 60, 27, 15, 2.2],
    [51, 63, 20, 10, 1.7],
    [80, 62, 20, 11, 1.8],
  ];
  for (const [sx, sy, sz, len, r] of drips) {
    drawStalactite(g, sx, sy, sz, len, r, paints);
  }

  // Small cluster of glowing teal cave crystals sprouting beside left karst pillar base
  for (const [cx, cz, h] of [[34, 46, 11], [38, 49, 7], [30, 49, 6]]) {
    strand(g, [[cx, 18, cz], [cx + 1, 18 + h, cz + 1]], (x, y) =>
      lerpColorHex(UDK_PALETTE.fluoriteTeal, UDK_PALETTE.glowAquaMint, (y - 18) / h), 1.4, 'emissive_rune');
  }

  // 5. Timber ferry-pole rack on west upper quay terrace holding 4 leaning punt-poles
  const rackX = 24;
  const rackZ = 42;
  // Twin upright forked rack posts with iron collar bands
  for (const pz of [rackZ - 6, rackZ + 6]) {
    g.box(rackX, 18, pz, rackX + 2, 40, pz + 2, paints.timberDark, 'timber');
    g.box(rackX - 1, 34, pz - 1, rackX + 3, 35, pz + 3, paints.iron, 'iron');
    g.box(rackX - 1, 23, pz - 1, rackX + 3, 24, pz + 3, paints.iron, 'iron');
  }
  // Horizontal rail bars tying rack frame firmly together
  g.box(rackX + 1, 24, rackZ - 6, rackX + 2, 25, rackZ + 8, paints.plankXZ, 'timber');
  g.box(rackX + 1, 36, rackZ - 6, rackX + 2, 37, rackZ + 8, paints.plankXZ, 'timber');
  // 4 diagonal slender ferry punt-poles leaning through rack with iron pushing tips
  for (let i = 0; i < 4; i += 1) {
    const pz = rackZ - 4 + i * 3;
    strand(g, [
      [rackX - 6, 18, pz],
      [rackX + 2, 36, pz],
      [rackX + 7, 48 + (i % 2) * 3, pz],
    ], shadeColorHex(UDK_PALETTE.fungalPlank, 0.92 + i * 0.05), 0.75, 'timber');
    // Iron-shod tip grounded on deck & top ferrule
    g.box(rackX - 7, 18, pz, rackX - 5, 20, pz, paints.forged, 'forged_metal');
    g.box(rackX + 7, 48 + (i % 2) * 3, pz, rackX + 8, 50 + (i % 2) * 3, pz, paints.forged, 'forged_metal');
  }

  // 6. Glowing teal-crystal navigation beacon post boldly marking the east pier corner!
  const bx = 110;
  const bz = 66;
  // Chamfered limestone plinth socket anchored cleanly down to y = 0
  g.box(bx - 6, 4, bz - 6, bx + 6, 20, bz + 6, paints.travertine, 'ashlar');
  g.box(bx - 5, 20, bz - 5, bx + 5, 22, bz + 5, paints.saltCrust, 'plaster');
  // Stout timber & forged-iron braced beacon mast
  g.box(bx - 2, 22, bz - 2, bx + 2, 46, bz + 2, paints.timberDark, 'timber');
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    strand(g, [[bx + dx * 4, 22, bz + dz * 4], [bx + dx * 2, 32, bz + dz * 2]], paints.forged, 0.85, 'forged_metal');
  }
  // Forged iron claw cradle holding a bright faceted teal-aqua crystal prism!
  g.box(bx - 5, 45, bz - 5, bx + 5, 47, bz + 5, paints.iron, 'iron');
  for (const [dx, dz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    strand(g, [
      [bx + dx * 4, 46, bz + dz * 4],
      [bx + dx * 5, 53, bz + dz * 5],
      [bx + dx * 3, 60, bz + dz * 3],
    ], paints.forged, 0.75, 'forged_metal');
  }
  for (let dy = 0; dy <= 14; dy += 1) {
    const t = dy / 14;
    const r = dy < 3 ? 2.6 : dy < 9 ? 3.2 : Math.max(0.8, 3.2 * (1 - (dy - 8) / 7));
    const col = lerpColorHex(UDK_PALETTE.fluoriteTeal, UDK_PALETTE.glowAquaMint, t);
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          g.set(bx + dx, 47 + dy, bz + dz, col, 'emissive_rune');
        }
      }
    }
  }
  // Iron lantern hood crown cap connected via vertical cage bars
  g.box(bx - 4, 60, bz - 4, bx + 4, 62, bz + 4, paints.iron, 'iron');
  g.box(bx - 2, 63, bz - 2, bx + 2, 65, bz + 2, paints.forged, 'forged_metal');

  // 7. Heavy iron boat chain sagging in catenary between quay bollard and river-lip cleat
  const bolX = 92;
  const bolZ = 60;
  // Mooring bollard post on east quay edge
  g.box(bolX - 3, 18, bolZ - 3, bolX + 3, 25, bolZ + 3, paints.iron, 'iron');
  g.box(bolX - 4, 24, bolZ - 4, bolX + 4, 26, bolZ + 4, paints.forged, 'forged_metal');
  // Secondary mooring cleat at east timber boarding lip
  const cleatX = CX + 14;
  const cleatZ = 73;
  g.box(cleatX - 2, 6, cleatZ - 2, cleatX + 2, 11, cleatZ + 2, paints.iron, 'iron');
  // Catenary sagging chain links (supercovered so zero floating voxels!)
  const chainPts = [];
  for (let i = 0; i <= 14; i += 1) {
    const t = i / 14;
    const x = Math.round(bolX + (cleatX - bolX) * t);
    const z = Math.round(bolZ + (cleatZ - bolZ) * t);
    const sag = Math.sin(t * Math.PI) * 5.5;
    const y = Math.round(23 + (9 - 23) * t - sag);
    chainPts.push([x, Math.max(6, y), z]);
  }
  strand(g, chainPts, (x, y, z) => ((x + y + z) & 1) === 0 ? 0x626b78 : 0x343a44, 0.9, 'forged_metal');
  // Coiled spare chain loop seated flush on quay stones beside bollard
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    const cx = Math.round(bolX + 6 + Math.cos(a) * 3.5);
    const cz = Math.round(bolZ - 2 + Math.sin(a) * 3.5);
    g.box(cx, 19, cz, cx, 20, cz, paints.forged, 'forged_metal');
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

export function build(idOrCtx = entryId, maybeCtx = {}) {
  const id = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx) || {};
  const g = buildGrid();
  return finish(id, g, ctx, {
    entryId,
    voxelSize: VOXEL_SIZE,
    fluidContainers,
    fluidSources,
    interactionSockets,
    atomicSpec,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
