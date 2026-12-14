/**
 * @file src/content/packs/cultures/mistfen_spore_alchemists_market/mistfenMarketMesher.js
 * Lazy micro-voxel greedy geometry builder, 6-neighborhood BFS zero-floating-voxel verifier,
 * and deterministic ResourceScope disposal for all 12 Mistfen Floating Herb Bazaar,
 * Hanging-Gourd Apothecarion, Poled Bamboo Raft, and Spore-Toad assets.
 */

import {
  MISTFEN_MARKET_MATERIALS,
  MISTFEN_MARKET_PALETTE,
} from './mistfenMarketSpecs.js';

const PART_PRIMARY = 1;
const PART_SECONDARY = 2;
const PART_TRIM = 3;
const PART_ROOF = 4;

const PROSPERITY_SHADES = Object.freeze({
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

function hexToRgbNormalized(hex) {
  return [
    ((hex >> 16) & 0xff) / 255,
    ((hex >> 8) & 0xff) / 255,
    (hex & 0xff) / 255,
  ];
}

class MicroVoxelVolume3D {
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

const SCULPT_ENVELOPES = Object.freeze({
  floating_bamboo_herb_bazaar: Object.freeze({
    minX: -20, maxX: 19, minY: -10, maxY: 20, minZ: -17, maxZ: 16, submergedMinY: -2.4,
  }),
  alembic_elixir_apothecarion: Object.freeze({
    minX: -19, maxX: 18, minY: -9, maxY: 20, minZ: -16, maxZ: 16, submergedMinY: -2.2,
  }),
  hundred_herb_drawer_cabinet: Object.freeze({
    minX: -20, maxX: 19, minY: 0, maxY: 26, minZ: -7, maxZ: 6,
  }),
  copper_gourd_alembic_still: Object.freeze({
    minX: -14, maxX: 13, minY: 0, maxY: 25, minZ: -7, maxZ: 6,
  }),
  veiled_bamboo_apothecary_hat: Object.freeze({
    minX: -11, maxX: 10, minY: 0, maxY: 16, minZ: -11, maxZ: 10,
  }),
  herb_pouch_sash_apron: Object.freeze({
    minX: -10, maxX: 9, minY: 0, maxY: 22, minZ: -6, maxZ: 5,
  }),
  jade_pestle_censer_wand: Object.freeze({
    minX: -4, maxX: 3, minY: 0, maxY: 31, minZ: -4, maxZ: 3,
  }),
  mist_bamboo_tube_zither: Object.freeze({
    minX: -18, maxX: 17, minY: 0, maxY: 9, minZ: -6, maxZ: 5,
  }),
  herbal_tortoise_jelly_bowl: Object.freeze({
    minX: -8, maxX: 7, minY: 0, maxY: 9, minZ: -8, maxZ: 7,
  }),
  five_flower_cooling_tea_jug: Object.freeze({
    minX: -8, maxX: 8, minY: 0, maxY: 16, minZ: -6, maxZ: 5,
  }),
  poled_bamboo_apothecary_raft: Object.freeze({
    minX: -9, maxX: 8, minY: -3, maxY: 13, minZ: -22, maxZ: 21, submergedMinY: -0.35,
  }),
  lantern_spore_mire_toad: Object.freeze({
    minX: -11, maxX: 10, minY: 0, maxY: 21, minZ: -13, maxZ: 12,
  }),
});

/**
 * Computes deterministic AabbBounds in meters for any of the 12 Mistfen market assets.
 */
export function computeMistfenMarketBounds(spec) {
  const env = SCULPT_ENVELOPES[spec.sculptKind];
  const v = spec.voxelSizeMeters;
  const minY = env.submergedMinY !== undefined ? env.submergedMinY : 0;
  const r4 = (n) => Math.round(n * 10000) / 10000;
  return Object.freeze({
    min: Object.freeze({
      x: r4(env.minX * v),
      y: minY,
      z: r4(env.minZ * v),
    }),
    max: Object.freeze({
      x: r4((env.maxX + 1) * v),
      y: r4((env.maxY + 1) * v),
      z: r4((env.maxZ + 1) * v),
    }),
  });
}

export function stampMistfenMarketGrid(spec, options = {}) {
  const env = SCULPT_ENVELOPES[spec.sculptKind];
  const grid = new MicroVoxelVolume3D(
    env.minX,
    env.maxX,
    env.minY,
    env.maxY,
    env.minZ,
    env.maxZ
  );
  const shade = PROSPERITY_SHADES[options.prosperityState] || 1.0;
  const P = {};
  for (const [k, hex] of Object.entries(MISTFEN_MARKET_PALETTE)) {
    P[k] = shadeHex(hex, shade);
  }

  switch (spec.sculptKind) {
    case 'floating_bamboo_herb_bazaar': {
      // L-wing floating bamboo bazaar over mossy bluestone submerged pilings (minY = -2.4m, iy = -10..-1)
      // Main transverse bazaar hall (-19..18, -16..3) + Front-right L-wing boat-docking arcade (4..18, 4..15)
      grid.fillBox(-19, -10, -16, 18, -5, 3, PART_PRIMARY, P.pilingBluestoneDark);
      grid.fillBox(-19, -4, -16, 18, -1, 3, PART_PRIMARY, P.pilingBluestoneLight);
      grid.fillBox(4, -10, 4, 18, -5, 15, PART_PRIMARY, P.pilingBluestoneDark);
      grid.fillBox(4, -4, 4, 18, -1, 15, PART_PRIMARY, P.mireMossOlive);
      // Front-left water-landing boardwalk deck (-19..3, 4..14) on corner bluestone pilings
      grid.fillBox(-19, -10, 4, 3, -2, 14, PART_PRIMARY, P.pilingBluestoneDark);
      grid.fillBox(-19, -1, 4, 3, -1, 14, PART_SECONDARY, P.bitterBambooWeathered);

      // Interior bitter-bamboo checkerboard market floor (iy = -1)
      for (let iz = -15; iz <= 2; iz += 1) {
        const tz = Math.floor((iz + 15) / 6);
        for (let ix = -18; ix <= 17; ix += 1) {
          const tx = Math.floor((ix + 18) / 6);
          grid.set(ix, -1, iz, PART_SECONDARY, ((tx + tz) & 1) === 0 ? P.bitterBambooFresh : P.bitterBambooWeathered);
        }
      }

      // Main hall bluestone dwarf walls & lime-bamboo upper walls (iy = 0..14)
      for (let iy = 0; iy <= 14; iy += 1) {
        const hex = iy <= 3 ? P.pilingBluestoneLight : iy === 14 ? P.bitterBambooWeathered : P.limeWallCream;
        const part = iy === 14 ? PART_SECONDARY : PART_PRIMARY;
        grid.fillBox(-19, iy, -16, 18, iy, -16, part, hex);
        grid.fillBox(-19, iy, 3, 3, iy, 3, part, hex);
        grid.fillBox(-19, iy, -16, -19, iy, 3, part, hex);
        grid.fillBox(18, iy, -16, 18, iy, 15, part, hex);
      }
      // Front-left main bazaar entrance on iz = 3 (doorCenterX = -1.5m => ix in [-9..-4], 6 voxels = 1.50m clear width)
      grid.carveBox(-9, 0, 3, -4, 9, 3);
      grid.fillBox(-10, 0, 3, -10, 10, 3, PART_SECONDARY, P.bitterBambooWeathered);
      grid.fillBox(-3, 0, 3, -3, 10, 3, PART_SECONDARY, P.bitterBambooWeathered);
      grid.fillBox(-10, 10, 3, -3, 10, 3, PART_SECONDARY, P.bitterBambooWeathered);

      // Open L-wing covered bamboo colonnade arcade (ix = 4..18, iz = 4..15)
      for (const [px, pz] of [
        [4, 8],
        [4, 14],
        [11, 14],
        [17, 14],
      ]) {
        grid.fillBox(px, 0, pz, px + 1, 12, pz + 1, PART_SECONDARY, P.bitterBambooFresh);
      }
      grid.fillBox(4, 12, 3, 18, 13, 15, PART_SECONDARY, P.bitterBambooWeathered);
      // Indigo market awning banner & herbal spore lantern
      grid.fillBox(4, 9, 9, 4, 11, 13, PART_SECONDARY, P.indigoCanopyBlue);
      grid.fillBox(-14, 7, 4, -13, 9, 4, PART_SECONDARY, P.sporeGlowAmber);
      grid.fillBox(-14, 10, 3, -13, 10, 4, PART_SECONDARY, P.bitterBambooWeathered);

      // Market herb display stalls inside main hall & boardwalk
      grid.fillBox(-15, 0, -12, -8, 3, -9, PART_SECONDARY, P.camphorWoodWarm);
      grid.fillBox(-2, 0, -12, 6, 3, -9, PART_SECONDARY, P.camphorWoodWarm);

      // Detachable L-wing pitched reed-and-tile roof (iy = 15..19 on main hall, iy = 14..17 on L-wing)
      for (let r = 0; r < 5; r += 1) {
        const iy = 15 + r;
        const z0 = -17 + r * 2;
        const z1 = 4 - r * 2;
        if (z0 > z1) break;
        if (r === 4 || z1 - z0 <= 3) {
          grid.fillBox(-20, iy, z0, 19, iy, z1, PART_ROOF, P.awningSedgeBlackBrown);
        } else {
          grid.fillBox(-20, iy, z0, 19, iy, z0 + 2, PART_ROOF, P.reedTileUmber);
          grid.fillBox(-20, iy, z1 - 2, 19, iy, z1, PART_ROOF, P.reedTileUmber);
          const gz0 = Math.max(-16, z0 + 1);
          const gz1 = Math.min(3, z1 - 1);
          if (gz1 >= gz0) {
            grid.fillBox(-19, iy, gz0, -19, iy, gz1, PART_PRIMARY, P.limeWallCream);
            grid.fillBox(18, iy, gz0, 18, iy, gz1, PART_PRIMARY, P.limeWallCream);
          }
        }
      }
      for (let r = 0; r < 4; r += 1) {
        const iy = 14 + r;
        const x0 = 3 + r * 2;
        const x1 = 19 - r * 2;
        if (x0 > x1) break;
        grid.fillBox(x0, iy, 3, x1, iy, 16, PART_ROOF, r === 3 ? P.awningSedgeBlackBrown : P.reedTileUmber);
      }
      break;
    }

    case 'alembic_elixir_apothecarion': {
      // Leasable 12x10 @ 0.75m (9.0m x 7.5m => ix in -18..17, iz in -15..14), -2.2m skirt (iy = -9..-1)
      grid.fillBox(-18, -9, -15, 17, -5, 14, PART_PRIMARY, P.pilingBluestoneDark);
      grid.fillBox(-18, -4, -15, 17, -1, 14, PART_PRIMARY, P.pilingBluestoneLight);
      for (const [bx0, bz0, bx1, bz1] of [
        [-19, -16, -18, -15],
        [17, -16, 18, -15],
        [-19, 14, -18, 15],
        [17, 14, 18, 15],
      ]) {
        grid.fillBox(bx0, -9, bz0, bx1, -2, bz1, PART_PRIMARY, P.mireMossOlive);
      }

      // Two-tone celadon-stone & bitter-bamboo checkerboard placement grid floor (iy = -1)
      for (let iz = -14; iz <= 13; iz += 1) {
        const tz = Math.floor((iz + 14) / 6);
        for (let ix = -17; ix <= 16; ix += 1) {
          const tx = Math.floor((ix + 17) / 6);
          grid.set(ix, -1, iz, PART_SECONDARY, ((tx + tz) & 1) === 0 ? P.bitterBambooFresh : P.pilingBluestoneLight);
        }
      }

      // Exterior walls (iy = 0..13, ceilingH = 3.50m = 14 voxels)
      for (let iy = 0; iy <= 13; iy += 1) {
        const hex = iy <= 2 ? P.pilingBluestoneLight : iy === 13 ? P.camphorWoodDark : P.limeWallCream;
        grid.fillBox(-18, iy, 14, 17, iy, 14, PART_PRIMARY, hex);
        grid.fillBox(-18, iy, -15, 17, iy, -15, PART_PRIMARY, hex);
        grid.fillBox(-18, iy, -15, -18, iy, 14, PART_PRIMARY, hex);
        grid.fillBox(17, iy, -15, 17, iy, 14, PART_PRIMARY, hex);
      }
      // Front entrance doorway (-3..2 => 1.50m >= 1.3m, iy = 0..9 => 2.50m) + stone doorstep
      grid.carveBox(-3, 0, 14, 2, 9, 14);
      grid.fillBox(-4, 0, 14, -4, 10, 14, PART_PRIMARY, P.camphorWoodDark);
      grid.fillBox(3, 0, 14, 3, 10, 14, PART_PRIMARY, P.camphorWoodDark);
      grid.fillBox(-4, 10, 14, 3, 10, 14, PART_PRIMARY, P.camphorWoodDark);
      grid.fillBox(-3, -1, 14, 2, -1, 14, PART_SECONDARY, P.pilingBluestoneLight);
      grid.fillBox(-3, -9, 15, 2, -1, 15, PART_SECONDARY, P.pilingBluestoneLight);

      // Framed side apothecary windows
      grid.carveBox(-18, 4, 3, -18, 8, 7);
      grid.carveBox(17, 4, 3, 17, 8, 7);

      // Interior partition wall dividing Front Prescription Shop & Rear Alembic Cleanroom (iz = -2)
      grid.fillBox(-17, 0, -2, 16, 13, -2, PART_PRIMARY, P.bitterBambooWeathered);
      grid.carveBox(-3, 0, -2, 2, 8, -2);
      grid.fillBox(-3, -1, -2, 2, -1, -2, PART_SECONDARY, P.pilingBluestoneLight);

      // Workstation anchor plinths + Front hanging-gourd wooden lease signboard (ix = -10..-8, iz = 16)
      grid.fillBox(-8, 0, 3, -5, 0, 4, PART_TRIM, P.camphorWoodWarm);
      grid.fillBox(-8, 0, -7, -5, 0, -6, PART_TRIM, P.alembicCopper);

      grid.fillBox(-9, 6, 14, -9, 7, 14, PART_TRIM, P.camphorWoodDark);
      grid.fillBox(-10, 7, 16, -8, 7, 16, PART_TRIM, P.camphorWoodDark);
      grid.set(-9, 7, 15, PART_TRIM, P.camphorWoodDark);
      grid.set(-9, 6, 15, PART_TRIM, P.camphorWoodDark);
      grid.fillBox(-10, 5, 16, -8, 6, 16, PART_TRIM, P.camphorWoodWarm);
      // Celadon hanging medicine gourd charm beside the lease plaque
      grid.fillBox(-9, 3, 16, -9, 4, 16, PART_TRIM, P.celadonPorcelain);

      // Detachable skylight clerestory reed-tile roof (iy = 14..18) + alchemy vent chimney
      for (let r = 0; r < 5; r += 1) {
        const iy = 14 + r;
        const x0 = -19 + r * 2;
        const x1 = 18 - r * 2;
        const z0 = -16 + r * 2;
        const z1 = 15 - r * 2;
        if (x0 > x1 || z0 > z1) break;
        if (r === 4) {
          grid.fillBox(x0, iy, z0, x1, iy, z0 + 1, PART_ROOF, P.awningSedgeBlackBrown);
          grid.fillBox(x0, iy, z1 - 1, x1, iy, z1, PART_ROOF, P.awningSedgeBlackBrown);
          grid.fillBox(x0, iy, z0, x0 + 1, iy, z1, PART_ROOF, P.awningSedgeBlackBrown);
          grid.fillBox(x1 - 1, iy, z0, x1, iy, z1, PART_ROOF, P.awningSedgeBlackBrown);
        } else {
          grid.fillBox(x0, iy, z0, x1, iy, z0 + 2, PART_ROOF, P.reedTileUmber);
          grid.fillBox(x0, iy, z1 - 2, x1, iy, z1, PART_ROOF, P.reedTileUmber);
          grid.fillBox(x0, iy, z0 + 2, x0 + 2, iy, z1 - 2, PART_ROOF, P.reedTileUmber);
          grid.fillBox(x1 - 2, iy, z0 + 2, x1, iy, z1 - 2, PART_ROOF, P.reedTileUmber);
        }
      }
      grid.fillBox(13, 0, -15, 14, 19, -14, PART_PRIMARY, P.pilingBluestoneDark);
      break;
    }

    case 'hundred_herb_drawer_cabinet': {
      // 3x1 camphorwood apothecary dispensing counter + upper multi-drawer herb cabinet back-rack
      grid.fillBox(-19, 0, -6, 18, 1, 5, PART_PRIMARY, P.camphorWoodDark);
      // Front dispensing counter desk (-19..18, iy = 2..15, iz = -1..5)
      grid.fillBox(-19, 2, -1, 18, 14, 5, PART_PRIMARY, P.camphorWoodWarm);
      grid.fillBox(-20, 15, -2, 19, 15, 6, PART_PRIMARY, P.camphorWoodDark);
      // Rear tall hundred-herb drawer wall (-19..18, iy = 2..25, iz = -6..-2)
      grid.fillBox(-19, 2, -6, 18, 25, -2, PART_PRIMARY, P.camphorWoodDark);
      // Brass drawer pull rows (grouped horizontally as stepped brass bands to stay ultra-low primitive count)
      for (const dy of [6, 11, 17, 22]) {
        grid.fillBox(-17, dy, -1, -3, dy, -1, PART_SECONDARY, P.agedBronzeBell);
        grid.fillBox(2, dy, -1, 16, dy, -1, PART_SECONDARY, P.agedBronzeBell);
      }
      // Countertop brass mortar-and-pestle + dispensing scale + celadon jar
      grid.fillBox(-12, 16, 1, -9, 18, 3, PART_SECONDARY, P.agedBronzeBell);
      grid.fillBox(4, 16, 1, 8, 19, 3, PART_SECONDARY, P.celadonPorcelain);
      break;
    }

    case 'copper_gourd_alembic_still': {
      // 2x1 bluestone charcoal furnace + hammered-copper double-bulb gourd retort + stepped swan-neck condenser
      grid.fillBox(-13, 0, -5, 12, 2, 4, PART_PRIMARY, P.pilingBluestoneDark);
      // Left bluestone hearth box (-12..-2, iy = 3..9) with glowing charcoal vent
      grid.fillBox(-12, 3, -4, -2, 9, 3, PART_PRIMARY, P.pilingBluestoneLight);
      grid.fillBox(-8, 4, 3, -6, 6, 3, PART_SECONDARY, P.sporeGlowAmber);
      // Copper double-bulb gourd alembic boiler (-10..-4, iy = 10..21)
      grid.fillBox(-10, 10, -3, -4, 15, 2, PART_SECONDARY, P.alembicCopper);
      grid.fillBox(-9, 16, -2, -5, 20, 1, PART_SECONDARY, P.alembicCopper);
      grid.fillBox(-8, 21, -1, -6, 23, 0, PART_SECONDARY, P.agedBronzeBell);
      // Stepped swan-neck copper vapor bridge (-6..6, iy = 18..23) descending into condenser jar
      grid.fillBox(-6, 22, -1, 2, 23, 0, PART_SECONDARY, P.alembicCopper);
      grid.fillBox(1, 17, -1, 6, 22, 0, PART_SECONDARY, P.alembicCopper);
      // Right bamboo cooling stand + celadon essential-oil receiver jar (2..10, iy = 3..17)
      grid.fillBox(2, 3, -4, 10, 8, 3, PART_PRIMARY, P.camphorWoodWarm);
      grid.fillBox(3, 9, -3, 9, 17, 2, PART_PRIMARY, P.celadonPorcelain);
      break;
    }

    case 'veiled_bamboo_apothecary_hat': {
      // Display neck block + stepped wide-brim bitter-bamboo conical-stepped hat + hanging cyan gauze veil
      grid.fillBox(-3, 0, -3, 2, 2, 2, PART_PRIMARY, P.camphorWoodDark);
      // Hanging semi-sheer cyan-jade mosquito veil ring grounded at iy = 0..8
      grid.fillBox(-9, 0, -9, 8, 8, -8, PART_SECONDARY, P.cyanGauzeVeil);
      grid.fillBox(-9, 0, 7, 8, 8, 8, PART_SECONDARY, P.cyanGauzeVeil);
      grid.fillBox(-9, 0, -8, -8, 8, 7, PART_SECONDARY, P.cyanGauzeVeil);
      grid.fillBox(7, 0, -8, 8, 8, 7, PART_SECONDARY, P.cyanGauzeVeil);
      // Wide stepped bitter-bamboo sun/rain brim (iy = 8..15)
      grid.fillBox(-10, 8, -10, 9, 9, 9, PART_PRIMARY, P.bitterBambooFresh);
      grid.fillBox(-8, 10, -8, 7, 11, 7, PART_PRIMARY, P.bitterBambooWeathered);
      grid.fillBox(-5, 12, -5, 4, 13, 4, PART_PRIMARY, P.bitterBambooFresh);
      grid.fillBox(-2, 14, -2, 1, 15, 1, PART_SECONDARY, P.indigoCanopyBlue);
      break;
    }

    case 'herb_pouch_sash_apron': {
      // Grounded display stand + indigo batik half-apron + waist belt + hanging celadon gourd & cinnabar sachet
      grid.fillBox(-4, 0, -3, 3, 1, 2, PART_PRIMARY, P.camphorWoodDark);
      grid.fillBox(-7, 2, -2, 6, 17, 1, PART_SECONDARY, P.indigoCanopyBlue);
      // Batik cream herbal hem border & front patch pockets
      grid.fillBox(-7, 2, 1, 6, 4, 2, PART_SECONDARY, P.limeWallCream);
      grid.fillBox(-5, 7, 1, -1, 12, 2, PART_SECONDARY, P.indigoBatikMid);
      grid.fillBox(1, 7, 1, 5, 12, 2, PART_SECONDARY, P.indigoBatikMid);
      // Wide woven bamboo-and-cloth waist sash (iy = 17..21)
      grid.fillBox(-8, 17, -3, 7, 21, 2, PART_PRIMARY, P.bitterBambooWeathered);
      // Left hanging celadon medicine gourd + right cinnabar mugwort sachet
      grid.fillBox(-9, 11, -1, -8, 17, 1, PART_PRIMARY, P.celadonPorcelain);
      grid.fillBox(7, 12, -1, 8, 17, 1, PART_PRIMARY, P.cinnabarSealRed);
      break;
    }

    case 'jade_pestle_censer_wand': {
      // Carved wood stand + celadon-jade octagonal pestle wand + perforated bronze censer guard & twin bells
      grid.fillBox(-3, 0, -3, 2, 1, 2, PART_SECONDARY, P.camphorWoodDark);
      grid.fillBox(-1, 2, -1, 0, 21, 0, PART_PRIMARY, P.celadonDeep);
      // Perforated bronze miasma-censer handguard + twin hanging bronze bells
      grid.fillBox(-3, 18, -2, 2, 21, 1, PART_SECONDARY, P.agedBronzeBell);
      grid.fillBox(-4, 15, -1, -3, 18, 0, PART_SECONDARY, P.agedBronzeBell);
      grid.fillBox(2, 15, -1, 3, 18, 0, PART_SECONDARY, P.agedBronzeBell);
      // Faceted celadon-jade apothecary pestle head (iy = 22..30)
      grid.fillBox(-2, 22, -2, 1, 29, 1, PART_PRIMARY, P.celadonPorcelain);
      grid.fillBox(-1, 29, -1, 0, 30, 0, PART_PRIMARY, P.sporeGlowCyan);
      break;
    }

    case 'mist_bamboo_tube_zither': {
      // Horizontal aged bitter-bamboo resonator tube zither on twin camphorwood trestle feet + 7 strings & jade bridges
      grid.fillBox(-14, 0, -4, -11, 2, 3, PART_SECONDARY, P.camphorWoodDark);
      grid.fillBox(10, 0, -4, 13, 2, 3, PART_SECONDARY, P.camphorWoodDark);
      // Hollowed thick aged bitter-bamboo culm resonator (-17..16, iy = 2..6, iz = -4..3)
      grid.fillBox(-17, 2, -4, 16, 6, 3, PART_PRIMARY, P.bitterBambooFresh);
      // Bamboo nodal end caps & bronze tuning pegs
      grid.fillBox(-18, 2, -5, -17, 7, 4, PART_PRIMARY, P.bitterBambooWeathered);
      grid.fillBox(16, 2, -5, 17, 7, 4, PART_PRIMARY, P.bitterBambooWeathered);
      grid.fillBox(-16, 7, -3, -15, 8, 2, PART_SECONDARY, P.agedBronzeBell);
      grid.fillBox(14, 7, -3, 15, 8, 2, PART_SECONDARY, P.agedBronzeBell);
      // Celadon-jade diagonal bridges + raised taut string deck
      grid.fillBox(-4, 7, -3, -3, 8, 2, PART_PRIMARY, P.celadonPorcelain);
      grid.fillBox(4, 7, -3, 5, 8, 2, PART_PRIMARY, P.celadonPorcelain);
      grid.fillBox(-15, 7, -2, 14, 7, 1, PART_SECONDARY, P.honeysuckleGold);
      break;
    }

    case 'herbal_tortoise_jelly_bowl': {
      // Single-material (PART_PRIMARY, 1 draw call) celadon lotus-petal bowl with black herbal jelly cubes & golden honey glaze
      grid.fillBox(-4, 0, -4, 3, 1, 3, PART_PRIMARY, P.celadonDeep);
      grid.fillBox(-6, 2, -6, 5, 4, 5, PART_PRIMARY, P.celadonPorcelain);
      grid.fillBox(-7, 4, -7, 6, 7, 6, PART_PRIMARY, P.celadonPorcelain);
      grid.carveBox(-5, 5, -5, 4, 7, 4);
      // Glossy dark herbal tortoise-plastron jelly cubes + golden honeysuckle honey drizzle + celadon spoon
      grid.fillBox(-5, 5, -5, 4, 6, 4, PART_PRIMARY, P.herbalJellyBlack);
      grid.fillBox(-3, 7, -3, 2, 7, 2, PART_PRIMARY, P.honeysuckleGold);
      grid.set(-2, 7, -1, PART_PRIMARY, P.herbalJellyBlack);
      grid.set(1, 7, 1, PART_PRIMARY, P.herbalJellyBlack);
      grid.fillBox(3, 7, 0, 7, 8, 1, PART_PRIMARY, P.celadonPorcelain);
      break;
    }

    case 'five_flower_cooling_tea_jug': {
      // Single-material (PART_PRIMARY, 1 draw call) bamboo-jacketed stoneware cooling-tea jug + overhead woven handle + teacup
      grid.fillBox(-6, 0, -4, 2, 1, 3, PART_PRIMARY, P.bitterBambooWeathered);
      grid.fillBox(-7, 2, -5, 3, 9, 4, PART_PRIMARY, P.bitterBambooFresh);
      grid.fillBox(-6, 9, -4, 2, 11, 3, PART_PRIMARY, P.camphorWoodDark);
      // Spout on +X and arched bitter-bamboo carry handle above
      grid.fillBox(3, 6, -1, 5, 9, 0, PART_PRIMARY, P.camphorWoodDark);
      grid.fillBox(-6, 11, -1, -5, 15, 0, PART_PRIMARY, P.bitterBambooWeathered);
      grid.fillBox(1, 11, -1, 2, 15, 0, PART_PRIMARY, P.bitterBambooWeathered);
      grid.fillBox(-6, 15, -1, 2, 16, 0, PART_PRIMARY, P.bitterBambooFresh);
      // Companion celadon teacup filled with amber five-flower cooling tea on wooden tray base
      grid.fillBox(2, 0, -3, 7, 1, 2, PART_PRIMARY, P.bitterBambooWeathered);
      grid.fillBox(4, 1, -2, 7, 4, 1, PART_PRIMARY, P.celadonPorcelain);
      grid.fillBox(5, 4, -1, 6, 4, 0, PART_PRIMARY, P.coolingTeaAmber);
      break;
    }

    case 'poled_bamboo_apothecary_raft': {
      // Shallow-draft (minY = -0.35m at iy = -3, voxel = 0.125m) bitter-bamboo flat-bottom raft + black sedge awning
      // Submerged & waterline bundled bitter-bamboo pontoon logs (iy = -3..-1, iz = -19..18)
      grid.fillBox(-8, -3, -18, 7, -1, 17, PART_PRIMARY, P.bitterBambooWeathered);
      // Upturned prow (+Z, iz = 18..21) & stern punting platform (-Z, iz = -21..-19)
      grid.fillBox(-7, -2, 18, 6, 0, 19, PART_PRIMARY, P.bitterBambooFresh);
      grid.fillBox(-6, -1, 20, 5, 1, 21, PART_PRIMARY, P.bitterBambooFresh);
      grid.fillBox(-7, -2, -21, 6, 0, -19, PART_PRIMARY, P.bitterBambooWeathered);

      // Flat cross-lashed bamboo deck (iy = 0..1) + cinnabar lashing crossbeams
      grid.fillBox(-8, 0, -19, 7, 1, 18, PART_PRIMARY, P.bitterBambooFresh);
      grid.fillBox(-9, 1, -14, 8, 1, -13, PART_SECONDARY, P.camphorWoodDark);
      grid.fillBox(-9, 1, 0, 8, 1, 1, PART_SECONDARY, P.camphorWoodDark);
      grid.fillBox(-9, 1, 12, 8, 1, 13, PART_SECONDARY, P.camphorWoodDark);

      // Midships black-brown woven sedge-reed arched awning cabin (乌篷, iz = -8..7, iy = 2..11)
      grid.fillBox(-7, 2, -8, -6, 8, 7, PART_SECONDARY, P.awningSedgeBlackBrown);
      grid.fillBox(5, 2, -8, 6, 8, 7, PART_SECONDARY, P.awningSedgeBlackBrown);
      grid.fillBox(-6, 8, -8, 5, 9, 7, PART_SECONDARY, P.awningSedgeBlackBrown);
      grid.fillBox(-4, 10, -8, 3, 11, 7, PART_SECONDARY, P.reedTileUmber);

      // Woven herb baskets & hanging prow apothecary spore lantern + long bamboo punting pole along starboard
      grid.fillBox(-5, 2, -5, -1, 5, -1, PART_PRIMARY, P.camphorWoodWarm);
      grid.fillBox(1, 2, 1, 4, 5, 5, PART_PRIMARY, P.celadonDeep);
      grid.fillBox(7, 2, -20, 7, 2, 14, PART_PRIMARY, P.bitterBambooFresh);
      grid.fillBox(-1, 2, 19, 0, 6, 20, PART_PRIMARY, P.bitterBambooWeathered);
      grid.fillBox(-1, 5, 21, 0, 6, 21, PART_SECONDARY, P.sporeGlowAmber);
      break;
    }

    case 'lantern_spore_mire_toad':
    default: {
      // Quadruped giant mire toad grounded on 4 webbed feet at iy = 0 + dorsal bioluminescent spore sacs (PART_SECONDARY)
      // Four broad webbed amphibian feet grounded on y = 0
      grid.fillBox(-10, 0, 4, -5, 2, 10, PART_PRIMARY, P.toadSkinMireGreen);
      grid.fillBox(4, 0, 4, 9, 2, 10, PART_PRIMARY, P.toadSkinMireGreen);
      grid.fillBox(-11, 0, -11, -5, 3, -4, PART_PRIMARY, P.toadSkinMireGreen);
      grid.fillBox(4, 0, -11, 10, 3, -4, PART_PRIMARY, P.toadSkinMireGreen);

      // Muscular squatting limbs bridging feet into wide low-slung torso
      grid.fillBox(-9, 2, 4, -5, 7, 8, PART_PRIMARY, P.toadSkinMireGreen);
      grid.fillBox(4, 2, 4, 8, 7, 8, PART_PRIMARY, P.toadSkinMireGreen);
      grid.fillBox(-10, 3, -10, -5, 9, -4, PART_PRIMARY, P.toadSkinMireGreen);
      grid.fillBox(4, 3, -10, 9, 9, -4, PART_PRIMARY, P.toadSkinMireGreen);

      // Pale throat/belly sac (resting down to iy = 2..10) + broad mossy warty torso & wide jaw head
      grid.fillBox(-6, 2, -8, 5, 6, 10, PART_PRIMARY, P.toadBellyPale);
      grid.fillBox(-8, 5, -10, 7, 14, 9, PART_PRIMARY, P.toadSkinMireGreen);
      grid.fillBox(-7, 6, 8, 6, 13, 12, PART_PRIMARY, P.toadSkinMireGreen);
      grid.fillBox(-6, 5, 10, 5, 8, 12, PART_PRIMARY, P.toadBellyPale);

      // Raised golden amphibian eye ridges
      grid.fillBox(-6, 13, 8, -4, 16, 10, PART_SECONDARY, P.sporeGlowAmber);
      grid.fillBox(3, 13, 8, 5, 16, 10, PART_SECONDARY, P.sporeGlowAmber);

      // Dorsal symbiotic bioluminescent lantern-spore sacs (cyan & amber stepped fungal bulbs, iy = 14..20)
      grid.fillBox(-3, 14, -4, 2, 20, 1, PART_SECONDARY, P.sporeGlowCyan);
      grid.fillBox(-2, 20, -3, 1, 21, 0, PART_SECONDARY, P.sporeGlowAmber);
      grid.fillBox(-7, 14, -8, -4, 18, -5, PART_SECONDARY, P.sporeGlowAmber);
      grid.fillBox(3, 14, -7, 6, 18, -4, PART_SECONDARY, P.sporeGlowCyan);
      grid.fillBox(-5, 14, 1, -2, 17, 4, PART_SECONDARY, P.mireMossOlive);
      break;
    }
  }

  return { grid, env };
}

/**
 * Strict 6-neighborhood BFS seeded at `grid.minY` (bottom foundation/keel/feet plane).
 */
export function verifyMistfenMarketZeroFloating6N(grid) {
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

export function greedyMergeMistfenMarketBoxes(grid, targetPart) {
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

function buildBuffersFromBoxes(grid, boxes, voxelSizeMeters, env) {
  const positions = [];
  const normals = [];
  const colors = [];
  const indices = [];
  let vertexCursor = 0;
  let quadCount = 0;

  const toWorldY = (iy) => {
    if (env.submergedMinY !== undefined && iy <= env.minY) {
      return env.submergedMinY;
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
      roughness: 0.84,
      metalness: 0.08,
    });
  }
  return {
    isMaterial: true,
    name: key,
    vertexColors: true,
    roughness: 0.84,
    metalness: 0.08,
    disposed: false,
    dispose() {
      this.disposed = true;
    },
  };
}

function createMeshObj(threeNs, geometry, material, name) {
  if (threeNs && typeof threeNs.Mesh === 'function') {
    const m = new threeNs.Mesh(geometry, material);
    m.name = name;
    return m;
  }
  return {
    isObject3D: true,
    isMesh: true,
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
 * Lazily builds the micro-voxel visual hierarchy for any of the 12 Mistfen Phase-2 assets,
 * verifies 6-neighborhood BFS zero-floating-voxel grounding, and tracks GPU handles in ctx.scope.
 */
export function buildMistfenMarketVisual(spec, ctx = {}) {
  const scope = ctx && typeof ctx.scope === 'object' && ctx.scope !== null ? ctx.scope : null;
  const threeNs = ctx && typeof ctx.three === 'object' && ctx.three !== null ? ctx.three : null;
  const externalMaterials =
    ctx && typeof ctx.sharedMaterials === 'object' && ctx.sharedMaterials !== null
      ? ctx.sharedMaterials
      : null;

  const { grid, env } = stampMistfenMarketGrid(spec, {
    prosperityState: ctx?.prosperityState || 'flourishing',
  });

  const connectivity = verifyMistfenMarketZeroFloating6N(grid);
  if (!connectivity.zeroFloatingVoxelsVerified) {
    throw new Error(
      `[buildMistfenMarketVisual] Floating voxels detected in "${spec.id}": ${connectivity.floatingVoxelCount}`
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

  const matKeys = MISTFEN_MARKET_MATERIALS[spec.materialGroupKey];
  const mat0 = resolveMat(matKeys[0]);
  const mat1 = matKeys.length > 1 ? resolveMat(matKeys[1]) : mat0;
  const mat2 = matKeys.length > 2 ? resolveMat(matKeys[2]) : mat1;

  const partDefinitions = [
    { part: PART_PRIMARY, suffix: 'primary', material: mat0, detachableRoof: false },
    { part: PART_SECONDARY, suffix: 'secondary', material: mat1, detachableRoof: false },
    { part: PART_TRIM, suffix: 'trim_plaque', material: mat2, detachableRoof: false },
    { part: PART_ROOF, suffix: 'cutaway_roof', material: mat2, detachableRoof: true },
  ];

  const rootGroup = createGroupObj(threeNs, spec.id);

  let totalPrimitives = 0;
  let totalVertices = 0;
  let totalQuads = 0;
  let drawCalls = 0;
  let roofMeshRef = null;

  for (const pd of partDefinitions) {
    const boxes = greedyMergeMistfenMarketBoxes(grid, pd.part);
    if (boxes.length === 0) continue;

    const buffers = buildBuffersFromBoxes(grid, boxes, spec.voxelSizeMeters, env);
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

    const mesh = createMeshObj(threeNs, geom, pd.material, `${spec.id}_${pd.suffix}`);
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
