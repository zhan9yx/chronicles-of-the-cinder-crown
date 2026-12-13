/**
 * @file src/content/packs/relics_artifacts/relicsGreedyVoxelBuilder.js
 * Lazy micro-voxel greedy geometry builder for 16 F~SSS relics, magic cores, dimensional
 * satchels, cursed heirlooms, and regional curios.
 *
 * Supports dual diegetic visual states inside buildVisual(ctx):
 *   1. Unidentified calcified dust-and-moss encrusted state (`ctx.isAppraised === false`)
 *   2. Appraised true radiant / ominous cursed gleam state (`ctx.isAppraised !== false`)
 * Every generated mesh passes 6-neighborhood BFS zero-floating-voxel verification and
 * tracks all GPU buffers/materials in ResourceScope for zero-leak deterministic disposal.
 */

import { SHARED_RELIC_MATERIAL_KEYS } from './relicsArtifactsData.js';

export const RELIC_VOXEL_SIZE_METERS = 0.025;
export const PART_RELIC_BODY = 1;
export const PART_RELIC_GLEAM = 2;

const CALCIFIED_ASH_HEX = 0x747670;
const CALCIFIED_MOSS_HEX = 0x576154;
const CALCIFIED_SEAL_HEX = 0x5d6069;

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
  faceted_voxel_orb: Object.freeze({ halfX: 5, topY: 12, halfZ: 5 }),
  buckled_satchel: Object.freeze({ halfX: 7, topY: 13, halfZ: 5 }),
  stepped_astrolabe: Object.freeze({ halfX: 6, topY: 15, halfZ: 4 }),
  stepped_chalice: Object.freeze({ halfX: 5, topY: 15, halfZ: 5 }),
  anvil_crystal_cluster: Object.freeze({ halfX: 6, topY: 16, halfZ: 6 }),
  faceted_phial: Object.freeze({ halfX: 4, topY: 15, halfZ: 4 }),
  stepped_chronometer: Object.freeze({ halfX: 5, topY: 14, halfZ: 3 }),
  obsidian_standing_mirror: Object.freeze({ halfX: 6, topY: 17, halfZ: 4 }),
  orrery_hollow_cube: Object.freeze({ halfX: 6, topY: 14, halfZ: 6 }),
  mythril_banded_trunk: Object.freeze({ halfX: 9, topY: 13, halfZ: 6 }),
  upright_display_scepter: Object.freeze({ halfX: 5, topY: 19, halfZ: 5 }),
  crowned_orichalcum_reliquary: Object.freeze({ halfX: 8, topY: 16, halfZ: 6 }),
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
  if (isAppraised) {
    return {
      bodyPrimary: p.bodyPrimaryHex,
      bodySecondary: p.bodySecondaryHex,
      gleamPrimary: p.gleamPrimaryHex,
      gleamAccent: p.gleamAccentHex,
      crust: CALCIFIED_MOSS_HEX,
    };
  }
  return {
    bodyPrimary: blendHex(p.bodyPrimaryHex, CALCIFIED_ASH_HEX, 0.72),
    bodySecondary: blendHex(p.bodySecondaryHex, CALCIFIED_MOSS_HEX, 0.68),
    gleamPrimary: blendHex(p.gleamPrimaryHex, CALCIFIED_SEAL_HEX, 0.76),
    gleamAccent: blendHex(p.gleamAccentHex, CALCIFIED_ASH_HEX, 0.74),
    crust: CALCIFIED_MOSS_HEX,
  };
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
      grid.fillBox(-3, 0, -3, 2, 1, 2, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-4, 0, -1, 3, 2, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-1, 0, -4, 0, 2, 3, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-4, 2, -1, -4, 6, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(3, 2, -1, 3, 6, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-1, 2, -4, 0, 6, -4, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-1, 2, 3, 0, 6, 3, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-2, 2, -2, 1, 10, 1, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(-3, 4, -2, 2, 8, 1, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(-2, 4, -3, 1, 8, 2, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(-1, 5, -3, 0, 7, 2, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(-1, 10, -1, 0, 11, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      break;
    }

    case 'buckled_satchel': {
      grid.fillBox(-5, 0, -3, 4, 1, 2, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-5, 2, -3, 4, 10, 2, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-6, 1, -2, -6, 6, 1, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(5, 1, -2, 5, 6, 1, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-5, 10, -3, 4, 11, 3, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-2, 12, -1, 1, 12, 0, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-3, 2, 3, -3, 9, 3, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(2, 2, 3, 2, 9, 3, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-3, 5, 3, -3, 6, 3, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(2, 5, 3, 2, 6, 3, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(-1, 7, 3, 0, 8, 3, PART_RELIC_GLEAM, pal.gleamAccent);
      break;
    }

    case 'stepped_astrolabe': {
      grid.fillBox(-4, 0, -2, 3, 1, 1, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-2, 2, -1, 1, 3, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-3, 3, -1, 2, 4, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-5, 4, -1, -4, 11, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(3, 4, -1, 4, 11, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-4, 11, -1, 3, 12, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-1, 13, -1, 0, 14, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(-3, 7, -1, 2, 8, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(-1, 5, -1, 0, 10, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(-2, 6, -2, 1, 9, 1, PART_RELIC_GLEAM, pal.gleamPrimary);
      break;
    }

    case 'stepped_chalice': {
      grid.fillBox(-4, 0, -4, 3, 0, 3, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-3, 1, -3, 2, 1, 2, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-1, 2, -1, 0, 7, 0, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-2, 4, -1, 1, 5, 0, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(-1, 4, -2, 0, 5, 1, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(-3, 7, -3, 2, 9, 2, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-4, 9, -4, 3, 13, 3, PART_RELIC_BODY, pal.bodyPrimary);
      grid.carveBox(-3, 11, -3, 2, 13, 2);
      grid.fillBox(-3, 10, -3, 2, 11, 2, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.set(-4, 12, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.set(3, 12, -1, PART_RELIC_GLEAM, pal.gleamAccent);
      break;
    }

    case 'anvil_crystal_cluster': {
      grid.fillBox(-5, 0, -5, 4, 1, 4, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-4, 2, -4, 3, 3, 3, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-2, 3, -2, 1, 11, 1, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(-1, 11, -1, 0, 15, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(-4, 3, -1, -3, 9, 1, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(-4, 9, 0, -3, 10, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(2, 3, -2, 3, 10, 0, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(2, 10, -1, 3, 11, -1, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(-4, 3, 2, -2, 4, 3, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(1, 3, -4, 3, 4, -3, PART_RELIC_BODY, pal.bodySecondary);
      break;
    }

    case 'faceted_phial': {
      grid.fillBox(-3, 0, -3, 2, 1, 2, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-2, 2, -2, 1, 9, 1, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(-3, 3, -1, 2, 8, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(-1, 3, -3, 0, 8, 2, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(-1, 9, -1, 0, 11, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-2, 11, -1, 1, 12, 0, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-1, 12, -1, 0, 14, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      break;
    }

    case 'stepped_chronometer': {
      grid.fillBox(-4, 0, -2, 3, 1, 1, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-3, 2, -1, 2, 10, 1, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-4, 3, -1, 3, 9, 1, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-3, 3, 1, 2, 9, 1, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(-1, 5, 1, -1, 8, 1, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-1, 5, 1, 1, 5, 1, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(-1, 10, -1, 0, 12, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(-2, 12, -1, 1, 13, 0, PART_RELIC_BODY, pal.bodyPrimary);
      break;
    }

    case 'obsidian_standing_mirror': {
      grid.fillBox(-5, 0, -3, 4, 1, 2, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-4, 2, -1, 3, 3, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-5, 2, -1, -4, 14, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(3, 2, -1, 4, 14, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-4, 14, -1, 3, 15, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-2, 15, -1, 1, 16, 0, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-3, 3, -1, 2, 13, 0, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(-2, 6, 0, -2, 11, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(1, 5, 0, 1, 10, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      break;
    }

    case 'orrery_hollow_cube': {
      grid.fillBox(-5, 0, -5, 4, 1, 4, PART_RELIC_BODY, pal.bodySecondary);
      grid.carveBox(-3, 1, -3, 2, 1, 2);
      const corners = [
        [-5, -5, -4, -4],
        [3, -5, 4, -4],
        [-5, 3, -4, 4],
        [3, 3, 4, 4],
      ];
      for (const [x0, z0, x1, z1] of corners) {
        grid.fillBox(x0, 1, z0, x1, 12, z1, PART_RELIC_BODY, pal.bodyPrimary);
      }
      grid.fillBox(-5, 12, -5, 4, 13, -4, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-5, 12, 3, 4, 13, 4, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-5, 12, -4, -4, 13, 3, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(3, 12, -4, 4, 13, 3, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-1, 0, -1, 0, 13, 0, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-2, 5, -2, 1, 8, 1, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(-3, 6, -1, 2, 7, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(-1, 6, -3, 0, 7, 2, PART_RELIC_GLEAM, pal.gleamAccent);
      break;
    }

    case 'mythril_banded_trunk': {
      grid.fillBox(-8, 0, -5, 7, 9, 4, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-8, 0, -5, 7, 1, 4, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-8, 9, -5, 7, 10, 4, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-7, 11, -4, 6, 12, 3, PART_RELIC_BODY, pal.bodyPrimary);
      for (const bx of [-7, -1, 5]) {
        grid.fillBox(bx, 0, -5, bx + 1, 11, -5, PART_RELIC_GLEAM, pal.gleamPrimary);
        grid.fillBox(bx, 0, 4, bx + 1, 11, 4, PART_RELIC_GLEAM, pal.gleamPrimary);
        grid.fillBox(bx, 11, -4, bx + 1, 12, 3, PART_RELIC_GLEAM, pal.gleamPrimary);
      }
      grid.fillBox(-2, 5, 4, 1, 8, 4, PART_RELIC_GLEAM, pal.gleamAccent);
      break;
    }

    case 'upright_display_scepter': {
      grid.fillBox(-4, 0, -4, 3, 1, 3, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-3, 2, -3, 2, 2, 2, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-1, 3, -1, 0, 16, 0, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(-2, 7, -1, 1, 8, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-3, 12, -1, 2, 14, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(-4, 14, -1, -2, 16, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(1, 14, -1, 3, 16, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(-1, 16, -1, 0, 18, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      break;
    }

    case 'crowned_orichalcum_reliquary':
    default: {
      grid.fillBox(-7, 0, -5, 6, 1, 4, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-6, 2, -4, 5, 8, 3, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-7, 1, -5, -6, 9, -4, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(5, 1, -5, 6, 9, -4, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-7, 1, 3, -6, 9, 4, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(5, 1, 3, 6, 9, 4, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-3, 4, 3, 2, 7, 3, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(-2, 5, -4, 1, 6, -4, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(-6, 9, -4, 5, 10, 3, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-4, 11, -3, 3, 12, 2, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.carveBox(-2, 12, -1, 1, 12, 0);
      grid.fillBox(-4, 13, 1, -3, 14, 2, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(2, 13, 1, 3, 14, 2, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(-4, 13, -3, -3, 14, -2, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(2, 13, -3, 3, 14, -2, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(-1, 12, 1, 0, 15, 2, PART_RELIC_GLEAM, pal.gleamAccent);
      break;
    }
  }

  // In unidentified state, add contiguous grounded calcified limestone-and-moss crust slabs
  if (!isAppraised) {
    let crustLeftX = null;
    let crustRightX = null;
    for (let ix = grid.minX; ix <= grid.maxX; ix += 1) {
      if (grid.getPart(ix, 0, 0) !== 0) {
        if (crustLeftX === null) crustLeftX = ix;
        crustRightX = ix;
      }
    }
    if (crustLeftX !== null && crustRightX !== null) {
      grid.fillBox(crustLeftX, 0, -1, Math.min(crustRightX, crustLeftX + 1), 2, 0, PART_RELIC_BODY, pal.crust);
      grid.fillBox(Math.max(crustLeftX, crustRightX - 1), 0, 0, crustRightX, 1, 1, PART_RELIC_BODY, CALCIFIED_ASH_HEX);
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
 * Greedily merges contiguous voxels of identical (part, colorHex) into maximal 3D boxes.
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

function isBoxFaceOccluded(grid, box, dir) {
  if (dir === '+Y') {
    const ny = box.iy1 + 1;
    for (let tz = box.iz0; tz <= box.iz1; tz += 1) {
      for (let tx = box.ix0; tx <= box.ix1; tx += 1) {
        if (grid.getPart(tx, ny, tz) === 0) return false;
      }
    }
    return true;
  }
  if (dir === '-Y') {
    const ny = box.iy0 - 1;
    for (let tz = box.iz0; tz <= box.iz1; tz += 1) {
      for (let tx = box.ix0; tx <= box.ix1; tx += 1) {
        if (grid.getPart(tx, ny, tz) === 0) return false;
      }
    }
    return true;
  }
  if (dir === '+X') {
    const nx = box.ix1 + 1;
    for (let ty = box.iy0; ty <= box.iy1; ty += 1) {
      for (let tz = box.iz0; tz <= box.iz1; tz += 1) {
        if (grid.getPart(nx, ty, tz) === 0) return false;
      }
    }
    return true;
  }
  if (dir === '-X') {
    const nx = box.ix0 - 1;
    for (let ty = box.iy0; ty <= box.iy1; ty += 1) {
      for (let tz = box.iz0; tz <= box.iz1; tz += 1) {
        if (grid.getPart(nx, ty, tz) === 0) return false;
      }
    }
    return true;
  }
  if (dir === '+Z') {
    const nz = box.iz1 + 1;
    for (let ty = box.iy0; ty <= box.iy1; ty += 1) {
      for (let tx = box.ix0; tx <= box.ix1; tx += 1) {
        if (grid.getPart(tx, ty, nz) === 0) return false;
      }
    }
    return true;
  }
  if (dir === '-Z') {
    const nz = box.iz0 - 1;
    for (let ty = box.iy0; ty <= box.iy1; ty += 1) {
      for (let tx = box.ix0; tx <= box.ix1; tx += 1) {
        if (grid.getPart(tx, ty, nz) === 0) return false;
      }
    }
    return true;
  }
  return false;
}

function buildRelicBuffers(grid, boxes) {
  const positions = [];
  const normals = [];
  const colors = [];
  const indices = [];
  let vertexCursor = 0;
  let quadCount = 0;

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

  const v = RELIC_VOXEL_SIZE_METERS;
  for (const box of boxes) {
    const x0 = box.ix0 * v;
    const x1 = (box.ix1 + 1) * v;
    const y0 = box.iy0 * v;
    const y1 = (box.iy1 + 1) * v;
    const z0 = box.iz0 * v;
    const z1 = (box.iz1 + 1) * v;
    const rgb = hexToRgbNormalized(box.colorHex);

    if (!isBoxFaceOccluded(grid, box, '+Y')) {
      emitQuad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], 0, 1, 0, rgb);
    }
    if (!isBoxFaceOccluded(grid, box, '-Y')) {
      emitQuad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], 0, -1, 0, rgb);
    }
    if (!isBoxFaceOccluded(grid, box, '+X')) {
      emitQuad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], 1, 0, 0, rgb);
    }
    if (!isBoxFaceOccluded(grid, box, '-X')) {
      emitQuad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], -1, 0, 0, rgb);
    }
    if (!isBoxFaceOccluded(grid, box, '+Z')) {
      emitQuad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], 0, 0, 1, rgb);
    }
    if (!isBoxFaceOccluded(grid, box, '-Z')) {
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
  const roughness = isGleamLayer ? 0.34 : 0.82;
  const metalness = isGleamLayer ? 0.38 : 0.12;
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
      layerRole: isAppraised ? 'appraised_casing' : 'calcified_dust_crust',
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
    const buffers = buildRelicBuffers(grid, boxes);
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
