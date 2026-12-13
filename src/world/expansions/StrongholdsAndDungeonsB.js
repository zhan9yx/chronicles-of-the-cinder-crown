/**
 * StrongholdsAndDungeonsB.js
 * V17 Wave-11 (W11-02) — Multi-Elevation Fortresses, Strongholds, Open-Air Dungeon Dioramas (Group B)
 * & Shared 0.16m~0.18m Stepped Micro-Voxel Heavy Siege & Gothic Fortification Sculpting Arsenal
 * Chronicles of the Cinder Crown (《烬冠之门》)
 *
 * Coordinate & Scale Contract:
 *   - Right-handed Three.js 3D space: +Y is UP, +X is East, +Z is South.
 *   - Stepped micro-voxel resolution = 0.18m (supports arbitrary 0.16m ~ 0.18m volumes).
 *   - Realistic Weathered Dark Architectural Stone Albedo calibrated to CIE L* 0.16 ~ 0.34
 *     with +-5% deterministic masonry block variation (strictly zero pure-black dead-black fills).
 *   - Continuous -2.85m+ stepped ground-hugging foundation skirts across every stronghold.
 *   - Zero smooth low-poly cone/cylinder roof primitives, zero Unicode emojis,
 *     and zero spaced middle-dots anywhere in this file.
 */

import * as THREE from 'three';
import {
  MicroVoxelVolume,
  buildVoxelMeshGroup,
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE,
} from '../../engine/VoxelMesherAndShaders.js';
import {
  ArchitecturalComplexBase,
  GLOBAL_CONTENT_REGISTRY,
} from '../../registry/PolymorphicBaseClasses.js';

export const VOXEL_SIZE = 0.18;

/* ============================================================================
 * Deterministic Integer Hash, +-5% Block Weathering & Calibrated Stone Samplers
 * ========================================================================== */

function hash3(x, y, z, seed = 0) {
  let h = (
    Math.imul(x | 0, 73856093) ^
    Math.imul(y | 0, 19349663) ^
    Math.imul(z | 0, 83492791) ^
    Math.imul(seed | 0, 374761393)
  ) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function clampByte(v) {
  return v < 0 ? 0 : v > 255 ? 255 : (v | 0);
}

/**
 * Modulates a 24-bit sRGB hex color by a deterministic factor (1 + delta) while enforcing
 * a minimum dark-stone floor so masonry recesses never collapse into dead-black pure-black silhouettes.
 */
export function modulateStoneHex(baseHex, delta = 0, minChannelFloor = 36) {
  const r0 = (baseHex >>> 16) & 0xff;
  const g0 = (baseHex >>> 8) & 0xff;
  const b0 = baseHex & 0xff;
  const scale = 1.0 + delta;
  const r = Math.max(minChannelFloor, clampByte(Math.round(r0 * scale)));
  const g = Math.max(minChannelFloor, clampByte(Math.round(g0 * scale)));
  const b = Math.max(minChannelFloor, clampByte(Math.round(b0 * scale)));
  return (r << 16) | (g << 8) | b;
}

const BLOCK_VARIATION_STEPS = [-0.05, -0.025, 0.0, 0.025, 0.05];

/**
 * Structured ashlar stone block sampler with +-5% per-block weathering variation:
 * Groups adjacent 0.16m~0.18m micro-voxels into staggered ~0.54m x 0.36m masonry courses
 * so greedy meshing merges clean architectural quads with crisp 4-neighbor vertex AO.
 */
export function createWeatherVariedStoneSampler(palette, mortarHex, seed = 0, minFloor = 38) {
  const safeMortar = modulateStoneHex(mortarHex, 0, Math.max(34, minFloor - 4));
  return (vx, vy, vz) => {
    const courseY = vy >> 1;
    const stagger = (courseY & 1) * 2;
    const bx = (vx + stagger) >> 2;
    const bz = (vz + stagger) >> 2;
    const h = hash3(bx, courseY, bz, seed);
    if ((vy & 1) === 0 && ((vx + stagger) & 3) === 0 && ((h & 7) === 0)) {
      return safeMortar;
    }
    const baseHex = palette[h % palette.length];
    const delta = BLOCK_VARIATION_STEPS[(h >>> 5) % 5];
    return modulateStoneHex(baseHex, delta, minFloor);
  };
}

function makeAshlarSampler(palette, mortarHex, seed = 0) {
  return createWeatherVariedStoneSampler(palette, mortarHex, seed, 38);
}

/**
 * Layered geological cliff strata sampler: horizontal rock bands with +-4.5% block grain.
 */
function makeStrataSampler(strataPalette, seed = 0, minFloor = 38) {
  return (vx, vy, vz) => {
    const warp = ((hash3(vx >> 3, 0, vz >> 3, seed) & 3) - 1);
    const band = Math.abs((vy >> 2) + warp) % strataPalette.length;
    const h = hash3(vx >> 2, vy >> 1, vz >> 2, seed + 19);
    const delta = BLOCK_VARIATION_STEPS[h % 5] * 0.9;
    return modulateStoneHex(strataPalette[band], delta, minFloor);
  };
}

/**
 * Structured timber plank sampler aligned along X or Z with +-5% smoke/grain variation.
 */
function makePlankSampler(plankPalette, axis = 'z', seed = 0, minFloor = 34) {
  return (vx, vy, vz) => {
    const strip = axis === 'x' ? (vz >> 1) : (vx >> 1);
    const seg = axis === 'x' ? (vx >> 3) : (vz >> 3);
    const h = hash3(strip, vy >> 1, seg, seed);
    const delta = BLOCK_VARIATION_STEPS[(h >>> 4) % 5];
    return modulateStoneHex(plankPalette[h % plankPalette.length], delta, minFloor);
  };
}

/* ============================================================================
 * Unified World-Space & Standalone Volume Relative-Meter Painter (0.16m ~ 0.18m)
 * ========================================================================== */

export class StandaloneVolumeWorldPainter {
  constructor(volume, minWorldX, minWorldY, minWorldZ, voxelSize = VOXEL_SIZE) {
    this.vol = volume;
    this.voxelSize = voxelSize;
    this.invVoxel = 1.0 / voxelSize;
    this.minWorldX = minWorldX;
    this.minWorldY = minWorldY;
    this.minWorldZ = minWorldZ;
    this.vx0 = Math.round(minWorldX * this.invVoxel);
    this.vy0 = Math.round(minWorldY * this.invVoxel);
    this.vz0 = Math.round(minWorldZ * this.invVoxel);
    this.alignedMinX = this.vx0 * voxelSize;
    this.alignedMinY = this.vy0 * voxelSize;
    this.alignedMinZ = this.vz0 * voxelSize;
    this.maxX = this.alignedMinX + volume.sx * voxelSize;
    this.maxY = this.alignedMinY + volume.sy * voxelSize;
    this.maxZ = this.alignedMinZ + volume.sz * voxelSize;
  }

  overlapsM(x0, z0, x1, z1, pad = 0.5) {
    const loX = Math.min(x0, x1) - pad;
    const hiX = Math.max(x0, x1) + pad;
    const loZ = Math.min(z0, z1) - pad;
    const hiZ = Math.max(z0, z1) + pad;
    return !(hiX < this.alignedMinX || loX > this.maxX || hiZ < this.alignedMinZ || loZ > this.maxZ);
  }

  setM(wx, wy, wz, col, mat = MAT_MATTE) {
    const inv = this.invVoxel;
    const lx = Math.floor(wx * inv) - this.vx0;
    const ly = Math.floor(wy * inv) - this.vy0;
    const lz = Math.floor(wz * inv) - this.vz0;
    this.vol.set(lx, ly, lz, col, mat);
  }

  boxM(x0, y0, z0, x1, y1, z1, colOrFn, mat = MAT_MATTE) {
    const inv = this.invVoxel;
    const ax = Math.floor(Math.min(x0, x1) * inv) - this.vx0;
    const bx = Math.max(ax, Math.floor(Math.max(x0, x1) * inv) - 1 - this.vx0);
    const ay = Math.floor(Math.min(y0, y1) * inv) - this.vy0;
    const by = Math.max(ay, Math.floor(Math.max(y0, y1) * inv) - 1 - this.vy0);
    const az = Math.floor(Math.min(z0, z1) * inv) - this.vz0;
    const bz = Math.max(az, Math.floor(Math.max(z0, z1) * inv) - 1 - this.vz0);
    if (typeof colOrFn === 'function') {
      const ox = this.vx0;
      const oy = this.vy0;
      const oz = this.vz0;
      this.vol.box(ax, ay, az, bx, by, bz, (lx, ly, lz) => colOrFn(lx + ox, ly + oy, lz + oz), mat);
    } else {
      this.vol.box(ax, ay, az, bx, by, bz, colOrFn, mat);
    }
  }

  carveM(x0, y0, z0, x1, y1, z1) {
    this.boxM(x0, y0, z0, x1, y1, z1, 0);
  }

  sphereM(cx, cy, cz, r, colOrFn, mat = MAT_MATTE) {
    const inv = this.invVoxel;
    const lcx = cx * inv - this.vx0;
    const lcy = cy * inv - this.vy0;
    const lcz = cz * inv - this.vz0;
    if (typeof colOrFn === 'function') {
      const ox = this.vx0;
      const oy = this.vy0;
      const oz = this.vz0;
      this.vol.sphere(lcx, lcy, lcz, r * inv, (lx, ly, lz) => colOrFn(lx + ox, ly + oy, lz + oz), mat);
    } else {
      this.vol.sphere(lcx, lcy, lcz, r * inv, colOrFn, mat);
    }
  }

  ellipsoidM(cx, cy, cz, rx, ry, rz, colOrFn, mat = MAT_MATTE) {
    const inv = this.invVoxel;
    const lcx = cx * inv - this.vx0;
    const lcy = cy * inv - this.vy0;
    const lcz = cz * inv - this.vz0;
    if (typeof colOrFn === 'function') {
      const ox = this.vx0;
      const oy = this.vy0;
      const oz = this.vz0;
      this.vol.ellipsoid(
        lcx, lcy, lcz,
        rx * inv, ry * inv, rz * inv,
        (lx, ly, lz) => colOrFn(lx + ox, ly + oy, lz + oz),
        mat
      );
    } else {
      this.vol.ellipsoid(lcx, lcy, lcz, rx * inv, ry * inv, rz * inv, colOrFn, mat);
    }
  }

  cylinderM(cx, cz, y0, y1, r0, r1, colOrFn, mat = MAT_MATTE) {
    const inv = this.invVoxel;
    const lcx = cx * inv - this.vx0;
    const lcz = cz * inv - this.vz0;
    const ly0 = y0 * inv - this.vy0;
    const ly1 = y1 * inv - this.vy0;
    if (typeof colOrFn === 'function') {
      const ox = this.vx0;
      const oy = this.vy0;
      const oz = this.vz0;
      this.vol.cylinder(
        lcx, lcz, ly0, ly1,
        r0 * inv, r1 * inv,
        (lx, ly, lz) => colOrFn(lx + ox, ly + oy, lz + oz),
        mat
      );
    } else {
      this.vol.cylinder(lcx, lcz, ly0, ly1, r0 * inv, r1 * inv, colOrFn, mat);
    }
  }

  lineM(x0, y0, z0, x1, y1, z1, r, colOrFn, mat = MAT_MATTE) {
    const inv = this.invVoxel;
    const ox = this.vx0;
    const oy = this.vy0;
    const oz = this.vz0;
    const fn = typeof colOrFn === 'function' ? (lx, ly, lz) => colOrFn(lx + ox, ly + oy, lz + oz) : colOrFn;
    this.vol.line(
      x0 * inv - ox, y0 * inv - oy, z0 * inv - oz,
      x1 * inv - ox, y1 * inv - oy, z1 * inv - oz,
      Math.max(0.62, r * inv),
      fn,
      mat
    );
  }
}

/**
 * Relative-meter builder anchored at worldPos (cx, _, cz) while using exact
 * canonical world Y elevations (or local Y when cx=0, cz=0).
 */
export class RelativeDioramaBuilder {
  constructor(worldPainter, cx = 0, cz = 0) {
    this.p = worldPainter;
    this.cx = cx;
    this.cz = cz;
  }

  overlaps(dx0, dz0, dx1, dz1, pad = 1.0) {
    if (typeof this.p.overlapsM === 'function') {
      return this.p.overlapsM(this.cx + dx0, this.cz + dz0, this.cx + dx1, this.cz + dz1, pad);
    }
    return true;
  }

  set(dx, y, dz, col, mat = MAT_MATTE) {
    this.p.setM(this.cx + dx, y, this.cz + dz, col, mat);
  }

  box(dx0, y0, dz0, dx1, y1, dz1, colOrFn, mat = MAT_MATTE) {
    this.p.boxM(this.cx + dx0, y0, this.cz + dz0, this.cx + dx1, y1, this.cz + dz1, colOrFn, mat);
  }

  carve(dx0, y0, dz0, dx1, y1, dz1) {
    this.p.carveM(this.cx + dx0, y0, this.cz + dz0, this.cx + dx1, y1, this.cz + dz1);
  }

  sphere(dx, y, dz, r, colOrFn, mat = MAT_MATTE) {
    this.p.sphereM(this.cx + dx, y, this.cz + dz, r, colOrFn, mat);
  }

  ellipsoid(dx, y, dz, rx, ry, rz, colOrFn, mat = MAT_MATTE) {
    this.p.ellipsoidM(this.cx + dx, y, this.cz + dz, rx, ry, rz, colOrFn, mat);
  }

  cyl(dx, dz, y0, y1, r0, r1, colOrFn, mat = MAT_MATTE) {
    this.p.cylinderM(this.cx + dx, this.cz + dz, y0, y1, r0, r1, colOrFn, mat);
  }

  line(dx0, y0, dz0, dx1, y1, dz1, r, colOrFn, mat = MAT_MATTE) {
    this.p.lineM(this.cx + dx0, y0, this.cz + dz0, this.cx + dx1, y1, this.cz + dz1, r, colOrFn, mat);
  }

  /**
   * Builds a stepped pyramidal / octagonal micro-voxel masonry spire or pitched turret cap
   * (100% stepped voxel courses — zero smooth low-poly cone!).
   */
  steppedPyramidalSpire(dx, dz, yBase, height, halfBaseW, colOrFn, mat = MAT_MATTE, octagonal = false) {
    const stepH = this.p.voxelSize || VOXEL_SIZE;
    const courses = Math.max(3, Math.round(height / stepH));
    for (let i = 0; i < courses; i++) {
      const t = i / courses;
      const y0 = yBase + i * stepH;
      const y1 = y0 + stepH * 1.04;
      const hw = Math.max(stepH * 0.75, halfBaseW * (1.0 - t * 0.88));
      if (octagonal) {
        this.cyl(dx, dz, y0, y1, hw * 1.05, hw * 0.98, colOrFn, mat);
      } else {
        this.box(dx - hw, y0, dz - hw, dx + hw, y1, dz + hw, colOrFn, mat);
      }
    }
  }

  /**
   * Builds a stepped double-pitched micro-voxel gable roof along Z or X.
   */
  steppedGableRoof(dx0, dz0, dx1, dz1, yEave, riseH, ridgeAxis, roofFn, trimFn = roofFn) {
    const stepH = this.p.voxelSize || VOXEL_SIZE;
    const courses = Math.max(3, Math.round(riseH / stepH));
    const cx = (dx0 + dx1) * 0.5;
    const cz = (dz0 + dz1) * 0.5;
    const halfSpan = ridgeAxis === 'z' ? (dx1 - dx0) * 0.5 : (dz1 - dz0) * 0.5;
    for (let i = 0; i <= courses; i++) {
      const t = i / courses;
      const hw = Math.max(stepH * 0.8, halfSpan * (1.0 - t * 0.92));
      const y0 = yEave + i * stepH;
      const y1 = y0 + stepH * 1.05;
      const fn = (i === 0 || i === courses) ? trimFn : roofFn;
      if (ridgeAxis === 'z') {
        this.box(cx - hw, y0, dz0, cx + hw, y1, dz1, fn, MAT_MATTE);
      } else {
        this.box(dx0, y0, cz - hw, dx1, y1, cz + hw, fn, MAT_MATTE);
      }
    }
  }

  /**
   * Builds a climbable micro-voxel wooden or iron ladder between bottomY and topY.
   */
  ladder(dx, dz, bottomY, topY, facing = 'S', isIron = false) {
    const railCol = isIron ? 0x525866 : 0x6b4628;
    const rungCol = isIron ? 0x8b95a5 : 0x8c5e38;
    const mat = isIron ? MAT_METAL : MAT_MATTE;
    const alongX = facing === 'N' || facing === 'S';
    if (alongX) {
      this.box(dx - 0.45, bottomY, dz - 0.14, dx - 0.20, topY + 0.5, dz + 0.14, railCol, mat);
      this.box(dx + 0.20, bottomY, dz - 0.14, dx + 0.45, topY + 0.5, dz + 0.14, railCol, mat);
      for (let y = bottomY + 0.35; y <= topY + 0.15; y += 0.48) {
        this.box(dx - 0.25, y, dz - 0.11, dx + 0.25, y + 0.20, dz + 0.12, rungCol, mat);
      }
    } else {
      this.box(dx - 0.14, bottomY, dz - 0.45, dx + 0.14, topY + 0.5, dz - 0.20, railCol, mat);
      this.box(dx - 0.14, bottomY, dz + 0.20, dx + 0.14, topY + 0.5, dz + 0.45, railCol, mat);
      for (let y = bottomY + 0.35; y <= topY + 0.15; y += 0.48) {
        this.box(dx - 0.11, y, dz - 0.25, dx + 0.12, y + 0.20, dz + 0.25, rungCol, mat);
      }
    }
  }

  /**
   * Builds stepped masonry or timber stairs along X or Z from yStart to yEnd.
   */
  stairs(dx0, dz0, dx1, dz1, yStart, yEnd, axis, colOrFn, mat = MAT_MATTE) {
    const stepUnit = Math.max(0.18, this.p.voxelSize || VOXEL_SIZE);
    const steps = Math.max(2, Math.round(Math.abs(yEnd - yStart) / stepUnit));
    for (let i = 0; i < steps; i++) {
      const t0 = i / steps;
      const t1 = (i + 1) / steps;
      const sy = yStart + (yEnd - yStart) * t1;
      const base = Math.min(yStart, yEnd);
      if (axis === 'z') {
        const zA = dz0 + (dz1 - dz0) * t0;
        const zB = dz0 + (dz1 - dz0) * t1;
        this.box(dx0, base, zA, dx1, sy, zB, colOrFn, mat);
      } else {
        const xA = dx0 + (dx1 - dx0) * t0;
        const xB = dx0 + (dx1 - dx0) * t1;
        this.box(xA, base, dz0, xB, sy, dz1, colOrFn, mat);
      }
    }
  }

  /**
   * Builds crenellated merlon parapets with optional overhanging corbel molding along a rectangular perimeter.
   */
  crenellations(dx0, dz0, dx1, dz1, deckY, wallH, merlonH, stoneFn, skipSides = {}) {
    const t = 0.54;
    if (!skipSides.north) {
      this.box(dx0, deckY, dz0, dx1, deckY + wallH, dz0 + t, stoneFn);
      for (let x = dx0; x <= dx1 - 0.72; x += 1.44) {
        this.box(x, deckY + wallH, dz0, Math.min(dx1, x + 0.76), deckY + wallH + merlonH, dz0 + t, stoneFn);
      }
    }
    if (!skipSides.south) {
      this.box(dx0, deckY, dz1 - t, dx1, deckY + wallH, dz1, stoneFn);
      for (let x = dx0; x <= dx1 - 0.72; x += 1.44) {
        this.box(x, deckY + wallH, dz1 - t, Math.min(dx1, x + 0.76), deckY + wallH + merlonH, dz1, stoneFn);
      }
    }
    if (!skipSides.west) {
      this.box(dx0, deckY, dz0, dx0 + t, deckY + wallH, dz1, stoneFn);
      for (let z = dz0; z <= dz1 - 0.72; z += 1.44) {
        this.box(dx0, deckY + wallH, z, dx0 + t, deckY + wallH + merlonH, Math.min(dz1, z + 0.76), stoneFn);
      }
    }
    if (!skipSides.east) {
      this.box(dx1 - t, deckY, dz0, dx1, deckY + wallH, dz1, stoneFn);
      for (let z = dz0; z <= dz1 - 0.72; z += 1.44) {
        this.box(dx1 - t, deckY + wallH, z, dx1, deckY + wallH + merlonH, Math.min(dz1, z + 0.76), stoneFn);
      }
    }
  }

  /**
   * Builds a wood cask/barrel with metallic iron hoops.
   */
  barrel(dx, yBase, dz, woodHex = 0x6e4726, hoopHex = 0x555b66) {
    this.cyl(dx, dz, yBase, yBase + 1.0, 0.45, 0.45, woodHex, MAT_MATTE);
    this.cyl(dx, dz, yBase + 0.2, yBase + 0.38, 0.48, 0.48, hoopHex, MAT_METAL);
    this.cyl(dx, dz, yBase + 0.65, yBase + 0.82, 0.48, 0.48, hoopHex, MAT_METAL);
  }

  /**
   * Builds a burning iron-cage brazier with wrought-iron rib bars and glowing coal/flame core.
   */
  brazier(dx, yBase, dz, flameColA = 0xff7b1f, flameColB = 0xffd166) {
    stampVoxelBurningIronCageBrazier(this, dx, yBase, dz, {
      scale: 0.92,
      flameHexA: flameColA,
      flameHexB: flameColB,
    });
  }

  /**
   * Builds a hanging wrought-iron prisoner cage suspended from chainTopY down to cageBaseY.
   */
  hangingIronCage(dx, dz, cageBaseY, chainTopY) {
    const ironDark = 0x3b404c;
    const ironMid = 0x555d6b;
    const cageH = 2.25;
    const r = 0.85;
    this.line(dx, cageBaseY + cageH + 0.35, dz, dx, chainTopY, dz, 0.16, ironMid, MAT_METAL);
    this.box(dx - r, cageBaseY, dz - r, dx + r, cageBaseY + 0.24, dz + r, ironDark, MAT_METAL);
    this.box(dx - r, cageBaseY + cageH, dz - r, dx + r, cageBaseY + cageH + 0.24, dz + r, ironDark, MAT_METAL);
    this.line(dx, cageBaseY + cageH + 0.24, dz, dx, cageBaseY + cageH + 0.48, dz, 0.26, ironMid, MAT_METAL);
    const offsets = [-r + 0.14, 0, r - 0.14];
    for (const ox of offsets) {
      for (const oz of offsets) {
        if (ox === 0 && oz === 0) continue;
        this.box(
          dx + ox - 0.11,
          cageBaseY + 0.24,
          dz + oz - 0.11,
          dx + ox + 0.11,
          cageBaseY + cageH,
          dz + oz + 0.11,
          ironMid,
          MAT_METAL
        );
      }
    }
    const midY = cageBaseY + 1.1;
    this.box(dx - r, midY, dz - r, dx + r, midY + 0.22, dz - r + 0.22, ironDark, MAT_METAL);
    this.box(dx - r, midY, dz + r - 0.22, dx + r, midY + 0.22, dz + r, ironDark, MAT_METAL);
    this.box(dx - r, midY, dz - r, dx - r + 0.22, midY + 0.22, dz + r, ironDark, MAT_METAL);
    this.box(dx + r - 0.22, midY, dz - r, dx + r, midY + 0.22, dz + r, ironDark, MAT_METAL);
  }
}

/* ============================================================================
 * SHARED 0.16m~0.18m MICRO-VOXEL HEAVY SIEGE & FORTIFICATION SCULPTING ARSENAL
 * (Reused across StrongholdsAndDungeonsB & HostileFactionsAndDarkDomains3D)
 * ========================================================================== */

function orientOffset(dx, dz, lx, lz, facing = 'S') {
  if (facing === 'N') return [dx - lx, dz - lz];
  if (facing === 'E') return [dx + lz, dz - lx];
  if (facing === 'W') return [dx - lz, dz + lx];
  return [dx + lx, dz + lz];
}

function stampOrientedBox(b, cx, yBase, cz, facing, lx0, ly0, lz0, lx1, ly1, lz1, colOrFn, mat = MAT_MATTE) {
  const [ax, az] = orientOffset(cx, cz, lx0, lz0, facing);
  const [bx, bz] = orientOffset(cx, cz, lx1, lz1, facing);
  b.box(
    Math.min(ax, bx),
    yBase + Math.min(ly0, ly1),
    Math.min(az, bz),
    Math.max(ax, bx),
    yBase + Math.max(ly0, ly1),
    Math.max(az, bz),
    colOrFn,
    mat
  );
}

function carveOrientedBox(b, cx, yBase, cz, facing, lx0, ly0, lz0, lx1, ly1, lz1) {
  const [ax, az] = orientOffset(cx, cz, lx0, lz0, facing);
  const [bx, bz] = orientOffset(cx, cz, lx1, lz1, facing);
  b.carve(
    Math.min(ax, bx),
    yBase + Math.min(ly0, ly1),
    Math.min(az, bz),
    Math.max(ax, bx),
    yBase + Math.max(ly0, ly1),
    Math.max(az, bz)
  );
}

function stampOrientedLine(b, cx, yBase, cz, facing, lx0, ly0, lz0, lx1, ly1, lz1, r, colOrFn, mat = MAT_MATTE) {
  const [ax, az] = orientOffset(cx, cz, lx0, lz0, facing);
  const [bx, bz] = orientOffset(cx, cz, lx1, lz1, facing);
  b.line(ax, yBase + ly0, az, bx, yBase + ly1, bz, r, colOrFn, mat);
}

/**
 * 1) Continuous -2.85m+ Stepped Ground-Hugging Foundation Skirt & Interlocking Courtyard Paving.
 */
export function stampVoxelSteppedFoundationSkirt(b, {
  halfX,
  halfZ,
  topY = 0.36,
  bottomY = -2.88,
  stoneFn,
  strataFn,
  pavingFn = null,
  octagonal = false,
  buttressPerSide = 4,
  roadCorridorHalfWidth = 0,
} = {}) {
  const bedrockFn = strataFn || stoneFn;
  const ashlarFn = stoneFn || strataFn;
  const courtFn = pavingFn || ashlarFn;
  const totalH = Math.max(0.72, topY - bottomY);
  const tier1Y = bottomY + totalH * 0.42;
  const tier2Y = bottomY + totalH * 0.76;

  if (octagonal) {
    const rOuter = Math.min(halfX, halfZ);
    b.cyl(0, 0, bottomY, tier1Y, rOuter, rOuter * 0.96, bedrockFn, MAT_MATTE);
    b.cyl(0, 0, tier1Y, tier2Y, rOuter * 0.95, rOuter * 0.90, ashlarFn, MAT_MATTE);
    b.cyl(0, 0, tier2Y, topY, rOuter * 0.90, rOuter * 0.87, courtFn, MAT_MATTE);
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const sx = Math.cos(ang) * (rOuter * 0.90);
      const sz = Math.sin(ang) * (rOuter * 0.90);
      b.box(sx - 0.95, bottomY, sz - 0.95, sx + 0.95, topY + 0.18, sz + 0.95, ashlarFn, MAT_MATTE);
    }
    return;
  }

  // Tier 1: Wide bedrock & battered earthwork skirt descending strictly to bottomY <= -2.88m
  b.box(-halfX, bottomY, -halfZ, halfX, tier1Y, halfZ, bedrockFn, MAT_MATTE);
  // Tier 2: Stepped dressed masonry plinth
  b.box(-halfX + 0.45, tier1Y, -halfZ + 0.45, halfX - 0.45, tier2Y, halfZ - 0.45, ashlarFn, MAT_MATTE);
  // Tier 3: Upper fortress terrace & coursed courtyard flagstone deck
  b.box(-halfX + 0.85, tier2Y, -halfZ + 0.85, halfX - 0.85, topY, halfZ - 0.85, courtFn, MAT_MATTE);

  // Battered perimeter buttress spurs anchoring all four sides down to bottomY
  const n = Math.max(2, buttressPerSide);
  const spurHalf = Math.min(1.15, Math.max(0.55, halfX * 0.08));
  for (let i = 0; i < n; i++) {
    const frac = n === 1 ? 0 : -0.78 + (1.56 * i) / (n - 1);
    const sx = frac * (halfX - 1.2);
    const sz = frac * (halfZ - 1.2);
    if (roadCorridorHalfWidth <= 0 || Math.abs(sx) > roadCorridorHalfWidth + spurHalf) {
      b.box(sx - spurHalf, bottomY, halfZ - spurHalf * 1.7, sx + spurHalf, topY + 0.18, halfZ, ashlarFn, MAT_MATTE);
      b.box(sx - spurHalf, bottomY, -halfZ, sx + spurHalf, topY + 0.18, -halfZ + spurHalf * 1.7, ashlarFn, MAT_MATTE);
    }
    b.box(halfX - spurHalf * 1.7, bottomY, sz - spurHalf, halfX, topY + 0.18, sz + spurHalf, ashlarFn, MAT_MATTE);
    b.box(-halfX, bottomY, sz - spurHalf, -halfX + spurHalf * 1.7, topY + 0.18, sz + spurHalf, ashlarFn, MAT_MATTE);
  }

  // Keep roadblock pass-through corridor flush at ground level while preserving -2.88m subterranean foundation
  if (roadCorridorHalfWidth > 0) {
    const rw = roadCorridorHalfWidth;
    if (topY > 0.16) {
      b.carve(-rw, 0.16, -halfZ - 0.2, rw, topY + 0.35, halfZ + 0.2);
    }
    b.box(-rw, -0.20, -halfZ, rw, 0.16, halfZ, courtFn, MAT_MATTE);
  }
}

