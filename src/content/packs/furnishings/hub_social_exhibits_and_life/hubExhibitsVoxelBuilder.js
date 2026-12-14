/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/hubExhibitsVoxelBuilder.js
 * Fine micro-voxel (0.05m-0.07m) greedy mesher for Wave 8 Round C9 Subagent 3/10
 * (`pack_c9_hub_social_exhibits_and_life`):
 * - 32 bespoke hub exhibit, guild social, and plaza/harbor life furnishings
 * - >= 11 distinct exposed vertex colors per item (glass frames, brass plaques, velvet cushions,
 *   wrought-iron scrolls, blossoms, foliage, timber, and dressed stone)
 * - Grounded bounds.min.y === 0, 6-BFS zero floating voxels, 6-axis lossless greedy box merge,
 *   and deterministic ResourceScope handle disposal.
 */

import { SHARED_HUB_EXHIBIT_MATERIAL_KEYS } from './hubExhibitsSpecs.js';

export const PART_MATTE = 1;
export const PART_METALLIC_GLASS = 2;

const PROSPERITY_SHADE_FACTORS = Object.freeze({
  ruined: 0.8,
  weathered: 0.91,
  flourishing: 1.0,
  prosperous: 1.05,
});

function round4(n) {
  return Math.round(Number(n) * 10000) / 10000;
}

function modulateHexColor(hex, factor) {
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 0xff) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 0xff) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 0xff) * factor)));
  return (r << 16) | (g << 8) | b;
}

function hexToRgbNormalized(hex) {
  return [
    ((hex >> 16) & 0xff) / 255,
    ((hex >> 8) & 0xff) / 255,
    (hex & 0xff) / 255,
  ];
}

export class MicroVoxelGrid3D {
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

export function computeExhibitLayout(spec) {
  const halfX = spec.voxW >> 1;
  const halfZ = spec.voxD >> 1;
  const minX = -halfX;
  const maxX = halfX - 1;
  const minY = 0;
  const maxY = spec.voxH - 1;
  const minZ = -halfZ;
  const maxZ = halfZ - 1;
  const vs = spec.voxelSizeM;
  const heightM = round4(spec.voxH * vs);

  const bounds = Object.freeze({
    min: Object.freeze({
      x: round4(minX * vs),
      y: 0,
      z: round4(minZ * vs),
    }),
    max: Object.freeze({
      x: round4((maxX + 1) * vs),
      y: heightM,
      z: round4((maxZ + 1) * vs),
    }),
  });

  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    halfX,
    halfZ,
    voxelSizeM: vs,
    heightM,
    bounds,
  };
}

function buildPalette(raw, shade) {
  return {
    stoneDark: modulateHexColor(raw.stoneDark, shade),
    stoneMain: modulateHexColor(raw.stoneMain, shade),
    woodDark: modulateHexColor(raw.woodDark, shade),
    woodMain: modulateHexColor(raw.woodMain, shade),
    woodLight: modulateHexColor(raw.woodLight, shade),
    ironDark: modulateHexColor(raw.ironDark, shade),
    brass: modulateHexColor(raw.brass, shade),
    bronze: modulateHexColor(raw.bronze, shade),
    glass: modulateHexColor(raw.glass, Math.min(1.08, shade + 0.03)),
    velvetA: modulateHexColor(raw.velvetA, shade),
    velvetB: modulateHexColor(raw.velvetB, shade),
    foliage: modulateHexColor(raw.foliage, shade),
    glowAccent: modulateHexColor(raw.glowAccent, Math.min(1.08, shade + 0.05)),
  };
}

