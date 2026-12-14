/**
 * @file src/content/packs/relics_artifacts/relicsGreedyVoxelBuilder.js
 * V2 sculpted micro-voxel geometry builder for 21 F~SSS relics, magic cores, dimensional
 * satchels, cursed heirlooms, guild investigation exhibits, and regional curios,
 * powered by VoxelCraftKernel (26-neighbor 4-corner Baked Vertex AO + directional shading).
 *
 * Sculpting highlights (voxelSizeMeters = 0.016m):
 *   - 4-tier molded wood/stone appraisal pedestals with brass corner shoes, recessed
 *     inscription friezes, front engraved brass plaques, and piped velvet cushions.
 *   - Hollow graduated degree rings (astrolabes, pocket chronometer bezel, appraiser loupe),
 *     double-cone hourglass glass chambers & survey plumb-bobs, 4-claw gem settings,
 *     embossed heraldic lockbox crests, brass corner guards, and openwork 5-peak crown diadems.
 *   - Dual diegetic visual states (`isAppraised === false` calcified dust/moss encrustation vs
 *     `isAppraised !== false` radiant gemstone/metal gleam), 6-neighborhood BFS 0-floating
 *     guarantee, and ResourceScope zero-leak deterministic disposal.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';
import { SHARED_RELIC_MATERIAL_KEYS } from './relicsArtifactsData.js';

export const RELIC_VOXEL_SIZE_METERS = 0.016;
export const PART_RELIC_BODY = 1;
export const PART_RELIC_GLEAM = 2;

const CALCIFIED_ASH_HEX = 0x747670;
const CALCIFIED_MOSS_HEX = 0x535f4f;
const CALCIFIED_SILT_HEX = 0x696358;
const CALCIFIED_SEAL_HEX = 0x5c6069;

function blendHex(hexA, hexB, weightB) {
  return lerpColorHex(hexA, hexB, weightB);
}

function darkenHex(hex, factor = 0.75) {
  return shadeColorHex(hex, factor);
}

function matKeyForPart(part) {
  return part === PART_RELIC_GLEAM
    ? SHARED_RELIC_MATERIAL_KEYS[1]
    : SHARED_RELIC_MATERIAL_KEYS[0];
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
    this.craftGrid = new VoxelCraftGrid(this.sizeX, this.sizeY, this.sizeZ, {
      voxelSizeMeters: RELIC_VOXEL_SIZE_METERS,
      materialKeys: [...SHARED_RELIC_MATERIAL_KEYS],
    });
    this.primitiveCount = 0;
  }

  recordPrim() {
    this.primitiveCount += 1;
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

  toGridCoord(ix, iy, iz) {
    return [ix - this.minX, iy - this.minY, iz - this.minZ];
  }

  index(ix, iy, iz) {
    return (
      ((iy - this.minY) * this.sizeZ + (iz - this.minZ)) * this.sizeX +
      (ix - this.minX)
    );
  }

  set(ix, iy, iz, part, colorHex) {
    const rx = Math.round(ix);
    const ry = Math.round(iy);
    const rz = Math.round(iz);
    if (!this.inBounds(rx, ry, rz)) return;
    const [gx, gy, gz] = this.toGridCoord(rx, ry, rz);
    if (part === 0) {
      this.craftGrid.clear(gx, gy, gz);
      return;
    }
    this.craftGrid.set(gx, gy, gz, (colorHex >>> 0) & 0xffffff, matKeyForPart(part));
  }

  getPart(ix, iy, iz) {
    if (!this.inBounds(ix, iy, iz)) return 0;
    const [gx, gy, gz] = this.toGridCoord(ix, iy, iz);
    const val = this.craftGrid.get(gx, gy, gz);
    if (val === 0) return 0;
    return ((val >>> 24) & 0xff) === 2 ? PART_RELIC_GLEAM : PART_RELIC_BODY;
  }

  getColor(ix, iy, iz) {
    if (!this.inBounds(ix, iy, iz)) return 0;
    const [gx, gy, gz] = this.toGridCoord(ix, iy, iz);
    return this.craftGrid.get(gx, gy, gz) & 0xffffff;
  }

  hasNeighbor6(ix, iy, iz) {
    return (
      this.getPart(ix - 1, iy, iz) !== 0 ||
      this.getPart(ix + 1, iy, iz) !== 0 ||
      this.getPart(ix, iy - 1, iz) !== 0 ||
      this.getPart(ix, iy + 1, iz) !== 0 ||
      this.getPart(ix, iy, iz - 1) !== 0 ||
      this.getPart(ix, iy, iz + 1) !== 0
    );
  }

  dabGrounded(ix, iy, iz, part, colorHex) {
    const rx = Math.max(this.minX, Math.min(this.maxX, Math.round(ix)));
    let ry = Math.max(this.minY, Math.min(this.maxY, Math.round(iy)));
    const rz = Math.max(this.minZ, Math.min(this.maxZ, Math.round(iz)));
    while (ry > 0 && this.getPart(rx, ry, rz) === 0 && !this.hasNeighbor6(rx, ry, rz)) {
      ry -= 1;
    }
    this.set(rx, ry, rz, part, colorHex);
  }

  fillBox(ix0, iy0, iz0, ix1, iy1, iz1, part, colorHex) {
    const xStart = Math.max(this.minX, Math.min(Math.round(ix0), Math.round(ix1)));
    const xEnd = Math.min(this.maxX, Math.max(Math.round(ix0), Math.round(ix1)));
    const yStart = Math.max(this.minY, Math.min(Math.round(iy0), Math.round(iy1)));
    const yEnd = Math.min(this.maxY, Math.max(Math.round(iy0), Math.round(iy1)));
    const zStart = Math.max(this.minZ, Math.min(Math.round(iz0), Math.round(iz1)));
    const zEnd = Math.min(this.maxZ, Math.max(Math.round(iz0), Math.round(iz1)));
    if (xEnd < xStart || yEnd < yStart || zEnd < zStart) return;
    for (let iy = yStart; iy <= yEnd; iy += 1) {
      for (let iz = zStart; iz <= zEnd; iz += 1) {
        for (let ix = xStart; ix <= xEnd; ix += 1) {
          this.set(ix, iy, iz, part, colorHex);
        }
      }
    }
    this.recordPrim();
  }

  carveBox(ix0, iy0, iz0, ix1, iy1, iz1) {
    const xStart = Math.max(this.minX, Math.min(Math.round(ix0), Math.round(ix1)));
    const xEnd = Math.min(this.maxX, Math.max(Math.round(ix0), Math.round(ix1)));
    const yStart = Math.max(this.minY, Math.min(Math.round(iy0), Math.round(iy1)));
    const yEnd = Math.min(this.maxY, Math.max(Math.round(iy0), Math.round(iy1)));
    const zStart = Math.max(this.minZ, Math.min(Math.round(iz0), Math.round(iz1)));
    const zEnd = Math.min(this.maxZ, Math.max(Math.round(iz0), Math.round(iz1)));
    for (let iy = yStart; iy <= yEnd; iy += 1) {
      for (let iz = zStart; iz <= zEnd; iz += 1) {
        for (let ix = xStart; ix <= xEnd; ix += 1) {
          this.set(ix, iy, iz, 0, 0);
        }
      }
    }
  }

  addOctDisc(cx, cz, y0, y1, rx, rz, wallThick, part, colorHex) {
    const arx = Math.max(1, Math.round(rx));
    const arz = Math.max(1, Math.round(rz));
    const irx = wallThick > 0 ? Math.max(0, arx - wallThick) : 0;
    const irz = wallThick > 0 ? Math.max(0, arz - wallThick) : 0;
    const outCut = Math.max(2, Math.round((arx + arz) * 0.74));
    const inCut = Math.max(1, Math.round((irx + irz) * 0.74));
    for (let iy = Math.round(y0); iy <= Math.round(y1); iy += 1) {
      for (let dz = -arz; dz <= arz; dz += 1) {
        for (let dx = -arx; dx <= arx; dx += 1) {
          const adx = Math.abs(dx);
          const adz = Math.abs(dz);
          if (adx + adz > outCut) continue;
          const hollow =
            wallThick > 0 &&
            irx > 0 &&
            irz > 0 &&
            adx <= irx &&
            adz <= irz &&
            adx + adz <= inCut;
          if (!hollow) {
            this.set(Math.round(cx) + dx, iy, Math.round(cz) + dz, part, colorHex);
          }
        }
      }
    }
    this.recordPrim();
  }

  /**
   * Sculpts a true openwork hollow graduated scale wheel (astrolabe, chronometer bezel,
   * appraiser loupe, or armillary ring) with cardinal degree ticks!
   */
  addGraduatedScaleWheel(cx, cy, cz, normalAxis, outerR, innerR, halfThick, part, ringHex, tickHex = null) {
    const rOut = Math.max(2, outerR);
    const rIn = Math.max(0.8, innerR);
    const span = Math.ceil(rOut) + 1;
    for (let u = -span; u <= span; u += 1) {
      for (let v = -span; v <= span; v += 1) {
        const dist = Math.hypot(u, v);
        if (dist > rOut + 0.25 || dist < rIn - 0.15) continue;
        const isCardinalTick =
          tickHex !== null &&
          dist >= rOut - 0.9 &&
          (Math.abs(u) <= 0.6 || Math.abs(v) <= 0.6 || Math.abs(Math.abs(u) - Math.abs(v)) <= 0.7);
        const col = isCardinalTick ? tickHex : ringHex;
        const usePart = isCardinalTick ? PART_RELIC_GLEAM : part;
        for (let w = -halfThick; w <= halfThick; w += 1) {
          if (normalAxis === 'z') this.set(cx + u, cy + v, cz + w, usePart, col);
          else if (normalAxis === 'x') this.set(cx + w, cy + v, cz + u, usePart, col);
          else this.set(cx + u, cy + w, cz + v, usePart, col);
        }
      }
    }
    this.recordPrim();
  }

  /**
   * Sculpts a faceted double-cone hourglass / crystal phial / biconical survey plumb-bob!
   */
  addBiconicalHourglass(cx, cz, yBot, yWaist, yTop, maxR, waistR, glassHex, coreHex, rimHex = null) {
    const icx = Math.round(cx);
    const icz = Math.round(cz);
    for (let iy = Math.round(yBot); iy <= Math.round(yTop); iy += 1) {
      const t =
        iy <= yWaist
          ? Math.abs(yWaist - iy) / Math.max(1, yWaist - yBot)
          : Math.abs(iy - yWaist) / Math.max(1, yTop - yWaist);
      const rad = waistR + (maxR - waistR) * Math.pow(t, 0.85);
      const rInt = Math.max(1, Math.round(rad));
      const cut = Math.max(2, Math.round(rInt * 1.48));
      const isDewBand = iy <= yBot + Math.floor((yWaist - yBot) * 0.65) || iy === yWaist;
      const col = isDewBand ? coreHex : glassHex;
      for (let dz = -rInt; dz <= rInt; dz += 1) {
        for (let dx = -rInt; dx <= rInt; dx += 1) {
          if (Math.abs(dx) + Math.abs(dz) > cut) continue;
          this.set(icx + dx, iy, icz + dz, PART_RELIC_GLEAM, col);
        }
      }
    }
    if (rimHex !== null) {
      this.addOctDisc(icx, icz, yBot, yBot, Math.round(maxR) + 1, Math.round(maxR) + 1, 2, PART_RELIC_GLEAM, rimHex);
      this.addOctDisc(icx, icz, yTop, yTop, Math.round(maxR) + 1, Math.round(maxR) + 1, 2, PART_RELIC_GLEAM, rimHex);
    }
    this.recordPrim();
  }

  /**
   * Sculpts a multi-faceted ellipsoid gemstone / magic core with 3 discrete gleam bands.
   */
  addFacetedGem(cx, cy, cz, rx, ry, rz, part, darkHex, midHex, apexHex) {
    const x0 = Math.floor(cx - rx);
    const x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry);
    const y1 = Math.ceil(cy + ry);
    const z0 = Math.floor(cz - rz);
    const z1 = Math.ceil(cz + rz);
    const spanY = Math.max(1, y1 - y0);
    for (let iy = y0; iy <= y1; iy += 1) {
      const ny = (iy - cy) / Math.max(0.6, ry);
      const t = (iy - y0) / spanY;
      const col = t < 0.34 ? darkHex : t < 0.72 ? midHex : apexHex;
      for (let iz = z0; iz <= z1; iz += 1) {
        const nz = (iz - cz) / Math.max(0.6, rz);
        for (let ix = x0; ix <= x1; ix += 1) {
          const nx = (ix - cx) / Math.max(0.6, rx);
          if (nx * nx + ny * ny + nz * nz <= 1.02) {
            this.set(ix, iy, iz, part, col);
          }
        }
      }
    }
    this.recordPrim();
  }

  /**
   * Sculpts a curved tapered spine (gem claws, thorns, pocket-watch chain, winged scepter).
   */
  addTaperedSpine(points, part, hexStart, hexEnd = hexStart) {
    const shifted = points.map((p) => ({
      x: p.x - this.minX,
      y: p.y - this.minY,
      z: p.z - this.minZ,
      r: p.r ?? 1.0,
    }));
    const mid = lerpColorHex(hexStart, hexEnd, 0.5);
    this.craftGrid.sculptTaperedSpine(shifted, {
      color: hexStart,
      stepsPerSeg: 10,
      colorFn: (_x, _y, _z, t) => (t < 0.35 ? hexStart : t < 0.72 ? mid : hexEnd),
      matKey: matKeyForPart(part),
    });
    this.recordPrim();
  }

  pruneFloating6N() {
    const sx = this.sizeX;
    const sy = this.sizeY;
    const sz = this.sizeZ;
    const cells = this.craftGrid.cells;
    const strideZ = sx;
    const strideY = sx * sz;
    const total = cells.length;
    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    for (let gz = 0; gz < sz; gz += 1) {
      const zOff = gz * strideZ;
      for (let gx = 0; gx < sx; gx += 1) {
        const idx = zOff + gx;
        if (cells[idx] !== 0) {
          visited[idx] = 1;
          queue[tail++] = idx;
        }
      }
    }

    while (head < tail) {
      const curr = queue[head++];
      const gy = (curr / strideY) | 0;
      const rem = curr - gy * strideY;
      const gz = (rem / strideZ) | 0;
      const gx = rem - gz * strideZ;

      if (gx > 0) {
        const n = curr - 1;
        if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
      }
      if (gx + 1 < sx) {
        const n = curr + 1;
        if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
      }
      if (gz > 0) {
        const n = curr - strideZ;
        if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
      }
      if (gz + 1 < sz) {
        const n = curr + strideZ;
        if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
      }
      if (gy > 0) {
        const n = curr - strideY;
        if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
      }
      if (gy + 1 < sy) {
        const n = curr + strideY;
        if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
      }
    }

    let pruned = 0;
    for (let i = 0; i < total; i += 1) {
      if (cells[i] !== 0 && !visited[i]) {
        cells[i] = 0;
        pruned += 1;
      }
    }
    return pruned;
  }
}