/**
 * 2) Heavy Counterweight Giant Trebuchet (配重巨型投石机).
 */
export function stampVoxelCounterweightTrebuchet(b, dx, yBase, dz, {
  facing = 'S',
  scale = 1.0,
  timberFn = 0x4b3627,
  ironHex = 0x454d59,
  stoneFn = 0x4a505a,
  ammoGlowHex = 0xff6b1a,
} = {}) {
  const s = scale;
  // Base timber sill runners & crossbeams with iron corner brackets
  stampOrientedBox(b, dx, yBase, dz, facing, -1.95 * s, 0, -3.6 * s, -1.45 * s, 0.42 * s, 3.6 * s, timberFn, MAT_MATTE);
  stampOrientedBox(b, dx, yBase, dz, facing, 1.45 * s, 0, -3.6 * s, 1.95 * s, 0.42 * s, 3.6 * s, timberFn, MAT_MATTE);
  for (const czOff of [-3.2 * s, -0.6 * s, 0.9 * s, 3.2 * s]) {
    stampOrientedBox(b, dx, yBase, dz, facing, -2.0 * s, 0.04 * s, czOff - 0.25 * s, 2.0 * s, 0.44 * s, czOff + 0.25 * s, timberFn, MAT_MATTE);
    stampOrientedBox(b, dx, yBase, dz, facing, -2.04 * s, 0.06 * s, czOff - 0.28 * s, -1.40 * s, 0.46 * s, czOff + 0.28 * s, ironHex, MAT_METAL);
    stampOrientedBox(b, dx, yBase, dz, facing, 1.40 * s, 0.06 * s, czOff - 0.28 * s, 2.04 * s, 0.46 * s, czOff + 0.28 * s, ironHex, MAT_METAL);
  }
  // Center sling launch trough
  stampOrientedBox(b, dx, yBase, dz, facing, -0.55 * s, 0.08 * s, -3.3 * s, 0.55 * s, 0.32 * s, 1.6 * s, stoneFn, MAT_MATTE);

  // Twin A-frame upright standards & diagonal raking struts rising to trunnion axle (Y + 5.8m)
  const axleY = 5.8 * s;
  for (const side of [-1, 1]) {
    const lx = side * 1.62 * s;
    stampOrientedLine(b, dx, yBase, dz, facing, lx, 0.35 * s, -2.3 * s, lx, axleY, 0.15 * s, 0.25 * s, timberFn, MAT_MATTE);
    stampOrientedLine(b, dx, yBase, dz, facing, lx, 0.35 * s, 2.6 * s, lx, axleY, 0.15 * s, 0.25 * s, timberFn, MAT_MATTE);
    stampOrientedBox(b, dx, yBase, dz, facing, lx - 0.22 * s, 0.35 * s, -0.05 * s, lx + 0.22 * s, axleY + 0.42 * s, 0.38 * s, timberFn, MAT_MATTE);
    // Outrigger side brace
    stampOrientedLine(b, dx, yBase, dz, facing, side * 2.45 * s, 0.1 * s, 0.15 * s, lx, axleY * 0.72, 0.15 * s, 0.20 * s, timberFn, MAT_MATTE);
  }

  // Cold-forged iron main trunnion axle & bearing caps
  stampOrientedBox(b, dx, yBase, dz, facing, -1.95 * s, axleY - 0.22 * s, -0.06 * s, 1.95 * s, axleY + 0.22 * s, 0.36 * s, ironHex, MAT_METAL);

  // Inclined tapered timber throwing arm (short arm forward +Z holding counterweight, long arm cocked back/upward or raised forward)
  stampOrientedLine(b, dx, yBase, dz, facing, 0, axleY - 1.35 * s, 1.85 * s, 0, axleY + 4.45 * s, -4.35 * s, 0.26 * s, timberFn, MAT_MATTE);
  // Iron reinforcement collars & sling hook at throwing tip
  stampOrientedBox(b, dx, yBase, dz, facing, -0.26 * s, axleY + 4.25 * s, -4.55 * s, 0.26 * s, axleY + 4.68 * s, -4.10 * s, ironHex, MAT_METAL);
  stampOrientedLine(b, dx, yBase, dz, facing, 0, axleY + 4.35 * s, -4.40 * s, 0, 0.45 * s, -2.65 * s, 0.12 * s, 0x7c6a54, MAT_MATTE);

  // Swinging riveted-iron & dressed-stone Counterweight Hopper suspended from short arm end
  const hopperTopY = axleY - 1.55 * s;
  stampOrientedLine(b, dx, yBase, dz, facing, -0.55 * s, axleY - 1.25 * s, 1.75 * s, -0.55 * s, hopperTopY, 1.75 * s, 0.15 * s, ironHex, MAT_METAL);
  stampOrientedLine(b, dx, yBase, dz, facing, 0.55 * s, axleY - 1.25 * s, 1.75 * s, 0.55 * s, hopperTopY, 1.75 * s, 0.15 * s, ironHex, MAT_METAL);
  stampOrientedBox(b, dx, yBase, dz, facing, -0.92 * s, hopperTopY - 2.05 * s, 0.95 * s, 0.92 * s, hopperTopY, 2.55 * s, stoneFn, MAT_MATTE);
  stampOrientedBox(b, dx, yBase, dz, facing, -0.98 * s, hopperTopY - 2.10 * s, 0.90 * s, 0.98 * s, hopperTopY - 1.78 * s, 2.60 * s, ironHex, MAT_METAL);
  stampOrientedBox(b, dx, yBase, dz, facing, -0.98 * s, hopperTopY - 0.30 * s, 0.90 * s, 0.98 * s, hopperTopY + 0.04 * s, 2.60 * s, ironHex, MAT_METAL);

  // Rear windlass winch drum + stacked fire-pot / stone ammunition pile
  stampOrientedBox(b, dx, yBase, dz, facing, -1.65 * s, 0.72 * s, -3.25 * s, 1.65 * s, 1.12 * s, -2.85 * s, ironHex, MAT_METAL);
  const [ammoX, ammoZ] = orientOffset(dx, dz, 2.55 * s, -1.6 * s, facing);
  b.sphere(ammoX, yBase + 0.42 * s, ammoZ, 0.42 * s, stoneFn, MAT_MATTE);
  b.sphere(ammoX, yBase + 0.42 * s, ammoZ + 0.82 * s, 0.42 * s, stoneFn, MAT_MATTE);
  if (ammoGlowHex) {
    b.sphere(ammoX, yBase + 1.02 * s, ammoZ + 0.40 * s, 0.36 * s, ammoGlowHex, MAT_EMISSIVE);
  }
}

/**
 * 3) Torsion Siege Ballista (扭力攻城床弩).
 */
export function stampVoxelTorsionBallista(b, dx, yBase, dz, {
  facing = 'S',
  scale = 1.0,
  timberFn = 0x523b2b,
  ironHex = 0x48505e,
  bronzeHex = 0x4b6e60,
  boltTipHex = 0x7c8696,
} = {}) {
  const s = scale;
  // Iron-shod tripod mount & swivel pintle post
  stampOrientedBox(b, dx, yBase, dz, facing, -0.36 * s, 0, -0.36 * s, 0.36 * s, 1.18 * s, 0.36 * s, ironHex, MAT_METAL);
  stampOrientedLine(b, dx, yBase, dz, facing, 0, 0.85 * s, 0, -1.05 * s, 0.05 * s, -1.05 * s, 0.16 * s, timberFn, MAT_MATTE);
  stampOrientedLine(b, dx, yBase, dz, facing, 0, 0.85 * s, 0, 1.05 * s, 0.05 * s, -1.05 * s, 0.16 * s, timberFn, MAT_MATTE);
  stampOrientedLine(b, dx, yBase, dz, facing, 0, 0.85 * s, 0, 0, 0.05 * s, 1.15 * s, 0.16 * s, timberFn, MAT_MATTE);

  // Main stock slider beam & rear ratchet winch block
  stampOrientedBox(b, dx, yBase, dz, facing, -0.26 * s, 1.12 * s, -1.75 * s, 0.26 * s, 1.48 * s, 1.55 * s, timberFn, MAT_MATTE);
  stampOrientedBox(b, dx, yBase, dz, facing, -0.46 * s, 1.10 * s, -1.85 * s, 0.46 * s, 1.56 * s, -1.30 * s, ironHex, MAT_METAL);

  // Front torsion head frame & twin bronze/iron vertical torsion skein drums
  stampOrientedBox(b, dx, yBase, dz, facing, -1.05 * s, 1.02 * s, 0.85 * s, 1.05 * s, 1.66 * s, 1.42 * s, ironHex, MAT_METAL);
  for (const side of [-1, 1]) {
    const [sx, sz] = orientOffset(dx, dz, side * 0.78 * s, 1.14 * s, facing);
    b.cyl(sx, sz, yBase + 0.88 * s, yBase + 1.84 * s, 0.28 * s, 0.28 * s, bronzeHex, MAT_METAL);
    // Swept composite bow arm
    stampOrientedLine(b, dx, yBase, dz, facing, side * 0.82 * s, 1.36 * s, 1.18 * s, side * 2.05 * s, 1.42 * s, 0.22 * s, 0.16 * s, timberFn, MAT_MATTE);
    // Taut bowstring
    stampOrientedLine(b, dx, yBase, dz, facing, side * 1.98 * s, 1.40 * s, 0.24 * s, 0, 1.42 * s, -0.95 * s, 0.09 * s, 0x9c8e78, MAT_MATTE);
  }

  // Loaded heavy iron-headed siege bolt
  stampOrientedLine(b, dx, yBase, dz, facing, 0, 1.52 * s, -0.95 * s, 0, 1.56 * s, 2.05 * s, 0.11 * s, boltTipHex, MAT_METAL);
  stampOrientedBox(b, dx, yBase, dz, facing, -0.18 * s, 1.46 * s, 1.85 * s, 0.18 * s, 1.66 * s, 2.26 * s, boltTipHex, MAT_METAL);
}

/**
 * 4) Pointed-Arch Gothic Wrought-Iron Portcullis (尖拱铁闸门).
 */
export function stampVoxelPointedArchPortcullis(b, dx, yBase, dz, {
  facing = 'S',
  clearWidthM = 3.8,
  archHeightM = 5.2,
  wallThickM = 1.4,
  stoneFn = 0x464d57,
  trimFn = 0x5c6572,
  ironHex = 0x3f4652,
  raisedRatio = 0.38,
} = {}) {
  const hw = clearWidthM * 0.5;
  const ht = wallThickM * 0.5;
  const springY = archHeightM * 0.58;

  // Carve lower rectangular portal & stepped pointed Gothic lancet arch opening
  carveOrientedBox(b, dx, yBase, dz, facing, -hw, 0, -ht - 0.18, hw, springY, ht + 0.18);
  const archSteps = Math.max(5, Math.round((archHeightM - springY) / 0.18));
  for (let i = 0; i < archSteps; i++) {
    const t = i / archSteps;
    const spanHalf = Math.max(0.22, hw * (1.0 - Math.pow(t, 1.15)));
    const y0 = springY + t * (archHeightM - springY);
    const y1 = y0 + ((archHeightM - springY) / archSteps) * 1.15;
    carveOrientedBox(b, dx, yBase, dz, facing, -spanHalf, y0, -ht - 0.18, spanHalf, y1, ht + 0.18);
    // Pointed arch stepped stone voussoir hood-molding on front & back faces
    stampOrientedBox(b, dx, yBase, dz, facing, -spanHalf - 0.42, y0, ht - 0.24, -spanHalf, y1, ht + 0.16, trimFn, MAT_MATTE);
    stampOrientedBox(b, dx, yBase, dz, facing, spanHalf, y0, ht - 0.24, spanHalf + 0.42, y1, ht + 0.16, trimFn, MAT_MATTE);
  }
  // Keystone finial
  stampOrientedBox(b, dx, yBase, dz, facing, -0.32, archHeightM - 0.1, ht - 0.28, 0.32, archHeightM + 0.65, ht + 0.24, trimFn, MAT_MATTE);

  // Side vertical portcullis stone & iron guide tracks
  stampOrientedBox(b, dx, yBase, dz, facing, -hw - 0.36, 0, -0.18, -hw + 0.04, archHeightM, 0.18, stoneFn, MAT_MATTE);
  stampOrientedBox(b, dx, yBase, dz, facing, hw - 0.04, 0, -0.18, hw + 0.36, archHeightM, 0.18, stoneFn, MAT_MATTE);

  // Latticework Wrought-Iron Portcullis with pointed bottom fangs
  const gateBottomY = Math.max(1.55, archHeightM * raisedRatio);
  for (let lx = -hw + 0.38; lx <= hw - 0.36; lx += 0.64) {
    stampOrientedBox(b, dx, yBase, dz, facing, lx - 0.10, gateBottomY, -0.12, lx + 0.10, archHeightM - 0.18, 0.12, ironHex, MAT_METAL);
    stampOrientedBox(b, dx, yBase, dz, facing, lx - 0.06, gateBottomY - 0.36, -0.09, lx + 0.06, gateBottomY, 0.09, ironHex, MAT_METAL);
  }
  for (let ly = gateBottomY + 0.28; ly <= archHeightM - 0.45; ly += 0.86) {
    stampOrientedBox(b, dx, yBase, dz, facing, -hw + 0.12, ly, -0.14, hw - 0.12, ly + 0.20, 0.14, ironHex, MAT_METAL);
  }
}

