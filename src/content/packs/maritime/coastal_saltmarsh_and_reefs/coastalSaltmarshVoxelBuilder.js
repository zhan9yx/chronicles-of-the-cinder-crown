/**
 * @file src/content/packs/maritime/coastal_saltmarsh_and_reefs/coastalSaltmarshVoxelBuilder.js
 * Micro-voxel greedy mesher for Wave 8 Round C10 Subagent 3/10
 * (`pack_c10_coastal_saltmarsh_and_reefs`):
 * - 32 bespoke coastal saltmarsh, saltpan village, intertidal reef bay, and harbor shorework clusters
 * - >= 11 distinct exposed colors per asset (brine gradients, snow-white salt crystals, wet/dry
 *   barnacle basalt, openwork timber net racks, driftwood jetties, and brass beacons)
 * - Grounded bounds.min.y === 0 for props and submerged anti-floating mudflat/reef skirt for
 *   biome_wonder landforms, 6-BFS zero floating voxels, 6-axis lossless greedy box merge,
 *   and deterministic ResourceScope handle disposal.
 */

import { SHARED_COASTAL_MATERIAL_KEYS } from './coastalSaltmarshSpecs.js';

export const PART_TERRAIN_TIMBER = 1;
export const PART_BRINE_METAL_GLOW = 2;