export function stampHubExhibitGrid(spec, options = {}) {
  const layout = computeExhibitLayout(spec);
  const rawState = options.prosperityState || options.ageState || 'flourishing';
  const shade = PROSPERITY_SHADE_FACTORS[rawState] ?? 1.0;
  const p = buildPalette(spec.palette, shade);

  const { minX, maxX, minY, maxY, minZ, maxZ } = layout;
  const grid = new MicroVoxelGrid3D(minX, maxX, minY, maxY, minZ, maxZ);

  const A = PART_MATTE;
  const B = PART_METALLIC_GLASS;
  const fam = spec.sculptureFamily;
  const variant = spec.sculptureVariant;

  if (fam === 'vitrine_pedestal') {
    // Stepped stone plinth, bronze corner shoes, brass provenance nameplate & walnut cabinet base
    grid.fillBox(minX, 0, minZ, maxX, 1, maxZ, A, p.stoneDark);
    grid.fillBox(minX + 1, 2, minZ + 1, maxX - 1, 3, maxZ - 1, A, p.stoneMain);
    grid.fillBox(minX, 1, maxZ, minX + 1, 2, maxZ, B, p.bronze);
    grid.fillBox(maxX - 1, 1, maxZ, maxX, 2, maxZ, B, p.bronze);
    grid.fillBox(-3, 2, maxZ, 2, 3, maxZ, B, p.brass);
    grid.set(0, 3, maxZ, B, p.glowAccent);

    const waistTop = Math.min(13, Math.floor(maxY * 0.42));
    grid.fillBox(minX + 1, 4, minZ + 1, maxX - 1, waistTop, maxZ - 1, A, p.woodDark);
    grid.fillBox(minX + 2, 5, maxZ - 1, maxX - 2, waistTop - 1, maxZ - 1, A, p.woodMain);
    grid.fillBox(minX + 3, 6, maxZ - 1, maxX - 3, waistTop - 2, maxZ - 1, A, p.woodLight);
    grid.fillBox(minX + 1, waistTop + 1, minZ + 1, maxX - 1, waistTop + 2, maxZ - 1, A, p.velvetA);
    grid.fillBox(minX + 2, waistTop + 2, minZ + 2, maxX - 2, waistTop + 3, maxZ - 2, A, p.velvetB);
    grid.fillBox(minX, 4, maxZ - 1, minX, 5, maxZ, A, p.foliage);

    if (variant === 'weapon_vitrine') {
      // Brass-mullioned crystal vitrine enclosing an heirloom greatsword on velvet cradles
      for (const [cx, cz] of [
        [minX + 1, minZ + 1],
        [maxX - 1, minZ + 1],
        [minX + 1, maxZ - 1],
        [maxX - 1, maxZ - 1],
      ]) {
        grid.fillBox(cx, waistTop + 2, cz, cx, maxY - 2, cz, B, p.brass);
      }
      grid.fillBox(minX + 1, maxY - 1, minZ + 1, maxX - 1, maxY, maxZ - 1, A, p.woodDark);
      grid.fillBox(minX + 2, maxY, minZ + 2, maxX - 2, maxY, maxZ - 2, B, p.brass);
      grid.fillBox(minX + 2, waistTop + 3, maxZ - 1, maxX - 2, maxY - 2, maxZ - 1, B, p.glass);
      // Velvet blade cradles + heirloom blade + golden crossguard
      grid.fillBox(-6, waistTop + 4, -1, -5, waistTop + 7, 0, A, p.woodLight);
      grid.fillBox(4, waistTop + 4, -1, 5, waistTop + 7, 0, A, p.woodLight);
      grid.fillBox(-8, waistTop + 7, -1, 6, waistTop + 8, 0, B, p.ironDark);
      grid.fillBox(5, waistTop + 6, -1, 6, waistTop + 10, 0, B, p.glowAccent);
    } else if (variant === 'relic_pedestal') {
      // Fluted pillar vitrine with enshrined crown-star relic
      for (const [cx, cz] of [
        [minX + 1, minZ + 1],
        [maxX - 1, minZ + 1],
        [minX + 1, maxZ - 1],
        [maxX - 1, maxZ - 1],
      ]) {
        grid.fillBox(cx, waistTop + 2, cz, cx, maxY - 2, cz, B, p.ironDark);
      }
      grid.fillBox(minX + 1, maxY - 1, minZ + 1, maxX - 1, maxY, maxZ - 1, B, p.brass);
      grid.fillBox(minX + 2, waistTop + 3, maxZ - 1, maxX - 2, maxY - 2, maxZ - 1, B, p.glass);
      grid.fillBox(-2, waistTop + 4, -2, 1, waistTop + 9, 1, B, p.bronze);
      grid.fillBox(-1, waistTop + 9, -1, 0, waistTop + 13, 0, B, p.glowAccent);
    } else {
      // Tilted artisan badge casket with open glazed lid & brass guild medals
      grid.fillBox(minX + 2, waistTop + 3, minZ + 1, maxX - 2, maxY - 2, minZ + 2, A, p.woodDark);
      grid.fillBox(minX + 3, waistTop + 4, minZ + 2, maxX - 3, maxY - 3, minZ + 2, B, p.glass);
      grid.fillBox(maxX - 2, waistTop + 3, minZ + 2, maxX - 2, waistTop + 8, maxZ - 2, B, p.ironDark);
      for (let mx = minX + 3; mx <= maxX - 4; mx += 3) {
        grid.fillBox(mx, waistTop + 4, -1, mx + 1, waistTop + 4, 1, B, (mx & 1) === 0 ? p.brass : p.glowAccent);
      }
    }
  } else if (fam === 'display_rack_mannequin') {
    // Stepped stone & walnut dais + brass provenance plaque + corner floral trim
    grid.fillBox(minX, 0, minZ, maxX, 1, maxZ, A, p.stoneDark);
    grid.fillBox(minX + 1, 2, minZ + 1, maxX - 1, 3, maxZ - 1, A, p.stoneMain);
    grid.fillBox(minX + 2, 4, minZ + 2, maxX - 2, 5, maxZ - 2, A, p.woodDark);
    grid.fillBox(-3, 2, maxZ, 2, 3, maxZ, B, p.brass);
    grid.fillBox(minX + 1, 2, maxZ, minX + 2, 3, maxZ, B, p.bronze);
    grid.fillBox(maxX - 2, 2, maxZ, maxX - 1, 3, maxZ, A, p.foliage);

    if (variant === 'twinblade_rack') {
      // Twin carved uprights, crossbars, felt notches & crossed chivalric longswords
      grid.fillBox(-6, 5, -2, -4, maxY - 3, 0, A, p.woodMain);
      grid.fillBox(3, 5, -2, 5, maxY - 3, 0, A, p.woodMain);
      grid.fillBox(-7, 11, -2, 6, 12, 1, A, p.woodLight);
      grid.fillBox(-7, 21, -2, 6, 22, 1, A, p.woodLight);
      grid.fillBox(-6, 13, 1, -4, 13, 1, A, p.velvetA);
      grid.fillBox(3, 13, 1, 5, 13, 1, A, p.velvetB);
      // Two upright display blades with gilded crossguards & pommels
      grid.fillBox(-3, 7, 1, -2, maxY - 1, 1, B, p.glass);
      grid.fillBox(1, 7, 1, 2, maxY - 1, 1, B, p.ironDark);
      grid.fillBox(-5, 23, 1, -1, 24, 2, B, p.brass);
      grid.fillBox(0, 23, 1, 4, 24, 2, B, p.glowAccent);
    } else if (variant === 'cloak_mannequin') {
      // Turned wood central pole, padded linen torso, broad shoulder bar & draped layered cloak
      grid.fillBox(-1, 6, -1, 0, maxY - 2, 0, A, p.woodMain);
      grid.fillBox(-3, 15, -2, 2, 29, 2, A, p.woodLight);
      grid.fillBox(-6, 28, -2, 5, 30, 1, A, p.woodDark);
      // Layered Route-C cape draping down the back & sides to y = 8
      grid.fillBox(-6, 9, -4, 5, 29, -2, A, p.velvetA);
      grid.fillBox(-5, 11, -5, 4, 27, -4, A, p.velvetB);
      grid.fillBox(-6, 18, -2, -4, 28, 1, A, p.velvetA);
      grid.fillBox(3, 18, -2, 5, 28, 1, A, p.velvetA);
      // Veinsilver & brass collar clasps + finial
      grid.fillBox(-3, 29, 1, 2, 30, 2, B, p.glass);
      grid.fillBox(-1, 29, 2, 0, 29, 2, B, p.glowAccent);
      grid.fillBox(-1, maxY - 2, -1, 0, maxY, 0, B, p.ironDark);
    } else {
      // Ceremonial attire turntable dais with ultramarine carpet, formal coat mannequin & standing mirror
      grid.fillBox(minX + 3, 6, minZ + 3, maxX - 3, 6, maxZ - 3, A, p.velvetA);
      grid.fillBox(-2, 7, -2, 1, maxY - 3, -1, A, p.woodMain);
      grid.fillBox(-4, 15, -3, 3, 28, 1, A, p.velvetB);
      grid.fillBox(-2, 16, 1, 1, 27, 1, A, p.woodLight);
      grid.fillBox(-3, 21, 1, 2, 22, 2, B, p.glowAccent);
      grid.fillBox(-1, maxY - 3, -2, 0, maxY, -1, B, p.brass);
      // Angled brass-framed side dressing mirror grounded on dais
      grid.fillBox(5, 6, -5, 8, 28, -3, A, p.woodDark);
      grid.fillBox(5, 8, -3, 7, 26, -3, B, p.glass);
      grid.fillBox(8, 7, -4, 8, 27, -3, B, p.ironDark);
    }
  } else if (fam === 'monument_plinth') {
    // Stepped monumental basalt/granite base + bronze corner clamps + front inscription tablet
    grid.fillBox(minX, 0, minZ, maxX, 2, maxZ, A, p.stoneDark);
    grid.fillBox(minX + 1, 3, minZ + 1, maxX - 1, 6, maxZ - 1, A, p.stoneMain);
    grid.fillBox(minX + 2, 7, minZ + 2, maxX - 2, 11, maxZ - 2, A, p.woodDark);
    grid.fillBox(-4, 4, maxZ - 1, 3, 6, maxZ, B, p.brass);
    grid.fillBox(minX + 1, 3, maxZ - 1, minX + 2, 5, maxZ, B, p.bronze);
    grid.fillBox(maxX - 2, 3, maxZ - 1, maxX - 1, 5, maxZ, B, p.ironDark);
    grid.fillBox(minX, 2, minZ, minX + 2, 3, minZ + 2, A, p.foliage);

    if (variant === 'skull_plinth') {
      // Crimson trophy drape, heavy iron cradle, horned behemoth skull & glowing brazier bowls
      grid.fillBox(-5, 8, maxZ - 2, 4, 12, maxZ - 1, A, p.velvetA);
      grid.fillBox(-4, 9, maxZ - 1, 3, 11, maxZ - 1, A, p.velvetB);
      grid.fillBox(-3, 12, -3, 2, 17, 1, B, p.ironDark);
      grid.fillBox(-5, 16, -4, 4, 25, 3, A, p.woodLight);
      grid.fillBox(-4, 14, 1, 3, 17, 5, A, p.glass);
      grid.fillBox(-3, 19, 3, -2, 21, 3, A, p.stoneDark);
      grid.fillBox(1, 19, 3, 2, 21, 3, A, p.stoneDark);
      // Swept stepped horns
      grid.fillBox(-9, 22, -3, -5, 26, 0, A, p.woodMain);
      grid.fillBox(-10, 26, -2, -8, maxY - 1, 1, A, p.glass);
      grid.fillBox(4, 22, -3, 8, 26, 0, A, p.woodMain);
      grid.fillBox(7, 26, -2, 9, maxY - 1, 1, A, p.glass);
      grid.fillBox(minX + 2, 7, maxZ - 3, minX + 3, 9, maxZ - 2, B, p.glowAccent);
    } else {
      // Deepwell 100-strata record obelisk stele with bronze stratum bands & beacon crown
      grid.fillBox(-4, 12, -4, 3, 25, 3, A, p.stoneMain);
      grid.fillBox(-3, 26, -3, 2, 36, 2, A, p.woodLight);
      grid.fillBox(-2, 37, -2, 1, maxY - 1, 1, A, p.stoneDark);
      grid.fillBox(-1, maxY, -1, 0, maxY, 0, B, p.glowAccent);
      for (const by of [15, 21, 28, 34]) {
        grid.fillBox(-4, by, -4, 3, by, 3, B, by < 25 ? p.bronze : p.brass);
      }
      grid.fillBox(-1, 16, 3, 0, 33, 3, B, p.glass);
      grid.fillBox(-3, 12, 3, -2, 14, 4, A, p.velvetA);
      grid.fillBox(1, 12, 3, 2, 14, 4, A, p.velvetB);
      grid.fillBox(-4, 11, -3, -3, 12, -2, A, p.woodMain);
    }
  } else if (fam === 'enclosure_table') {
    if (variant === 'companion_paddock') {
      // Stone curb, cedar fence posts & rails, fleece cushion, brass water bowl, perch & shrub
      grid.fillBox(minX, 0, minZ, maxX, 1, maxZ, A, p.stoneDark);
      grid.fillBox(minX + 1, 2, minZ + 1, maxX - 1, 2, maxZ - 1, A, p.stoneMain);
      // Corner & gate posts
      for (const [px, pz] of [
        [minX + 1, minZ + 1],
        [maxX - 2, minZ + 1],
        [minX + 1, maxZ - 2],
        [maxX - 2, maxZ - 2],
        [-5, maxZ - 2],
        [4, maxZ - 2],
      ]) {
        grid.fillBox(px, 3, pz, px + 1, 12, pz + 1, A, p.woodDark);
        grid.fillBox(px, 13, pz, px + 1, 13, pz + 1, B, p.brass);
      }
      // Fence rails on back & sides
      for (const ry of [6, 10]) {
        grid.fillBox(minX + 2, ry, minZ + 1, maxX - 2, ry + 1, minZ + 1, A, p.woodMain);
        grid.fillBox(minX + 1, ry, minZ + 2, minX + 1, ry + 1, maxZ - 2, A, p.woodMain);
        grid.fillBox(maxX - 1, ry, minZ + 2, maxX - 1, ry + 1, maxZ - 2, A, p.woodMain);
      }
      // Fleece pet bed cushion, brass water dish, wooden perch & corner shrub
      grid.fillBox(-6, 3, -6, 3, 5, 2, A, p.velvetA);
      grid.fillBox(-4, 5, -4, 1, 6, 0, A, p.velvetB);
      grid.fillBox(5, 3, 2, 9, 5, 6, B, p.bronze);
      grid.fillBox(6, 5, 3, 8, 5, 5, B, p.glass);
      grid.fillBox(5, 3, -7, 7, 16, -5, A, p.woodLight);
      grid.fillBox(2, 15, -7, 9, 16, -5, A, p.woodMain);
      grid.fillBox(minX + 3, 3, maxZ - 6, minX + 6, 9, maxZ - 3, A, p.foliage);
      grid.fillBox(minX + 4, 9, maxZ - 5, minX + 5, 10, maxZ - 4, B, p.glowAccent);
      grid.fillBox(-4, 6, maxZ - 2, -4, 9, maxZ - 2, B, p.ironDark);
    } else {
      // Miniature estate blueprint sand-table with miniature manor, trees, creek, bridge & brass pins
      for (const [lx, lz] of [
        [minX + 1, minZ + 1],
        [maxX - 3, minZ + 1],
        [minX + 1, maxZ - 3],
        [maxX - 3, maxZ - 3],
      ]) {
        grid.fillBox(lx, 0, lz, lx + 2, 1, lz + 2, A, p.stoneDark);
        grid.fillBox(lx, 2, lz, lx + 2, 11, lz + 2, A, p.woodDark);
      }
      grid.fillBox(minX + 2, 3, minZ + 2, maxX - 2, 4, maxZ - 2, A, p.woodMain);
      grid.fillBox(minX, 12, minZ, maxX, 13, maxZ, A, p.woodDark);
      grid.fillBox(minX, 14, minZ, maxX, 15, minZ + 1, A, p.woodLight);
      grid.fillBox(minX, 14, maxZ - 1, maxX, 15, maxZ, A, p.woodLight);
      grid.fillBox(minX, 14, minZ + 2, minX + 1, 15, maxZ - 2, A, p.woodLight);
      grid.fillBox(maxX - 1, 14, minZ + 2, maxX, 15, maxZ - 2, A, p.woodLight);
      // Lawn terrain, winding stream, stone footbridge & miniature gable manor house
      grid.fillBox(minX + 2, 14, minZ + 2, maxX - 2, 14, maxZ - 2, A, p.foliage);
      grid.fillBox(minX + 3, 14, 1, maxX - 3, 14, 3, B, p.glass);
      grid.fillBox(-2, 15, 0, 1, 16, 4, A, p.stoneMain);
      grid.fillBox(-10, 15, -6, -2, 18, -1, A, p.velvetB);
      grid.fillBox(-11, 18, -7, -1, 19, 0, A, p.velvetA);
      grid.fillBox(-9, 20, -5, -3, 20, -2, B, p.bronze);
      grid.fillBox(5, 15, -6, 9, 19, -2, A, p.foliage);
      grid.fillBox(11, 15, -4, 12, 17, -3, B, p.brass);
      grid.fillBox(-13, 15, 5, -12, 17, 6, B, p.glowAccent);
      grid.fillBox(maxX - 2, 13, maxZ, maxX - 1, 15, maxZ, B, p.ironDark);
    }
  } else if (fam === 'bulletin_board') {
    // Grounded stone post shoes, heavy oak posts, shingled gable roof eave, cork board & lantern
    grid.fillBox(minX + 1, 0, minZ + 1, minX + 4, 2, maxZ - 1, A, p.stoneDark);
    grid.fillBox(maxX - 4, 0, minZ + 1, maxX - 1, 2, maxZ - 1, A, p.stoneDark);
    grid.fillBox(minX + 2, 3, minZ + 2, minX + 3, 3, maxZ - 2, A, p.stoneMain);
    grid.fillBox(maxX - 3, 3, minZ + 2, maxX - 2, 3, maxZ - 2, A, p.stoneMain);
    grid.fillBox(minX + 2, 4, -2, minX + 3, maxY - 4, 1, A, p.woodDark);
    grid.fillBox(maxX - 3, 4, -2, maxX - 2, maxY - 4, 1, A, p.woodDark);
    // Board frame & lower submission ledge
    grid.fillBox(minX + 4, 9, -2, maxX - 4, maxY - 5, 0, A, p.woodMain);
    grid.fillBox(minX + 4, 8, -2, maxX - 4, 9, 3, A, p.woodLight);
    // Overhanging shingled eave
    grid.fillBox(minX, maxY - 4, minZ, maxX, maxY - 3, maxZ, A, p.woodDark);
    grid.fillBox(minX + 1, maxY - 2, minZ + 1, maxX - 1, maxY - 1, maxZ - 1, A, p.woodMain);
    grid.fillBox(minX + 2, maxY, -2, maxX - 2, maxY, 1, B, p.bronze);
    // Hanging brass oil lantern + base greenery tuft
    grid.fillBox(maxX - 3, maxY - 7, maxZ - 2, maxX - 2, maxY - 5, maxZ - 1, B, p.ironDark);
    grid.fillBox(maxX - 3, maxY - 9, maxZ - 2, maxX - 2, maxY - 8, maxZ - 1, B, p.glowAccent);
    grid.fillBox(minX, 0, maxZ - 2, minX + 1, 2, maxZ - 1, A, p.foliage);

    // Posted notices / role cards / exchange flip slats on front face (iz = 1)
    for (let ny = 12, row = 0; ny <= maxY - 9; ny += 6, row += 1) {
      for (let nx = minX + 5, col = 0; nx <= maxX - 8; nx += 6, col += 1) {
        const cardCol =
          (row + col) % 3 === 0 ? p.glass : (row + col) % 3 === 1 ? p.velvetA : p.velvetB;
        grid.fillBox(nx, ny, 1, nx + 4, ny + 4, 1, A, cardCol);
        grid.set(nx + 2, ny + 4, 1, B, p.brass);
      }
    }
  } else if (fam === 'wrought_signpost') {
    // Stepped stone curb plinth, herb box, tall iron/oak post, scroll brackets, swinging sign & lantern
    grid.fillBox(-4, 0, -4, 3, 2, 3, A, p.stoneDark);
    grid.fillBox(-3, 3, -3, 2, 5, 2, A, p.stoneMain);
    grid.fillBox(-6, 0, -3, -5, 3, 2, A, p.woodDark);
    grid.fillBox(-6, 4, -2, -5, 5, 1, A, p.foliage);

    const postPart = variant === 'shop_signpost' ? B : A;
    const postCol = variant === 'shop_signpost' ? p.ironDark : p.woodDark;
    grid.fillBox(-4, 6, -1, -3, maxY - 2, 0, postPart, postCol);
    grid.fillBox(-4, maxY - 1, -1, -3, maxY, 0, B, p.brass);
    // Horizontal cantilever arm & stepped scroll brace
    grid.fillBox(-4, maxY - 4, -1, maxX - 1, maxY - 3, 0, postPart, postCol);
    grid.fillBox(-2, maxY - 8, -1, 0, maxY - 5, 0, B, p.bronze);
    // Hanging chains & double-sided carved plaque / ale tankard emblem
    grid.set(-1, maxY - 5, 0, B, p.ironDark);
    grid.set(5, maxY - 5, 0, B, p.ironDark);
    grid.fillBox(-1, maxY - 15, -1, 6, maxY - 6, 0, A, p.woodMain);
    grid.fillBox(0, maxY - 14, -1, 5, maxY - 7, 0, A, p.velvetA);
    grid.fillBox(1, maxY - 12, -2, 4, maxY - 9, 1, A, p.velvetB);
    grid.fillBox(2, maxY - 11, -2, 3, maxY - 10, 1, A, p.woodLight);
    // Tip hanging lantern
    grid.fillBox(maxX - 2, maxY - 8, -1, maxX - 1, maxY - 5, 0, B, p.glass);
    grid.fillBox(maxX - 2, maxY - 7, -1, maxX - 1, maxY - 6, 0, B, p.glowAccent);
  } else if (fam === 'civic_rostrum_desk') {
    if (variant === 'sample_wagon') {
      // Wheeled caravan sample display handcart with striped canopy & stepped merchandise trays
      for (const wx of [minX + 3, maxX - 6]) {
        grid.fillBox(wx, 0, minZ + 1, wx + 3, 6, minZ + 2, A, p.woodDark);
        grid.fillBox(wx, 0, maxZ - 2, wx + 3, 6, maxZ - 1, A, p.woodDark);
        grid.fillBox(wx + 1, 2, minZ, wx + 2, 4, minZ, B, p.ironDark);
        grid.fillBox(wx + 1, 2, maxZ, wx + 2, 4, maxZ, B, p.ironDark);
      }
      grid.fillBox(minX + 1, 6, minZ + 1, maxX - 2, 11, maxZ - 1, A, p.woodMain);
      grid.fillBox(maxX - 1, 8, -3, maxX, 9, 2, A, p.woodLight);
      grid.fillBox(maxX - 1, 0, -2, maxX, 7, -1, A, p.stoneDark);
      grid.fillBox(minX + 3, 6, maxZ, minX + 6, 7, maxZ, A, p.stoneMain);
      // Merchandise display tiers: spice jars, silk rolls, ore samples & herbs
      grid.fillBox(minX + 3, 12, minZ + 2, -2, 15, 0, B, p.glass);
      grid.fillBox(0, 12, minZ + 2, maxX - 4, 16, -1, A, p.velvetA);
      grid.fillBox(minX + 3, 12, 2, 2, 14, maxZ - 2, A, p.bronze);
      grid.fillBox(4, 12, 2, maxX - 4, 15, maxZ - 2, A, p.foliage);
      // Corner canopy poles & striped fabric awning + brass bell
      for (const [px, pz] of [
        [minX + 2, minZ + 2],
        [maxX - 3, minZ + 2],
        [minX + 2, maxZ - 3],
        [maxX - 3, maxZ - 3],
      ]) {
        grid.fillBox(px, 12, pz, px, maxY - 3, pz, A, p.woodDark);
      }
      for (let cx = minX + 1; cx <= maxX - 2; cx += 1) {
        const stripe = (Math.floor((cx - minX) / 4) & 1) === 0 ? p.velvetA : p.velvetB;
        grid.fillBox(cx, maxY - 2, minZ + 1, cx, maxY, maxZ - 1, A, stripe);
      }
      grid.fillBox(maxX - 2, maxY - 5, maxZ - 3, maxX - 1, maxY - 3, maxZ - 2, B, p.brass);
      grid.set(maxX - 2, maxY - 6, maxZ - 2, B, p.glowAccent);
    } else {
      // Auction rostrum or chancery land-deed registry desk
      grid.fillBox(minX, 0, minZ, maxX, 1, maxZ, A, p.stoneDark);
      grid.fillBox(minX + 1, 2, minZ + 1, maxX - 1, 2, maxZ - 1, A, p.stoneMain);
      const topY = variant === 'auction_rostrum' ? 16 : 14;
      grid.fillBox(minX + 1, 3, minZ + 2, maxX - 1, topY - 1, maxZ - 1, A, p.woodMain);
      grid.fillBox(minX + 1, 3, maxZ - 1, minX + 2, topY - 1, maxZ - 1, A, p.woodDark);
      grid.fillBox(maxX - 2, 3, maxZ - 1, maxX - 1, topY - 1, maxZ - 1, A, p.woodDark);
      grid.fillBox(-6, 5, maxZ, 5, topY - 2, maxZ, A, p.velvetA);
      grid.fillBox(-4, 7, maxZ, 3, topY - 4, maxZ, A, p.velvetB);
      grid.fillBox(minX, topY, minZ + 1, maxX, topY + 1, maxZ, A, p.woodLight);
      grid.fillBox(minX + 1, topY + 1, maxZ, maxX - 1, topY + 1, maxZ, B, p.brass);

      if (variant === 'auction_rostrum') {
        // Sounding stone block, brass gavel, lot number stand & desk lantern
        grid.fillBox(-4, topY + 2, -1, 0, topY + 3, 2, A, p.stoneMain);
        grid.fillBox(-2, topY + 4, 0, 2, topY + 5, 1, B, p.bronze);
        grid.fillBox(4, topY + 2, -2, 8, maxY, 1, B, p.glass);
        grid.fillBox(-9, topY + 2, -2, -7, topY + 6, 0, B, p.ironDark);
        grid.fillBox(-9, topY + 6, -2, -7, topY + 7, 0, B, p.glowAccent);
        grid.fillBox(minX + 1, 3, minZ + 1, minX + 3, 6, minZ + 2, A, p.foliage);
      } else {
        // Rear 12-slot pigeonhole scroll cubbies, seal press, wax brazier & lamp
        grid.fillBox(minX + 1, topY + 2, minZ + 1, maxX - 1, maxY, minZ + 4, A, p.woodDark);
        for (let sx = minX + 3; sx <= maxX - 5; sx += 5) {
          grid.fillBox(sx, topY + 4, minZ + 2, sx + 2, topY + 6, minZ + 4, B, p.glass);
          grid.fillBox(sx, topY + 8, minZ + 2, sx + 2, topY + 10, minZ + 4, A, p.woodLight);
        }
        grid.fillBox(-6, topY + 2, 0, -3, topY + 6, 3, B, p.ironDark);
        grid.fillBox(2, topY + 2, 0, 4, topY + 4, 2, B, p.bronze);
        grid.fillBox(2, topY + 5, 0, 4, topY + 5, 2, B, p.glowAccent);
        grid.fillBox(9, topY + 2, 0, 12, topY + 3, 3, A, p.foliage);
      }
    }
  } else if (fam === 'pillar_coffer') {
    // Grounded stone plinth for all 4 compact hub pillars/coffers
    grid.fillBox(minX + 1, 0, minZ + 1, maxX - 1, 2, maxZ - 1, A, p.stoneDark);
    grid.fillBox(minX + 2, 3, minZ + 2, maxX - 2, 4, maxZ - 2, A, p.stoneMain);
    grid.fillBox(minX, 0, maxZ - 2, minX + 1, 2, maxZ - 1, A, p.foliage);

    if (variant === 'bard_coffer') {
      // Carved wood stand, open velvet-lined tip coffer, gleaming coins & sheet-music stand
      grid.fillBox(-3, 5, -3, 2, 11, 2, A, p.woodDark);
      grid.fillBox(-6, 12, -4, 5, 16, 3, A, p.woodMain);
      grid.fillBox(-5, 16, -3, 4, 16, 2, A, p.velvetA);
      grid.fillBox(-3, 17, -2, 2, 17, 1, B, p.brass);
      grid.fillBox(0, 17, 0, 1, 17, 1, B, p.glowAccent);
      grid.fillBox(-6, 16, -5, 5, 22, -4, A, p.woodLight);
      grid.fillBox(-5, 17, -4, 4, 21, -4, A, p.velvetB);
      grid.fillBox(5, 5, 1, 6, maxY - 2, 2, B, p.ironDark);
      grid.fillBox(3, maxY - 4, 1, 7, maxY, 2, B, p.glass);
      grid.fillBox(-6, 14, 3, -5, 15, 3, B, p.bronze);
    } else if (variant === 'dove_pillar') {
      // Verdigris iron postbox column, brass mail slot, timber dovecote gable & white carrier dove
      grid.fillBox(-4, 5, -4, 3, 22, 3, B, p.ironDark);
      grid.fillBox(-3, 15, 3, 2, 17, 4, B, p.brass);
      grid.fillBox(-3, 10, 3, 2, 12, 3, A, p.velvetA);
      grid.fillBox(-5, 23, -5, 4, 31, 4, A, p.woodMain);
      grid.fillBox(-6, 32, -6, 5, 34, 5, A, p.woodDark);
      grid.fillBox(-4, 35, -4, 3, maxY, 3, B, p.bronze);
      grid.fillBox(-2, 25, 4, 1, 28, 5, B, p.glass);
      // Perched white carrier dove on front perch bar
      grid.fillBox(2, 25, 4, 6, 25, 5, A, p.velvetB);
      grid.fillBox(4, 26, 4, 6, 29, 6, A, p.woodLight);
      grid.set(6, 28, 6, B, p.glowAccent);
    } else if (variant === 'bronze_bollard') {
      // Heavy granite quay block, patinated twin-horn bronze bollard, coiled hawser & fender
      grid.fillBox(minX + 2, 5, minZ + 2, maxX - 2, 7, maxZ - 2, A, p.stoneMain);
      grid.fillBox(-3, 8, -3, 2, 18, 2, B, p.bronze);
      grid.fillBox(-6, 14, -2, 5, 16, 1, B, p.brass);
      grid.fillBox(-2, 19, -2, 1, maxY, 1, B, p.glowAccent);
      // Coiled hemp hawser around base + dock number plate & woven fender
      grid.fillBox(-6, 8, -5, 5, 11, 4, A, p.woodLight);
      grid.fillBox(-5, 11, 3, 4, 12, 4, A, p.velvetA);
      grid.fillBox(4, 5, -3, 6, 9, 1, A, p.woodMain);
      grid.fillBox(-3, 5, maxZ - 1, 2, 7, maxZ, B, p.ironDark);
      grid.fillBox(-7, 5, -6, -5, 8, -4, A, p.woodDark);
      grid.fillBox(4, 5, maxZ - 1, 6, 7, maxZ, B, p.glass);
      grid.fillBox(-7, 5, maxZ - 1, -5, 7, maxZ, A, p.velvetB);
    } else {
      // Pedestal brass harbor spyglass with azimuth gear cradle & stepped lens barrel
      grid.fillBox(-2, 5, -2, 1, 19, 1, B, p.ironDark);
      grid.fillBox(-3, 12, -3, 2, 13, 2, B, p.bronze);
      grid.fillBox(-3, 20, -2, 2, 23, 2, A, p.woodDark);
      grid.fillBox(-2, 24, -6, 1, 27, 2, B, p.brass);
      grid.fillBox(-1, 26, -8, 0, 29, -4, B, p.bronze);
      grid.fillBox(-1, 27, -8, 0, 28, -8, B, p.glass);
      grid.fillBox(-1, 23, 2, 0, 25, 5, A, p.woodMain);
      grid.fillBox(-1, 24, 5, 0, 24, 5, B, p.glowAccent);
      grid.fillBox(2, 5, -2, 4, 7, 1, A, p.woodLight);
      grid.fillBox(-4, 3, 2, -3, 4, 3, A, p.velvetA);
      grid.fillBox(2, 3, 2, 3, 4, 3, A, p.velvetB);
    }
  } else if (fam === 'plaza_pavilion_arch') {
    if (variant === 'parasol_cafe') {
      // Center stone umbrella base, teak table, porcelain tea set, canvas parasol & 2 bistro chairs
      grid.fillBox(-3, 0, -3, 2, 2, 2, A, p.stoneDark);
      grid.fillBox(-2, 3, -2, 1, 3, 1, A, p.stoneMain);
      grid.fillBox(-1, 4, -1, 0, maxY - 2, 0, A, p.woodDark);
      grid.fillBox(-6, 12, -6, 5, 13, 5, A, p.woodLight);
      grid.fillBox(-5, 11, -5, 4, 11, 4, A, p.woodMain);
      // Porcelain teapot, cups & brass lantern on table
      grid.fillBox(-4, 14, -2, -2, 16, 0, B, p.glass);
      grid.fillBox(2, 14, 1, 3, 15, 2, B, p.brass);
      grid.fillBox(2, 15, 1, 3, 16, 2, B, p.glowAccent);
      grid.fillBox(-3, 14, 2, -2, 15, 3, A, p.foliage);
      // Twin wrought-iron & rattan bistro chairs on -X and +X
      for (const cx of [-13, 8]) {
        grid.fillBox(cx, 0, -3, cx + 4, 7, -2, B, p.ironDark);
        grid.fillBox(cx, 0, 2, cx + 4, 7, 3, B, p.ironDark);
        grid.fillBox(cx, 7, -3, cx + 4, 8, 3, A, p.woodMain);
        const backX = cx < 0 ? cx : cx + 4;
        grid.fillBox(backX, 9, -3, backX, 16, 3, B, p.bronze);
      }
      // Stepped octagonal parasol canopy
      grid.fillBox(-12, maxY - 5, -9, 11, maxY - 4, 8, A, p.velvetB);
      grid.fillBox(-9, maxY - 3, -6, 8, maxY - 2, 5, A, p.velvetA);
      grid.fillBox(-3, maxY - 1, -3, 2, maxY, 2, B, p.brass);
    } else if (variant === 'lantern_arch' || variant === 'vine_arch') {
      // Twin stone plinths, tall painted/birch columns, overhead crossbeams & hanging lanterns/roses
      for (const px of [minX + 2, maxX - 5]) {
        grid.fillBox(px - 1, 0, -4, px + 3, 3, 3, A, p.stoneDark);
        grid.fillBox(px, 4, -3, px + 2, 5, 2, A, p.stoneMain);
        grid.fillBox(px, 6, -2, px + 2, maxY - 6, 1, A, p.woodMain);
      }
      grid.fillBox(minX, maxY - 6, -3, maxX, maxY - 4, 2, A, p.woodDark);
      grid.fillBox(minX + 2, maxY - 3, -4, maxX - 2, maxY - 2, 3, A, p.woodLight);
      grid.fillBox(minX + 5, maxY - 1, -2, maxX - 5, maxY, 1, B, p.bronze);
      grid.fillBox(-3, maxY - 4, 2, 2, maxY - 2, 3, B, p.brass);

      if (variant === 'lantern_arch') {
        for (const lx of [-10, -4, 3, 9]) {
          grid.set(lx, maxY - 7, 0, B, p.ironDark);
          grid.fillBox(lx - 1, maxY - 11, -1, lx + 1, maxY - 8, 1, B, p.glass);
          grid.fillBox(lx, maxY - 12, 0, lx, maxY - 12, 0, B, p.glowAccent);
        }
        grid.fillBox(minX + 5, 18, 0, minX + 7, 29, 1, A, p.velvetA);
        grid.fillBox(maxX - 8, 18, 0, maxX - 6, 29, 1, A, p.velvetB);
        grid.fillBox(minX + 1, 4, 3, minX + 3, 7, 4, A, p.foliage);
      } else {
        // Climbing vines, roses & stepped stone photo threshold
        grid.fillBox(-6, 0, -3, 5, 1, 3, A, p.stoneMain);
        grid.fillBox(minX + 1, 6, 1, minX + 5, maxY - 5, 3, A, p.foliage);
        grid.fillBox(maxX - 6, 6, 1, maxX - 2, maxY - 5, 3, A, p.foliage);
        grid.fillBox(minX + 3, maxY - 6, 2, maxX - 4, maxY - 3, 4, A, p.foliage);
        for (const rx of [-12, -6, 0, 6, 11]) {
          grid.fillBox(rx, maxY - 5, 4, rx + 1, maxY - 4, 4, A, (rx & 1) === 0 ? p.velvetA : p.velvetB);
        }
        grid.fillBox(minX + 2, 14, 3, minX + 3, 16, 4, B, p.glass);
        grid.fillBox(-1, maxY - 9, 0, 0, maxY - 7, 0, B, p.glowAccent);
        grid.set(0, maxY - 10, 0, B, p.ironDark);
      }
    } else if (variant === 'jib_hoist') {
      // Heavy dockside slewing jib crane with stone pier block, winch drum, diagonal boom & slung crate
      grid.fillBox(minX + 1, 0, minZ + 1, minX + 12, 3, maxZ - 1, A, p.stoneDark);
      grid.fillBox(minX + 2, 4, minZ + 2, minX + 11, 5, maxZ - 2, A, p.stoneMain);
      grid.fillBox(minX + 4, 6, -3, minX + 8, maxY - 3, 1, A, p.woodDark);
      grid.fillBox(minX + 4, 12, -3, minX + 8, 13, 1, B, p.ironDark);
      grid.fillBox(minX + 4, 24, -3, minX + 8, 25, 1, B, p.ironDark);
      // Ratchet brass winch drum & crank
      grid.fillBox(minX + 2, 8, 2, minX + 9, 13, 6, B, p.brass);
      grid.fillBox(minX + 1, 10, 4, minX + 2, 15, 5, B, p.bronze);
      // Stepped slewing boom reaching toward +X and hanging rope + cargo crate grounded/braced
      grid.fillBox(minX + 8, maxY - 6, -2, 3, maxY - 3, 1, A, p.woodMain);
      grid.fillBox(2, maxY - 4, -2, maxX - 2, maxY - 1, 1, A, p.woodMain);
      grid.fillBox(minX + 8, 22, -1, 2, 26, 0, A, p.woodLight);
      grid.fillBox(maxX - 5, 14, -1, maxX - 4, maxY - 2, 0, A, p.woodLight);
      grid.fillBox(maxX - 6, 12, -2, maxX - 3, 14, 1, B, p.ironDark);
      // Cargo crate resting on wooden dock skid at y = 0..11 (100% grounded & connected!)
      grid.fillBox(maxX - 9, 0, -5, maxX - 1, 2, 3, A, p.stoneDark);
      grid.fillBox(maxX - 8, 2, -4, maxX - 2, 11, 2, A, p.woodLight);
      grid.fillBox(maxX - 8, 6, 2, maxX - 2, 7, 2, A, p.velvetA);
      grid.fillBox(maxX - 5, 8, 2, maxX - 4, 10, 2, A, p.velvetB);
      grid.fillBox(minX + 8, maxY - 8, 1, minX + 9, maxY - 6, 2, B, p.glowAccent);
      grid.fillBox(minX + 2, 4, minZ + 2, minX + 3, 6, minZ + 3, A, p.foliage);
      grid.fillBox(minX + 9, 6, 2, minX + 10, 8, 3, B, p.glass);
    } else {
      // Cast-iron promenade streetlamp with octagonal stone plinth, scroll bracket & warm lantern
      grid.fillBox(-4, 0, -4, 3, 3, 3, A, p.stoneDark);
      grid.fillBox(-3, 4, -3, 2, 7, 2, A, p.stoneMain);
      grid.fillBox(-4, 0, 3, -2, 3, 4, A, p.woodDark);
      grid.fillBox(-4, 4, 3, -2, 5, 4, A, p.foliage);
      grid.fillBox(-2, 8, -2, 1, 13, 1, B, p.ironDark);
      grid.fillBox(-2, 13, -2, 1, 13, 1, B, p.bronze);
      grid.fillBox(-1, 14, -1, 0, maxY - 3, 0, B, p.ironDark);
      grid.fillBox(-2, 26, -1, 1, 27, 0, B, p.brass);
      // Top scroll cross-arm & hanging amber glass lantern
      grid.fillBox(-1, maxY - 3, -1, 5, maxY - 2, 0, B, p.ironDark);
      grid.fillBox(1, maxY - 5, -1, 2, maxY - 4, 0, B, p.bronze);
      grid.fillBox(3, maxY - 10, -2, 6, maxY - 4, 1, B, p.glass);
      grid.fillBox(4, maxY - 9, -1, 5, maxY - 6, 0, B, p.glowAccent);
      grid.fillBox(3, maxY - 3, -2, 6, maxY - 1, 1, B, p.brass);
      grid.fillBox(-2, 19, 0, -2, 24, 1, A, p.velvetA);
      grid.fillBox(1, 19, 0, 1, 24, 1, A, p.velvetB);
      grid.fillBox(-2, 10, 1, 1, 11, 2, A, p.woodLight);
      grid.fillBox(-2, 9, 1, 1, 9, 2, A, p.woodMain);
    }
  } else {
    // Family 10: plaza_basin_hearth (compass_fountain, bloom_planter, chestnut_cart, seaview_bench, dove_basin)
    if (variant === 'compass_fountain') {
      // Stepped octagonal stone pool, bronze N/S/E/W compass points, glowing water & tiered spout
      grid.fillBox(minX + 1, 0, minZ + 1, maxX - 1, 2, maxZ - 1, A, p.stoneDark);
      grid.fillBox(minX + 2, 3, minZ + 2, maxX - 2, 6, maxZ - 2, A, p.stoneMain);
      grid.carveBox(minX + 4, 4, minZ + 4, maxX - 4, 6, maxZ - 4);
      grid.fillBox(minX + 4, 4, minZ + 4, maxX - 4, 5, maxZ - 4, B, p.glass);
      // Bronze compass cardinal needles in basin
      grid.fillBox(-1, 5, minZ + 4, 0, 5, maxZ - 4, B, p.bronze);
      grid.fillBox(minX + 4, 5, -1, maxX - 4, 5, 0, B, p.brass);
      // Central carved column, upper catch bowl & water crest
      grid.fillBox(-3, 4, -3, 2, 15, 2, A, p.woodLight);
      grid.fillBox(-6, 16, -6, 5, 18, 5, A, p.stoneMain);
      grid.fillBox(-4, 18, -4, 3, 19, 3, A, p.velvetA);
      grid.fillBox(-2, 19, -2, 1, 26, 1, A, p.stoneDark);
      grid.fillBox(-1, 27, -1, 0, maxY, 0, B, p.glowAccent);
      grid.fillBox(-3, 23, -1, 2, 24, 0, A, p.velvetB);
      grid.fillBox(minX + 2, 6, maxZ - 3, minX + 4, 7, maxZ - 2, A, p.foliage);
      grid.fillBox(maxX - 4, 6, maxZ - 3, maxX - 2, 7, maxZ - 2, A, p.woodMain);
      grid.fillBox(-2, 2, maxZ - 1, 1, 3, maxZ - 1, B, p.ironDark);
    } else if (variant === 'bloom_planter') {
      // Three-tier stepped limestone planter with cypress spire, marigolds, violets & trailing ivy
      grid.fillBox(minX, 0, minZ, maxX, 4, maxZ, A, p.stoneDark);
      grid.fillBox(minX + 1, 5, minZ + 1, maxX - 1, 7, maxZ - 1, A, p.stoneMain);
      grid.fillBox(minX + 2, 7, minZ + 2, maxX - 2, 8, maxZ - 2, A, p.woodDark);
      grid.fillBox(minX + 4, 9, minZ + 4, maxX - 4, 13, maxZ - 4, A, p.woodLight);
      grid.fillBox(minX + 5, 13, minZ + 5, maxX - 5, 14, maxZ - 5, A, p.woodMain);
      // Central sculpted cypress tree + colorful flower clusters
      grid.fillBox(-3, 15, -3, 2, maxY - 2, 2, A, p.foliage);
      grid.fillBox(-2, maxY - 1, -2, 1, maxY, 1, A, p.ironDark);
      grid.fillBox(minX + 2, 8, maxZ - 4, -4, 10, maxZ - 2, A, p.velvetA);
      grid.fillBox(3, 8, maxZ - 4, maxX - 3, 10, maxZ - 2, A, p.velvetB);
      grid.fillBox(minX + 2, 8, minZ + 2, -4, 10, minZ + 4, B, p.glass);
      grid.fillBox(3, 8, minZ + 2, maxX - 3, 10, minZ + 4, B, p.glowAccent);
      grid.fillBox(-2, 4, maxZ, 1, 5, maxZ, B, p.brass);
      grid.fillBox(minX, 3, maxZ - 2, minX, 6, maxZ, B, p.bronze);
    } else if (variant === 'chestnut_cart') {
      // Street charcoal-roasted chestnut cart with wheels, glowing iron wok, flue pipe & sacks
      for (const wx of [minX + 2, maxX - 6]) {
        grid.fillBox(wx, 0, minZ + 1, wx + 3, 5, minZ + 2, A, p.woodDark);
        grid.fillBox(wx, 0, maxZ - 2, wx + 3, 5, maxZ - 1, A, p.woodDark);
      }
      grid.fillBox(minX + 1, 5, minZ + 1, maxX - 2, 13, maxZ - 1, A, p.woodMain);
      grid.fillBox(minX + 2, 14, minZ + 1, maxX - 3, 15, maxZ - 1, A, p.stoneMain);
      grid.fillBox(maxX - 1, 0, -2, maxX, 11, 1, A, p.stoneDark);
      // Glowing charcoal fire-door, cast-iron roasting wok & chestnuts
      grid.fillBox(-5, 8, maxZ - 1, 0, 11, maxZ - 1, B, p.glass);
      grid.fillBox(-6, 15, -4, 3, 18, 4, B, p.ironDark);
      grid.fillBox(-4, 18, -2, 1, 19, 2, B, p.bronze);
      grid.fillBox(-2, 19, -1, 0, 19, 1, B, p.glowAccent);
      // Sheet-iron stovepipe chimney, paper bag stack & side awning pole
      grid.fillBox(minX + 3, 15, minZ + 2, minX + 5, maxY, minZ + 4, B, p.ironDark);
      grid.fillBox(minX + 2, maxY, minZ + 1, minX + 6, maxY, minZ + 5, B, p.brass);
      grid.fillBox(5, 16, -3, 9, 19, 2, A, p.woodLight);
      grid.fillBox(5, 16, 3, 8, 18, 5, A, p.velvetA);
      grid.fillBox(6, 19, -2, 8, 20, 1, A, p.velvetB);
      grid.fillBox(minX + 2, 6, maxZ, minX + 4, 8, maxZ, A, p.foliage);
    } else if (variant === 'seaview_bench') {
      // Wrought-iron scroll legs/armrests, oak seat & backrest slats, brass compass crest & flower pot
      for (const lx of [minX + 5, 0, maxX - 6]) {
        grid.fillBox(lx, 0, -4, lx + 1, 8, 4, B, p.ironDark);
        grid.fillBox(lx, 8, -5, lx + 1, maxY - 3, -3, B, p.ironDark);
      }
      grid.fillBox(minX + 5, 8, -4, maxX - 5, 9, 4, A, p.woodMain);
      grid.fillBox(minX + 5, 9, 3, maxX - 5, 9, 4, A, p.woodLight);
      for (const by of [11, 14, 17]) {
        grid.fillBox(minX + 5, by, -4, maxX - 5, by + 1, -3, A, p.woodMain);
      }
      grid.fillBox(minX + 5, 10, -4, minX + 6, 13, 4, B, p.bronze);
      grid.fillBox(maxX - 6, 10, -4, maxX - 5, 13, 4, B, p.bronze);
      grid.fillBox(-2, 16, -3, 1, 19, -2, B, p.brass);
      grid.set(0, 18, -2, B, p.glowAccent);
      // Attached stone hydrangea planter pot on left side
      grid.fillBox(minX, 0, -4, minX + 4, 5, 3, A, p.stoneDark);
      grid.fillBox(minX, 6, -4, minX + 4, 7, 3, A, p.stoneMain);
      grid.fillBox(minX + 1, 8, -3, minX + 3, 11, 2, A, p.foliage);
      grid.fillBox(minX + 1, 12, -2, minX + 2, 14, 0, A, p.velvetA);
      grid.fillBox(minX + 2, 12, 0, minX + 3, 13, 2, A, p.velvetB);
      grid.fillBox(minX + 1, 11, -3, minX + 2, 12, -2, B, p.glass);
      grid.fillBox(maxX - 4, 0, -2, maxX - 1, 2, 2, A, p.woodDark);
    } else {
      // Carved sandstone dove drinking basin with bronze animal-head spout, water, grain ledge & dove
      grid.fillBox(minX + 2, 0, minZ + 2, maxX - 2, 2, maxZ - 2, A, p.stoneDark);
      grid.fillBox(-3, 3, -3, 2, 10, 2, A, p.stoneMain);
      grid.fillBox(minX + 1, 11, minZ + 1, maxX - 1, 15, maxZ - 1, A, p.stoneMain);
      grid.carveBox(minX + 3, 13, minZ + 3, maxX - 3, 15, maxZ - 3);
      grid.fillBox(minX + 3, 13, minZ + 3, maxX - 3, 14, maxZ - 3, B, p.glass);
      // Central bronze lion/dolphin water spout + grain dish + perched white dove
      grid.fillBox(-2, 14, -2, 1, 19, 1, B, p.bronze);
      grid.fillBox(-1, 19, 1, 0, 20, 2, B, p.brass);
      grid.fillBox(-1, 15, 2, 0, 18, 2, A, p.velvetB);
      grid.fillBox(minX + 1, 15, maxZ - 3, minX + 5, 16, maxZ - 1, A, p.woodMain);
      grid.fillBox(minX + 2, 16, maxZ - 2, minX + 4, 16, maxZ - 2, A, p.velvetA);
      grid.fillBox(3, 16, maxZ - 2, 6, 19, maxZ, A, p.woodLight);
      grid.set(6, 18, maxZ, B, p.glowAccent);
      grid.fillBox(minX + 1, 0, maxZ - 2, minX + 3, 3, maxZ, A, p.foliage);
      grid.fillBox(maxX - 3, 0, maxZ - 2, maxX - 2, 2, maxZ - 1, A, p.woodDark);
      grid.fillBox(-2, 6, 2, 1, 8, 3, B, p.ironDark);
    }
  }

  return { grid, layout };
}