/**
 * 5) Gargoyle Cornice Waterspout Sculpture (滴水兽檐角).
 */
export function stampVoxelGargoyleCornice(b, dx, yCornice, dz, {
  facing = 'S',
  scale = 1.0,
  stoneFn = 0x4c535e,
  trimFn = 0x616978,
  eyeGlowHex = null,
} = {}) {
  const s = scale;
  // Stepped corbel bracket
  stampOrientedBox(b, dx, yCornice, dz, facing, -0.45 * s, -0.54 * s, -0.25 * s, 0.45 * s, 0.0, 0.65 * s, stoneFn, MAT_MATTE);
  stampOrientedBox(b, dx, yCornice, dz, facing, -0.52 * s, -0.18 * s, 0.0, 0.52 * s, 0.18 * s, 1.15 * s, trimFn, MAT_MATTE);
  // Crouching gargoyle torso & folded bat-wing ridges
  stampOrientedBox(b, dx, yCornice, dz, facing, -0.38 * s, 0.18 * s, 0.15 * s, 0.38 * s, 0.82 * s, 1.05 * s, stoneFn, MAT_MATTE);
  for (const side of [-1, 1]) {
    stampOrientedLine(b, dx, yCornice, dz, facing, side * 0.34 * s, 0.45 * s, 0.35 * s, side * 0.78 * s, 1.25 * s, -0.15 * s, 0.16 * s, trimFn, MAT_MATTE);
    stampOrientedLine(b, dx, yCornice, dz, facing, side * 0.22 * s, 0.85 * s, 1.18 * s, side * 0.42 * s, 1.38 * s, 0.92 * s, 0.11 * s, trimFn, MAT_MATTE);
  }
  // Jutting open-jawed gargoyle head & waterspout tongue
  stampOrientedBox(b, dx, yCornice, dz, facing, -0.28 * s, 0.48 * s, 0.98 * s, 0.28 * s, 0.96 * s, 1.62 * s, trimFn, MAT_MATTE);
  carveOrientedBox(b, dx, yCornice, dz, facing, -0.16 * s, 0.56 * s, 1.34 * s, 0.16 * s, 0.74 * s, 1.68 * s);
  if (eyeGlowHex) {
    const [exL, ezL] = orientOffset(dx, dz, -0.18 * s, 1.44 * s, facing);
    const [exR, ezR] = orientOffset(dx, dz, 0.18 * s, 1.44 * s, facing);
    b.set(exL, yCornice + 0.82 * s, ezL, eyeGlowHex, MAT_EMISSIVE);
    b.set(exR, yCornice + 0.82 * s, ezR, eyeGlowHex, MAT_EMISSIVE);
  }
}

/**
 * 6) Gothic Flying Buttress & Pinnacle Pier (哥特飞扶壁).
 */
export function stampVoxelGothicFlyingButtress(b, dxWall, yBase, dz, side = 1, {
  reachM = 3.8,
  pierH = 7.6,
  wallAttachY = 10.2,
  stoneFn = 0x48505a,
  trimFn = 0x5f6875,
} = {}) {
  const sgn = side >= 0 ? 1 : -1;
  const outerX = dxWall + sgn * reachM;
  // Outer stepped buttress pier
  b.box(outerX - 0.72, yBase, dz - 0.72, outerX + 0.72, yBase + pierH * 0.55, dz + 0.72, stoneFn, MAT_MATTE);
  b.box(outerX - 0.56, yBase + pierH * 0.55, dz - 0.56, outerX + 0.56, yBase + pierH, dz + 0.56, stoneFn, MAT_MATTE);
  // Stepped Gothic pinnacle cap (weighting down the outer pier)
  b.steppedPyramidalSpire(outerX, dz, yBase + pierH, 2.4, 0.62, trimFn, MAT_MATTE, false);

  // Curved stepped double-tier Gothic flying arch bracing the high wall
  const segs = 10;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const x = outerX + (dxWall - outerX) * t;
    const archCamber = Math.sin(t * Math.PI) * 0.72;
    const yFlyer = yBase + pierH * 0.74 + (wallAttachY - (yBase + pierH * 0.74)) * t + archCamber;
    b.box(x - 0.28, yFlyer - 0.32, dz - 0.42, x + 0.28, yFlyer + 0.34, dz + 0.42, i % 2 === 0 ? trimFn : stoneFn, MAT_MATTE);
    if (pierH >= 7.0) {
      const yLower = yBase + pierH * 0.42 + (wallAttachY * 0.66 - (yBase + pierH * 0.42)) * t + archCamber * 0.65;
      b.box(x - 0.24, yLower - 0.26, dz - 0.36, x + 0.24, yLower + 0.26, dz + 0.36, stoneFn, MAT_MATTE);
    }
  }
}

/**
 * 7) Dry Spiked Defensive Moat (干涸尖桩护城壕沟).
 */
export function stampVoxelDrySpikedMoat(b, dx0, dz0, dx1, dz1, yDeck, {
  depthM = 1.55,
  revetStoneFn = 0x3b414a,
  mudFn = 0x302924,
  stakeHex = 0x453224,
  boneTipHex = 0xc9c0ab,
  bridgeClearX0 = -2.3,
  bridgeClearX1 = 2.3,
} = {}) {
  const loX = Math.min(dx0, dx1);
  const hiX = Math.max(dx0, dx1);
  const loZ = Math.min(dz0, dz1);
  const hiZ = Math.max(dz0, dz1);
  const floorY = yDeck - depthM;

  // Carve dry trench & line scarp/counterscarp walls + trench mud floor
  b.carve(loX + 0.54, floorY + 0.22, loZ + 0.54, hiX - 0.54, yDeck + 0.28, hiZ - 0.54);
  b.box(loX, floorY, loZ, hiX, floorY + 0.26, hiZ, mudFn, MAT_MATTE);
  b.box(loX, floorY, loZ, hiX, yDeck + 0.18, loZ + 0.54, revetStoneFn, MAT_MATTE);
  b.box(loX, floorY, hiZ - 0.54, hiX, yDeck + 0.18, hiZ, revetStoneFn, MAT_MATTE);
  b.box(loX, floorY, loZ, loX + 0.54, yDeck + 0.18, hiZ, revetStoneFn, MAT_MATTE);
  b.box(hiX - 0.54, floorY, loZ, hiX, yDeck + 0.18, hiZ, revetStoneFn, MAT_MATTE);

  // Staggered rows of angled charred-timber & bone punji stakes inside the dry moat
  let idx = 0;
  for (let x = loX + 1.1; x <= hiX - 1.1; x += 1.35) {
    if (x > bridgeClearX0 - 0.45 && x < bridgeClearX1 + 0.45) continue;
    for (let z = loZ + 1.05; z <= hiZ - 1.05; z += 1.25) {
      const tiltZ = ((idx & 1) === 0 ? 0.36 : -0.36);
      const tiltX = ((idx & 2) === 0 ? 0.18 : -0.18);
      b.line(x, floorY + 0.15, z, x + tiltX, floorY + depthM * 0.74, z + tiltZ, 0.15, stakeHex, MAT_MATTE);
      b.line(
        x + tiltX * 0.85,
        floorY + depthM * 0.62,
        z + tiltZ * 0.85,
        x + tiltX * 1.18,
        floorY + depthM * 0.94,
        z + tiltZ * 1.18,
        0.12,
        (idx % 3 === 0) ? boneTipHex : stakeHex,
        MAT_MATTE
      );
      idx++;
    }
  }
}

/**
 * 8) Chain-Drawbridge Barbican Forework (吊桥铁索瓮城).
 */
export function stampVoxelChainDrawbridgeBarbican(b, dx, yBase, dz, {
  facing = 'S',
  widthM = 10.8,
  depthM = 5.4,
  heightM = 8.4,
  drawbridgeLenM = 4.2,
  stoneFn = 0x3e444e,
  trimFn = 0x545c69,
  timberFn = 0x4e3829,
  ironHex = 0x414854,
  chainHex = 0x677080,
  eyeGlowHex = null,
} = {}) {
  const hw = widthM * 0.5;
  const hd = depthM * 0.5;
  const clearHalfW = 1.85;

  // Twin flanking barbican bastion towers & upper murder-hole bridge block
  for (const side of [-1, 1]) {
    const lx0 = side < 0 ? -hw : clearHalfW;
    const lx1 = side < 0 ? -clearHalfW : hw;
    // Battered base plinth
    stampOrientedBox(b, dx, yBase, dz, facing, lx0 - 0.25, -0.36, -hd - 0.25, lx1 + 0.25, heightM * 0.32, hd + 0.25, trimFn, MAT_MATTE);
    // Main tower masonry shaft
    stampOrientedBox(b, dx, yBase, dz, facing, lx0, 0, -hd, lx1, heightM, hd, stoneFn, MAT_MATTE);
    // Arrow-slit embrasure on front face
    const midTowerX = (lx0 + lx1) * 0.5;
    carveOrientedBox(b, dx, yBase, dz, facing, midTowerX - 0.16, heightM * 0.42, hd - 0.65, midTowerX + 0.16, heightM * 0.68, hd + 0.35);
    // Overhanging corbeled machicolation & crenellated merlons atop each tower
    stampOrientedBox(b, dx, yBase, dz, facing, lx0 - 0.24, heightM - 0.36, -hd - 0.24, lx1 + 0.24, heightM + 0.18, hd + 0.24, trimFn, MAT_MATTE);
    for (let mx = lx0 - 0.18; mx <= lx1 - 0.45; mx += 1.25) {
      stampOrientedBox(b, dx, yBase, dz, facing, mx, heightM + 0.18, hd - 0.30, mx + 0.68, heightM + 0.92, hd + 0.24, stoneFn, MAT_MATTE);
      stampOrientedBox(b, dx, yBase, dz, facing, mx, heightM + 0.18, -hd - 0.24, mx + 0.68, heightM + 0.92, -hd + 0.30, stoneFn, MAT_MATTE);
    }
    // Corner Gargoyle Cornice projecting from outer front tower corner
    const [gx, gz] = orientOffset(dx, dz, side * (hw - 0.35), hd + 0.1, facing);
    stampVoxelGargoyleCornice(b, gx, yBase + heightM - 0.54, gz, {
      facing,
      scale: 0.9,
      stoneFn,
      trimFn,
      eyeGlowHex,
    });
  }

  // Central connecting gatehouse bridge above portal
  stampOrientedBox(b, dx, yBase, dz, facing, -clearHalfW, heightM * 0.58, -hd, clearHalfW, heightM * 0.92, hd, stoneFn, MAT_MATTE);
  for (let mx = -clearHalfW; mx <= clearHalfW - 0.5; mx += 1.2) {
    stampOrientedBox(b, dx, yBase, dz, facing, mx, heightM * 0.92, hd - 0.36, mx + 0.65, heightM * 0.92 + 0.72, hd + 0.18, trimFn, MAT_MATTE);
  }

  // Pointed-Arch Gothic Wrought-Iron Portcullis inside the barbican passage
  const [px, pz] = orientOffset(dx, dz, 0, hd * 0.45, facing);
  stampVoxelPointedArchPortcullis(b, px, yBase, pz, {
    facing,
    clearWidthM: clearHalfW * 2.0,
    archHeightM: heightM * 0.66,
    wallThickM: depthM * 0.55,
    stoneFn,
    trimFn,
    ironHex,
    raisedRatio: 0.40,
  });

  // Heavy Iron-Banded Timber Drawbridge spanning outward across the dry spiked moat + taut iron winch chains
  const dbEnd = hd + drawbridgeLenM;
  stampOrientedBox(b, dx, yBase, dz, facing, -clearHalfW - 0.15, -0.22, hd - 0.2, clearHalfW + 0.15, 0.16, dbEnd, timberFn, MAT_MATTE);
  for (let bz = hd + 0.45; bz <= dbEnd - 0.35; bz += 1.15) {
    stampOrientedBox(b, dx, yBase, dz, facing, -clearHalfW - 0.20, -0.05, bz, clearHalfW + 0.20, 0.20, bz + 0.22, ironHex, MAT_METAL);
  }
  for (const side of [-1, 1]) {
    const cxEdge = side * (clearHalfW + 0.08);
    stampOrientedBox(b, dx, yBase, dz, facing, cxEdge - 0.14, 0.16, hd, cxEdge + 0.14, 0.52, dbEnd, ironHex, MAT_METAL);
    stampOrientedLine(
      b,
      dx,
      yBase,
      dz,
      facing,
      cxEdge,
      0.42,
      dbEnd - 0.45,
      side * (clearHalfW + 0.35),
      heightM * 0.78,
      hd + 0.05,
      0.16,
      chainHex,
      MAT_METAL
    );
  }
}

/**
 * 9) Trophy War-Banner Array (战利品旗阵).
 */
export function stampVoxelTrophyBannerArray(b, dx, yBase, dz, {
  facing = 'S',
  count = 3,
  spacingM = 1.95,
  poleH = 5.8,
  bannerHexA = 0x6b2219,
  bannerHexB = 0x521a14,
  ironHex = 0x454d59,
  boneHex = 0xcfc6b2,
  stoneFn = 0x3d434d,
} = {}) {
  const halfSpan = ((count - 1) * spacingM) * 0.5;
  stampOrientedBox(b, dx, yBase, dz, facing, -halfSpan - 0.75, 0, -0.55, halfSpan + 0.75, 0.54, 0.55, stoneFn, MAT_MATTE);

  for (let i = 0; i < count; i++) {
    const lx = -halfSpan + i * spacingM;
    const h = poleH + ((i === Math.floor(count * 0.5)) ? 0.85 : 0);
    // Iron pike shaft & crossbar
    stampOrientedBox(b, dx, yBase, dz, facing, lx - 0.11, 0.45, -0.11, lx + 0.11, h, 0.11, ironHex, MAT_METAL);
    stampOrientedBox(b, dx, yBase, dz, facing, lx - 0.78, h - 0.62, -0.10, lx + 0.78, h - 0.42, 0.10, ironHex, MAT_METAL);
    // Horned skull / pike finial
    stampOrientedBox(b, dx, yBase, dz, facing, lx - 0.22, h, -0.18, lx + 0.22, h + 0.46, 0.22, boneHex, MAT_MATTE);
    // Stepped 3D swallowtail tattered war banner cloth
    const clothTop = h - 0.62;
    const clothBot = Math.max(1.25, h - 3.45);
    stampOrientedBox(
      b,
      dx,
      yBase,
      dz,
      facing,
      lx - 0.66,
      clothBot + 0.75,
      0.06,
      lx + 0.66,
      clothTop,
      0.26,
      (vx, vy, vz) => (((vx + vy + vz) & 2) === 0 ? bannerHexA : bannerHexB),
      MAT_MATTE
    );
    // Swallowtail tattered lower tails
    stampOrientedBox(b, dx, yBase, dz, facing, lx - 0.66, clothBot, 0.10, lx - 0.16, clothBot + 0.75, 0.28, bannerHexA, MAT_MATTE);
    stampOrientedBox(b, dx, yBase, dz, facing, lx + 0.16, clothBot + 0.18, 0.10, lx + 0.66, clothBot + 0.75, 0.28, bannerHexB, MAT_MATTE);
    // Captured round shield trophy mounted on pike breast
    const [sx, sz] = orientOffset(dx, dz, lx, 0.24, facing);
    b.sphere(sx, yBase + clothTop - 0.35, sz, 0.34, ironHex, MAT_METAL);
  }
}

/**
 * 10) Burning Iron-Cage Brazier (燃烧铁笼火盆).
 */
export function stampVoxelBurningIronCageBrazier(b, dx, yBase, dz, {
  scale = 1.0,
  ironHex = 0x3e4552,
  stoneFn = 0x484f5c,
  flameHexA = 0xff6e1a,
  flameHexB = 0xffc44d,
} = {}) {
  const s = scale;
  // Stepped stone plinth & wrought-iron pedestal stem
  b.box(dx - 0.62 * s, yBase, dz - 0.62 * s, dx + 0.62 * s, yBase + 0.34 * s, dz + 0.62 * s, stoneFn, MAT_MATTE);
  b.box(dx - 0.24 * s, yBase + 0.32 * s, dz - 0.24 * s, dx + 0.24 * s, yBase + 0.88 * s, dz + 0.24 * s, ironHex, MAT_METAL);

  // Ribbed wrought-iron fire cage basket
  const r = 0.56 * s;
  const basketY0 = yBase + 0.86 * s;
  const basketY1 = yBase + 1.72 * s;
  b.box(dx - r, basketY0, dz - r, dx + r, basketY0 + 0.20 * s, dz + r, ironHex, MAT_METAL);
  // 8 perimeter vertical iron cage bars + upper iron hoop
  const barCoords = [
    [-r, -r], [0, -r], [r, -r],
    [-r, 0],           [r, 0],
    [-r, r],  [0, r],  [r, r],
  ];
  for (const [bx, bz] of barCoords) {
    b.box(
      dx + bx - 0.10 * s,
      basketY0 + 0.18 * s,
      dz + bz - 0.10 * s,
      dx + bx + 0.10 * s,
      basketY1 + 0.16 * s,
      dz + bz + 0.10 * s,
      ironHex,
      MAT_METAL
    );
  }
  b.box(dx - r - 0.04 * s, basketY1 - 0.16 * s, dz - r - 0.04 * s, dx + r + 0.04 * s, basketY1 + 0.04 * s, dz - r + 0.16 * s, ironHex, MAT_METAL);
  b.box(dx - r - 0.04 * s, basketY1 - 0.16 * s, dz + r - 0.16 * s, dx + r + 0.04 * s, basketY1 + 0.04 * s, dz + r + 0.04 * s, ironHex, MAT_METAL);
  b.box(dx - r - 0.04 * s, basketY1 - 0.16 * s, dz - r - 0.04 * s, dx - r + 0.16 * s, basketY1 + 0.04 * s, dz + r + 0.04 * s, ironHex, MAT_METAL);
  b.box(dx + r - 0.16 * s, basketY1 - 0.16 * s, dz - r - 0.04 * s, dx + r + 0.04 * s, basketY1 + 0.04 * s, dz + r + 0.04 * s, ironHex, MAT_METAL);

  // Glowing coal bed & stepped micro-voxel flame tongues inside the iron cage
  const flameFn = (vx, vy, vz) => (((vx + vy + vz) & 1) === 0 ? flameHexA : flameHexB);
  b.box(dx - 0.36 * s, basketY0 + 0.20 * s, dz - 0.36 * s, dx + 0.36 * s, basketY1 + 0.18 * s, dz + 0.36 * s, flameFn, MAT_EMISSIVE);
  b.box(dx - 0.22 * s, basketY1 + 0.18 * s, dz - 0.22 * s, dx + 0.22 * s, basketY1 + 0.62 * s, dz + 0.22 * s, flameHexB, MAT_EMISSIVE);
}

export const HOSTILE_SIEGE_VOXEL_KIT = Object.freeze({
  modulateStoneHex,
  createWeatherVariedStoneSampler,
  stampVoxelSteppedFoundationSkirt,
  stampVoxelCounterweightTrebuchet,
  stampVoxelTorsionBallista,
  stampVoxelPointedArchPortcullis,
  stampVoxelGargoyleCornice,
  stampVoxelGothicFlyingButtress,
  stampVoxelDrySpikedMoat,
  stampVoxelChainDrawbridgeBarbican,
  stampVoxelTrophyBannerArray,
  stampVoxelBurningIronCageBrazier,
});

/* ============================================================================
 * Shared Standalone THREE.Group Assembly Helper for All 6 Group-B Strongholds
 * ========================================================================== */

function assembleStrongholdThreeGroup({
  id,
  worldPos,
  halfX,
  halfZ,
  minWorldY,
  maxWorldY,
  stampFn,
  lights = [],
  materials = {},
  variantSeed = 0,
}) {
  const sx = Math.max(8, Math.round((halfX * 2) / VOXEL_SIZE));
  const sy = Math.max(8, Math.round((maxWorldY - minWorldY) / VOXEL_SIZE));
  const sz = Math.max(8, Math.round((halfZ * 2) / VOXEL_SIZE));

  const volume = new MicroVoxelVolume(sx, sy, sz);
  const painter = new StandaloneVolumeWorldPainter(
    volume,
    worldPos.x - halfX,
    minWorldY,
    worldPos.z - halfZ,
    VOXEL_SIZE
  );
  stampFn(painter, worldPos, variantSeed);

  const normMaterials = materials && typeof materials === 'object'
    ? {
        pbrMaterial: materials.pbrMaterial || materials.solidMaterial,
        emissiveMaterial: materials.emissiveMaterial,
      }
    : {};

  const originOffset = {
    x: painter.alignedMinX - worldPos.x,
    y: painter.alignedMinY - worldPos.y,
    z: painter.alignedMinZ - worldPos.z,
  };

  const group = buildVoxelMeshGroup(volume, VOXEL_SIZE, originOffset, normMaterials);
  group.name = id;
  group.position.set(worldPos.x, worldPos.y, worldPos.z);
  group.userData.complexId = id;
  group.userData.worldPos = { ...worldPos };
  group.userData.voxelSize = VOXEL_SIZE;
  group.userData.boundsM = {
    minX: worldPos.x - halfX,
    maxX: worldPos.x + halfX,
    minY: minWorldY,
    maxY: maxWorldY,
    minZ: worldPos.z - halfZ,
    maxZ: worldPos.z + halfZ,
  };

  for (let i = 0; i < lights.length; i++) {
    const l = lights[i];
    const pt = new THREE.PointLight(l.color, l.intensity ?? 1.8, l.distance ?? 16, 2.0);
    pt.position.set(l.dx, l.y - worldPos.y, l.dz);
    pt.castShadow = false;
    pt.name = `${id}_light_${i}`;
    group.add(pt);
  }

  return group;
}

