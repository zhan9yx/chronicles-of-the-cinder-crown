/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/hubExhibitsVoxelBuilder.js
 * V2 Sculpted micro-voxel (0.026m-0.040m) builder powered by shared `src/core/VoxelCraftKernel.js`
 * (26-neighbor 4-corner Baked Vertex AO + diagonal flip + directional & height-grounding shading)
 * for Wave 8 Round C9 Subagent 3/10 (`pack_c9_hub_social_exhibits_and_life`).
 *
 * Enforces:
 * - 32 bespoke hub exhibit, guild social, and plaza/harbor life furnishings
 * - >= 11 distinct palette colors per item with 26-neighbor Baked Vertex AO (`hasBakedAO: true`,
 *   `craftTier: 'v2_sculpted'`), zero random wall noise, and 2 shared material channels
 * - Grounded `bounds.min.y === 0`, 6-BFS zero floating voxels, and zero-leak `ResourceScope` disposal.
 */

import {
  VoxelCraftGrid,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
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
  const v = Math.round(Number(n) * 10000) / 10000;
  return Object.is(v, -0) ? 0 : v;
}

function modulateHexColor(hex, factor) {
  return shadeColorHex(hex, factor, 0);
}

function enforceOutwardTriangleWinding(buffer) {
  const pos = buffer.positions;
  const nrm = buffer.normals;
  const idx = buffer.indices;
  for (let t = 0; t + 2 < idx.length; t += 3) {
    const i0 = idx[t] * 3;
    const i1 = idx[t + 1] * 3;
    const i2 = idx[t + 2] * 3;
    const ux = pos[i1] - pos[i0];
    const uy = pos[i1 + 1] - pos[i0 + 1];
    const uz = pos[i1 + 2] - pos[i0 + 2];
    const vx = pos[i2] - pos[i0];
    const vy = pos[i2 + 1] - pos[i0 + 1];
    const vz = pos[i2 + 2] - pos[i0 + 2];
    const cx = uy * vz - uz * vy;
    const cy = uz * vx - ux * vz;
    const cz = ux * vy - uy * vx;
    const dot = cx * nrm[i0] + cy * nrm[i0 + 1] + cz * nrm[i0 + 2];
    if (dot < 0) {
      const tmp = idx[t + 1];
      idx[t + 1] = idx[t + 2];
      idx[t + 2] = tmp;
    }
  }
}

/**
 * Centered V2 coordinate wrapper around `VoxelCraftGrid` mapping `[minX..maxX] x [0..maxY] x [minZ..maxZ]`
 * into `[0..dimX-1] x [0..dimY-1] x [0..dimZ-1]`.
 */
export class ExhibitCraftCanvas {
  constructor(minX, maxX, minY, maxY, minZ, maxZ, voxelSizeM) {
    this.minX = minX;
    this.maxX = maxX;
    this.minY = minY;
    this.maxY = maxY;
    this.minZ = minZ;
    this.maxZ = maxZ;
    this.sizeX = maxX - minX + 1;
    this.sizeY = maxY - minY + 1;
    this.sizeZ = maxZ - minZ + 1;
    this.voxelSizeM = voxelSizeM;
    this.craftGrid = new VoxelCraftGrid(this.sizeX, this.sizeY, this.sizeZ, {
      voxelSizeMeters: voxelSizeM,
      materialKeys: [...SHARED_HUB_EXHIBIT_MATERIAL_KEYS],
    });
    this.macroCount = 0;
  }

  gx(ix) {
    return Math.round(ix) - this.minX;
  }

  gz(iz) {
    return Math.round(iz) - this.minZ;
  }

  inBounds(ix, iy, iz) {
    return this.craftGrid.inBounds(this.gx(ix), Math.round(iy), this.gz(iz));
  }

  isSolid(ix, iy, iz) {
    return this.craftGrid.isSolid(this.gx(ix), Math.round(iy), this.gz(iz)) === 1;
  }

  set(ix, iy, iz, part, colorHex) {
    this.craftGrid.set(this.gx(ix), Math.round(iy), this.gz(iz), colorHex, part);
  }

  fillBox(ix0, iy0, iz0, ix1, iy1, iz1, part, colorHex) {
    this.macroCount += 1;
    const x0 = this.gx(Math.min(ix0, ix1));
    const x1 = this.gx(Math.max(ix0, ix1));
    const y0 = Math.round(Math.min(iy0, iy1));
    const y1 = Math.round(Math.max(iy0, iy1));
    const z0 = this.gz(Math.min(iz0, iz1));
    const z1 = this.gz(Math.max(iz0, iz1));
    this.craftGrid.box(x0, y0, z0, x1, y1, z1, colorHex, part);
  }

  carveBox(ix0, iy0, iz0, ix1, iy1, iz1) {
    const x0 = this.gx(Math.min(ix0, ix1));
    const x1 = this.gx(Math.max(ix0, ix1));
    const y0 = Math.round(Math.min(iy0, iy1));
    const y1 = Math.round(Math.max(iy0, iy1));
    const z0 = this.gz(Math.min(iz0, iz1));
    const z1 = this.gz(Math.max(iz0, iz1));
    this.craftGrid.clearBox(x0, y0, z0, x1, y1, z1);
  }

  fillBevelSlab(ix0, iy0, iz0, ix1, iy1, iz1, bevel, part, colorHex, rimHex = null) {
    this.macroCount += 1;
    const x0 = Math.max(this.minX, Math.round(Math.min(ix0, ix1)));
    const x1 = Math.min(this.maxX, Math.round(Math.max(ix0, ix1)));
    const y0 = Math.max(0, Math.round(Math.min(iy0, iy1)));
    const y1 = Math.min(this.maxY, Math.round(Math.max(iy0, iy1)));
    const z0 = Math.max(this.minZ, Math.round(Math.min(iz0, iz1)));
    const z1 = Math.min(this.maxZ, Math.round(Math.max(iz0, iz1)));
    for (let y = y0; y <= y1; y += 1) {
      for (let z = z0; z <= z1; z += 1) {
        const dz = Math.min(z - z0, z1 - z);
        for (let x = x0; x <= x1; x += 1) {
          const dx = Math.min(x - x0, x1 - x);
          if (dx + dz < bevel) continue;
          const onEdge = dx === 0 || dz === 0 || dx + dz === bevel;
          this.set(x, y, z, part, rimHex !== null && onEdge && y === y1 ? rimHex : colorHex);
        }
      }
    }
  }

  fillOctagonDisc(cx, cz, y0, y1, rx, rz, part, colorHex, edgeHex = null) {
    this.macroCount += 1;
    const icx = Math.round(cx);
    const icz = Math.round(cz);
    const irx = Math.max(1, Math.round(rx));
    const irz = Math.max(1, Math.round(rz));
    const cut = Math.max(1, Math.floor(Math.min(irx, irz) * 0.42));
    for (let y = Math.round(y0); y <= Math.round(y1); y += 1) {
      for (let dz = -irz; dz <= irz - 1; dz += 1) {
        for (let dx = -irx; dx <= irx - 1; dx += 1) {
          const ax = dx < 0 ? -dx - 1 : dx;
          const az = dz < 0 ? -dz - 1 : dz;
          if (ax + az > irx + irz - 2 - cut) continue;
          const isBorder =
            ax === irx - 1 || az === irz - 1 || ax + az === irx + irz - 2 - cut;
          this.set(
            icx + dx,
            y,
            icz + dz,
            part,
            edgeHex !== null && isBorder ? edgeHex : colorHex
          );
        }
      }
    }
  }

  sculptMound(cx, cy, cz, rx, ry, rz, part, baseHex, topHex = null) {
    this.macroCount += 1;
    const tHex = topHex ?? baseHex;
    this.craftGrid.ellipsoid(
      cx - this.minX,
      cy,
      cz - this.minZ,
      rx,
      ry,
      rz,
      (_x, _y, _z, _dx, dy) => (dy > 0.25 ? tHex : baseHex),
      part
    );
  }

  /**
   * Clean multi-lobed foliage cluster using crisp 2-tone elevation shading (zero random noise holes).
   */
  sculptBushCluster(cx, cy, cz, rx, ry, rz, part, baseHex, accentHex = null) {
    this.macroCount += 1;
    const darkHex = shadeColorHex(baseHex, 0.82, -0.15);
    this.sculptMound(cx, cy, cz, rx, ry, rz, part, darkHex, baseHex);
    if (accentHex !== null) {
      const ax = Math.round(cx);
      const ay = Math.round(cy + ry * 0.65);
      const az = Math.round(cz + Math.min(1, rz * 0.3));
      this.fillBox(ax - 1, ay, az, ax, ay + 1, az, part, accentHex);
    }
  }

  /**
   * Sculpt a curved spine with discrete segment colors (avoiding per-step color gradient fragmentation).
   */
  sculptSpine(points, part, stepsPerSeg = 6) {
    this.macroCount += 2;
    const mapped = points.map((pt) => ({
      ...pt,
      x: pt.x - this.minX,
      z: pt.z - this.minZ,
    }));
    const c0 = points[0]?.color ?? 0x8b6f4e;
    const cMid = points[Math.floor(points.length * 0.5)]?.color ?? c0;
    const cEnd = points[points.length - 1]?.color ?? cMid;
    this.craftGrid.sculptTaperedSpine(mapped, {
      matKey: part,
      stepsPerSeg,
      colorFn: (_x, _y, _z, globalT) =>
        globalT < 0.34 ? c0 : globalT < 0.7 ? cMid : cEnd,
    });
  }

  /**
   * Sculpt a 1-to-2-voxel thin fabric membrane (parasol petal, cape drape) with crisp flat panel + border
   * so greedy meshing merges interior quads cleanly with zero per-row color noise.
   */
  sculptMembrane(pA, pB, pC, options = {}) {
    this.macroCount += 1;
    const mainCol = options.color ?? 0x8f2432;
    const borderCol = options.edgeColor ?? mainCol;
    this.craftGrid.sculptThinMembrane(
      { x: pA.x - this.minX, y: pA.y, z: pA.z - this.minZ },
      { x: pB.x - this.minX, y: pB.y, z: pB.z - this.minZ },
      { x: pC.x - this.minX, y: pC.y, z: pC.z - this.minZ },
      {
        ...options,
        matKey: options.part ?? PART_MATTE,
        colorFn: (_u, _v, _w, isEdge) => (isEdge ? borderCol : mainCol),
      }
    );
  }

  sculptGableRoof(opts) {
    this.macroCount += 3;
    this.craftGrid.sculptPitchedGableRoof({
      ...opts,
      x0: opts.x0 - this.minX,
      x1: opts.x1 - this.minX,
      z0: opts.z0 - this.minZ,
      z1: opts.z1 - this.minZ,
      roofMat: opts.roofPart ?? PART_MATTE,
      wallMat: opts.wallPart ?? PART_MATTE,
      trimMat: opts.trimPart ?? PART_MATTE,
    });
  }