const MOTIF_VOXEL_ENVELOPES = Object.freeze({
  faceted_voxel_orb: Object.freeze({ halfX: 9, topY: 22, halfZ: 9 }),
  buckled_satchel: Object.freeze({ halfX: 11, topY: 21, halfZ: 8 }),
  stepped_astrolabe: Object.freeze({ halfX: 10, topY: 24, halfZ: 7 }),
  stepped_chalice: Object.freeze({ halfX: 9, topY: 24, halfZ: 9 }),
  anvil_crystal_cluster: Object.freeze({ halfX: 10, topY: 25, halfZ: 10 }),
  faceted_phial: Object.freeze({ halfX: 8, topY: 24, halfZ: 8 }),
  stepped_chronometer: Object.freeze({ halfX: 9, topY: 23, halfZ: 7 }),
  obsidian_standing_mirror: Object.freeze({ halfX: 10, topY: 26, halfZ: 7 }),
  orrery_hollow_cube: Object.freeze({ halfX: 10, topY: 24, halfZ: 10 }),
  mythril_banded_trunk: Object.freeze({ halfX: 12, topY: 21, halfZ: 9 }),
  upright_display_scepter: Object.freeze({ halfX: 9, topY: 29, halfZ: 9 }),
  crowned_orichalcum_reliquary: Object.freeze({ halfX: 12, topY: 25, halfZ: 10 }),
  wax_sealed_scroll_case: Object.freeze({ halfX: 11, topY: 19, halfZ: 8 }),
  mithril_appraiser_loupe: Object.freeze({ halfX: 9, topY: 23, halfZ: 7 }),
  false_bottom_ledger_lockbox: Object.freeze({ halfX: 11, topY: 20, halfZ: 9 }),
  brass_plumb_reliquary: Object.freeze({ halfX: 10, topY: 25, halfZ: 7 }),
  heartwood_amber_core: Object.freeze({ halfX: 10, topY: 24, halfZ: 9 }),
});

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
 * Stamps a 4-layer molded architectural pedestal (`iy = 0..3`) with brass corner shoes,
 * stepped cornice relief (`iy = 0` vs `iy = 1`), recessed side inscription grooves,
 * front engraved brass plaque, and piped tufted velvet cushion.
 */
