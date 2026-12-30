import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'bld_univ_timber_mud_lean_to';
export const VOXEL_SIZE = 0.0625;

function hash3(x, y, z, seed = 419) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1274126177)) | 0;
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177) | 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function jitterHex(base, d) {
  const r = Math.max(0, Math.min(255, ((base >>> 16) & 255) + d));
  const g = Math.max(0, Math.min(255, ((base >>> 8) & 255) + Math.round(d * 0.88)));
  const b = Math.max(0, Math.min(255, (base & 255) + Math.round(d * 0.74)));
  return (r << 16) | (g << 8) | b;
}

function box(g, x0, y0, z0, x1, y1, z1, hex, mat, seed = 17, amp = 14) {
  for (let x = x0; x <= x1; x++) {
    for (let y = y0; y <= y1; y++) {
      for (let z = z0; z <= z1; z++) {
        if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) continue;
        const d = Math.round((hash3(x, y, z, seed) - 0.5) * amp);
        g.set(x, y, z, jitterHex(hex, d), mat);
      }
    }
  }
}

function line3(g, x0, y0, z0, x1, y1, z1, hex, mat, thick = 0, seed = 53) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1) * 2;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = Math.round(x0 + (x1 - x0) * t);
    const cy = Math.round(y0 + (y1 - y0) * t);
    const cz = Math.round(z0 + (z1 - z0) * t);
    box(g, cx - thick, cy - thick, cz - thick, cx + thick, cy + thick, cz + thick, hex, mat, seed, 12);
  }
}