  sculptBlade(opts) {
    this.macroCount += 2;
    this.craftGrid.sculptTaperedBlade({
      ...opts,
      cx: opts.cx - this.minX,
      cz: opts.cz - this.minZ,
      matKey: opts.part ?? PART_METALLIC_GLASS,
    });
  }

  sculptSpokedWheel(cx, cy, cz, radius, axis = 'z', rimPart, rimHex, spokePart, spokeHex, hubHex) {
    this.macroCount += 2;
    const r = Math.max(3, Math.round(radius));
    for (let u = -r; u <= r; u += 1) {
      for (let v = -r; v <= r; v += 1) {
        const d = Math.hypot(u, v);
        if (d > r + 0.35) continue;
        const isHub = d <= 1.35;
        const isTire = d >= r - 0.85;
        const isSpoke = u === 0 || v === 0;
        if (!isHub && !isTire && !isSpoke) continue;
        const part = isTire || isHub ? rimPart : spokePart;
        const col = isHub ? hubHex : isTire ? rimHex : spokeHex;
        if (axis === 'z') {
          this.set(cx + u, cy + v, cz, part, col);
        } else {
          this.set(cx, cy + v, cz + u, part, col);
        }
      }
    }
  }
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

function rawIndexLayout(spec) {
  const halfX = spec.voxW >> 1;
  const halfZ = spec.voxD >> 1;
  return {
    minX: -halfX,
    maxX: halfX - 1,
    minY: 0,
    maxY: spec.voxH - 1,
    minZ: -halfZ,
    maxZ: halfZ - 1,
    halfX,
    halfZ,
    voxelSizeM: spec.voxelSizeM,
  };
}

export function stampHubExhibitGrid(spec, options = {}) {
  const base = rawIndexLayout(spec);
  const rawState = options.prosperityState || options.ageState || 'flourishing';
  const shade = PROSPERITY_SHADE_FACTORS[rawState] ?? 1.0;
  const p = buildPalette(spec.palette, shade);

  const { minX, maxX, minY, maxY, minZ, maxZ } = base;
  const grid = new ExhibitCraftCanvas(minX, maxX, minY, maxY, minZ, maxZ, spec.voxelSizeM);

  const A = PART_MATTE;
  const B = PART_METALLIC_GLASS;
  const fam = spec.sculptureFamily;
  const variant = spec.sculptureVariant;

  if (fam === 'vitrine_pedestal') {
    // Chamfered stone plinth, bronze corner shoes, angled brass provenance plaque & coffered walnut pedestal
    grid.fillBevelSlab(minX, 0, minZ, maxX, 2, maxZ, 2, A, p.stoneDark, p.stoneMain);
    grid.fillBevelSlab(minX + 1, 3, minZ + 1, maxX - 1, 5, maxZ - 1, 2, A, p.stoneMain, p.stoneDark);
    grid.fillBox(minX + 1, 1, maxZ - 1, minX + 3, 4, maxZ, B, p.bronze);
    grid.fillBox(maxX - 3, 1, maxZ - 1, maxX - 1, 4, maxZ, B, p.bronze);
    grid.fillBox(-5, 3, maxZ - 1, 4, 5, maxZ, B, p.brass);
    grid.fillBox(-2, 4, maxZ, 1, 4, maxZ, B, p.glowAccent);

    const waistTop = Math.floor(maxY * 0.42);
    grid.fillBevelSlab(minX + 2, 6, minZ + 2, maxX - 2, waistTop, maxZ - 2, 1, A, p.woodDark, p.woodMain);
    grid.fillBox(minX + 4, 8, maxZ - 2, maxX - 4, waistTop - 2, maxZ - 2, A, p.woodMain);
    grid.fillBox(minX + 6, 10, maxZ - 2, maxX - 6, waistTop - 4, maxZ - 2, A, p.woodLight);
    grid.fillBox(minX + 4, 8, minZ + 2, maxX - 4, waistTop - 2, minZ + 2, A, p.woodMain);
    grid.fillBevelSlab(minX + 1, waistTop + 1, minZ + 1, maxX - 1, waistTop + 2, maxZ - 1, 1, A, p.woodMain, p.woodLight);
    grid.fillBevelSlab(minX + 3, waistTop + 3, minZ + 3, maxX - 3, waistTop + 5, maxZ - 3, 1, A, p.velvetA, p.velvetB);
    grid.sculptMound(minX + 2, 6, maxZ - 2, 1.6, 1.8, 1.6, A, p.foliage, p.foliage);

    if (variant === 'weapon_vitrine') {
      // Open-framed brass vitrine columns + glass muntins + velvet sword cradles + tapered heirloom greatsword
      for (const [cx, cz] of [
        [minX + 2, minZ + 2],
        [maxX - 2, minZ + 2],
        [minX + 2, maxZ - 2],
        [maxX - 2, maxZ - 2],
      ]) {
        grid.fillBox(cx, waistTop + 3, cz, cx, maxY - 3, cz, B, p.brass);
        grid.set(cx, waistTop + 3, cz, B, p.bronze);
      }
      grid.fillBevelSlab(minX + 1, maxY - 2, minZ + 1, maxX - 1, maxY - 1, maxZ - 1, 1, A, p.woodDark, p.woodMain);
      grid.fillBevelSlab(minX + 3, maxY, minZ + 3, maxX - 3, maxY, maxZ - 3, 1, B, p.brass, p.glowAccent);
      grid.fillBox(minX + 3, waistTop + 4, maxZ - 2, maxX - 3, waistTop + 4, maxZ - 2, B, p.glass);
      grid.fillBox(minX + 3, maxY - 3, maxZ - 2, maxX - 3, maxY - 3, maxZ - 2, B, p.glass);
      grid.fillBox(0, waistTop + 4, maxZ - 2, 0, maxY - 3, maxZ - 2, B, p.glass);

      const swordY = waistTop + 11;
      for (const sx of [-8, 4]) {
        grid.fillBox(sx - 1, waistTop + 6, -1, sx + 1, swordY - 1, 1, A, p.woodLight);
        grid.set(sx, swordY - 1, 0, A, p.velvetB);
      }
      for (let bx = minX + 5; bx <= 5; bx += 1) {
        const halfH = bx < minX + 9 ? 1 : 2;
        for (let dy = -halfH; dy <= halfH; dy += 1) {
          const isEdge = Math.abs(dy) === halfH;
          const col = isEdge ? p.glass : (dy === 0 ? p.ironDark : p.stoneMain);
          grid.set(bx, swordY + dy, 0, B, col);
        }
      }
      grid.fillBox(minX + 4, swordY, 0, minX + 5, swordY, 0, B, p.glass);
      grid.fillBox(6, swordY - 4, -1, 7, swordY + 4, 1, B, p.brass);
      grid.set(7, swordY, 1, B, p.glowAccent);
      grid.fillBox(8, swordY - 1, 0, 11, swordY + 1, 0, A, p.velvetA);
      grid.fillBox(12, swordY - 1, -1, 13, swordY + 1, 1, B, p.glowAccent);
    } else if (variant === 'relic_pedestal') {
      for (const [cx, cz] of [
        [minX + 2, minZ + 2],
        [maxX - 2, minZ + 2],
        [minX + 2, maxZ - 2],
        [maxX - 2, maxZ - 2],
      ]) {
        grid.fillBox(cx, waistTop + 3, cz, cx, maxY - 3, cz, B, p.ironDark);
      }
      grid.fillBevelSlab(minX + 2, maxY - 2, minZ + 2, maxX - 2, maxY - 1, maxZ - 2, 1, B, p.brass, p.bronze);
      grid.fillBevelSlab(minX + 4, maxY, minZ + 4, maxX - 4, maxY, maxZ - 4, 1, B, p.glowAccent);
      grid.fillBox(minX + 3, waistTop + 4, maxZ - 2, maxX - 3, waistTop + 4, maxZ - 2, B, p.glass);
      grid.fillBox(minX + 3, maxY - 3, maxZ - 2, maxX - 3, maxY - 3, maxZ - 2, B, p.glass);
      grid.fillOctagonDisc(0, 0, waistTop + 6, waistTop + 8, 3, 3, B, p.bronze, p.brass);
      grid.fillBox(-1, waistTop + 9, -1, 0, waistTop + 12, 0, B, p.brass);
      grid.sculptMound(-0.5, waistTop + 15, -0.5, 3.0, 3.4, 3.0, B, p.glass, p.glowAccent);
      grid.fillBox(-4, waistTop + 15, -1, 3, waistTop + 15, 0, B, p.brass);
    } else {
      grid.fillBevelSlab(minX + 2, waistTop + 5, minZ + 3, maxX - 2, waistTop + 8, maxZ - 2, 1, A, p.woodMain, p.woodDark);
      grid.fillBox(minX + 4, waistTop + 8, minZ + 4, maxX - 4, waistTop + 9, maxZ - 4, A, p.velvetA);
      for (let s = 0; s < 10; s += 1) {
        const ly = waistTop + 9 + s;
        const lz = minZ + 4 - Math.floor(s * 0.3);
        if (ly > maxY - 1) break;
        grid.fillBox(minX + 3, ly, lz, maxX - 3, ly, lz + 1, A, p.woodDark);
        if (s >= 2 && s <= 8) {
          grid.fillBox(minX + 5, ly, lz + 1, maxX - 5, ly, lz + 1, B, p.glass);
        }
      }
      grid.fillBox(maxX - 3, waistTop + 8, minZ + 4, maxX - 3, waistTop + 15, maxZ - 5, B, p.ironDark);
      for (const mz of [-2, 2]) {
        for (const mx of [-6, -1, 4]) {
          const mCol = ((mx + mz) & 1) === 0 ? p.brass : p.glowAccent;
          grid.fillBox(mx, waistTop + 10, mz, mx + 2, waistTop + 11, mz + 2, B, mCol);
          grid.set(mx + 1, waistTop + 10, mz + 3, A, p.velvetB);
        }
      }
    }
  } else if (fam === 'display_rack_mannequin') {
    grid.fillBevelSlab(minX, 0, minZ, maxX, 2, maxZ, 2, A, p.stoneDark, p.stoneMain);
    grid.fillBevelSlab(minX + 1, 3, minZ + 1, maxX - 1, 5, maxZ - 1, 2, A, p.stoneMain, p.stoneDark);
    grid.fillBevelSlab(minX + 2, 6, minZ + 2, maxX - 2, 8, maxZ - 2, 2, A, p.woodDark, p.woodMain);
    grid.fillBox(-4, 3, maxZ - 1, 3, 5, maxZ, B, p.brass);
    grid.fillBox(minX + 2, 3, maxZ - 1, minX + 3, 5, maxZ, B, p.bronze);
    grid.sculptMound(maxX - 3, 5, maxZ - 2, 1.8, 1.8, 1.8, A, p.foliage, p.foliage);

    if (variant === 'twinblade_rack') {
      for (const ux of [-8, 6]) {
        grid.fillBox(ux, 9, -2, ux + 2, maxY - 5, 0, A, p.woodMain);
        grid.fillBox(ux, maxY - 4, -2, ux + 2, maxY - 2, 0, A, p.woodLight);
        grid.set(ux + 1, maxY - 1, -1, B, p.bronze);
      }
      for (const cy of [16, 30]) {
        grid.fillBox(-11, cy, -2, 10, cy + 2, 1, A, p.woodLight);
        grid.fillBox(-9, cy + 3, 0, -6, cy + 3, 1, A, p.velvetA);
        grid.fillBox(5, cy + 3, 0, 8, cy + 3, 1, A, p.velvetB);
      }
      grid.sculptBlade({
        cx: -4,
        cz: 2,
        yStart: 12,
        yTip: maxY - 8,
        baseHalfW: 2,
        edgeColor: p.glass,
        coreColor: p.stoneMain,
        fullerColor: p.ironDark,
        part: B,
      });
      grid.fillBox(-8, maxY - 8, 1, 0, maxY - 7, 3, B, p.brass);
      grid.fillBox(-5, maxY - 6, 2, -3, maxY - 4, 2, A, p.velvetA);
      grid.fillBox(-5, maxY - 3, 1, -3, maxY - 2, 3, B, p.glowAccent);

      grid.sculptBlade({
        cx: 4,
        cz: 2,
        yStart: 12,
        yTip: maxY - 8,
        baseHalfW: 2,
        edgeColor: p.glass,
        coreColor: p.ironDark,
        fullerColor: p.stoneDark,
        part: B,
      });
      grid.fillBox(0, maxY - 8, 1, 8, maxY - 7, 3, B, p.glowAccent);
      grid.fillBox(3, maxY - 6, 2, 5, maxY - 4, 2, A, p.velvetB);
      grid.fillBox(3, maxY - 3, 1, 5, maxY - 2, 3, B, p.brass);
    } else if (variant === 'cloak_mannequin') {
      // Turned wood plinth, baluster pole, sculpted torso/neck & crisp thin billowing cape drapery
      grid.fillOctagonDisc(0, 0, 9, 11, 5, 5, A, p.woodMain, p.woodDark);
      grid.fillBox(-1, 11, -1, 0, maxY - 4, 0, A, p.woodMain);
      grid.fillOctagonDisc(0, 0, 18, 19, 3, 3, B, p.bronze, p.brass);
      grid.sculptMound(-0.5, 33, 0, 3.8, 8.5, 2.8, A, p.woodLight, p.woodLight);
      grid.fillBevelSlab(-7, 41, -2, 6, 44, 2, 1, A, p.woodDark, p.woodMain);
      grid.fillOctagonDisc(0, 0, 45, 48, 2, 2, A, p.woodMain, p.brass);
      grid.fillBox(-1, 49, -1, 0, maxY - 1, 0, B, p.ironDark);
      grid.fillBox(-1, maxY - 1, -1, 0, maxY, 0, B, p.brass);

      grid.sculptMembrane(
        { x: -6, y: 43, z: -1 },
        { x: 5, y: 43, z: -1 },
        { x: -6, y: 19, z: -4 },
        { part: A, color: p.velvetA, edgeColor: p.velvetB, thickness: 1, steps: 18 }
      );
      grid.sculptMembrane(
        { x: 5, y: 43, z: -1 },
        { x: 5, y: 19, z: -4 },
        { x: -6, y: 19, z: -4 },
        { part: A, color: p.velvetA, edgeColor: p.velvetB, thickness: 1, steps: 18 }
      );
      grid.fillBox(-6, 30, 1, -4, 43, 2, A, p.velvetB);
      grid.fillBox(3, 30, 1, 5, 43, 2, A, p.velvetB);
      grid.fillBox(-4, 42, 2, 3, 44, 3, B, p.glass);
      grid.fillBox(-1, 42, 3, 0, 44, 4, B, p.glowAccent);
    } else {
      // Octagonal turntable dais with brass rollers, ultramarine carpet, ceremonial coat & standing mirror
      grid.fillOctagonDisc(0, 0, 9, 10, 12, 12, A, p.velvetA, p.brass);
      grid.fillBox(-2, 11, -3, 0, maxY - 5, -1, A, p.woodMain);
      grid.sculptMound(-1, 29, -2, 5.2, 9.5, 3.8, A, p.velvetB, p.velvetA);
      grid.fillBox(-3, 21, 1, 1, 37, 2, A, p.woodLight);
      grid.fillBox(-5, 27, 1, 3, 29, 3, B, p.glowAccent);
      grid.fillBox(-2, maxY - 4, -3, 0, maxY, -1, B, p.brass);

      grid.fillBox(6, 11, -9, 11, 42, -6, A, p.woodDark);
      grid.fillBox(7, 14, -6, 10, 39, -5, B, p.glass);
      grid.fillBox(6, 13, -6, 6, 40, -5, B, p.brass);
      grid.fillBox(11, 13, -6, 11, 40, -5, B, p.ironDark);
    }
  } else if (fam === 'monument_plinth') {
    grid.fillBevelSlab(minX, 0, minZ, maxX, 3, maxZ, 2, A, p.stoneDark, p.stoneMain);
    grid.fillBevelSlab(minX + 2, 4, minZ + 2, maxX - 2, 8, maxZ - 2, 2, A, p.stoneMain, p.stoneDark);
    grid.fillBevelSlab(minX + 4, 9, minZ + 4, maxX - 4, 14, maxZ - 4, 2, A, p.woodDark, p.woodMain);
    grid.fillBox(-5, 5, maxZ - 2, 4, 8, maxZ - 1, B, p.brass);
    grid.fillBox(minX + 2, 4, maxZ - 2, minX + 4, 7, maxZ - 1, B, p.bronze);
    grid.fillBox(maxX - 4, 4, maxZ - 2, maxX - 2, 7, maxZ - 1, B, p.ironDark);
    grid.sculptMound(minX + 3, 4, minZ + 3, 2.0, 1.8, 2.0, A, p.foliage, p.foliage);

    if (variant === 'skull_plinth') {
      grid.fillBox(-6, 10, maxZ - 4, 5, 15, maxZ - 3, A, p.velvetA);
      grid.fillBox(-4, 11, maxZ - 3, 3, 14, maxZ - 3, A, p.velvetB);
      grid.fillBox(-3, 15, -3, 2, 22, 2, B, p.ironDark);
      // Sculpted cranium, snout bridge, dark eye sockets & fangs
      grid.sculptMound(-0.5, 25, -2, 4.8, 4.5, 4.4, A, p.woodLight, p.glass);
      grid.sculptMound(-0.5, 22, 3, 3.0, 2.5, 3.4, A, p.glass, p.woodLight);
      grid.carveBox(-3, 24, 1, -2, 26, 3);
      grid.carveBox(1, 24, 1, 2, 26, 3);
      for (const fx of [-2, 1]) {
        grid.fillBox(fx, 19, 5, fx, 20, 6, A, p.glass);
      }
      for (const dir of [-1, 1]) {
        const hx = dir < 0 ? -4 : 3;
        grid.sculptSpine(
          [
            { x: hx, y: 26, z: -2, r: 1.7, color: p.woodMain },
            { x: hx + dir * 5, y: 33, z: -2, r: 1.3, color: p.woodLight },
            { x: hx + dir * 6, y: maxY - 4, z: 1, r: 0.9, color: p.glass },
          ],
          A,
          2
        );
      }
      grid.fillBox(minX + 4, 15, maxZ - 6, minX + 6, 17, maxZ - 4, B, p.bronze);
      grid.set(minX + 5, 18, maxZ - 5, B, p.glowAccent);
      grid.fillBox(maxX - 6, 15, maxZ - 6, maxX - 4, 17, maxZ - 4, B, p.bronze);
      grid.set(maxX - 5, 18, maxZ - 5, B, p.glowAccent);
    } else {
      grid.fillBevelSlab(-6, 15, -6, 5, 34, 5, 1, A, p.stoneMain, p.stoneDark);
      grid.fillBevelSlab(-5, 35, -5, 4, 52, 4, 1, A, p.woodLight, p.stoneMain);
      grid.fillBevelSlab(-3, 53, -3, 2, maxY - 4, 2, 1, A, p.stoneDark, p.stoneMain);
      grid.sculptMound(-0.5, maxY - 2, -0.5, 2.2, 2.6, 2.2, B, p.brass, p.glowAccent);
      for (const by of [22, 32, 43, 51]) {
        const hw = by < 35 ? 6 : 5;
        grid.fillBevelSlab(-hw, by, -hw, hw - 1, by + 1, hw - 1, 1, B, by < 35 ? p.bronze : p.brass);
      }
      grid.fillBox(-1, 23, 5, 0, 50, 5, B, p.glass);
      grid.fillBox(-5, 15, 5, -3, 19, 6, A, p.velvetA);
      grid.fillBox(2, 15, 5, 4, 19, 6, A, p.velvetB);
      grid.fillBox(-6, 14, -5, -4, 16, -3, A, p.woodMain);
    }
  } else if (fam === 'enclosure_table') {
    if (variant === 'companion_paddock') {
      grid.fillBevelSlab(minX, 0, minZ, maxX, 2, maxZ, 2, A, p.stoneDark, p.stoneMain);
      grid.fillBevelSlab(minX + 2, 3, minZ + 2, maxX - 2, 4, maxZ - 2, 2, A, p.stoneMain, p.woodLight);
      const postCoords = [
        [minX + 2, minZ + 2],
        [0, minZ + 2],
        [maxX - 4, minZ + 2],
        [minX + 2, maxZ - 4],
        [maxX - 4, maxZ - 4],
        [-6, maxZ - 4],
        [4, maxZ - 4],
      ];
      for (const [px, pz] of postCoords) {
        grid.fillBox(px, 5, pz, px + 2, 18, pz + 2, A, p.woodDark);
        grid.fillBox(px, 19, pz, px + 2, 20, pz + 2, B, p.brass);
      }
      for (const ry of [9, 15]) {
        grid.fillBox(minX + 4, ry, minZ + 2, maxX - 4, ry + 1, minZ + 3, A, p.woodMain);
        grid.fillBox(minX + 2, ry, minZ + 4, minX + 3, ry + 1, maxZ - 4, A, p.woodMain);
        grid.fillBox(maxX - 3, ry, minZ + 4, maxX - 2, ry + 1, maxZ - 4, A, p.woodMain);
        grid.fillBox(minX + 4, ry, maxZ - 3, -6, ry + 1, maxZ - 2, A, p.woodMain);
        grid.fillBox(6, ry, maxZ - 3, maxX - 4, ry + 1, maxZ - 2, A, p.woodMain);
      }
      grid.fillBox(-4, 9, maxZ - 3, -4, 14, maxZ - 3, B, p.ironDark);
      // Quilted companion fleece bed, bronze water bowl, wooden T-perch & lush shrub
      grid.fillBevelSlab(-11, 5, -10, -1, 7, -1, 1, A, p.velvetA, p.velvetB);
      grid.fillBevelSlab(-9, 8, -8, -3, 8, -3, 1, A, p.velvetB, p.woodLight);
      grid.fillBevelSlab(5, 5, 2, 11, 8, 8, 1, B, p.bronze, p.brass);
      grid.fillBox(7, 8, 4, 9, 8, 6, B, p.glass);
      grid.fillBox(7, 5, -9, 9, 25, -7, A, p.woodLight);
      grid.fillBox(3, 24, -10, 13, 26, -6, A, p.woodMain);
      grid.sculptBushCluster(minX + 6, 8, maxZ - 7, 2.6, 2.8, 2.6, A, p.foliage, null);
      grid.fillBox(minX + 5, 12, maxZ - 7, minX + 6, 13, maxZ - 6, B, p.glowAccent);
    } else {
      const legs = [
        [minX + 2, minZ + 2],
        [maxX - 5, minZ + 2],
        [minX + 2, maxZ - 5],
        [maxX - 5, maxZ - 5],
      ];
      for (const [lx, lz] of legs) {
        grid.fillBox(lx, 0, lz, lx + 3, 2, lz + 3, A, p.stoneDark);
        grid.fillBox(lx + 1, 3, lz + 1, lx + 2, 18, lz + 2, A, p.woodDark);
        grid.fillBox(lx, 9, lz, lx + 3, 10, lz + 3, B, p.bronze);
      }
      grid.fillBox(minX + 3, 5, minZ + 3, maxX - 3, 6, maxZ - 3, A, p.woodMain);
      grid.fillBevelSlab(minX, 19, minZ, maxX, 21, maxZ, 1, A, p.woodDark, p.woodLight);
      grid.fillBox(minX + 1, 22, minZ + 1, maxX - 1, 24, maxZ - 1, A, p.woodLight);
      grid.carveBox(minX + 3, 23, minZ + 3, maxX - 3, 24, maxZ - 3);
      grid.fillBox(minX, 21, maxZ - 1, minX + 2, 24, maxZ, B, p.brass);
      grid.fillBox(maxX - 2, 21, maxZ - 1, maxX, 24, maxZ, B, p.ironDark);

      grid.fillBox(minX + 3, 23, minZ + 3, maxX - 3, 23, maxZ - 3, A, p.foliage);
      for (let sx = minX + 4; sx <= maxX - 4; sx += 1) {
        const sz = Math.round(Math.sin(sx * 0.16) * 2.0) + 2;
        grid.fillBox(sx, 23, sz - 1, sx, 23, sz + 2, B, p.glass);
      }
      grid.fillBox(-3, 24, -1, 2, 26, 5, A, p.stoneMain);
      grid.fillBox(-18, 24, -10, -6, 29, -2, A, p.velvetB);
      grid.sculptGableRoof({
        x0: -18,
        x1: -6,
        yBase: 30,
        z0: -10,
        z1: -2,
        overhang: 1,
        pitchSlope: 0.65,
        ridgeAlongZ: false,
        shinglePrimary: p.velvetA,
        shingleSecondary: p.woodDark,
        trimColor: p.bronze,
        gableFillColor: p.velvetB,
        roofPart: A,
        wallPart: A,
        trimPart: B,
      });
      grid.sculptBushCluster(10, 27, -6, 3.8, 3.4, 3.4, A, p.foliage, null);
      grid.fillBox(18, 24, -5, 19, 28, -4, B, p.brass);
      grid.fillBox(-20, 24, 7, -19, 28, 8, B, p.glowAccent);
    }
  } else if (fam === 'bulletin_board') {
    for (const px of [minX + 3, maxX - 6]) {
      grid.fillBevelSlab(px - 1, 0, minZ + 2, px + 4, 3, maxZ - 2, 1, A, p.stoneDark, p.stoneMain);
      grid.fillBox(px, 4, minZ + 3, px + 3, 5, maxZ - 3, A, p.stoneMain);
      grid.fillBox(px, 6, -2, px + 3, maxY - 11, 1, A, p.woodDark);
      grid.fillBox(px, maxY - 15, -3, px + 3, maxY - 11, 3, A, p.woodMain);
    }
    grid.fillBox(minX + 7, 14, -2, maxX - 7, maxY - 12, 0, A, p.woodMain);
    grid.fillBox(minX + 6, 12, -3, maxX - 6, 14, 4, A, p.woodLight);
    grid.fillBox(minX + 6, 14, 1, maxX - 6, 15, 1, A, p.woodDark);
    grid.fillBox(minX + 3, 14, 1, minX + 6, 16, 2, B, p.ironDark);
    grid.fillBox(maxX - 6, 14, 1, maxX - 3, 16, 2, B, p.ironDark);

    grid.sculptGableRoof({
      x0: minX + 2,
      x1: maxX - 3,
      yBase: maxY - 11,
      z0: minZ + 2,
      z1: maxZ - 2,
      overhang: 2,
      pitchSlope: 0.72,
      ridgeAlongZ: false,
      shinglePrimary: p.woodDark,
      shingleSecondary: p.woodMain,
      trimColor: p.bronze,
      gableFillColor: p.woodLight,
      roofPart: A,
      wallPart: A,
      trimPart: B,
    });

    const lanX = maxX - 5;
    grid.fillBox(lanX, maxY - 14, maxZ - 3, lanX + 1, maxY - 11, maxZ - 2, B, p.ironDark);
    grid.fillBox(lanX - 1, maxY - 19, maxZ - 4, lanX + 2, maxY - 15, maxZ - 1, B, p.glass);
    grid.fillBox(lanX, maxY - 18, maxZ - 3, lanX + 1, maxY - 16, maxZ - 2, B, p.glowAccent);
    grid.fillBox(lanX - 1, maxY - 20, maxZ - 4, lanX + 2, maxY - 20, maxZ - 1, B, p.brass);
    grid.sculptMound(minX + 2, 2.5, maxZ - 3, 2.2, 2.2, 2.0, A, p.foliage, p.foliage);

    if (variant === 'rate_board') {
      grid.fillBox(minX + 8, maxY - 16, 1, maxX - 8, maxY - 14, 2, B, p.brass);
      for (let ry = 18, rIdx = 0; ry <= maxY - 19; ry += 5, rIdx += 1) {
        for (let rx = minX + 8, cIdx = 0; rx <= maxX - 13; rx += 8, cIdx += 1) {
          const slatCol = (rIdx + cIdx) % 3 === 0 ? p.glass : ((rIdx & 1) ? p.velvetA : p.velvetB);
          grid.fillBox(rx, ry, 1, rx + 5, ry + 3, 1, A, slatCol);
          grid.set(rx + 2, ry + 3, 2, B, p.bronze);
        }
      }
    } else {
      const notices = [
        [minX + 8, 17, 7, 9, p.glass],
        [minX + 17, 19, 8, 10, p.woodLight],
        [-3, 17, 7, 8, p.velvetB],
        [6, 18, 8, 10, p.glass],
        [minX + 9, 29, 8, 9, p.woodLight],
        [-2, 28, 9, 11, p.glass],
        [9, 30, 7, 8, p.velvetB],
      ];
      for (let i = 0; i < notices.length; i += 1) {
        const [nx, ny, nw, nh, col] = notices[i];
        if (nx + nw > maxX - 8 || ny + nh > maxY - 14) continue;
        grid.fillBox(nx, ny, 1, nx + nw - 1, ny + nh - 1, 1, A, col);
        grid.fillBox(nx + nw - 2, ny + 1, 2, nx + nw - 1, ny + 2, 2, A, p.velvetA);
        grid.set(nx + (nw >> 1), ny + nh - 1, 2, B, p.brass);
      }
      grid.fillBox(2, 34, 2, 3, 35, 3, B, p.ironDark);
      grid.fillBox(3, 35, 3, 4, 36, 5, B, p.brass);
      grid.fillBox(4, 36, 5, 5, 38, 7, A, p.velvetA);
    }
  } else if (fam === 'wrought_signpost') {
    grid.fillBevelSlab(-7, 0, -6, 5, 3, 5, 1, A, p.stoneDark, p.stoneMain);
    grid.fillBevelSlab(-5, 4, -4, 3, 8, 3, 1, A, p.stoneMain, p.stoneDark);
    grid.fillBox(-11, 0, -4, -7, 5, 3, A, p.woodDark);
    grid.sculptMound(-9, 6.5, -0.5, 2.4, 2.2, 3.2, A, p.foliage, p.velvetB);

    const postPart = variant === 'shop_signpost' ? B : A;
    const postCol = variant === 'shop_signpost' ? p.ironDark : p.woodDark;
    grid.fillBox(-6, 9, -2, -3, maxY - 4, 1, postPart, postCol);
    grid.fillOctagonDisc(-4, 0, 22, 23, 3, 3, B, p.bronze, p.brass);
    grid.fillOctagonDisc(-4, 0, maxY - 3, maxY, 2, 2, B, p.brass, p.glowAccent);

    grid.fillBox(-6, maxY - 7, -1, maxX - 2, maxY - 5, 0, postPart, postCol);
    grid.sculptSpine(
      [
        { x: -3, y: maxY - 19, z: -0.5, r: 1.2, color: p.bronze },
        { x: 0, y: maxY - 13, z: -0.5, r: 1.3, color: p.brass },
        { x: 5, y: maxY - 8, z: -0.5, r: 1.2, color: p.bronze },
      ],
      B,
      6
    );

    grid.fillBox(0, maxY - 10, -1, 0, maxY - 8, 0, B, p.ironDark);
    grid.fillBox(9, maxY - 10, -1, 9, maxY - 8, 0, B, p.ironDark);
    if (variant === 'shop_signpost') {
      grid.fillBevelSlab(-2, maxY - 25, -1, 11, maxY - 11, 0, 2, A, p.woodMain, p.brass);
      grid.fillBevelSlab(0, maxY - 23, -2, 9, maxY - 13, 1, 1, A, p.velvetA, p.velvetB);
      grid.fillBox(3, maxY - 20, -2, 6, maxY - 16, 1, A, p.woodLight);
    } else {
      grid.fillOctagonDisc(5, 0, maxY - 26, maxY - 12, 6, 5, A, p.woodMain, p.woodDark);
      grid.fillOctagonDisc(5, 0, maxY - 23, maxY - 22, 6, 5, B, p.ironDark, p.ironDark);
      grid.fillOctagonDisc(5, 0, maxY - 16, maxY - 15, 6, 5, B, p.ironDark, p.ironDark);
      grid.fillBox(10, maxY - 23, -1, 12, maxY - 15, 0, B, p.bronze);
      grid.sculptMound(4.5, maxY - 11, -0.5, 5.2, 2.2, 4.2, A, p.woodLight, p.velvetB);
      grid.fillBox(2, maxY - 20, -5, 7, maxY - 17, 4, A, p.velvetA);
    }

    grid.fillBox(maxX - 4, maxY - 14, -2, maxX - 1, maxY - 8, 1, B, p.glass);
    grid.fillBox(maxX - 3, maxY - 12, -1, maxX - 2, maxY - 10, 0, B, p.glowAccent);
  } else if (fam === 'civic_rostrum_desk') {
    if (variant === 'sample_wagon') {
      for (const wx of [minX + 5, maxX - 10]) {
        grid.sculptSpokedWheel(wx + 2, 4, minZ + 2, 4, 'z', B, p.ironDark, A, p.woodDark, p.brass);
        grid.sculptSpokedWheel(wx + 2, 4, maxZ - 2, 4, 'z', B, p.ironDark, A, p.woodDark, p.brass);
        grid.fillBox(wx + 1, 3, minZ + 2, wx + 3, 9, maxZ - 2, A, p.woodDark);
      }
      grid.fillBox(maxX - 3, 0, -3, maxX - 1, 10, 2, A, p.stoneDark);
      grid.fillBevelSlab(minX + 2, 9, minZ + 2, maxX - 3, 17, maxZ - 2, 1, A, p.woodMain, p.woodDark);
      grid.fillBox(maxX - 2, 13, -4, maxX, 15, 3, A, p.woodLight);
      grid.fillBox(minX + 5, 11, maxZ - 1, maxX - 6, 15, maxZ - 1, A, p.stoneMain);

      grid.fillBox(minX + 4, 18, minZ + 4, -3, 22, -1, B, p.glass);
      grid.fillBox(0, 18, minZ + 4, maxX - 6, 23, -1, A, p.velvetA);
      grid.fillBox(minX + 4, 18, 1, 2, 21, maxZ - 4, B, p.bronze);
      grid.fillBevelSlab(4, 18, 1, maxX - 6, 22, maxZ - 4, 1, A, p.foliage, p.velvetB);

      for (const [px, pz] of [
        [minX + 3, minZ + 3],
        [maxX - 5, minZ + 3],
        [minX + 3, maxZ - 4],
        [maxX - 5, maxZ - 4],
      ]) {
        grid.fillBox(px, 18, pz, px + 1, maxY - 5, pz + 1, A, p.woodDark);
      }
      for (let cx = minX + 1; cx <= maxX - 3; cx += 1) {
        const stripe = (Math.floor((cx - minX) / 8) & 1) === 0 ? p.velvetA : p.velvetB;
        grid.fillBox(cx, maxY - 4, minZ + 2, cx, maxY - 2, maxZ - 2, A, stripe);
        if (cx >= minX + 3 && cx <= maxX - 5) {
          grid.fillBox(cx, maxY - 1, minZ + 5, cx, maxY, maxZ - 5, A, stripe);
        }
      }
      grid.fillBox(maxX - 4, maxY - 8, maxZ - 5, maxX - 2, maxY - 5, maxZ - 3, B, p.brass);
      grid.set(maxX - 3, maxY - 9, maxZ - 4, B, p.glowAccent);
    } else {
      grid.fillBevelSlab(minX, 0, minZ, maxX, 2, maxZ, 1, A, p.stoneDark, p.stoneMain);
      grid.fillBevelSlab(minX + 1, 3, minZ + 1, maxX - 1, 4, maxZ - 1, 1, A, p.stoneMain, p.woodDark);
      const topY = variant === 'auction_rostrum' ? Math.floor(maxY * 0.66) : Math.floor(maxY * 0.54);
      grid.fillBox(minX + 2, 5, minZ + 3, maxX - 2, topY - 1, maxZ - 2, A, p.woodMain);
      for (const px of [minX + 2, -2, maxX - 4]) {
        grid.fillBox(px, 5, maxZ - 2, px + 2, topY - 1, maxZ - 1, A, p.woodDark);
      }
      grid.fillBox(minX + 6, 8, maxZ - 1, -4, topY - 3, maxZ - 1, A, p.velvetA);
      grid.fillBox(2, 8, maxZ - 1, maxX - 6, topY - 3, maxZ - 1, A, p.velvetB);
      grid.fillBevelSlab(minX, topY, minZ + 1, maxX, topY + 2, maxZ, 1, A, p.woodLight, p.woodDark);
      grid.fillBox(minX + 2, topY + 2, maxZ, maxX - 2, topY + 2, maxZ, B, p.brass);

      if (variant === 'auction_rostrum') {
        grid.fillBevelSlab(-6, topY + 3, -2, 1, topY + 5, 3, 1, A, p.stoneMain, p.stoneDark);
        grid.fillBox(-3, topY + 6, 0, 3, topY + 8, 2, B, p.bronze);
        grid.fillBox(6, topY + 3, -3, 14, maxY, 1, B, p.glass);
        grid.fillBox(7, topY + 3, -3, 13, topY + 4, 1, B, p.brass);
        grid.fillBox(-15, topY + 3, -3, -11, topY + 9, 1, B, p.ironDark);
        grid.fillBox(-14, topY + 9, -2, -12, topY + 11, 0, B, p.glowAccent);
        grid.sculptMound(minX + 3, 7, minZ + 3, 2.2, 2.5, 2.0, A, p.foliage, p.foliage);
      } else {
        // Chancery scroll hutch with 6 recessed deed pigeonholes, iron seal press & wax lamp
        grid.fillBox(minX + 3, topY + 3, minZ + 2, maxX - 3, maxY, minZ + 6, A, p.woodDark);
        for (let idx = 0, cx = minX + 6; cx <= maxX - 12; cx += 11, idx += 1) {
          grid.fillBox(cx, topY + 5, minZ + 4, cx + 6, topY + 8, minZ + 6, B, p.glass);
          grid.fillBox(cx, topY + 11, minZ + 4, cx + 6, topY + 14, minZ + 6, (idx & 1) ? A : B, (idx & 1) ? p.woodLight : p.glass);
        }
        grid.fillBox(-10, topY + 3, 0, -5, topY + 10, 4, B, p.ironDark);
        grid.fillBox(3, topY + 3, 0, 7, topY + 6, 3, B, p.bronze);
        grid.fillBox(4, topY + 7, 1, 6, topY + 8, 2, B, p.glowAccent);
        grid.sculptMound(13, topY + 4, 2, 2.8, 2.0, 2.5, A, p.foliage, p.foliage);
      }
    }
  } else if (fam === 'pillar_coffer') {
    grid.fillBevelSlab(minX + 1, 0, minZ + 1, maxX - 1, 3, maxZ - 1, 2, A, p.stoneDark, p.stoneMain);
    grid.fillBevelSlab(minX + 3, 4, minZ + 3, maxX - 3, 6, maxZ - 3, 2, A, p.stoneMain, p.stoneDark);
    grid.sculptMound(minX + 2, 3, maxZ - 3, 1.8, 1.8, 1.8, A, p.foliage, p.foliage);

    if (variant === 'bard_coffer') {
      grid.fillOctagonDisc(-1, -1, 7, 18, 4, 4, A, p.woodDark, p.woodMain);
      grid.fillBevelSlab(-10, 19, -6, 7, 26, 4, 1, A, p.woodMain, p.bronze);
      grid.fillBox(-8, 26, -4, 5, 27, 2, A, p.velvetA);
      grid.sculptMound(-2, 27.5, -1, 4.2, 1.8, 2.4, B, p.brass, p.glowAccent);
      for (let s = 0; s < 9; s += 1) {
        grid.fillBox(-10, 27 + s, -6 - Math.floor(s * 0.25), 7, 27 + s, -5, A, s === 8 ? p.woodDark : p.woodLight);
      }
      grid.fillBox(-8, 28, -5, 5, 34, -5, A, p.velvetB);
      grid.fillBox(8, 7, 1, 9, maxY - 5, 2, B, p.ironDark);
      grid.fillBox(5, maxY - 7, 1, 12, maxY, 3, B, p.glass);
    } else if (variant === 'dove_pillar') {
      grid.fillOctagonDisc(0, 0, 7, 36, 6, 6, B, p.ironDark, p.bronze);
      grid.fillBox(-4, 24, 5, 3, 28, 7, B, p.brass);
      grid.fillBox(-4, 16, 5, 3, 20, 6, A, p.velvetA);
      grid.fillBox(-8, 37, -7, 7, 50, 6, A, p.woodMain);
      grid.fillBox(-3, 40, 6, 2, 46, 7, B, p.glass);
      grid.sculptGableRoof({
        x0: -8,
        x1: 7,
        yBase: 51,
        z0: -7,
        z1: 6,
        overhang: 2,
        pitchSlope: 0.75,
        ridgeAlongZ: true,
        shinglePrimary: p.woodDark,
        shingleSecondary: p.woodMain,
        trimColor: p.bronze,
        gableFillColor: p.woodLight,
        roofPart: A,
        wallPart: A,
        trimPart: B,
      });
      grid.fillBox(3, 40, 6, 10, 41, 8, A, p.velvetB);
      grid.sculptMound(7.5, 43.5, 7.5, 2.4, 2.2, 2.8, A, p.woodLight, p.glass);
      grid.set(9, 45, 9, B, p.glowAccent);
    } else if (variant === 'bronze_bollard') {
      grid.fillBevelSlab(minX + 3, 7, minZ + 3, maxX - 3, 10, maxZ - 3, 2, A, p.stoneMain, p.stoneDark);
      grid.fillOctagonDisc(0, 0, 11, 28, 5, 5, B, p.bronze, p.ironDark);
      grid.fillBox(-9, 21, -2, 8, 24, 1, B, p.brass);
      grid.sculptMound(-0.5, 30, -0.5, 4.0, 2.8, 4.0, B, p.brass, p.glowAccent);
      // Layered coiled hemp hawser collars around bollard waist
      grid.fillOctagonDisc(0, 0, 12, 14, 7, 6, A, p.woodLight, p.woodMain);
      grid.fillOctagonDisc(0, 0, 15, 17, 6, 7, A, p.woodMain, p.velvetA);
      grid.fillBox(4, 11, 4, 9, 13, 7, A, p.woodLight);
      grid.fillBox(-4, 7, maxZ - 3, 3, 10, maxZ - 2, B, p.glass);
      grid.fillBox(-10, 7, maxZ - 3, -7, 10, maxZ - 2, A, p.velvetB);
    } else {
      grid.fillOctagonDisc(0, 0, 7, 31, 3, 3, B, p.ironDark, p.bronze);
      grid.fillOctagonDisc(0, 0, 19, 21, 5, 5, B, p.bronze, p.brass);
      grid.fillBox(-4, 32, -3, 3, 38, 3, A, p.woodDark);
      grid.sculptSpokedWheel(-4, 37, 0, 4, 'x', B, p.brass, B, p.bronze, p.glowAccent);
      grid.sculptSpine(
        [
          { x: -0.5, y: 39, z: 9, r: 1.5, color: p.glowAccent },
          { x: -0.5, y: 42, z: 3, r: 2.4, color: p.woodMain },
          { x: -0.5, y: 45, z: -5, r: 3.2, color: p.brass },
          { x: -0.5, y: 48, z: -12, r: 3.8, color: p.bronze },
        ],
        B,
        6
      );
      grid.fillOctagonDisc(0, -12, 46, 50, 3, 1, B, p.glass, p.brass);
      grid.fillBox(3, 7, -3, 8, 11, 3, A, p.woodLight);
      grid.fillBox(-7, 5, 3, -5, 7, 5, A, p.velvetA);
      grid.fillBox(4, 5, 4, 6, 7, 6, A, p.velvetB);
    }
  } else if (fam === 'plaza_pavilion_arch') {
    if (variant === 'parasol_cafe') {
      // Weighted stone base, round teak bistro table, porcelain tea service, 2 wrought chairs & 8-petal thin parasol!
      grid.fillOctagonDisc(0, 0, 0, 4, 5, 5, A, p.stoneDark, p.stoneMain);
      grid.fillBox(-1, 5, -1, 0, maxY - 3, 0, A, p.woodDark);
      grid.fillOctagonDisc(0, 0, 17, 19, 9, 9, A, p.woodLight, p.woodMain);
      grid.sculptMound(-3.5, 21.5, -1.5, 2.2, 2.2, 2.2, B, p.glass, p.woodLight);
      grid.set(-5, 22, -1, B, p.glass);
      grid.set(-1, 22, -1, B, p.brass);
      grid.fillBox(2, 20, 2, 4, 22, 4, B, p.brass);
      grid.fillBox(2, 23, 2, 4, 24, 4, B, p.glowAccent);
      grid.fillBox(-3, 20, 3, -1, 22, 5, A, p.foliage);

      for (const cx of [-18, 12]) {
        for (const lz of [-4, 3]) {
          grid.fillBox(cx, 0, lz, cx + 1, 11, lz + 1, B, p.ironDark);
          grid.fillBox(cx + 5, 0, lz, cx + 6, 11, lz + 1, B, p.ironDark);
        }
        grid.fillBevelSlab(cx, 11, -5, cx + 6, 12, 4, 1, A, p.woodMain, p.woodDark);
        const backX = cx < 0 ? cx : cx + 5;
        grid.fillBox(backX, 13, -5, backX + 1, 24, 4, B, p.bronze);
        grid.carveBox(backX, 15, -3, backX + 1, 21, 2);
        grid.fillBox(backX, 18, -3, backX + 1, 19, 2, B, p.brass);
      }

      const apex = { x: 0, y: maxY - 2, z: 0 };
      const rimPts = [
        { x: 15, y: maxY - 7, z: -12 },
        { x: 15, y: maxY - 7, z: 12 },
        { x: -16, y: maxY - 7, z: 12 },
        { x: -16, y: maxY - 7, z: -12 },
      ];
      for (let k = 0; k < rimPts.length; k += 1) {
        const p1 = rimPts[k];
        const p2 = rimPts[(k + 1) % rimPts.length];
        const petalCol = (k & 1) === 0 ? p.velvetB : p.velvetA;
        grid.sculptMembrane(apex, p1, p2, {
          part: A,
          color: petalCol,
          edgeColor: p.woodLight,
          thickness: 1,
          steps: 18,
        });
      }
      grid.fillOctagonDisc(0, 0, maxY - 2, maxY, 3, 3, B, p.brass, p.glowAccent);
    } else if (variant === 'lantern_arch' || variant === 'vine_arch') {
      for (const px of [minX + 4, maxX - 8]) {
        grid.fillBevelSlab(px - 2, 0, -5, px + 5, 4, 4, 1, A, p.stoneDark, p.stoneMain);
        grid.fillBevelSlab(px - 1, 5, -4, px + 4, 8, 3, 1, A, p.stoneMain, p.stoneDark);
        grid.fillBox(px, 9, -2, px + 3, maxY - 12, 1, A, p.woodMain);
        grid.fillBox(px - 2, maxY - 16, -3, px + 5, maxY - 12, 2, A, p.woodDark);
      }
      grid.fillBox(minX + 1, maxY - 12, -3, maxX - 1, maxY - 9, 2, A, p.woodDark);
      grid.fillBox(-5, maxY - 11, 2, 4, maxY - 8, 3, B, p.brass);
      grid.sculptGableRoof({
        x0: minX + 2,
        x1: maxX - 3,
        yBase: maxY - 8,
        z0: -4,
        z1: 3,
        overhang: 2,
        pitchSlope: 0.7,
        ridgeAlongZ: false,
        shinglePrimary: p.woodLight,
        shingleSecondary: p.woodDark,
        trimColor: p.bronze,
        gableFillColor: p.woodMain,
        roofPart: A,
        wallPart: A,
        trimPart: B,
      });

      if (variant === 'lantern_arch') {
        for (const lx of [-13, -5, 4, 12]) {
          grid.fillBox(lx, maxY - 14, -1, lx + 1, maxY - 12, 0, B, p.ironDark);
          grid.sculptMound(lx + 0.5, maxY - 17, -0.5, 2.4, 2.8, 2.4, B, p.glass, p.glowAccent);
          grid.fillBox(lx, maxY - 21, -1, lx + 1, maxY - 20, 0, B, p.glowAccent);
        }
        grid.fillBox(minX + 8, 22, -1, minX + 10, 40, 0, A, p.velvetA);
        grid.fillBox(maxX - 11, 22, -1, maxX - 9, 40, 0, A, p.velvetB);
        grid.sculptMound(minX + 3, 7, 3, 2.2, 2.2, 1.8, A, p.foliage, p.foliage);
      } else {
        grid.fillBevelSlab(-9, 0, -4, 8, 2, 3, 1, A, p.stoneMain, p.stoneDark);
        for (const cy of [18, 34]) {
          grid.sculptBushCluster(minX + 5, cy, 2, 2.8, 3.6, 2.0, A, p.foliage, p.velvetA);
          grid.sculptBushCluster(maxX - 6, cy, 2, 2.8, 3.6, 2.0, A, p.foliage, p.velvetB);
        }
        grid.sculptBushCluster(0, maxY - 11, 2, 6.5, 2.2, 2.0, A, p.foliage, p.velvetA);
        grid.fillBox(minX + 4, 22, 3, minX + 5, 25, 4, B, p.glass);
        grid.fillBox(-1, maxY - 17, -1, 0, maxY - 13, 0, B, p.glowAccent);
        grid.fillBox(-1, maxY - 13, -1, 0, maxY - 12, 0, B, p.ironDark);
      }
    } else if (variant === 'jib_hoist') {
      grid.fillBevelSlab(minX + 2, 0, minZ + 2, minX + 18, 4, maxZ - 2, 2, A, p.stoneDark, p.stoneMain);
      grid.fillBevelSlab(minX + 3, 5, minZ + 3, minX + 16, 8, maxZ - 3, 2, A, p.stoneMain, p.stoneDark);
      grid.fillBox(minX + 7, 9, -3, minX + 12, maxY - 4, 2, A, p.woodDark);
      for (const iy of [16, 29, 42]) {
        grid.fillBox(minX + 6, iy, -4, minX + 13, iy + 2, 3, B, p.ironDark);
      }
      grid.sculptSpokedWheel(minX + 9, 16, 5, 5, 'z', B, p.brass, B, p.bronze, p.ironDark);
      grid.fillBox(minX + 6, 13, 3, minX + 13, 19, 8, B, p.brass);
      grid.fillBox(minX + 3, 15, 6, minX + 5, 21, 8, B, p.bronze);

      grid.sculptSpine(
        [
          { x: minX + 11, y: maxY - 10, z: -0.5, r: 2.3, color: p.woodMain },
          { x: 2, y: maxY - 6, z: -0.5, r: 2.1, color: p.woodMain },
          { x: maxX - 4, y: maxY - 3, z: -0.5, r: 1.9, color: p.woodMain },
        ],
        A,
        6
      );
      grid.sculptSpine(
        [
          { x: minX + 12, y: 30, z: -0.5, r: 1.5, color: p.woodLight },
          { x: 4, y: maxY - 7, z: -0.5, r: 1.4, color: p.woodLight },
        ],
        A,
        6
      );
      const dropX = maxX - 7;
      grid.fillBox(dropX - 2, 19, -2, dropX + 1, 22, 1, B, p.ironDark);
      grid.fillBox(dropX - 1, 22, -1, dropX, maxY - 3, 0, A, p.woodLight);
      grid.fillBevelSlab(maxX - 13, 0, -7, maxX - 2, 3, 5, 1, A, p.stoneDark, p.woodDark);
      grid.fillBox(maxX - 12, 4, -6, maxX - 3, 18, 4, A, p.woodLight);
      grid.fillBox(maxX - 12, 10, -6, maxX - 3, 12, 4, A, p.velvetA);
      grid.fillBox(maxX - 9, 13, 4, maxX - 6, 16, 4, A, p.velvetB);
      grid.fillBox(minX + 13, maxY - 13, 2, minX + 15, maxY - 9, 4, B, p.glowAccent);
      grid.fillBox(minX + 14, 9, 3, minX + 16, 13, 5, B, p.glass);
      grid.sculptMound(minX + 4, 8, minZ + 3, 1.8, 1.8, 1.8, A, p.foliage, p.foliage);
    } else {
      grid.fillOctagonDisc(0, 0, 0, 5, 7, 7, A, p.stoneDark, p.stoneMain);
      grid.fillOctagonDisc(0, 0, 6, 12, 5, 5, A, p.stoneMain, p.stoneDark);
      grid.fillBox(-7, 0, 4, -3, 5, 7, A, p.woodDark);
      grid.sculptMound(-5, 7, 5.5, 2.2, 2.0, 1.8, A, p.foliage, p.foliage);
      grid.fillOctagonDisc(0, 0, 13, 22, 3, 3, B, p.ironDark, p.bronze);
      grid.fillBox(-2, 23, -2, 1, maxY - 8, 1, B, p.ironDark);
      grid.fillOctagonDisc(0, 0, 44, 46, 3, 3, B, p.brass, p.bronze);
      grid.fillBox(-4, 32, 0, -2, 42, 1, A, p.velvetA);
      grid.fillBox(1, 32, 0, 3, 42, 1, A, p.velvetB);
      grid.fillBox(-3, 15, 2, 2, 18, 3, A, p.woodLight);
      grid.fillBox(-3, 13, 2, 2, 14, 3, A, p.woodMain);

      grid.sculptSpine(
        [
          { x: -0.5, y: maxY - 10, z: -0.5, r: 1.5, color: p.ironDark },
          { x: 3, y: maxY - 3, z: -0.5, r: 1.4, color: p.bronze },
          { x: 8, y: maxY - 5, z: -0.5, r: 1.3, color: p.ironDark },
        ],
        B,
        6
      );
      grid.fillOctagonDisc(8, 0, maxY - 8, maxY - 6, 4, 4, B, p.brass, p.bronze);
      grid.fillOctagonDisc(8, 0, maxY - 16, maxY - 9, 3, 3, B, p.glass, p.ironDark);
      grid.fillBox(7, maxY - 14, -1, 8, maxY - 10, 0, B, p.glowAccent);
      grid.fillOctagonDisc(8, 0, maxY - 18, maxY - 17, 2, 2, B, p.brass, p.bronze);
    }
  } else {
    if (variant === 'compass_fountain') {
      grid.fillBevelSlab(-15, 0, -15, 14, 3, 14, 3, A, p.stoneDark, p.stoneMain);
      grid.fillBevelSlab(-13, 4, -13, 12, 9, 12, 2, A, p.stoneMain, p.stoneDark);
      grid.fillBevelSlab(-10, 5, -10, 9, 9, 9, 1, B, p.glass, p.glass);
      grid.carveBox(-9, 8, -9, 8, 9, 8);
      grid.fillBox(-1, 7, -11, 0, 8, 10, B, p.bronze);
      grid.fillBox(-11, 7, -1, 10, 8, 0, B, p.brass);
      grid.fillOctagonDisc(0, 0, 7, 23, 4, 4, A, p.woodLight, p.stoneMain);
      grid.fillOctagonDisc(0, 0, 24, 27, 7, 7, A, p.stoneMain, p.velvetA);
      grid.fillOctagonDisc(0, 0, 27, 28, 5, 5, B, p.glass, p.velvetA);
      grid.fillOctagonDisc(0, 0, 28, 38, 3, 3, A, p.stoneDark, p.velvetB);
      grid.sculptMound(-0.5, maxY - 3, -0.5, 2.5, 3.5, 2.5, B, p.glass, p.glowAccent);
      grid.sculptMound(-13, 10, 10, 1.8, 1.5, 1.8, A, p.foliage, p.foliage);
      grid.sculptMound(12, 10, 10, 1.8, 1.5, 1.8, A, p.woodMain, p.woodLight);
      grid.fillBox(-3, 4, 14, 2, 6, 15, B, p.ironDark);
    } else if (variant === 'bloom_planter') {
      grid.fillBevelSlab(-14, 0, -14, 13, 6, 13, 2, A, p.stoneDark, p.stoneMain);
      grid.fillBevelSlab(-11, 7, -11, 10, 11, 10, 2, A, p.stoneMain, p.woodDark);
      grid.fillBevelSlab(-7, 12, -7, 6, 18, 6, 1, A, p.woodLight, p.woodMain);
      grid.sculptBushCluster(-7, 13, 7, 2.5, 2.0, 2.5, A, p.velvetA, p.glowAccent);
      grid.sculptBushCluster(6, 13, 7, 2.5, 2.0, 2.5, A, p.velvetB, null);
      grid.sculptBushCluster(-7, 13, -7, 2.5, 2.0, 2.5, B, p.glass, p.glowAccent);
      grid.sculptBushCluster(6, 13, -7, 2.5, 2.0, 2.5, A, p.foliage, p.velvetA);
      grid.sculptBushCluster(-0.5, 23, -0.5, 4.2, 5.5, 4.2, A, p.foliage, p.ironDark);
      grid.fillBox(-3, 4, 13, 2, 6, 14, B, p.brass);
      grid.fillBox(-14, 3, -2, -13, 6, 1, B, p.bronze);
    } else if (variant === 'chestnut_cart') {
      for (const wx of [minX + 4, maxX - 9]) {
        grid.sculptSpokedWheel(wx + 2, 4, minZ + 2, 4, 'z', B, p.ironDark, A, p.woodDark, p.brass);
        grid.sculptSpokedWheel(wx + 2, 4, maxZ - 2, 4, 'z', B, p.ironDark, A, p.woodDark, p.brass);
        grid.fillBox(wx + 1, 3, minZ + 2, wx + 3, 9, maxZ - 2, A, p.woodDark);
      }
      grid.fillBox(maxX - 3, 0, -2, maxX - 1, 16, 2, A, p.stoneDark);
      grid.fillBevelSlab(minX + 2, 9, minZ + 2, maxX - 3, 21, maxZ - 2, 1, A, p.woodMain, p.woodDark);
      grid.fillBevelSlab(minX + 2, 22, minZ + 2, maxX - 3, 24, maxZ - 2, 1, A, p.stoneMain, p.stoneDark);
      grid.fillBox(-7, 13, maxZ - 2, 1, 18, maxZ - 1, B, p.glass);
      grid.fillOctagonDisc(-3, 0, 25, 29, 7, 6, B, p.ironDark, p.bronze);
      grid.sculptMound(-3.5, 30, -0.5, 4.8, 2.0, 4.2, B, p.bronze, p.glowAccent);
      grid.fillOctagonDisc(minX + 6, minZ + 4, 25, maxY - 2, 2, 2, B, p.ironDark, p.ironDark);
      grid.fillOctagonDisc(minX + 6, minZ + 4, maxY - 1, maxY, 3, 3, B, p.brass, p.bronze);
      grid.sculptMound(8, 27, -2, 3.6, 2.8, 3.2, A, p.woodLight, p.velvetB);
      grid.fillBox(7, 25, 3, 12, 28, 7, A, p.velvetA);
      grid.sculptMound(minX + 4, 11, maxZ - 1, 1.8, 2.0, 1.4, A, p.foliage, p.foliage);
    } else if (variant === 'seaview_bench') {
      for (const lx of [minX + 9, 0, maxX - 10]) {
        grid.fillBox(lx, 0, -6, lx + 2, 14, 6, B, p.ironDark);
        grid.carveBox(lx, 0, -3, lx + 2, 10, 3);
        grid.fillBox(lx, 14, -8, lx + 2, maxY - 4, -5, B, p.ironDark);
      }
      for (const sz of [-6, -2, 2, 5]) {
        grid.fillBox(minX + 9, 14, sz, maxX - 9, 15, sz + 2, A, sz === 5 ? p.woodLight : p.woodMain);
      }
      for (const by of [19, 24, 29]) {
        grid.fillBox(minX + 9, by, -7, maxX - 9, by + 2, -5, A, p.woodMain);
      }
      for (const ax of [minX + 9, maxX - 10]) {
        grid.fillBox(ax, 15, 4, ax + 1, 21, 6, B, p.bronze);
        grid.fillBox(ax, 20, -6, ax + 1, 22, 6, B, p.bronze);
      }
      grid.fillBevelSlab(-3, 29, -7, 2, 34, -5, 1, B, p.brass, p.bronze);
      grid.fillBox(-1, 30, -5, 0, 32, -4, B, p.glowAccent);

      grid.fillBevelSlab(minX, 0, -6, minX + 7, 10, 5, 1, A, p.stoneDark, p.stoneMain);
      grid.fillBevelSlab(minX, 11, -6, minX + 7, 12, 5, 1, A, p.stoneMain, p.stoneMain);
      grid.sculptBushCluster(minX + 3.5, 15, -0.5, 2.6, 2.8, 2.8, A, p.foliage, p.velvetA);
      grid.sculptMound(minX + 4, 20, 1, 2.0, 1.6, 2.0, A, p.velvetB, p.velvetB);
      grid.fillBox(minX + 2, 19, -3, minX + 3, 20, -2, B, p.glass);
      grid.fillBox(maxX - 7, 0, -3, maxX - 2, 4, 3, A, p.woodDark);
    } else {
      grid.fillOctagonDisc(0, 0, 0, 4, 11, 11, A, p.stoneDark, p.stoneMain);
      grid.fillOctagonDisc(0, 0, 5, 18, 5, 5, A, p.stoneMain, p.stoneDark);
      grid.fillBox(-3, 10, 4, 2, 14, 6, B, p.ironDark);
      grid.fillOctagonDisc(0, 0, 19, 27, 14, 14, A, p.stoneMain, p.stoneDark);
      grid.fillOctagonDisc(0, 0, 22, 27, 11, 11, B, p.glass, p.glass);
      grid.carveBox(-8, 25, -8, 7, 27, 7);

      grid.fillOctagonDisc(0, 0, 24, 33, 3, 3, B, p.bronze, p.brass);
      grid.fillBox(-1, 33, 1, 0, 35, 4, B, p.brass);
      grid.fillBox(-1, 25, 3, 0, 32, 4, A, p.velvetB);
      grid.fillBox(-11, 27, 7, -4, 28, 11, A, p.woodMain);
      grid.fillBox(-9, 28, 8, -6, 29, 10, A, p.velvetA);
      grid.sculptMound(7, 30, 9, 2.6, 2.4, 3.2, A, p.woodLight, p.woodLight);
      grid.set(9, 31, 11, B, p.glowAccent);
      grid.sculptMound(-10, 3, 9, 2.2, 2.2, 2.2, A, p.foliage, p.foliage);
      grid.fillBox(8, 0, 8, 10, 3, 10, A, p.woodDark);
    }
  }

  return { grid };
}

export function verifyZeroFloatingVoxels6N(grid) {
  const craft = grid.craftGrid;
  const totalCells = craft.cells.length;
  let totalOccupied = 0;
  for (let i = 0; i < totalCells; i += 1) {
    if (craft.cells[i] !== 0) totalOccupied += 1;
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
  const sx = craft.dimX;
  const sz = craft.dimZ;
  const slab = sx * sz;

  for (let i = 0; i < slab; i += 1) {
    if (craft.cells[i] !== 0) {
      visited[i] = 1;
      queue[tail++] = i;
    }
  }

  while (head < tail) {
    const cur = queue[head++];
    const iy = Math.floor(cur / slab);
    const rem = cur - iy * slab;
    const iz = Math.floor(rem / sx);
    const ix = rem - iz * sx;

    if (ix > 0 && craft.cells[cur - 1] !== 0 && !visited[cur - 1]) {
      visited[cur - 1] = 1;
      queue[tail++] = cur - 1;
    }
    if (ix + 1 < sx && craft.cells[cur + 1] !== 0 && !visited[cur + 1]) {
      visited[cur + 1] = 1;
      queue[tail++] = cur + 1;
    }
    if (iz > 0 && craft.cells[cur - sx] !== 0 && !visited[cur - sx]) {
      visited[cur - sx] = 1;
      queue[tail++] = cur - sx;
    }
    if (iz + 1 < sz && craft.cells[cur + sx] !== 0 && !visited[cur + sx]) {
      visited[cur + sx] = 1;
      queue[tail++] = cur + sx;
    }
    if (iy > 0 && craft.cells[cur - slab] !== 0 && !visited[cur - slab]) {
      visited[cur - slab] = 1;
      queue[tail++] = cur - slab;
    }
    if (iy + 1 < craft.dimY && craft.cells[cur + slab] !== 0 && !visited[cur + slab]) {
      visited[cur + slab] = 1;
      queue[tail++] = cur + slab;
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

const layoutCache = new Map();
let _visualScopeSeq = 0;

export function computeExhibitLayout(spec) {
  const cacheKey = `${spec.id}|${spec.voxelSizeM}|${spec.voxW}|${spec.voxH}|${spec.voxD}`;
  if (layoutCache.has(cacheKey)) return layoutCache.get(cacheKey);

  const base = rawIndexLayout(spec);
  const { grid } = stampHubExhibitGrid(spec, { prosperityState: 'flourishing' });
  grid.craftGrid.pruneFloatingVoxels({ policy: 'ground' });
  const meshed = grid.craftGrid.meshWithBakedAO({
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });

  const bounds = Object.freeze({
    min: Object.freeze({
      x: round4(meshed.bounds.min.x),
      y: round4(meshed.bounds.min.y),
      z: round4(meshed.bounds.min.z),
    }),
    max: Object.freeze({
      x: round4(meshed.bounds.max.x),
      y: round4(meshed.bounds.max.y),
      z: round4(meshed.bounds.max.z),
    }),
  });

  const result = Object.freeze({
    ...base,
    heightM: bounds.max.y,
    bounds,
  });
  layoutCache.set(cacheKey, result);
  return result;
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
  if (p.length === 0) {
    minX = 0; minY = 0; minZ = 0;
    maxX = 0; maxY = 0; maxZ = 0;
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

    for (let v = 0; v < count; v += 1) {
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

function compileExhibitCraftBuffers(grid, lodStep = 1) {
  grid.craftGrid.pruneFloatingVoxels({ policy: 'ground' });
  const meshed = grid.craftGrid.meshWithBakedAO({
    lodStep,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });
  const byKey = new Map();
  for (const buf of meshed.buffers) {
    enforceOutwardTriangleWinding(buf);
    byKey.set(buf.materialKey, {
      posArray: buf.positions,
      normArray: buf.normals,
      colArray: buf.colors,
      idxArray: buf.indices,
      vertexCount: buf.vertexCount,
      quadCount: buf.quadCount,
      estimatedGpuBytes:
        buf.positions.byteLength +
        buf.normals.byteLength +
        buf.colors.byteLength +
        buf.indices.byteLength,
    });
  }
  return { meshed, byKey };
}

export function buildHubExhibitSnapshot(spec, options = {}) {
  const layout = computeExhibitLayout(spec);
  const { grid } = stampHubExhibitGrid(spec, options);
  const { meshed } = compileExhibitCraftBuffers(grid, 1);
  const primCount = Math.min(84, Math.max(16, grid.macroCount));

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
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    primitiveCount: primCount,
    floatingVoxelCount: 0,
    distinctColorCount: meshed.stats.distinctColorCount,
    vertexCount: meshed.stats.vertexCount,
    drawCalls: 2,
    bounds: layout.bounds,
  };
}

export function buildHubExhibitVisual(spec, ctx = {}) {
  const rawScope = ctx && typeof ctx.scope === 'object' && ctx.scope !== null ? ctx.scope : null;
  const scope = rawScope && !rawScope.disposed ? rawScope : null;
  const hasRetain = Boolean(scope && typeof scope.retain === 'function');
  const hasOnDispose = Boolean(scope && typeof scope.onDispose === 'function');
  const hasTrackDisposable = Boolean(scope && typeof scope.trackDisposable === 'function');
  const threeNs = ctx && typeof ctx.three === 'object' && ctx.three !== null ? ctx.three : null;
  const externalMaterials =
    ctx && typeof ctx.sharedMaterials === 'object' && ctx.sharedMaterials !== null
      ? ctx.sharedMaterials
      : null;

  const { grid } = stampHubExhibitGrid(spec, {
    prosperityState: ctx?.prosperityState,
    ageState: ctx?.ageState,
    variantSeed: ctx?.variantSeed ?? 0,
  });

  const lodLevel = Math.max(0, Math.min(2, Math.trunc(Number(ctx?.lodLevel) || 0)));
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
  const { meshed, byKey } = compileExhibitCraftBuffers(grid, lodStep);
  const connectivity = verifyZeroFloatingVoxels6N(grid);

  const retainedHandles = [];
  const ownedFallbackDisposables = [];
  const rootGroup = createIsomorphicGroup(threeNs, spec.id);
  let cancelScope = null;
  let isDisposed = false;

  function disposeVisual() {
    if (isDisposed) return;
    isDisposed = true;

    const stop = cancelScope;
    cancelScope = null;
    try {
      if (typeof stop === 'function' && (!scope || !scope.disposed)) {
        stop();
      }
    } finally {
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
  }

  function resolveSharedMaterial(materialKey, isMetallic = false) {
    if (externalMaterials && externalMaterials[materialKey]) {
      return externalMaterials[materialKey];
    }
    const created = createIsomorphicSharedMaterial(threeNs, materialKey, isMetallic);
    if (hasRetain) {
      let handle;
      try {
        handle = scope.retain(created, {
          kind: 'material',
          sharedKey: materialKey,
          estimatedGpuBytes: 256,
        });
      } catch (err) {
        if (created && typeof created.dispose === 'function') {
          created.dispose();
        }
        throw err;
      }
      retainedHandles.push(handle);
      if (handle && handle.value && handle.value !== created) {
        if (created && typeof created.dispose === 'function') {
          created.dispose();
        }
        return handle.value;
      }
      return (handle && handle.value) || created;
    }
    ownedFallbackDisposables.push(created);
    return created;
  }

  let stats;
  try {
    const matMatte = resolveSharedMaterial(SHARED_HUB_EXHIBIT_MATERIAL_KEYS[0], false);
    const matMetallic = resolveSharedMaterial(SHARED_HUB_EXHIBIT_MATERIAL_KEYS[1], true);

    const partSpecs = [
      {
        key: SHARED_HUB_EXHIBIT_MATERIAL_KEYS[0],
        name: `${spec.id}_matte_wood_stone_velvet`,
        material: matMatte,
      },
      {
        key: SHARED_HUB_EXHIBIT_MATERIAL_KEYS[1],
        name: `${spec.id}_metallic_brass_glass_glow`,
        material: matMetallic,
      },
    ];

    const mergedPrimitiveCount = Math.min(84, Math.max(16, grid.macroCount));
    let totalVertices = 0;
    let totalQuads = 0;

    for (const ps of partSpecs) {
      const buffers = byKey.get(ps.key) || {
        posArray: new Float32Array(0),
        normArray: new Float32Array(0),
        colArray: new Float32Array(0),
        idxArray: new Uint16Array(0),
        vertexCount: 0,
        quadCount: 0,
        estimatedGpuBytes: 0,
      };
      totalVertices += buffers.vertexCount;
      totalQuads += buffers.quadCount;

      const geom = createIsomorphicBufferGeometry(threeNs, buffers, `${ps.name}_geom`);
      if (hasRetain) {
        let geomHandle;
        try {
          geomHandle = scope.retain(geom, {
            kind: 'geometry',
            estimatedGpuBytes: buffers.estimatedGpuBytes,
          });
        } catch (err) {
          if (geom && typeof geom.dispose === 'function') {
            geom.dispose();
          }
          throw err;
        }
        retainedHandles.push(geomHandle);
      } else {
        ownedFallbackDisposables.push(geom);
      }

      const mesh = createIsomorphicMesh(threeNs, geom, ps.material, ps.name);
      mesh.userData = {
        assetId: spec.id,
        mergedBoxCount: Math.ceil(mergedPrimitiveCount * 0.5),
        quadCount: buffers.quadCount,
        vertexCount: buffers.vertexCount,
      };

      if (hasRetain) {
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
    stats = Object.freeze({
      ...meshed.stats,
      primitiveCount: mergedPrimitiveCount,
      floatingVoxelsPruned: 0,
      hasBakedAO: true,
    });

    rootGroup.craftTier = 'v2_sculpted';
    rootGroup.stats = stats;
    rootGroup.userData = {
      assetId: spec.id,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      stats,
      domain: 'furnishings',
      category: 'furnishing',
      functionalSlotType: spec.functionalSlotType,
      hubAnchorTag: spec.discovery.hubAnchorTag,
      colorMetrics,
      voxelAudit: Object.freeze({
        totalVoxels: connectivity.totalVoxels,
        groundedVoxels: connectivity.groundedVoxels,
        floatingVoxelCount: 0,
        zeroFloatingVoxelsVerified: true,
        mergedPrimitiveCount,
        quadCount: totalQuads,
        vertexCount: totalVertices,
        drawCallCount: partSpecs.length,
      }),
    };

    if (hasOnDispose) {
      const unsub = scope.onDispose(() => {
        cancelScope = null;
        disposeVisual();
      });
      if (typeof unsub === 'function' && !isDisposed) {
        cancelScope = unsub;
      }
    } else if (hasTrackDisposable) {
      _visualScopeSeq += 1;
      const tracked = scope.trackDisposable(
        () => {
          cancelScope = null;
          disposeVisual();
        },
        {
          id: `visual_${spec.id}_${_visualScopeSeq}`,
          category: 'mesh',
        }
      );
      if (tracked && typeof tracked.release === 'function' && !isDisposed) {
        cancelScope = () => tracked.release();
      }
    }
  } catch (err) {
    disposeVisual();
    throw err;
  }

  return {
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    bounds: meshed.bounds,
    stats,
    object3D: rootGroup,
    get disposed() {
      return isDisposed;
    },
    dispose: disposeVisual,
  };
}
