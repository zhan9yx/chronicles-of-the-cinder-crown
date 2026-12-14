/**
 * @file src/content/packs/cultures/neutral_mistfen_apothecary_coven/mistfenVoxelMesher.js
 * Lazy micro-voxel greedy geometry builder, 6-neighborhood BFS zero-floating-voxel verifier,
 * and ResourceScope deterministic disposal for all 12 Mistfen Apothecary Coven cultural assets.
 */

import { MISTFEN_PALETTE, MISTFEN_SHARED_MATERIALS } from './mistfenCultureSpecs.js';

const BUILDING_FOUNDATION_MIN_Y = -2.4;
const BUILDING_FOUNDATION_MIN_IY = -10;

const PART_A = 1;
const PART_B = 2;
const PART_C = 3;
const PART_ROOF = 4;

const PROSPERITY_FACTORS = Object.freeze({
  ruined: 0.76,
  weathered: 0.9,
  flourishing: 1.0,
  prosperous: 1.06,
});

function shadeHex(hex, factor) {
  if (Math.abs(factor - 1) < 1e-4) return hex >>> 0;
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 0xff) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 0xff) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 0xff) * factor)));
  return ((r << 16) | (g << 8) | b) >>> 0;
}

function blendHex(hexA, hexB, weightB) {
  const wA = 1 - weightB;
  const r = Math.min(
    255,
    Math.max(0, Math.round(((hexA >> 16) & 0xff) * wA + ((hexB >> 16) & 0xff) * weightB))
  );
  const g = Math.min(
    255,
    Math.max(0, Math.round(((hexA >> 8) & 0xff) * wA + ((hexB >> 8) & 0xff) * weightB))
  );
  const b = Math.min(
    255,
    Math.max(0, Math.round((hexA & 0xff) * wA + (hexB & 0xff) * weightB))
  );
  return ((r << 16) | (g << 8) | b) >>> 0;
}

function hexToRgbNormalized(hex) {
  return [
    ((hex >> 16) & 0xff) / 255,
    ((hex >> 8) & 0xff) / 255,
    (hex & 0xff) / 255,
  ];
}

class MicroVoxelGrid {
  constructor(minX, maxX, minY, maxY, minZ, maxZ) {
    this.minX = minX;
    this.maxX = maxX;
    this.minY = minY;
    this.maxY = maxY;
    this.minZ = minZ;
    this.maxZ = maxZ;
    this.sizeX = maxX - minX + 1;
    this.sizeY = maxY - minY + 1;
    this.sizeZ = maxZ - minZ + 1;
    const total = this.sizeX * this.sizeY * this.sizeZ;
    this.parts = new Uint8Array(total);
    this.colors = new Uint32Array(total);
  }

  inBounds(ix, iy, iz) {
    return (
      ix >= this.minX &&
      ix <= this.maxX &&
      iy >= this.minY &&
      iy <= this.maxY &&
      iz >= this.minZ &&
      iz <= this.maxZ
    );
  }

  index(ix, iy, iz) {
    return (
      ((iy - this.minY) * this.sizeZ + (iz - this.minZ)) * this.sizeX +
      (ix - this.minX)
    );
  }

  set(ix, iy, iz, part, colorHex) {
    if (!this.inBounds(ix, iy, iz)) return;
    const idx = this.index(ix, iy, iz);
    this.parts[idx] = part;
    this.colors[idx] = colorHex >>> 0;
  }

  getPart(ix, iy, iz) {
    if (!this.inBounds(ix, iy, iz)) return 0;
    return this.parts[this.index(ix, iy, iz)];
  }

  fillBox(ix0, iy0, iz0, ix1, iy1, iz1, part, colorHex) {
    const x0 = Math.max(this.minX, Math.min(ix0, ix1));
    const x1 = Math.min(this.maxX, Math.max(ix0, ix1));
    const y0 = Math.max(this.minY, Math.min(iy0, iy1));
    const y1 = Math.min(this.maxY, Math.max(iy0, iy1));
    const z0 = Math.max(this.minZ, Math.min(iz0, iz1));
    const z1 = Math.min(this.maxZ, Math.max(iz0, iz1));
    const c = colorHex >>> 0;
    for (let iy = y0; iy <= y1; iy += 1) {
      for (let iz = z0; iz <= z1; iz += 1) {
        for (let ix = x0; ix <= x1; ix += 1) {
          const idx = this.index(ix, iy, iz);
          this.parts[idx] = part;
          this.colors[idx] = c;
        }
      }
    }
  }

  carveBox(ix0, iy0, iz0, ix1, iy1, iz1) {
    const x0 = Math.max(this.minX, Math.min(ix0, ix1));
    const x1 = Math.min(this.maxX, Math.max(ix0, ix1));
    const y0 = Math.max(this.minY, Math.min(iy0, iy1));
    const y1 = Math.min(this.maxY, Math.max(iy0, iy1));
    const z0 = Math.max(this.minZ, Math.min(iz0, iz1));
    const z1 = Math.min(this.maxZ, Math.max(iz0, iz1));
    for (let iy = y0; iy <= y1; iy += 1) {
      for (let iz = z0; iz <= z1; iz += 1) {
        for (let ix = x0; ix <= x1; ix += 1) {
          const idx = this.index(ix, iy, iz);
          this.parts[idx] = 0;
          this.colors[idx] = 0;
        }
      }
    }
  }
}

const SCULPT_VOXEL_ENVELOPES = Object.freeze({
  stilted_apothecary_hall: Object.freeze({
    minX: -19, maxX: 19, minY: BUILDING_FOUNDATION_MIN_IY, maxY: 31, minZ: -15, maxZ: 15,
    submergedMinY: BUILDING_FOUNDATION_MIN_Y,
  }),
  indigo_dyeworks_pavilion: Object.freeze({
    minX: -19, maxX: 19, minY: BUILDING_FOUNDATION_MIN_IY, maxY: 20, minZ: -14, maxZ: 13,
    submergedMinY: BUILDING_FOUNDATION_MIN_Y,
  }),
  dye_vat_workbench: Object.freeze({
    minX: -14, maxX: 13, minY: 0, maxY: 25, minZ: -14, maxZ: 13,
  }),
  bamboo_censer_screen: Object.freeze({
    minX: -14, maxX: 13, minY: 0, maxY: 34, minZ: -6, maxZ: 5,
  }),
  indigo_batik_robe: Object.freeze({
    minX: -11, maxX: 10, minY: 0, maxY: 27, minZ: -5, maxZ: 4,
  }),
  reed_rain_cape: Object.freeze({
    minX: -11, maxX: 10, minY: 0, maxY: 29, minZ: -6, maxZ: 5,
  }),
  bamboo_herb_sickle_staff: Object.freeze({
    minX: -6, maxX: 5, minY: 0, maxY: 74, minZ: -3, maxZ: 2,
  }),
  gourd_hulusi_flute: Object.freeze({
    minX: -4, maxX: 3, minY: 0, maxY: 27, minZ: -3, maxZ: 2,
  }),
  black_pottery_turtle_broth: Object.freeze({
    minX: -7, maxX: 6, minY: 0, maxY: 13, minZ: -7, maxZ: 6,
  }),
  bamboo_tube_lotus_rice: Object.freeze({
    minX: -9, maxX: 8, minY: 0, maxY: 9, minZ: -5, maxZ: 4,
  }),
  ghost_orchid_indigo_flora: Object.freeze({
    minX: -10, maxX: 9, minY: 0, maxY: 19, minZ: -10, maxZ: 9,
  }),
  celadon_bezoar_gourd: Object.freeze({
    minX: -5, maxX: 4, minY: 0, maxY: 15, minZ: -5, maxZ: 4,
  }),
});