/* ============================================================================
 * 1. dungeon_ironthorn_tollgate (铁荆棘税关吊桥堡 / Ironthorn Tollgate Keep)
 *    worldPos: { x: 75, y: 7.0, z: -135 }  |  minWorldY: 2.5 (-4.5m skirt!)
 * ========================================================================== */

function stampIronthornTollgate(painter, wp, variantSeed = 0) {
  const b = new RelativeDioramaBuilder(painter, wp.x, wp.z);
  if (!b.overlaps(-17, -16, 17, 16)) return;

  const cliffFn = makeStrataSampler([0x3c3a37, 0x4a4742, 0x56524c, 0x353330], variantSeed + 11);
  const keepStone = makeAshlarSampler([0x4c4a46, 0x585550, 0x42403d, 0x625e58], 0x34322f, variantSeed + 17);
  const quoinStone = makeAshlarSampler([0x66625c, 0x706b64], 0x45423e, variantSeed + 19);
  const cobbleFn = makeAshlarSampler([0x464440, 0x524f4a, 0x3d3b38], 0x2f2d2b, variantSeed + 23);
  const oakPlank = makePlankSampler([0x593d27, 0x66462d, 0x4a3220], 'x', variantSeed + 29);
  const darkTimber = 0x422d1d;
  const ironDark = 0x3d434e;
  const ironBright = 0x687080;

  // 1. Continuous Stepped Canyon Gorge Floor & -4.5m Foundation Skirt (Y = 2.5..3.5m)
  b.box(-16.8, 2.5, -15.8, 16.8, 3.1, 15.8, cliffFn);
  b.box(-16.4, 3.1, -15.4, 16.4, 3.5, 15.4, cliffFn);
  // Spiked Dry Gorge Moat Obstacles directly under the drawbridge (dz in [+2.4, +7.6], leaving ladders clear!)
  for (let sx = -9.5; sx <= 9.5; sx += 1.6) {
    if (Math.abs(sx + 5.0) < 1.2 || Math.abs(sx - 12.7) < 1.4) continue;
    b.line(sx, 3.45, 3.4, sx + 0.18, 4.65, 3.9, 0.15, darkTimber, MAT_MATTE);
    b.line(sx + 0.5, 3.45, 6.2, sx + 0.32, 4.65, 5.7, 0.15, darkTimber, MAT_MATTE);
  }
  b.ellipsoid(-7.5, 3.75, 5.2, 1.5, 0.72, 1.15, cliffFn);
  b.ellipsoid(6.8, 3.75, 6.4, 1.35, 0.68, 1.25, cliffFn);

  // West & East high canyon walls framing the pass (Y = 3.5..9.5m)
  b.box(-16.5, 3.5, -15.5, -11.5, 9.25, 15.5, cliffFn);
  b.box(11.5, 3.5, -15.5, 16.5, 7.0, 15.5, cliffFn);
  b.box(11.5, 3.5, -15.5, 16.5, 9.0, -5.0, cliffFn);
  b.box(14.5, 7.0, -5.0, 16.5, 9.25, 15.5, cliffFn);
  b.box(-16.25, 9.25, -15.0, -12.0, 9.5, 14.5, 0x465c2b);
  b.box(11.5, 7.0, -4.5, 14.5, 7.25, 5.5, cobbleFn);

  // 2. South Road Approach Abutment & Trophy Banner Array (dz in [+8.5, +15.5], Y = 3.5..7.0m)
  b.box(-11.5, 3.5, 8.75, 11.5, 6.75, 15.5, cliffFn);
  b.box(-5.25, 3.5, 8.5, 5.25, 6.75, 15.5, keepStone);
  b.box(-4.75, 6.75, 8.5, 4.75, 7.0, 15.5, cobbleFn);
  b.box(-5.25, 7.0, 9.0, -4.5, 8.0, 15.0, keepStone);
  b.box(4.5, 7.0, 9.0, 5.25, 8.0, 15.0, keepStone);
  b.brazier(-4.85, 8.0, 9.5);
  b.brazier(4.85, 8.0, 9.5);
  stampVoxelTrophyBannerArray(b, -8.2, 6.75, 11.8, {
    facing: 'S',
    count: 2,
    spacingM: 1.8,
    poleH: 5.2,
    bannerHexA: 0x6e2019,
    bannerHexB: 0x521813,
    ironHex: ironDark,
    stoneFn: keepStone,
  });

  // 3. North Toll Courtyard & Roadway Foundation (dz in [-15.5, +1.5], Y = 3.5..7.0m)
  b.box(-11.5, 3.5, -15.5, 11.5, 6.75, 1.5, cliffFn);
  b.box(-11.5, 6.75, -15.5, 11.5, 7.0, 1.5, cobbleFn);

  // 4. Heavy Timber-and-Chain Drawbridge spanning gorge chasm (dz in [+1.25, +8.75], Y = 7.0m)
  b.box(-3.25, 6.5, 1.25, -2.5, 6.75, 8.75, darkTimber);
  b.box(2.5, 6.5, 1.25, 3.25, 6.75, 8.75, darkTimber);
  b.box(-3.25, 6.75, 1.25, 3.25, 7.0, 8.75, oakPlank);
  for (let z = 2.0; z <= 8.0; z += 1.5) {
    b.box(-3.3, 6.75, z, 3.3, 7.05, z + 0.25, ironDark, MAT_METAL);
  }
  b.box(-3.35, 7.0, 1.5, -3.0, 7.35, 8.5, ironDark, MAT_METAL);
  b.box(3.0, 7.0, 1.5, 3.35, 7.35, 8.5, ironDark, MAT_METAL);
  b.line(-3.15, 7.25, 7.5, -3.35, 11.25, 1.5, 0.22, ironBright, MAT_METAL);
  b.line(3.15, 7.25, 7.5, 3.35, 11.25, 1.5, 0.22, ironBright, MAT_METAL);

  // 5. Twin Crenellated Barbican Gatehouse Towers + Gargoyle Cornices + Torsion Siege Ballista
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? -11.5 : 3.5;
    const x1 = side < 0 ? -3.5 : 11.5;
    b.box(x0 - 0.32, 3.5, -5.85, x1 + 0.32, 7.25, 2.05, keepStone);
    b.box(x0, 7.0, -5.5, x1, 10.5, 1.75, keepStone);
    for (const qx of [x0, x1 - 0.54]) {
      for (const qz of [-5.5, 1.21]) {
        b.box(qx, 7.0, qz, qx + 0.54, 13.5, qz + 0.54, quoinStone);
      }
    }
    b.carve(x0 + 1.0, 7.0, -4.5, x1 - 1.0, 9.75, 0.75);
    b.box(x0, 10.0, -5.5, x1, 10.5, 1.75, keepStone);
    const midX = (x0 + x1) * 0.5;
    b.carve(midX - 0.85, 7.0, -5.75, midX + 0.85, 9.25, -4.25);
    if (side < 0) {
      b.carve(-4.75, 7.0, -2.8, -3.25, 9.25, -1.2);
    } else {
      b.carve(3.25, 7.0, -2.8, 4.75, 9.25, -1.2);
      b.carve(10.25, 7.0, -2.8, 11.75, 9.25, -1.2);
    }
    b.carve(midX - 0.25, 8.0, 0.5, midX + 0.25, 9.5, 2.0);
    b.box(midX - 0.35, 8.25, -0.5, midX + 0.35, 8.75, 0.0, 0xffaa33, MAT_EMISSIVE);

    // Gargoyle cornice overlooking the gorge on South tower face
    stampVoxelGargoyleCornice(b, side < 0 ? x0 + 0.7 : x1 - 0.7, 10.2, 1.75, {
      facing: 'S',
      scale: 0.9,
      stoneFn: keepStone,
      trimFn: quoinStone,
    });

    // Upper Watch Turret Pavilion with stepped pyramidal cap
    const turX0 = side < 0 ? -11.5 : 7.5;
    const turX1 = side < 0 ? -7.5 : 11.5;
    b.box(turX0, 10.5, -5.5, turX1, 13.5, -1.5, keepStone);
    b.carve(turX0 + 0.75, 10.5, -4.75, turX1 - 0.75, 12.75, -2.25);
    if (side < 0) {
      b.carve(turX1 - 1.0, 10.5, -4.25, turX1 + 0.25, 12.5, -2.5);
    } else {
      b.carve(turX0 - 0.25, 10.5, -4.25, turX0 + 1.0, 12.5, -2.5);
    }
    b.crenellations(turX0, -5.5, turX1, -1.5, 13.5, 0.5, 0.54, keepStone);

    // Torsion Siege Ballista mounted on East tower Y=10.5m deck overlooking the drawbridge
    if (side > 0) {
      stampVoxelTorsionBallista(b, 5.5, 10.5, -1.5, {
        facing: 'S',
        scale: 0.82,
        timberFn: darkTimber,
        ironHex: ironDark,
      });
    }

    const bx = (turX0 + turX1) * 0.5;
    b.line(bx, 14.0, -1.75, bx, 16.0, -1.75, 0.14, ironBright, MAT_METAL);
    b.box(bx + 0.15, 14.5, -1.85, bx + 1.4, 15.75, -1.65, 0x7c221b, MAT_MATTE);

    b.crenellations(x0, -5.5, x1, 1.75, 10.5, 0.75, 0.54, keepStone, {
      east: side < 0,
      west: side > 0,
      north: true,
    });
  }

  // 6. Central Pointed-Arch Gatehouse, Iron Portcullis & Walkable Murder-Hole Catwalk (Y = 10.5m)
  b.box(-3.5, 9.75, -4.75, 3.5, 10.5, 1.75, keepStone);
  b.box(-3.5, 8.75, 1.0, -2.5, 9.75, 1.75, quoinStone);
  b.box(2.5, 8.75, 1.0, 3.5, 9.75, 1.75, quoinStone);
  b.box(-3.5, 8.75, -4.75, -2.5, 9.75, -4.0, quoinStone);
  b.box(2.5, 8.75, -4.75, 3.5, 9.75, -4.0, quoinStone);

  for (const mx of [-2.0, 0.0, 2.0]) {
    b.carve(mx - 0.5, 9.7, -2.25, mx + 0.5, 10.55, -0.75);
    b.box(mx - 0.5, 10.25, -1.6, mx + 0.5, 10.48, -1.35, ironDark, MAT_METAL);
  }

  b.crenellations(-3.5, -4.75, 3.5, 1.75, 10.5, 0.75, 0.54, keepStone, {
    west: true,
    east: true,
    north: true,
  });
  b.box(-3.5, 10.5, -4.75, 3.5, 11.25, -4.25, keepStone);

  // Heavy Spiked Wrought-Iron Portcullis
  b.box(-3.45, 7.0, 0.6, -3.15, 12.25, 0.95, ironDark, MAT_METAL);
  b.box(3.15, 7.0, 0.6, 3.45, 12.25, 0.95, ironDark, MAT_METAL);
  for (let px = -2.75; px <= 2.75; px += 0.72) {
    b.box(px - 0.11, 8.5, 0.65, px + 0.11, 12.25, 0.9, ironBright, MAT_METAL);
    b.box(px - 0.08, 8.15, 0.7, px + 0.08, 8.5, 0.88, ironDark, MAT_METAL);
  }
  for (let py = 8.75; py <= 11.75; py += 0.95) {
    b.box(-3.2, py, 0.65, 3.2, py + 0.22, 0.9, ironDark, MAT_METAL);
  }
  b.cyl(-3.1, 1.1, 10.5, 11.5, 0.45, 0.45, darkTimber, MAT_MATTE);
  b.cyl(3.1, 1.1, 10.5, 11.5, 0.45, 0.45, darkTimber, MAT_MATTE);
  b.brazier(-3.8, 10.5, 0.9);
  b.brazier(3.8, 10.5, 0.9);

  // 7. North Tollhouse Courtyard Props & Compact Counterweight Siege Engine (Y = 7.0m)
  b.box(-8.5, 7.0, -12.5, -5.0, 9.5, -9.5, darkTimber);
  b.carve(-8.0, 7.0, -12.0, -5.5, 9.0, -9.2);
  b.steppedGableRoof(-8.75, -12.75, -4.75, -9.25, 9.5, 0.9, 'z', oakPlank, darkTimber);
  b.box(-7.5, 7.0, -11.5, -6.0, 7.75, -10.5, ironDark, MAT_METAL);
  b.barrel(6.5, 7.0, -10.5);
  b.barrel(7.6, 7.0, -10.2);
  stampVoxelTorsionBallista(b, 8.6, 7.0, -13.0, {
    facing: 'N',
    scale: 0.88,
    timberFn: darkTimber,
    ironHex: ironDark,
  });
  b.brazier(0.0, 7.0, -12.5);

  // 8. Tactical Ladders
  b.ladder(12.75, 5.6, 3.5, 7.0, 'S', false);
  b.ladder(-5.5, -5.65, 7.0, 10.5, 'N', false);
  b.ladder(5.5, -5.65, 7.0, 10.5, 'N', true);
  b.ladder(-5.0, 8.35, 3.5, 7.0, 'N', false);
}

/* ============================================================================
 * 2. dungeon_blackwake_cove (黑帆走私者水洞 / Blackwake Smuggler Sea-Arch)
 *    worldPos: { x: -295, y: 3.0, z: 165 }  |  minWorldY: 0.0 (-3.0m skirt!)
 * ========================================================================== */

function stampBlackwakeCove(painter, wp, variantSeed = 0) {
  const b = new RelativeDioramaBuilder(painter, wp.x, wp.z);
  if (!b.overlaps(-19, -18, 19, 18)) return;

  const seaCliff = makeStrataSampler([0x384248, 0x455057, 0x313a40, 0x525d64], variantSeed + 41);
  const mossRock = makeAshlarSampler([0x3d4f3d, 0x485c45, 0x4d574e], 0x2f3831, variantSeed + 43);
  const wetStone = makeAshlarSampler([0x3d454d, 0x4b545c, 0x343b42], 0x2b3036, variantSeed + 47);
  const dockPlank = makePlankSampler([0x573d26, 0x66472d, 0x48321f], 'z', variantSeed + 53);
  const catwalkPlank = makePlankSampler([0x66472e, 0x573c26, 0x735034], 'x', variantSeed + 59);
  const darkOak = 0x3f2c1c;
  const ironChain = 0x4f5766;
  const goldTrim = 0xc49a3d;

  // 1. Continuous -3.0m Barnacle-Reef Bedrock Skirt (Y = 0.0..1.5m) + Tidal Water Basin (Y = 1.5..2.25m)
  b.box(-18.6, 0.0, -17.6, 18.6, 0.9, 17.6, seaCliff);
  b.box(-18.2, 0.9, -17.2, 18.2, 1.5, 17.2, wetStone);
  b.box(-18.0, 1.5, -17.0, 18.0, 2.25, 17.0, (vx, vy, vz) => {
    const h = hash3(vx >> 1, vy, vz >> 1, variantSeed + 61) & 7;
    if (h === 0) return 0x48b8ad;
    return (h & 1) === 0 ? 0x1d5c58 : 0x27736d;
  });

  // 2. Vaulted Coastal Cliff Cavern Arch (Open on South/Southeast diorama cutaway side!)
  b.box(-18.0, 1.5, -17.5, 18.0, 13.5, -9.5, seaCliff);
  b.box(-18.0, 1.5, -17.5, -10.5, 12.5, 6.0, seaCliff);
  b.box(-18.0, 1.5, 6.0, -13.0, 8.5, 14.0, seaCliff);
  b.box(10.5, 1.5, -17.5, 18.0, 12.5, -3.0, seaCliff);
  b.box(12.5, 1.5, -3.0, 18.0, 6.5, 6.5, seaCliff);

  // Coastal Torsion Harpoon-Ballista & Corsair Trophy Banner atop West Cliff Bastion (Y = 8.5m)
  stampVoxelTorsionBallista(b, -15.4, 8.5, 9.6, {
    facing: 'S',
    scale: 0.9,
    timberFn: darkOak,
    ironHex: ironChain,
  });
  stampVoxelTrophyBannerArray(b, -15.5, 8.5, 12.4, {
    facing: 'S',
    count: 2,
    spacingM: 1.6,
    poleH: 4.8,
    bannerHexA: 0x2c3038,
    bannerHexB: 0x393e47,
    ironHex: ironChain,
    stoneFn: wetStone,
  });

  // Grand Natural Sea-Arch Vault Overhead spanning West-to-East
  for (let x = -13.0; x <= 12.5; x += 0.9) {
    const norm = x / 13.0;
    const archRise = (1.0 - norm * norm) * 2.5;
    const soffitY = 9.25 + archRise;
    const crownY = 12.25 + archRise * 0.7;
    b.box(x, soffitY, -10.5, x + 0.95, crownY, 1.5, seaCliff);
    b.box(x, crownY, -10.0, x + 0.95, crownY + 0.5, 1.0, mossRock);
  }

  // 3. Lower Smuggler Stone Jetty, Iron Ship Anchor & Timber Mooring Dock (Y = 3.0m)
  b.box(-13.0, 1.5, -8.5, -7.5, 3.0, 12.5, wetStone);
  b.box(-7.5, 2.72, -7.5, -4.75, 3.0, 12.0, dockPlank);
  for (let z = -7.0; z <= 11.5; z += 3.0) {
    b.cyl(-5.1, z, 1.5, 3.35, 0.28, 0.28, darkOak);
  }
  // Forged Iron Ship Anchor leaning against West Stone Jetty
  b.line(-11.8, 3.0, 10.6, -11.4, 5.2, 10.2, 0.20, ironChain, MAT_METAL);
  b.line(-12.5, 3.3, 10.6, -11.1, 3.3, 10.6, 0.20, ironChain, MAT_METAL);
  b.box(6.0, 1.5, -6.5, 13.0, 3.0, 9.5, wetStone);

  // Moored Blackwake Smuggler Skiff floating in the cove channel
  b.ellipsoid(-2.0, 2.5, 6.0, 1.75, 0.75, 4.4, darkOak);
  b.carve(-3.1, 2.65, 2.6, -0.9, 3.5, 9.4);
  b.box(-3.1, 2.65, 4.5, -0.9, 2.9, 5.0, dockPlank);
  b.box(-3.1, 2.65, 7.0, -0.9, 2.9, 7.5, dockPlank);
  b.cyl(-2.0, 5.75, 2.5, 7.75, 0.22, 0.16, darkOak);
  b.line(-3.6, 6.2, 5.75, -0.4, 6.4, 5.75, 0.2, 0x2c3038, MAT_MATTE);
  b.sphere(-2.0, 3.4, 1.9, 0.28, 0xffb347, MAT_EMISSIVE);

  // 4. Timber Contraband Walkways Suspended on Heavy Iron Chains (Y = 5.5m)
  b.box(-10.5, 5.0, -6.5, -10.0, 5.5, -3.0, darkOak);
  b.box(-10.5, 5.25, -6.5, 9.5, 5.5, -3.0, catwalkPlank);
  b.box(-10.5, 5.0, -6.5, 9.5, 5.25, -6.1, darkOak);
  b.box(-10.5, 5.0, -3.4, 9.5, 5.25, -3.0, darkOak);
  b.box(3.5, 5.25, -3.0, 7.25, 5.5, 7.5, catwalkPlank);
  b.box(3.5, 5.0, -3.0, 3.9, 5.25, 7.5, darkOak);
  b.box(6.85, 5.0, -3.0, 7.25, 5.25, 7.5, darkOak);
  for (const px of [-8.0, -3.5, 1.0, 5.5]) {
    b.box(px - 0.18, 5.5, -3.3, px + 0.18, 6.35, -3.0, darkOak);
    b.box(px - 0.18, 5.5, -6.5, px + 0.18, 6.35, -6.2, darkOak);
  }
  const chainAnchors = [
    [-7.5, -6.3], [-7.5, -3.2],
    [-2.5, -6.3], [-2.5, -3.2],
    [2.5, -6.3],  [2.5, -3.2],
    [7.0, -6.3],  [7.0, -1.0],
    [3.7, 2.0],   [7.0, 2.0],
  ];
  for (const [cx, cz] of chainAnchors) {
    const topY = cz <= 1.5 ? 11.0 : 8.5;
    b.line(cx, 5.5, cz, cx, topY, cz, 0.17, ironChain, MAT_METAL);
  }
  b.line(5.25, 5.5, 6.8, 5.25, 8.75, 6.8, 0.28, darkOak);
  b.line(5.25, 8.5, 6.8, 2.5, 9.25, 8.8, 0.24, darkOak);
  b.line(2.6, 9.1, 8.7, 2.6, 6.5, 8.7, 0.14, ironChain, MAT_METAL);

  // 5. Stacked Rum & Nitre Casks
  b.barrel(-9.5, 3.0, 3.5, 0x6e4222);
  b.barrel(-8.4, 3.0, 3.5, 0x6e4222);
  b.barrel(-8.95, 4.0, 3.5, 0x7c4c28);
  b.barrel(-9.8, 3.0, 7.5, 0x5c3a20);
  b.barrel(-8.6, 3.0, 7.8, 0x5c3a20);
  b.barrel(-5.5, 5.5, -5.2, 0x754927);
  b.barrel(-4.4, 5.5, -5.2, 0x754927);
  b.barrel(5.6, 5.5, 3.5, 0x694122);

  // 6. Hidden Lantern-Lit Treasure Vault carved into North-East Cavern Cliff (Y = 6.5m)
  b.carve(4.5, 6.5, -15.5, 15.5, 10.25, -6.5);
  b.box(4.5, 1.5, -15.5, 15.5, 6.5, -6.5, wetStone);
  b.carve(9.5, 6.75, -8.5, 16.0, 10.0, -2.5);
  b.box(5.0, 6.5, -7.0, 9.5, 6.85, -6.5, wetStone);
  for (let gx = 5.25; gx <= 9.25; gx += 0.72) {
    if (gx >= 6.6 && gx <= 8.0) continue;
    b.box(gx - 0.1, 6.85, -6.85, gx + 0.12, 9.75, -6.6, ironChain, MAT_METAL);
  }
  b.box(5.0, 9.5, -6.9, 9.5, 9.85, -6.55, ironChain, MAT_METAL);

  b.box(10.5, 6.5, -14.0, 12.5, 7.5, -12.75, darkOak);
  b.box(10.45, 7.1, -14.05, 12.55, 7.35, -12.7, goldTrim, MAT_METAL);
  b.box(13.0, 6.5, -13.5, 14.5, 7.35, -12.2, darkOak);
  b.box(12.95, 7.0, -13.55, 14.55, 7.25, -12.15, goldTrim, MAT_METAL);
  b.ellipsoid(8.0, 6.75, -13.0, 1.3, 0.45, 1.0, goldTrim, MAT_METAL);
  b.sphere(9.5, 9.2, -11.0, 0.38, 0xffb733, MAT_EMISSIVE);
  b.sphere(6.5, 8.8, -8.0, 0.32, 0xffa826, MAT_EMISSIVE);
  b.brazier(-6.5, 3.0, -1.5);
  b.brazier(11.0, 3.0, 5.5);

  // 7. Ladders & Rock-Cut Smuggler Stairs
  b.ladder(-8.5, -2.85, 3.0, 5.5, 'S', false);
  b.ladder(5.5, 7.65, 3.0, 5.5, 'S', false);
  b.stairs(6.25, -6.5, 8.5, -4.5, 6.5, 5.5, 'z', wetStone);
}

