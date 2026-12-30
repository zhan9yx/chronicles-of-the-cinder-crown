import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_blacksmith_flat_tongs';
export const VOXEL_SIZE = 0.00625;

const GRID_W = 24;
const GRID_H = 100;
const GRID_D = 14;
const ALLOWED_MATS = Object.freeze(['forged_metal', 'iron']);

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

function rgb(r, g, b) {
  return (clampByte(r) << 16) | (clampByte(g) << 8) | clampByte(b);
}

function forgedColor(x, y, z, edge) {
  const n = (hash3(x, y, z) - 0.5) * 18;
  const b = edge ? 26 : 0;
  return rgb(92 + b + n, 96 + b + n, 106 + b + n);
}

function ironColor(x, y, z, highlight) {
  const n = (hash3(x, y, z) - 0.5) * 16;
  const b = highlight ? 24 : 0;
  return rgb(66 + b + n, 68 + b + n, 76 + b + n);
}

function drawCapsule(g, x0, y0, z0, x1, y1, z1, rx, rz, colorFn, mat) {
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2.5));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = x0 + (x1 - x0) * t;
    const cy = y0 + (y1 - y0) * t;
    const cz = z0 + (z1 - z0) * t;
    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz++) {
        if ((dx / rx) ** 2 + (dz / rz) ** 2 <= 1.05) {
          const x = Math.round(cx + dx);
          const y = Math.round(cy);
          const z = Math.round(cz + dz);
          if (x >= 0 && x < GRID_W && y >= 0 && y < GRID_H && z >= 0 && z < GRID_D) {
            g.set(x, y, z, colorFn(x, y, z, t), mat);
          }
        }
      }
    }
  }
}

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['hand_r', 'surface']),
    tags: Object.freeze(['weapon_tool', 'common_everyday', 'tool_craft']),
  }),
});

export const weaponMeta = Object.freeze({
  standardId: 'weapon.tool',
  weaponClass: 'tool_craft',
  attackClass: 'tool_craft',
  gripMode: 'one_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.036,
  gripSocket: Object.freeze({
    parentBoneId: 'grip.R',
    position: Object.freeze([0, 0.1625, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  toolActionPoint: Object.freeze([0, 0.59375, 0]),
  tipPoint: Object.freeze([0, 0.61875, 0]),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
  dryShell: true,
  dryShellOnly: true,
});

export function build(idOrOpts = ITEM_ID, maybeOpts = {}) {
  const isObj = idOrOpts && typeof idOrOpts === 'object';
  const id = isObj ? ITEM_ID : (idOrOpts || ITEM_ID);
  const ctx = isObj ? idOrOpts : (maybeOpts || {});
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;

  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  g.materialKeys = ['forged_metal'];
  g._matIndexByKey = new Map([['forged_metal', 1]]);

  const cx = 12;
  const cz = 7;

  // Twin gently bowed long forge reins y=0..72 converging at boss y=75
  for (const side of [-1, 1]) {
    let prev = null;
    const steps = 76;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const y = t * 75;
      // Gently bowed outward around mid-grip, slightly flaring at bottom knob
      const xOffset = (1 - t) * 5.2 + Math.sin(t * Math.PI) * 2.4;
      const x = cx + side * xOffset;
      const z = cz + side * (t > 0.8 ? (t - 0.8) / 0.2 * 1.1 : 0);
      const rx = 1.15;
      const rz = 1.05;
      if (prev) {
        drawCapsule(g, prev[0], prev[1], prev[2], x, y, z, rx, rz, (xx, yy, zz) => (
          yy < 8 ? ironColor(xx, yy, zz, yy < 2) : forgedColor(xx, yy, zz, Math.abs(xx - x) > 0.6)
        ), i < 8 ? 'iron' : 'forged_metal');
      }
      prev = [x, y, z];
    }
    // Rounded rein end-knob at y=0..3
    const endX = cx + side * 5.2;
    drawCapsule(g, endX, 0, cz, endX, 2, cz, 1.5, 1.4, (xx, yy, zz) => ironColor(xx, yy, zz, yy === 0), 'iron');
  }

  // Crossed riveted hinge boss at y=72..80
  for (let y = 72; y <= 80; y++) {
    const dy = (y - 76) / 4.2;
    const rx = Math.max(1.5, Math.sqrt(Math.max(0, 1 - dy * dy)) * 3.8);
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      for (let z = cz - 2; z <= cz + 2; z++) {
        if (((x - cx) / rx) ** 2 + ((z - cz) / 2.6) ** 2 <= 1.05) {
          const isRivet = (x - cx) ** 2 + (y - 76) ** 2 <= 2.3;
          g.set(x, y, z, isRivet ? ironColor(x, y, z, true) : forgedColor(x, y, z, false), isRivet ? 'iron' : 'forged_metal');
        }
      }
    }
  }
  // Raised iron dome rivet heads protruding on both Z faces
  for (const sz of [cz - 3, cz + 3]) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        if (Math.abs(dx) + Math.abs(dy) <= 1) {
          g.set(cx + dx, 76 + dy, sz, ironColor(cx + dx, 76 + dy, sz, dx === 0 && dy === 0), 'iron');
        }
      }
    }
  }

  // Twin parallel flat duckbill forged_metal forge jaws y=80..98 (height = 99 * 0.00625 = 0.61875m)
  for (const side of [-1, 1]) {
    for (let y = 80; y <= 98; y++) {
      const t = (y - 80) / 18;
      // Neck flares out then runs parallel as flat duckbill clamping faces
      const innerOffset = t < 0.25 ? 0.5 + (t / 0.25) * 1.1 : 1.6;
      const thickX = t < 0.35 ? 2 : 1;
      const jawHalfZ = t > 0.3 && t < 0.92 ? 2 : 1;
      for (let j = 0; j < thickX; j++) {
        const x = cx + side * Math.round(innerOffset + j);
        for (let dz = -jawHalfZ; dz <= jawHalfZ; dz++) {
          const edge = Math.abs(dz) === jawHalfZ || y === 98;
          g.set(x, y, cz + dz, forgedColor(x, y, cz + dz, edge), 'forged_metal');
        }
      }
    }
  }

  g.pruneFloatingVoxels();
  const targetGrid = isLod1 ? g.downsample(2) : g;

  return finish(id, targetGrid, ctx, {
    atomicSpec,
    weaponMeta,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts: [],
  });
}

export function buildVisual(ctx = {}) {
  return build(ITEM_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: ITEM_ID,
  itemId: ITEM_ID,
  packId: 'pack_weapons_common_everyday_tools',
  name: '铁匠扁口长火钳',
  nameEn: 'Blacksmith Flat Tongs',
  category: 'weapon_tool',
  subKind: 'tool_craft',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  standardId: 'weapon.tool',
  weaponClass: 'tool_craft',
  attackClass: 'tool_craft',
  gripMode: 'one_hand',
  delivery: 'physical',
  weaponMeta,
  gripSocket: weaponMeta.gripSocket,
  toolActionPoint: weaponMeta.toolActionPoint,
  tipPoint: weaponMeta.tipPoint,
  materialKeys: ALLOWED_MATS,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['weapon_tool', 'common_everyday', 'tool_craft']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