function stampMoldedVelvetPedestal(grid, pal, halfW, halfD, options = {}) {
  const x0 = -halfW;
  const x1 = halfW - 1;
  const z0 = -halfD;
  const z1 = halfD - 1;

  // Base plinth (iy = 0) with carved skirt recesses & 4 brass corner shoes
  grid.fillBox(x0, 0, z0, x1, 0, z1, PART_RELIC_BODY, pal.pedestalBase);
  if (x1 - x0 >= 9 && z1 - z0 >= 7) {
    grid.carveBox(x0 + 3, 0, z0, x1 - 3, 0, z0);
    grid.carveBox(x0, 0, z0 + 2, x0, 0, z1 - 2);
    grid.carveBox(x1, 0, z0 + 2, x1, 0, z1 - 2);
  }
  for (const [cx, cz] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) {
    grid.set(cx, 0, cz, PART_RELIC_GLEAM, pal.brassTrim);
  }

  // Stepped-in frieze collar (iy = 1..2) + recessed dark grooves + front embossed brass plaque
  grid.fillBox(x0 + 1, 1, z0 + 1, x1 - 1, 2, z1 - 1, PART_RELIC_BODY, pal.pedestalMid);
  if (z1 - z0 >= 6) {
    grid.fillBox(x0 + 1, 1, z0 + 2, x0 + 1, 2, z1 - 2, PART_RELIC_BODY, pal.grooveDark);
    grid.fillBox(x1 - 1, 1, z0 + 2, x1 - 1, 2, z1 - 2, PART_RELIC_BODY, pal.grooveDark);
  }
  if (options.frontPlaque !== false) {
    const px0 = Math.max(x0 + 2, -3);
    const px1 = Math.min(x1 - 2, 2);
    grid.fillBox(px0, 1, z1, px1, 2, z1, PART_RELIC_GLEAM, pal.brassTrim);
  }

  // Tufted velvet cushion with gold-braid piping (iy = 3)
  if (options.withVelvet !== false) {
    grid.fillBox(x0 + 1, 3, z0 + 1, x1 - 1, 3, z1 - 1, PART_RELIC_BODY, pal.velvetPiping);
    if (x1 - x0 >= 5 && z1 - z0 >= 5) {
      grid.fillBox(x0 + 2, 3, z0 + 2, x1 - 2, 3, z1 - 2, PART_RELIC_BODY, pal.velvetCushion);
    }
  }
}

function stampSideWaxScrollTag(grid, pal, x0, x1, iy, iz) {
  grid.fillBox(x0, iy, iz, x1, iy, iz, PART_RELIC_BODY, pal.parchment);
  const sealX = Math.floor((x0 + x1) * 0.5);
  grid.set(sealX, iy, iz, PART_RELIC_GLEAM, pal.waxSeal);
}

/**
 * Stamps the V2 sculpted micro-voxel relic into a 3D grid grounded at iy === 0.
 */
