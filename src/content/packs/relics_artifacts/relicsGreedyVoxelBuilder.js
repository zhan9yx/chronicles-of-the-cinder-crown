/**
 * @file src/content/packs/relics_artifacts/relicsGreedyVoxelBuilder.js
 * Lazy micro-voxel greedy geometry builder for 21 F~SSS relics, magic cores, dimensional
 * satchels, cursed heirlooms, guild investigation exhibits, and regional curios (Round C5 C5-06).
 *
 * Sculpting highlights:
 *   - Molded stepped wood/stone pedestals with brass corner shoes, recessed inscription grooves,
 *     front engraved brass plaques, and tufted velvet cushions (`stampMoldedVelvetPedestal`).
 *   - Hinged brass-clasp relief lockboxes with rear twin barrel hinges, recessed side friezes,
 *     false-bottom secret ledger drawers, and crimson wax security seals.
 *   - Crimson wax-sealed parchment scroll cases, cracked mithril appraiser loupes, suspended
 *     survey brass plumb-bob reliquaries, and amber-entombed crystal-beetle cores.
 *   - Dual diegetic visual states (`ctx.isAppraised === false` calcified dust/moss encrustation vs
 *     `ctx.isAppraised !== false` radiant gemstone/metal gleam), 6-neighborhood BFS zero-floating-voxel
 *     guarantee, and ResourceScope zero-leak deterministic disposal.
 */

import { SHARED_RELIC_MATERIAL_KEYS } from './relicsArtifactsData.js';

export const RELIC_VOXEL_SIZE_METERS = 0.025;
export const PART_RELIC_BODY = 1;
export const PART_RELIC_GLEAM = 2;

const CALCIFIED_ASH_HEX = 0x747670;
const CALCIFIED_MOSS_HEX = 0x535f4f;
const CALCIFIED_SILT_HEX = 0x696358;
const CALCIFIED_SEAL_HEX = 0x5c6069;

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
  return (r << 16) | (g << 8) | b;
}

