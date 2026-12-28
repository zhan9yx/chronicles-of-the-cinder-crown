/**
 * @file src/content/packs/subterranean/dungeon_delver_and_traps/dng_dlv_delver_camp_survey_tent.js
 * Shadow Caravan Free Delver underground expedition shelter (~4.2m x 3.4m x 2.8m):
 * waxed canvas A-tent on bolted iron poles with parted entrance flaps & bedroll,
 * folding timber drafting table with parchment map scroll, coiled climbing-rope winch drum,
 * and glowing cyan-crystal survey-lantern tripod.
 * Zero Three.js imports, zero matte_voxel, strictly canonical semantic_material_table.json keys.
 */

import { VoxelCraftGrid, lerpColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import { UDK_PALETTE } from '../underdark_fungi_and_crystals/underdarkVoxelMesher.js';

export const entryId = 'dng_dlv_delver_camp_survey_tent';
export const VOXEL_SIZE = 0.05;

const DIM_X = 96;
const DIM_Y = 68;
const DIM_Z = 80;
const CX = 48;
const CZ = 40;

const MAT_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'iron',
  'forged_metal',
  'brass',
  'fabric',
  'fur',
  'emissive_rune',
  'foliage',
  'soil',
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
    id: 'sock_delver_tent_rest',
    kind: 'rest',
    label: 'Rest Inside Free Delver Survey Tent',
    approachLocal: Object.freeze({ position: toLocal(CX - 13, 0, CZ + 24), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: toLocal(CX - 13, 6, CZ - 2), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: toLocal(CX - 13, 0, CZ + 26), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_delver_map_table',
    kind: 'clue',
    label: 'Examine Underground Survey Map Scroll',
    approachLocal: Object.freeze({ position: toLocal(CX + 23, 0, CZ + 28), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: toLocal(CX + 23, 18, CZ + 14), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: toLocal(CX + 23, 0, CZ + 30), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_delver_rope_winch',
    kind: 'control',
    label: 'Operate Climbing-Rope Winch Drum',
    approachLocal: Object.freeze({ position: toLocal(CX + 18, 0, CZ - 2), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: toLocal(CX + 18, 12, CZ - 14), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: toLocal(CX + 18, 0, CZ), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'tent_rest_spot',
      kind: 'bed',
      socket: 'sock_delver_tent_rest',
      at: Object.freeze([-0.65, 0.3, -0.1]),
    }),
    Object.freeze({
      id: 'survey_map_clue',
      kind: 'clue',
      socket: 'sock_delver_map_table',
      at: Object.freeze([1.15, 0.9, 0.7]),
    }),
    Object.freeze({
      id: 'rope_winch_control',
      kind: 'control',
      socket: 'sock_delver_rope_winch',
      at: Object.freeze([0.9, 0.6, -0.7]),
    }),
  ]),
});

function hash2(x, z, seed = 919) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: [...MAT_KEYS],
  });

  const paints = {
    soil: paint('plaster', 0x423a33, { plane: 'xz', variance: 0.12 }),
    soilDark: paint('plaster', 0x302924, { plane: 'xz', variance: 0.10 }),
    slate: paint('ashlar', 0x464e5c, { plane: 'xz', blockW: 8, blockD: 7, variance: 0.10 }),
    canvas: paint('plaster', 0x948058, { plane: 'zy', variance: 0.08 }),
    canvasDark: paint('plaster', 0x6b5b3c, { plane: 'zy', variance: 0.07 }),
    canvasTrim: paint('plaster', 0x4d3e2a, { plane: 'zy', variance: 0.06 }),
    leather: paint('plaster', 0x73442e, { variance: 0.09 }),
    bedroll: paint('plaster', 0x4b5e54, { variance: 0.08 }),
    parchment: paint('plaster', 0xd6c69e, { plane: 'xz', variance: 0.07 }),
    rope: paint('fur', 0xa88c5c, { variance: 0.09 }),
    ropeDark: paint('fur', 0x826b44, { variance: 0.08 }),
    timber: paint('timber', 0x75543b, { plane: 'xz', plankW: 3, plankLen: 14, variance: 0.10 }),
    timberDark: paint('timber', 0x4d3625, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.10 }),
    iron: paint('metal', 0x353b46, { variance: 0.09 }),
    forged: paint('metal', 0x626c7e, { variance: 0.08 }),
    brass: paint('metal', 0xc99642, { variance: 0.08 }),
    moss: paint('fur', 0x346b57, { variance: 0.12 }),
  };

  // 1. Compacted underground expedition camp pad (~4.2m x 3.4m, y = 0..1 solid for LOD1 grounding!)
  for (let z = CZ - 33; z <= CZ + 33; z += 1) {
    for (let x = CX - 42; x <= CX + 42; x += 1) {
      const nx = (x - CX) / 42;
      const nz = (z - CZ) / 33;
      const d = Math.hypot(nx, nz) + Math.sin(x * 0.14 + z * 0.11) * 0.04;
      if (d > 1.04) continue;
      // Flat stepping flagstones under tent entrance & drafting table
      const isFlag = (x > CX - 26 && x < CX + 34 && z > CZ + 14 && z < CZ + 26 && hash2(x >> 2, z >> 2, 929) > 0.48);
      const isMoss = d > 0.86 && z < CZ - 8 && hash2(x, z, 937) > 0.52;
      g.set(x, 0, z, paints.soilDark, 'soil');
      if (isMoss) {
        g.set(x, 1, z, paints.moss, 'foliage');
      } else if (isFlag) {
        g.set(x, 1, z, paints.slate, 'ashlar');
      } else {
        g.set(x, 1, z, hash2(x, z, 941) > 0.45 ? paints.soil : paints.soilDark, 'soil');
      }
    }
  }

  // 2. Waxed canvas A-tent pitched on bolted iron poles (offset left-center: CX - 13, CZ - 5)
  const tentCX = CX - 13;
  const tentZ0 = CZ - 26;
  const tentZ1 = CZ + 14;
  const tentHalfW = 21;
  const tentRidgeY = 47;
  const tentBaseY = 2;

  // Ground wooden pallet/floor mat inside tent so bedroll rests high and dry
  g.box(tentCX - 16, 1, tentZ0 + 2, tentCX + 16, 2, tentZ1 - 2, paints.timberDark, 'timber');

  // Heavy bolted iron A-frame upright poles at rear (-Z) and front (+Z) + steel ridge beam
  for (const pz of [tentZ0 + 1, tentZ1 - 1]) {
    strand(g, [[tentCX - 18, 1, pz], [tentCX, tentRidgeY, pz]], paints.iron, 1.05, 'iron');
    strand(g, [[tentCX + 18, 1, pz], [tentCX, tentRidgeY, pz]], paints.iron, 1.05, 'iron');
    // Central vertical brass-ringed ridge stanchion at rear (+Z stays open for entry!)
    if (pz < CZ) {
      g.box(tentCX - 1, 2, pz - 1, tentCX + 1, tentRidgeY, pz + 1, paints.forged, 'forged_metal');
    }
    // Iron ground foot plates
    g.box(tentCX - 20, 1, pz - 2, tentCX - 16, 3, pz + 2, paints.iron, 'iron');
    g.box(tentCX + 16, 1, pz - 2, tentCX + 20, 3, pz + 2, paints.iron, 'iron');
    // Apex brass pole coupler sleeve
    g.box(tentCX - 2, tentRidgeY - 2, pz - 2, tentCX + 2, tentRidgeY + 2, pz + 2, paints.brass, 'brass');
  }
  // Longitudinal bolted ridge beam extending slightly past canvas eaves
  g.box(tentCX - 1, tentRidgeY - 1, tentZ0 - 1, tentCX + 1, tentRidgeY + 1, tentZ1 + 1, paints.forged, 'forged_metal');
  g.box(tentCX - 1, tentRidgeY - 1, tentZ0 - 2, tentCX + 1, tentRidgeY + 1, tentZ0 - 2, paints.brass, 'brass');
  g.box(tentCX - 1, tentRidgeY - 1, tentZ1 + 2, tentCX + 1, tentRidgeY + 1, tentZ1 + 2, paints.brass, 'brass');

  // Waxed canvas A-frame sloped roof panels (vertically supercovered — ZERO daylight slits!)
  for (let z = tentZ0; z <= tentZ1; z += 1) {
    const isSeam = z === tentZ0 || z === tentZ1 || ((z - tentZ0) % 10 === 0);
    // Subtle natural fabric sag between iron gable frames
    const zNorm = (z - (tentZ0 + tentZ1) * 0.5) / ((tentZ1 - tentZ0) * 0.5);
    const sag = (1 - zNorm * zNorm) * 1.4;
    const roofY = (uVal) => {
      const t = Math.abs(uVal) / tentHalfW;
      return Math.round(tentRidgeY + 1 - t * (tentRidgeY - tentBaseY) - Math.sin(t * Math.PI) * sag);
    };
    for (let u = -tentHalfW; u <= tentHalfW; u += 1) {
      const au = Math.abs(u);
      const y = roofY(u);
      // Span down cleanly to adjacent outer slope height so steep A-frame has zero horizontal gaps!
      const yOuter = au < tentHalfW ? roofY(au + 1) : tentBaseY;
      const yLo = Math.max(tentBaseY, Math.min(y - 1, yOuter));
      const isRidge = au <= 2;
      const isHem = au >= tentHalfW - 2;
      const col = isRidge || isHem ? paints.canvasTrim : (isSeam ? paints.canvasDark : paints.canvas);
      for (let yy = yLo; yy <= y; yy += 1) {
        g.set(tentCX + u, yy, z, col, 'fabric');
      }
      // Ground edge flap skirt tucked firmly into earth pad
      if (au >= tentHalfW - 1) {
        g.box(tentCX + u, 1, z, tentCX + u, y, z, paints.canvasDark, 'fabric');
      }
    }
  }

  // Rear (-Z) solid closed waxed canvas gable wall with stitched center flap seam
  for (let y = tentBaseY; y <= tentRidgeY - 1; y += 1) {
    const halfAtY = Math.round(((tentRidgeY - y) / (tentRidgeY - tentBaseY)) * (tentHalfW - 1));
    for (let u = -halfAtY; u <= halfAtY; u += 1) {
      const col = Math.abs(u) <= 1 ? paints.canvasTrim : paints.canvasDark;
      g.set(tentCX + u, y, tentZ0, col, 'fabric');
      g.set(tentCX + u, y, tentZ0 + 1, col, 'fabric');
    }
  }

  // Front (+Z) parted tied-back canvas entrance flaps revealing cozy interior!
  for (const side of [-1, 1]) {
    for (let y = tentBaseY + 2; y <= tentRidgeY - 3; y += 1) {
      const halfAtY = Math.round(((tentRidgeY - y) / (tentRidgeY - tentBaseY)) * (tentHalfW - 1));
      const gapHalf = Math.max(1, Math.round(9 * (1 - Math.max(0, (y - 26) / 18))));
      for (let u = gapHalf; u <= halfAtY; u += 1) {
        const col = u <= gapHalf + 1 ? paints.canvasTrim : paints.canvas;
        g.set(tentCX + side * u, y, tentZ1, col, 'fabric');
        g.set(tentCX + side * u, y, tentZ1 - 1, paints.canvasDark, 'fabric');
      }
    }
    // Leather tie-back straps around open doorway shoulders
    g.box(tentCX + side * 8, 16, tentZ1 - 1, tentCX + side * 12, 18, tentZ1 + 1, paints.leather, 'fur');
  }

  // Tensioned guy-ropes from canvas side grommets straight down to iron ground stakes (seated on pad!)
  for (const [side, rz] of [[-1, tentZ0 + 6], [-1, tentZ1 - 6], [1, tentZ0 + 6], [1, tentZ1 - 6]]) {
    const startX = tentCX + side * 16;
    const endX = tentCX + side * 22;
    if (endX >= 8 && endX <= DIM_X - 8) {
      // Compact soil footing under stake + iron piton stake driven firmly into earth pad
      g.box(endX - 2, 0, rz - 2, endX + 2, 1, rz + 2, paints.soilDark, 'soil');
      g.box(endX - 1, 0, rz - 1, endX + 1, 5, rz + 1, paints.iron, 'iron');
      g.set(endX, 6, rz, paints.brass, 'brass');
      strand(g, [[startX, 15, rz], [endX, 4, rz]], paints.rope, 0.75, 'fabric');
    }
  }

  // Interior Expedition Gear: rolled bedroll, timber supply crate, and warm amber lantern!
  g.box(tentCX - 11, 2, tentZ0 + 6, tentCX - 1, 5, tentZ0 + 26, paints.bedroll, 'fur');
  g.ellipsoid(tentCX - 6, 6, tentZ0 + 9, 4.8, 2.2, 2.4, paints.leather, 'fur');
  g.box(tentCX - 11, 3, tentZ0 + 13, tentCX - 1, 5, tentZ0 + 14, paints.leather, 'fur');
  g.box(tentCX + 3, 2, tentZ0 + 6, tentCX + 12, 10, tentZ0 + 15, paints.timber, 'timber');
  g.box(tentCX + 3, 2, tentZ0 + 6, tentCX + 12, 3, tentZ0 + 15, paints.iron, 'iron');
  // Small warm amber interior oil lantern illuminating inside tent doorway!
  g.box(tentCX + 5, 11, tentZ0 + 8, tentCX + 9, 12, tentZ0 + 12, paints.brass, 'brass');
  g.box(tentCX + 6, 13, tentZ0 + 9, tentCX + 8, 17, tentZ0 + 11, UDK_PALETTE.glowLanternAmber, 'emissive_rune');
  g.box(tentCX + 5, 18, tentZ0 + 8, tentCX + 9, 19, tentZ0 + 12, paints.iron, 'iron');

  // 3. Folding Timber Drafting Table with Parchment Map Scroll (front-right: CX + 22, CZ + 14)
  const tabX = CX + 22;
  const tabZ = CZ + 14;
  // Crossed X-frame folding timber legs joined with brass hinge pins
  for (const lx of [tabX - 9, tabX + 9]) {
    strand(g, [[lx, 1, tabZ - 7], [lx, 16, tabZ + 7]], paints.timberDark, 0.95, 'timber');
    strand(g, [[lx, 1, tabZ + 7], [lx, 16, tabZ - 7]], paints.timberDark, 0.95, 'timber');
    g.box(lx - 1, 8, tabZ - 1, lx + 1, 9, tabZ + 1, paints.brass, 'brass');
  }
  g.box(tabX - 9, 8, tabZ - 1, tabX + 9, 9, tabZ + 1, paints.timberDark, 'timber');
  // Timber plank drafting tabletop (y = 16..18)
  g.box(tabX - 12, 16, tabZ - 9, tabX + 12, 18, tabZ + 9, paints.timber, 'timber');
  // Unrolled weathered parchment map scroll seated flush at y=18..19 (survives LOD1!) with wooden dowels
  g.box(tabX - 8, 18, tabZ - 6, tabX + 8, 19, tabZ + 6, paints.parchment, 'fabric');
  g.box(tabX - 9, 19, tabZ - 6, tabX - 8, 21, tabZ + 6, paints.parchment, 'fabric');
  g.box(tabX + 8, 19, tabZ - 6, tabX + 9, 21, tabZ + 6, paints.parchment, 'fabric');
  g.box(tabX - 9, 20, tabZ - 7, tabX - 8, 20, tabZ - 7, paints.timberDark, 'timber');
  g.box(tabX - 9, 20, tabZ + 7, tabX - 8, 20, tabZ + 7, paints.timberDark, 'timber');
  g.box(tabX + 8, 20, tabZ - 7, tabX + 9, 20, tabZ - 7, paints.timberDark, 'timber');
  g.box(tabX + 8, 20, tabZ + 7, tabX + 9, 20, tabZ + 7, paints.timberDark, 'timber');
  // Crisp cavern route line & red expedition X waypoint on map scroll!
  strand(g, [[tabX - 5, 19, tabZ - 3], [tabX - 1, 19, tabZ + 1], [tabX + 4, 19, tabZ - 1]], UDK_PALETTE.fluoriteTeal, 0, 'emissive_rune');
  g.set(tabX + 4, 19, tabZ - 1, UDK_PALETTE.crimsonRuneLamp, 'emissive_rune');
  // Brass compass disk & small amber desk candle lantern resting flush on corner
  g.ellipsoid(tabX - 5, 20, tabZ + 4, 1.5, 0.6, 1.5, paints.brass, 'brass');
  g.box(tabX + 9, 19, tabZ + 5, tabX + 11, 20, tabZ + 7, paints.brass, 'brass');
  g.box(tabX + 10, 21, tabZ + 6, tabX + 10, 23, tabZ + 6, UDK_PALETTE.glowLanternAmber, 'emissive_rune');

  // 4. Coiled Climbing-Rope Winch Drum (mid-right back: CX + 19, CZ - 12)
  const wX = CX + 19;
  const wZ = CZ - 12;
  // Timber A-frame trestle base bolted to slate
  g.box(wX - 8, 1, wZ - 5, wX + 8, 3, wZ + 5, paints.timberDark, 'timber');
  for (const wx of [wX - 6, wX + 6]) {
    g.box(wx - 1, 3, wZ - 3, wx + 1, 14, wZ + 3, paints.timberDark, 'timber');
    g.box(wx - 1, 3, wZ - 4, wx + 1, 5, wZ + 4, paints.iron, 'iron');
  }
  // Wound horizontal hemp rope drum between trestle cheeks
  for (let x = wX - 5; x <= wX + 5; x += 1) {
    g.ellipsoid(x, 12, wZ, 0.7, 3.8, 3.8, (x & 1) === 0 ? paints.rope : paints.ropeDark, 'fabric');
  }
  // Forged iron axle & side crank handle
  g.box(wX - 9, 11, wZ - 1, wX + 10, 13, wZ + 1, paints.forged, 'forged_metal');
  strand(g, [[wX + 10, 12, wZ], [wX + 10, 17, wZ], [wX + 13, 17, wZ]], paints.iron, 0.8, 'iron');
  // Coiled spare climbing rope lying grounded beside winch
  for (let layer = 0; layer <= 2; layer += 1) {
    for (let i = 0; i < 18; i += 1) {
      const a = (i / 18) * Math.PI * 2;
      const rx = Math.round(wX - 2 + Math.cos(a) * 3.8);
      const rz = Math.round(wZ + 9 + Math.sin(a) * 3.8);
      g.set(rx, 2 + layer, rz, (layer & 1) === 0 ? paints.rope : paints.ropeDark, 'fabric');
    }
  }

  // 5. Tall Glowing Cyan-Crystal Survey-Lantern Tripod (seated squarely on camp pad, peak y = 55 = 2.8m!)
  const tX = CX + 30;
  const tZ = CZ - 14;
  const apexY = 39;
  for (let i = 0; i < 3; i += 1) {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    const fx = Math.round(tX + Math.cos(a) * 8.5);
    const fz = Math.round(tZ + Math.sin(a) * 8.5);
    g.box(fx - 2, 0, fz - 2, fx + 2, 1, fz + 2, paints.soilDark, 'soil');
    g.box(fx - 1, 1, fz - 1, fx + 1, 3, fz + 1, paints.iron, 'iron');
    strand(g, [[fx, 2, fz], [tX, apexY, tZ]], paints.forged, 0.95, 'forged_metal');
    // Mid-height horizontal tie collar connecting leg to center plummet rod
    const mx = Math.round(tX + Math.cos(a) * 4.2);
    const mz = Math.round(tZ + Math.sin(a) * 4.2);
    strand(g, [[mx, 20, mz], [tX, 20, tZ]], paints.iron, 0.75, 'iron');
  }
  // Vertical survey staff & brass collar cradle
  strand(g, [[tX, 18, tZ], [tX, apexY + 2, tZ]], paints.brass, 0.9, 'brass');
  g.box(tX - 4, apexY, tZ - 4, tX + 4, apexY + 2, tZ + 4, paints.brass, 'brass');
  // Bright faceted cyan-aqua survey crystal lantern (exposed core framed by 4 slim brass bars!)
  for (let dy = 0; dy <= 10; dy += 1) {
    const t = dy / 10;
    const r = dy < 2 ? 2.2 : dy < 7 ? 2.9 : Math.max(0.8, 2.9 * (1 - (dy - 6) / 5));
    const col = lerpColorHex(UDK_PALETTE.glowCyanDeep, UDK_PALETTE.glowAquaMint, t);
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          g.set(tX + dx, apexY + 2 + dy, tZ + dz, col, 'emissive_rune');
        }
      }
    }
  }
  // Corner protective brass lantern cage bars joining apex base to weather hood
  for (const [ox, oz] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) {
    strand(g, [[tX + ox, apexY + 2, tZ + oz], [tX + ox, apexY + 12, tZ + oz]], paints.brass, 0.7, 'brass');
  }
  g.box(tX - 4, apexY + 12, tZ - 4, tX + 4, apexY + 14, tZ + 4, paints.iron, 'iron');
  g.box(tX - 2, apexY + 15, tZ - 2, tX + 2, apexY + 16, tZ + 2, paints.brass, 'brass'); // reaches y = 55 (2.80m)!

  const pruneStats = g.pruneFloatingVoxels({ policy: 'ground' });
  return { grid: g, pruneStats };
}

export function build(idOrCtx = entryId, maybeCtx = {}) {
  const id = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx) || {};
  const { grid: g, pruneStats } = buildGrid();
  return finish(id, g, ctx, {
    entryId,
    voxelSize: VOXEL_SIZE,
    fluidContainers,
    fluidSources,
    interactionSockets,
    atomicSpec,
    rawPruned: pruneStats.pruned,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