/**
 * Computes exact AabbBounds in meters for each of the 12 Mistfen cultural assets.
 */
export function computeMistfenAssetBounds(spec) {
  const env = SCULPT_VOXEL_ENVELOPES[spec.sculptKind];
  const v = spec.voxelSizeMeters;
  const minY = env.submergedMinY !== undefined ? env.submergedMinY : 0;
  const round4 = (n) => Math.round(n * 10000) / 10000;
  return Object.freeze({
    min: Object.freeze({
      x: round4(env.minX * v),
      y: minY,
      z: round4(env.minZ * v),
    }),
    max: Object.freeze({
      x: round4((env.maxX + 1) * v),
      y: round4((env.maxY + 1) * v),
      z: round4((env.maxZ + 1) * v),
    }),
  });
}

/**
 * Stamps one of the 12 Mistfen cultural assets into a micro-voxel 3D grid.
 */
export function stampMistfenVoxelGrid(spec, options = {}) {
  const env = SCULPT_VOXEL_ENVELOPES[spec.sculptKind];
  const grid = new MicroVoxelGrid(env.minX, env.maxX, env.minY, env.maxY, env.minZ, env.maxZ);
  const factor = PROSPERITY_FACTORS[options.prosperityState] || 1.0;
  const P = {};
  for (const [k, hex] of Object.entries(MISTFEN_PALETTE)) {
    P[k] = shadeHex(hex, factor);
  }

  switch (spec.sculptKind) {
    case 'stilted_apothecary_hall': {
      // 1. -2.4m mossy bluestone stilted foundation & recessed ground plinth (-16..15, -13..12)
      grid.fillBox(-16, BUILDING_FOUNDATION_MIN_IY, -13, 15, -5, 12, PART_A, P.mossyBluestoneDark);
      grid.fillBox(-16, -4, -13, 15, -1, 12, PART_A, P.mossyBluestoneLight);
      // Corner mossy stilt buttresses
      for (const [bx0, bz0, bx1, bz1] of [
        [-17, -14, -16, -13],
        [15, -14, 16, -13],
        [-17, 12, -16, 13],
        [15, 12, 16, 13],
      ]) {
        grid.fillBox(bx0, BUILDING_FOUNDATION_MIN_IY, bz0, bx1, -1, bz1, PART_A, P.swampMossGreen);
      }
      // Checkerboard bitter-bamboo & bluestone ground clinic floor (iy = -1)
      for (let iz = -12; iz <= 11; iz += 1) {
        const tz = Math.floor((iz + 12) / 6);
        for (let ix = -15; ix <= 14; ix += 1) {
          const tx = Math.floor((ix + 15) / 6);
          grid.set(ix, -1, iz, PART_B, ((tx + tz) & 1) === 0 ? P.bitterBambooCulm : P.bitterBambooAged);
        }
      }
      // Ground story damp-proof bluestone dwarf wall (iy = 0..3) + lime-plaster & bamboo frame (iy = 4..12)
      for (let iy = 0; iy <= 12; iy += 1) {
        const hex = iy <= 3 ? P.mossyBluestoneLight : iy === 12 ? P.bitterBambooAged : P.plasterLimeWarm;
        const part = iy === 12 ? PART_B : PART_A;
        grid.fillBox(-16, iy, 12, 15, iy, 12, part, hex);
        grid.fillBox(-16, iy, -13, 15, iy, -13, part, hex);
        grid.fillBox(-16, iy, -13, -16, iy, 12, part, hex);
        grid.fillBox(15, iy, -13, 15, iy, 12, part, hex);
      }
      // Front doorway (-3..2 => 6 voxels = 1.50m clear width, iy = 0..9 => 2.50m clear height)
      grid.carveBox(-3, 0, 12, 2, 9, 12);
      grid.fillBox(-4, 0, 12, -4, 10, 12, PART_B, P.bitterBambooAged);
      grid.fillBox(3, 0, 12, 3, 10, 12, PART_B, P.bitterBambooAged);
      grid.fillBox(-4, 10, 12, 3, 10, 12, PART_B, P.bitterBambooAged);
      grid.fillBox(-3, BUILDING_FOUNDATION_MIN_IY, 13, 2, -1, 13, PART_A, P.mossyBluestoneLight);

      // Interior herbal consultation / decoction room partition wall (iz = -2)
      grid.fillBox(-15, 0, -2, 14, 12, -2, PART_B, P.bitterBambooCulm);
      grid.carveBox(-3, 0, -2, 2, 8, -2);

      // External east bitter-bamboo stair bay (ix = 16..18, iz = -5..4) grounded down to -2.4m
      grid.fillBox(16, BUILDING_FOUNDATION_MIN_IY, -5, 18, -1, 4, PART_A, P.mossyBluestoneDark);
      for (let s = 0; s < 10; s += 1) {
        const iz = 4 - s;
        const topIy = Math.min(12, Math.round(((s + 1) * 12) / 10));
        grid.fillBox(16, 0, iz, 18, topIy, iz, PART_B, P.bitterBambooAged);
      }
      // Side doorway from external stair landing into 2nd story gallery
      // 2. Jettied cantilevered upper bitter-bamboo gallery (ix = -18..17, iz = -14..14, iy = 13..24)
      grid.fillBox(-18, 13, -14, 17, 13, 14, PART_B, P.bitterBambooAged);
      for (let iy = 14; iy <= 24; iy += 1) {
        const isRailOrBeam = iy === 14 || iy === 24;
        const hex = isRailOrBeam ? P.bitterBambooAged : P.bitterBambooCulm;
        grid.fillBox(-18, iy, 14, 17, iy, 14, PART_B, hex);
        grid.fillBox(-18, iy, -14, 17, iy, -14, PART_B, hex);
        grid.fillBox(-18, iy, -14, -18, iy, 14, PART_B, hex);
        grid.fillBox(17, iy, -14, 17, iy, 14, PART_B, hex);
      }
      // Open upper herbal drying veranda windows
      grid.carveBox(-10, 17, 14, -4, 21, 14);
      grid.carveBox(4, 17, 14, 10, 21, 14);
      grid.carveBox(17, 14, -5, 17, 21, -3);

      // Hanging Mistfen herbal lantern on front jettied beam (PART_C -> shares trim/frame)
      grid.fillBox(-7, 12, 14, -6, 13, 15, PART_B, P.bitterBambooAged);
      grid.fillBox(-7, 10, 15, -6, 11, 15, PART_B, P.lanternWarmAmber);

      // 3. Detachable stepped dark-brown reed-and-tile pitched gable roof (iy = 25..30)
      for (let r = 0; r < 6; r += 1) {
        const iy = 25 + r;
        const xl = -19 + r * 3;
        const xr = 18 - r * 3;
        if (xl > xr) break;
        if (r === 5 || xr - xl <= 4) {
          grid.fillBox(xl, iy, -15, xr, iy, 15, PART_ROOF, P.stackedTileBrown);
        } else {
          grid.fillBox(xl, iy, -15, xl + 3, iy, 15, PART_ROOF, P.reedThatchRoof);
          grid.fillBox(xr - 3, iy, -15, xr, iy, 15, PART_ROOF, P.reedThatchRoof);
          const gx0 = Math.max(-18, xl + 2);
          const gx1 = Math.min(17, xr - 2);
          if (gx1 >= gx0) {
            grid.fillBox(gx0, iy, 14, gx1, iy, 14, PART_B, P.plasterLimeWarm);
            grid.fillBox(gx0, iy, -14, gx1, iy, -14, PART_B, P.plasterLimeWarm);
          }
        }
      }
      break;
    }

    case 'indigo_dyeworks_pavilion': {
      // 1. Main dye-boiling hall (-18..7, -13..12) + East drying lean-to pavilion (8..18, -11..10)
      grid.fillBox(-18, BUILDING_FOUNDATION_MIN_IY, -13, 7, -5, 12, PART_A, P.mossyBluestoneDark);
      grid.fillBox(-18, -4, -13, 7, -1, 12, PART_A, P.mossyBluestoneLight);
      grid.fillBox(8, BUILDING_FOUNDATION_MIN_IY, -11, 18, -5, 10, PART_A, P.mossyBluestoneDark);
      grid.fillBox(8, -4, -11, 18, -1, 10, PART_A, P.swampMossGreen);

      // Interior bluestone floor in main hall
      for (let iz = -12; iz <= 11; iz += 1) {
        const tz = Math.floor((iz + 12) / 6);
        for (let ix = -17; ix <= 6; ix += 1) {
          const tx = Math.floor((ix + 17) / 6);
          grid.set(ix, -1, iz, PART_B, ((tx + tz) & 1) === 0 ? P.mossyBluestoneLight : P.bitterBambooAged);
        }
      }

      // Main hall walls (iy = 0..14)
      for (let iy = 0; iy <= 14; iy += 1) {
        const hex = iy <= 3 ? P.mossyBluestoneLight : iy === 14 ? P.bitterBambooAged : P.plasterLimeWarm;
        const part = iy === 14 ? PART_B : PART_A;
        grid.fillBox(-18, iy, 12, 7, iy, 12, part, hex);
        grid.fillBox(-18, iy, -13, 7, iy, -13, part, hex);
        grid.fillBox(-18, iy, -13, -18, iy, 12, part, hex);
        grid.fillBox(7, iy, -13, 7, iy, 12, part, hex);
      }
      // Main hall front entrance (-8..-3 => 6 voxels = 1.50m wide, iy = 0..9 => 2.50m high)
      grid.carveBox(-8, 0, 12, -3, 9, 12);
      grid.fillBox(-9, 0, 12, -9, 10, 12, PART_B, P.bitterBambooAged);
      grid.fillBox(-2, 0, 12, -2, 10, 12, PART_B, P.bitterBambooAged);
      grid.fillBox(-8, BUILDING_FOUNDATION_MIN_IY, 13, -3, -1, 13, PART_A, P.mossyBluestoneLight);
      // Side doorway connecting main dyeworks into east drying lean-to yard
      grid.carveBox(7, 0, -3, 7, 8, 2);

      // Built-in indoor indigo boiling vat plinth inside main hall
      grid.fillBox(-15, 0, -9, -10, 3, -4, PART_A, P.mossyBluestoneDark);
      grid.fillBox(-14, 3, -8, -11, 3, -5, PART_B, P.indigoDyeDeep);

      // 2. East lean-to drying shed bamboo pillars + mono-pitch roof + hanging dyed cloth banners
      for (const [px, pz] of [
        [17, -10],
        [17, 0],
        [17, 9],
      ]) {
        grid.fillBox(px, 0, pz, px + 1, 9, pz + 1, PART_B, P.bitterBambooCulm);
      }
      // Mono-pitch lean-to roof sloping from ix = 8 (iy = 12) down to ix = 19 (iy = 9)
      grid.fillBox(7, 12, -12, 11, 12, 11, PART_ROOF, P.reedThatchRoof);
      grid.fillBox(10, 11, -12, 14, 11, 11, PART_ROOF, P.reedThatchRoof);
      grid.fillBox(13, 10, -12, 17, 10, 11, PART_ROOF, P.reedThatchRoof);
      grid.fillBox(16, 9, -12, 19, 9, 11, PART_ROOF, P.stackedTileBrown);

      // Hanging indigo, madder, and turmeric dyed cloth banners suspended from drying roof beams
      grid.fillBox(10, 3, -6, 10, 11, -2, PART_B, P.indigoDyeDeep);
      grid.fillBox(13, 3, 1, 13, 10, 5, PART_B, P.madderSafflowerDye);
      grid.fillBox(15, 3, -7, 15, 9, -3, PART_B, P.turmericOchreDye);

      // 3. Main hall pitched reed-and-tile gable roof (iy = 15..19)
      for (let r = 0; r < 5; r += 1) {
        const iy = 15 + r;
        const xl = -19 + r * 3;
        const xr = 8 - r * 3;
        if (xl > xr) break;
        if (r === 4 || xr - xl <= 4) {
          grid.fillBox(xl, iy, -14, xr, iy, 13, PART_ROOF, P.stackedTileBrown);
        } else {
          grid.fillBox(xl, iy, -14, xl + 3, iy, 13, PART_ROOF, P.reedThatchRoof);
          grid.fillBox(xr - 3, iy, -14, xr, iy, 13, PART_ROOF, P.reedThatchRoof);
          const gx0 = Math.max(-18, xl + 2);
          const gx1 = Math.min(7, xr - 2);
          if (gx1 >= gx0) {
            grid.fillBox(gx0, iy, 12, gx1, iy, 12, PART_A, P.plasterLimeWarm);
            grid.fillBox(gx0, iy, -13, gx1, iy, -13, PART_A, P.plasterLimeWarm);
          }
        }
      }
      break;
    }

    case 'dye_vat_workbench': {
      // Twin bluestone brick indigo/madder dye vats + bitter-bamboo wringing roller rack
      grid.fillBox(-13, 0, -11, 12, 2, 10, PART_A, P.mossyBluestoneDark);
      // Left indigo vat & right madder-turmeric vat
      grid.fillBox(-12, 3, -9, -2, 13, 8, PART_A, P.mossyBluestoneLight);
      grid.carveBox(-10, 6, -7, -4, 13, 6);
      grid.fillBox(-10, 6, -7, -4, 11, 6, PART_B, P.indigoDyeDeep);

      grid.fillBox(1, 3, -9, 11, 13, 8, PART_A, P.mossyBluestoneLight);
      grid.carveBox(3, 6, -7, 9, 13, 6);
      grid.fillBox(3, 6, -7, 9, 11, 6, PART_B, P.madderSafflowerDye);

      // Bitter-bamboo wringing posts, crossbar, and draped batik cloth
      grid.fillBox(-12, 14, -1, -11, 24, 0, PART_B, P.bitterBambooCulm);
      grid.fillBox(10, 14, -1, 11, 24, 0, PART_B, P.bitterBambooCulm);
      grid.fillBox(-12, 22, -1, 11, 23, 0, PART_B, P.bitterBambooAged);
      grid.fillBox(-8, 14, 0, -5, 22, 1, PART_B, P.indigoDyeMid);
      grid.fillBox(4, 15, 0, 7, 22, 1, PART_B, P.batikWaxCream);
      break;
    }

    case 'bamboo_censer_screen': {
      // Twin-panel bitter-bamboo folding screen + reed weave core + hanging mugwort lantern
      grid.fillBox(-12, 0, -3, -9, 1, 2, PART_A, P.mossyBluestoneDark);
      grid.fillBox(-2, 0, -3, 1, 1, 2, PART_A, P.mossyBluestoneDark);
      grid.fillBox(8, 0, -3, 11, 1, 2, PART_A, P.mossyBluestoneDark);

      // Vertical bamboo stiles
      grid.fillBox(-11, 2, -1, -10, 31, 0, PART_B, P.bitterBambooCulm);
      grid.fillBox(-1, 2, -1, 0, 32, 0, PART_B, P.bitterBambooCulm);
      grid.fillBox(9, 2, -1, 10, 33, 0, PART_B, P.bitterBambooCulm);
      // Top & bottom bamboo rails + woven reed screen infill
      grid.fillBox(-11, 4, -1, 10, 5, 0, PART_B, P.bitterBambooAged);
      grid.fillBox(-11, 29, -1, 10, 30, 0, PART_B, P.bitterBambooAged);
      grid.fillBox(-9, 6, 0, -2, 28, 0, PART_B, P.reedThatchRoof);
      grid.fillBox(1, 6, -1, 8, 28, -1, PART_B, P.reedThatchRoof);

      // Cantilever lantern arm + glowing mugwort herbal censer lantern
      grid.fillBox(9, 32, 0, 10, 33, 4, PART_B, P.bitterBambooAged);
      grid.fillBox(9, 26, 3, 10, 31, 4, PART_A, P.lanternWarmAmber);
      grid.fillBox(8, 30, 2, 11, 31, 5, PART_A, P.stackedTileBrown);
      break;
    }

    case 'indigo_batik_robe': {
      // Mannequin-grounded wide-sleeve indigo batik herbalist robe
      grid.fillBox(-5, 0, -3, 4, 2, 2, PART_A, P.batikWaxCream);
      grid.fillBox(-5, 3, -3, 4, 23, 2, PART_A, P.indigoDyeDeep);
      // Cross-collar batik wax trim & herbal sash belt
      grid.fillBox(-6, 11, -3, 5, 13, 3, PART_B, P.bitterBambooCulm);
      grid.fillBox(-2, 14, 2, 1, 23, 3, PART_B, P.batikWaxCream);
      // Wide herbalist sleeves grounded smoothly onto torso shoulders
      grid.fillBox(-10, 9, -2, -6, 22, 1, PART_A, P.indigoDyeMid);
      grid.fillBox(-10, 7, -2, -6, 8, 1, PART_B, P.batikWaxCream);
      grid.fillBox(5, 9, -2, 9, 22, 1, PART_A, P.indigoDyeMid);
      grid.fillBox(5, 7, -2, 9, 8, 1, PART_B, P.batikWaxCream);
      // Neck collar
      grid.fillBox(-3, 24, -2, 2, 26, 1, PART_B, P.batikWaxCream);
      break;
    }

    case 'reed_rain_cape': {
      // Tiered woven sedge-reed & bitter-bamboo shoulder rain cape on bamboo stand
      grid.fillBox(-4, 0, -3, 3, 1, 2, PART_B, P.bitterBambooAged);
      grid.fillBox(-1, 2, -1, 0, 12, 0, PART_B, P.bitterBambooCulm);
      // Lower, middle, and upper overlapping thatched reed tiers
      grid.fillBox(-8, 6, -4, 7, 13, 3, PART_A, P.reedThatchRoof);
      grid.carveBox(-5, 6, 1, 4, 13, 3);
      grid.fillBox(-9, 13, -5, 8, 20, 4, PART_A, P.stackedTileBrown);
      grid.carveBox(-5, 13, 2, 4, 19, 4);
      grid.fillBox(-10, 20, -4, 9, 25, 3, PART_A, P.reedThatchRoof);
      // Woven bitter-bamboo neck yoke & cinnabar tie cord
      grid.fillBox(-5, 25, -3, 4, 28, 2, PART_B, P.bitterBambooCulm);
      grid.fillBox(-2, 24, 3, 1, 26, 3, PART_B, P.cinnabarCordRed);
      break;
    }

    case 'bamboo_herb_sickle_staff': {
      // Tall bitter-bamboo polearm haft with nodal rings, curved stepped bronze sickle blade & herb pouch
      grid.fillBox(-2, 0, -2, 1, 1, 1, PART_B, P.bronzeSickleBlade);
      grid.fillBox(-1, 2, -1, 0, 66, 0, PART_A, P.bitterBambooCulm);
      for (const ny of [14, 28, 42, 56]) {
        grid.fillBox(-2, ny, -1, 1, ny + 1, 0, PART_A, P.bitterBambooAged);
      }
      // Bronze ferrule & stepped crescent herb-harvesting sickle blade
      grid.fillBox(-2, 65, -1, 1, 68, 0, PART_B, P.bronzeSickleBlade);
      grid.fillBox(0, 68, -1, 3, 71, 0, PART_B, P.bronzeSickleBlade);
      grid.fillBox(2, 71, -1, 4, 73, 0, PART_B, P.bronzeSickleBlade);
      grid.fillBox(-4, 71, -1, 2, 73, 0, PART_B, P.bronzeSickleBlade);
      grid.fillBox(-5, 68, -1, -3, 71, 0, PART_B, P.bronzeSickleBlade);
      // Hanging cinnabar snake-ward herb pouch below ferrule
      grid.fillBox(1, 61, -1, 2, 65, 0, PART_B, P.cinnabarCordRed);
      break;
    }

    case 'gourd_hulusi_flute': {
      // Three purple-bamboo pipes (center melody pipe + twin drone pipes) rising into golden gourd wind-chest
      grid.fillBox(-1, 0, -1, 0, 17, 0, PART_A, P.purpleBambooDark);
      grid.fillBox(-3, 4, -1, -2, 17, 0, PART_A, P.purpleBambooDark);
      grid.fillBox(1, 5, -1, 2, 17, 0, PART_A, P.purpleBambooDark);
      // Bamboo lashing cross-tie connecting all 3 pipes
      grid.fillBox(-3, 9, -1, 2, 10, 0, PART_B, P.cinnabarCordRed);
      grid.fillBox(-3, 15, -1, 2, 16, 0, PART_B, P.bronzeSickleBlade);
      // Stepped golden gourd resonator chamber + curved mouthpiece
      grid.fillBox(-3, 17, -2, 2, 21, 1, PART_B, P.turmericOchreDye);
      grid.fillBox(-2, 21, -1, 1, 24, 0, PART_B, P.turmericOchreDye);
      grid.fillBox(-1, 24, -1, 0, 26, 0, PART_B, P.bronzeSickleBlade);
      break;
    }

    case 'black_pottery_turtle_broth': {
      // Single-material (PART_A, 1 draw call) black-pottery casserole simmering golden herbal turtle broth
      grid.fillBox(-4, 0, -4, 3, 1, 3, PART_A, P.bitterBambooAged);
      grid.fillBox(-5, 2, -5, 4, 9, 4, PART_A, P.blackPotteryClay);
      grid.fillBox(-6, 4, -6, 5, 8, 5, PART_A, P.blackPotteryClay);
      // Twin pottery lug handles
      grid.fillBox(-7, 7, -1, -6, 8, 0, PART_A, P.blackPotteryClay);
      grid.fillBox(5, 7, -1, 6, 8, 0, PART_A, P.blackPotteryClay);
      // Hollow pot rim filled with amber herbal broth, white Poria slices, ginseng & red wolfberries
      grid.carveBox(-4, 8, -4, 3, 9, 3);
      grid.fillBox(-4, 8, -4, 3, 8, 3, PART_A, P.herbalBrothAmber);
      grid.fillBox(-2, 9, -2, 0, 9, 0, PART_A, P.mossyBluestoneLight);
      grid.fillBox(1, 9, 0, 2, 9, 2, PART_A, P.glutinousRiceWhite);
      grid.set(-2, 9, 2, PART_A, P.cinnabarCordRed);
      grid.set(0, 9, -3, PART_A, P.cinnabarCordRed);
      break;
    }

    case 'bamboo_tube_lotus_rice': {
      // Single-material (PART_A, 1 draw call) split green bitter-bamboo tube filled with lotus-leaf medicinal rice
      grid.fillBox(-7, 0, -3, -5, 1, 2, PART_A, P.bitterBambooAged);
      grid.fillBox(4, 0, -3, 6, 1, 2, PART_A, P.bitterBambooAged);
      // Horizontal green bamboo culm body with end node diaphragms
      grid.fillBox(-8, 2, -3, 7, 6, 2, PART_A, P.bitterBambooCulm);
      grid.fillBox(-9, 2, -4, -8, 7, 3, PART_A, P.bitterBambooAged);
      grid.fillBox(7, 2, -4, 8, 7, 3, PART_A, P.bitterBambooAged);
      // Lotus leaf lining & steamed eight-treasure glutinous rice mound with jujubes
      grid.fillBox(-7, 6, -3, 6, 7, 2, PART_A, P.swampMossGreen);
      grid.fillBox(-6, 7, -2, 5, 8, 1, PART_A, P.glutinousRiceWhite);
      grid.set(-3, 9, 0, PART_A, P.cinnabarCordRed);
      grid.set(1, 9, -1, PART_A, P.turmericOchreDye);
      grid.set(3, 9, 0, PART_A, P.cinnabarCordRed);
      break;
    }

    case 'ghost_orchid_indigo_flora': {
      // Single-material (PART_A, 1 draw call, instanced: true) mossy bog rock + indigo bush + white ghost orchids
      grid.fillBox(-6, 0, -6, 5, 2, 5, PART_A, P.mossyBluestoneDark);
      grid.fillBox(-5, 2, -5, 4, 3, 4, PART_A, P.swampMossGreen);
      // Symbiotic dark-indigo leafy shrub clumps
      grid.fillBox(-7, 3, -3, -2, 8, 2, PART_A, P.indigoDyeDeep);
      grid.fillBox(1, 3, -5, 6, 9, 0, PART_A, P.indigoDyeMid);
      grid.fillBox(-3, 3, 1, 3, 7, 6, PART_A, P.swampMossGreen);
      // Arching bitter-green orchid stems & pure white multi-petal ghost orchid blossoms
      grid.fillBox(-1, 3, -1, 0, 15, 0, PART_A, P.bitterBambooCulm);
      grid.fillBox(-3, 13, -1, 2, 16, 1, PART_A, P.ghostOrchidWhite);
      grid.fillBox(-1, 15, -3, 0, 18, 2, PART_A, P.ghostOrchidWhite);
      grid.set(0, 15, 1, PART_A, P.lanternWarmAmber);

      grid.fillBox(3, 8, -2, 4, 13, -1, PART_A, P.bitterBambooCulm);
      grid.fillBox(2, 12, -3, 5, 14, 0, PART_A, P.ghostOrchidWhite);
      break;
    }

    case 'celadon_bezoar_gourd':
    default: {
      // Rank-A Celadon-jade double-bulb medicine gourd with cinnabar cord & gold stopper (supports unappraised dust state)
      const isAppraised =
        options.isAppraised !== undefined ? Boolean(options.isAppraised) : true;
      const bodyLower = isAppraised
        ? P.celadonJadeDeep
        : blendHex(P.celadonJadeDeep, 0x6f736c, 0.72);
      const bodyUpper = isAppraised
        ? P.celadonJadeLight
        : blendHex(P.celadonJadeLight, 0x586354, 0.72);
      const cordHex = isAppraised
        ? P.cinnabarCordRed
        : blendHex(P.cinnabarCordRed, 0x615a56, 0.7);
      const stopperHex = isAppraised
        ? P.lanternWarmAmber
        : blendHex(P.lanternWarmAmber, 0x696863, 0.74);

      // Carved darkwood base stand
      grid.fillBox(-3, 0, -3, 2, 1, 2, PART_A, P.stackedTileBrown);
      // Lower wide celadon bulb (stepped octagonal)
      grid.fillBox(-3, 2, -3, 2, 7, 2, PART_B, bodyUpper);
      grid.fillBox(-4, 3, -2, 3, 6, 1, PART_B, bodyLower);
      grid.fillBox(-2, 3, -4, 1, 6, 3, PART_B, bodyLower);
      // Cinnabar-red waist cord constriction
      grid.fillBox(-2, 7, -2, 1, 8, 1, PART_A, cordHex);
      grid.fillBox(2, 6, -1, 3, 8, 0, PART_A, cordHex);
      // Upper gourd bulb + gold elixir stopper
      grid.fillBox(-2, 9, -2, 1, 12, 1, PART_B, bodyUpper);
      grid.fillBox(-3, 10, -1, 2, 11, 0, PART_B, bodyUpper);
      grid.fillBox(-1, 10, -3, 0, 11, 2, PART_B, bodyUpper);
      grid.fillBox(-1, 13, -1, 0, 15, 0, PART_B, stopperHex);

      if (!isAppraised) {
        grid.fillBox(-3, 0, -1, -2, 2, 0, PART_A, P.swampMossGreen);
      }
      break;
    }
  }

  return { grid, env };
}