function buildLeanToGrid() {
  const dimX = 62;
  const dimY = 52;
  const dimZ = 48;
  const g = grid(dimX, dimY, dimZ, VOXEL_SIZE);

  const timberMain = 0x765132;
  const timberDark = 0x563921;
  const timberWarm = 0x8d633e;
  const plasterBase = 0xcbb796;
  const plasterShade = 0xb59f7e;
  const plasterLight = 0xd7c5a7;
  const thatchGold = 0xb89347;
  const thatchDark = 0x8c6d31;
  const thatchLight = 0xcba85c;
  const soilBase = 0x6f583f;
  const soilDark = 0x5a4631;

  // 1. Packed earthen dirt threshold strictly inside the shed footprint (y = 0, no big grass baseplate)
  for (let x = 6; x <= 55; x++) {
    for (let z = 7; z <= 40; z++) {
      const edge = (x === 6 || x === 55 || z === 7 || z === 40);
      const col = edge ? soilDark : soilBase;
      const d = Math.round((hash3(x, 0, z, 11) - 0.5) * 18);
      g.set(x, 0, z, jitterHex(col, d), 'soil');
    }
  }

  // 2. Mud-lime splash plinth at base of rear and half-side walls (y = 1..3)
  box(g, 6, 1, 7, 55, 2, 9, soilDark, 'soil', 19, 16);
  box(g, 6, 3, 8, 55, 3, 9, soilBase, 'soil', 23, 14);
  box(g, 6, 1, 7, 8, 2, 24, soilDark, 'soil', 29, 16);
  box(g, 53, 1, 7, 55, 2, 24, soilDark, 'soil', 31, 16);

  // 3. Hand-troweled mud-lime plaster rear wall (recessed slightly inside framing)
  for (let x = 8; x <= 53; x++) {
    for (let y = 3; y <= 43; y++) {
      const trowel = Math.sin(x * 0.42 + y * 0.28) * 0.5 + (hash3(x, y, 8, 41) - 0.5) * 0.8;
      const col = y <= 6 ? plasterShade : (trowel > 0.28 ? plasterLight : (trowel < -0.28 ? plasterShade : plasterBase));
      g.set(x, y, 8, jitterHex(col, Math.round((hash3(x, y, 9, 43) - 0.5) * 10)), 'plaster');
      if (y <= 42) {
        g.set(x, y, 7, jitterHex(col, Math.round((hash3(x, y, 7, 53) - 0.5) * 10)), 'plaster');
      }
    }
  }

  // 4. Half-side mud-lime plaster walls (left & right, z = 8..23)
  for (const sx of [7, 54]) {
    for (let z = 8; z <= 23; z++) {
      const maxY = Math.round(43 - (z - 8) * 0.16);
      for (let y = 3; y <= maxY; y++) {
        const col = y <= 6 ? plasterShade : (hash3(sx, y, z, 59) > 0.65 ? plasterLight : plasterBase);
        g.set(sx, y, z, jitterHex(col, Math.round((hash3(sx, y, z, 61) - 0.5) * 12)), 'plaster');
      }
    }
  }

  // 5. Sturdy timber corner posts, center rear post, protruding half-timber studs & rails
  // Rear corner posts (taller back wall)
  box(g, 6, 0, 7, 8, 44, 9, timberMain, 'timber', 71, 14);
  box(g, 53, 0, 7, 55, 44, 9, timberMain, 'timber', 73, 14);
  // Front corner posts (unobstructed walkable opening: x = 9..52 => 2.75m wide, y = 0..37 => 2.31m+ clear!)
  box(g, 6, 0, 38, 8, 38, 40, timberMain, 'timber', 79, 14);
  box(g, 53, 0, 38, 55, 38, 40, timberMain, 'timber', 83, 14);

  // Rear mid post & vertical framing studs (+1v proud over recessed plaster)
  for (const sx of [18, 30, 42]) {
    const hw = sx === 30 ? 1 : 0;
    box(g, sx - hw, 2, 7, sx + hw, 44, 9, timberDark, 'timber', 89, 12);
  }
  // Side half-wall framing studs at z = 22..24
  box(g, 6, 2, 22, 8, 41, 24, timberDark, 'timber', 97, 12);
  box(g, 53, 2, 22, 55, 41, 24, timberDark, 'timber', 101, 12);

  // Horizontal sill, waist, and top wall-plate beams
  box(g, 6, 2, 7, 55, 3, 9, timberDark, 'timber', 103, 12);
  box(g, 6, 21, 7, 55, 22, 9, timberWarm, 'timber', 107, 12);
  box(g, 6, 43, 7, 55, 44, 9, timberMain, 'timber', 109, 12);
  // Side horizontal rails
  box(g, 6, 21, 7, 8, 22, 24, timberWarm, 'timber', 113, 12);
  box(g, 53, 21, 7, 55, 22, 24, timberWarm, 'timber', 127, 12);
  // Front lintel header beam (y = 38..39 -> clear opening height 38 * 0.0625 = 2.375m)
  box(g, 5, 38, 38, 56, 39, 40, timberMain, 'timber', 131, 14);
  // Side top eave beams sloping down from rear plate to front header
  for (const xBase of [6, 53]) {
    for (let z = 8; z <= 39; z++) {
      const t = (z - 8) / 31;
      const ry = Math.round(43 - t * 5);
      box(g, xBase, ry, z, xBase + 2, ry + 1, z, timberMain, 'timber', 137, 12);
    }
  }

  // Diagonal knee braces on front open bay corners (kept compact so clear span stays >= 2.40m)
  line3(g, 8, 31, 39, 14, 38, 39, timberDark, 'timber', 0, 139);
  line3(g, 8, 32, 39, 13, 38, 39, timberWarm, 'timber', 0, 149);
  line3(g, 53, 31, 39, 47, 38, 39, timberDark, 'timber', 0, 151);
  line3(g, 53, 32, 39, 48, 38, 39, timberWarm, 'timber', 0, 157);
  // Side knee braces connecting side posts to sloped top beams
  line3(g, 7, 32, 38, 7, 38, 32, timberDark, 'timber', 0, 163);
  line3(g, 54, 32, 38, 54, 38, 32, timberDark, 'timber', 0, 167);

  // Rear diagonal cross-braces inside half-timber bays
  line3(g, 8, 4, 9, 18, 20, 9, timberDark, 'timber', 0, 173);
  line3(g, 53, 4, 9, 42, 20, 9, timberDark, 'timber', 0, 179);

  // 6. Exposed mono-pitch roof rafters & horizontal purlins
  const roofYAtZ = (z) => Math.round(45.6 - ((z - 2) / 44) * 7.8);
  const rafterXs = [4, 12, 20, 28, 36, 44, 52, 57];
  for (const rx of rafterXs) {
    for (let z = 3; z <= 44; z++) {
      const ry = roofYAtZ(z);
      box(g, rx, ry - 1, z, rx + 1, ry, z, rx % 16 === 4 ? timberDark : timberWarm, 'timber', 181, 14);
    }
  }
  for (const pz of [7, 17, 28, 39]) {
    const ry = roofYAtZ(pz) + 1;
    box(g, 2, ry, pz, 59, ry, pz + 1, timberDark, 'timber', 191, 12);
  }

  // 7. Thick stepped layered golden-brown thatch roof overhanging all eaves
  for (let x = 2; x <= 59; x++) {
    for (let z = 2; z <= 46; z++) {
      const base = roofYAtZ(z) + 1;
      const tierDrop = (z % 9 >= 7) ? 1 : 0;
      const ridgeVar = Math.sin(x * 0.85) > 0.35 ? 1 : 0;
      const isEdge = x <= 3 || x >= 58 || z <= 3 || z >= 45;
      const thick = isEdge ? 2 : (3 + ridgeVar);
      for (let h = 0; h < thick; h++) {
        const y = base + h - tierDrop;
        if (y < 0 || y >= dimY) continue;
        // Occasional slightly ragged straw overhang tips at front/back eaves
        if (z === 46 && h === 0 && hash3(x, y, z, 197) < 0.35) continue;
        if (z === 2 && h === 0 && hash3(x, y, z, 199) < 0.35) continue;
        let col = thatchGold;
        if (h === 0 || tierDrop === 1) col = thatchDark;
        else if (h === thick - 1 && (x % 3 !== 0)) col = thatchLight;
        const d = Math.round((hash3(x, y, z, 211) - 0.5) * 18);
        g.set(x, y, z, jitterHex(col, d), 'thatch');
      }
    }
  }
  // Ridge cap bundle along highest rear edge
  for (let x = 2; x <= 59; x++) {
    const ry = roofYAtZ(3) + 4;
    box(g, x, ry, 2, x, ry + 1, 5, thatchDark, 'thatch', 223, 14);
  }

  g.pruneFloatingVoxels();
  return g;
}