/* ============================================================================
 * 3. dungeon_shattered_barrow (古战场断剑冢 / Shattered-Blade Barrow)
 *    worldPos: { x: 35, y: 5.5, z: -205 }  |  minWorldY: 2.45 (-3.05m skirt!)
 * ========================================================================== */

function stampShatteredBarrow(painter, wp, variantSeed = 0) {
  const b = new RelativeDioramaBuilder(painter, wp.x, wp.z);
  if (!b.overlaps(-18, -18, 18, 18)) return;

  const moorTurf = makeAshlarSampler([0x435428, 0x4f6130, 0x394722, 0x596633], 0x333f1f, variantSeed + 71);
  const barrowStone = makeAshlarSampler([0x4c5250, 0x585f5c, 0x414745, 0x656d6a], 0x333837, variantSeed + 73);
  const cryptSlate = makeAshlarSampler([0x3b4047, 0x464c54, 0x32363d], 0x2a2d33, variantSeed + 79);
  const ancientBladeStone = makeAshlarSampler([0x69707a, 0x7a828d, 0x595f69], 0x454a52, variantSeed + 83);
  const verdigrisBronze = 0x436b5d;
  const meteoricIron = 0x8e99a8;
  const darkIron = 0x434a57;
  const soulRuneCyan = 0x38bdf8;

  // 1. Continuous -3.05m Stepped Barrow Mound Foundation Skirt (Y = 2.45..5.5m)
  b.box(-17.8, 2.45, -17.8, 17.8, 3.6, 17.8, cryptSlate);
  b.box(-17.5, 3.6, -17.5, 17.5, 5.25, 17.5, barrowStone);
  b.box(-17.2, 5.25, -17.2, 17.2, 5.5, 17.2, moorTurf);
  b.cyl(0, 0, 5.25, 5.5, 14.25, 14.25, barrowStone);

  // 2. Carve the Sunken Sarcophagus Court (Y = 3.5m, radius 8.25m)
  b.cyl(0, 0, 3.5, 5.6, 8.25, 8.25, 0);
  b.cyl(0, 0, 2.45, 3.5, 8.5, 8.5, cryptSlate);
  for (let deg = 0; deg < 360; deg += 15) {
    if ((deg >= 80 && deg <= 100) || (deg >= 170 && deg <= 190) || (deg >= 260 && deg <= 280) || deg <= 10 || deg >= 350) {
      continue;
    }
    const rad = (deg * Math.PI) / 180;
    const px = Math.cos(rad) * 8.35;
    const pz = Math.sin(rad) * 8.35;
    b.box(px - 0.45, 5.5, pz - 0.45, px + 0.45, 6.1, pz + 0.45, barrowStone);
  }

  for (let deg = 0; deg < 360; deg += 20) {
    const rad = (deg * Math.PI) / 180;
    b.set(Math.cos(rad) * 4.25, 3.35, Math.sin(rad) * 4.25, soulRuneCyan, MAT_EMISSIVE);
  }

  // 4 Carved Crypt Staircases descending from Y = 5.5m terrace into Y = 3.5m Sarcophagus Court
  b.stairs(-1.75, 6.25, 1.75, 9.0, 3.5, 5.5, 'z', barrowStone);
  b.stairs(-1.75, -6.25, 1.75, -9.0, 3.5, 5.5, 'z', barrowStone);
  b.stairs(-6.25, -1.75, -9.0, 1.75, 3.5, 5.5, 'x', barrowStone);
  b.stairs(6.25, -1.75, 9.0, 1.75, 3.5, 5.5, 'x', barrowStone);

  // 4 Ancient Stone Sarcophagi with verdigris bronze bands
  const sarcCoords = [
    [-4.5, -4.5],
    [4.5, -4.5],
    [-4.5, 4.5],
    [4.5, 4.5],
  ];
  for (const [sx, sz] of sarcCoords) {
    b.box(sx - 1.1, 3.5, sz - 0.65, sx + 1.1, 4.35, sz + 0.65, cryptSlate);
    b.box(sx - 1.2, 4.35, sz - 0.75, sx + 1.2, 4.6, sz + 0.75, barrowStone);
    b.box(sx - 1.22, 4.12, sz - 0.77, sx + 1.22, 4.32, sz + 0.77, verdigrisBronze, MAT_METAL);
    b.box(sx - 0.4, 4.55, sz - 0.15, sx + 0.4, 4.68, sz + 0.15, soulRuneCyan, MAT_EMISSIVE);
  }

  // 3. COLOSSAL TILTED 11m ANCIENT STONE-AND-IRON GREATSWORD MONUMENT
  b.cyl(0, 0, 3.5, 4.5, 2.8, 2.2, cryptSlate);
  b.cyl(0, 0, 4.5, 4.9, 2.0, 1.6, barrowStone);

  const bladeSteps = 36;
  for (let i = 0; i <= bladeSteps; i++) {
    const t = i / bladeSteps;
    const cx = 0.0 + 2.1 * t;
    const cy = 4.25 + 8.0 * t;
    const cz = 0.4 - 1.6 * t;
    const notch = (t > 0.44 && t < 0.54) ? 0.42 : 0.0;
    const halfW = (0.72 + 0.36 * t) - notch * 0.5;

    b.line(cx - halfW, cy, cz - 0.25, cx + halfW, cy, cz + 0.25, 0.34, ancientBladeStone, MAT_MATTE);
    b.line(cx - halfW - 0.2, cy, cz - 0.32, cx - halfW + 0.05, cy, cz - 0.2, 0.24, meteoricIron, MAT_METAL);
    if (notch < 0.1) {
      b.line(cx + halfW - 0.05, cy, cz + 0.2, cx + halfW + 0.2, cy, cz + 0.32, 0.24, meteoricIron, MAT_METAL);
    }
    if (i % 2 === 0 && t > 0.08 && t < 0.92) {
      b.sphere(cx, cy, cz, 0.22, soulRuneCyan, MAT_EMISSIVE);
    }
  }
  b.line(-0.35, 11.85, -2.1, 4.55, 12.65, -0.3, 0.48, darkIron, MAT_METAL);
  b.sphere(-0.45, 11.75, -2.15, 0.58, verdigrisBronze, MAT_METAL);
  b.sphere(4.65, 12.75, -0.25, 0.58, verdigrisBronze, MAT_METAL);
  b.sphere(2.1, 12.25, -1.2, 0.65, soulRuneCyan, MAT_EMISSIVE);
  b.line(2.1, 12.25, -1.2, 2.9, 15.0, -1.8, 0.42, 0x4a3525, MAT_MATTE);
  b.sphere(3.0, 15.35, -1.88, 0.78, meteoricIron, MAT_METAL);
  b.sphere(3.0, 15.35, -1.88, 0.4, soulRuneCyan, MAT_EMISSIVE);
  b.line(2.2, 3.65, 1.4, 3.6, 3.85, 2.5, 0.35, meteoricIron, MAT_METAL);

  // 4. Ring of Sunken Stone Burial Chambers on the Y = 5.5m Terrace
  const chambers = [
    { x0: -14.5, z0: 4.0, x1: -9.8, z1: 9.5, openSide: 'east' },
    { x0: 9.8, z0: 4.0, x1: 14.5, z1: 9.5, openSide: 'west' },
    { x0: -14.5, z0: -9.5, x1: -9.8, z1: -4.0, openSide: 'east' },
    { x0: 9.8, z0: -9.5, x1: 14.5, z1: -4.0, openSide: 'west' },
  ];
  for (const ch of chambers) {
    b.box(ch.x0, 5.5, ch.z0, ch.x1, 7.75, ch.z1, barrowStone);
    b.carve(ch.x0 + 0.75, 5.5, ch.z0 + 0.75, ch.x1 - 0.75, 7.85, ch.z1 - 0.75);
    if (ch.openSide === 'east') {
      b.carve(ch.x1 - 1.0, 5.5, ch.z0 + 1.25, ch.x1 + 0.2, 7.25, ch.z1 - 1.25);
    } else {
      b.carve(ch.x0 - 0.2, 5.5, ch.z0 + 1.25, ch.x0 + 1.0, 7.25, ch.z1 - 1.25);
    }
    const mx = (ch.x0 + ch.x1) * 0.5;
    const mz = (ch.z0 + ch.z1) * 0.5;
    b.box(mx - 0.75, 5.5, mz - 1.1, mx + 0.75, 6.1, mz + 1.1, cryptSlate);
    b.cyl(mx, mz, 6.1, 6.3, 0.55, 0.55, verdigrisBronze, MAT_METAL);
  }

  // 5. Upper Vigil Parapet (Y = 8.0m) + Gothic Flying Buttresses + Gargoyles + Trophy Banners
  b.box(-11.5, 5.5, -16.0, 11.5, 8.0, -10.0, barrowStone);
  b.box(-11.0, 7.75, -15.5, 11.0, 8.0, -10.25, cryptSlate);
  b.crenellations(-11.5, -16.0, 11.5, -10.0, 8.0, 0.75, 0.54, barrowStone, {
    west: true,
    east: true,
  });
  b.carve(-8.75, 8.0, -10.6, -6.25, 9.5, -9.8);
  b.carve(6.25, 8.0, -10.6, 8.75, 9.5, -9.8);

  // Gothic Flying Buttresses bracing the Megalithic North Vigil Shrine + Gargoyle Cornices
  stampVoxelGothicFlyingButtress(b, -4.5, 5.5, -14.8, -1, {
    reachM: 3.0,
    pierH: 4.8,
    wallAttachY: 6.2,
    stoneFn: barrowStone,
    trimFn: ancientBladeStone,
  });
  stampVoxelGothicFlyingButtress(b, 4.5, 5.5, -14.8, 1, {
    reachM: 3.0,
    pierH: 4.8,
    wallAttachY: 6.2,
    stoneFn: barrowStone,
    trimFn: ancientBladeStone,
  });
  stampVoxelGargoyleCornice(b, -10.6, 8.4, -10.0, {
    facing: 'S',
    scale: 0.85,
    stoneFn: barrowStone,
    trimFn: ancientBladeStone,
    eyeGlowHex: soulRuneCyan,
  });
  stampVoxelGargoyleCornice(b, 10.6, 8.4, -10.0, {
    facing: 'S',
    scale: 0.85,
    stoneFn: barrowStone,
    trimFn: ancientBladeStone,
    eyeGlowHex: soulRuneCyan,
  });

  // Standing Megalithic Trilithons, Ancient Trophy Banner Array & Spectral Burning Iron-Cage Braziers
  b.box(-4.5, 8.0, -15.25, -3.5, 11.5, -14.25, barrowStone);
  b.box(3.5, 8.0, -15.25, 4.5, 11.5, -14.25, barrowStone);
  b.box(-5.0, 11.5, -15.5, 5.0, 12.25, -14.0, barrowStone);
  stampVoxelTrophyBannerArray(b, -12.6, 5.5, 12.8, {
    facing: 'S',
    count: 2,
    spacingM: 1.8,
    poleH: 5.0,
    bannerHexA: 0x2c423d,
    bannerHexB: 0x35504a,
    ironHex: verdigrisBronze,
    stoneFn: barrowStone,
  });
  b.brazier(-9.5, 8.0, -11.2, 0x38bdf8, 0xa5f3fc);
  b.brazier(9.5, 8.0, -11.2, 0x38bdf8, 0xa5f3fc);
  b.brazier(-9.2, 5.5, 10.5, 0x38bdf8, 0xa5f3fc);
  b.brazier(9.2, 5.5, 10.5, 0x38bdf8, 0xa5f3fc);

  b.stairs(-8.5, -6.5, -6.5, -10.25, 5.5, 8.0, 'z', barrowStone);
  b.stairs(6.5, -6.5, 8.5, -10.25, 5.5, 8.0, 'z', barrowStone);
  b.ladder(11.65, -13.0, 5.5, 8.0, 'E', false);
}

/* ============================================================================
 * 4. dungeon_duergar_foundry (灰矮人地下熔炉哨站 / Duergar Slag Foundry)
 *    worldPos: { x: -165, y: 7.5, z: -255 }  |  minWorldY: 4.0 (-3.5m skirt!)
 * ========================================================================== */

function stampDuergarFoundry(painter, wp, variantSeed = 0) {
  const b = new RelativeDioramaBuilder(painter, wp.x, wp.z);
  if (!b.overlaps(-18, -18, 18, 18)) return;

  // Calibrated weathered dark grey-black basalt (L* 0.17 ~ 0.30, zero dead-black < 0x26 fills!)
  const basaltRock = makeStrataSampler([0x2d2e36, 0x373842, 0x282930, 0x424450], variantSeed + 91, 38);
  const basaltBrick = makeAshlarSampler([0x363842, 0x424450, 0x2e3038, 0x4c4f5c], 0x272830, variantSeed + 97);
  const darkRivetedIron = 0x484f5c;
  const brightIron = 0x6f7888;
  const brassPipe = 0xb88639;
  const brassFlange = 0xd49f4c;

  const magmaSampler = (vx, vy, vz) => {
    const h = hash3(vx >> 1, vy, vz >> 1, variantSeed + 101) & 7;
    if (h === 0) return 0xffe066;
    if (h <= 3) return 0xff7b00;
    return 0xff4500;
  };

  // 1. Deep Stepped Basalt Rift Skirt (-3.5m below Y=7.5m) & Glowing Magma Channels (Y = 5.0m)
  b.box(-17.8, 4.0, -17.8, 17.8, 4.8, 17.8, basaltRock);
  b.box(-17.4, 4.8, -17.4, 17.4, 5.5, 17.4, basaltRock);
  b.carve(-14.5, 4.5, -3.5, 14.5, 5.6, 3.5);
  b.carve(-3.25, 4.5, -12.5, 3.25, 5.6, 12.5);
  b.box(-14.5, 4.5, -3.5, 14.5, 5.0, 3.5, magmaSampler, MAT_EMISSIVE);
  b.box(-3.25, 4.5, -12.5, 3.25, 5.0, 12.5, magmaSampler, MAT_EMISSIVE);

  // 2. Iron-Riveted Basalt Forge-Fortress Bastions & Main Forge Decks (Y = 7.5m)
  const forgeDecks = [
    [-15.5, 4.5, -4.25, 15.5],
    [4.25, 4.5, 15.5, 15.5],
    [-15.5, -15.5, -4.25, -4.5],
    [4.25, -15.5, 15.5, -4.5],
  ];
  for (const [x0, z0, x1, z1] of forgeDecks) {
    b.box(x0, 5.5, z0, x1, 7.5, z1, basaltBrick);
    b.box(x0, 6.75, z0, x1, 7.25, z1, darkRivetedIron, MAT_METAL);
    b.box(x0 + 0.25, 7.25, z0 + 0.25, x1 - 0.25, 7.5, z1 - 0.25, basaltBrick);
  }
  b.box(-4.25, 6.75, 10.5, 4.25, 7.5, 14.5, basaltBrick);
  b.box(-4.25, 7.0, 10.25, 4.25, 7.5, 10.6, darkRivetedIron, MAT_METAL);

  // Cutaway Outer Basalt Fortress Curtain Walls with Crenellated Merlons & Gargoyle Slag-Spouts
  b.box(-17.0, 5.5, -17.0, -15.0, 12.5, 14.0, basaltBrick);
  b.box(15.0, 5.5, -17.0, 17.0, 12.5, 14.0, basaltBrick);
  b.box(-17.0, 5.5, -17.0, 17.0, 14.0, -14.5, basaltBrick);
  b.crenellations(-17.0, -17.0, 17.0, -14.5, 14.0, 0.54, 0.54, basaltBrick, { south: true });
  for (let z = -13.0; z <= 11.0; z += 6.0) {
    b.box(-15.25, 7.5, z - 0.5, -14.5, 12.5, z + 0.5, darkRivetedIron, MAT_METAL);
    b.box(14.5, 7.5, z - 0.5, 15.25, 12.5, z + 0.5, darkRivetedIron, MAT_METAL);
  }
  stampVoxelGargoyleCornice(b, -15.0, 12.1, 13.6, {
    facing: 'S',
    scale: 0.9,
    stoneFn: basaltBrick,
    trimFn: darkRivetedIron,
    eyeGlowHex: 0xff6a00,
  });
  stampVoxelGargoyleCornice(b, 15.0, 12.1, 13.6, {
    facing: 'S',
    scale: 0.9,
    stoneFn: basaltBrick,
    trimFn: darkRivetedIron,
    eyeGlowHex: 0xff6a00,
  });

  // 3. North Crucible Blast-Furnace & Upper Overseer Control Pulpit (Y = 11.0m)
  b.box(-7.5, 7.5, -14.5, -3.5, 11.0, -8.5, basaltBrick);
  b.box(3.5, 7.5, -14.5, 7.5, 11.0, -8.5, basaltBrick);
  b.box(-7.5, 10.25, -14.5, 7.5, 11.0, -8.5, darkRivetedIron, MAT_METAL);
  b.box(-7.25, 10.75, -14.25, 7.25, 11.0, -8.75, basaltBrick);
  b.cyl(0, -11.5, 5.5, 15.5, 2.8, 2.1, darkRivetedIron, MAT_METAL);
  b.box(-1.25, 6.5, -9.2, 1.25, 8.75, -8.2, darkRivetedIron, MAT_METAL);
  b.cyl(0, -8.25, 5.0, 7.6, 0.55, 0.42, magmaSampler, MAT_EMISSIVE);
  b.cyl(0, -11.5, 15.25, 15.85, 1.6, 1.6, 0xff6a00, MAT_EMISSIVE);

  // 4. NARROW IRON CATWALK BRIDGES AT Y = 8.5m
  b.box(-8.25, 8.25, -8.5, -5.75, 8.5, 7.5, darkRivetedIron, MAT_METAL);
  b.box(5.75, 8.25, -8.5, 8.25, 8.5, 7.5, darkRivetedIron, MAT_METAL);
  b.box(-8.25, 8.25, -1.25, 8.25, 8.5, 1.25, darkRivetedIron, MAT_METAL);
  b.box(-7.5, 8.48, -8.25, -6.5, 8.54, 7.25, brightIron, MAT_METAL);
  b.box(6.5, 8.48, -8.25, 7.5, 8.54, 7.25, brightIron, MAT_METAL);
  b.box(-8.0, 8.48, -0.5, 8.0, 8.54, 0.5, brightIron, MAT_METAL);
  b.stairs(-8.25, 7.5, -5.75, 9.5, 8.5, 7.5, 'z', darkRivetedIron, MAT_METAL);
  b.stairs(5.75, 7.5, 8.25, 9.5, 8.5, 7.5, 'z', darkRivetedIron, MAT_METAL);
  b.stairs(-8.25, -8.5, -5.75, -10.25, 8.5, 7.5, 'z', darkRivetedIron, MAT_METAL);
  b.stairs(5.75, -8.5, 8.25, -10.25, 8.5, 7.5, 'z', darkRivetedIron, MAT_METAL);

  // 5. BRASS STEAM PIPES, TORSION BALLISTA DEFENSES & BURNING IRON-CAGE BRAZIERS
  b.cyl(-12.5, -11.5, 7.5, 11.5, 1.35, 1.25, brassPipe, MAT_METAL);
  b.cyl(-12.5, -11.5, 9.2, 9.5, 1.45, 1.45, brassFlange, MAT_METAL);
  b.cyl(12.5, -11.5, 7.5, 11.5, 1.35, 1.25, brassPipe, MAT_METAL);
  b.cyl(12.5, -11.5, 9.2, 9.5, 1.45, 1.45, brassFlange, MAT_METAL);
  b.line(-12.5, 11.2, -11.5, -2.2, 12.4, -11.5, 0.36, brassPipe, MAT_METAL);
  b.line(12.5, 11.2, -11.5, 2.2, 12.4, -11.5, 0.36, brassPipe, MAT_METAL);
  b.line(-14.3, 10.25, -11.5, -14.3, 10.25, 8.5, 0.38, brassPipe, MAT_METAL);
  b.line(14.3, 10.25, -11.5, 14.3, 10.25, 8.5, 0.38, brassPipe, MAT_METAL);
  for (let z = -9.0; z <= 7.0; z += 4.0) {
    b.box(-14.8, 9.8, z - 0.25, -13.8, 10.7, z + 0.25, brassFlange, MAT_METAL);
    b.box(13.8, 9.8, z - 0.25, 14.8, 10.7, z + 0.25, brassFlange, MAT_METAL);
  }

  // Heavy Duergar Iron Torsion Siege Ballistas defending NW & NE Bastions
  stampVoxelTorsionBallista(b, -11.8, 7.5, -6.8, {
    facing: 'S',
    scale: 0.88,
    timberFn: 0x45352b,
    ironHex: darkRivetedIron,
    bronzeHex: brassPipe,
  });
  stampVoxelTorsionBallista(b, 11.8, 7.5, -6.8, {
    facing: 'S',
    scale: 0.88,
    timberFn: 0x45352b,
    ironHex: darkRivetedIron,
    bronzeHex: brassPipe,
  });

  for (const side of [-1, 1]) {
    const ax = side * 10.5;
    b.box(ax - 0.75, 7.5, 8.0, ax + 0.75, 8.35, 9.0, brightIron, MAT_METAL);
    b.box(ax - 1.1, 8.1, 8.2, ax + 1.1, 8.45, 8.8, darkRivetedIron, MAT_METAL);
    b.box(side * 13.0 - 1.0, 7.5, 6.0, side * 13.0 + 1.0, 9.0, 8.0, basaltBrick);
    b.box(side * 13.0 - 0.6, 8.1, 6.4, side * 13.0 + 0.6, 8.6, 7.6, 0xff6a00, MAT_EMISSIVE);
    b.brazier(side * 5.2, 7.5, 13.6);
  }

  // 6. Iron Ladders
  b.ladder(-9.5, 4.35, 5.5, 7.5, 'N', true);
  b.ladder(9.5, 4.35, 5.5, 7.5, 'N', true);
  b.ladder(-5.5, -8.35, 7.5, 11.0, 'S', true);
  b.ladder(5.5, -8.35, 7.5, 11.0, 'S', true);
}