export function verifyZeroFloatingVoxels6N(grid) {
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
      const idx = grid.index(ix, grid.minY, iz);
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

function greedySweepByAxes(grid, targetPart, axisOrder) {
  const consumed = new Uint8Array(grid.parts.length);
  const boxes = [];
  const mins = [grid.minX, grid.minY, grid.minZ];
  const maxs = [grid.maxX, grid.maxY, grid.maxZ];
  const [a0, a1, a2] = axisOrder;
  const pt = [0, 0, 0];

  for (let c2 = mins[a2]; c2 <= maxs[a2]; c2 += 1) {
    for (let c1 = mins[a1]; c1 <= maxs[a1]; c1 += 1) {
      for (let c0 = mins[a0]; c0 <= maxs[a0]; c0 += 1) {
        pt[a0] = c0;
        pt[a1] = c1;
        pt[a2] = c2;
        const startIdx = grid.index(pt[0], pt[1], pt[2]);
        if (consumed[startIdx] !== 0 || grid.parts[startIdx] !== targetPart) continue;
        const colorHex = grid.colors[startIdx];

        let e0 = c0;
        while (e0 + 1 <= maxs[a0]) {
          pt[a0] = e0 + 1;
          pt[a1] = c1;
          pt[a2] = c2;
          const nextIdx = grid.index(pt[0], pt[1], pt[2]);
          if (
            consumed[nextIdx] !== 0 ||
            grid.parts[nextIdx] !== targetPart ||
            grid.colors[nextIdx] !== colorHex
          ) {
            break;
          }
          e0 += 1;
        }

        let e1 = c1;
        outer1: while (e1 + 1 <= maxs[a1]) {
          for (let t0 = c0; t0 <= e0; t0 += 1) {
            pt[a0] = t0;
            pt[a1] = e1 + 1;
            pt[a2] = c2;
            const nextIdx = grid.index(pt[0], pt[1], pt[2]);
            if (
              consumed[nextIdx] !== 0 ||
              grid.parts[nextIdx] !== targetPart ||
              grid.colors[nextIdx] !== colorHex
            ) {
              break outer1;
            }
          }
          e1 += 1;
        }

        let e2 = c2;
        outer2: while (e2 + 1 <= maxs[a2]) {
          for (let t1 = c1; t1 <= e1; t1 += 1) {
            for (let t0 = c0; t0 <= e0; t0 += 1) {
              pt[a0] = t0;
              pt[a1] = t1;
              pt[a2] = e2 + 1;
              const nextIdx = grid.index(pt[0], pt[1], pt[2]);
              if (
                consumed[nextIdx] !== 0 ||
                grid.parts[nextIdx] !== targetPart ||
                grid.colors[nextIdx] !== colorHex
              ) {
                break outer2;
              }
            }
          }
          e2 += 1;
        }

        const bMin = [0, 0, 0];
        const bMax = [0, 0, 0];
        bMin[a0] = c0;
        bMax[a0] = e0;
        bMin[a1] = c1;
        bMax[a1] = e1;
        bMin[a2] = c2;
        bMax[a2] = e2;

        for (let ty = bMin[1]; ty <= bMax[1]; ty += 1) {
          for (let tz = bMin[2]; tz <= bMax[2]; tz += 1) {
            for (let tx = bMin[0]; tx <= bMax[0]; tx += 1) {
              consumed[grid.index(tx, ty, tz)] = 1;
            }
          }
        }

        boxes.push({
          ix0: bMin[0],
          iy0: bMin[1],
          iz0: bMin[2],
          ix1: bMax[0],
          iy1: bMax[1],
          iz1: bMax[2],
          part: targetPart,
          colorHex,
        });
      }
    }
  }
  return boxes;
}

const ALL_AXIS_PERMUTATIONS = Object.freeze([
  [0, 2, 1],
  [2, 0, 1],
  [1, 0, 2],
  [1, 2, 0],
  [0, 1, 2],
  [2, 1, 0],
]);

export function greedyMerge3DBoxesForPart(grid, targetPart) {
  let best = null;
  for (const perm of ALL_AXIS_PERMUTATIONS) {
    const candidate = greedySweepByAxes(grid, targetPart, perm);
    if (best === null || candidate.length < best.length) {
      best = candidate;
    }
  }
  return best || [];
}

function isFaceFullyOccluded(grid, box, faceDir) {
  if (faceDir === '+Y') {
    const ny = box.iy1 + 1;
    for (let tz = box.iz0; tz <= box.iz1; tz += 1) {
      for (let tx = box.ix0; tx <= box.ix1; tx += 1) {
        if (grid.getPart(tx, ny, tz) === 0) return false;
      }
    }
    return true;
  }
  if (faceDir === '-Y') {
    const ny = box.iy0 - 1;
    for (let tz = box.iz0; tz <= box.iz1; tz += 1) {
      for (let tx = box.ix0; tx <= box.ix1; tx += 1) {
        if (grid.getPart(tx, ny, tz) === 0) return false;
      }
    }
    return true;
  }
  if (faceDir === '+X') {
    const nx = box.ix1 + 1;
    for (let ty = box.iy0; ty <= box.iy1; ty += 1) {
      for (let tz = box.iz0; tz <= box.iz1; tz += 1) {
        if (grid.getPart(nx, ty, tz) === 0) return false;
      }
    }
    return true;
  }
  if (faceDir === '-X') {
    const nx = box.ix0 - 1;
    for (let ty = box.iy0; ty <= box.iy1; ty += 1) {
      for (let tz = box.iz0; tz <= box.iz1; tz += 1) {
        if (grid.getPart(nx, ty, tz) === 0) return false;
      }
    }
    return true;
  }
  if (faceDir === '+Z') {
    const nz = box.iz1 + 1;
    for (let ty = box.iy0; ty <= box.iy1; ty += 1) {
      for (let tx = box.ix0; tx <= box.ix1; tx += 1) {
        if (grid.getPart(tx, ty, nz) === 0) return false;
      }
    }
    return true;
  }
  if (faceDir === '-Z') {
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

function buildBuffersFromGreedyBoxes(grid, boxes, voxelSizeM) {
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

  for (const box of boxes) {
    const x0 = round4(box.ix0 * voxelSizeM);
    const x1 = round4((box.ix1 + 1) * voxelSizeM);
    const y0 = round4(box.iy0 * voxelSizeM);
    const y1 = round4((box.iy1 + 1) * voxelSizeM);
    const z0 = round4(box.iz0 * voxelSizeM);
    const z1 = round4((box.iz1 + 1) * voxelSizeM);
    const rgb = hexToRgbNormalized(box.colorHex);

    if (!isFaceFullyOccluded(grid, box, '+Y')) {
      emitQuad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], 0, 1, 0, rgb);
    }
    if (!isFaceFullyOccluded(grid, box, '-Y')) {
      emitQuad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], 0, -1, 0, rgb);
    }
    if (!isFaceFullyOccluded(grid, box, '+X')) {
      emitQuad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], 1, 0, 0, rgb);
    }
    if (!isFaceFullyOccluded(grid, box, '-X')) {
      emitQuad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], -1, 0, 0, rgb);
    }
    if (!isFaceFullyOccluded(grid, box, '+Z')) {
      emitQuad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], 0, 0, 1, rgb);
    }
    if (!isFaceFullyOccluded(grid, box, '-Z')) {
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
  if (
    threeNs &&
    typeof threeNs.BufferGeometry === 'function' &&
    typeof threeNs.BufferAttribute === 'function'
  ) {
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

  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  const p = buffers.posArray;
  for (let i = 0; i < p.length; i += 3) {
    if (p[i] < minX) minX = p[i];
    if (p[i] > maxX) maxX = p[i];
    if (p[i + 1] < minY) minY = p[i + 1];
    if (p[i + 1] > maxY) maxY = p[i + 1];
    if (p[i + 2] < minZ) minZ = p[i + 2];
    if (p[i + 2] > maxZ) maxZ = p[i + 2];
  }

  return {
    isBufferGeometry: true,
    name,
    disposed: false,
    boundingBox: {
      min: { x: minX, y: minY, z: minZ },
      max: { x: maxX, y: maxY, z: maxZ },
    },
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

function createIsomorphicSharedMaterial(threeNs, key, isMetallic = false) {
  if (threeNs && typeof threeNs.MeshStandardMaterial === 'function') {
    return new threeNs.MeshStandardMaterial({
      name: key,
      vertexColors: true,
      roughness: isMetallic ? 0.45 : 0.85,
      metalness: isMetallic ? 0.38 : 0.06,
    });
  }
  return {
    isMaterial: true,
    key,
    name: key,
    vertexColors: true,
    roughness: isMetallic ? 0.45 : 0.85,
    metalness: isMetallic ? 0.38 : 0.06,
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

export function inspectExhibitColorAndReliefMetrics(object3D) {
  const distinctColors = new Set();
  const yElevationPlanes = new Set();
  const xDepthPlanes = new Set();
  const zDepthPlanes = new Set();
  let totalVertices = 0;

  for (const child of object3D.children) {
    const pos = child.geometry.attributes.position.array;
    const norm = child.geometry.attributes.normal.array;
    const col = child.geometry.attributes.color.array;
    const count = child.geometry.attributes.position.count;
    totalVertices += count;

    for (let v = 0; v < count; v += 4) {
      const i = v * 3;
      const px = Math.round(pos[i] * 1000) / 1000;
      const py = Math.round(pos[i + 1] * 1000) / 1000;
      const pz = Math.round(pos[i + 2] * 1000) / 1000;
      const nx = norm[i];
      const ny = norm[i + 1];
      const nz = norm[i + 2];

      if (Math.abs(ny) > 0.5) yElevationPlanes.add(py);
      else if (Math.abs(nx) > 0.5) xDepthPlanes.add(px);
      else if (Math.abs(nz) > 0.5) zDepthPlanes.add(pz);

      const r = Math.round(col[i] * 255);
      const g = Math.round(col[i + 1] * 255);
      const b = Math.round(col[i + 2] * 255);
      distinctColors.add((r << 16) | (g << 8) | b);
    }
  }

  return Object.freeze({
    vertexCount: totalVertices,
    distinctColors: distinctColors.size,
    xDepthPlanes: xDepthPlanes.size,
    yElevationPlanes: yElevationPlanes.size,
    zDepthPlanes: zDepthPlanes.size,
  });
}

export function buildHubExhibitSnapshot(spec, options = {}) {
  const { grid, layout } = stampHubExhibitGrid(spec, options);
  const connectivity = verifyZeroFloatingVoxels6N(grid);
  const matteBoxes = greedyMerge3DBoxesForPart(grid, PART_MATTE);
  const metalBoxes = greedyMerge3DBoxesForPart(grid, PART_METALLIC_GLASS);
  const matteBuf = buildBuffersFromGreedyBoxes(grid, matteBoxes, layout.voxelSizeM);
  const metalBuf = buildBuffersFromGreedyBoxes(grid, metalBoxes, layout.voxelSizeM);

  const distinctColors = new Set();
  for (const b of [...matteBoxes, ...metalBoxes]) {
    distinctColors.add(b.colorHex);
  }

  return {
    furnishingId: spec.id,
    functionalSlotType: spec.functionalSlotType,
    voxelSizeM: layout.voxelSizeM,
    dimensionsM: {
      widthM: round4(layout.bounds.max.x - layout.bounds.min.x),
      depthM: round4(layout.bounds.max.z - layout.bounds.min.z),
      heightM: layout.heightM,
    },
    isMicroVoxelConstruct: true,
    primitiveCount: matteBoxes.length + metalBoxes.length,
    floatingVoxelCount: connectivity.floatingVoxelCount,
    distinctColorCount: distinctColors.size,
    vertexCount: matteBuf.vertexCount + metalBuf.vertexCount,
    drawCalls: 2,
    bounds: layout.bounds,
  };
}

export function buildHubExhibitVisual(spec, ctx = {}) {
  const scope = ctx && typeof ctx.scope === 'object' && ctx.scope !== null ? ctx.scope : null;
  const threeNs = ctx && typeof ctx.three === 'object' && ctx.three !== null ? ctx.three : null;
  const externalMaterials =
    ctx && typeof ctx.sharedMaterials === 'object' && ctx.sharedMaterials !== null
      ? ctx.sharedMaterials
      : null;

  const { grid, layout } = stampHubExhibitGrid(spec, {
    prosperityState: ctx?.prosperityState,
    ageState: ctx?.ageState,
    variantSeed: ctx?.variantSeed ?? 0,
  });

  const connectivity = verifyZeroFloatingVoxels6N(grid);
  if (!connectivity.zeroFloatingVoxelsVerified) {
    throw new Error(
      `[buildHubExhibitVisual] Floating voxels detected in "${spec.id}" (${connectivity.floatingVoxelCount})`
    );
  }

  const retainedHandles = [];
  const ownedFallbackDisposables = [];

  function resolveSharedMaterial(materialKey, isMetallic = false) {
    if (externalMaterials && externalMaterials[materialKey]) {
      return externalMaterials[materialKey];
    }
    const created = createIsomorphicSharedMaterial(threeNs, materialKey, isMetallic);
    if (scope && typeof scope.retain === 'function') {
      const handle = scope.retain(created, {
        kind: 'material',
        sharedKey: materialKey,
        estimatedGpuBytes: 256,
      });
      retainedHandles.push(handle);
      return handle.value || created;
    }
    ownedFallbackDisposables.push(created);
    return created;
  }

  const matMatte = resolveSharedMaterial(SHARED_HUB_EXHIBIT_MATERIAL_KEYS[0], false);
  const matMetallic = resolveSharedMaterial(SHARED_HUB_EXHIBIT_MATERIAL_KEYS[1], true);

  const partSpecs = [
    { part: PART_MATTE, name: `${spec.id}_matte_wood_stone_velvet`, material: matMatte },
    { part: PART_METALLIC_GLASS, name: `${spec.id}_metallic_brass_glass_glow`, material: matMetallic },
  ];

  const rootGroup = createIsomorphicGroup(threeNs, spec.id);
  let totalPrimitives = 0;
  let totalVertices = 0;
  let totalQuads = 0;

  for (const ps of partSpecs) {
    const boxes = greedyMerge3DBoxesForPart(grid, ps.part);
    const buffers = buildBuffersFromGreedyBoxes(grid, boxes, layout.voxelSizeM);
    totalPrimitives += boxes.length;
    totalVertices += buffers.vertexCount;
    totalQuads += buffers.quadCount;

    const geom = createIsomorphicBufferGeometry(threeNs, buffers, `${ps.name}_geom`);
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

    const mesh = createIsomorphicMesh(threeNs, geom, ps.material, ps.name);
    mesh.userData = {
      assetId: spec.id,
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

  const colorMetrics = inspectExhibitColorAndReliefMetrics(rootGroup);

  rootGroup.userData = {
    assetId: spec.id,
    domain: 'furnishings',
    category: 'furnishing',
    functionalSlotType: spec.functionalSlotType,
    hubAnchorTag: spec.discovery.hubAnchorTag,
    colorMetrics,
    voxelAudit: Object.freeze({
      totalVoxels: connectivity.totalVoxels,
      groundedVoxels: connectivity.groundedVoxels,
      floatingVoxelCount: connectivity.floatingVoxelCount,
      zeroFloatingVoxelsVerified: connectivity.zeroFloatingVoxelsVerified,
      mergedPrimitiveCount: totalPrimitives,
      quadCount: totalQuads,
      vertexCount: totalVertices,
      drawCallCount: partSpecs.length,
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
