import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_iron_soil_rake';
export const VOXEL_SIZE = 0.008;

const GRID_W = 50;
const GRID_H = 182;
const GRID_D = 16;
const ALLOWED_MATS = Object.freeze(['iron', 'timber']);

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

function ironColor(x, y, z, bright) {
  const n = (hash3(x, y, z) - 0.5) * 18;
  const b = bright ? 28 : 0;
  return rgb(84 + b + n, 88 + b + n, 96 + b + n);
}

function timberColor(x, y, z, dark) {
  const n = (hash3(x, y, z) - 0.5) * 16;
  const g = Math.sin(y * 0.4 + x * 0.8) * 10;
  const d = dark ? -16 : 6;
  return rgb(138 + g + d + n, 96 + g * 0.7 + d * 0.65 + n, 58 + g * 0.45 + d * 0.4 + n);
}

function drawLine3D(g, x0, y0, z0, x1, y1, z1, r, colorFn, mat) {
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = x0 + (x1 - x0) * t;
    const cy = y0 + (y1 - y0) * t;
    const cz = z0 + (z1 - z0) * t;
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        for (let dz = -Math.ceil(r); dz <= Math.ceil(r); dz++) {
          if (dx * dx + dy * dy + dz * dz <= r * r + 0.35) {
            const x = Math.round(cx + dx);
            const y = Math.round(cy + dy);
            const z = Math.round(cz + dz);
            if (x >= 0 && x < GRID_W && y >= 0 && y < GRID_H && z >= 0 && z < GRID_D) {
              g.set(x, y, z, colorFn(x, y, z, t), mat);
            }
          }
        }
      }
    }
  }
}

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    mounts: Object.freeze(['hand_r', 'hand_l', 'surface']),
    tags: Object.freeze(['weapon_tool', 'common_everyday', 'tool_gather']),
  }),
});

export const weaponMeta = Object.freeze({
  standardId: 'weapon.tool',
  weaponClass: 'tool_gather',
  attackClass: 'tool_gather',
  gripMode: 'two_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.034,
  gripSocket: Object.freeze({
    parentBoneId: 'grip.R',
    position: Object.freeze([0, 0.3, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  secondaryGripSocket: Object.freeze({
    parentBoneId: 'grip.L',
    position: Object.freeze([0, 0.74, 0]),
    rotation: Object.freeze([0, 0, 0, 1]),
  }),
  toolActionPoint: Object.freeze([0, 1.416, 0.064]),
  tipPoint: Object.freeze([0, 1.448, 0.088]),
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
  g.materialKeys = ['iron'];
  g._matIndexByKey = new Map([['iron', 1]]);

  const cx = 25;
  const cz = 5;

  // Iron end cap at y=0..2
  for (let y = 0; y <= 2; y++) {
    for (let x = cx - 2; x <= cx + 2; x++) {
      for (let z = cz - 2; z <= cz + 2; z++) {
        if ((x - cx) ** 2 + (z - cz) ** 2 <= 4.2) {
          g.set(x, y, z, ironColor(x, y, z, y === 2), 'iron');
        }
      }
    }
  }

  // Timber handle shaft y=3..156
  for (let y = 3; y <= 156; y++) {
    const r = y > 140 ? 2.0 : 2.15;
    const dark = (y % 15) === 0;
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      for (let z = Math.floor(cz - r); z <= Math.ceil(cz + r); z++) {
        if ((x - cx) ** 2 + (z - cz) ** 2 <= r * r + 0.25) {
          g.set(x, y, z, timberColor(x, y, z, dark), 'timber');
        }
      }
    }
  }

  // Ferruled iron socket y=154..166
  for (let y = 154; y <= 166; y++) {
    const r = y === 154 || y === 166 ? 2.4 : 2.25;
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      for (let z = Math.floor(cz - r); z <= Math.ceil(cz + r); z++) {
        if ((x - cx) ** 2 + (z - cz) ** 2 <= r * r + 0.3) {
          g.set(x, y, z, ironColor(x, y, z, y === 158 || y === 162), 'iron');
        }
      }
    }
  }

  // Forged dual-bow iron yoke arching from socket to crossbar (left & right arcs)
  for (const side of [-1, 1]) {
    const bowSteps = 40;
    let prev = null;
    for (let i = 0; i <= bowSteps; i++) {
      const t = i / bowSteps;
      const bx = cx + side * (1.2 + t * 14.8);
      const by = 165 + Math.sin(t * Math.PI * 0.72) * 11.5;
      const bz = cz;
      if (prev) {
        drawLine3D(g, prev[0], prev[1], prev[2], bx, by, bz, 1.0, (x, y, z) => ironColor(x, y, z, t > 0.35 && t < 0.75), 'iron');
      }
      prev = [bx, by, bz];
    }
  }
  // Central iron gusset tying socket directly to crossbar
  drawLine3D(g, cx, 165, cz, cx, 178, cz, 1.2, (x, y, z) => ironColor(x, y, z, true), 'iron');

  // Heavy forged iron crossbar x=4..46, y=177..180, z=4..7
  for (let x = 4; x <= 46; x++) {
    for (let y = 177; y <= 179; y++) {
      for (let z = cz - 1; z <= cz + 2; z++) {
        if (y === 177 && z === cz - 1) continue;
        g.set(x, y, z, ironColor(x, y, z, y === 179 || z === cz + 2), 'iron');
      }
    }
  }

  // 11 curved soil-breaking iron teeth along x=5..45
  for (let i = 0; i < 11; i++) {
    const tx = 5 + i * 4;
    for (let j = 0; j <= 10; j++) {
      const t = j / 10;
      const tz = cz + 2 + Math.round(t * 8.5);
      const ty = Math.round(178 - Math.pow(t, 1.8) * 3.5);
      if (tz < GRID_D && ty >= 0) {
        g.set(tx, ty, tz, ironColor(tx, ty, tz, t > 0.7), 'iron');
        if (t < 0.55) {
          g.set(tx, ty + 1, tz, ironColor(tx, ty + 1, tz, false), 'iron');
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
  name: '铁齿翻土短耙',
  nameEn: 'Iron-Tine Garden Rake',
  category: 'weapon_tool',
  subKind: 'tool_gather',
  everydayStarterTier: 'common_everyday',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  dryShellOnly: true,
  standardId: 'weapon.tool',
  weaponClass: 'tool_gather',
  attackClass: 'tool_gather',
  gripMode: 'two_hand',
  delivery: 'physical',
  weaponMeta,
  gripSocket: weaponMeta.gripSocket,
  secondaryGripSocket: weaponMeta.secondaryGripSocket,
  toolActionPoint: weaponMeta.toolActionPoint,
  tipPoint: weaponMeta.tipPoint,
  materialKeys: ALLOWED_MATS,
  atomicSpec,
  furnishingMeta,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  worldTags: Object.freeze(['weapon_tool', 'common_everyday', 'tool_gather']),
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([entry]);
export default entry;
