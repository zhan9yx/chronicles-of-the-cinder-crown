/**
 * @file src/content/packs/props/wilderness_town_edge_companions/mc_wild_wayside_timber_mile_shrine.js
 * ~2.5m tall mossy timber-roofed traveler wayside shrine on stacked stone plinth,
 * pitched clay/slate shingle gable roof with moss, carved wooden offering alcove,
 * and a recessed warm glowing candle lantern (1 lightSocket).
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const id = 'mc_wild_wayside_timber_mile_shrine';
export const entryId = id;
export const category = 'prop';
export const voxelSizeMeters = 0.03125;
export const mountMode = 'ground_minY_0';
export const vfxAnchors = Object.freeze([]);

// World-space candle lantern socket (meters, feet_bottom_center origin)
export const lightSockets = Object.freeze([
  Object.freeze({
    id: 'wayside_candle_lantern',
    name: 'wayside_candle_lantern',
    position: Object.freeze([0, 1.42, 0.14]),
    color: '#ffbc58',
    intensity: 1.65,
    radius: 6.0,
    flicker: true,
  }),
]);

const MATERIALS = [
  'soil',
  'stone',
  'ashlar',
  'timber',
  'tile',
  'forged_metal',
  'brass',
  'iron',
  'glass',
  'emissive_rune',
  'foliage',
];

function noise3(x, y, z, seed) {
  let n = ((x * 524287) ^ (y * 131071) ^ (z * 8191) ^ (seed * 2654435761)) >>> 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

export function buildVisual(ctx = {}) {
  const dimX = 48;
  const dimY = 82;
  const dimZ = 48;
  const cx = 24;
  const cz = 24;

  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: MATERIALS,
  });

  const soilCol = 0x513f2d;
  const mossA = 0x4b7031;
  const mossB = 0x62893e;
  const stoneA = 0x7a7973;
  const stoneB = 0x89867d;
  const oakDark = 0x4e3722;
  const oakMid = 0x6c4d30;
  const oakLight = 0x85613e;
  const slateTileA = 0x42535a;
  const slateTileB = 0x4e6268;
  const clayAccent = 0x7c533c;
  const ironCol = 0x383c42;
  const brassCol = 0xc59a45;

  // 1. Wide mossy soil footing
  for (let x = 4; x <= dimX - 5; x += 1) {
    for (let z = 4; z <= dimZ - 5; z += 1) {
      const dx = (x - cx) / 19;
      const dz = (z - cz) / 19;
      const r2 = dx * dx + dz * dz;
      if (r2 > 1.05) continue;
      const h = r2 < 0.65 ? 2 : 1;
      for (let y = 0; y < h; y += 1) {
        const useMoss = y === h - 1 && r2 > 0.42 && noise3(x, y, z, 7) > 0.35;
        grid.set(
          x,
          y,
          z,
          useMoss ? shadeColorHex(mossA, 0.9 + noise3(x, y, z, 11) * 0.24) : shadeColorHex(soilCol, 0.88 + noise3(x, y, z, 3) * 0.22),
          useMoss ? 'foliage' : 'soil'
        );
      }
    }
  }

  // 2. Stepped stacked stone plinth (y = 2..27)
  const tiers = [
    { y0: 2, y1: 7, rx: 14, rz: 14, mat: 'stone' },
    { y0: 8, y1: 15, rx: 11, rz: 11, mat: 'stone' },
    { y0: 16, y1: 23, rx: 9, rz: 9, mat: 'ashlar' },
    { y0: 24, y1: 27, rx: 11, rz: 12, mat: 'ashlar' }, // flared offering cap
  ];

  for (let t = 0; t < tiers.length; t += 1) {
    const { y0, y1, rx, rz, mat } = tiers[t];
    for (let y = y0; y <= y1; y += 1) {
      for (let x = cx - rx; x <= cx + rx; x += 1) {
        for (let z = cz - rz; z <= cz + rz; z += 1) {
          const ax = Math.abs(x - cx);
          const az = Math.abs(z - cz);
          if (ax === rx && az === rz) continue; // chamfered corners
          const course = Math.floor(y / 3);
          const pick = noise3(Math.floor(x / 3), course, Math.floor(z / 3), 23 + t * 5) > 0.5 ? stoneA : stoneB;
          const isMoss = (y === y0 || y === y1) && (ax >= rx - 1 || az >= rz - 1) && noise3(x, y, z, 41) > 0.72;
          if (isMoss) {
            grid.set(x, y, z, shadeColorHex(mossB, 0.86 + noise3(x, y, z, 5) * 0.24), 'foliage');
          } else {
            grid.set(x, y, z, shadeColorHex(pick, 0.88 + noise3(x, y, z, 19) * 0.22), mat);
          }
        }
      }
    }
  }

  // Front offering ledge (+Z projection)
  grid.box(cx - 7, 25, cz + 12, cx + 7, 27, cz + 14, shadeColorHex(stoneB, 0.96), 'ashlar');
  // Small brass offering bowl on left edge of ledge
  grid.box(cx - 5, 28, cz + 11, cx - 3, 28, cz + 13, brassCol, 'brass');
  grid.set(cx - 4, 29, cz + 12, shadeColorHex(brassCol, 1.12), 'brass');
  grid.set(cx - 4, 28, cz + 12, shadeColorHex(0x6e4b1c, 0.9), 'brass');

  // 3. Timber post-and-frame shrine chamber (y = 28..58)
  const postX = [cx - 9, cx + 9];
  const postZ = [cz - 8, cz + 8];
  for (const px of postX) {
    for (const pz of postZ) {
      grid.box(px - 1, 28, pz - 1, px + 1, 58, pz + 1, (x, y, z) => shadeColorHex(oakMid, 0.86 + noise3(x, Math.floor(y / 4), z, 31) * 0.22), 'timber');
    }
  }

  // Horizontal sill & lintel beams
  grid.box(cx - 10, 28, cz - 9, cx + 10, 30, cz + 9, oakDark, 'timber');
  grid.box(cx - 10, 56, cz - 9, cx + 10, 58, cz + 9, oakDark, 'timber');

  // Slatted wood back wall (-Z) and side walls (-X, +X)
  grid.box(cx - 8, 31, cz - 8, cx + 8, 55, cz - 7, (x, y, z) => shadeColorHex(x % 2 === 0 ? oakMid : oakLight, 0.9 + noise3(x, y, z, 55) * 0.16), 'timber');
  grid.box(cx - 9, 31, cz - 7, cx - 8, 55, cz + 7, (x, y, z) => shadeColorHex(z % 2 === 0 ? oakMid : oakLight, 0.88 + noise3(x, y, z, 59) * 0.18), 'timber');
  grid.box(cx + 8, 31, cz - 7, cx + 9, 55, cz + 7, (x, y, z) => shadeColorHex(z % 2 === 0 ? oakMid : oakLight, 0.88 + noise3(x, y, z, 63) * 0.18), 'timber');

  // Carved inner floor & warm backdrop recess
  grid.box(cx - 7, 30, cz - 6, cx + 7, 31, cz + 7, oakDark, 'timber');
  // Carve hollow open offering alcove facing +Z
  grid.clearBox(cx - 7, 32, cz - 5, cx + 7, 55, cz + 9);

  // Decorative arched timber valance header inside front opening
  for (let x = cx - 7; x <= cx + 7; x += 1) {
    const adx = Math.abs(x - cx);
    const drop = adx >= 6 ? 5 : adx >= 4 ? 3 : adx >= 2 ? 1 : 0;
    if (drop > 0) {
      grid.box(x, 55 - drop, cz + 7, x, 55, cz + 8, oakLight, 'timber');
    }
  }

  // Carved knee braces supporting the overhanging eaves
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 6; i += 1) {
      const bx = cx + sx * (10 + i);
      const by = 50 + i;
      grid.box(bx, by, cz + 7, bx, by + 1, cz + 8, oakDark, 'timber');
      grid.box(bx, by, cz - 8, bx, by + 1, cz - 7, oakDark, 'timber');
    }
  }

  // 4. Recessed warm glowing candle lantern inside the alcove (centered at x=cx, y=43..48, z=cz+3..cz+5)
  const lz = cz + 4;
  // Iron chain suspending lantern from ceiling beam
  for (let y = 50; y <= 56; y += 1) {
    grid.set(cx, y, lz, ironCol, 'forged_metal');
  }
  // Lantern iron base dish and pagoda cap
  grid.box(cx - 2, 41, lz - 2, cx + 2, 41, lz + 2, ironCol, 'forged_metal');
  grid.box(cx - 3, 49, lz - 3, cx + 3, 49, lz + 3, ironCol, 'forged_metal');
  grid.box(cx - 1, 50, lz - 1, cx + 1, 50, lz + 1, brassCol, 'brass');
  // Four slender iron corner mullions
  for (const mx of [-2, 2]) {
    for (const mz of [-2, 2]) {
      grid.box(cx + mx, 42, lz + mz, cx + mx, 48, lz + mz, ironCol, 'iron');
    }
  }
  // Translucent amber-tinted glass panes around glowing candle
  for (let y = 42; y <= 48; y += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
        if (Math.abs(dx) === 2 || Math.abs(dz) === 2) {
          grid.set(cx + dx, y, lz + dz, 0xffe4a8, 'glass');
        }
      }
    }
  }
  // Warm glowing candle core (emissive_rune) + small brass pedestal supporting it on floor
  grid.box(cx - 1, 42, lz - 1, cx + 1, 47, lz + 1, 0xffc65e, 'emissive_rune');
  grid.set(cx, 48, lz, 0xfff0b8, 'emissive_rune');
  // Subtle pedestal linking lantern bottom to alcove floor so lantern has sturdy grounding too
  grid.box(cx - 1, 32, lz - 1, cx + 1, 40, lz + 1, oakDark, 'timber');
  grid.box(cx - 2, 32, lz - 2, cx + 2, 33, lz + 2, stoneB, 'ashlar');

  // 5. Pitched slate/clay shingle gable roof (y = 55..76)
  const roofPeakY = 74;
  const roofHalfZ = 14;
  for (let dx = -17; dx <= 17; dx += 1) {
    const adx = Math.abs(dx);
    const slopeY = roofPeakY - Math.round(adx * 1.1);
    const flareY = adx >= 13 ? 1 : 0;
    const baseY = slopeY + flareY;

    for (let dz = -roofHalfZ; dz <= roofHalfZ; dz += 1) {
      // Exposed timber rafter tails underneath every 4 voxels
      if (Math.abs(dz) % 5 === 0 && adx >= 10) {
        grid.set(cx + dx, baseY - 1, cz + dz, oakDark, 'timber');
      }
      // Solid roof sheathing under shingles
      grid.set(cx + dx, baseY, cz + dz, oakDark, 'timber');
      grid.set(cx + dx, baseY + 1, cz + dz, oakMid, 'timber');

      // Staggered slate/clay shingle courses
      const course = Math.floor(adx / 2);
      const stagger = course % 2 === 0 ? 0 : 1;
      const isClayRow = course === 0 || (adx >= 15);
      const tileCol = isClayRow ? clayAccent : ((Math.floor((dz + stagger) / 3) % 2 === 0) ? slateTileA : slateTileB);
      const isMossPatch = noise3(cx + dx, baseY + 2, cz + dz, 211) > 0.78 && adx > 2 && dz < 4;

      if (isMossPatch) {
        grid.set(cx + dx, baseY + 2, cz + dz, shadeColorHex(mossB, 0.9 + noise3(dx, dz, 2, 13) * 0.22), 'foliage');
      } else {
        grid.set(cx + dx, baseY + 2, cz + dz, shadeColorHex(tileCol, 0.88 + noise3(cx + dx, baseY, cz + dz, 97) * 0.24), 'tile');
      }
    }
  }

  // Timber gable infill triangles on +Z and -Z
  for (const gz of [cz - 8, cz + 8]) {
    for (let dx = -9; dx <= 9; dx += 1) {
      const top = roofPeakY - Math.round(Math.abs(dx) * 1.1);
      for (let y = 58; y <= top; y += 1) {
        grid.set(cx + dx, y, gz, shadeColorHex(oakLight, 0.9 + noise3(dx, y, gz, 13) * 0.16), 'timber');
      }
    }
  }

  // Carved ridge beam & brass finial caps along roof crest
  for (let dz = -roofHalfZ - 1; dz <= roofHalfZ + 1; dz += 1) {
    grid.box(cx - 1, roofPeakY + 2, cz + dz, cx + 1, roofPeakY + 3, cz + dz, shadeColorHex(clayAccent, 1.06), 'tile');
    if (Math.abs(dz) >= roofHalfZ) {
      grid.box(cx - 1, roofPeakY + 4, cz + dz, cx + 1, roofPeakY + 5, cz + dz, brassCol, 'brass');
    }
  }
  // Small moss tuft clinging to mid-ridge
  grid.box(cx - 1, roofPeakY + 4, cz - 3, cx + 1, roofPeakY + 4, cz + 2, shadeColorHex(mossB, 0.95), 'foliage');

  grid.pruneFloatingVoxels();

  const handle = buildCraftAssetHandle(id, grid, {
    lodLevel: ctx?.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
    aoStrength: 0.95,
    heightGroundShade: 0.12,
  });

  handle.entryId = id;
  handle.mountMode = mountMode;
  handle.lightSockets = lightSockets;
  handle.vfxAnchors = vfxAnchors;
  return handle;
}

export const build = buildVisual;
export const entry = Object.freeze({
  id,
  entryId,
  category,
  voxelSizeMeters,
  mountMode,
  lightSockets,
  vfxAnchors,
  buildVisual,
  build,
});

export default buildVisual;