function darkenHex(hex, factor = 0.75) {
  const r = Math.max(0, Math.min(255, Math.round(((hex >> 16) & 0xff) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(((hex >> 8) & 0xff) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((hex & 0xff) * factor)));
  return (r << 16) | (g << 8) | b;
}

function hexToRgbNormalized(hex) {
  return [
    ((hex >> 16) & 0xff) / 255,
    ((hex >> 8) & 0xff) / 255,
    (hex & 0xff) / 255,
  ];
}

class RelicVoxelGrid3D {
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

  getColor(ix, iy, iz) {
    if (!this.inBounds(ix, iy, iz)) return 0;
    return this.colors[this.index(ix, iy, iz)];
  }

  fillBox(ix0, iy0, iz0, ix1, iy1, iz1, part, colorHex) {
    const xStart = Math.max(this.minX, Math.min(ix0, ix1));
    const xEnd = Math.min(this.maxX, Math.max(ix0, ix1));
    const yStart = Math.max(this.minY, Math.min(iy0, iy1));
    const yEnd = Math.min(this.maxY, Math.max(iy0, iy1));
    const zStart = Math.max(this.minZ, Math.min(iz0, iz1));
    const zEnd = Math.min(this.maxZ, Math.max(iz0, iz1));
    for (let iy = yStart; iy <= yEnd; iy += 1) {
      for (let iz = zStart; iz <= zEnd; iz += 1) {
        for (let ix = xStart; ix <= xEnd; ix += 1) {
          const idx = this.index(ix, iy, iz);
          this.parts[idx] = part;
          this.colors[idx] = colorHex >>> 0;
        }
      }
    }
  }

  carveBox(ix0, iy0, iz0, ix1, iy1, iz1) {
    const xStart = Math.max(this.minX, Math.min(ix0, ix1));
    const xEnd = Math.min(this.maxX, Math.max(ix0, ix1));
    const yStart = Math.max(this.minY, Math.min(iy0, iy1));
    const yEnd = Math.min(this.maxY, Math.max(iy0, iy1));
    const zStart = Math.max(this.minZ, Math.min(iz0, iz1));
    const zEnd = Math.min(this.maxZ, Math.max(iz0, iz1));
    for (let iy = yStart; iy <= yEnd; iy += 1) {
      for (let iz = zStart; iz <= zEnd; iz += 1) {
        for (let ix = xStart; ix <= xEnd; ix += 1) {
          const idx = this.index(ix, iy, iz);
          this.parts[idx] = 0;
          this.colors[idx] = 0;
        }
      }
    }
  }
}

const MOTIF_VOXEL_ENVELOPES = Object.freeze({
  faceted_voxel_orb: Object.freeze({ halfX: 6, topY: 15, halfZ: 6 }),
  buckled_satchel: Object.freeze({ halfX: 8, topY: 15, halfZ: 6 }),
  stepped_astrolabe: Object.freeze({ halfX: 7, topY: 17, halfZ: 5 }),
  stepped_chalice: Object.freeze({ halfX: 6, topY: 17, halfZ: 6 }),
  anvil_crystal_cluster: Object.freeze({ halfX: 7, topY: 18, halfZ: 7 }),
  faceted_phial: Object.freeze({ halfX: 5, topY: 17, halfZ: 5 }),
  stepped_chronometer: Object.freeze({ halfX: 6, topY: 16, halfZ: 5 }),
  obsidian_standing_mirror: Object.freeze({ halfX: 7, topY: 19, halfZ: 5 }),
  orrery_hollow_cube: Object.freeze({ halfX: 7, topY: 17, halfZ: 7 }),
  mythril_banded_trunk: Object.freeze({ halfX: 9, topY: 15, halfZ: 6 }),
  upright_display_scepter: Object.freeze({ halfX: 6, topY: 21, halfZ: 6 }),
  crowned_orichalcum_reliquary: Object.freeze({ halfX: 9, topY: 18, halfZ: 7 }),
  wax_sealed_scroll_case: Object.freeze({ halfX: 8, topY: 12, halfZ: 5 }),
  mithril_appraiser_loupe: Object.freeze({ halfX: 6, topY: 16, halfZ: 5 }),
  false_bottom_ledger_lockbox: Object.freeze({ halfX: 8, topY: 14, halfZ: 6 }),
  brass_plumb_reliquary: Object.freeze({ halfX: 7, topY: 18, halfZ: 5 }),
  heartwood_amber_core: Object.freeze({ halfX: 7, topY: 17, halfZ: 6 }),
});

/**
 * Computes grounded AabbBounds (min.y === 0) for a relic entry descriptor.
 */
export function computeRelicSpatialEnvelope(spec) {
  const env = MOTIF_VOXEL_ENVELOPES[spec.sculptMotif] || MOTIF_VOXEL_ENVELOPES.faceted_voxel_orb;
  const v = RELIC_VOXEL_SIZE_METERS;
  const bounds = Object.freeze({
    min: Object.freeze({
      x: Math.round(-env.halfX * v * 10000) / 10000,
      y: 0,
      z: Math.round(-env.halfZ * v * 10000) / 10000,
    }),
    max: Object.freeze({
      x: Math.round(env.halfX * v * 10000) / 10000,
      y: Math.round(env.topY * v * 10000) / 10000,
      z: Math.round(env.halfZ * v * 10000) / 10000,
    }),
  });
  return { env, bounds };
}

function resolveRelicPalette(spec, isAppraised) {
  const p = spec.palette;
  const pedestalWood = p.pedestalWoodHex ?? darkenHex(p.bodySecondaryHex, 0.8);
  const velvet = p.velvetHex ?? 0x781e2d;
  const brassTrim = p.brassTrimHex ?? 0xd1a249;
  const waxSeal = p.waxSealHex ?? 0xc22226;
  const parchment = 0xefe3c6;

  if (isAppraised) {
    return {
      bodyPrimary: p.bodyPrimaryHex,
      bodySecondary: p.bodySecondaryHex,
      pedestalBase: darkenHex(pedestalWood, 0.78),
      pedestalMid: pedestalWood,
      grooveDark: darkenHex(p.bodySecondaryHex, 0.58),
      velvetCushion: velvet,
      velvetPiping: blendHex(velvet, brassTrim, 0.38),
      brassTrim,
      waxSeal,
      parchment,
      gleamPrimary: p.gleamPrimaryHex,
      gleamAccent: p.gleamAccentHex,
      crust: CALCIFIED_MOSS_HEX,
    };
  }
  return {
    bodyPrimary: blendHex(p.bodyPrimaryHex, CALCIFIED_ASH_HEX, 0.74),
    bodySecondary: blendHex(p.bodySecondaryHex, CALCIFIED_MOSS_HEX, 0.7),
    pedestalBase: blendHex(pedestalWood, CALCIFIED_SILT_HEX, 0.76),
    pedestalMid: blendHex(pedestalWood, CALCIFIED_ASH_HEX, 0.72),
    grooveDark: darkenHex(CALCIFIED_MOSS_HEX, 0.72),
    velvetCushion: blendHex(velvet, CALCIFIED_SILT_HEX, 0.78),
    velvetPiping: blendHex(brassTrim, CALCIFIED_ASH_HEX, 0.75),
    brassTrim: blendHex(brassTrim, CALCIFIED_SEAL_HEX, 0.76),
    waxSeal: blendHex(waxSeal, CALCIFIED_SILT_HEX, 0.72),
    parchment: blendHex(parchment, CALCIFIED_ASH_HEX, 0.68),
    gleamPrimary: blendHex(p.gleamPrimaryHex, CALCIFIED_SEAL_HEX, 0.78),
    gleamAccent: blendHex(p.gleamAccentHex, CALCIFIED_ASH_HEX, 0.76),
    crust: CALCIFIED_MOSS_HEX,
  };
}

/**
 * Stamps a 3-tier molded architectural pedestal (`iy = 0..2`) with corner plinth moldings,
 * recessed side inscription grooves, front engraved brass nameplate, and tufted velvet cushion.
 */
function stampMoldedVelvetPedestal(grid, pal, halfW, halfD, options = {}) {
  const x0 = -halfW;
  const x1 = halfW - 1;
  const z0 = -halfD;
  const z1 = halfD - 1;

  // Tier 0 (iy = 0): Moulded base plinth with recessed side skirt channels (true 3D concavity)
  grid.fillBox(x0, 0, z0, x1, 0, z1, PART_RELIC_BODY, pal.pedestalBase);
  if (x1 - x0 >= 7 && z1 - z0 >= 5) {
    grid.carveBox(x0 + 2, 0, z0, x1 - 2, 0, z0);
    grid.carveBox(x0, 0, z0 + 2, x0, 0, z1 - 2);
    grid.carveBox(x1, 0, z0 + 2, x1, 0, z1 - 2);
  }
  // Brass corner plinth shoes on front two corners
  grid.set(x0, 0, z1, PART_RELIC_GLEAM, pal.brassTrim);
  grid.set(x1, 0, z1, PART_RELIC_GLEAM, pal.brassTrim);

  // Tier 1 (iy = 1): Stepped-in cornice collar + recessed inscription grooves + front brass plaque
  grid.fillBox(x0 + 1, 1, z0 + 1, x1 - 1, 1, z1 - 1, PART_RELIC_BODY, pal.pedestalMid);
  if (z1 - z0 >= 5) {
    grid.fillBox(x0 + 1, 1, z0 + 2, x0 + 1, 1, z1 - 2, PART_RELIC_BODY, pal.grooveDark);
    grid.fillBox(x1 - 1, 1, z0 + 2, x1 - 1, 1, z1 - 2, PART_RELIC_BODY, pal.grooveDark);
  }
  if (options.frontPlaque !== false) {
    const px0 = Math.max(x0 + 2, -2);
    const px1 = Math.min(x1 - 2, 1);
    grid.fillBox(px0, 1, z1, px1, 1, z1, PART_RELIC_GLEAM, pal.brassTrim);
  }

  // Tier 2 (iy = 2): Plush velvet cushion with piping border
  if (options.withVelvet !== false) {
    const vx0 = x0 + 1;
    const vx1 = x1 - 1;
    const vz0 = z0 + 1;
    const vz1 = z1 - 1;
    grid.fillBox(vx0, 2, vz0, vx1, 2, vz1, PART_RELIC_BODY, pal.velvetPiping);
    if (vx1 - vx0 >= 3 && vz1 - vz0 >= 3) {
      grid.fillBox(vx0 + 1, 2, vz0 + 1, vx1 - 1, 2, vz1 - 1, PART_RELIC_BODY, pal.velvetCushion);
    }
  }
}

/**
 * Stamps a small wax-sealed guild authentication scroll tube beside a pedestal relic.
 */
function stampSideWaxScrollTag(grid, pal, x0, x1, iy, iz) {
  grid.fillBox(x0, iy, iz, x1, iy, iz, PART_RELIC_BODY, pal.parchment);
  const sealX = Math.floor((x0 + x1) * 0.5);
  grid.set(sealX, iy, iz, PART_RELIC_GLEAM, pal.waxSeal);
}

/**
 * Stamps the stepped micro-voxel sculpt of a relic into a 3D grid grounded at iy === 0.
 */
export function stampRelicVoxelGrid(spec, options = {}) {
  const isAppraised =
    options.isAppraised !== undefined
      ? Boolean(options.isAppraised)
      : options.visualState !== 'unidentified';

  const { env, bounds } = computeRelicSpatialEnvelope(spec);
  const pal = resolveRelicPalette(spec, isAppraised);
  const grid = new RelicVoxelGrid3D(
    -env.halfX,
    env.halfX - 1,
    0,
    env.topY - 1,
    -env.halfZ,
    env.halfZ - 1
  );

  switch (spec.sculptMotif) {
    case 'faceted_voxel_orb': {
      stampMoldedVelvetPedestal(grid, pal, 5, 5);
      grid.fillBox(-3, 3, -1, -3, 7, 0, PART_RELIC_GLEAM, pal.brassTrim);
      grid.fillBox(2, 3, -1, 2, 7, 0, PART_RELIC_GLEAM, pal.brassTrim);
      grid.fillBox(-1, 3, -3, 0, 7, -3, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-1, 3, 2, 0, 7, 2, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-2, 3, -2, 1, 12, 1, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(-3, 5, -2, 2, 10, 1, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(-2, 5, -3, 1, 10, 2, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(-1, 6, -3, 0, 9, 2, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(-1, 12, -1, 0, 14, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      stampSideWaxScrollTag(grid, pal, -2, 1, 2, 4);
      break;
    }

    case 'buckled_satchel': {
      stampMoldedVelvetPedestal(grid, pal, 7, 5);
      grid.fillBox(-5, 3, -3, 4, 11, 2, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-6, 3, -2, -6, 8, 1, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(5, 3, -2, 5, 8, 1, PART_RELIC_BODY, pal.bodySecondary);
      grid.carveBox(-3, 5, -3, 2, 9, -3);
      grid.fillBox(-3, 5, -2, 2, 9, -2, PART_RELIC_BODY, pal.grooveDark);
      grid.fillBox(-5, 11, -2, 4, 12, 3, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-2, 13, -1, 1, 14, 0, PART_RELIC_BODY, pal.bodySecondary);
      grid.carveBox(-1, 13, -1, 0, 13, 0);
      grid.fillBox(-4, 4, 3, -3, 11, 3, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(2, 4, 3, 3, 11, 3, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-4, 6, 3, -3, 7, 3, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(2, 6, 3, 3, 7, 3, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(-1, 8, 3, 0, 9, 3, PART_RELIC_GLEAM, pal.gleamAccent);
      stampSideWaxScrollTag(grid, pal, -2, 2, 3, 3);
      break;
    }

    case 'stepped_astrolabe': {
      stampMoldedVelvetPedestal(grid, pal, 6, 4);
      grid.fillBox(-2, 3, -1, 1, 4, 0, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-4, 5, -1, 3, 5, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-5, 6, -1, -4, 13, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(3, 6, -1, 4, 13, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-4, 13, -1, 3, 14, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.set(-5, 9, 0, PART_RELIC_BODY, pal.grooveDark);
      grid.set(4, 9, 0, PART_RELIC_BODY, pal.grooveDark);
      grid.fillBox(-1, 15, -1, 0, 16, 0, PART_RELIC_GLEAM, pal.brassTrim);
      grid.fillBox(-3, 9, -1, 2, 10, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(-1, 6, -1, 0, 12, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(-2, 8, -2, 1, 11, 1, PART_RELIC_GLEAM, pal.gleamPrimary);
      break;
    }

    case 'stepped_chalice': {
      stampMoldedVelvetPedestal(grid, pal, 5, 5);
      grid.fillBox(-3, 3, -3, 2, 3, 2, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-1, 4, -1, 0, 9, 0, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-2, 6, -1, 1, 7, 0, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(-1, 6, -2, 0, 7, 1, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(-3, 9, -3, 2, 11, 2, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-4, 11, -4, 3, 15, 3, PART_RELIC_BODY, pal.bodyPrimary);
      grid.carveBox(-3, 13, -3, 2, 15, 2);
      grid.fillBox(-4, 12, -1, -4, 13, 0, PART_RELIC_BODY, pal.grooveDark);
      grid.fillBox(3, 12, -1, 3, 13, 0, PART_RELIC_BODY, pal.grooveDark);
      grid.fillBox(-3, 12, -3, 2, 12, 2, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.set(-4, 15, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.set(3, 15, -1, PART_RELIC_GLEAM, pal.gleamAccent);
      break;
    }

    case 'anvil_crystal_cluster': {
      stampMoldedVelvetPedestal(grid, pal, 6, 6);
      grid.fillBox(-4, 3, -4, 3, 4, 3, PART_RELIC_BODY, pal.bodyPrimary);
      grid.carveBox(-2, 4, -2, 1, 4, 1);
      grid.fillBox(-2, 4, -2, 1, 13, 1, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(-1, 13, -1, 0, 17, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(-4, 5, -1, -3, 11, 1, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(-4, 11, 0, -3, 13, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(2, 5, -2, 3, 12, 0, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(2, 12, -1, 3, 14, -1, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(-4, 4, 2, -2, 5, 3, PART_RELIC_GLEAM, pal.brassTrim);
      grid.fillBox(1, 4, -4, 3, 5, -3, PART_RELIC_GLEAM, pal.brassTrim);
      break;
    }

    case 'faceted_phial': {
      stampMoldedVelvetPedestal(grid, pal, 4, 4);
      grid.fillBox(-2, 3, -2, 1, 4, 1, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-2, 5, -2, 1, 11, 1, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(-3, 6, -1, 2, 10, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(-1, 6, -3, 0, 10, 2, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(-1, 11, -1, 0, 13, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-2, 13, -1, 1, 13, 0, PART_RELIC_GLEAM, pal.brassTrim);
      grid.set(1, 12, 1, PART_RELIC_GLEAM, pal.waxSeal);
      grid.fillBox(-1, 14, -1, 0, 16, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      break;
    }

    case 'stepped_chronometer': {
      stampMoldedVelvetPedestal(grid, pal, 5, 4);
      grid.fillBox(-3, 3, -2, 2, 9, -2, PART_RELIC_BODY, pal.pedestalMid);
      grid.fillBox(-3, 3, -1, 2, 11, 1, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-4, 4, -1, 3, 10, 1, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-2, 5, -1, 1, 9, -1, PART_RELIC_BODY, pal.grooveDark);
      grid.fillBox(-3, 4, 1, 2, 10, 1, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(-1, 6, 1, -1, 9, 1, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-1, 6, 1, 1, 6, 1, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(-1, 11, -1, 0, 13, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(-2, 13, -1, 1, 14, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(3, 3, 1, 3, 5, 2, PART_RELIC_GLEAM, pal.brassTrim);
      break;
    }

    case 'obsidian_standing_mirror': {
      stampMoldedVelvetPedestal(grid, pal, 6, 4);
      grid.fillBox(-4, 3, -1, 3, 4, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-5, 3, -1, -4, 15, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(3, 3, -1, 4, 15, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-5, 6, 0, -5, 12, 0, PART_RELIC_BODY, pal.grooveDark);
      grid.fillBox(4, 6, 0, 4, 12, 0, PART_RELIC_BODY, pal.grooveDark);
      grid.fillBox(-4, 15, -1, 3, 16, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-2, 16, -1, 1, 18, 0, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-3, 4, -1, 2, 14, -1, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(-2, 7, -1, -2, 12, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(1, 6, -1, 1, 11, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(3, 13, 1, 4, 14, 1, PART_RELIC_GLEAM, pal.waxSeal);
      break;
    }

    case 'orrery_hollow_cube': {
      stampMoldedVelvetPedestal(grid, pal, 6, 6);
      const corners = [
        [-5, -5, -4, -4],
        [3, -5, 4, -4],
        [-5, 3, -4, 4],
        [3, 3, 4, 4],
      ];
      for (const [x0, z0, x1, z1] of corners) {
        grid.fillBox(x0, 3, z0, x1, 14, z1, PART_RELIC_BODY, pal.bodyPrimary);
        grid.set(x0, 3, z0, PART_RELIC_GLEAM, pal.brassTrim);
        grid.set(x0, 14, z0, PART_RELIC_GLEAM, pal.brassTrim);
      }
      grid.fillBox(-5, 14, -5, 4, 15, -4, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-5, 14, 3, 4, 15, 4, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-5, 14, -4, -4, 15, 3, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(3, 14, -4, 4, 15, 3, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-1, 3, -1, 0, 15, 0, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-2, 7, -2, 1, 10, 1, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(-3, 8, -1, 2, 9, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(-1, 8, -3, 0, 9, 2, PART_RELIC_GLEAM, pal.gleamAccent);
      break;
    }

    case 'mythril_banded_trunk': {
      grid.fillBox(-8, 0, -5, -6, 1, -3, PART_RELIC_BODY, pal.pedestalBase);
      grid.fillBox(5, 0, -5, 7, 1, -3, PART_RELIC_BODY, pal.pedestalBase);
      grid.fillBox(-8, 0, 2, -6, 1, 4, PART_RELIC_BODY, pal.pedestalBase);
      grid.fillBox(5, 0, 2, 7, 1, 4, PART_RELIC_BODY, pal.pedestalBase);
      grid.fillBox(-8, 1, -5, 7, 10, 4, PART_RELIC_BODY, pal.bodyPrimary);
      grid.carveBox(-8, 3, -3, -8, 8, 2);
      grid.carveBox(7, 3, -3, 7, 8, 2);
      grid.fillBox(-7, 3, -3, -7, 8, 2, PART_RELIC_BODY, pal.grooveDark);
      grid.fillBox(6, 3, -3, 6, 8, 2, PART_RELIC_BODY, pal.grooveDark);
      grid.fillBox(-8, 10, -5, 7, 11, 4, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-7, 12, -4, 6, 13, 3, PART_RELIC_BODY, pal.bodyPrimary);
      for (const bx of [-6, -1, 4]) {
        grid.fillBox(bx, 1, -5, bx + 1, 12, -5, PART_RELIC_GLEAM, pal.gleamPrimary);
        grid.fillBox(bx, 1, 4, bx + 1, 12, 4, PART_RELIC_GLEAM, pal.gleamPrimary);
        grid.fillBox(bx, 12, -4, bx + 1, 14, 3, PART_RELIC_GLEAM, pal.gleamPrimary);
      }
      grid.fillBox(-5, 9, -5, -4, 11, -5, PART_RELIC_GLEAM, pal.brassTrim);
      grid.fillBox(3, 9, -5, 4, 11, -5, PART_RELIC_GLEAM, pal.brassTrim);
      grid.fillBox(-2, 6, 4, 1, 10, 4, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.set(2, 7, 4, PART_RELIC_GLEAM, pal.waxSeal);
      break;
    }

    case 'upright_display_scepter': {
      stampMoldedVelvetPedestal(grid, pal, 5, 5);
      grid.fillBox(-2, 3, -2, 1, 4, 1, PART_RELIC_BODY, pal.bodyPrimary);
      stampSideWaxScrollTag(grid, pal, -3, 2, 3, 3);
      grid.fillBox(-1, 5, -1, 0, 17, 0, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(-2, 9, -1, 1, 10, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-3, 14, -1, 2, 15, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(-4, 15, -1, -2, 18, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(1, 15, -1, 3, 18, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(-1, 17, -1, 0, 20, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      break;
    }

    case 'wax_sealed_scroll_case': {
      stampMoldedVelvetPedestal(grid, pal, 7, 4);
      grid.fillBox(-5, 3, -2, -4, 4, 1, PART_RELIC_BODY, pal.pedestalMid);
      grid.fillBox(3, 3, -2, 4, 4, 1, PART_RELIC_BODY, pal.pedestalMid);
      grid.fillBox(-6, 4, -2, 5, 8, 1, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-7, 5, -1, -7, 7, 0, PART_RELIC_GLEAM, pal.brassTrim);
      grid.fillBox(6, 5, -1, 6, 7, 0, PART_RELIC_GLEAM, pal.brassTrim);
      grid.fillBox(-3, 4, -2, -3, 8, 1, PART_RELIC_BODY, pal.grooveDark);
      grid.fillBox(2, 4, -2, 2, 8, 1, PART_RELIC_BODY, pal.grooveDark);
      grid.fillBox(-2, 3, 2, 2, 8, 2, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(-1, 4, 3, 1, 6, 3, PART_RELIC_GLEAM, pal.waxSeal);
      grid.set(0, 5, 3, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(-1, 9, -1, 0, 10, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      break;
    }

    case 'mithril_appraiser_loupe': {
      stampMoldedVelvetPedestal(grid, pal, 5, 4);
      grid.fillBox(-4, 3, -1, -3, 10, 0, PART_RELIC_GLEAM, pal.brassTrim);
      grid.fillBox(-2, 5, -1, 2, 6, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-2, 13, -1, 2, 14, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-3, 7, -1, -2, 12, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(2, 7, -1, 3, 12, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-1, 7, -1, 1, 12, 0, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.set(-1, 8, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.set(0, 9, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.set(1, 11, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(3, 9, 0, 4, 11, 1, PART_RELIC_GLEAM, pal.brassTrim);
      grid.set(4, 10, 1, PART_RELIC_GLEAM, pal.gleamAccent);
      break;
    }

    case 'false_bottom_ledger_lockbox': {
      grid.fillBox(-7, 0, -5, 6, 1, 3, PART_RELIC_BODY, pal.pedestalBase);
      grid.fillBox(-5, 1, 2, 4, 3, 5, PART_RELIC_BODY, pal.pedestalMid);
      grid.fillBox(-4, 3, 3, 3, 3, 4, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(1, 3, 4, 2, 3, 4, PART_RELIC_GLEAM, pal.waxSeal);
      grid.fillBox(-1, 2, 5, 0, 2, 5, PART_RELIC_GLEAM, pal.brassTrim);
      grid.fillBox(-7, 4, -5, 6, 10, 3, PART_RELIC_BODY, pal.bodyPrimary);
      grid.carveBox(-7, 6, -3, -7, 8, 1);
      grid.carveBox(6, 6, -3, 6, 8, 1);
      grid.fillBox(-6, 6, -3, -6, 8, 1, PART_RELIC_BODY, pal.grooveDark);
      grid.fillBox(5, 6, -3, 5, 8, 1, PART_RELIC_BODY, pal.grooveDark);
      grid.fillBox(-7, 11, -5, 6, 11, 3, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-6, 12, -4, 5, 13, 2, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-5, 10, -5, -4, 11, -5, PART_RELIC_GLEAM, pal.brassTrim);
      grid.fillBox(3, 10, -5, 4, 11, -5, PART_RELIC_GLEAM, pal.brassTrim);
      grid.fillBox(-2, 7, 3, 1, 11, 3, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.set(-4, 8, 3, PART_RELIC_GLEAM, pal.brassTrim);
      grid.set(3, 8, 3, PART_RELIC_GLEAM, pal.brassTrim);
      break;
    }

    case 'brass_plumb_reliquary': {
      stampMoldedVelvetPedestal(grid, pal, 6, 4);
      grid.fillBox(-2, 2, -1, 1, 2, 1, PART_RELIC_GLEAM, pal.brassTrim);
      grid.fillBox(-5, 3, -3, 4, 15, -2, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-3, 5, -2, -3, 13, -2, PART_RELIC_BODY, pal.grooveDark);
      grid.fillBox(2, 5, -2, 2, 13, -2, PART_RELIC_BODY, pal.grooveDark);
      grid.fillBox(-5, 3, -1, -4, 15, 1, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(3, 3, -1, 4, 15, 1, PART_RELIC_BODY, pal.bodySecondary);
      grid.set(-5, 6, 1, PART_RELIC_GLEAM, pal.brassTrim);
      grid.set(-5, 12, 1, PART_RELIC_GLEAM, pal.brassTrim);
      grid.set(4, 6, 1, PART_RELIC_GLEAM, pal.brassTrim);
      grid.set(4, 12, 1, PART_RELIC_GLEAM, pal.brassTrim);
      grid.fillBox(-5, 15, -3, 4, 16, 1, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-3, 16, -2, 2, 17, 0, PART_RELIC_GLEAM, pal.brassTrim);
      grid.fillBox(-1, 11, -1, 0, 14, 0, PART_RELIC_GLEAM, pal.brassTrim);
      grid.fillBox(-2, 7, -1, 1, 10, 1, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(-1, 4, 0, 0, 6, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      break;
    }

    case 'heartwood_amber_core': {
      stampMoldedVelvetPedestal(grid, pal, 6, 5);
      grid.fillBox(-4, 3, -2, -3, 8, 1, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(2, 3, -2, 3, 8, 1, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-2, 3, -3, 1, 6, -3, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-3, 3, -2, 2, 13, 2, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(-2, 13, -1, 1, 16, 1, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(-1, 7, 2, 0, 11, 2, PART_RELIC_BODY, pal.grooveDark);
      grid.fillBox(-2, 8, 2, 1, 10, 2, PART_RELIC_GLEAM, pal.gleamAccent);
      stampSideWaxScrollTag(grid, pal, -2, 1, 2, 4);
      break;
    }

    case 'crowned_orichalcum_reliquary':
    default: {
      stampMoldedVelvetPedestal(grid, pal, 8, 6);
      grid.fillBox(-6, 3, -4, 5, 10, 3, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-7, 3, -5, -6, 11, -4, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(5, 3, -5, 6, 11, -4, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-7, 3, 3, -6, 11, 4, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(5, 3, 3, 6, 11, 4, PART_RELIC_BODY, pal.bodySecondary);
      grid.carveBox(-6, 5, -2, -6, 8, 1);
      grid.carveBox(5, 5, -2, 5, 8, 1);
      grid.fillBox(-5, 5, -2, -5, 8, 1, PART_RELIC_BODY, pal.grooveDark);
      grid.fillBox(4, 5, -2, 4, 8, 1, PART_RELIC_BODY, pal.grooveDark);
      grid.fillBox(-4, 9, -4, -3, 11, -4, PART_RELIC_GLEAM, pal.brassTrim);
      grid.fillBox(2, 9, -4, 3, 11, -4, PART_RELIC_GLEAM, pal.brassTrim);
      grid.fillBox(-2, 5, 3, 1, 9, 4, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.set(2, 6, 3, PART_RELIC_GLEAM, pal.waxSeal);
      grid.fillBox(-6, 11, -4, 5, 12, 3, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-4, 13, -3, 3, 14, 2, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.carveBox(-2, 14, -1, 1, 14, 0);
      grid.fillBox(-4, 15, 1, -3, 16, 2, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(2, 15, 1, 3, 16, 2, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(-4, 15, -3, -3, 16, -2, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(2, 15, -3, 3, 16, -2, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(-1, 14, 1, 0, 17, 2, PART_RELIC_GLEAM, pal.gleamAccent);
      break;
    }
  }

  // In unidentified state, accrete grounded 6-connected calcified limestone & damp moss barnacles
  // into adjacent empty ground perimeter cells so unidentified geometry physically encrusts the relic
  if (!isAppraised) {
    const candidates = [];
    for (let iz = grid.minZ; iz <= grid.maxZ; iz += 1) {
      for (let ix = grid.minX; ix <= grid.maxX; ix += 1) {
        if (grid.getPart(ix, 0, iz) !== 0) continue;
        const hasGroundedNeighbor =
          grid.getPart(ix - 1, 0, iz) !== 0 ||
          grid.getPart(ix + 1, 0, iz) !== 0 ||
          grid.getPart(ix, 0, iz - 1) !== 0 ||
          grid.getPart(ix, 0, iz + 1) !== 0;
        if (hasGroundedNeighbor) {
          candidates.push([ix, iz]);
        }
      }
    }
    if (candidates.length > 0) {
      const [lx, lz] = candidates[0];
      grid.fillBox(lx, 0, lz, lx, 2, lz, PART_RELIC_BODY, pal.crust);
      const [rx, rz] = candidates[candidates.length - 1];
      grid.fillBox(rx, 0, rz, rx, 1, rz, PART_RELIC_BODY, CALCIFIED_ASH_HEX);
    }
  }

  return { grid, env, bounds, isAppraised };
}

/**
 * Strict 6-neighborhood BFS seeded at iy === 0 (ground/pedestal contact plane).
 */
export function verifyRelicZeroFloatingVoxels6N(grid) {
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

  for (let iz = grid.minZ; iz <= grid.maxZ; iz += 1) {
    for (let ix = grid.minX; ix <= grid.maxX; ix += 1) {
      const idx = grid.index(ix, 0, iz);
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

/**
 * Greedily merges contiguous voxels of identical `targetPart` into maximal 3D stepped boxes.
 */
export function greedyMergeRelicBoxes(grid, targetPart) {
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
          if (consumed[nextIdx] !== 0 || grid.parts[nextIdx] !== targetPart) {
            break;
          }
          ix1 += 1;
        }

        let iz1 = iz;
        outerZ: while (iz1 + 1 <= grid.maxZ) {
          for (let tx = ix; tx <= ix1; tx += 1) {
            const nextIdx = grid.index(tx, iy, iz1 + 1);
            if (consumed[nextIdx] !== 0 || grid.parts[nextIdx] !== targetPart) {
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
              if (consumed[nextIdx] !== 0 || grid.parts[nextIdx] !== targetPart) {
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

/**
 * 2D slice greedy coplanar quad mesher for `targetPart` preserving exact per-voxel colorHex
 * while culling any internal face occluded by an adjacent solid voxel.
 */
function buildRelicBuffers(grid, targetPart) {
  const positions = [];
  const normals = [];
  const colors = [];
  const indices = [];
  let vertexCursor = 0;
  let quadCount = 0;
  const distinctColors = new Set();
  const v = RELIC_VOXEL_SIZE_METERS;

  function emitQuad(v0, v1, v2, v3, nx, ny, nz, colorHex) {
    distinctColors.add(colorHex >>> 0);
    const rgb = hexToRgbNormalized(colorHex);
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

  function greedySweep2D(maskColor, maskActive, uSize, vSize, onRect) {
    for (let vv = 0; vv < vSize; vv += 1) {
      for (let uu = 0; uu < uSize; uu += 1) {
        const base = vv * uSize + uu;
        if (maskActive[base] === 0) continue;
        const cHex = maskColor[base];

        let rw = 1;
        while (
          uu + rw < uSize &&
          maskActive[vv * uSize + uu + rw] !== 0 &&
          maskColor[vv * uSize + uu + rw] === cHex
        ) {
          rw += 1;
        }

        let rh = 1;
        growH: while (vv + rh < vSize) {
          for (let du = 0; du < rw; du += 1) {
            const mIdx = (vv + rh) * uSize + uu + du;
            if (maskActive[mIdx] === 0 || maskColor[mIdx] !== cHex) {
              break growH;
            }
          }
          rh += 1;
        }

        for (let dv = 0; dv < rh; dv += 1) {
          for (let du = 0; du < rw; du += 1) {
            maskActive[(vv + dv) * uSize + uu + du] = 0;
          }
        }

        onRect(uu, vv, rw, rh, cHex);
      }
    }
  }

  const sx = grid.sizeX;
  const sy = grid.sizeY;
  const sz = grid.sizeZ;

  // +Y and -Y slices
  {
    const actPos = new Uint8Array(sx * sz);
    const colPos = new Uint32Array(sx * sz);
    const actNeg = new Uint8Array(sx * sz);
    const colNeg = new Uint32Array(sx * sz);
    for (let iy = grid.minY; iy <= grid.maxY; iy += 1) {
      actPos.fill(0);
      actNeg.fill(0);
      for (let iz = grid.minZ; iz <= grid.maxZ; iz += 1) {
        for (let ix = grid.minX; ix <= grid.maxX; ix += 1) {
          if (grid.getPart(ix, iy, iz) !== targetPart) continue;
          const cHex = grid.getColor(ix, iy, iz);
          const mIdx = (iz - grid.minZ) * sx + (ix - grid.minX);
          if (grid.getPart(ix, iy + 1, iz) === 0) {
            actPos[mIdx] = 1;
            colPos[mIdx] = cHex;
          }
          if (grid.getPart(ix, iy - 1, iz) === 0) {
            actNeg[mIdx] = 1;
            colNeg[mIdx] = cHex;
          }
        }
      }
      const yTop = (iy + 1) * v;
      const yBot = iy * v;
      greedySweep2D(colPos, actPos, sx, sz, (uu, vv, rw, rh, cHex) => {
        const x0 = (grid.minX + uu) * v;
        const x1 = (grid.minX + uu + rw) * v;
        const z0 = (grid.minZ + vv) * v;
        const z1 = (grid.minZ + vv + rh) * v;
        emitQuad([x0, yTop, z1], [x1, yTop, z1], [x1, yTop, z0], [x0, yTop, z0], 0, 1, 0, cHex);
      });
      greedySweep2D(colNeg, actNeg, sx, sz, (uu, vv, rw, rh, cHex) => {
        const x0 = (grid.minX + uu) * v;
        const x1 = (grid.minX + uu + rw) * v;
        const z0 = (grid.minZ + vv) * v;
        const z1 = (grid.minZ + vv + rh) * v;
        emitQuad([x0, yBot, z0], [x1, yBot, z0], [x1, yBot, z1], [x0, yBot, z1], 0, -1, 0, cHex);
      });
    }
  }

  // +X and -X slices
  {
    const actPos = new Uint8Array(sz * sy);
    const colPos = new Uint32Array(sz * sy);
    const actNeg = new Uint8Array(sz * sy);
    const colNeg = new Uint32Array(sz * sy);
    for (let ix = grid.minX; ix <= grid.maxX; ix += 1) {
      actPos.fill(0);
      actNeg.fill(0);
      for (let iy = grid.minY; iy <= grid.maxY; iy += 1) {
        for (let iz = grid.minZ; iz <= grid.maxZ; iz += 1) {
          if (grid.getPart(ix, iy, iz) !== targetPart) continue;
          const cHex = grid.getColor(ix, iy, iz);
          const mIdx = (iy - grid.minY) * sz + (iz - grid.minZ);
          if (grid.getPart(ix + 1, iy, iz) === 0) {
            actPos[mIdx] = 1;
            colPos[mIdx] = cHex;
          }
          if (grid.getPart(ix - 1, iy, iz) === 0) {
            actNeg[mIdx] = 1;
            colNeg[mIdx] = cHex;
          }
        }
      }
      const xRight = (ix + 1) * v;
      const xLeft = ix * v;
      greedySweep2D(colPos, actPos, sz, sy, (uu, vv, rw, rh, cHex) => {
        const z0 = (grid.minZ + uu) * v;
        const z1 = (grid.minZ + uu + rw) * v;
        const y0 = (grid.minY + vv) * v;
        const y1 = (grid.minY + vv + rh) * v;
        emitQuad([xRight, y0, z1], [xRight, y0, z0], [xRight, y1, z0], [xRight, y1, z1], 1, 0, 0, cHex);
      });
      greedySweep2D(colNeg, actNeg, sz, sy, (uu, vv, rw, rh, cHex) => {
        const z0 = (grid.minZ + uu) * v;
        const z1 = (grid.minZ + uu + rw) * v;
        const y0 = (grid.minY + vv) * v;
        const y1 = (grid.minY + vv + rh) * v;
        emitQuad([xLeft, y0, z0], [xLeft, y0, z1], [xLeft, y1, z1], [xLeft, y1, z0], -1, 0, 0, cHex);
      });
    }
  }

  // +Z and -Z slices
  {
    const actPos = new Uint8Array(sx * sy);
    const colPos = new Uint32Array(sx * sy);
    const actNeg = new Uint8Array(sx * sy);
    const colNeg = new Uint32Array(sx * sy);
    for (let iz = grid.minZ; iz <= grid.maxZ; iz += 1) {
      actPos.fill(0);
      actNeg.fill(0);
      for (let iy = grid.minY; iy <= grid.maxY; iy += 1) {
        for (let ix = grid.minX; ix <= grid.maxX; ix += 1) {
          if (grid.getPart(ix, iy, iz) !== targetPart) continue;
          const cHex = grid.getColor(ix, iy, iz);
          const mIdx = (iy - grid.minY) * sx + (ix - grid.minX);
          if (grid.getPart(ix, iy, iz + 1) === 0) {
            actPos[mIdx] = 1;
            colPos[mIdx] = cHex;
          }
          if (grid.getPart(ix, iy, iz - 1) === 0) {
            actNeg[mIdx] = 1;
            colNeg[mIdx] = cHex;
          }
        }
      }
      const zFront = (iz + 1) * v;
      const zBack = iz * v;
      greedySweep2D(colPos, actPos, sx, sy, (uu, vv, rw, rh, cHex) => {
        const x0 = (grid.minX + uu) * v;
        const x1 = (grid.minX + uu + rw) * v;
        const y0 = (grid.minY + vv) * v;
        const y1 = (grid.minY + vv + rh) * v;
        emitQuad([x0, y0, zFront], [x1, y0, zFront], [x1, y1, zFront], [x0, y1, zFront], 0, 0, 1, cHex);
      });
      greedySweep2D(colNeg, actNeg, sx, sy, (uu, vv, rw, rh, cHex) => {
        const x0 = (grid.minX + uu) * v;
        const x1 = (grid.minX + uu + rw) * v;
        const y0 = (grid.minY + vv) * v;
        const y1 = (grid.minY + vv + rh) * v;
        emitQuad([x1, y0, zBack], [x0, y0, zBack], [x0, y1, zBack], [x1, y1, zBack], 0, 0, -1, cHex);
      });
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
    distinctColorCount: distinctColors.size,
    estimatedGpuBytes:
      posArray.byteLength + normArray.byteLength + colArray.byteLength + idxArray.byteLength,
  };
}

function createIsomorphicBufferGeometry(threeNs, buffers, name) {
  if (threeNs && typeof threeNs.BufferGeometry === 'function' && typeof threeNs.BufferAttribute === 'function') {
    const geom = new threeNs.BufferGeometry();
    geom.name = name;
    geom.setAttribute('position', new threeNs.BufferAttribute(buffers.posArray, 3));
    geom.setAttribute('normal', new threeNs.BufferAttribute(buffers.normArray, 3));
    geom.setAttribute('color', new threeNs.BufferAttribute(buffers.colArray, 3));
    geom.setIndex(new threeNs.BufferAttribute(buffers.idxArray, 1));
    if (typeof geom.computeBoundingBox === 'function') {
      geom.computeBoundingBox();
    }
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

function createIsomorphicSharedMaterial(threeNs, key, isGleamLayer) {
  const roughness = isGleamLayer ? 0.32 : 0.8;
  const metalness = isGleamLayer ? 0.42 : 0.12;
  if (threeNs && typeof threeNs.MeshStandardMaterial === 'function') {
    return new threeNs.MeshStandardMaterial({
      name: key,
      vertexColors: true,
      roughness,
      metalness,
    });
  }
  return {
    isMaterial: true,
    name: key,
    vertexColors: true,
    roughness,
    metalness,
    disposed: false,
    dispose() {
      this.disposed = true;
    },
  };
}

function createIsomorphicMesh(threeNs, geometry, material, name) {
  if (threeNs && typeof threeNs.Mesh === 'function') {
    const mesh = new threeNs.Mesh(geometry, material);
    mesh.name = name;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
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
    castShadow: true,
    receiveShadow: true,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    userData: {},
  };
}

function createIsomorphicGroup(threeNs, name) {
  if (threeNs && typeof threeNs.Group === 'function') {
    const grp = new threeNs.Group();
    grp.name = name;
    return grp;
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
 * Lazily builds the micro-voxel 3D visual handle for a relic in either
 * unidentified calcified dust state (`ctx.isAppraised === false`) or
 * appraised radiant/cursed gleam state (`ctx.isAppraised !== false`).
 */
export function buildRelicVisual(spec, ctx = {}) {
  const scope = ctx && typeof ctx.scope === 'object' && ctx.scope !== null ? ctx.scope : null;
  const threeNs = ctx && typeof ctx.three === 'object' && ctx.three !== null ? ctx.three : null;
  const externalMaterials =
    ctx && typeof ctx.sharedMaterials === 'object' && ctx.sharedMaterials !== null
      ? ctx.sharedMaterials
      : null;

  const { grid, isAppraised } = stampRelicVoxelGrid(spec, {
    isAppraised:
      ctx?.isAppraised !== undefined
        ? Boolean(ctx.isAppraised)
        : ctx?.appraised !== undefined
          ? Boolean(ctx.appraised)
          : ctx?.visualState !== 'unidentified',
  });

  const connectivity = verifyRelicZeroFloatingVoxels6N(grid);
  if (!connectivity.zeroFloatingVoxelsVerified) {
    throw new Error(
      `[buildRelicVisual] Zero-floating-voxel BFS failed for "${spec.id}" (${connectivity.floatingVoxelCount} floating)`
    );
  }

  const allColors = new Set();
  for (let i = 0; i < grid.parts.length; i += 1) {
    if (grid.parts[i] !== 0) {
      allColors.add(grid.colors[i]);
    }
  }
  let baseFootprintCount = 0;
  let midCollarCount = 0;
  for (let iz = grid.minZ; iz <= grid.maxZ; iz += 1) {
    for (let ix = grid.minX; ix <= grid.maxX; ix += 1) {
      if (grid.getPart(ix, 0, iz) !== 0) baseFootprintCount += 1;
      if (grid.getPart(ix, 1, iz) !== 0) midCollarCount += 1;
    }
  }

  const retainedHandles = [];
  const ownedFallbackDisposables = [];

  function resolveMaterial(key, isGleamLayer) {
    if (externalMaterials && externalMaterials[key]) {
      return externalMaterials[key];
    }
    const created = createIsomorphicSharedMaterial(threeNs, key, isGleamLayer);
    if (scope && typeof scope.retain === 'function') {
      const handle = scope.retain(created, {
        kind: 'material',
        sharedKey: key,
        estimatedGpuBytes: 256,
      });
      retainedHandles.push(handle);
      return handle.value || created;
    }
    ownedFallbackDisposables.push(created);
    return created;
  }

  const matBody = resolveMaterial(SHARED_RELIC_MATERIAL_KEYS[0], false);
  const matGleam = resolveMaterial(SHARED_RELIC_MATERIAL_KEYS[1], true);

  const layers = [
    {
      part: PART_RELIC_BODY,
      name: `${spec.id}_structural_body`,
      layerRole: isAppraised ? 'appraised_pedestal_and_casing' : 'calcified_dust_crust',
      material: matBody,
    },
    {
      part: PART_RELIC_GLEAM,
      name: `${spec.id}_gleam_core`,
      layerRole: isAppraised ? 'appraised_radiant_gleam' : 'sealed_dormant_core',
      material: matGleam,
    },
  ];

  const rootGroup = createIsomorphicGroup(threeNs, spec.id);
  let totalPrimitives = 0;
  let totalVertices = 0;
  let totalQuads = 0;
  let drawCalls = 0;

  for (const layer of layers) {
    const boxes = greedyMergeRelicBoxes(grid, layer.part);
    if (boxes.length === 0) continue;
    const buffers = buildRelicBuffers(grid, layer.part);
    if (buffers.quadCount === 0) continue;
    totalPrimitives += boxes.length;
    totalVertices += buffers.vertexCount;
    totalQuads += buffers.quadCount;
    drawCalls += 1;

    const geom = createIsomorphicBufferGeometry(threeNs, buffers, `${layer.name}_geom`);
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

    const mesh = createIsomorphicMesh(threeNs, geom, layer.material, layer.name);
    mesh.userData = {
      assetId: spec.id,
      layerRole: layer.layerRole,
      isAppraised,
      mergedBoxCount: boxes.length,
      quadCount: buffers.quadCount,
      vertexCount: buffers.vertexCount,
      distinctColorCount: buffers.distinctColorCount,
    };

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

  const isCursed =
    spec.revealedTrueState.alignmentAspect === 'cursed' ||
    Boolean(spec.revealedTrueState.cursePenalty);

  rootGroup.userData = {
    assetId: spec.id,
    domain: 'relics_artifacts',
    sculptMotif: spec.sculptMotif,
    artifactCategory: spec.artifactCategory,
    requiredGuildPlateRank: spec.requiredGuildPlateRank,
    isAppraised,
    visualState: isAppraised ? 'appraised_gleam' : 'unidentified_calcified_dust',
    alignmentAspect: isAppraised ? spec.revealedTrueState.alignmentAspect : 'masked_unidentified',
    isCursedVisual: isAppraised && isCursed,
    voxelAudit: Object.freeze({
      totalVoxels: connectivity.totalVoxels,
      groundedVoxels: connectivity.groundedVoxels,
      floatingVoxelCount: connectivity.floatingVoxelCount,
      zeroFloatingVoxelsVerified: connectivity.zeroFloatingVoxelsVerified,
      mergedPrimitiveCount: totalPrimitives,
      quadCount: totalQuads,
      vertexCount: totalVertices,
      drawCallCount: drawCalls,
      distinctColorCount: allColors.size,
      hasSteppedPedestalRelief: baseFootprintCount !== midCollarCount && baseFootprintCount > 0,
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