/**
 * Strict 6-neighborhood BFS seeded at `grid.minY` (either -2.4m foundation base or y = 0 ground plane).
 */
export function verifyMistfenZeroFloatingVoxels6N(grid) {
  const totalCells = grid.parts.length;
  let totalOccupied = 0;
  for (let i = 0; i < totalCells; i += 1) {
    if (grid.parts[i] !== 0) totalOccupied += 1;
  }
  if (totalOccupied === 0) {
    return {
      totalVoxels: 0,
      groundedVoxels: 0,
      floatingVoxelCount: 0,
      zeroFloatingVoxelsVerified: true,
    };
  }

  const visited = new Uint8Array(totalCells);
  const queue = new Int32Array(totalOccupied);
  let head = 0;
  let tail = 0;

  const seedY = grid.minY;
  for (let iz = grid.minZ; iz <= grid.maxZ; iz += 1) {
    for (let ix = grid.minX; ix <= grid.maxX; ix += 1) {
      const idx = grid.index(ix, seedY, iz);
      if (grid.parts[idx] !== 0 && visited[idx] === 0) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }
  }

  const sx = grid.sizeX;
  const sz = grid.sizeZ;
  const slab = sx * sz;

  while (head < tail) {
    const curr = queue[head++];
    const rem = curr % slab;
    const iy = Math.floor(curr / slab) + grid.minY;
    const iz = Math.floor(rem / sx) + grid.minZ;
    const ix = (rem % sx) + grid.minX;

    if (ix > grid.minX) {
      const n = curr - 1;
      if (grid.parts[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (ix < grid.maxX) {
      const n = curr + 1;
      if (grid.parts[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iz > grid.minZ) {
      const n = curr - sx;
      if (grid.parts[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iz < grid.maxZ) {
      const n = curr + sx;
      if (grid.parts[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iy > grid.minY) {
      const n = curr - slab;
      if (grid.parts[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iy < grid.maxY) {
      const n = curr + slab;
      if (grid.parts[n] !== 0 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  const floatingVoxelCount = totalOccupied - tail;
  return {
    totalVoxels: totalOccupied,
    groundedVoxels: tail,
    floatingVoxelCount,
    zeroFloatingVoxelsVerified: floatingVoxelCount === 0,
  };
}

export function greedyMergeMistfenBoxes(grid, targetPart) {
  const consumed = new Uint8Array(grid.parts.length);
  const boxes = [];

  for (let iy = grid.minY; iy <= grid.maxY; iy += 1) {
    for (let iz = grid.minZ; iz <= grid.maxZ; iz += 1) {
      for (let ix = grid.minX; ix <= grid.maxX; ix += 1) {
        const startIdx = grid.index(ix, iy, iz);
        if (consumed[startIdx] !== 0 || grid.parts[startIdx] !== targetPart) {
          continue;
        }
        const colorHex = grid.colors[startIdx];

        let ix1 = ix;
        while (ix1 + 1 <= grid.maxX) {
          const nextIdx = grid.index(ix1 + 1, iy, iz);
          if (
            consumed[nextIdx] !== 0 ||
            grid.parts[nextIdx] !== targetPart ||
            grid.colors[nextIdx] !== colorHex
          ) {
            break;
          }
          ix1 += 1;
        }

        let iz1 = iz;
        outerZ: while (iz1 + 1 <= grid.maxZ) {
          for (let tx = ix; tx <= ix1; tx += 1) {
            const nextIdx = grid.index(tx, iy, iz1 + 1);
            if (
              consumed[nextIdx] !== 0 ||
              grid.parts[nextIdx] !== targetPart ||
              grid.colors[nextIdx] !== colorHex
            ) {
              break outerZ;
            }
          }
          iz1 += 1;
        }

        let iy1 = iy;
        outerY: while (iy1 + 1 <= grid.maxY) {
          for (let tz = iz; tz <= iz1; tz += 1) {
            for (let tx = ix; tx <= ix1; tx += 1) {
              const nextIdx = grid.index(tx, iy1 + 1, tz);
              if (
                consumed[nextIdx] !== 0 ||
                grid.parts[nextIdx] !== targetPart ||
                grid.colors[nextIdx] !== colorHex
              ) {
                break outerY;
              }
            }
          }
          iy1 += 1;
        }

        for (let ty = iy; ty <= iy1; ty += 1) {
          for (let tz = iz; tz <= iz1; tz += 1) {
            for (let tx = ix; tx <= ix1; tx += 1) {
              consumed[grid.index(tx, ty, tz)] = 1;
            }
          }
        }

        boxes.push({
          ix0: ix,
          iy0: iy,
          iz0: iz,
          ix1,
          iy1,
          iz1,
          part: targetPart,
          colorHex,
        });
      }
    }
  }
  return boxes;
}

function isFaceOccluded(grid, box, dir) {
  const isRoof = box.part === PART_ROOF;
  const canOcclude = (np) => {
    if (np === 0) return false;
    if (!isRoof && np === PART_ROOF) return false;
    if (isRoof && np !== PART_ROOF) return false;
    return true;
  };

  if (dir === '+Y') {
    const ny = box.iy1 + 1;
    for (let tz = box.iz0; tz <= box.iz1; tz += 1) {
      for (let tx = box.ix0; tx <= box.ix1; tx += 1) {
        if (!canOcclude(grid.getPart(tx, ny, tz))) return false;
      }
    }
    return true;
  }
  if (dir === '-Y') {
    const ny = box.iy0 - 1;
    for (let tz = box.iz0; tz <= box.iz1; tz += 1) {
      for (let tx = box.ix0; tx <= box.ix1; tx += 1) {
        if (!canOcclude(grid.getPart(tx, ny, tz))) return false;
      }
    }
    return true;
  }
  if (dir === '+X') {
    const nx = box.ix1 + 1;
    for (let ty = box.iy0; ty <= box.iy1; ty += 1) {
      for (let tz = box.iz0; tz <= box.iz1; tz += 1) {
        if (!canOcclude(grid.getPart(nx, ty, tz))) return false;
      }
    }
    return true;
  }
  if (dir === '-X') {
    const nx = box.ix0 - 1;
    for (let ty = box.iy0; ty <= box.iy1; ty += 1) {
      for (let tz = box.iz0; tz <= box.iz1; tz += 1) {
        if (!canOcclude(grid.getPart(nx, ty, tz))) return false;
      }
    }
    return true;
  }
  if (dir === '+Z') {
    const nz = box.iz1 + 1;
    for (let ty = box.iy0; ty <= box.iy1; ty += 1) {
      for (let tx = box.ix0; tx <= box.ix1; tx += 1) {
        if (!canOcclude(grid.getPart(tx, ty, nz))) return false;
      }
    }
    return true;
  }
  if (dir === '-Z') {
    const nz = box.iz0 - 1;
    for (let ty = box.iy0; ty <= box.iy1; ty += 1) {
      for (let tx = box.ix0; tx <= box.ix1; tx += 1) {
        if (!canOcclude(grid.getPart(tx, ty, nz))) return false;
      }
    }
    return true;
  }
  return false;
}

function buildBuffersFromBoxes(grid, boxes, voxelSizeMeters, hasSubmergedSkirt) {
  const positions = [];
  const normals = [];
  const colors = [];
  const indices = [];
  let vertexCursor = 0;
  let quadCount = 0;

  const toWorldY = (iy) => {
    if (hasSubmergedSkirt && iy <= BUILDING_FOUNDATION_MIN_IY) {
      return BUILDING_FOUNDATION_MIN_Y;
    }
    return iy * voxelSizeMeters;
  };

  function emitQuad(v0, v1, v2, v3, nx, ny, nz, rgb) {
    positions.push(
      v0[0], v0[1], v0[2],
      v1[0], v1[1], v1[2],
      v2[0], v2[1], v2[2],
      v3[0], v3[1], v3[2]
    );
    for (let k = 0; k < 4; k += 1) {
      normals.push(nx, ny, nz);
      colors.push(rgb[0], rgb[1], rgb[2]);
    }
    indices.push(
      vertexCursor,
      vertexCursor + 1,
      vertexCursor + 2,
      vertexCursor,
      vertexCursor + 2,
      vertexCursor + 3
    );
    vertexCursor += 4;
    quadCount += 1;
  }

  for (const box of boxes) {
    const x0 = box.ix0 * voxelSizeMeters;
    const x1 = (box.ix1 + 1) * voxelSizeMeters;
    const y0 = toWorldY(box.iy0);
    const y1 = toWorldY(box.iy1 + 1);
    const z0 = box.iz0 * voxelSizeMeters;
    const z1 = (box.iz1 + 1) * voxelSizeMeters;
    const rgb = hexToRgbNormalized(box.colorHex);

    if (!isFaceOccluded(grid, box, '+Y')) {
      emitQuad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], 0, 1, 0, rgb);
    }
    if (!isFaceOccluded(grid, box, '-Y')) {
      emitQuad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], 0, -1, 0, rgb);
    }
    if (!isFaceOccluded(grid, box, '+X')) {
      emitQuad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], 1, 0, 0, rgb);
    }
    if (!isFaceOccluded(grid, box, '-X')) {
      emitQuad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], -1, 0, 0, rgb);
    }
    if (!isFaceOccluded(grid, box, '+Z')) {
      emitQuad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], 0, 0, 1, rgb);
    }
    if (!isFaceOccluded(grid, box, '-Z')) {
      emitQuad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], 0, 0, -1, rgb);
    }
  }

  const posArray = new Float32Array(positions);
  const normArray = new Float32Array(normals);
  const colArray = new Float32Array(colors);
  const idxArray =
    vertexCursor > 65535 ? new Uint32Array(indices) : new Uint16Array(indices);

  return {
    posArray,
    normArray,
    colArray,
    idxArray,
    vertexCount: vertexCursor,
    quadCount,
    estimatedGpuBytes:
      posArray.byteLength + normArray.byteLength + colArray.byteLength + idxArray.byteLength,
  };
}

function createBufferGeom(threeNs, buffers, name) {
  if (threeNs && typeof threeNs.BufferGeometry === 'function' && typeof threeNs.BufferAttribute === 'function') {
    const geom = new threeNs.BufferGeometry();
    geom.name = name;
    geom.setAttribute('position', new threeNs.BufferAttribute(buffers.posArray, 3));
    geom.setAttribute('normal', new threeNs.BufferAttribute(buffers.normArray, 3));
    geom.setAttribute('color', new threeNs.BufferAttribute(buffers.colArray, 3));
    geom.setIndex(new threeNs.BufferAttribute(buffers.idxArray, 1));
    return geom;
  }
  return {
    isBufferGeometry: true,
    name,
    disposed: false,
    attributes: {
      position: { array: buffers.posArray, itemSize: 3, count: buffers.vertexCount },
      normal: { array: buffers.normArray, itemSize: 3, count: buffers.vertexCount },
      color: { array: buffers.colArray, itemSize: 3, count: buffers.vertexCount },
    },
    index: { array: buffers.idxArray, itemSize: 1, count: buffers.idxArray.length },
    dispose() {
      this.disposed = true;
    },
  };
}

function createSharedMat(threeNs, key) {
  if (threeNs && typeof threeNs.MeshStandardMaterial === 'function') {
    return new threeNs.MeshStandardMaterial({
      name: key,
      vertexColors: true,
      roughness: 0.85,
      metalness: 0.08,
    });
  }
  return {
    isMaterial: true,
    name: key,
    vertexColors: true,
    roughness: 0.85,
    metalness: 0.08,
    disposed: false,
    dispose() {
      this.disposed = true;
    },
  };
}

function createMeshObj(threeNs, geometry, material, name, instanced) {
  if (threeNs && typeof threeNs.Mesh === 'function') {
    const m = new threeNs.Mesh(geometry, material);
    m.name = name;
    return m;
  }
  return {
    isObject3D: true,
    isMesh: true,
    isInstancedMicroVoxelBatch: Boolean(instanced),
    name,
    geometry,
    material,
    parent: null,
    children: [],
    visible: true,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    userData: {},
  };
}

function createGroupObj(threeNs, name) {
  if (threeNs && typeof threeNs.Group === 'function') {
    const g = new threeNs.Group();
    g.name = name;
    return g;
  }
  return {
    isObject3D: true,
    isGroup: true,
    name,
    parent: null,
    children: [],
    visible: true,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    userData: {},
    add(...items) {
      for (const child of items) {
        if (!child) continue;
        if (child.parent && typeof child.parent.remove === 'function') {
          child.parent.remove(child);
        }
        child.parent = this;
        if (!this.children.includes(child)) {
          this.children.push(child);
        }
      }
      return this;
    },
    remove(...items) {
      for (const child of items) {
        const idx = this.children.indexOf(child);
        if (idx !== -1) {
          this.children.splice(idx, 1);
          child.parent = null;
        }
      }
      return this;
    },
    traverse(cb) {
      cb(this);
      for (const child of this.children) {
        if (typeof child.traverse === 'function') {
          child.traverse(cb);
        } else {
          cb(child);
        }
      }
    },
  };
}

/**
 * Lazily builds the micro-voxel visual hierarchy for any of the 12 Mistfen cultural assets,
 * verifies 6-neighborhood BFS zero-floating-voxel grounding, and tracks GPU handles in ctx.scope.
 */
export function buildMistfenCulturalVisual(spec, ctx = {}) {
  const scope = ctx && typeof ctx.scope === 'object' && ctx.scope !== null ? ctx.scope : null;
  const threeNs = ctx && typeof ctx.three === 'object' && ctx.three !== null ? ctx.three : null;
  const externalMaterials =
    ctx && typeof ctx.sharedMaterials === 'object' && ctx.sharedMaterials !== null
      ? ctx.sharedMaterials
      : null;

  const isAppraised =
    ctx?.isAppraised !== undefined
      ? Boolean(ctx.isAppraised)
      : ctx?.visualState !== 'unidentified';

  const { grid } = stampMistfenVoxelGrid(spec, {
    prosperityState: ctx?.prosperityState || 'flourishing',
    isAppraised,
  });

  const connectivity = verifyMistfenZeroFloatingVoxels6N(grid);
  if (!connectivity.zeroFloatingVoxelsVerified) {
    throw new Error(
      `[buildMistfenCulturalVisual] Floating voxels detected in "${spec.id}": ${connectivity.floatingVoxelCount}`
    );
  }

  const retainedHandles = [];
  const ownedFallbackDisposables = [];

  function resolveMat(key) {
    if (externalMaterials && externalMaterials[key]) {
      return externalMaterials[key];
    }
    const mat = createSharedMat(threeNs, key);
    if (scope && typeof scope.retain === 'function') {
      const h = scope.retain(mat, {
        kind: 'material',
        sharedKey: key,
        estimatedGpuBytes: 256,
      });
      retainedHandles.push(h);
      return h.value || mat;
    }
    ownedFallbackDisposables.push(mat);
    return mat;
  }

  const matKeys = MISTFEN_SHARED_MATERIALS[spec.category];
  const mat0 = resolveMat(matKeys[0]);
  const mat1 = matKeys.length > 1 ? resolveMat(matKeys[1]) : mat0;
  const mat2 = matKeys.length > 2 ? resolveMat(matKeys[2]) : mat1;

  const partDefinitions = [
    { part: PART_A, suffix: 'primary', material: mat0, detachableRoof: false },
    { part: PART_B, suffix: 'secondary', material: mat1, detachableRoof: false },
    { part: PART_C, suffix: 'accent', material: mat1, detachableRoof: false },
    { part: PART_ROOF, suffix: 'cutaway_roof', material: mat2, detachableRoof: true },
  ];

  const hasSubmergedSkirt = spec.category === 'building';
  const rootGroup = createGroupObj(threeNs, spec.id);

  let totalPrimitives = 0;
  let totalVertices = 0;
  let totalQuads = 0;
  let drawCalls = 0;
  let roofMeshRef = null;

  for (const pd of partDefinitions) {
    const boxes = greedyMergeMistfenBoxes(grid, pd.part);
    if (boxes.length === 0) continue;

    const buffers = buildBuffersFromBoxes(grid, boxes, spec.voxelSizeMeters, hasSubmergedSkirt);
    totalPrimitives += boxes.length;
    totalVertices += buffers.vertexCount;
    totalQuads += buffers.quadCount;
    drawCalls += 1;

    const geom = createBufferGeom(threeNs, buffers, `${spec.id}_${pd.suffix}_geom`);
    if (scope && typeof scope.retain === 'function') {
      retainedHandles.push(
        scope.retain(geom, {
          kind: 'geometry',
          estimatedGpuBytes: buffers.estimatedGpuBytes,
        })
      );
    } else {
      ownedFallbackDisposables.push(geom);
    }

    const mesh = createMeshObj(
      threeNs,
      geom,
      pd.material,
      `${spec.id}_${pd.suffix}`,
      spec.instanced
    );
    mesh.userData = {
      assetId: spec.id,
      detachableRoof: pd.detachableRoof,
      mergedBoxCount: boxes.length,
      quadCount: buffers.quadCount,
      vertexCount: buffers.vertexCount,
    };

    if (pd.detachableRoof) {
      roofMeshRef = mesh;
      if (ctx?.cutawayRoof === true) {
        mesh.visible = false;
      }
    }

    if (scope && typeof scope.retain === 'function') {
      retainedHandles.push(
        scope.retain(mesh, {
          kind: 'mesh',
          estimatedGpuBytes: 0,
        })
      );
    }
    rootGroup.add(mesh);
  }

  rootGroup.userData = {
    assetId: spec.id,
    domain: 'cultures',
    polityId: 'neutral_mistfen_apothecary_coven',
    category: spec.category,
    isAppraised,
    instanced: spec.instanced,
    roofMesh: roofMeshRef,
    setRoofCutaway(hidden) {
      if (roofMeshRef) {
        roofMeshRef.visible = !hidden;
      }
    },
    voxelAudit: Object.freeze({
      totalVoxels: connectivity.totalVoxels,
      groundedVoxels: connectivity.groundedVoxels,
      floatingVoxelCount: connectivity.floatingVoxelCount,
      zeroFloatingVoxelsVerified: connectivity.zeroFloatingVoxelsVerified,
      mergedPrimitiveCount: totalPrimitives,
      quadCount: totalQuads,
      vertexCount: totalVertices,
      drawCallCount: drawCalls,
    }),
  };

  let isDisposed = false;
  function disposeVisual() {
    if (isDisposed) return;
    isDisposed = true;

    for (let i = retainedHandles.length - 1; i >= 0; i -= 1) {
      const h = retainedHandles[i];
      if (h && !h.disposed && typeof h.release === 'function') {
        if (!scope || !scope.disposed) {
          h.release();
        }
      }
    }
    retainedHandles.length = 0;

    for (const d of ownedFallbackDisposables) {
      if (d && typeof d.dispose === 'function') {
        d.dispose();
      }
    }
    ownedFallbackDisposables.length = 0;

    if (Array.isArray(rootGroup.children)) {
      for (const child of [...rootGroup.children]) {
        if (typeof rootGroup.remove === 'function') {
          rootGroup.remove(child);
        }
      }
    }
  }

  return {
    assetId: spec.id,
    object3D: rootGroup,
    get disposed() {
      return isDisposed;
    },
    dispose: disposeVisual,
  };
}