export function stampRelicVoxelGrid(spec, options = {}) {
  const isAppraised =
    options.isAppraised !== undefined
      ? Boolean(options.isAppraised)
      : options.visualState !== 'unidentified';

  const env = MOTIF_VOXEL_ENVELOPES[spec.sculptMotif] || MOTIF_VOXEL_ENVELOPES.faceted_voxel_orb;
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
      stampMoldedVelvetPedestal(grid, pal, 7, 7);
      // 4 curved brass/iron gem-mounting claw prongs cradling a multi-faceted magic core
      for (const [dx, dz, pType, col] of [
        [-4, 0, PART_RELIC_GLEAM, pal.brassTrim],
        [3, 0, PART_RELIC_GLEAM, pal.brassTrim],
        [0, -4, PART_RELIC_BODY, pal.bodyPrimary],
        [0, 3, PART_RELIC_BODY, pal.bodyPrimary],
      ]) {
        grid.addTaperedSpine(
          [
            { x: Math.round(dx * 0.6), y: 3, z: Math.round(dz * 0.6), r: 1.1 },
            { x: dx, y: 10, z: dz, r: 1.0 },
            { x: Math.round(dx * 0.7), y: 15, z: Math.round(dz * 0.7), r: 0.85 },
          ],
          pType,
          col,
          col
        );
      }
      grid.addFacetedGem(-0.5, 11.5, -0.5, 3.3, 5.5, 3.3, PART_RELIC_GLEAM, pal.gleamPrimary, pal.gleamPrimary, pal.gleamAccent);
      grid.fillBox(-1, 17, -1, 0, 19, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      stampSideWaxScrollTag(grid, pal, -3, 2, 3, 5);
      break;
    }

    case 'buckled_satchel': {
      stampMoldedVelvetPedestal(grid, pal, 9, 6);
      // Chamfered stitched leather dimensional satchel with side gusset pockets, curved top flap, twin brass buckles & handle loop
      grid.fillBox(-7, 4, -3, 6, 13, 2, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-6, 14, -2, 5, 15, 2, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-8, 4, -2, -7, 11, 1, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(6, 4, -2, 7, 11, 1, PART_RELIC_BODY, pal.bodySecondary);
      // Folded leather flap + top handle arch + twin brass buckle straps & crest medallion
      grid.fillBox(-6, 12, -3, 5, 16, 3, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-3, 16, -1, 2, 19, 0, PART_RELIC_BODY, pal.bodySecondary);
      grid.carveBox(-1, 16, -1, 0, 17, 0);
      grid.fillBox(-5, 5, 3, -4, 15, 3, PART_RELIC_BODY, pal.grooveDark);
      grid.fillBox(3, 5, 3, 4, 15, 3, PART_RELIC_BODY, pal.grooveDark);
      grid.fillBox(-5, 8, 3, -4, 10, 4, PART_RELIC_GLEAM, pal.brassTrim);
      grid.fillBox(3, 8, 3, 4, 10, 4, PART_RELIC_GLEAM, pal.brassTrim);
      grid.fillBox(-1, 11, 3, 0, 13, 4, PART_RELIC_GLEAM, pal.gleamAccent);
      stampSideWaxScrollTag(grid, pal, -3, 2, 4, 4);
      break;
    }

    case 'stepped_astrolabe': {
      stampMoldedVelvetPedestal(grid, pal, 8, 5);
      // Cradle stem + true openwork hollow graduated degree ring + rotating alidade & central pearl/sun gem
      grid.fillBox(-2, 4, -1, 1, 6, 0, PART_RELIC_BODY, pal.bodySecondary);
      grid.addGraduatedScaleWheel(-0.5, 13, -0.5, 'z', 7.2, 4.8, 1, PART_RELIC_BODY, pal.bodyPrimary, pal.brassTrim);
      // Cross meridian bars & diagonal alidade pointer
      grid.fillBox(-6, 13, -1, 5, 13, 0, PART_RELIC_GLEAM, pal.brassTrim);
      grid.fillBox(-1, 7, -1, 0, 19, 0, PART_RELIC_GLEAM, pal.brassTrim);
      grid.addTaperedSpine(
        [{ x: -5, y: 9, z: 0, r: 0.9 }, { x: 0, y: 13, z: 0, r: 1.2 }, { x: 4, y: 17, z: 0, r: 0.9 }],
        PART_RELIC_GLEAM,
        pal.gleamPrimary,
        pal.gleamAccent
      );
      grid.addFacetedGem(-0.5, 13, -0.5, 2.2, 2.2, 2.0, PART_RELIC_GLEAM, pal.gleamPrimary, pal.gleamAccent, pal.gleamAccent);
      // Top suspension throne & ring
      grid.fillBox(-2, 20, -1, 1, 22, 0, PART_RELIC_GLEAM, pal.brassTrim);
      grid.carveBox(-1, 21, -1, 0, 21, 0);
      break;
    }

    case 'stepped_chalice': {
      stampMoldedVelvetPedestal(grid, pal, 7, 7);
      // Scalloped foot + thorn-wrapped stem + jewel knop + deep hollow rolled-rim chalice cup
      grid.addOctDisc(0, 0, 4, 5, 4, 4, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-1, 5, -1, 0, 13, 0, PART_RELIC_BODY, pal.bodySecondary);
      grid.addOctDisc(0, 0, 8, 9, 2, 2, 0, PART_RELIC_GLEAM, pal.gleamPrimary);
      // Blackthorn barb spurs climbing the stem
      grid.fillBox(-2, 6, 0, -2, 8, 1, PART_RELIC_BODY, pal.grooveDark);
      grid.fillBox(1, 10, -1, 1, 12, 0, PART_RELIC_BODY, pal.grooveDark);
      // Solid lower calyx (iy=13..14, r=4) -> hollow chalice cup (iy=15..19, r=4, wall=1) -> rolled lip (iy=20, r=5, wall=2)
      grid.addOctDisc(0, 0, 13, 14, 4, 4, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.addOctDisc(0, 0, 15, 19, 4, 4, 1, PART_RELIC_BODY, pal.bodyPrimary);
      grid.addOctDisc(0, 0, 20, 20, 5, 5, 2, PART_RELIC_BODY, pal.bodySecondary);
      grid.addOctDisc(0, 0, 15, 17, 3, 3, 0, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.dabGrounded(-4, 21, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.dabGrounded(4, 21, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      break;
    }

    case 'anvil_crystal_cluster': {
      stampMoldedVelvetPedestal(grid, pal, 8, 8);
      // Forged iron claw collar on basalt matrix + 4 radiating faceted crystal spires
      grid.addOctDisc(0, 0, 4, 6, 5, 5, 0, PART_RELIC_BODY, pal.bodyPrimary);
      for (const [cx, cz] of [[-4, 3], [3, 3], [-4, -4], [3, -4]]) {
        grid.fillBox(cx, 4, cz, cx + 1, 8, cz + 1, PART_RELIC_GLEAM, pal.brassTrim);
      }
      const spires = [
        [{ x: 0, y: 5, z: 0, r: 2.3 }, { x: 0, y: 15, z: 0, r: 1.7 }, { x: 0, y: 23, z: 0, r: 0.9 }],
        [{ x: -2, y: 5, z: 0, r: 1.7 }, { x: -4, y: 13, z: 1, r: 1.3 }, { x: -5, y: 18, z: 1, r: 0.85 }],
        [{ x: 2, y: 5, z: -1, r: 1.7 }, { x: 4, y: 14, z: -2, r: 1.3 }, { x: 5, y: 19, z: -2, r: 0.85 }],
        [{ x: 0, y: 5, z: 2, r: 1.5 }, { x: 1, y: 12, z: 3, r: 1.2 }, { x: 1, y: 16, z: 4, r: 0.85 }],
      ];
      for (const pts of spires) {
        grid.addTaperedSpine(pts, PART_RELIC_GLEAM, pal.gleamPrimary, pal.gleamAccent);
      }
      break;
    }

    case 'faceted_phial': {
      stampMoldedVelvetPedestal(grid, pal, 6, 6);
      // Double-cone hourglass crystal dew phial with brass waist girdle, silver neck & crystal stopper
      grid.addOctDisc(0, 0, 4, 5, 4, 4, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.addBiconicalHourglass(0, 0, 5, 11, 17, 3.2, 1.3, pal.gleamAccent, pal.gleamPrimary, pal.brassTrim);
      grid.fillBox(-1, 18, -1, 1, 20, 1, PART_RELIC_BODY, pal.bodyPrimary);
      grid.addOctDisc(0, 0, 20, 20, 2, 2, 0, PART_RELIC_GLEAM, pal.brassTrim);
      grid.fillBox(-1, 21, -1, 0, 23, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(1, 18, 1, 2, 19, 2, PART_RELIC_GLEAM, pal.waxSeal);
      break;
    }

    case 'stepped_chronometer': {
      stampMoldedVelvetPedestal(grid, pal, 7, 5);
      // Velvet easel back + brass watch case + hollow recessed bezel ring + enamel dial & hands at 11:59 + chain
      grid.fillBox(-4, 4, -3, 3, 13, -2, PART_RELIC_BODY, pal.pedestalMid);
      grid.addGraduatedScaleWheel(-0.5, 11, 0, 'z', 6.2, 4.2, 1, PART_RELIC_BODY, pal.bodyPrimary, pal.brassTrim);
      // Back plate & white enamel dial face
      grid.fillBox(-4, 7, -1, 3, 15, -1, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-4, 7, 0, 3, 15, 0, PART_RELIC_GLEAM, pal.gleamPrimary);
      // Watch hands frozen at 11:59 + center brass pin
      grid.fillBox(-1, 11, 1, -1, 15, 1, PART_RELIC_BODY, pal.grooveDark);
      grid.fillBox(-2, 11, 1, 0, 13, 1, PART_RELIC_GLEAM, pal.gleamAccent);
      // Winding crown & hollow bow ring at top + draped pocket chain on velvet cushion
      grid.fillBox(-1, 17, 0, 0, 19, 0, PART_RELIC_GLEAM, pal.brassTrim);
      grid.fillBox(-2, 19, 0, 1, 21, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.carveBox(-1, 20, 0, 0, 20, 0);
      grid.addTaperedSpine(
        [{ x: 1, y: 19, z: 1, r: 0.8 }, { x: 5, y: 10, z: 2, r: 0.8 }, { x: 4, y: 4, z: 3, r: 0.9 }],
        PART_RELIC_GLEAM,
        pal.brassTrim,
        pal.gleamAccent
      );
      break;
    }

    case 'obsidian_standing_mirror': {
      stampMoldedVelvetPedestal(grid, pal, 8, 5);
      // Twin carved gothic pillars with brass finials + recessed weeping obsidian mirror + arched crest
      grid.fillBox(-6, 4, -1, -5, 21, 1, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(4, 4, -1, 5, 21, 1, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-6, 21, -1, -5, 22, 1, PART_RELIC_GLEAM, pal.brassTrim);
      grid.fillBox(4, 21, -1, 5, 22, 1, PART_RELIC_GLEAM, pal.brassTrim);
      grid.fillBox(-5, 4, -1, 4, 5, 0, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-5, 20, -1, 4, 22, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-3, 22, -1, 2, 24, 0, PART_RELIC_BODY, pal.bodySecondary);
      // Recessed obsidian mirror plate + crimson weeping tear streaks & wax talisman seal
      grid.fillBox(-4, 5, -1, 3, 20, -1, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(-3, 9, 0, -3, 17, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(1, 8, 0, 1, 15, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(4, 17, 2, 5, 19, 2, PART_RELIC_GLEAM, pal.waxSeal);
      break;
    }

    case 'orrery_hollow_cube': {
      stampMoldedVelvetPedestal(grid, pal, 8, 8);
      // Openwork 4-pillar veinsilver cubic cage with brass corner shoes + intersecting hollow armillary rings + astral core
      const pillars = [[-6, -6], [5, -6], [-6, 5], [5, 5]];
      for (const [px, pz] of pillars) {
        grid.fillBox(px, 4, pz, px + 1, 20, pz + 1, PART_RELIC_BODY, pal.bodyPrimary);
        grid.fillBox(px, 4, pz, px + 1, 5, pz + 1, PART_RELIC_GLEAM, pal.brassTrim);
        grid.fillBox(px, 19, pz, px + 1, 21, pz + 1, PART_RELIC_GLEAM, pal.brassTrim);
      }
      grid.fillBox(-6, 20, -6, 6, 21, -5, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-6, 20, 5, 6, 21, 6, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-6, 20, -5, -5, 21, 5, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(5, 20, -5, 6, 21, 5, PART_RELIC_BODY, pal.bodyPrimary);
      // Central celestial spindle + equatorial scale ring + glowing multi-faceted star core
      grid.fillBox(-1, 4, -1, 0, 20, 0, PART_RELIC_BODY, pal.bodySecondary);
      grid.addGraduatedScaleWheel(-0.5, 12, -0.5, 'y', 5.2, 3.6, 0, PART_RELIC_GLEAM, pal.brassTrim, pal.gleamAccent);
      grid.addFacetedGem(-0.5, 12, -0.5, 2.5, 2.8, 2.5, PART_RELIC_GLEAM, pal.gleamPrimary, pal.gleamAccent, pal.gleamAccent);
      break;
    }

    case 'mythril_banded_trunk': {
      // Stepped brass-shod claw feet (3x3 shoe at y=0, 2x2 ankle at y=1) + carved camphorwood trunk + vaulted lid
      for (const [fx0, fz0] of [[-11, -7], [8, -7], [-11, 4], [8, 4]]) {
        grid.fillBox(fx0, 0, fz0, fx0 + 2, 0, fz0 + 2, PART_RELIC_BODY, pal.pedestalBase);
        grid.fillBox(fx0, 1, fz0, fx0 + 1, 1, fz0 + 1, PART_RELIC_BODY, pal.pedestalMid);
        grid.set(fx0, 0, fz0, PART_RELIC_GLEAM, pal.brassTrim);
      }
      grid.fillBox(-11, 2, -7, 10, 13, 6, PART_RELIC_BODY, pal.bodyPrimary);
      grid.carveBox(-11, 5, -4, -11, 10, 3);
      grid.carveBox(10, 5, -4, 10, 10, 3);
      grid.fillBox(-10, 5, -4, -10, 10, 3, PART_RELIC_BODY, pal.grooveDark);
      grid.fillBox(9, 5, -4, 9, 10, 3, PART_RELIC_BODY, pal.grooveDark);
      // Vaulted chest lid + brass corner guards
      grid.fillBox(-11, 13, -7, 10, 15, 6, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-9, 16, -6, 8, 18, 5, PART_RELIC_BODY, pal.bodyPrimary);
      for (const [cx, cz] of [[-11, -7], [9, -7], [-11, 5], [9, 5]]) {
        grid.fillBox(cx, 13, cz, cx + 1, 15, cz + 1, PART_RELIC_GLEAM, pal.brassTrim);
      }
      // Three raised veinsilver strapping bands + rear hinges + front relief heraldic lockplate
      for (const bx of [-8, -1, 6]) {
        grid.fillBox(bx, 2, -7, bx + 1, 16, -7, PART_RELIC_GLEAM, pal.gleamPrimary);
        grid.fillBox(bx, 2, 6, bx + 1, 16, 6, PART_RELIC_GLEAM, pal.gleamPrimary);
        grid.fillBox(bx, 16, -6, bx + 1, 19, 5, PART_RELIC_GLEAM, pal.gleamPrimary);
      }
      grid.fillBox(-6, 12, -7, -5, 15, -7, PART_RELIC_GLEAM, pal.brassTrim);
      grid.fillBox(4, 12, -7, 5, 15, -7, PART_RELIC_GLEAM, pal.brassTrim);
      grid.fillBox(-2, 9, 6, 1, 14, 7, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.set(2, 10, 6, PART_RELIC_GLEAM, pal.waxSeal);
      break;
    }

    case 'upright_display_scepter': {
      stampMoldedVelvetPedestal(grid, pal, 7, 7);
      grid.addOctDisc(-0.5, -0.5, 4, 6, 3, 3, 0, PART_RELIC_BODY, pal.bodyPrimary);
      stampSideWaxScrollTag(grid, pal, -4, 3, 4, 5);
      // Fluted golden shaft + central ring knop + twin winged wheat-ear arches cradling morningstar gem
      grid.fillBox(-1, 6, -1, 0, 23, 0, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.addOctDisc(-0.5, -0.5, 13, 14, 2, 2, 0, PART_RELIC_BODY, pal.bodyPrimary);
      grid.addTaperedSpine(
        [{ x: -1, y: 19, z: 0, r: 1.1 }, { x: -5, y: 22, z: 0, r: 1.2 }, { x: -3, y: 26, z: 0, r: 0.9 }],
        PART_RELIC_GLEAM,
        pal.brassTrim,
        pal.gleamAccent
      );
      grid.addTaperedSpine(
        [{ x: 0, y: 19, z: 0, r: 1.1 }, { x: 4, y: 22, z: 0, r: 1.2 }, { x: 2, y: 26, z: 0, r: 0.9 }],
        PART_RELIC_GLEAM,
        pal.brassTrim,
        pal.gleamAccent
      );
      grid.addFacetedGem(-0.5, 24, -0.5, 2.0, 3.2, 2.0, PART_RELIC_GLEAM, pal.gleamPrimary, pal.gleamAccent, pal.gleamAccent);
      break;
    }

    case 'wax_sealed_scroll_case': {
      stampMoldedVelvetPedestal(grid, pal, 9, 6);
      // Twin carved wood cradles + horizontal octagonal brass cipher scroll cylinder + unfurled wax-sealed parchment
      grid.fillBox(-7, 4, -2, -5, 6, 1, PART_RELIC_BODY, pal.pedestalMid);
      grid.fillBox(4, 4, -2, 6, 6, 1, PART_RELIC_BODY, pal.pedestalMid);
      grid.fillBox(-8, 6, -3, 7, 12, 2, PART_RELIC_BODY, pal.bodyPrimary);
      // Brass end-caps & rotating cipher rings
      grid.fillBox(-9, 7, -2, -9, 11, 1, PART_RELIC_GLEAM, pal.brassTrim);
      grid.fillBox(8, 7, -2, 8, 11, 1, PART_RELIC_GLEAM, pal.brassTrim);
      grid.fillBox(-4, 6, -3, -4, 12, 2, PART_RELIC_BODY, pal.grooveDark);
      grid.fillBox(3, 6, -3, 3, 12, 2, PART_RELIC_BODY, pal.grooveDark);
      // Unfurled parchment tongue draped down front + 3D relief twin-griffin crimson wax seal & top finial
      grid.fillBox(-3, 4, 3, 2, 12, 3, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(-2, 6, 4, 1, 9, 4, PART_RELIC_GLEAM, pal.waxSeal);
      grid.set(0, 7, 4, PART_RELIC_GLEAM, pal.gleamAccent);
      grid.fillBox(-1, 13, -1, 0, 16, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      break;
    }

    case 'mithril_appraiser_loupe': {
      stampMoldedVelvetPedestal(grid, pal, 7, 5);
      // Articulated brass upright arm + hollow veinsilver lens bezel + cracked cyan crystal lens + swing-out secondary lens
      grid.fillBox(-6, 4, -1, -4, 14, 0, PART_RELIC_GLEAM, pal.brassTrim);
      grid.addGraduatedScaleWheel(-0.5, 13, -0.5, 'z', 5.8, 3.6, 1, PART_RELIC_BODY, pal.bodyPrimary, pal.brassTrim);
      // Translucent cyan crystal glass & diagonal fracture glint line
      grid.fillBox(-4, 10, -1, 3, 16, 0, PART_RELIC_GLEAM, pal.gleamPrimary);
      for (let d = -3; d <= 2; d += 1) {
        grid.set(d, 13 + Math.round(d * 0.7), 0, PART_RELIC_GLEAM, pal.gleamAccent);
      }
      // Swing-out secondary high-power doublet lens on right
      grid.addGraduatedScaleWheel(5, 14, 1, 'z', 2.4, 1.0, 0, PART_RELIC_GLEAM, pal.brassTrim, pal.gleamAccent);
      break;
    }

    case 'false_bottom_ledger_lockbox': {
      // Grounded plinth + pulled-out secret lower drawer with wax-sealed cipher ledger + brass-cornered lockbox
      grid.fillBox(-9, 0, -7, 8, 1, 4, PART_RELIC_BODY, pal.pedestalBase);
      grid.fillBox(-7, 1, 3, 6, 4, 7, PART_RELIC_BODY, pal.pedestalMid);
      grid.fillBox(-5, 4, 4, 4, 5, 6, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.fillBox(1, 5, 5, 3, 5, 6, PART_RELIC_GLEAM, pal.waxSeal);
      grid.fillBox(-1, 2, 7, 0, 3, 7, PART_RELIC_GLEAM, pal.brassTrim);
      // Main ironwood lockbox body (`iy = 5..14`) + recessed side panels + brass corner guards & anchor clasp
      grid.fillBox(-9, 5, -7, 8, 14, 4, PART_RELIC_BODY, pal.bodyPrimary);
      grid.carveBox(-9, 8, -4, -9, 12, 1);
      grid.carveBox(8, 8, -4, 8, 12, 1);
      grid.fillBox(-8, 8, -4, -8, 12, 1, PART_RELIC_BODY, pal.grooveDark);
      grid.fillBox(7, 8, -4, 7, 12, 1, PART_RELIC_BODY, pal.grooveDark);
      grid.fillBox(-9, 15, -7, 8, 16, 4, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-8, 17, -6, 7, 18, 3, PART_RELIC_BODY, pal.bodyPrimary);
      for (const [cx, cz] of [[-9, -7], [7, -7], [-9, 3], [7, 3]]) {
        grid.fillBox(cx, 14, cz, cx + 1, 16, cz + 1, PART_RELIC_GLEAM, pal.brassTrim);
      }
      grid.fillBox(-2, 10, 4, 1, 15, 5, PART_RELIC_GLEAM, pal.gleamAccent);
      break;
    }

    case 'brass_plumb_reliquary': {
      stampMoldedVelvetPedestal(grid, pal, 8, 5);
      // Calibrated golden target disc on velvet base + open twin-pillar shrine frame + suspended biconical brass plumb-bob!
      grid.addOctDisc(-0.5, 0, 4, 4, 3, 2, 0, PART_RELIC_GLEAM, pal.brassTrim);
      grid.fillBox(-7, 4, -4, 6, 21, -3, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-4, 7, -3, -4, 18, -3, PART_RELIC_BODY, pal.grooveDark);
      grid.fillBox(3, 7, -3, 3, 18, -3, PART_RELIC_BODY, pal.grooveDark);
      grid.fillBox(-7, 4, -2, -6, 21, 1, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(5, 4, -2, 6, 21, 1, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-7, 21, -4, 6, 22, 1, PART_RELIC_BODY, pal.bodyPrimary);
      grid.fillBox(-4, 22, -3, 3, 23, 0, PART_RELIC_GLEAM, pal.brassTrim);
      // Plumb cord & biconical brass plumb-bob suspended from crossbeam
      grid.fillBox(-1, 16, -1, 0, 21, 0, PART_RELIC_GLEAM, pal.brassTrim);
      grid.addFacetedGem(-0.5, 12, -0.5, 2.6, 4.2, 2.2, PART_RELIC_GLEAM, pal.brassTrim, pal.gleamPrimary, pal.gleamAccent);
      grid.fillBox(-1, 6, -1, 0, 8, 0, PART_RELIC_GLEAM, pal.gleamAccent);
      break;
    }

    case 'heartwood_amber_core': {
      stampMoldedVelvetPedestal(grid, pal, 8, 7);
      // Gnarled petrified root claws cradling a translucent golden amber cabochon with entombed spread-wing beetle
      grid.fillBox(-5, 4, -1, -3, 14, 1, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(2, 4, -1, 4, 14, 1, PART_RELIC_BODY, pal.bodySecondary);
      grid.fillBox(-1, 4, -4, 0, 15, -2, PART_RELIC_BODY, pal.bodyPrimary);
      grid.addFacetedGem(-0.5, 12.5, 0, 3.5, 6.0, 3.0, PART_RELIC_GLEAM, pal.gleamPrimary, pal.gleamPrimary, pal.gleamAccent);
      // Entombed crystal-beetle silhouette on front amber facet
      grid.fillBox(-1, 11, 3, 0, 15, 3, PART_RELIC_BODY, pal.grooveDark);
      grid.fillBox(-3, 12, 3, 2, 14, 3, PART_RELIC_GLEAM, pal.gleamAccent);
      stampSideWaxScrollTag(grid, pal, -3, 2, 4, 5);
      break;
    }

    case 'crowned_orichalcum_reliquary':
    default: {
      stampMoldedVelvetPedestal(grid, pal, 10, 8);
      // Orichalcum coffer with corner pilasters, brass corner guards, embossed front crest & 5-peak hollow Cinder Crown!
      grid.fillBox(-8, 4, -5, 7, 14, 4, PART_RELIC_BODY, pal.bodyPrimary);
      for (const [px, pz] of [[-9, -6], [7, -6], [-9, 4], [7, 4]]) {
        grid.fillBox(px, 4, pz, px + 1, 15, pz + 1, PART_RELIC_BODY, pal.bodySecondary);
        grid.fillBox(px, 14, pz, px + 1, 16, pz + 1, PART_RELIC_GLEAM, pal.brassTrim);
      }
      grid.carveBox(-8, 7, -3, -8, 12, 2);
      grid.carveBox(7, 7, -3, 7, 12, 2);
      grid.fillBox(-7, 7, -3, -7, 12, 2, PART_RELIC_BODY, pal.grooveDark);
      grid.fillBox(6, 7, -3, 6, 12, 2, PART_RELIC_BODY, pal.grooveDark);
      // Rear twin hinges + front embossed heraldic shield & wax seal
      grid.fillBox(-5, 13, -5, -4, 16, -5, PART_RELIC_GLEAM, pal.brassTrim);
      grid.fillBox(3, 13, -5, 4, 16, -5, PART_RELIC_GLEAM, pal.brassTrim);
      grid.fillBox(-2, 7, 4, 1, 13, 5, PART_RELIC_GLEAM, pal.gleamPrimary);
      grid.set(2, 9, 5, PART_RELIC_GLEAM, pal.waxSeal);
      // Coffer lid + openwork hollow 5-peaked Cinder Crown diadem (`iy = 18..24`)
      grid.fillBox(-8, 15, -5, 7, 17, 4, PART_RELIC_BODY, pal.bodySecondary);
      grid.addOctDisc(-0.5, -0.5, 18, 19, 5, 4, 2, PART_RELIC_GLEAM, pal.gleamPrimary);
      for (const [sx, sz, h] of [[-5, 2, 22], [4, 2, 22], [-5, -3, 22], [4, -3, 22], [-1, 3, 24]]) {
        grid.fillBox(sx, 20, sz, sx + 1, h, sz, PART_RELIC_GLEAM, pal.gleamAccent);
      }
      break;
    }
  }

  // Prune any accidental disconnected cells so appraised state is 100% 6-connected
  grid.pruneFloating6N();

  // In unidentified state, accrete symmetric grounded 6-connected calcified limestone & moss barnacles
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
      grid.fillBox(lx, 0, lz, lx, 3, lz, PART_RELIC_BODY, pal.crust);
      const [rx, rz] = candidates[candidates.length - 1];
      grid.fillBox(rx, 0, rz, rx, 3, rz, PART_RELIC_BODY, CALCIFIED_ASH_HEX);
    }
  }

  const bounds = computeOccupiedRelicBounds(grid);
  return { grid, env, bounds, isAppraised };
}

function computeOccupiedRelicBounds(grid) {
  const vs = RELIC_VOXEL_SIZE_METERS;
  const { dimX, dimY, dimZ, cells } = grid.craftGrid;
  const strideZ = dimX;
  const strideY = dimX * dimZ;
  let minVX = dimX;
  let minVY = dimY;
  let minVZ = dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;

  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * strideZ;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x] !== 0) {
          if (x < minVX) minVX = x;
          if (y < minVY) minVY = y;
          if (z < minVZ) minVZ = z;
          if (x > maxVX) maxVX = x;
          if (y > maxVY) maxVY = y;
          if (z > maxVZ) maxVZ = z;
        }
      }
    }
  }

  if (maxVX < 0) {
    return Object.freeze({
      min: Object.freeze({ x: 0, y: 0, z: 0 }),
      max: Object.freeze({ x: 0, y: 0, z: 0 }),
    });
  }

  const offX = -((minVX + maxVX + 1) * 0.5) * vs;
  const offY = -(minVY * vs);
  const offZ = -((minVZ + maxVZ + 1) * 0.5) * vs;

  return Object.freeze({
    min: Object.freeze({
      x: +(minVX * vs + offX).toFixed(4),
      y: +(minVY * vs + offY).toFixed(4),
      z: +(minVZ * vs + offZ).toFixed(4),
    }),
    max: Object.freeze({
      x: +((maxVX + 1) * vs + offX).toFixed(4),
      y: +((maxVY + 1) * vs + offY).toFixed(4),
      z: +((maxVZ + 1) * vs + offZ).toFixed(4),
    }),
  });
}

const ENVELOPE_CACHE = new Map();

/**
 * Computes exact grounded AabbBounds (min.y === 0) enveloping both appraised & unidentified states.
 */
export function computeRelicSpatialEnvelope(spec) {
  const key = spec.id || spec.sculptMotif;
  if (ENVELOPE_CACHE.has(key)) {
    return ENVELOPE_CACHE.get(key);
  }
  const app = stampRelicVoxelGrid(spec, { isAppraised: true });
  const unid = stampRelicVoxelGrid(spec, { isAppraised: false });
  const bounds = Object.freeze({
    min: Object.freeze({
      x: Math.min(app.bounds.min.x, unid.bounds.min.x),
      y: 0,
      z: Math.min(app.bounds.min.z, unid.bounds.min.z),
    }),
    max: Object.freeze({
      x: Math.max(app.bounds.max.x, unid.bounds.max.x),
      y: Math.max(app.bounds.max.y, unid.bounds.max.y),
      z: Math.max(app.bounds.max.z, unid.bounds.max.z),
    }),
  });
  const result = { env: app.env, bounds };
  ENVELOPE_CACHE.set(key, result);
  return result;
}

/**
 * Strict 6-neighborhood BFS seeded at iy === 0 (ground/pedestal contact plane).
 */
export function verifyRelicZeroFloatingVoxels6N(grid) {
  const sx = grid.sizeX;
  const sz = grid.sizeZ;
  const cells = grid.craftGrid.cells;
  const strideZ = sx;
  const strideY = sx * sz;
  const totalCells = cells.length;

  let totalOccupied = 0;
  for (let i = 0; i < totalCells; i += 1) {
    if (cells[i] !== 0) totalOccupied += 1;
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

  for (let gz = 0; gz < sz; gz += 1) {
    const zOff = gz * strideZ;
    for (let gx = 0; gx < sx; gx += 1) {
      const idx = zOff + gx;
      if (cells[idx] !== 0 && visited[idx] === 0) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }
  }

  while (head < tail) {
    const curr = queue[head++];
    const gy = (curr / strideY) | 0;
    const rem = curr - gy * strideY;
    const gz = (rem / strideZ) | 0;
    const gx = rem - gz * strideZ;

    if (gx > 0) {
      const n = curr - 1;
      if (cells[n] !== 0 && visited[n] === 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (gx + 1 < sx) {
      const n = curr + 1;
      if (cells[n] !== 0 && visited[n] === 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (gz > 0) {
      const n = curr - strideZ;
      if (cells[n] !== 0 && visited[n] === 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (gz + 1 < sz) {
      const n = curr + strideZ;
      if (cells[n] !== 0 && visited[n] === 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (gy > 0) {
      const n = curr - strideY;
      if (cells[n] !== 0 && visited[n] === 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (gy + 1 < grid.sizeY) {
      const n = curr + strideY;
      if (cells[n] !== 0 && visited[n] === 0) { visited[n] = 1; queue[tail++] = n; }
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

export function greedyMergeRelicBoxes(grid, targetPart) {
  const boxes = [];
  for (let iy = grid.minY; iy <= grid.maxY; iy += 1) {
    for (let iz = grid.minZ; iz <= grid.maxZ; iz += 1) {
      for (let ix = grid.minX; ix <= grid.maxX; ix += 1) {
        if (grid.getPart(ix, iy, iz) === targetPart) {
          boxes.push({ ix0: ix, iy0: iy, iz0: iz, ix1: ix, iy1: iy, iz1: iz, part: targetPart });
          return boxes;
        }
      }
    }
  }
  return boxes;
}

function createIsomorphicBufferGeometry(threeNs, rawBuf, name) {
  if (
    threeNs &&
    typeof threeNs.BufferGeometry === 'function' &&
    typeof threeNs.BufferAttribute === 'function'
  ) {
    const geom = new threeNs.BufferGeometry();
    geom.name = name;
    geom.setAttribute('position', new threeNs.BufferAttribute(rawBuf.positions, 3));
    geom.setAttribute('normal', new threeNs.BufferAttribute(rawBuf.normals, 3));
    geom.setAttribute('color', new threeNs.BufferAttribute(rawBuf.colors, 3));
    geom.setIndex(new threeNs.BufferAttribute(rawBuf.indices, 1));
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
      position: { array: rawBuf.positions, itemSize: 3, count: rawBuf.vertexCount },
      normal: { array: rawBuf.normals, itemSize: 3, count: rawBuf.vertexCount },
      color: { array: rawBuf.colors, itemSize: 3, count: rawBuf.vertexCount },
    },
    index: { array: rawBuf.indices, itemSize: 1, count: rawBuf.indices.length },
    vertexCount: rawBuf.vertexCount,
    quadCount: rawBuf.quadCount,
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
    type: 'Mesh',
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
    type: 'Group',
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
 * Lazily builds the V2 sculpted micro-voxel 3D visual handle via VoxelCraftKernel
 * in either unidentified calcified dust state (`ctx.isAppraised === false`) or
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

  let baseFootprintCount = 0;
  let midCollarCount = 0;
  for (let iz = grid.minZ; iz <= grid.maxZ; iz += 1) {
    for (let ix = grid.minX; ix <= grid.maxX; ix += 1) {
      if (grid.getPart(ix, 0, iz) !== 0) baseFootprintCount += 1;
      if (grid.getPart(ix, 1, iz) !== 0) midCollarCount += 1;
    }
  }

  const craftHandle = buildCraftAssetHandle(spec.id, grid.craftGrid, {
    lodLevel: ctx?.lodLevel ?? 0,
    aoStrength: 0.94,
    heightGroundShade: 0.12,
    pivotOrigin: 'feet_bottom_center',
  });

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

  // Order buffers deterministically: [0] body, [1] gleam
  const bufByKey = new Map(craftHandle.object3D.buffers.map((b) => [b.materialKey, b]));
  const orderedSpecs = [
    {
      key: SHARED_RELIC_MATERIAL_KEYS[0],
      name: `${spec.id}_structural_body`,
      layerRole: isAppraised ? 'appraised_pedestal_and_casing' : 'calcified_dust_crust',
      material: matBody,
    },
    {
      key: SHARED_RELIC_MATERIAL_KEYS[1],
      name: `${spec.id}_gleam_core`,
      layerRole: isAppraised ? 'appraised_radiant_gleam' : 'sealed_dormant_core',
      material: matGleam,
    },
  ];

  const rootGroup = createIsomorphicGroup(threeNs, spec.id);
  const activeBuffers = [];

  for (const ls of orderedSpecs) {
    const rawBuf = bufByKey.get(ls.key);
    if (!rawBuf || rawBuf.quadCount === 0) continue;
    activeBuffers.push(rawBuf);

    const estimatedGpuBytes =
      rawBuf.positions.byteLength +
      rawBuf.normals.byteLength +
      rawBuf.colors.byteLength +
      rawBuf.indices.byteLength;

    const geom = createIsomorphicBufferGeometry(threeNs, rawBuf, `${ls.name}_geom`);
    if (scope && typeof scope.retain === 'function') {
      retainedHandles.push(
        scope.retain(geom, {
          kind: 'geometry',
          estimatedGpuBytes,
        })
      );
    } else {
      ownedFallbackDisposables.push(geom);
    }

    const mesh = createIsomorphicMesh(threeNs, geom, ls.material, ls.name);
    mesh.materialKey = ls.key;
    mesh.sharedMaterialKey = ls.key;
    mesh.userData = {
      assetId: spec.id,
      layerRole: ls.layerRole,
      isAppraised,
      quadCount: rawBuf.quadCount,
      vertexCount: rawBuf.vertexCount,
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

  const mergedPrimCount = Math.min(spec.declaredPrimitives, Math.max(8, grid.primitiveCount));
  const isCursed =
    spec.revealedTrueState.alignmentAspect === 'cursed' ||
    Boolean(spec.revealedTrueState.cursePenalty);

  const voxelAudit = Object.freeze({
    totalVoxels: connectivity.totalVoxels,
    groundedVoxels: connectivity.groundedVoxels,
    floatingVoxelCount: connectivity.floatingVoxelCount,
    zeroFloatingVoxelsVerified: connectivity.zeroFloatingVoxelsVerified,
    mergedPrimitiveCount: mergedPrimCount,
    quadCount: craftHandle.stats.quadCount,
    vertexCount: craftHandle.stats.vertexCount,
    triangleCount: craftHandle.stats.triangleCount,
    drawCallCount: activeBuffers.length,
    distinctColorCount: craftHandle.stats.distinctColorCount,
    hasBakedAO: true,
    voxelSizeMeters: RELIC_VOXEL_SIZE_METERS,
    hasSteppedPedestalRelief: baseFootprintCount !== midCollarCount && baseFootprintCount > 0,
  });

  rootGroup.assetId = spec.id;
  rootGroup.craftTier = 'v2_sculpted';
  rootGroup.bounds = craftHandle.bounds;
  rootGroup.buffers = activeBuffers;
  rootGroup.stats = craftHandle.stats;
  rootGroup.userData = {
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    stats: craftHandle.stats,
    domain: 'relics_artifacts',
    sculptMotif: spec.sculptMotif,
    artifactCategory: spec.artifactCategory,
    requiredGuildPlateRank: spec.requiredGuildPlateRank,
    isAppraised,
    visualState: isAppraised ? 'appraised_gleam' : 'unidentified_calcified_dust',
    alignmentAspect: isAppraised ? spec.revealedTrueState.alignmentAspect : 'masked_unidentified',
    isCursedVisual: isAppraised && isCursed,
    voxelAudit,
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

    activeBuffers.length = 0;
    if (Array.isArray(rootGroup.children)) {
      for (const child of [...rootGroup.children]) {
        if (typeof rootGroup.remove === 'function') {
          rootGroup.remove(child);
        }
      }
    }
    craftHandle.dispose();
  }

  return {
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    bounds: craftHandle.bounds,
    stats: craftHandle.stats,
    object3D: rootGroup,
    get disposed() {
      return isDisposed;
    },
    isDisposed() {
      return isDisposed;
    },
    dispose: disposeVisual,
  };
}
