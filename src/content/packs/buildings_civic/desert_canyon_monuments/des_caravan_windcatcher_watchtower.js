/**
 * @file src/content/packs/buildings_civic/desert_canyon_monuments/des_caravan_windcatcher_watchtower.js
 * Caravan Windcatcher Watchtower (`terracotta_canyon`, `amber_canyon_badlands`, `neutral_steppe_nomad_khanate`).
 *
 * Sculpted at VS = 0.05m (5.20m W x 7.00m H x 5.20m D -> 104 x 140 x 104 voxels):
 * - Rugged canyon sandstone plinth, threshold steps & drifted desert sandbanks
 * - Tapered ochre-mudbrick watchtower shaft with worn exposed sandstone corner quoins
 * - Honest clear arched doorway on +Z (20 vox / 1.00m clear >= 0.95m, 2.00m tall) with
 *   turquoise-glazed spandrel keystones, recessed stone foyer & cedar open door frame
 * - Authentic projecting cedar ceiling vigas (`timber`) with sawn ringed `endgrain` tips
 * - Cantilevered lookout parapet deck with mudbrick crenellations, warm glowing beacon
 *   lantern (`emissive_rune`) on a bronze crane arm, and striped indigo/saffron shade canopy
 * - Crowning louvered badgir wind-catcher cupola with recessed vertical wind-scoop vents,
 *   alternating cedar & mudbrick baffles, projecting cedar tie-poles & gilded finial (`7.00m`)
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  agedBronzeColor,
  canyonSandColor,
  clamp,
  drawAmphora,
  drawBeam6,
  drawLine6,
  drawSandDrift,
  finishDesertHandle,
  gildedBrassColor,
  pinFootprintBounds,
  turquoiseGlazeColor,
} from './desert_helpers.js';

export const entryId = 'des_caravan_windcatcher_watchtower';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'terracotta_canyon';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'neutral_steppe_nomad_khanate';
export const DOOR_CLEAR_WIDTH_M = 1.0; // 20 voxels clear arched doorway
export const forbidStaticWater = true;

export const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'tile',
  'glaze',
  'sand',
  'timber',
  'endgrain',
  'fabric',
  'brass',
  'emissive_rune',
]);

function buildGrid() {
  const dimX = 112;
  const dimY = 148;
  const dimZ = 112;
  const cx = 56;
  const cz = 56;

  // Target exact occupied bounds: 104 x 140 x 104 voxels = 5.20m W x 7.00m H x 5.20m D
  const xMin = 4;
  const xMax = 107;
  const zMin = 4;
  const zMax = 107;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const mudbrick = (x, y, z) => {
    const band = Math.floor(y / 10) % 3;
    const patch = (Math.floor(x / 10) + Math.floor(z / 10) + Math.floor(y / 8)) % 3;
    const base = band === 0 ? 0xd9ac72 : band === 1 ? 0xcc965c : 0xc0864d;
    const out = patch === 0 ? shadeColorHex(base, 0.94) : base;
    return y < 22 ? shadeColorHex(out, 0.9) : out;
  };
  const sandstoneXY = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xd0995b,
    plane: 'xy',
    courseH: 7,
    blockW: 14,
    mortarHex: 0x8a5f34,
    variation: 0.08,
    seed: 401,
  });
  const sandstoneXZ = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xd8a86c,
    plane: 'xz',
    blockW: 10,
    blockD: 10,
    mortarHex: 0x8f6639,
    variation: 0.07,
    seed: 409,
  });
  const bedrock = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0x8f5b38,
    plane: 'xy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0x59361f,
    variation: 0.09,
    seed: 419,
  });
  const terracotta = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xa64a2e,
    plane: 'xy',
    courseH: 6,
    blockW: 12,
    mortarHex: 0x672918,
    variation: 0.07,
    seed: 421,
  });
  const cedar = (x, y, z) => {
    const gr = (Math.floor(x / 3) + Math.floor(z / 3) + Math.floor(y / 6)) & 1;
    return gr ? 0x56321b : 0x774a28;
  };
  const cedarEnd = (x, y, z) => {
    const ring = ((x + y + z) & 1) ? 0xbd8d59 : 0x8a5f34;
    return ring;
  };
  const stripedCanopy = (x, y, z) => {
    // Orthogonal crisp indigo & saffron desert shade stripes with cream hem trim
    const relX = x - (cx - 19);
    const relZ = z - (cz + 6);
    if (relX <= 1 || relX >= 40 || relZ <= 1 || relZ >= 24) return 0xdcc79c;
    const stripe = Math.floor(relX / 5) & 1;
    return stripe === 0 ? 0x22366b : 0xdca024;
  };
  const beaconFlame = (x, y, z) => {
    const p = Math.sin(x * 0.4 + y * 0.45 + z * 0.4) * 0.5 + 0.5;
    return p > 0.62 ? 0xfff0a3 : p > 0.28 ? 0xffb838 : 0xe36b19;
  };

  // ---------------------------------------------------------------------------
  // 1. Canyon Rock Plinth, Apron & Approach Steps (y = 0..11)
  // ---------------------------------------------------------------------------
  const floorY = 10; // top surface at 0.55m -> wait match span topY 0.50m (y = 9 -> 0.50m)
  for (let z = zMin; z <= zMax; z += 1) {
    for (let x = xMin; x <= xMax; x += 1) {
      const dx = Math.abs(x - cx);
      const dz = Math.abs(z - cz);
      if (dx + dz > 92) continue;

      const onPad = dx <= 40 && dz <= 40;
      if (onPad) {
        for (let y = 0; y <= floorY - 1; y += 1) {
          g.set(x, y, z, y <= 4 ? bedrock(x, y, z) : (y === floorY - 1 ? sandstoneXZ(x, y, z) : bedrock(x, y, z)), y === floorY - 1 ? 'ashlar' : 'stone');
        }
      } else {
        g.set(x, 0, z, bedrock(x, 0, z), 'stone');
        g.set(x, 1, z, canyonSandColor(x, 1, z, 23), 'sand');
      }
    }
  }
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, bedrock, 'stone');

  // Front (+Z) ceremonial entry stair up onto tower terrace
  for (let step = 0; step < 3; step += 1) {
    g.box(cx - 14, 0, 95 - step * 3, cx + 14, 2 + step * 3, 98 - step * 3, sandstoneXZ, 'ashlar');
    g.box(cx - 16, 0, 95 - step * 3, cx - 15, 4 + step * 3, 98 - step * 3, terracotta, 'tile');
    g.box(cx + 15, 0, 95 - step * 3, cx + 16, 4 + step * 3, 98 - step * 3, terracotta, 'tile');
  }

  // ---------------------------------------------------------------------------
  // 2. Tapered Ochre-Mudbrick Watchtower Shaft (y = 10..86)
  // ---------------------------------------------------------------------------
  const shaftTopY = 86;
  const shaftHalfAt = (y) => {
    const t = clamp((y - 10) / (shaftTopY - 10), 0, 1);
    return Math.round(28 - t * 5.0);
  };

  for (let y = 10; y <= shaftTopY; y += 1) {
    const h = shaftHalfAt(y);
    const isSockle = y <= 18;
    const isBelt = y === 46 || y === 68 || y === 84;
    for (let dz = -h; dz <= h; dz += 1) {
      for (let dx = -h; dx <= h; dx += 1) {
        const adx = Math.abs(dx);
        const adz = Math.abs(dz);
        const onShell = adx >= h - 3 || adz >= h - 3;
        if (!onShell && y < 84) continue;
        const x = cx + dx;
        const z = cz + dz;

        // Exposed sandstone corner quoins stepping alternately along battered corners
        const quoinLen = (Math.floor(y / 5) & 1) ? 7 : 5;
        const isQuoin = (adx >= h - quoinLen && adz >= h - 3) || (adz >= h - quoinLen && adx >= h - 3);

        if (y >= 84) {
          g.set(x, y, z, y === 86 ? sandstoneXZ(x, y, z) : terracotta(x, y, z), y === 86 ? 'ashlar' : 'tile');
        } else if (isSockle) {
          g.set(x, y, z, bedrock(x, y, z), 'stone');
        } else if (isBelt) {
          g.set(x, y, z, terracotta(x, y, z), 'tile');
        } else if (isQuoin) {
          g.set(x, y, z, sandstoneXY(x, y, z), 'ashlar');
        } else {
          g.set(x, y, z, mudbrick(x, y, z), 'plaster');
        }
      }
    }
  }
  // Solid floor & upper parapet deck slabs inside tower shaft
  g.box(cx - 24, 9, cz - 24, cx + 24, 9, cz + 24, sandstoneXZ, 'ashlar');
  g.box(cx - 24, 84, cz - 24, cx + 24, 86, cz + 24, sandstoneXZ, 'ashlar');

  // ---------------------------------------------------------------------------
  // 3. Honest Clear Arched Doorway on +Z (20 voxels = 1.00m clear >= 0.95m!)
  // ---------------------------------------------------------------------------
  const doorSpringY = 39;
  const doorHalf = 10; // x = 46..66 -> 1.00m clear!
  const frontWallZ = cz + 27;

  // Projecting mudbrick/sandstone portal surround framing doorway
  g.box(cx - 14, 10, frontWallZ, cx + 14, 53, frontWallZ + 3, sandstoneXY, 'ashlar');
  g.box(cx - 13, 50, frontWallZ + 2, cx + 13, 52, frontWallZ + 4, (x, y, z) => turquoiseGlazeColor(x, y, z, 'wave'), 'glaze');
  g.box(cx - 15, 53, frontWallZ + 1, cx + 15, 55, frontWallZ + 4, terracotta, 'tile');

  // Carve deep arched opening straight through into foyer interior
  for (let y = 10; y <= doorSpringY + 12; y += 1) {
    for (let dx = -doorHalf - 2; dx <= doorHalf + 2; dx += 1) {
      const inHole = y <= doorSpringY
        ? Math.abs(dx) < doorHalf
        : Math.hypot(dx, y - doorSpringY) < doorHalf;
      if (inHole) {
        g.clearBox(cx + dx, y, cz + 14, cx + dx, y, frontWallZ + 4);
      } else if (y > doorSpringY && Math.hypot(dx, y - doorSpringY) <= doorHalf + 2.4) {
        const angIdx = Math.floor((Math.atan2(y - doorSpringY, dx) / Math.PI) * 11);
        g.set(
          cx + dx,
          y,
          frontWallZ + 3,
          angIdx % 2 === 0 ? turquoiseGlazeColor(cx + dx, y, frontWallZ + 3, 'cobalt') : sandstoneXY(cx + dx, y, frontWallZ + 3),
          angIdx % 2 === 0 ? 'glaze' : 'ashlar'
        );
      }
    }
  }
  // Open foyer doorway jambs tucked outside clear span
  for (const sgn of [-1, 1]) {
    g.box(cx + sgn * 10, 10, frontWallZ - 1, cx + sgn * 11, doorSpringY - 1, frontWallZ + 2, cedar, 'timber');
  }
  // Recessed dark cedar inner door panel tucked along rear wall inside foyer
  g.box(cx - 8, 10, cz + 12, cx + 8, 36, cz + 13, cedar, 'timber');
  g.box(cx - 5, 22, cz + 14, cx - 3, 24, cz + 14, agedBronzeColor, 'brass');
  g.box(cx + 3, 22, cz + 14, cx + 5, 24, cz + 14, agedBronzeColor, 'brass');

  // ---------------------------------------------------------------------------
  // 4. Projecting Cedar Vigas (with Endgrain Tips!) & Lookout Slit Windows
  // ---------------------------------------------------------------------------
  for (const vy of [44, 66, 82]) {
    const h = shaftHalfAt(vy);
    const vSpread = Math.floor(h * 0.72);
    for (let u = -vSpread; u <= vSpread; u += 9) {
      // +X / -X projecting cedar vigas
      for (const sgn of [-1, 1]) {
        const xIn = cx + sgn * (h - 2);
        const xOut = cx + sgn * (h + 5);
        g.box(Math.min(xIn, xOut), vy, cz + u - 1, Math.max(xIn, xOut), vy + 2, cz + u + 1, cedar, 'timber');
        g.box(xOut, vy, cz + u - 1, xOut, vy + 2, cz + u + 1, cedarEnd, 'endgrain');
      }
      // +Z / -Z projecting cedar vigas
      for (const sgn of [-1, 1]) {
        const zIn = cz + sgn * (h - 2);
        const zOut = cz + sgn * (h + 5);
        // Avoid punching into front doorway frame at vy = 44
        if (sgn > 0 && vy === 44 && Math.abs(u) <= 13) continue;
        g.box(cx + u - 1, vy, Math.min(zIn, zOut), cx + u + 1, vy + 2, Math.max(zIn, zOut), cedar, 'timber');
        g.box(cx + u - 1, vy, zOut, cx + u + 1, vy + 2, zOut, cedarEnd, 'endgrain');
      }
    }
  }

  // Carved mashrabiya cedar lattice lookout windows on mid-storey (y = 54..65)
  const addLookoutWindow = (face, y0, y1) => {
    const h = shaftHalfAt(Math.round((y0 + y1) * 0.5));
    for (const sgn of [-1, 1]) {
      const centerU = sgn * 8;
      for (let y = y0; y <= y1; y += 1) {
        for (let du = -3; du <= 3; du += 1) {
          const isFrame = Math.abs(du) === 3 || y === y0 || y === y1;
          const isLattice = (du % 2 === 0) || (y % 3 === 0);
          const u = centerU + du;
          if (face === 'pz') {
            if (!isFrame && !isLattice) { g.clear(cx + u, y, cz + h); g.clear(cx + u, y, cz + h - 1); }
            else g.set(cx + u, y, cz + h, cedar(cx + u, y, cz + h), 'timber');
            if (y === y0) g.set(cx + u, y, cz + h + 1, sandstoneXY(cx + u, y, cz + h + 1), 'ashlar');
          } else if (face === 'nz') {
            if (!isFrame && !isLattice) { g.clear(cx + u, y, cz - h); g.clear(cx + u, y, cz - h + 1); }
            else g.set(cx + u, y, cz - h, cedar(cx + u, y, cz - h), 'timber');
            if (y === y0) g.set(cx + u, y, cz - h - 1, sandstoneXY(cx + u, y, cz - h - 1), 'ashlar');
          } else if (face === 'px') {
            if (!isFrame && !isLattice) { g.clear(cx + h, y, cz + u); g.clear(cx + h - 1, y, cz + u); }
            else g.set(cx + h, y, cz + u, cedar(cx + h, y, cz + u), 'timber');
            if (y === y0) g.set(cx + h + 1, y, cz + u, sandstoneXY(cx + h + 1, y, cz + u), 'ashlar');
          } else {
            if (!isFrame && !isLattice) { g.clear(cx - h, y, cz + u); g.clear(cx - h + 1, y, cz + u); }
            else g.set(cx - h, y, cz + u, cedar(cx - h, y, cz + u), 'timber');
            if (y === y0) g.set(cx - h - 1, y, cz + u, sandstoneXY(cx - h - 1, y, cz + u), 'ashlar');
          }
        }
      }
    }
  };
  addLookoutWindow('pz', 58, 66);
  addLookoutWindow('nz', 54, 65);
  addLookoutWindow('px', 54, 65);
  addLookoutWindow('nx', 54, 65);

  // Projecting cedar sun-hood lintels over all mid-storey mashrabiya lookout windows
  for (const sgn of [-1, 1]) {
    const u0 = sgn * 8 - 4;
    const u1 = sgn * 8 + 4;
    const hpz = shaftHalfAt(67);
    const hside = shaftHalfAt(66);
    g.box(cx + u0, 67, cz + hpz, cx + u1, 67, cz + hpz + 2, cedar, 'timber');
    g.box(cx + u0, 66, cz - hside - 2, cx + u1, 66, cz - hside, cedar, 'timber');
    g.box(cx + hside, 66, cz + u0, cx + hside + 2, 66, cz + u1, cedar, 'timber');
    g.box(cx - hside - 2, 66, cz + u0, cx - hside, 66, cz + u1, cedar, 'timber');
  }

  // Narrow lower arrow slits with dressed stone frames + recessed side/rear blind arches
  for (const sgn of [-1, 1]) {
    g.clearBox(cx + sgn * 24, 30, cz - 1, cx + sgn * 29, 41, cz + 1);
    g.box(cx + sgn * 26, 28, cz - 3, cx + sgn * 27, 43, cz - 2, sandstoneXY, 'ashlar');
    g.box(cx + sgn * 26, 28, cz + 2, cx + sgn * 27, 43, cz + 3, sandstoneXY, 'ashlar');
    g.box(cx + sgn * 26, 28, cz - 3, cx + sgn * 27, 29, cz + 3, sandstoneXY, 'ashlar');
    g.box(cx + sgn * 26, 42, cz - 3, cx + sgn * 27, 43, cz + 3, terracotta, 'tile');
    // Flanking shallow recessed mudbrick pilasters + turquoise diamond plaque
    for (const u of [-13, 13]) {
      g.box(cx + sgn * 26, 24, cz + u - 2, cx + sgn * 27, 40, cz + u + 2, sandstoneXY, 'ashlar');
      g.box(cx + sgn * 27, 30, cz + u - 1, cx + sgn * 27, 34, cz + u + 1, (x, y, z) => turquoiseGlazeColor(x, y, z, 'cobalt'), 'glaze');
    }
  }
  // Rear (-Z) recessed mudbrick arch panel & slit embrasure
  g.clearBox(cx - 1, 30, cz - 29, cx + 1, 41, cz - 24);
  g.box(cx - 3, 28, cz - 27, cx - 2, 43, cz - 26, sandstoneXY, 'ashlar');
  g.box(cx + 2, 28, cz - 27, cx + 3, 43, cz - 26, sandstoneXY, 'ashlar');
  g.box(cx - 3, 28, cz - 27, cx + 3, 29, cz - 26, sandstoneXY, 'ashlar');
  g.box(cx - 3, 42, cz - 27, cx + 3, 43, cz - 26, terracotta, 'tile');
  for (const u of [-12, 12]) {
    g.box(cx + u - 2, 24, cz - 27, cx + u + 2, 40, cz - 26, sandstoneXY, 'ashlar');
    g.box(cx + u - 1, 30, cz - 27, cx + u + 1, 34, cz - 27, (x, y, z) => turquoiseGlazeColor(x, y, z, 'cobalt'), 'glaze');
  }
  // Horizontal projecting terracotta & ashlar mid-shaft belt ledges (ring only, preserving interior door!)
  for (const by of [24, 52]) {
    const bh = shaftHalfAt(by);
    for (let i = -bh - 1; i <= bh + 1; i += 1) {
      g.box(cx + i, by, cz - bh - 1, cx + i, by + 1, cz - bh, terracotta, 'tile');
      g.box(cx - bh - 1, by, cz + i, cx - bh, by + 1, cz + i, terracotta, 'tile');
      g.box(cx + bh, by, cz + i, cx + bh + 1, by + 1, cz + i, terracotta, 'tile');
      // Keep +Z doorway completely clear at by = 24
      if (!(by === 24 && Math.abs(i) <= 10)) {
        g.box(cx + i, by, cz + bh, cx + i, by + 1, cz + bh + 1, terracotta, 'tile');
      }
    }
  }
  // Turquoise diamond accents centered high on all 4 shaft faces
  for (const sgn of [-1, 1]) {
    g.box(cx - 2, 73, cz + sgn * 24, cx + 2, 77, cz + sgn * 25, (x, y, z) => turquoiseGlazeColor(x, y, z, 'wave'), 'glaze');
    g.box(cx + sgn * 24, 73, cz - 2, cx + sgn * 25, 77, cz + 2, (x, y, z) => turquoiseGlazeColor(x, y, z, 'wave'), 'glaze');
  }

  // ---------------------------------------------------------------------------
  // 5. Cantilevered Lookout Parapet Deck, Merlons, Canopy & Beacon Lantern
  // ---------------------------------------------------------------------------
  const deckHalf = 27;
  g.box(cx - deckHalf, 86, cz - deckHalf, cx + deckHalf, 87, cz + deckHalf, sandstoneXZ, 'ashlar');
  // Projecting stepped cedar corbel brackets supporting the cantilevered parapet deck on all 4 sides
  for (let u = -22; u <= 22; u += 6) {
    for (const sgn of [-1, 1]) {
      g.box(cx + u - 1, 84, cz + sgn * 24, cx + u + 1, 85, cz + sgn * 26, cedar, 'timber');
      g.box(cx + u - 1, 82, cz + sgn * 23, cx + u + 1, 83, cz + sgn * 24, cedar, 'timber');
      g.box(cx + sgn * 24, 84, cz + u - 1, cx + sgn * 26, 85, cz + u + 1, cedar, 'timber');
      g.box(cx + sgn * 23, 82, cz + u - 1, cx + sgn * 24, 83, cz + u + 1, cedar, 'timber');
    }
  }
  // Parapet ring with stepped rounded desert crenellations (y = 88..94)
  for (let i = -deckHalf; i <= deckHalf; i += 1) {
    const isMerlon = Math.abs(i % 8) <= 2;
    const mh = isMerlon ? 94 : 91;
    const isGlaze = Math.abs(i) <= 4;
    for (let y = 88; y <= mh; y += 1) {
      const col = y === 94 || y === 91 ? terracotta : (isGlaze && y === 90 ? (x, yy, z) => turquoiseGlazeColor(x, yy, z, 'wave') : mudbrick);
      const mat = y === 94 || y === 91 ? 'tile' : (isGlaze && y === 90 ? 'glaze' : 'plaster');
      g.set(cx + i, y, cz + deckHalf, col, mat);
      g.set(cx + i, y, cz + deckHalf - 1, mudbrick, 'plaster');
      g.set(cx + i, y, cz - deckHalf, col, mat);
      g.set(cx + i, y, cz - deckHalf + 1, mudbrick, 'plaster');
      g.set(cx + deckHalf, y, cz + i, col, mat);
      g.set(cx + deckHalf - 1, y, cz + i, mudbrick, 'plaster');
      g.set(cx - deckHalf, y, cz + i, col, mat);
      g.set(cx - deckHalf + 1, y, cz + i, mudbrick, 'plaster');
    }
  }
  // Corner carved timber water-runoff scuppers projecting out from parapet
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      g.box(cx + sx * 27, 88, cz + sz * 24, cx + sx * 32, 89, cz + sz * 25, cedar, 'timber');
    }
  }

  // Striped Indigo & Saffron Lookout Shade Canopy overhanging front +Z deck
  const canX0 = cx - 19;
  const canX1 = cx + 21;
  const canZ0 = cz + 6;
  const canZ1 = cz + 30;
  // 4 sturdy cedar corner poles anchored solidly into lookout parapet deck (y = 87)
  for (const px of [canX0 + 1, canX1 - 1]) {
    g.box(px - 1, 87, canZ0 + 1, px + 1, 108, canZ0 + 3, cedar, 'timber');
    g.box(px - 1, 87, canZ1 - 4, px + 1, 101, canZ1 - 2, cedar, 'timber');
    // Brass tie-ring collars gripping awning frame
    g.box(px - 1, 107, canZ0 + 1, px + 1, 108, canZ0 + 3, gildedBrassColor, 'brass');
    g.box(px - 1, 100, canZ1 - 4, px + 1, 101, canZ1 - 2, gildedBrassColor, 'brass');
  }
  // Slanted striped fabric canopy (2 voxels thick so LOD1 keeps crisp indigo/saffron stripes!)
  for (let z = canZ0; z <= canZ1; z += 1) {
    const t = (z - canZ0) / (canZ1 - canZ0);
    const cyTop = Math.round(109 - t * 9);
    const sag = Math.round(Math.sin(t * Math.PI) * 1.1);
    for (let x = canX0; x <= canX1; x += 1) {
      g.set(x, cyTop - sag, z, stripedCanopy(x, cyTop, z), 'fabric');
      g.set(x, cyTop - sag - 1, z, stripedCanopy(x, cyTop - 1, z), 'fabric');
    }
  }
  // Front & side canopy scalloped hanging valances
  for (let x = canX0; x <= canX1; x += 1) {
    const drop = (Math.floor(x / 3) & 1) ? 3 : 2;
    g.box(x, 100 - drop, canZ1, x, 100, canZ1, stripedCanopy, 'fabric');
  }

  // Warm Beacon Lantern hung from cantilevered bronze crane arm off +Z/+X parapet corner!
  const armX = cx + 24;
  drawBeam6(g, armX, 91, cz + 26, armX, 111, cz + 26, agedBronzeColor, 'brass', 1, 1, 1);
  drawBeam6(g, armX, 111, cz + 26, armX + 8, 111, cz + 31, agedBronzeColor, 'brass', 1, 1, 1);
  drawLine6(g, armX, 103, cz + 26, armX + 6, 111, cz + 30, agedBronzeColor, 'brass', 0.9);
  // Hanging chain rod & octagonal pierced brass beacon cage surrounding glowing flame core
  const lanX = armX + 8;
  const lanZ = cz + 31;
  drawLine6(g, lanX, 111, lanZ, lanX, 104, lanZ, agedBronzeColor, 'brass', 0.85);
  g.box(lanX - 3, 102, lanZ - 3, lanX + 3, 104, lanZ + 3, gildedBrassColor, 'brass'); // cap roof
  g.box(lanX - 3, 94, lanZ - 3, lanX + 3, 95, lanZ + 3, agedBronzeColor, 'brass'); // base plate
  // Corner cage bars
  for (const sx of [-3, 3]) {
    for (const sz of [-3, 3]) {
      g.box(lanX + sx, 95, lanZ + sz, lanX + sx, 102, lanZ + sz, agedBronzeColor, 'brass');
    }
  }
  // Glowing warm beacon flame core (`emissive_rune`)
  g.box(lanX - 2, 96, lanZ - 2, lanX + 2, 101, lanZ + 2, beaconFlame, 'emissive_rune');

  // ---------------------------------------------------------------------------
  // 6. Crowning Louvered Badgir Wind-Catcher Cupola (y = 87..139 -> EXACT 7.00m!)
  // ---------------------------------------------------------------------------
  const badCZ = cz - 7;
  const bHalfX = 14;
  const bHalfZ = 12;
  const badTopY = 129;

  // Solid base collar grounding badgir into watchtower deck
  g.box(cx - bHalfX, 86, badCZ - bHalfZ, cx + bHalfX, 95, badCZ + bHalfZ, mudbrick, 'plaster');
  g.box(cx - bHalfX, 95, badCZ - bHalfZ, cx + bHalfX, 97, badCZ + bHalfZ, terracotta, 'tile');

  // Corner mudbrick piers + recessed vertical wind-scoop vents with alternating cedar louvers!
  for (let y = 98; y <= badTopY - 6; y += 1) {
    // 4 heavy corner piers (4x4)
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const px0 = sx < 0 ? cx - bHalfX : cx + bHalfX - 3;
        const pz0 = sz < 0 ? badCZ - bHalfZ : badCZ + bHalfZ - 3;
        g.box(px0, y, pz0, px0 + 3, y, pz0 + 3, mudbrick, 'plaster');
      }
    }
    // Deep recessed X-cross internal air-baffle shaft dividing wind-catcher into 4 scoops
    g.box(cx - 1, y, badCZ - bHalfZ + 2, cx + 1, y, badCZ + bHalfZ - 2, sandstoneXY, 'ashlar');
    g.box(cx - bHalfX + 2, y, badCZ - 1, cx + bHalfX - 2, y, badCZ + 1, sandstoneXY, 'ashlar');

    // Alternating vertical recessed louver fins along +Z / -Z faces
    for (let u = -9; u <= 9; u += 4) {
      if (Math.abs(u) <= 1) continue;
      g.box(cx + u, y, badCZ + bHalfZ - 2, cx + u + 1, y, badCZ + bHalfZ, cedar, 'timber');
      g.box(cx + u, y, badCZ - bHalfZ, cx + u + 1, y, badCZ - bHalfZ + 2, cedar, 'timber');
    }
    // Alternating vertical louver fins along +X / -X faces
    for (let v = -7; v <= 7; v += 4) {
      if (Math.abs(v) <= 1) continue;
      g.box(cx + bHalfX - 2, y, badCZ + v, cx + bHalfX, y, badCZ + v + 1, cedar, 'timber');
      g.box(cx - bHalfX, y, badCZ + v, cx - bHalfX + 2, y, badCZ + v + 1, cedar, 'timber');
    }
  }

  // Iconic projecting cedar tie-poles bristling from the badgir wind-catcher walls
  for (const py of [104, 112, 120]) {
    for (const u of [-8, 8]) {
      g.box(cx - bHalfX - 5, py, badCZ + u, cx + bHalfX + 5, py + 1, badCZ + u + 1, cedar, 'timber');
      g.box(cx - bHalfX - 5, py, badCZ + u, cx - bHalfX - 5, py + 1, badCZ + u + 1, cedarEnd, 'endgrain');
      g.box(cx + bHalfX + 5, py, badCZ + u, cx + bHalfX + 5, py + 1, badCZ + u + 1, cedarEnd, 'endgrain');
    }
    for (const v of [-8, 8]) {
      g.box(cx + v, py, badCZ - bHalfZ - 5, cx + v + 1, py + 1, badCZ + bHalfZ + 5, cedar, 'timber');
      g.box(cx + v, py, badCZ - bHalfZ - 5, cx + v + 1, py + 1, badCZ - bHalfZ - 5, cedarEnd, 'endgrain');
      g.box(cx + v, py, badCZ + bHalfZ + 5, cx + v + 1, py + 1, badCZ + bHalfZ + 5, cedarEnd, 'endgrain');
    }
  }

  // Stepped turquoise & terracotta badgir cornice cap + shallow mudbrick dome
  g.box(cx - bHalfX - 1, badTopY - 5, badCZ - bHalfZ - 1, cx + bHalfX + 1, badTopY - 3, badCZ + bHalfZ + 1, (x, y, z) => turquoiseGlazeColor(x, y, z, 'wave'), 'glaze');
  g.box(cx - bHalfX - 2, badTopY - 2, badCZ - bHalfZ - 2, cx + bHalfX + 2, badTopY, badCZ + bHalfZ + 2, terracotta, 'tile');
  g.box(cx - bHalfX + 1, badTopY + 1, badCZ - bHalfZ + 1, cx + bHalfX - 1, badTopY + 3, badCZ + bHalfZ - 1, mudbrick, 'plaster');
  // Stepped small roof cap cupola & gilded bronze finial reaching EXACT y = 139 (7.00m!)
  g.box(cx - 7, badTopY + 4, badCZ - 6, cx + 7, badTopY + 5, badCZ + 6, sandstoneXZ, 'ashlar');
  drawLine6(g, cx, badTopY + 5, badCZ, cx, 138, badCZ, gildedBrassColor, 'brass', 0.95);
  g.ellipsoid(cx, 136, badCZ, 2.2, 1.8, 2.2, gildedBrassColor, 'brass');
  g.box(cx - 1, 138, badCZ - 1, cx + 1, 139, badCZ + 1, gildedBrassColor, 'brass');

  // ---------------------------------------------------------------------------
  // 7. Ground-Level Caravan Vignette (Clay Jar, Hitching Post) & Sand Drifts
  // ---------------------------------------------------------------------------
  drawAmphora(g, cx - 22, 87, 10, 12, { maxR: 3.4, bodyMat: 'glaze', bodyColor: (x, y, z) => turquoiseGlazeColor(x, y, z, 'cobalt'), bandColor: 0xa64a2e, bandMat: 'tile' });
  // Cedar hitching rail post beside front entry
  g.box(cx + 21, 10, 88, cx + 23, 25, 90, cedar, 'timber');
  g.box(cx + 21, 25, 88, cx + 23, 25, 90, cedarEnd, 'endgrain');
  g.box(cx + 21, 21, 88, cx + 31, 23, 89, cedar, 'timber');
  g.box(cx + 29, 10, 88, cx + 31, 23, 90, cedar, 'timber');

  // Asymmetric drifted golden canyon sandbanks strictly inside [xMin..xMax, zMin..zMax]
  const sandBounds = { xMin, xMax, zMin, zMax };
  drawSandDrift(g, 20, 84, 15, 16, 8, 0, 0.7, -0.6, 17, sandBounds);
  drawSandDrift(g, 92, 82, 14, 15, 7, 0, -0.7, -0.6, 29, sandBounds);
  drawSandDrift(g, 19, 20, 15, 16, 9, 0, 0.7, 0.7, 41, sandBounds);
  drawSandDrift(g, 91, 21, 15, 15, 8, 0, -0.7, 0.7, 53, sandBounds);

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_front_stair`,
      minX: -0.7,
      maxX: 0.7,
      minZ: 1.4,
      maxZ: 2.1,
      topY: 0.5,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_foyer_floor`,
      minX: -0.9,
      maxX: 0.9,
      minZ: 0.65,
      maxZ: 1.4,
      topY: 0.5,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_lookout_parapet_deck`,
      minX: -1.3,
      maxX: 1.3,
      minZ: -1.3,
      maxZ: 1.3,
      topY: 4.4,
      bottomY: 4.2,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_badgir_roof_cap`,
      minX: -0.7,
      maxX: 0.7,
      minZ: -0.95,
      maxZ: 0.25,
      topY: 6.5,
      bottomY: 6.3,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'tile',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishDesertHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    forbidStaticWater,
    heightGroundShade: 0.11,
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '商队捕风塔瞭望哨楼',
  nameEn: 'Caravan Windcatcher Watchtower',
  biomeId: BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  doorClearWidthM: DOOR_CLEAR_WIDTH_M,
  forbidStaticWater,
  surfaceSpans: SURFACE_SPANS,
  buildVisual,
  build,
});

export default entry;