/* ============================================================================
 * 5. dungeon_frostridge_crag (霜脊巨魔冰窟 / Frostridge Ice-Troll Crag)
 *    worldPos: { x: 185, y: 10.5, z: -285 }  |  minWorldY: 7.45 (-3.05m skirt!)
 * ========================================================================== */

function stampFrostridgeCrag(painter, wp, variantSeed = 0) {
  const b = new RelativeDioramaBuilder(painter, wp.x, wp.z);
  if (!b.overlaps(-18, -18, 18, 18)) return;

  const alpineGranite = makeStrataSampler([0x3d4b59, 0x4b5b6b, 0x34404d, 0x58697a], variantSeed + 113);
  const snowPack = makeAshlarSampler([0xdde7ef, 0xe9f1f7, 0xcfdce6], 0xbacbd8, variantSeed + 127);
  const glacialIce = makeAshlarSampler([0x72b6d6, 0x93cae3, 0x5ea2c4], 0x4889ab, variantSeed + 131);
  const icicleShell = 0x9edcf0;
  const icicleGlow = 0x38bdf8;
  const paleBone = 0xd1c8b4;
  const weatheredCanvas = 0x7d654b;
  const pineTimber = 0x4d3624;

  // 1. Continuous -3.05m Permafrost Granite Skirt & Frozen Plunge Pool (Y = 7.45..8.5m)
  b.box(-17.8, 7.45, -17.8, 17.8, 8.0, 17.8, alpineGranite);
  b.box(-17.5, 8.0, -17.5, 17.5, 8.25, 17.5, alpineGranite);
  b.box(-17.5, 8.25, 5.0, 17.5, 8.5, 17.5, snowPack);
  b.box(-13.5, 8.2, 4.5, -4.0, 8.5, 13.5, glacialIce);

  // Frostbone Trophy Banner Array & Spiked Bone-and-Pine Barricade on SE Approach
  stampVoxelTrophyBannerArray(b, 12.2, 8.5, 12.8, {
    facing: 'S',
    count: 2,
    spacingM: 1.85,
    poleH: 5.2,
    bannerHexA: 0x364554,
    bannerHexB: 0x435566,
    ironHex: 0x4b5563,
    boneHex: paleBone,
    stoneFn: alpineGranite,
  });
  for (let sx = 6.2; sx <= 9.8; sx += 1.2) {
    b.line(sx, 8.45, 11.2, sx + 0.15, 10.0, 12.1, 0.18, paleBone, MAT_MATTE);
  }

  // 2. Frozen Waterfall Ledge & Jagged Granite Cavern Floor (Y = 10.5m)
  b.box(-17.0, 8.25, -17.0, 17.0, 10.25, 6.0, alpineGranite);
  b.box(-16.5, 10.25, -16.5, 16.5, 10.5, 6.0, snowPack);
  b.box(-7.5, 10.25, -14.0, 6.5, 10.5, 1.0, glacialIce);
  b.stairs(-1.5, 9.5, 3.5, 5.5, 8.5, 10.5, 'z', alpineGranite);

  // 3. Snow-Capped Jagged Granite Cavern Mouth & Upper Overlook Ridge (Y = 14.0m)
  b.box(-17.0, 10.5, -17.0, 13.5, 13.75, -5.0, alpineGranite);
  b.box(-17.0, 10.5, -5.0, -8.5, 13.75, 4.5, alpineGranite);
  b.box(-16.5, 13.75, -16.5, 13.0, 14.0, -5.25, snowPack);
  b.box(-16.5, 13.75, -5.25, -8.75, 14.0, 4.0, snowPack);

  // Stepped Crag Peaks & Mammoth-Bone Rib Arch Framing the Cavern Brow
  b.steppedPyramidalSpire(-12.5, -13.5, 14.0, 5.4, 3.8, alpineGranite, MAT_MATTE, true);
  b.steppedPyramidalSpire(-12.5, -13.5, 17.2, 2.5, 2.0, snowPack, MAT_MATTE, true);
  b.steppedPyramidalSpire(0.5, -14.5, 14.0, 4.6, 4.1, alpineGranite, MAT_MATTE, true);
  b.steppedPyramidalSpire(0.5, -14.5, 16.8, 2.0, 2.2, snowPack, MAT_MATTE, true);

  b.carve(-7.5, 10.5, -14.5, 8.0, 13.35, -3.5);
  b.carve(-6.25, 10.5, -6.0, 6.25, 13.1, -1.0);
  // Twin curved mammoth bone ribs framing the cavern mouth
  b.line(-6.6, 10.5, -3.2, -3.2, 14.2, -3.4, 0.36, paleBone, MAT_MATTE);
  b.line(6.6, 10.5, -3.2, 3.2, 14.2, -3.4, 0.36, paleBone, MAT_MATTE);

  // 4. Stepped Voxel Icicle Teeth & Cavern Stalagmites
  const icicleTeeth = [
    [-5.5, -4.8, 2.4],
    [-3.6, -4.6, 1.8],
    [-1.8, -4.5, 2.7],
    [0.2, -4.6, 2.1],
    [2.1, -4.7, 2.6],
    [4.0, -4.8, 1.9],
    [5.6, -4.9, 2.3],
  ];
  for (const [ix, iz, len] of icicleTeeth) {
    b.cyl(ix, iz, 13.4 - len, 13.4, 0.14, 0.52, icicleShell, MAT_MATTE);
    b.line(ix, 13.3 - len * 0.7, iz, ix, 13.3, iz, 0.16, icicleGlow, MAT_EMISSIVE);
  }
  b.cyl(-5.8, -12.0, 10.5, 12.6, 0.75, 0.18, glacialIce);
  b.cyl(5.2, -12.5, 10.5, 12.3, 0.65, 0.16, icicleShell);
  b.ellipsoid(-1.5, 10.8, -11.5, 1.8, 0.55, 1.3, paleBone, MAT_MATTE);
  b.box(-1.8, 10.75, -11.8, -0.9, 11.35, -11.1, 0x8a95a5, MAT_METAL);

  // 5. FROZEN WATERFALL CASCADE
  b.box(-12.25, 10.5, 1.5, -8.75, 14.0, 4.25, glacialIce);
  for (let wx = -11.8; wx <= -9.0; wx += 0.9) {
    b.cyl(wx, 4.3, 10.5, 14.0, 0.35, 0.48, icicleShell);
    b.line(wx, 11.0, 4.45, wx, 13.6, 4.45, 0.14, icicleGlow, MAT_EMISSIVE);
  }
  b.box(-11.75, 8.5, 5.25, -7.75, 10.5, 6.25, glacialIce);
  for (let wx = -11.4; wx <= -8.0; wx += 0.85) {
    b.cyl(wx, 6.3, 8.5, 10.5, 0.32, 0.44, icicleShell);
  }

  // 6. ANCIENT FROZEN EXPLORER CAMP & TORSION HARPOON BALLISTA ON Y=14.0m OVERLOOK
  for (let s = 0; s <= 8; s++) {
    const t = s / 8;
    const hw = 1.8 * (1.0 - t);
    const ty = 10.5 + t * 2.0;
    b.box(8.0 - hw, ty, 0.5, 8.0 + hw, ty + 0.28, 3.8, t > 0.55 ? snowPack : weatheredCanvas);
  }
  b.carve(7.1, 10.5, 0.8, 8.9, 11.8, 4.0);
  b.box(10.8, 10.5, 1.2, 12.6, 10.8, 3.2, pineTimber);
  b.box(11.1, 10.8, 1.5, 12.3, 11.45, 2.5, 0x4b525e, MAT_METAL);
  b.cyl(5.8, 3.2, 10.5, 10.8, 0.85, 0.85, alpineGranite);
  b.sphere(5.8, 10.95, 3.2, 0.35, 0xffaa33, MAT_EMISSIVE);
  stampVoxelTorsionBallista(b, -4.5, 14.0, -7.2, {
    facing: 'S',
    scale: 0.85,
    timberFn: pineTimber,
    ironHex: 0x4b525e,
  });
  b.brazier(8.5, 14.0, -7.0, 0x38bdf8, 0xe0f2fe);

  // 7. Ladders & Crag Steps
  b.ladder(11.0, -5.1, 10.5, 14.0, 'S', false);
  b.stairs(13.0, -1.5, 15.25, -8.5, 10.5, 14.0, 'z', alpineGranite);
  b.ladder(-6.5, 6.15, 8.5, 10.5, 'S', false);
}

/* ============================================================================
 * 6. dungeon_inquisitor_gaol (废弃审判庭黑狱 / Abandoned Inquisitor Cliff-Gaol)
 *    worldPos: { x: 255, y: 8.5, z: 195 }  |  minWorldY: 3.5 (-5.0m skirt!)
 * ========================================================================== */

function stampInquisitorGaol(painter, wp, variantSeed = 0) {
  const b = new RelativeDioramaBuilder(painter, wp.x, wp.z);
  if (!b.overlaps(-18, -18, 18, 18)) return;

  // Calibrated Gothic slate & weathered ashlar (L* 0.18 ~ 0.34, zero < 0x26 dead-black!)
  const sheerSlate = makeStrataSampler([0x2f343d, 0x3a404a, 0x292d35, 0x454c57], variantSeed + 149, 38);
  const gothicStone = makeAshlarSampler([0x464b56, 0x545a66, 0x3d414b, 0x616875], 0x2f333b, variantSeed + 157);
  const gothicTrim = makeAshlarSampler([0x6c7382, 0x798191], 0x484d57, variantSeed + 163);
  const wroughtIron = 0x3e4452;
  const brightBars = 0x636b7d;
  const coldFlameA = 0x38bdf8;
  const coldFlameB = 0xa855f7;

  // 1. Sheer Abyssal Cliff Gorge Base (-5.0m below Y=8.5m)
  b.box(-17.8, 3.5, -17.8, 17.8, 4.0, 17.8, sheerSlate);

  // 2. BROKEN STONE BRIDGE GAP AT Y = 8.5m + Pointed-Arch Gothic Portcullis Gatehouse
  b.box(-4.5, 4.0, 9.5, 4.5, 8.25, 16.5, sheerSlate);
  b.box(-4.25, 8.25, 9.5, 4.25, 8.5, 16.5, gothicStone);
  b.box(-4.25, 8.5, 13.8, 4.25, 13.0, 15.4, gothicStone);
  stampVoxelPointedArchPortcullis(b, 0.0, 8.5, 14.6, {
    facing: 'S',
    clearWidthM: 3.8,
    archHeightM: 4.1,
    wallThickM: 1.6,
    stoneFn: gothicStone,
    trimFn: gothicTrim,
    ironHex: wroughtIron,
    raisedRatio: 0.48,
  });
  b.box(-3.25, 7.75, 8.85, -1.0, 8.5, 9.5, gothicStone);
  b.box(0.75, 7.75, 9.0, 3.0, 8.5, 9.5, gothicStone);
  b.box(-2.75, 7.75, 6.5, -0.25, 8.5, 7.1, gothicStone);
  b.box(1.0, 7.75, 6.5, 3.25, 8.5, 6.95, gothicStone);

  // 3. Main Cliff-Gaol Promontory & Prison Courtyard (Y = 8.5m)
  b.box(-13.5, 4.0, -14.5, 13.5, 8.25, 6.5, sheerSlate);
  b.box(-13.25, 8.25, -14.25, 13.25, 8.5, 6.5, gothicStone);
  b.crenellations(-13.25, -14.25, 13.25, 6.5, 8.5, 0.6, 0.45, gothicStone, {
    north: true,
    south: true,
  });
  b.box(-13.25, 8.5, 5.9, -4.25, 9.25, 6.5, gothicStone);
  b.box(4.25, 8.5, 5.9, 13.25, 9.25, 6.5, gothicStone);

  // 4. Cutaway Gothic Cellblock Wing (North-West, Y = 8.5m)
  b.box(-13.0, 8.5, -14.0, 2.5, 12.0, -12.75, gothicStone);
  b.box(-13.0, 8.5, -14.0, -11.75, 12.0, -3.5, gothicStone);
  b.box(-7.5, 8.5, -13.0, -6.75, 11.5, -7.5, gothicStone);
  b.box(-2.5, 8.5, -13.0, -1.75, 11.5, -7.5, gothicStone);
  for (const wx of [-9.75, -4.6, 0.25]) {
    b.carve(wx - 0.35, 9.5, -14.2, wx + 0.35, 11.25, -12.5);
  }
  b.box(-11.75, 11.0, -7.9, 2.5, 11.5, -7.4, gothicTrim);
  for (let bx = -11.25; bx <= 2.0; bx += 0.72) {
    if ((bx > -10.1 && bx < -8.9) || (bx > -5.1 && bx < -3.9) || (bx > -0.2 && bx < 1.0)) {
      continue;
    }
    b.box(bx - 0.1, 8.5, -7.8, bx + 0.12, 11.0, -7.5, brightBars, MAT_METAL);
  }

  // 5. WARDEN'S ARCHIVE TOWER AT Y = 12.0m + Gothic Flying Buttresses + Gargoyle Cornices + Torsion Ballista
  b.box(2.5, 8.5, -14.0, 13.0, 12.0, -3.5, gothicStone);
  b.carve(3.5, 8.5, -12.75, 11.75, 11.5, -3.25);
  b.box(2.5, 11.5, -14.0, 13.0, 12.0, -3.5, gothicStone);
  b.box(2.5, 12.0, -14.0, 13.0, 16.0, -12.75, gothicStone);
  b.box(11.75, 12.0, -14.0, 13.0, 16.0, -3.5, gothicStone);

  // Authentic Gothic Flying Buttresses bracing the East outer cliff wall of Warden's Archive Tower
  stampVoxelGothicFlyingButtress(b, 13.0, 8.5, -11.5, 1, {
    reachM: 3.4,
    pierH: 5.4,
    wallAttachY: 7.0,
    stoneFn: gothicStone,
    trimFn: gothicTrim,
  });
  stampVoxelGothicFlyingButtress(b, 13.0, 8.5, -6.5, 1, {
    reachM: 3.4,
    pierH: 5.4,
    wallAttachY: 7.0,
    stoneFn: gothicStone,
    trimFn: gothicTrim,
  });

  // Stepped Gothic spire pinnacles & crouching stone gargoyle cornices
  for (const [px, pz] of [[2.5, -14.0], [11.75, -14.0], [11.75, -4.75]]) {
    b.box(px, 12.0, pz, px + 1.25, 16.5, pz + 1.25, gothicTrim);
    b.steppedPyramidalSpire(px + 0.62, pz + 0.62, 16.5, 2.1, 0.58, wroughtIron, MAT_METAL, false);
  }
  stampVoxelGargoyleCornice(b, 12.4, 15.6, -3.5, {
    facing: 'S',
    scale: 0.92,
    stoneFn: gothicStone,
    trimFn: gothicTrim,
    eyeGlowHex: coldFlameA,
  });

  b.crenellations(2.5, -14.0, 13.0, -3.5, 12.0, 0.65, 0.38, gothicTrim, {
    north: true,
    east: true,
  });
  b.carve(2.2, 12.0, -6.5, 3.5, 13.2, -4.2);
  b.carve(6.5, 12.0, -4.2, 8.5, 13.2, -3.2);

  b.box(4.25, 12.0, -12.75, 9.5, 14.5, -11.9, 0x4a3222);
  b.box(6.5, 12.0, -9.0, 9.25, 12.85, -7.5, 0x5c3d28);
  b.sphere(7.8, 13.15, -8.2, 0.28, coldFlameA, MAT_EMISSIVE);
  stampVoxelTorsionBallista(b, 5.2, 12.0, -5.4, {
    facing: 'S',
    scale: 0.82,
    timberFn: 0x4a3222,
    ironHex: wroughtIron,
  });

  // 6. HANGING WROUGHT-IRON PRISONER CAGES
  b.box(-13.25, 8.5, 1.0, -12.25, 12.5, 2.0, gothicTrim);
  b.line(-12.5, 12.2, 1.5, -15.6, 12.2, 1.5, 0.24, wroughtIron, MAT_METAL);
  b.line(-12.5, 10.6, 1.5, -14.6, 12.2, 1.5, 0.18, wroughtIron, MAT_METAL);
  b.hangingIronCage(-15.2, 1.5, 6.25, 12.1);

  b.box(12.25, 8.5, 1.5, 13.25, 12.5, 2.5, gothicTrim);
  b.line(12.5, 12.2, 2.0, 15.6, 12.2, 2.0, 0.24, wroughtIron, MAT_METAL);
  b.line(12.5, 10.6, 2.0, 14.6, 12.2, 2.0, 0.18, wroughtIron, MAT_METAL);
  b.hangingIronCage(15.2, 2.0, 6.0, 12.1);

  b.box(-4.5, 8.5, 9.5, -3.5, 12.25, 10.5, gothicTrim);
  b.line(-4.0, 12.0, 9.8, -5.8, 12.0, 7.8, 0.22, wroughtIron, MAT_METAL);
  b.hangingIronCage(-5.8, 7.8, 5.75, 11.9);

  // 7. COLD-FLAME BURNING IRON-CAGE BRAZIERS & INQUISITION TROPHY BANNERS
  stampVoxelTrophyBannerArray(b, -9.2, 8.5, 3.8, {
    facing: 'S',
    count: 2,
    spacingM: 1.75,
    poleH: 5.0,
    bannerHexA: 0x3a2448,
    bannerHexB: 0x2d1d38,
    ironHex: wroughtIron,
    stoneFn: gothicStone,
  });
  b.brazier(-3.6, 8.5, 10.2, coldFlameA, coldFlameB);
  b.brazier(3.6, 8.5, 10.2, coldFlameA, coldFlameB);
  b.brazier(-3.8, 8.5, 5.5, coldFlameA, coldFlameB);
  b.brazier(3.8, 8.5, 5.5, coldFlameA, coldFlameB);
  b.brazier(-3.0, 8.5, -2.0, coldFlameA, coldFlameB);
  b.brazier(10.8, 12.0, -4.5, coldFlameA, coldFlameB);

  // 8. Stairs & Ladders
  b.stairs(0.25, -0.5, 2.5, -5.5, 8.5, 12.0, 'z', gothicStone);
  b.ladder(7.5, -3.35, 8.5, 12.0, 'S', true);
  b.ladder(-4.65, 11.0, 4.0, 8.5, 'W', true);
  b.ladder(-4.65, 5.0, 4.0, 8.5, 'W', true);
}

/* ============================================================================
 * Polymorphic ArchitecturalComplexBase Definitions (`STRONGHOLDS_GROUP_B`)
 * ========================================================================== */