export const furnishingMeta = {
  role: 'rural_shelter',
  mountType: 'ground',
  surfaceTags: ['yard', 'exterior', 'village', 'roadside', 'farmstead'],
  voxelSizeMeters: VOXEL_SIZE,
  walkableInterior: true,
  clearOpeningWidthM: 2.75,
  clearOpeningHeightM: 2.375,
  interactionSockets: [
    {
      id: 'shelter_front',
      action: 'enter',
      approachLocal: [0, 0, 1.85],
      contactLocal: [0, 0, 0.85],
      exitLocal: [0, 0, 2.0],
    },
  ],
};

export const atomicSpec = {
  item: {
    mounts: ['ground'],
    tags: ['building', 'rural_shed', 'lean_to', 'timber', 'plaster', 'thatch', 'common_everyday'],
  },
};

export function build(idOrOpts = {}, maybeOpts = {}, maybeCtx = {}) {
  const opts = typeof idOrOpts === 'string' ? maybeOpts : (idOrOpts || {});
  const ctx = typeof idOrOpts === 'string' ? (opts || maybeCtx || {}) : (maybeCtx || {});
  const lodLevel = opts.lodLevel ?? ctx.lodLevel ?? 0;

  let outGrid = buildLeanToGrid();
  if (lodLevel >= 1) {
    outGrid = outGrid.downsample(2);
  }
  if (typeof opts.inspectGrid === 'function') opts.inspectGrid(outGrid);
  if (typeof ctx.inspectGrid === 'function' && ctx.inspectGrid !== opts.inspectGrid) ctx.inspectGrid(outGrid);

  const handle = finish(ITEM_ID, outGrid, { ...ctx, lodLevel });
  return { ...handle, grid: outGrid, furnishingMeta };
}

export const buildVisual = build;

export function createInstance(opts = {}) {
  return build(opts);
}

export const entry = {
  id: ITEM_ID,
  category: 'building',
  standardId: 'building.rural_shed',
  name: '泥木简易偏厦棚',
  nameEn: 'Simple Timber-and-Mud Lean-To Shed',
  voxelSizeMeters: VOXEL_SIZE,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
  createInstance,
};

export const ENTRIES = [entry];
export default entry;