const PROSPERITY_SHADE_FACTORS = Object.freeze({
  ruined: 0.81,
  weathered: 0.92,
  flourishing: 1.0,
  prosperous: 1.04,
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

export function computeCoastalClusterLayout(spec) {
  const halfX = spec.voxW >> 1;
  const halfZ = spec.voxD >> 1;
  const minX = -halfX;
  const maxX = halfX - 1;
  const minY = spec.minVy;
  const maxY = spec.voxH - 1;
  const minZ = -halfZ;
  const maxZ = halfZ - 1;
  const vs = spec.voxelSizeM;

  const bounds = Object.freeze({
    min: Object.freeze({
      x: round4(minX * vs),
      y: round4(minY * vs),
      z: round4(minZ * vs),
    }),
    max: Object.freeze({
      x: round4((maxX + 1) * vs),
      y: round4((maxY + 1) * vs),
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
    bounds,
  };
}

function buildPalette(raw, shade) {
  return {
    baseDark: modulateHexColor(raw.baseDark, shade),
    stoneMain: modulateHexColor(raw.stoneMain, shade),
    sandWet: modulateHexColor(raw.sandWet, shade),
    sandDry: modulateHexColor(raw.sandDry, shade),
    saltWhite: modulateHexColor(raw.saltWhite, Math.min(1.06, shade + 0.02)),
    saltCrust: modulateHexColor(raw.saltCrust, shade),
    timberDark: modulateHexColor(raw.timberDark, shade),
    timberLight: modulateHexColor(raw.timberLight, shade),
    brineDeep: modulateHexColor(raw.brineDeep, shade),
    brineMid: modulateHexColor(raw.brineMid, Math.min(1.06, shade + 0.03)),
    brineBittern: modulateHexColor(raw.brineBittern, shade),
    foliage: modulateHexColor(raw.foliage, shade),
    accentGlow: modulateHexColor(raw.accentGlow, Math.min(1.08, shade + 0.04)),
  };
}

/**
 * Stamps an organic coastal base pad so minY stays grounded and exposing core shore strata.
 */
function stampShoreFoundation(grid, layout, p) {
  const { minX, maxX, minY, minZ, maxZ } = layout;
  if (minY < 0) {
    grid.fillBox(minX + 1, minY, minZ + 1, maxX - 1, -2, maxZ - 1, PART_TERRAIN_TIMBER, p.baseDark);
    grid.fillBox(minX, -1, minZ, maxX, 0, maxZ, PART_TERRAIN_TIMBER, p.sandWet);
    grid.fillBox(minX + 2, 0, minZ + 2, maxX - 2, 0, maxZ - 2, PART_TERRAIN_TIMBER, p.sandDry);
  } else {
    grid.fillBox(minX + 1, 0, minZ + 1, maxX - 1, 0, maxZ - 1, PART_TERRAIN_TIMBER, p.sandWet);
    grid.fillBox(minX + 2, 0, minZ + 2, maxX - 2, 0, maxZ - 2, PART_TERRAIN_TIMBER, p.sandDry);
  }
}

export function stampCoastalClusterGrid(spec, options = {}) {
  const layout = computeCoastalClusterLayout(spec);
  const rawState = options.prosperityState || options.ageState || 'flourishing';
  const shade = PROSPERITY_SHADE_FACTORS[rawState] ?? 1.0;
  const p = buildPalette(spec.palette, shade);

  const { minX, maxX, minY, maxY, minZ, maxZ } = layout;
  const grid = new MicroVoxelGrid3D(minX, maxX, minY, maxY, minZ, maxZ);

  const T = PART_TERRAIN_TIMBER;
  const W = PART_BRINE_METAL_GLOW;
  const fam = spec.clusterFamily;
  const variant = spec.clusterVariant;

  stampShoreFoundation(grid, layout, p);

  if (fam === 'saltpan_basins') {
    if (variant === 'stepped_saltpan') {
      // Three stepped stone-diked evaporation pans: deep teal -> turquoise -> pink-amber bittern + snow-white salt ridges
      grid.fillBox(minX + 1, 1, minZ + 1, maxX - 1, 3, maxZ - 1, T, p.stoneMain);
      // Upper pan (-X): deep teal seawater
      grid.fillBox(minX + 2, 4, minZ + 2, -5, 5, maxZ - 2, T, p.baseDark);
      grid.fillBox(minX + 3, 4, minZ + 3, -6, 5, maxZ - 3, W, p.brineDeep);
      // Middle pan: mid turquoise concentrating brine
      grid.fillBox(-4, 3, minZ + 2, 4, 4, maxZ - 2, T, p.stoneMain);
      grid.fillBox(-3, 3, minZ + 3, 3, 4, maxZ - 3, W, p.brineMid);
      // Lower pan (+X): amber-pink bittern & white crystal crust
      grid.fillBox(5, 2, minZ + 2, maxX - 2, 3, maxZ - 2, W, p.brineBittern);
      grid.fillBox(7, 3, minZ + 4, maxX - 4, 3, 0, T, p.saltCrust);
      // Raked white salt harvest mounds, timber sluice gates, bamboo rake & marsh grass
      grid.fillBox(8, 4, 2, maxX - 3, 6, maxZ - 3, T, p.saltWhite);
      grid.fillBox(9, 7, 3, maxX - 4, 8, maxZ - 4, T, p.saltWhite);
      grid.fillBox(-5, 4, -2, -4, 7, 1, T, p.timberDark);
      grid.fillBox(4, 3, -2, 5, 6, 1, T, p.timberLight);
      grid.fillBox(minX, 1, maxZ - 3, minX + 1, 4, maxZ - 1, T, p.foliage);
      grid.fillBox(-5, 7, -1, -4, 8, 0, W, p.accentGlow);
    } else {
      // Masonry brine settling cistern with oyster-lime stone walls, gravel filter baffle & bamboo spout
      grid.fillBox(minX + 2, 1, minZ + 2, maxX - 2, 7, maxZ - 2, T, p.stoneMain);
      grid.fillBox(minX + 2, 7, minZ + 2, maxX - 2, 7, maxZ - 2, T, p.saltCrust);
      grid.carveBox(minX + 4, 3, minZ + 4, maxX - 4, 7, maxZ - 4);
      grid.fillBox(minX + 4, 3, minZ + 4, -1, 5, maxZ - 4, W, p.brineDeep);
      grid.fillBox(1, 3, minZ + 4, maxX - 4, 6, maxZ - 4, W, p.brineMid);
      // Central gravel filter partition wall
      grid.fillBox(-1, 3, minZ + 4, 0, 7, maxZ - 4, T, p.baseDark);
      grid.fillBox(-1, 7, -2, 0, 8, 1, T, p.saltWhite);
      // Timber draw-beam, bamboo outlet flume, brass gauge pin & saltmarsh grass
      grid.fillBox(maxX - 3, 6, -1, maxX, 7, 1, T, p.timberLight);
      grid.fillBox(maxX - 1, 1, -1, maxX, 6, 1, T, p.timberDark);
      grid.fillBox(minX + 4, 5, maxZ - 5, minX + 6, 5, maxZ - 4, W, p.brineBittern);
      grid.fillBox(-3, 7, maxZ - 3, -2, 10, maxZ - 2, W, p.accentGlow);
      grid.fillBox(minX + 1, 1, minZ + 1, minX + 2, 4, minZ + 3, T, p.foliage);
    }
  } else if (fam === 'saltpan_tools') {
    // Compact grounded saltpan village implements (minVy === 0, <= 60 primitives, >= 12 colors)
    grid.fillBox(minX + 2, 0, minZ + 2, maxX - 2, 1, maxZ - 2, T, p.stoneMain);
    grid.fillBox(minX + 1, 0, maxZ - 2, minX + 2, 2, maxZ - 1, T, p.foliage);

    if (variant === 'brine_flume') {
      // Elevated timber brine trough on A-frame trestles with salt crust, sluice gate & stone weight
      for (const tx of [minX + 4, 0, maxX - 5]) {
        grid.fillBox(tx, 1, -3, tx + 1, 11, -2, T, p.timberDark);
        grid.fillBox(tx, 1, 1, tx + 1, 11, 2, T, p.timberDark);
        grid.fillBox(tx, 6, -3, tx + 1, 7, 2, T, p.timberLight);
      }
      grid.fillBox(minX + 1, 11, -3, maxX - 1, 14, 2, T, p.timberLight);
      grid.carveBox(minX + 2, 13, -2, maxX - 2, 14, 1);
      grid.fillBox(minX + 2, 12, -2, 0, 13, 1, W, p.brineDeep);
      grid.fillBox(1, 12, -2, maxX - 2, 13, 1, W, p.brineMid);
      grid.fillBox(minX + 2, 14, 2, maxX - 4, 14, 2, T, p.saltCrust);
      grid.fillBox(3, 14, -3, 8, 15, -3, T, p.saltWhite);
      grid.fillBox(-2, 12, -3, -1, maxY, 2, T, p.baseDark);
      grid.fillBox(-2, maxY, -1, -1, maxY, 0, W, p.accentGlow);
      grid.fillBox(maxX - 4, 1, -2, maxX - 2, 4, 1, W, p.brineBittern);
    } else if (variant === 'salt_mound') {
      // Stepped snow-white harvested salt mound capped with woven bamboo mat & stone anchor weights
      grid.fillBox(minX + 3, 2, minZ + 3, maxX - 3, 5, maxZ - 3, T, p.saltCrust);
      grid.fillBox(minX + 4, 6, minZ + 4, maxX - 4, 9, maxZ - 4, T, p.saltWhite);
      grid.fillBox(minX + 6, 10, minZ + 5, maxX - 6, 13, maxZ - 5, T, p.saltWhite);
      // Protective oiled bamboo rain mat & rope/stone weights
      grid.fillBox(minX + 5, 14, minZ + 4, maxX - 5, 15, maxZ - 4, T, p.timberLight);
      grid.fillBox(minX + 7, 16, minZ + 5, maxX - 7, maxY, maxZ - 5, T, p.timberDark);
      grid.fillBox(minX + 5, 13, maxZ - 4, minX + 6, 14, maxZ - 4, T, p.baseDark);
      grid.fillBox(maxX - 6, 13, maxZ - 4, maxX - 5, 14, maxZ - 4, T, p.baseDark);
      // Brine drain gutter & bamboo sampling probe
      grid.fillBox(minX + 2, 1, maxZ - 3, 2, 2, maxZ - 2, W, p.brineBittern);
      grid.fillBox(3, 1, maxZ - 3, maxX - 3, 2, maxZ - 2, W, p.brineMid);
      grid.fillBox(maxX - 3, 2, 0, maxX - 3, 12, 1, W, p.accentGlow);
      grid.fillBox(minX + 2, 2, -2, minX + 3, 4, 0, W, p.brineDeep);
    } else if (variant === 'salt_hearth') {
      // Coastal stone boiling stove, glowing driftwood firebox, broad cast-iron pan & boiling white salt
      grid.fillBox(minX + 3, 2, minZ + 3, maxX - 3, 9, maxZ - 3, T, p.stoneMain);
      grid.fillBox(minX + 3, 2, maxZ - 3, minX + 5, 8, maxZ - 3, T, p.baseDark);
      grid.fillBox(-3, 2, maxZ - 3, 2, 6, maxZ - 2, T, p.timberDark);
      grid.fillBox(-2, 3, maxZ - 3, 1, 5, maxZ - 3, W, p.accentGlow);
      // Broad cast-iron evaporation pan & boiling brine/salt crystals
      grid.fillBox(minX + 2, 10, minZ + 2, maxX - 2, 12, maxZ - 2, W, p.baseDark);
      grid.fillBox(minX + 4, 12, minZ + 4, 0, 13, maxZ - 4, W, p.brineMid);
      grid.fillBox(1, 12, minZ + 4, maxX - 4, 13, maxZ - 4, T, p.saltWhite);
      grid.fillBox(-1, 13, -2, 3, 14, 2, T, p.saltCrust);
      // Short stone chimney & wooden skimmer paddle
      grid.fillBox(minX + 3, 13, minZ + 2, minX + 6, maxY, minZ + 5, T, p.stoneMain);
      grid.fillBox(maxX - 3, 2, maxZ - 2, maxX - 2, 15, maxZ - 1, T, p.timberLight);
      grid.fillBox(maxX - 3, 2, -4, maxX - 2, 4, -2, W, p.brineDeep);
      grid.fillBox(maxX - 3, 4, -4, maxX - 2, 5, -2, W, p.brineBittern);
    } else if (variant === 'saltrake_rack') {
      // Mortised timber A-frame tool rack holding wooden salt scrapers, wicker baskets & tally lantern
      grid.fillBox(minX + 3, 2, -2, minX + 4, maxY - 2, 1, T, p.timberDark);
      grid.fillBox(maxX - 4, 2, -2, maxX - 3, maxY - 2, 1, T, p.timberDark);
      grid.fillBox(minX + 2, 10, -2, maxX - 2, 11, 1, T, p.timberLight);
      grid.fillBox(minX + 2, maxY - 3, -2, maxX - 2, maxY - 2, 1, T, p.timberLight);
      // Leaning wooden salt rakes with crusted salt heads
      for (const rx of [-5, -1, 3]) {
        grid.fillBox(rx, 2, 1, rx, maxY, 2, T, p.timberLight);
        grid.fillBox(rx - 1, 2, 2, rx + 1, 4, 3, T, p.saltCrust);
      }
      // Wicker salt baskets & brine jugs at base
      grid.fillBox(4, 2, -4, 8, 6, -1, T, p.baseDark);
      grid.fillBox(5, 6, -3, 7, 7, -2, T, p.saltWhite);
      grid.fillBox(-8, 2, -4, -5, 6, -1, W, p.brineDeep);
      grid.fillBox(-8, 6, -4, -5, 7, -1, W, p.brineMid);
      grid.fillBox(-7, 7, -3, -6, 8, -2, W, p.brineBittern);
      grid.fillBox(maxX - 3, maxY - 5, 1, maxX - 2, maxY - 3, 2, W, p.accentGlow);
    } else if (variant === 'salt_barrow') {
      // Hardwood dike wheelbarrow loaded with burlap salt sacks, white salt spill & tally tags
      grid.fillBox(minX + 3, 1, -2, minX + 7, 6, 1, T, p.timberDark);
      grid.fillBox(minX + 4, 3, -3, minX + 6, 4, 2, W, p.baseDark);
      grid.fillBox(minX + 5, 5, -4, maxX - 2, 6, -3, T, p.timberDark);
      grid.fillBox(minX + 5, 5, 2, maxX - 2, 6, 3, T, p.timberDark);
      grid.fillBox(maxX - 5, 1, -4, maxX - 4, 5, -3, T, p.timberDark);
      grid.fillBox(maxX - 5, 1, 2, maxX - 4, 5, 3, T, p.timberDark);
      grid.fillBox(minX + 6, 6, -3, maxX - 5, 8, 2, T, p.timberLight);
      // Stacked burlap salt sacks & gleaming white salt crystals
      grid.fillBox(-4, 8, -3, 4, 11, 2, T, p.sandDry);
      grid.fillBox(-3, 11, -2, 3, 14, 1, T, p.saltCrust);
      grid.fillBox(-1, 14, -1, 2, maxY, 0, T, p.saltWhite);
      grid.fillBox(maxX - 3, 6, 2, maxX - 2, 8, 3, W, p.accentGlow);
      grid.fillBox(5, 1, -3, 7, 4, 0, W, p.brineMid);
      grid.fillBox(5, 4, -2, 6, 5, 0, W, p.brineBittern);
      grid.fillBox(-7, 1, 2, -5, 2, 3, W, p.brineDeep);
    } else {
      // Rattan-hooped oak salinity float-gauge vat with dense brine & painted bamboo hydrometer
      grid.fillBox(-5, 2, -5, 4, 14, 4, T, p.timberLight);
      grid.fillBox(-5, 4, -5, 4, 5, 4, T, p.timberDark);
      grid.fillBox(-5, 10, -5, 4, 11, 4, T, p.timberDark);
      grid.carveBox(-3, 6, -3, 2, 14, 2);
      grid.fillBox(-3, 6, -3, 2, 11, 2, W, p.brineDeep);
      grid.fillBox(-3, 12, -3, 2, 13, 2, W, p.brineMid);
      grid.fillBox(-4, 14, 3, 3, 14, 4, T, p.saltCrust);
      grid.fillBox(-2, 14, -4, 1, 15, -3, T, p.saltWhite);
      // Floating calibrated bamboo density rod in center
      grid.fillBox(-1, 12, -1, 0, maxY, 0, W, p.accentGlow);
      grid.fillBox(-1, 16, -1, 0, 17, 0, W, p.brineBittern);
      grid.fillBox(4, 2, -2, 6, 9, 1, T, p.baseDark);
    }
  } else if (fam === 'saltpan_structures') {
    if (variant === 'brine_windwheel') {
      // Brine sump channel, timber tower trestle, 4-vane canvas windwheel & inclined paddle lift trough
      grid.fillBox(minX + 2, 1, minZ + 2, maxX - 2, 3, maxZ - 2, T, p.stoneMain);
      grid.fillBox(minX + 4, 2, minZ + 4, 0, 3, maxZ - 4, W, p.brineDeep);
      grid.fillBox(1, 2, minZ + 4, maxX - 4, 3, maxZ - 4, W, p.brineMid);
      // Four timber tower legs converging to rotor hub
      for (const [lx, lz] of [[-5, -4], [4, -4], [-5, 3], [4, 3]]) {
        grid.fillBox(lx, 4, lz, lx + 1, 21, lz + 1, T, p.timberDark);
      }
      grid.fillBox(-5, 12, -4, 5, 13, 4, T, p.timberLight);
      grid.fillBox(-4, 21, -3, 3, 23, 2, T, p.timberDark);
      // Axle & 4 stepped canvas wind-sails on +Z face
      grid.fillBox(-1, 22, -2, 0, 23, 6, T, p.baseDark);
      grid.fillBox(-9, 21, 5, 8, 24, 5, T, p.timberLight);
      grid.fillBox(-2, 14, 5, 1, maxY, 5, T, p.timberLight);
      grid.fillBox(-9, 23, 6, -3, 26, 6, T, p.saltWhite);
      grid.fillBox(2, 19, 6, 8, 22, 6, T, p.saltCrust);
      grid.fillBox(-1, 25, 6, 2, maxY, 6, T, p.saltWhite);
      grid.fillBox(-3, 14, 6, -1, 19, 6, W, p.brineBittern);
      grid.fillBox(3, 4, -2, 9, 11, 1, T, p.timberLight);
      grid.fillBox(4, 23, 2, 5, 25, 3, W, p.accentGlow);
      grid.fillBox(minX + 1, 1, maxZ - 3, minX + 3, 4, maxZ - 1, T, p.foliage);
    } else {
      // Saltworker driftwood 4-post reed-thatch sun-shade pavilion with bench, water crocks & salt baskets
      grid.fillBox(minX + 2, 1, minZ + 2, maxX - 2, 2, maxZ - 2, T, p.stoneMain);
      for (const [px, pz] of [
        [minX + 3, minZ + 3],
        [maxX - 4, minZ + 3],
        [minX + 3, maxZ - 4],
        [maxX - 4, maxZ - 4],
      ]) {
        grid.fillBox(px, 3, pz, px + 1, 15, pz + 1, T, p.timberDark);
      }
      // Stepped reed-thatch roof overhang
      grid.fillBox(minX + 1, 16, minZ + 1, maxX - 1, 17, maxZ - 1, T, p.timberLight);
      grid.fillBox(minX + 3, 18, minZ + 2, maxX - 3, 20, maxZ - 2, T, p.sandDry);
      grid.fillBox(minX + 6, 21, minZ + 4, maxX - 6, maxY, maxZ - 4, T, p.timberDark);
      // Rest bench, freshwater earthenware jars, salt baskets & lantern
      grid.fillBox(-6, 3, -3, 4, 6, 0, T, p.timberLight);
      grid.fillBox(5, 3, -3, 8, 8, 0, W, p.brineBittern);
      grid.fillBox(6, 8, -2, 7, 8, -1, W, p.brineMid);
      grid.fillBox(-8, 3, 2, -4, 7, 5, T, p.baseDark);
      grid.fillBox(-7, 7, 3, -5, 8, 4, T, p.saltWhite);
      grid.fillBox(-3, 3, 3, 0, 5, 5, T, p.saltCrust);
      grid.fillBox(maxX - 4, 13, maxZ - 3, maxX - 3, 15, maxZ - 2, W, p.accentGlow);
      grid.fillBox(minX + 1, 1, minZ + 1, minX + 3, 5, minZ + 3, T, p.foliage);
      grid.fillBox(maxX - 3, 1, minZ + 2, maxX - 1, 2, minZ + 4, W, p.brineDeep);
    }
  } else if (fam === 'intertidal_reefs') {
    // Rich coastal reef, tidepool, coral shoal, sea-stack, kelp bed, whalebone dune & conch beach
    grid.fillBox(minX + 2, 1, minZ + 2, maxX - 2, 2, maxZ - 2, W, p.brineDeep);
    grid.fillBox(minX + 4, 2, minZ + 4, maxX - 4, 2, maxZ - 4, W, p.brineMid);

    if (variant === 'barnacle_reef' || variant === 'seastack_pillar') {
      const peakY = maxY;
      grid.fillBox(-7, 2, -6, 6, Math.min(9, peakY - 4), 5, T, p.baseDark);
      grid.fillBox(-6, 5, -5, 5, Math.min(16, peakY - 2), 4, T, p.stoneMain);
      if (variant === 'seastack_pillar') {
        // Wave-undercut waist & broader upper sandstone cap + seabird grass crown
        grid.carveBox(-6, 7, 2, 5, 11, 4);
        grid.fillBox(-5, 17, -4, 4, peakY - 3, 3, T, p.stoneMain);
        grid.fillBox(-4, peakY - 2, -3, 3, peakY - 1, 2, T, p.foliage);
        grid.fillBox(-2, peakY, -1, 1, peakY, 1, T, p.saltWhite);
      } else {
        grid.fillBox(3, 3, -5, 9, 11, 2, T, p.baseDark);
        grid.fillBox(4, 9, -4, 8, peakY, 1, T, p.stoneMain);
      }
      // Ivory barnacle crusts, purple-red mussel bands, tide moss & amber sea anemones
      grid.fillBox(-8, 3, 4, -2, 6, 6, T, p.saltCrust);
      grid.fillBox(1, 3, 4, 6, 5, 5, T, p.saltWhite);
      grid.fillBox(-8, 3, -4, -7, 6, 2, W, p.brineBittern);
      grid.fillBox(5, 3, -3, 7, 5, 3, T, p.foliage);
      grid.fillBox(-4, 3, -7, 2, 4, -6, T, p.timberDark);
      grid.fillBox(2, 4, -7, 5, 5, -6, T, p.timberLight);
      grid.fillBox(-2, 6, 5, 0, 7, 5, W, p.accentGlow);
    } else if (variant === 'starfish_pool' || variant === 'kelp_reefbed') {
      // Stepped dark reef rim enclosing glowing tidepool with crimson starfish / draped kelp & laver
      grid.fillBox(minX + 2, 2, minZ + 2, maxX - 2, 6, maxZ - 2, T, p.baseDark);
      grid.fillBox(minX + 3, 6, minZ + 3, maxX - 3, 7, maxZ - 3, T, p.stoneMain);
      grid.carveBox(minX + 5, 4, minZ + 5, maxX - 5, 7, maxZ - 5);
      grid.fillBox(minX + 5, 3, minZ + 5, 0, 4, maxZ - 5, W, p.brineDeep);
      grid.fillBox(1, 3, minZ + 5, maxX - 5, 4, maxZ - 5, W, p.brineMid);
      // Crimson starfish / purple laver & long olive kelp ribbons + barnacles + driftwood
      grid.fillBox(-5, 5, -3, -1, 5, 1, W, p.brineBittern);
      grid.fillBox(2, 5, -2, 6, 5, 3, W, p.accentGlow);
      grid.fillBox(-7, 5, 2, 5, 7, 5, T, p.foliage);
      grid.fillBox(minX + 3, 7, maxZ - 4, -2, 8, maxZ - 3, T, p.saltCrust);
      grid.fillBox(3, 7, maxZ - 4, 7, 9, maxZ - 3, T, p.saltWhite);
      grid.fillBox(minX + 2, 7, -3, minX + 4, 8, 2, T, p.timberDark);
      grid.fillBox(maxX - 4, 7, -2, maxX - 3, maxY, 1, T, p.timberLight);
    } else if (variant === 'coral_shingle' || variant === 'conch_bank') {
      // Sloping white-sand & coral shingle spit with bleached staghorn branches, pink conch shells & foam
      grid.fillBox(minX + 3, 2, -3, maxX - 3, 4, maxZ - 2, T, p.sandDry);
      grid.fillBox(minX + 5, 5, 0, maxX - 5, 6, maxZ - 3, T, p.saltWhite);
      grid.fillBox(minX + 3, 2, -5, maxX - 3, 3, -3, T, p.saltCrust);
      // Branching coral / spiral pink-orange conch shells, reef rocks & driftwood log
      grid.fillBox(-7, 5, -2, -3, maxY, 1, W, p.brineBittern);
      grid.fillBox(3, 5, -1, 7, maxY - 1, 2, W, p.accentGlow);
      grid.fillBox(-2, 6, 2, 2, maxY, 4, T, p.stoneMain);
      grid.fillBox(7, 3, -5, 10, 6, -2, T, p.baseDark);
      grid.fillBox(-10, 4, 1, -5, 5, 3, T, p.timberDark);
      grid.fillBox(-9, 5, 2, -6, 6, 3, T, p.timberLight);
      grid.fillBox(6, 5, 3, 9, 7, 5, T, p.foliage);
    } else {
      // Stranded whalebone sand dune: sculpted dune ridge, bleached arching whale ribs & prayer rope
      grid.fillBox(minX + 3, 2, minZ + 3, maxX - 3, 5, maxZ - 3, T, p.sandDry);
      grid.fillBox(minX + 6, 6, -4, maxX - 6, 7, 4, T, p.saltCrust);
      // Three stepped arching ivory whale ribs & keel vertebra spine
      grid.fillBox(-9, 6, -1, 8, 9, 1, T, p.stoneMain);
      for (const rx of [-7, -1, 5]) {
        grid.fillBox(rx, 6, -6, rx + 1, 13, -4, T, p.saltWhite);
        grid.fillBox(rx, 6, 4, rx + 1, 13, 6, T, p.saltWhite);
        grid.fillBox(rx, 13, -5, rx + 1, 17, -2, T, p.saltWhite);
        grid.fillBox(rx, 13, 2, rx + 1, 17, 5, T, p.saltWhite);
        grid.fillBox(rx, 17, -2, rx + 1, maxY, 2, T, p.saltCrust);
      }
      // Fisherman hemp prayer cord, brass talisman, driftwood stake & dune marram grass
      grid.fillBox(-7, 15, 3, 6, 15, 3, T, p.timberLight);
      grid.fillBox(-1, 13, 3, 0, 14, 3, W, p.accentGlow);
      grid.fillBox(0, 12, 3, 1, 13, 3, W, p.brineBittern);
      grid.fillBox(8, 5, 2, 10, 11, 3, T, p.timberDark);
      grid.fillBox(-10, 5, 2, -7, 9, 5, T, p.foliage);
      grid.fillBox(minX + 2, 2, minZ + 2, minX + 5, 3, minZ + 4, T, p.baseDark);
    }
  } else if (fam === 'coastal_flora') {
    // Grounded halophyte flora clusters (minVy === 0): sea-reeds, dune marram tuft, saltbush scrub
    grid.fillBox(minX + 3, 1, minZ + 3, maxX - 3, 2, maxZ - 3, T, p.sandDry);
    grid.fillBox(-6, 3, -5, -2, 4, -2, T, p.stoneMain);
    grid.fillBox(3, 3, 2, 6, 4, 5, T, p.baseDark);
    grid.fillBox(-6, 1, maxZ - 2, -2, 1, maxZ - 1, W, p.brineDeep);
    grid.fillBox(-1, 1, maxZ - 2, 3, 1, maxZ - 1, W, p.brineMid);
    grid.fillBox(2, 3, -5, 6, 3, -3, T, p.timberDark);
    grid.fillBox(3, 4, -4, 5, 4, -3, T, p.timberLight);
    grid.fillBox(-6, 3, 2, -4, 3, 4, T, p.saltWhite);
    grid.fillBox(-3, 3, 3, -1, 3, 4, T, p.saltCrust);

    const stalks = [
      [-4, -1, maxY - 2],
      [-1, -2, maxY],
      [2, 0, maxY - 3],
      [-2, 1, maxY - 4],
      [4, 0, maxY - 5],
    ];
    for (let i = 0; i < stalks.length; i += 1) {
      const [sx, sz, topH] = stalks[i];
      grid.fillBox(sx, 3, sz, sx + 1, topH - 3, sz + 1, T, p.foliage);
      const tipCol = (i & 1) === 0 ? p.accentGlow : p.brineBittern;
      grid.fillBox(sx, topH - 2, sz, sx + 1, topH, sz + 1, W, tipCol);
    }
  } else if (fam === 'coastal_trees') {
    grid.fillBox(minX + 2, 1, minZ + 2, maxX - 2, 2, maxZ - 2, W, p.brineDeep);
    grid.fillBox(minX + 4, 2, minZ + 4, maxX - 4, 3, maxZ - 4, W, p.brineMid);

    if (variant === 'mangrove_grove') {
      // Interlaced arching mangrove prop-roots rising from tidal mudflat into dense glossy canopy
      grid.fillBox(-4, 2, -4, 3, 5, 3, T, p.baseDark);
      for (const [rx, rz] of [[-7, -6], [5, -6], [-7, 4], [5, 4], [-1, -7], [-1, 5]]) {
        grid.fillBox(rx, 2, rz, rx + 1, 9, rz + 1, T, p.timberDark);
        const midX = rx < 0 ? rx + 3 : rx - 2;
        const midZ = rz < 0 ? rz + 3 : rz - 2;
        grid.fillBox(Math.min(rx, midX), 8, Math.min(rz, midZ), Math.max(rx + 1, midX + 1), 11, Math.max(rz + 1, midZ + 1), T, p.timberLight);
      }
      grid.fillBox(-2, 5, -2, 1, 19, 1, T, p.timberDark);
      grid.fillBox(-9, 18, -8, 8, 22, 7, T, p.foliage);
      grid.fillBox(-6, 23, -5, 5, maxY, 4, T, p.foliage);
      // Barnacles on lower roots, snowy egret nest, coral pebbles & amber mangrove pods
      grid.fillBox(-7, 3, 4, -5, 5, 5, T, p.saltCrust);
      grid.fillBox(5, 3, 4, 7, 4, 5, T, p.stoneMain);
      grid.fillBox(-2, maxY, -1, 1, maxY, 1, T, p.saltWhite);
      grid.fillBox(-6, 17, 5, -4, 18, 6, W, p.accentGlow);
      grid.fillBox(4, 17, 5, 6, 18, 6, W, p.brineBittern);
    } else {
      // Wind-bent coastal coconut palm leaning along +X over sandy root knoll
      grid.fillBox(-8, 2, -6, 3, 5, 5, T, p.sandDry);
      grid.fillBox(-7, 3, 4, -4, 6, 6, T, p.stoneMain);
      grid.fillBox(-6, 3, -7, -3, 5, -5, T, p.baseDark);
      // Curved segmented trunk stepping from x = -4 at base up to x = +3 at crown
      const segs = [
        [-4, 5, 9],
        [-3, 9, 13],
        [-2, 13, 17],
        [0, 17, 21],
        [2, 21, 25],
      ];
      for (let i = 0; i < segs.length; i += 1) {
        const [tx, y0, y1] = segs[i];
        grid.fillBox(tx, y0, -1, tx + 2, y1, 1, T, (i & 1) === 0 ? p.timberDark : p.timberLight);
      }
      // Coconut clusters + sweeping frond crown + fallen coconuts & seashells
      grid.fillBox(1, 24, -2, 5, 26, 2, W, p.accentGlow);
      grid.fillBox(2, 24, 2, 4, 25, 3, W, p.brineBittern);
      grid.fillBox(-4, 26, -7, 10, 29, 6, T, p.foliage);
      grid.fillBox(-1, 30, -4, 7, maxY, 3, T, p.foliage);
      grid.fillBox(1, 5, 2, 3, 6, 4, T, p.saltWhite);
      grid.fillBox(-2, 5, 3, 0, 6, 4, T, p.saltCrust);
    }
  } else if (fam === 'harbor_shoreworks') {
    grid.fillBox(minX + 1, 1, minZ + 1, maxX - 1, 2, maxZ - 1, W, p.brineDeep);
    grid.fillBox(minX + 3, 2, minZ + 3, maxX - 3, 2, maxZ - 3, W, p.brineMid);

    if (variant === 'breakwater_blocks' || variant === 'sea_dike') {
      // Interlocking granite wave-breaker blocks / battered cobblestone storm dike with timber stakes
      grid.fillBox(minX + 2, 2, -5, maxX - 2, 7, 4, T, p.baseDark);
      grid.fillBox(minX + 3, 8, -4, maxX - 3, 11, 3, T, p.stoneMain);
      grid.fillBox(minX + 5, 12, -2, maxX - 5, maxY - 1, 2, T, p.saltCrust);
      // Seaward timber toe-stakes, iron cramp bars, foam splash, kelp & pier lantern
      for (let sx = minX + 4; sx <= maxX - 5; sx += 6) {
        grid.fillBox(sx, 2, 4, sx + 1, 9, 5, T, p.timberDark);
        grid.fillBox(sx, 11, -3, sx + 2, 11, -3, W, p.brineBittern);
      }
      grid.fillBox(-4, 2, -7, 3, 7, -5, T, p.timberLight);
      grid.fillBox(minX + 3, 3, 5, maxX - 4, 4, 6, T, p.saltWhite);
      grid.fillBox(minX + 2, 3, 3, minX + 6, 6, 4, T, p.foliage);
      grid.fillBox(maxX - 5, maxY - 1, -1, maxX - 4, maxY, 0, W, p.accentGlow);
    } else if (variant === 'net_dryrack') {
      // Forked fir poles, crossbeams & openwork tanbark fishing nets with cork floats & clay sinkers
      grid.fillBox(minX + 2, 2, minZ + 2, maxX - 2, 3, maxZ - 2, T, p.sandDry);
      for (const px of [minX + 4, 0, maxX - 5]) {
        grid.fillBox(px, 3, -2, px + 1, maxY - 1, -1, T, p.timberDark);
        grid.fillBox(px, 3, -3, px + 1, 6, 0, T, p.stoneMain);
      }
      grid.fillBox(minX + 3, maxY - 2, -2, maxX - 4, maxY - 1, 0, T, p.timberLight);
      // Openwork draped fishing net strips with spaces between panels, top cork floats & bottom clay weights
      for (let nx = minX + 6; nx <= maxX - 7; nx += 3) {
        if (nx === 0 || nx === 1) continue;
        grid.fillBox(nx, 6, 0, nx + 1, maxY - 3, 1, W, p.brineBittern);
        grid.fillBox(nx, maxY, -1, nx + 1, maxY, 0, W, p.accentGlow);
        grid.fillBox(nx, 5, 0, nx + 1, 5, 1, T, p.baseDark);
      }
      grid.fillBox(-6, 3, 2, -2, 6, 4, T, p.saltCrust);
      grid.fillBox(-5, 6, 3, -3, 7, 4, T, p.saltWhite);
      grid.fillBox(4, 3, 2, 8, 5, 5, T, p.foliage);
    } else if (variant === 'plank_jetty') {
      // Tarred timber piles along Z axis, weathered plank deck, rope posts & pierhead lantern
      for (let pz = minZ + 3; pz <= maxZ - 4; pz += 7) {
        grid.fillBox(-5, 2, pz, -4, 11, pz + 1, T, p.timberDark);
        grid.fillBox(4, 2, pz, 5, 11, pz + 1, T, p.timberDark);
        grid.fillBox(-5, 3, pz, -4, 5, pz + 1, T, p.saltCrust);
      }
      grid.fillBox(-6, 9, minZ + 2, 5, 10, maxZ - 2, T, p.timberLight);
      grid.fillBox(-4, 10, minZ + 3, 3, 10, maxZ - 3, T, p.sandDry);
      // Pierhead dock bitts, coiled rope, lantern post & stone shore abutment
      grid.fillBox(-6, 2, minZ + 1, 5, 8, minZ + 4, T, p.stoneMain);
      grid.fillBox(-6, 2, minZ + 1, -4, 5, minZ + 2, T, p.baseDark);
      grid.fillBox(4, 11, maxZ - 4, 5, maxY - 2, maxZ - 3, T, p.timberDark);
      grid.fillBox(4, maxY - 1, maxZ - 4, 5, maxY, maxZ - 3, W, p.accentGlow);
      grid.fillBox(-5, 11, maxZ - 5, -3, 13, maxZ - 3, T, p.saltWhite);
      grid.fillBox(-5, 11, 0, -3, 12, 2, W, p.brineBittern);
      grid.fillBox(5, 3, minZ + 3, 7, 6, minZ + 5, T, p.foliage);
    } else {
      // Boatbuilder pitch careening cradle: heavy V-chock keel cradles, tar cauldron stove & caulking gear
      grid.fillBox(minX + 2, 2, minZ + 2, maxX - 2, 3, maxZ - 2, T, p.sandDry);
      for (const cz of [-5, 3]) {
        grid.fillBox(-9, 3, cz, 4, 5, cz + 2, T, p.timberDark);
        grid.fillBox(-9, 6, cz, -6, 11, cz + 2, T, p.timberLight);
        grid.fillBox(1, 6, cz, 4, 11, cz + 2, T, p.timberLight);
      }
      // Stone tar-heating hearth, black pitch cauldron, glowing embers & oakum bundles
      grid.fillBox(6, 3, -5, 11, 8, 1, T, p.stoneMain);
      grid.fillBox(7, 4, 1, 10, 6, 1, W, p.accentGlow);
      grid.fillBox(6, 9, -5, 11, 13, 1, T, p.baseDark);
      grid.fillBox(7, 13, -4, 10, 14, 0, W, p.brineBittern);
      grid.fillBox(6, 8, -5, 7, maxY, -4, T, p.timberDark);
      grid.fillBox(-6, 3, 6, -2, 6, 8, T, p.saltWhite);
      grid.fillBox(0, 3, 6, 4, 5, 8, T, p.saltCrust);
      grid.fillBox(minX + 2, 3, maxZ - 3, minX + 4, 6, maxZ - 2, T, p.foliage);
    }
  } else if (fam === 'harbor_beacons') {
    // Reef-crest stone beacon post OR chain-anchored bronze bell channel buoy
    grid.fillBox(minX + 1, 1, minZ + 1, maxX - 1, 2, maxZ - 1, W, p.brineDeep);
    grid.fillBox(minX + 3, 2, minZ + 3, maxX - 3, 3, maxZ - 3, W, p.brineMid);

    if (variant === 'bell_buoy') {
      // Submerged stone sinker + iron chain + red/white timber float + iron lattice tower + bronze bell
      grid.fillBox(-4, 2, -4, 3, 4, 3, T, p.baseDark);
      grid.fillBox(-7, 4, -7, 6, 7, 6, W, p.brineBittern);
      grid.fillBox(-6, 7, -6, 5, 8, 5, T, p.saltWhite);
      grid.fillBox(-7, 4, 5, -5, 6, 6, T, p.saltCrust);
      grid.fillBox(4, 4, 5, 6, 6, 6, T, p.foliage);
      for (const [tx, tz] of [[-4, -4], [3, -4], [-4, 3], [3, 3]]) {
        grid.fillBox(tx, 9, tz, tx, 20, tz, T, p.timberDark);
      }
      grid.fillBox(-4, 20, -4, 3, 21, 3, T, p.stoneMain);
      // Swinging bronze wave-bell connected to top crossbeam + top amber beacon lantern
      grid.fillBox(-2, 14, -2, 1, 19, 1, T, p.timberLight);
      grid.fillBox(-2, 22, -2, 1, maxY, 1, W, p.accentGlow);
    } else {
      // Reef-crest battered ashlar stone beacon post with red/white daymark bands & whale-oil lantern
      grid.fillBox(-7, 2, -7, 6, 6, 6, T, p.baseDark);
      grid.fillBox(-5, 7, -5, 4, 14, 4, T, p.stoneMain);
      grid.fillBox(-4, 15, -4, 3, 18, 3, W, p.brineBittern);
      grid.fillBox(-4, 19, -4, 3, 21, 3, T, p.saltWhite);
      grid.fillBox(-3, 22, -3, 2, 23, 2, T, p.timberDark);
      grid.fillBox(-2, 24, -2, 1, maxY - 1, 1, W, p.accentGlow);
      grid.fillBox(-3, maxY, -3, 2, maxY, 2, T, p.timberLight);
      grid.fillBox(-7, 4, 5, -3, 6, 7, T, p.saltCrust);
      grid.fillBox(3, 4, 5, 6, 7, 7, T, p.foliage);
    }
  } else {
    // Family 9: harbor_props (hawser_piling, crabpot_stack, sunfish_trestle) grounded at minVy === 0
    grid.fillBox(minX + 2, 0, minZ + 2, maxX - 2, 1, maxZ - 2, T, p.stoneMain);
    grid.fillBox(minX + 1, 0, maxZ - 2, minX + 3, 2, maxZ - 1, T, p.foliage);
    grid.fillBox(maxX - 4, 0, maxZ - 2, maxX - 2, 1, maxZ - 1, W, p.brineDeep);
    grid.fillBox(maxX - 4, 1, maxZ - 2, maxX - 3, 1, maxZ - 1, W, p.brineMid);

    if (variant === 'hawser_piling') {
      // Triple ironwood dolphin pilings wrapped in oiled hemp hawser, copper weather caps & barnacles
      grid.fillBox(-5, 2, -3, -1, maxY - 2, 1, T, p.timberDark);
      grid.fillBox(0, 2, -4, 4, maxY - 4, 0, T, p.timberDark);
      grid.fillBox(-2, 2, 1, 2, maxY - 6, 5, T, p.timberLight);
      // Copper weather caps, coiled hemp hawser bands, barnacle crust & brass dock cleat plate
      grid.fillBox(-5, maxY - 1, -3, -1, maxY, 1, W, p.brineBittern);
      grid.fillBox(0, maxY - 3, -4, 4, maxY - 3, 0, W, p.accentGlow);
      grid.fillBox(-6, 10, -4, 5, 14, 5, T, p.sandDry);
      grid.fillBox(-5, 2, 4, 2, 5, 6, T, p.saltCrust);
      grid.fillBox(-4, 5, 5, 0, 6, 6, T, p.saltWhite);
      grid.fillBox(-6, 2, -4, -5, 4, -2, T, p.baseDark);
    } else if (variant === 'crabpot_stack') {
      // Stacked woven bamboo crab-pot traps, red-white wooden buoy floats, coiled lines & bait pouch
      grid.fillBox(-8, 2, -5, -1, 8, 3, T, p.timberLight);
      grid.fillBox(0, 2, -5, 7, 8, 3, T, p.timberDark);
      grid.fillBox(-5, 9, -4, 4, 15, 2, T, p.sandDry);
      // Funnel trap mouths, painted red/white buoy tags, salt bait & brass hook weight
      grid.fillBox(-6, 4, 3, -3, 6, 3, T, p.baseDark);
      grid.fillBox(2, 4, 3, 5, 6, 3, T, p.baseDark);
      grid.fillBox(-2, 15, -2, 1, maxY, 0, W, p.brineBittern);
      grid.fillBox(-2, maxY, -2, 1, maxY, 0, T, p.saltWhite);
      grid.fillBox(5, 8, -2, 7, 11, 1, T, p.saltCrust);
      grid.fillBox(-8, 8, 0, -6, 10, 2, W, p.accentGlow);
    } else {
      // Sun-dried fish bamboo tray trestle with salted yellow-croaker, split squid & shrimp trays
      for (const tx of [minX + 3, maxX - 4]) {
        grid.fillBox(tx, 2, -4, tx + 1, maxY - 2, -3, T, p.timberDark);
        grid.fillBox(tx, 2, 3, tx + 1, 10, 4, T, p.timberDark);
      }
      // Lower & upper tilted bamboo drying trays
      grid.fillBox(minX + 2, 8, -2, maxX - 2, 9, 5, T, p.timberLight);
      grid.fillBox(minX + 2, 14, -5, maxX - 2, 15, 1, T, p.sandDry);
      // Rows of golden salted fish, ivory split squid, coral dried shrimp & coarse sea-salt jar
      grid.fillBox(-7, 10, 0, -2, 10, 4, W, p.accentGlow);
      grid.fillBox(1, 10, 0, 6, 10, 4, T, p.saltWhite);
      grid.fillBox(-7, 16, -4, -1, maxY, 0, W, p.brineBittern);
      grid.fillBox(1, 16, -4, 7, maxY, 0, T, p.saltCrust);
      grid.fillBox(-3, 2, -3, 2, 5, 1, T, p.baseDark);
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

function createIsomorphicSharedMaterial(threeNs, key, isBrineOrGlow = false) {
  if (threeNs && typeof threeNs.MeshStandardMaterial === 'function') {
    return new threeNs.MeshStandardMaterial({
      name: key,
      vertexColors: true,
      roughness: isBrineOrGlow ? 0.35 : 0.88,
      metalness: isBrineOrGlow ? 0.25 : 0.04,
    });
  }
  return {
    isMaterial: true,
    key,
    name: key,
    vertexColors: true,
    roughness: isBrineOrGlow ? 0.35 : 0.88,
    metalness: isBrineOrGlow ? 0.25 : 0.04,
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

export function inspectCoastalClusterMetrics(object3D) {
  const distinctColors = new Set();
  const yElevationPlanes = new Set();
  let totalVertices = 0;

  for (const child of object3D.children) {
    const pos = child.geometry.attributes.position.array;
    const norm = child.geometry.attributes.normal.array;
    const col = child.geometry.attributes.color.array;
    const count = child.geometry.attributes.position.count;
    totalVertices += count;

    for (let v = 0; v < count; v += 4) {
      const i = v * 3;
      const py = Math.round(pos[i + 1] * 1000) / 1000;
      if (Math.abs(norm[i + 1]) > 0.5) {
        yElevationPlanes.add(py);
      }
      const r = Math.round(col[i] * 255);
      const g = Math.round(col[i + 1] * 255);
      const b = Math.round(col[i + 2] * 255);
      distinctColors.add((r << 16) | (g << 8) | b);
    }
  }

  return Object.freeze({
    vertexCount: totalVertices,
    distinctColors: distinctColors.size,
    yElevationPlanes: yElevationPlanes.size,
  });
}

export function buildCoastalClusterVisual(spec, ctx = {}) {
  const scope = ctx && typeof ctx.scope === 'object' && ctx.scope !== null ? ctx.scope : null;
  const threeNs = ctx && typeof ctx.three === 'object' && ctx.three !== null ? ctx.three : null;
  const externalMaterials =
    ctx && typeof ctx.sharedMaterials === 'object' && ctx.sharedMaterials !== null
      ? ctx.sharedMaterials
      : null;

  const { grid, layout } = stampCoastalClusterGrid(spec, {
    prosperityState: ctx?.prosperityState,
    ageState: ctx?.ageState,
    variantSeed: ctx?.variantSeed ?? 0,
  });

  const connectivity = verifyZeroFloatingVoxels6N(grid);
  if (!connectivity.zeroFloatingVoxelsVerified) {
    throw new Error(
      `[buildCoastalClusterVisual] Floating voxels detected in "${spec.id}" (${connectivity.floatingVoxelCount})`
    );
  }

  const retainedHandles = [];
  const ownedFallbackDisposables = [];

  function resolveSharedMaterial(materialKey, isBrine = false) {
    if (externalMaterials && externalMaterials[materialKey]) {
      return externalMaterials[materialKey];
    }
    const created = createIsomorphicSharedMaterial(threeNs, materialKey, isBrine);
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

  const matTerrain = resolveSharedMaterial(SHARED_COASTAL_MATERIAL_KEYS[0], false);
  const matBrine = resolveSharedMaterial(SHARED_COASTAL_MATERIAL_KEYS[1], true);

  const partSpecs = [
    { part: PART_TERRAIN_TIMBER, name: `${spec.id}_rock_sand_salt_timber`, material: matTerrain },
    { part: PART_BRINE_METAL_GLOW, name: `${spec.id}_brine_water_metal_glow`, material: matBrine },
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

  const clusterMetrics = inspectCoastalClusterMetrics(rootGroup);

  rootGroup.userData = {
    assetId: spec.id,
    domain: 'maritime',
    category: spec.category,
    clusterMetrics,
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