export const IRONTHORN_TOLLGATE_KEEP = new ArchitecturalComplexBase({
  id: 'dungeon_ironthorn_tollgate',
  name: '铁荆棘税关吊桥堡',
  nameEn: 'Ironthorn Tollgate Keep',
  category: 'stronghold',
  factionId: 'border_wardens',
  biomeKey: 'river_gorge',
  icon: 'icon_shield',
  tags: ['stronghold', 'tollgate', 'drawbridge', 'portcullis', 'high_ground', 'shove_hazard'],
  lore: '横跨北境狭谷咽喉的双塔税关要塞。伪印佣兵放下了半截精铁闸门并把守重链吊桥，唯有借东侧峭壁走私软梯奇袭杀人孔栈道，方能反夺制高点。',
  worldPos: { x: 75, y: 7.0, z: -135 },
  footprintRadius: 20,
  discoveredOnStart: false,
  floors: [
    {
      id: 'ironthorn_gorge_floor',
      label: '狭谷干涸谷底',
      minX: 59.0,
      maxX: 91.0,
      minZ: -133.5,
      maxZ: -126.5,
      y: 3.5,
      tacticalRole: 'low_gorge_flank',
    },
    {
      id: 'ironthorn_drawbridge_and_gate',
      label: '重木铁链吊桥与税关甬道',
      minX: 71.5,
      maxX: 78.5,
      minZ: -150.0,
      maxZ: -119.5,
      y: 7.0,
      tacticalRole: 'chokepoint_bridge',
      shoveDropM: 3.5,
    },
    {
      id: 'ironthorn_tower_guardrooms_and_courtyard',
      label: '双塔卫兵室与北院税场',
      minX: 63.5,
      maxX: 89.5,
      minZ: -150.0,
      maxZ: -133.5,
      y: 7.0,
      tacticalRole: 'courtyard_and_smuggler_ledge',
    },
    {
      id: 'ironthorn_murderhole_catwalk',
      label: '杀人孔高空栈道与雉堞垛口',
      minX: 63.5,
      maxX: 86.5,
      minZ: -140.5,
      maxZ: -133.25,
      y: 10.5,
      tacticalRole: 'high_ground_archery_catwalk',
      shoveDropM: 7.0,
    },
  ],
  stairsAndLadders: [
    {
      id: 'ladder_ironthorn_smuggler_cliff',
      type: 'ladder',
      label: '东崖走私者暗梯',
      anchorId: 'dungeon_ironthorn_tollgate',
      x: 87.75,
      z: -129.4,
      bottomY: 3.5,
      topY: 7.0,
      fromY: 3.5,
      toY: 7.0,
      bottomExit: { x: 87.75, y: 3.5, z: -128.5 },
      topExit: { x: 87.75, y: 7.0, z: -130.5 },
      facingYaw: Math.PI,
      normalX: 0,
      normalZ: 1,
    },
    {
      id: 'ladder_ironthorn_south_gorge_abutment',
      type: 'ladder',
      label: '南桥台谷底攀爬梯',
      anchorId: 'dungeon_ironthorn_tollgate',
      x: 70.0,
      z: -126.65,
      bottomY: 3.5,
      topY: 7.0,
      fromY: 3.5,
      toY: 7.0,
      bottomExit: { x: 70.0, y: 3.5, z: -127.5 },
      topExit: { x: 70.0, y: 7.0, z: -125.75 },
      facingYaw: 0,
      normalX: 0,
      normalZ: -1,
    },
    {
      id: 'ladder_ironthorn_west_catwalk',
      type: 'ladder',
      label: '西塔杀人孔栈道木梯',
      anchorId: 'dungeon_ironthorn_tollgate',
      x: 69.5,
      z: -140.65,
      bottomY: 7.0,
      topY: 10.5,
      fromY: 7.0,
      toY: 10.5,
      bottomExit: { x: 69.5, y: 7.0, z: -141.5 },
      topExit: { x: 69.5, y: 10.5, z: -139.6 },
      facingYaw: 0,
      normalX: 0,
      normalZ: -1,
    },
    {
      id: 'ladder_ironthorn_east_catwalk',
      type: 'ladder',
      label: '东塔杀人孔栈道铁梯',
      anchorId: 'dungeon_ironthorn_tollgate',
      x: 80.5,
      z: -140.65,
      bottomY: 7.0,
      topY: 10.5,
      fromY: 7.0,
      toY: 10.5,
      bottomExit: { x: 80.5, y: 7.0, z: -141.5 },
      topExit: { x: 80.5, y: 10.5, z: -139.6 },
      facingYaw: 0,
      normalX: 0,
      normalZ: -1,
    },
  ],
  npcs: [
    {
      id: 'npc_tollmaster_voss',
      name: '税关百夫长沃斯',
      role: 'hostile_commander',
      pos: { x: 75.0, y: 10.5, z: -136.5 },
      dialogueHint: '持伪造火漆调令封锁峡道，盘查一切北上矿车。',
    },
  ],
  props: [
    { id: 'prop_ironthorn_winch', kind: 'mechanism', label: '吊桥绞盘与铁闸棘轮', pos: { x: 78.1, y: 10.5, z: -133.9 }, skillCheck: { skill: '运动', dc: 13 } },
    { id: 'prop_ironthorn_strongbox', kind: 'chest', label: '铁荆棘税银铁箱', pos: { x: 68.2, y: 7.0, z: -146.0 }, skillCheck: { skill: '巧手', dc: 14 } },
  ],
  encounters: [
    {
      id: 'enc_ironthorn_gate_ambush',
      name: '铁荆棘吊桥截击战',
      recommendedLevel: 3,
      tacticalNotes: '高地弓手驻守 Y=10.5m 杀人孔栈道俯射吊桥（+2 命中优势）；可由东崖走私梯绕后并将其推撞坠入 3.5m 谷底。',
      spawns: [
        { templateId: 'false_seal_pikeman', count: 2, pos: { x: 75.0, y: 7.0, z: -132.5 } },
        { templateId: 'goblin_iron_raider', count: 2, pos: { x: 71.5, y: 10.5, z: -135.5 } },
      ],
    },
  ],
  buildVoxelsFn: stampIronthornTollgate,
  buildThreeGroupFn: (materials, variantSeed = 0, worldPos = { x: 75, y: 7.0, z: -135 }) =>
    assembleStrongholdThreeGroup({
      id: 'dungeon_ironthorn_tollgate',
      worldPos,
      halfX: 17.0,
      halfZ: 16.0,
      minWorldY: 2.5,
      maxWorldY: 16.8,
      stampFn: stampIronthornTollgate,
      materials,
      variantSeed,
      lights: [
        { dx: -3.8, y: 11.75, dz: 0.9, color: 0xff8c2b, intensity: 1.9, distance: 15 },
        { dx: 3.8, y: 11.75, dz: 0.9, color: 0xff8c2b, intensity: 1.9, distance: 15 },
        { dx: 0.0, y: 8.3, dz: -12.5, color: 0xffa63b, intensity: 1.6, distance: 14 },
      ],
    }),
});

export const BLACKWAKE_SMUGGLER_COVE = new ArchitecturalComplexBase({
  id: 'dungeon_blackwake_cove',
  name: '黑帆走私者水洞',
  nameEn: 'Blackwake Smuggler Sea-Arch',
  category: 'dungeon',
  factionId: 'wayfarer_guild',
  biomeKey: 'sunken_marsh_ruins',
  icon: 'icon_chalice',
  tags: ['dungeon', 'smuggler_cove', 'sea_arch', 'chain_walkway', 'treasure_vault', 'cutaway_diorama'],
  lore: '河海交汇处被潮汐掏空的巨型石拱水洞。南侧剖面豁然洞开，铁链悬吊的走私木栈道横跨暗流之上，成堆朗姆酒桶与硝石木桶掩映着岩壁深处的提灯秘库。',
  worldPos: { x: -295, y: 3.0, z: 165 },
  footprintRadius: 21,
  discoveredOnStart: false,
  floors: [
    {
      id: 'blackwake_west_pier',
      label: '西侧潮汐石埠与黑帆泊位',
      minX: -308.0,
      maxX: -299.75,
      minZ: 156.5,
      maxZ: 177.0,
      y: 3.0,
      tacticalRole: 'dock_landing',
    },
    {
      id: 'blackwake_east_shoal',
      label: '东侧礁盘浅滩',
      minX: -289.0,
      maxX: -282.0,
      minZ: 158.5,
      maxZ: 174.5,
      y: 3.0,
      tacticalRole: 'flank_shoal',
    },
    {
      id: 'blackwake_chain_walkways',
      label: '铁链悬吊走私木栈道',
      minX: -305.5,
      maxX: -285.5,
      minZ: 158.5,
      maxZ: 162.0,
      y: 5.5,
      tacticalRole: 'suspended_catwalk',
      shoveDropM: 3.25,
    },
    {
      id: 'blackwake_crane_spur_walkway',
      label: '吊货木臂悬索南栈桥',
      minX: -291.5,
      maxX: -287.75,
      minZ: 162.0,
      maxZ: 172.5,
      y: 5.5,
      tacticalRole: 'sniper_overhang',
      shoveDropM: 3.25,
    },
    {
      id: 'blackwake_treasure_vault',
      label: '提灯岩穴秘藏金库',
      minX: -290.5,
      maxX: -279.5,
      minZ: 149.5,
      maxZ: 158.5,
      y: 6.5,
      tacticalRole: 'treasure_sanctum',
    },
  ],
  stairsAndLadders: [
    {
      id: 'ladder_blackwake_west_dock',
      type: 'ladder',
      label: '西埠登栈木梯',
      anchorId: 'dungeon_blackwake_cove',
      x: -303.5,
      z: 162.15,
      bottomY: 3.0,
      topY: 5.5,
      fromY: 3.0,
      toY: 5.5,
      bottomExit: { x: -303.5, y: 3.0, z: 163.0 },
      topExit: { x: -303.5, y: 5.5, z: 161.2 },
      facingYaw: Math.PI,
      normalX: 0,
      normalZ: 1,
    },
    {
      id: 'ladder_blackwake_east_shoal',
      type: 'ladder',
      label: '东滩吊臂软梯',
      anchorId: 'dungeon_blackwake_cove',
      x: -289.5,
      z: 172.65,
      bottomY: 3.0,
      topY: 5.5,
      fromY: 3.0,
      toY: 5.5,
      bottomExit: { x: -289.5, y: 3.0, z: 173.4 },
      topExit: { x: -289.5, y: 5.5, z: 171.8 },
      facingYaw: Math.PI,
      normalX: 0,
      normalZ: 1,
    },
    {
      id: 'stairs_blackwake_vault_steps',
      type: 'stairs',
      label: '秘库凿岩暗阶',
      anchorId: 'dungeon_blackwake_cove',
      x: -287.6,
      z: 159.5,
      bottomY: 5.5,
      topY: 6.5,
      fromY: 5.5,
      toY: 6.5,
      bottomExit: { x: -287.6, y: 5.5, z: 160.5 },
      topExit: { x: -287.6, y: 6.5, z: 158.0 },
      facingYaw: Math.PI,
      normalX: 0,
      normalZ: 1,
    },
  ],
  npcs: [
    {
      id: 'npc_quartermaster_red_nell',
      name: '黑帆舵手红奈尔',
      role: 'smuggler_leader',
      pos: { x: -289.6, y: 5.5, z: 167.0 },
      dialogueHint: '掌握私运硝石桶的真实买主账单，可以游说交易或武力夺取。',
    },
  ],
  props: [
    { id: 'prop_blackwake_nitre_casks', kind: 'explosive_barrel', label: '私运精炼硝石桶堆', pos: { x: -300.0, y: 5.5, z: 159.8 }, hazard: 'fire_detonation_3d6' },
    { id: 'prop_blackwake_vault_chest', kind: 'chest', label: '黑帆鎏金海盗秘箱', pos: { x: -283.5, y: 6.5, z: 151.6 }, skillCheck: { skill: '巧手', dc: 15 } },
  ],
  encounters: [
    {
      id: 'enc_blackwake_catwalk_skirmish',
      name: '黑帆悬链栈道伏击',
      recommendedLevel: 3,
      tacticalNotes: '火球术或火焰箭可引爆 Y=5.5m 栈道上的硝石木桶；也可使用推撞动作将走私弩手推入下方水洞暗流。',
      spawns: [
        { templateId: 'goblin_alchemist_bomber', count: 2, pos: { x: -297.5, y: 5.5, z: 160.2 } },
        { templateId: 'goblin_iron_raider', count: 2, pos: { x: -301.5, y: 3.0, z: 169.0 } },
      ],
    },
  ],
  buildVoxelsFn: stampBlackwakeCove,
  buildThreeGroupFn: (materials, variantSeed = 0, worldPos = { x: -295, y: 3.0, z: 165 }) =>
    assembleStrongholdThreeGroup({
      id: 'dungeon_blackwake_cove',
      worldPos,
      halfX: 19.0,
      halfZ: 18.0,
      minWorldY: 0.0,
      maxWorldY: 15.6,
      stampFn: stampBlackwakeCove,
      materials,
      variantSeed,
      lights: [
        { dx: 9.5, y: 9.0, dz: -11.0, color: 0xffb733, intensity: 2.2, distance: 16 },
        { dx: -6.5, y: 4.3, dz: -1.5, color: 0xff9429, intensity: 1.7, distance: 14 },
        { dx: -2.0, y: 3.8, dz: 1.9, color: 0xffb347, intensity: 1.3, distance: 11 },
      ],
    }),
});

export const SHATTERED_BLADE_BARROW = new ArchitecturalComplexBase({
  id: 'dungeon_shattered_barrow',
  name: '古战场断剑冢',
  nameEn: 'Shattered-Blade Barrow',
  category: 'dungeon',
  factionId: 'sunken_bell_abbey',
  biomeKey: 'highland_meadow',
  icon: 'icon_sword',
  tags: ['dungeon', 'barrow', 'greatsword_monument', 'sarcophagus_court', 'undead_vigil', 'multi_tier'],
  lore: '荒原古战场中央凹陷的环状石冢。一柄长达十一米的远古陨铁石芯巨剑斜插在碎裂祭坛之上，幽蓝魂纹照亮下沉石棺庭院与北侧高耸的守夜石垣。',
  worldPos: { x: 35, y: 5.5, z: -205 },
  footprintRadius: 20,
  discoveredOnStart: false,
  floors: [
    {
      id: 'barrow_sarcophagus_court',
      label: '下沉石棺祭庭',
      minX: 27.0,
      maxX: 43.0,
      minZ: -213.0,
      maxZ: -197.0,
      y: 3.5,
      tacticalRole: 'sunken_arena_pit',
    },
    {
      id: 'barrow_burial_ring_terrace',
      label: '环状古墓石室台地',
      minX: 20.5,
      maxX: 49.5,
      minZ: -215.0,
      maxZ: -190.5,
      y: 5.5,
      tacticalRole: 'mid_ring_chambers',
      shoveDropM: 2.0,
    },
    {
      id: 'barrow_upper_vigil_parapet',
      label: '北垣守夜高台胸墙',
      minX: 23.5,
      maxX: 46.5,
      minZ: -221.0,
      maxZ: -215.0,
      y: 8.0,
      tacticalRole: 'high_ground_parapet',
      shoveDropM: 4.5,
    },
  ],
  stairsAndLadders: [
    {
      id: 'stairs_barrow_south_crypt',
      type: 'stairs',
      label: '南侧下沉墓道石阶',
      anchorId: 'dungeon_shattered_barrow',
      x: 35.0,
      z: -197.4,
      bottomY: 3.5,
      topY: 5.5,
      fromY: 3.5,
      toY: 5.5,
      bottomExit: { x: 35.0, y: 3.5, z: -199.2 },
      topExit: { x: 35.0, y: 5.5, z: -195.6 },
      facingYaw: 0,
      normalX: 0,
      normalZ: 1,
    },
    {
      id: 'stairs_barrow_north_crypt',
      type: 'stairs',
      label: '北侧下沉墓道石阶',
      anchorId: 'dungeon_shattered_barrow',
      x: 35.0,
      z: -212.6,
      bottomY: 3.5,
      topY: 5.5,
      fromY: 3.5,
      toY: 5.5,
      bottomExit: { x: 35.0, y: 3.5, z: -210.8 },
      topExit: { x: 35.0, y: 5.5, z: -214.4 },
      facingYaw: Math.PI,
      normalX: 0,
      normalZ: -1,
    },
    {
      id: 'stairs_barrow_west_vigil',
      type: 'stairs',
      label: '西侧守夜胸墙石阶',
      anchorId: 'dungeon_shattered_barrow',
      x: 27.5,
      z: -213.4,
      bottomY: 5.5,
      topY: 8.0,
      fromY: 5.5,
      toY: 8.0,
      bottomExit: { x: 27.5, y: 5.5, z: -211.2 },
      topExit: { x: 27.5, y: 8.0, z: -215.6 },
      facingYaw: Math.PI,
      normalX: 0,
      normalZ: -1,
    },
    {
      id: 'stairs_barrow_east_vigil',
      type: 'stairs',
      label: '东侧守夜胸墙石阶',
      anchorId: 'dungeon_shattered_barrow',
      x: 42.5,
      z: -213.4,
      bottomY: 5.5,
      topY: 8.0,
      fromY: 5.5,
      toY: 8.0,
      bottomExit: { x: 42.5, y: 5.5, z: -211.2 },
      topExit: { x: 42.5, y: 8.0, z: -215.6 },
      facingYaw: Math.PI,
      normalX: 0,
      normalZ: -1,
    },
    {
      id: 'ladder_barrow_east_flank',
      type: 'ladder',
      label: '东垣盗墓者攀梯',
      anchorId: 'dungeon_shattered_barrow',
      x: 46.65,
      z: -218.0,
      bottomY: 5.5,
      topY: 8.0,
      fromY: 5.5,
      toY: 8.0,
      bottomExit: { x: 47.5, y: 5.5, z: -218.0 },
      topExit: { x: 45.6, y: 8.0, z: -218.0 },
      facingYaw: -Math.PI * 0.5,
      normalX: 1,
      normalZ: 0,
    },
  ],
  npcs: [
    {
      id: 'npc_vigil_echo_knights',
      name: '断剑守墓残魂',
      role: 'ancient_guardian',
      pos: { x: 35.0, y: 8.0, z: -217.5 },
      dialogueHint: '通过宗教或历史检定（DC 13）诵读誓词可平息残魂并获赠古剑铭文拓片。',
    },
  ],
  props: [
    { id: 'prop_colossal_greatsword_plinth', kind: 'shrine', label: '十一米断剑碑文底座', pos: { x: 35.0, y: 3.5, z: -205.0 }, skillCheck: { skill: '宗教', dc: 13 } },
    { id: 'prop_royal_sarcophagus', kind: 'sarcophagus', label: '封蜡古骑士石棺', pos: { x: 39.5, y: 3.5, z: -209.5 }, skillCheck: { skill: '运动', dc: 14 } },
  ],
  encounters: [
    {
      id: 'enc_shattered_barrow_vigil',
      name: '断剑冢三层魂火围猎',
      recommendedLevel: 4,
      tacticalNotes: 'Y=8.0m 守夜胸墙相对 Y=3.5m 下沉石棺庭院拥有 4.5m 绝对高差，优先派敏捷或迷踪步角色抢占北垣高台。',
      spawns: [
        { templateId: 'sanctum_quicksilver_acolyte', count: 2, pos: { x: 35.0, y: 8.0, z: -216.5 } },
        { templateId: 'false_seal_pikeman', count: 2, pos: { x: 35.0, y: 3.5, z: -201.5 } },
      ],
    },
  ],
  buildVoxelsFn: stampShatteredBarrow,
  buildThreeGroupFn: (materials, variantSeed = 0, worldPos = { x: 35, y: 5.5, z: -205 }) =>
    assembleStrongholdThreeGroup({
      id: 'dungeon_shattered_barrow',
      worldPos,
      halfX: 18.0,
      halfZ: 18.0,
      minWorldY: 2.45,
      maxWorldY: 17.0,
      stampFn: stampShatteredBarrow,
      materials,
      variantSeed,
      lights: [
        { dx: 1.0, y: 7.5, dz: -0.4, color: 0x38bdf8, intensity: 2.3, distance: 18 },
        { dx: -9.5, y: 9.3, dz: -11.2, color: 0x38bdf8, intensity: 1.5, distance: 14 },
        { dx: 9.5, y: 9.3, dz: -11.2, color: 0x38bdf8, intensity: 1.5, distance: 14 },
      ],
    }),
});

export const DUERGAR_SLAG_FOUNDRY = new ArchitecturalComplexBase({
  id: 'dungeon_duergar_foundry',
  name: '灰矮人地下熔炉哨站',
  nameEn: 'Duergar Slag Foundry',
  category: 'stronghold',
  factionId: 'wayfarer_guild',
  biomeKey: 'broken_badlands',
  icon: 'icon_fireball',
  tags: ['stronghold', 'duergar', 'foundry', 'magma_hazard', 'iron_catwalk', 'brass_pipes', 'shove_hazard'],
  lore: '嵌于裂谷玄武岩断层中的灰矮人铆铁锻堡。炽橘色熔渣与岩浆河在底部沟槽奔涌，无护栏窄铁栈桥横悬其上，黄铜蒸汽管在铁壁间嘶鸣不休。',
  worldPos: { x: -165, y: 7.5, z: -255 },
  footprintRadius: 20,
  discoveredOnStart: false,
  floors: [
    {
      id: 'foundry_slag_channel_apron',
      label: '熔渣沟槽底层检修台',
      minX: -179.0,
      maxX: -151.0,
      minZ: -259.5,
      maxZ: -250.5,
      y: 5.5,
      tacticalRole: 'magma_hazard_brink',
    },
    {
      id: 'foundry_main_forge_decks',
      label: '铆铁玄武岩主锻台',
      minX: -180.5,
      maxX: -149.5,
      minZ: -270.5,
      maxZ: -239.5,
      y: 7.5,
      tacticalRole: 'main_anvil_bastion',
      shoveDropM: 2.5,
    },
    {
      id: 'foundry_iron_catwalks',
      label: '熔炉高空窄铁格栅栈桥',
      minX: -173.25,
      maxX: -156.75,
      minZ: -263.5,
      maxZ: -247.5,
      y: 8.5,
      tacticalRole: 'prime_shove_catwalk',
      shoveDropM: 3.5,
    },
    {
      id: 'foundry_overseer_pulpit',
      label: '督工高炉控制圣坛台',
      minX: -172.5,
      maxX: -157.5,
      minZ: -269.5,
      maxZ: -263.5,
      y: 11.0,
      tacticalRole: 'overseer_high_ground',
      shoveDropM: 6.0,
    },
  ],
  stairsAndLadders: [
    {
      id: 'stairs_foundry_west_catwalk',
      type: 'stairs',
      label: '西侧窄铁栈桥短阶',
      anchorId: 'dungeon_duergar_foundry',
      x: -172.0,
      z: -246.5,
      bottomY: 7.5,
      topY: 8.5,
      fromY: 7.5,
      toY: 8.5,
      bottomExit: { x: -172.0, y: 7.5, z: -245.0 },
      topExit: { x: -172.0, y: 8.5, z: -248.0 },
      facingYaw: Math.PI,
      normalX: 0,
      normalZ: 1,
    },
    {
      id: 'stairs_foundry_east_catwalk',
      type: 'stairs',
      label: '东侧窄铁栈桥短阶',
      anchorId: 'dungeon_duergar_foundry',
      x: -158.0,
      z: -246.5,
      bottomY: 7.5,
      topY: 8.5,
      fromY: 7.5,
      toY: 8.5,
      bottomExit: { x: -158.0, y: 7.5, z: -245.0 },
      topExit: { x: -158.0, y: 8.5, z: -248.0 },
      facingYaw: Math.PI,
      normalX: 0,
      normalZ: 1,
    },
    {
      id: 'ladder_foundry_west_slag_pit',
      type: 'ladder',
      label: '西熔渣槽检修铁梯',
      anchorId: 'dungeon_duergar_foundry',
      x: -174.5,
      z: -250.65,
      bottomY: 5.5,
      topY: 7.5,
      fromY: 5.5,
      toY: 7.5,
      bottomExit: { x: -174.5, y: 5.5, z: -251.5 },
      topExit: { x: -174.5, y: 7.5, z: -249.8 },
      facingYaw: 0,
      normalX: 0,
      normalZ: -1,
    },
    {
      id: 'ladder_foundry_overseer_west',
      type: 'ladder',
      label: '高炉督工台西铁梯',
      anchorId: 'dungeon_duergar_foundry',
      x: -170.5,
      z: -263.35,
      bottomY: 7.5,
      topY: 11.0,
      fromY: 7.5,
      toY: 11.0,
      bottomExit: { x: -170.5, y: 7.5, z: -262.4 },
      topExit: { x: -170.5, y: 11.0, z: -264.2 },
      facingYaw: Math.PI,
      normalX: 0,
      normalZ: 1,
    },
    {
      id: 'ladder_foundry_overseer_east',
      type: 'ladder',
      label: '高炉督工台东铁梯',
      anchorId: 'dungeon_duergar_foundry',
      x: -159.5,
      z: -263.35,
      bottomY: 7.5,
      topY: 11.0,
      fromY: 7.5,
      toY: 11.0,
      bottomExit: { x: -159.5, y: 7.5, z: -262.4 },
      topExit: { x: -159.5, y: 11.0, z: -264.2 },
      facingYaw: Math.PI,
      normalX: 0,
      normalZ: 1,
    },
  ],
  npcs: [
    {
      id: 'npc_duergar_foreman_krag',
      name: '灰矮人炉督克拉格',
      role: 'hostile_boss',
      pos: { x: -165.0, y: 11.0, z: -266.0 },
      dialogueHint: '受雇熔铸冷铁秘银锭并伪造官铸钢印，盾矮人角色可触发氏族宿怨质询。',
    },
  ],
  props: [
    { id: 'prop_brass_steam_valve', kind: 'mechanism', label: '高压黄铜蒸汽泄压阀', pos: { x: -177.5, y: 7.5, z: -266.5 }, skillCheck: { skill: '奥术', dc: 13 } },
    { id: 'prop_mithril_ingot_mold', kind: 'loot', label: '未冷却秘银锭铸模', pos: { x: -154.5, y: 7.5, z: -246.5 }, skillCheck: { skill: '调查', dc: 12 } },
  ],
  encounters: [
    {
      id: 'enc_duergar_catwalk_crucible',
      name: '灰矮人熔渣铁桥死斗',
      recommendedLevel: 4,
      tacticalNotes: 'Y=8.5m 窄铁栈桥正下方即为 Y=5.0m 炽热岩浆河，使用推撞（Shove）或雷鸣波将重甲敌人轰落熔池可造成巨额坠落与火焰伤害！',
      spawns: [
        { templateId: 'false_seal_pikeman', count: 2, pos: { x: -165.0, y: 8.5, z: -255.0 } },
        { templateId: 'goblin_alchemist_bomber', count: 2, pos: { x: -165.0, y: 11.0, z: -265.5 } },
      ],
    },
  ],
  buildVoxelsFn: stampDuergarFoundry,
  buildThreeGroupFn: (materials, variantSeed = 0, worldPos = { x: -165, y: 7.5, z: -255 }) =>
    assembleStrongholdThreeGroup({
      id: 'dungeon_duergar_foundry',
      worldPos,
      halfX: 18.0,
      halfZ: 18.0,
      minWorldY: 4.0,
      maxWorldY: 17.6,
      stampFn: stampDuergarFoundry,
      materials,
      variantSeed,
      lights: [
        { dx: 0.0, y: 6.2, dz: 0.0, color: 0xff6200, intensity: 2.8, distance: 20 },
        { dx: 0.0, y: 8.5, dz: -8.2, color: 0xff7b1f, intensity: 2.2, distance: 16 },
        { dx: -12.5, y: 9.0, dz: 7.0, color: 0xff6a00, intensity: 1.6, distance: 13 },
        { dx: 12.5, y: 9.0, dz: 7.0, color: 0xff6a00, intensity: 1.6, distance: 13 },
      ],
    }),
});

export const FROSTRIDGE_ICE_TROLL_CRAG = new ArchitecturalComplexBase({
  id: 'dungeon_frostridge_crag',
  name: '霜脊巨魔冰窟',
  nameEn: 'Frostridge Ice-Troll Crag',
  category: 'dungeon',
  factionId: 'border_wardens',
  biomeKey: 'alpine_pine_ridge',
  icon: 'icon_boot',
  tags: ['dungeon', 'ice_cavern', 'troll_lair', 'frozen_waterfall', 'explorer_camp', 'high_ground'],
  lore: '霜脊雪峰上布满青白冰牙的花岗岩巨洞。凝结成冰柱的瀑布连接着三层冰岩台地，洞外风雪中仍残留着多年前覆灭探险队的冻僵帐篷与风暴提灯。',
  worldPos: { x: 185, y: 10.5, z: -285 },
  footprintRadius: 20,
  discoveredOnStart: false,
  floors: [
    {
      id: 'frostridge_plunge_pool_approach',
      label: '冰瀑下层雪坡与冻潭',
      minX: 171.5,
      maxX: 198.5,
      minZ: -280.0,
      maxZ: -268.5,
      y: 8.5,
      tacticalRole: 'ice_slick_approach',
    },
    {
      id: 'frostridge_waterfall_ledge_and_cavern',
      label: '冰瀑中层岩台与巨魔冰窟口',
      minX: 168.5,
      maxX: 201.5,
      minZ: -299.5,
      maxZ: -279.0,
      y: 10.5,
      tacticalRole: 'cavern_arena_and_camp',
      shoveDropM: 2.0,
    },
    {
      id: 'frostridge_upper_overlook',
      label: '雪冠冰崖上层瞭望脊',
      minX: 168.5,
      maxX: 198.0,
      minZ: -301.5,
      maxZ: -290.25,
      y: 14.0,
      tacticalRole: 'sniper_overlook_ridge',
      shoveDropM: 3.5,
    },
  ],
  stairsAndLadders: [
    {
      id: 'stairs_frostridge_lower_snow_steps',
      type: 'stairs',
      label: '冰潭登台雪岩阶',
      anchorId: 'dungeon_frostridge_crag',
      x: 186.0,
      z: -277.5,
      bottomY: 8.5,
      topY: 10.5,
      fromY: 8.5,
      toY: 10.5,
      bottomExit: { x: 186.0, y: 8.5, z: -275.0 },
      topExit: { x: 186.0, y: 10.5, z: -280.0 },
      facingYaw: Math.PI,
      normalX: 0,
      normalZ: 1,
    },
    {
      id: 'ladder_frostridge_waterfall_pitons',
      type: 'ladder',
      label: '西侧冰瀑岩钉绳梯',
      anchorId: 'dungeon_frostridge_crag',
      x: 178.5,
      z: -278.85,
      bottomY: 8.5,
      topY: 10.5,
      fromY: 8.5,
      toY: 10.5,
      bottomExit: { x: 178.5, y: 8.5, z: -278.0 },
      topExit: { x: 178.5, y: 10.5, z: -279.8 },
      facingYaw: Math.PI,
      normalX: 0,
      normalZ: 1,
    },
    {
      id: 'ladder_frostridge_upper_overlook',
      type: 'ladder',
      label: '探险队上层瞭望绳梯',
      anchorId: 'dungeon_frostridge_crag',
      x: 196.0,
      z: -290.1,
      bottomY: 10.5,
      topY: 14.0,
      fromY: 10.5,
      toY: 14.0,
      bottomExit: { x: 196.0, y: 10.5, z: -289.2 },
      topExit: { x: 196.0, y: 14.0, z: -291.2 },
      facingYaw: Math.PI,
      normalX: 0,
      normalZ: 1,
    },
    {
      id: 'stairs_frostridge_east_crag_climb',
      type: 'stairs',
      label: '东脊凿冰盘山阶',
      anchorId: 'dungeon_frostridge_crag',
      x: 199.1,
      z: -290.0,
      bottomY: 10.5,
      topY: 14.0,
      fromY: 10.5,
      toY: 14.0,
      bottomExit: { x: 199.1, y: 10.5, z: -286.0 },
      topExit: { x: 197.5, y: 14.0, z: -294.0 },
      facingYaw: Math.PI,
      normalX: 0,
      normalZ: 1,
    },
  ],
  npcs: [
    {
      id: 'npc_frozen_scout_journal',
      name: '冻僵的北峡巡林斥候遗骸',
      role: 'lore_corpse',
      pos: { x: 193.0, y: 10.5, z: -282.5 },
      dialogueHint: '遗留的皮囊中记载着霜脊巨魔惧怕火焰与强酸的弱点，以及巡林卫失踪小队的最后密令。',
    },
  ],
  props: [
    { id: 'prop_explorer_frozen_chest', kind: 'chest', label: '探险队霜封铁皮补给箱', pos: { x: 196.7, y: 10.8, z: -283.0 }, skillCheck: { skill: '调查', dc: 12 } },
    { id: 'prop_icicle_overhang', kind: 'hazard', label: '悬垂巨型冰牙簇', pos: { x: 185.0, y: 13.0, z: -289.6 }, hazard: 'shatter_drop_2d8_piercing' },
  ],
  encounters: [
    {
      id: 'enc_frostridge_troll_den',
      name: '霜脊冰窟猎杀战',
      recommendedLevel: 4,
      tacticalNotes: '先攀上 Y=14.0m 雪冠瞭望脊获取 +3.5m 远程高地优势；远程轰击洞口冰牙可砸伤下方巨魔，并用火焰法术抑制其再生。',
      spawns: [
        { templateId: 'false_seal_pikeman', count: 2, pos: { x: 184.0, y: 10.5, z: -293.0 } },
        { templateId: 'goblin_iron_raider', count: 2, pos: { x: 180.0, y: 10.5, z: -286.5 } },
      ],
    },
  ],
  buildVoxelsFn: stampFrostridgeCrag,
  buildThreeGroupFn: (materials, variantSeed = 0, worldPos = { x: 185, y: 10.5, z: -285 }) =>
    assembleStrongholdThreeGroup({
      id: 'dungeon_frostridge_crag',
      worldPos,
      halfX: 18.0,
      halfZ: 18.0,
      minWorldY: 7.45,
      maxWorldY: 21.5,
      stampFn: stampFrostridgeCrag,
      materials,
      variantSeed,
      lights: [
        { dx: 0.0, y: 12.2, dz: -5.0, color: 0x38bdf8, intensity: 2.0, distance: 16 },
        { dx: 5.8, y: 11.4, dz: 3.2, color: 0xffaa33, intensity: 1.6, distance: 12 },
        { dx: 8.5, y: 15.2, dz: -7.0, color: 0x7dd3fc, intensity: 1.5, distance: 14 },
      ],
    }),
});

export const INQUISITOR_CLIFF_GAOL = new ArchitecturalComplexBase({
  id: 'dungeon_inquisitor_gaol',
  name: '废弃审判庭黑狱',
  nameEn: 'Abandoned Inquisitor Cliff-Gaol',
  category: 'dungeon',
  factionId: 'sunken_bell_abbey',
  biomeKey: 'silver_citadel',
  icon: 'icon_skull',
  tags: ['dungeon', 'gothic_prison', 'hanging_cages', 'broken_bridge_jump', 'archive_tower', 'cold_flame'],
  lore: '矗立于东南绝壁之巅的哥特式石砌黑狱。通往狱门的长桥已断裂出三米深渊（可借跳跃或迷踪步飞越），悬崖铁绞架下吊着锻铁囚笼，冷焰火盆映照着十二米高的典狱官档案塔。',
  worldPos: { x: 255, y: 8.5, z: 195 },
  footprintRadius: 21,
  discoveredOnStart: false,
  floors: [
    {
      id: 'gaol_chasm_scramble_base',
      label: '断桥裂渊底部岩床',
      minX: 247.0,
      maxX: 263.0,
      minZ: 201.5,
      maxZ: 204.5,
      y: 4.0,
      tacticalRole: 'chasm_bottom_bypass',
    },
    {
      id: 'gaol_south_broken_bridge_abutment',
      label: '南外门断桥引桥台',
      minX: 250.75,
      maxX: 259.25,
      minZ: 204.5,
      maxZ: 211.5,
      y: 8.5,
      tacticalRole: 'jump_launch_abutment',
      shoveDropM: 4.5,
    },
    {
      id: 'gaol_courtyard_and_cellblock',
      label: '黑狱中庭与哥特铁栏牢房区',
      minX: 241.75,
      maxX: 268.25,
      minZ: 180.75,
      maxZ: 201.5,
      y: 8.5,
      tacticalRole: 'main_prison_courtyard',
      shoveDropM: 4.5,
    },
    {
      id: 'gaol_warden_archive_tower',
      label: '典狱官档案高塔层',
      minX: 257.5,
      maxX: 268.0,
      minZ: 181.0,
      maxZ: 191.5,
      y: 12.0,
      tacticalRole: 'archive_tower_overwatch',
      shoveDropM: 3.5,
    },
  ],
  stairsAndLadders: [
    {
      id: 'jump_gaol_broken_bridge_gap',
      type: 'jump_gap',
      label: '三米断桥裂口（跳跃 / 迷踪步）',
      anchorId: 'dungeon_inquisitor_gaol',
      requiredAction: 'act_jump|misty_step',
      gapDistanceM: 3.0,
      x: 255.0,
      z: 203.0,
      bottomY: 8.5,
      topY: 8.5,
      fromY: 8.5,
      toY: 8.5,
      bottomExit: { x: 255.0, y: 8.5, z: 204.8 },
      topExit: { x: 255.0, y: 8.5, z: 201.2 },
      facingYaw: Math.PI,
      normalX: 0,
      normalZ: 1,
    },
    {
      id: 'ladder_gaol_chasm_south',
      type: 'ladder',
      label: '南桥墩渊底攀铁梯',
      anchorId: 'dungeon_inquisitor_gaol',
      x: 250.35,
      z: 206.0,
      bottomY: 4.0,
      topY: 8.5,
      fromY: 4.0,
      toY: 8.5,
      bottomExit: { x: 249.5, y: 4.0, z: 206.0 },
      topExit: { x: 251.2, y: 8.5, z: 206.0 },
      facingYaw: Math.PI * 0.5,
      normalX: -1,
      normalZ: 0,
    },
    {
      id: 'ladder_gaol_chasm_north',
      type: 'ladder',
      label: '北院壁渊底攀铁梯',
      anchorId: 'dungeon_inquisitor_gaol',
      x: 250.35,
      z: 200.0,
      bottomY: 4.0,
      topY: 8.5,
      fromY: 4.0,
      toY: 8.5,
      bottomExit: { x: 249.5, y: 4.0, z: 200.0 },
      topExit: { x: 251.2, y: 8.5, z: 200.0 },
      facingYaw: Math.PI * 0.5,
      normalX: -1,
      normalZ: 0,
    },
    {
      id: 'stairs_gaol_warden_archive',
      type: 'stairs',
      label: '典狱官档案塔外石阶',
      anchorId: 'dungeon_inquisitor_gaol',
      x: 256.4,
      z: 192.0,
      bottomY: 8.5,
      topY: 12.0,
      fromY: 8.5,
      toY: 12.0,
      bottomExit: { x: 256.4, y: 8.5, z: 194.8 },
      topExit: { x: 258.2, y: 12.0, z: 189.6 },
      facingYaw: Math.PI,
      normalX: 0,
      normalZ: 1,
    },
    {
      id: 'ladder_gaol_warden_south',
      type: 'ladder',
      label: '档案塔南壁铁梯',
      anchorId: 'dungeon_inquisitor_gaol',
      x: 262.5,
      z: 191.65,
      bottomY: 8.5,
      topY: 12.0,
      fromY: 8.5,
      toY: 12.0,
      bottomExit: { x: 262.5, y: 8.5, z: 192.5 },
      topExit: { x: 262.5, y: 12.0, z: 190.7 },
      facingYaw: Math.PI,
      normalX: 0,
      normalZ: 1,
    },
  ],
  npcs: [
    {
      id: 'npc_caged_witness_aldric',
      name: '悬笼囚徒奥德里克书记官',
      role: 'captive_witness',
      pos: { x: 241.8, y: 8.5, z: 196.5 },
      dialogueHint: '因拒绝销毁审判庭冷焰秘仪卷宗而被关入悬崖铁笼，救出后可提供关键证词。',
    },
  ],
  props: [
    { id: 'prop_inquisitor_seal_ledger', kind: 'scroll', label: '典狱官冷焰审讯密档', pos: { x: 262.8, y: 12.85, z: 186.8 }, skillCheck: { skill: '调查', dc: 14 } },
    { id: 'prop_hanging_cage_winch', kind: 'mechanism', label: '悬崖锻铁囚笼绞链桩', pos: { x: 242.5, y: 8.5, z: 196.5 }, skillCheck: { skill: '巧手', dc: 13 } },
  ],
  encounters: [
    {
      id: 'enc_inquisitor_gaol_warden',
      name: '黑狱断桥与冷焰档案塔之战',
      recommendedLevel: 5,
      tacticalNotes: '利用跳跃动作（act_jump）或迷踪步（misty_step）越过 Z=+6.5..+9.5m 断桥裂口直取中庭，再登 Y=12.0m 档案塔压制冷焰司祭。',
      spawns: [
        { templateId: 'sanctum_quicksilver_acolyte', count: 2, pos: { x: 262.5, y: 12.0, z: 188.0 } },
        { templateId: 'false_seal_pikeman', count: 2, pos: { x: 255.0, y: 8.5, z: 198.5 } },
      ],
    },
  ],
  buildVoxelsFn: stampInquisitorGaol,
  buildThreeGroupFn: (materials, variantSeed = 0, worldPos = { x: 255, y: 8.5, z: 195 }) =>
    assembleStrongholdThreeGroup({
      id: 'dungeon_inquisitor_gaol',
      worldPos,
      halfX: 18.0,
      halfZ: 18.0,
      minWorldY: 3.5,
      maxWorldY: 19.2,
      stampFn: stampInquisitorGaol,
      materials,
      variantSeed,
      lights: [
        { dx: 0.0, y: 9.8, dz: 7.8, color: 0x5eead4, intensity: 1.8, distance: 15 },
        { dx: -3.0, y: 9.8, dz: -2.0, color: 0xa855f7, intensity: 1.7, distance: 15 },
        { dx: 9.5, y: 13.4, dz: -6.5, color: 0x38bdf8, intensity: 2.1, distance: 16 },
      ],
    }),
});

export const STRONGHOLDS_GROUP_B = Object.freeze([
  IRONTHORN_TOLLGATE_KEEP,
  BLACKWAKE_SMUGGLER_COVE,
  SHATTERED_BLADE_BARROW,
  DUERGAR_SLAG_FOUNDRY,
  FROSTRIDGE_ICE_TROLL_CRAG,
  INQUISITOR_CLIFF_GAOL,
]);

export const STRONGHOLDS_GROUP_B_MAP = Object.freeze(
  STRONGHOLDS_GROUP_B.reduce((acc, complex) => {
    acc[complex.id] = complex;
    return acc;
  }, {})
);

export function registerStrongholdsAndDungeonsB(registry = GLOBAL_CONTENT_REGISTRY) {
  if (!registry || typeof registry.registerArchitecturalComplex !== 'function') {
    return STRONGHOLDS_GROUP_B;
  }
  for (const complex of STRONGHOLDS_GROUP_B) {
    registry.registerArchitecturalComplex(complex);
  }
  return STRONGHOLDS_GROUP_B;
}

registerStrongholdsAndDungeonsB(GLOBAL_CONTENT_REGISTRY);

export default STRONGHOLDS_GROUP_B;
