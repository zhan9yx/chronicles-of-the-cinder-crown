/**
 * @file src/content/packs/pets/wow_mounts_caravans_companions/voxelMountCaravanMesher.js
 * V2 VoxelCraftKernel micro-voxel organic & tack mesher for
 * `pack_c6_wow_mounts_caravans_companions` (Resculpt Wave R1-07).
 *
 * Wraps `VoxelCraftGrid` and `buildCraftAssetHandle` with bilateral anatomical
 * spine, thin-membrane wing/plumage, 6-connected crisp leather tack/reins,
 * contoured saddles, and spoked wagon wheel helpers (`craftTier: 'v2_sculpted'`).
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const SHARED_MOUNT_CARAVAN_MATERIALS = Object.freeze({
  fauna: Object.freeze([
    'mat_mount_fauna_hide_coat',
    'mat_mount_tack_leather_iron',
  ]),
  pet: Object.freeze([
    'mat_companion_pet_fur_plumage',
    'mat_companion_pet_collar_trim',
  ]),
  creature: Object.freeze([
    'mat_barded_mount_hide_gel',
    'mat_barded_mount_plate_crystal',
  ]),
  vessel: Object.freeze([
    'mat_caravan_timber_canvas',
    'mat_caravan_iron_aether',
  ]),
});

const PROSPERITY_DELTA = Object.freeze({
  declining: -0.05,
  stable: 0.0,
  flourishing: 0.03,
});

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function hash3(x, y, z) {
  let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) >>> 0;
  h = ((h >> 13) ^ h) >>> 0;
  return (h & 1023) / 1023;
}

function makeNearestPointColorFn(absPts, fallbackColor) {
  const colored = absPts.filter((p) => p.color !== undefined);
  if (colored.length === 0) return null;
  if (colored.length === 1) {
    const c = colored[0].color;
    return () => c;
  }
  return (vx, vy, vz) => {
    let bestCol = fallbackColor;
    let bestD2 = Infinity;
    for (let i = 0; i < colored.length; i += 1) {
      const p = colored[i];
      const dx = vx - p.x;
      const dy = vy - p.y;
      const dz = vz - p.z;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < bestD2) {
        bestD2 = d2;
        bestCol = p.color;
      }
    }
    return bestCol;
  };
}

export class MountCraftBuilder {
  constructor(spec, materialKeys, prosperityState = 'stable') {
    this.spec = spec;
    this.materialKeys = materialKeys;
    this.prosperityDelta = PROSPERITY_DELTA[prosperityState] ?? 0;
    this.s = Number.isFinite(spec.coordScale) && spec.coordScale > 0 ? spec.coordScale : 1.0;
    this.sx = spec.grid.sx;
    this.sy = spec.grid.sy;
    this.sz = spec.grid.sz;
    this.vs = spec.voxelSizeMeters;
    this.cx = Math.floor(this.sx * 0.5);
    this.cz = Math.floor(this.sz * 0.5);
    this.grid = new VoxelCraftGrid(this.sx, this.sy, this.sz, {
      voxelSizeMeters: this.vs,
      materialKeys,
    });
  }

  matKey(matIdx = 0) {
    return this.materialKeys[matIdx === 1 ? 1 : 0];
  }

  tint(hex, delta = 0) {
    const total = delta + this.prosperityDelta;
    return total === 0 ? hex : shadeColorHex(hex, total);
  }

  lerp(hexA, hexB, t) {
    return this.tint(lerpColorHex(hexA, hexB, clamp01(t)), 0);
  }

  _setRaw(dx, y, dz, hex, matIdx = 0) {
    this.grid.set(
      Math.round(this.cx + dx),
      Math.round(y),
      Math.round(this.cz + dz),
      this.tint(hex, 0),
      this.matKey(matIdx)
    );
  }

  _setSymRaw(dx, y, dz, hex, matIdx = 0) {
    const col = this.tint(hex, 0);
    const mk = this.matKey(matIdx);
    const ry = Math.round(y);
    const rz = Math.round(this.cz + dz);
    this.grid.set(Math.round(this.cx - dx), ry, rz, col, mk);
    this.grid.set(Math.round(this.cx + dx), ry, rz, col, mk);
  }

  _boxRaw(dx0, y0, dz0, dx1, y1, dz1, colorOrFn, matIdx = 0) {
    const col = typeof colorOrFn === 'function' ? colorOrFn : this.tint(colorOrFn, 0);
    this.grid.box(
      Math.round(this.cx + dx0),
      Math.round(y0),
      Math.round(this.cz + dz0),
      Math.round(this.cx + dx1),
      Math.round(y1),
      Math.round(this.cz + dz1),
      col,
      this.matKey(matIdx)
    );
  }

  _symBoxRaw(dx0, y0, dz0, dx1, y1, dz1, colorOrFn, matIdx = 0) {
    const lo = Math.min(dx0, dx1);
    const hi = Math.max(dx0, dx1);
    this._boxRaw(lo, y0, dz0, hi, y1, dz1, colorOrFn, matIdx);
    this._boxRaw(-hi, y0, dz0, -lo, y1, dz1, colorOrFn, matIdx);
  }

  /**
   * 6-connected 1-voxel 3D strap/rein line (steps strictly 1 axis per voxel).
   */
  _line3DRaw(dx0, y0, dz0, dx1, y1, dz1, hex, matIdx = 0) {
    let x = Math.round(this.cx + dx0);
    let y = Math.round(y0);
    let z = Math.round(this.cz + dz0);
    const tx = Math.round(this.cx + dx1);
    const ty = Math.round(y1);
    const tz = Math.round(this.cz + dz1);
    const col = this.tint(hex, 0);
    const mk = this.matKey(matIdx);

    this.grid.set(x, y, z, col, mk);
    const maxSteps = Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(tz - z);
    for (let step = 0; step < maxSteps; step += 1) {
      const rx = Math.abs(tx - x);
      const ry = Math.abs(ty - y);
      const rz = Math.abs(tz - z);
      if (rx >= ry && rx >= rz && rx > 0) {
        x += tx > x ? 1 : -1;
      } else if (ry >= rx && ry >= rz && ry > 0) {
        y += ty > y ? 1 : -1;
      } else if (rz > 0) {
        z += tz > z ? 1 : -1;
      }
      this.grid.set(x, y, z, col, mk);
    }
  }

  _symLine3DRaw(dx0, y0, dz0, dx1, y1, dz1, hex, matIdx = 0) {
    this._line3DRaw(dx0, y0, dz0, dx1, y1, dz1, hex, matIdx);
    this._line3DRaw(-dx0, y0, dz0, -dx1, y1, dz1, hex, matIdx);
  }

  coatColorFn({
    dorsalHex,
    midHex,
    bellyHex,
    spotHex = null,
    yMin = 6,
    yMax = 28,
    band = 3,
    pattern = 'dapple',
  }) {
    const dCol = this.tint(dorsalHex, 0);
    const mCol = this.tint(midHex, 0);
    const bCol = this.tint(bellyHex, 0);
    const sCol = spotHex !== null ? this.tint(spotHex, 0) : null;
    const scaledMin = yMin * this.s;
    const span = Math.max(1, (yMax - yMin) * this.s);
    const bStep = Math.max(1, band | 0);

    return (gx, gy, gz) => {
      const bx = Math.floor(gx / bStep);
      const by = Math.floor(gy / bStep);
      const bz = Math.floor(gz / bStep);
      const rawT = clamp01((gy - scaledMin) / span);

      let base = rawT < 0.34 ? bCol : rawT < 0.72 ? mCol : dCol;

      if (sCol !== null) {
        if (pattern === 'dapple') {
          const n = hash3(bx, by, bz);
          if (n > 0.80 && rawT > 0.25) {
            base = sCol;
          }
        } else if (pattern === 'stripe') {
          if (((bz + Math.floor(by * 0.5)) & 1) === 0 && rawT > 0.30) {
            base = sCol;
          }
        } else if (pattern === 'scale') {
          if (((bx + by + bz) % 3) === 0 && rawT > 0.32) {
            base = sCol;
          }
        } else if (pattern === 'plank') {
          const n = hash3(bx, by, 7);
          if (n > 0.70) {
            base = sCol;
          }
        }
      }
      return base;
    };
  }

  setRel(dx, y, dz, hex, matIdx = 0) {
    const s = this.s;
    this._setRaw(dx * s, y * s, dz * s, hex, matIdx);
  }

  setSym(dx, y, dz, hex, matIdx = 0) {
    const s = this.s;
    this._setSymRaw(dx * s, y * s, dz * s, hex, matIdx);
  }

  boxRel(dx0, y0, dz0, dx1, y1, dz1, colorOrFn, matIdx = 0) {
    const s = this.s;
    this._boxRaw(dx0 * s, y0 * s, dz0 * s, dx1 * s, y1 * s, dz1 * s, colorOrFn, matIdx);
  }

  symBox(dx0, y0, dz0, dx1, y1, dz1, colorOrFn, matIdx = 0) {
    const s = this.s;
    this._symBoxRaw(dx0 * s, y0 * s, dz0 * s, dx1 * s, y1 * s, dz1 * s, colorOrFn, matIdx);
  }

  clearRel(dx0, y0, dz0, dx1, y1, dz1) {
    const s = this.s;
    this.grid.clearBox(
      Math.round(this.cx + dx0 * s),
      Math.round(y0 * s),
      Math.round(this.cz + dz0 * s),
      Math.round(this.cx + dx1 * s),
      Math.round(y1 * s),
      Math.round(this.cz + dz1 * s)
    );
  }

  ellipsoidRel(dx, y, dz, rx, ry, rz, colorOrFn, matIdx = 0) {
    const s = this.s;
    const col = typeof colorOrFn === 'function' ? colorOrFn : this.tint(colorOrFn, 0);
    this.grid.ellipsoid(
      this.cx + dx * s,
      y * s,
      this.cz + dz * s,
      Math.max(0.85, rx * s),
      Math.max(0.85, ry * s),
      Math.max(0.85, rz * s),
      col,
      this.matKey(matIdx)
    );
  }

  symEllipsoid(dx, y, dz, rx, ry, rz, colorOrFn, matIdx = 0) {
    this.ellipsoidRel(-dx, y, dz, rx, ry, rz, colorOrFn, matIdx);
    this.ellipsoidRel(dx, y, dz, rx, ry, rz, colorOrFn, matIdx);
  }

  spineRel(points, { matIdx = 0, stepsPerSeg = 18, colorFn = null, color = 0x888888 } = {}) {
    const s = this.s;
    const defCol = this.tint(color, 0);
    const absPts = points.map((p) => ({
      x: this.cx + (p.dx ?? 0) * s,
      y: p.y * s,
      z: this.cz + (p.dz ?? 0) * s,
      rx: Math.max(0.88, p.rx * s),
      ry: Math.max(0.88, p.ry * s),
      rz: Math.max(0.88, p.rz * s),
      color: p.color !== undefined ? this.tint(p.color, 0) : undefined,
    }));
    const resolvedFn = colorFn || makeNearestPointColorFn(absPts, defCol);
    this.grid.sculptTaperedSpine(absPts, {
      matKey: this.matKey(matIdx),
      stepsPerSeg,
      colorFn: resolvedFn,
      color: defCol,
    });
  }

  symSpine(points, { matIdx = 0, stepsPerSeg = 16, colorFn = null, color = 0x888888 } = {}) {
    const s = this.s;
    const defCol = this.tint(color, 0);
    const leftPts = points.map((p) => ({
      x: this.cx - (p.dx ?? 0) * s,
      y: p.y * s,
      z: this.cz + (p.dz ?? 0) * s,
      rx: Math.max(0.88, p.rx * s),
      ry: Math.max(0.88, p.ry * s),
      rz: Math.max(0.88, p.rz * s),
      color: p.color !== undefined ? this.tint(p.color, 0) : undefined,
    }));
    const rightPts = points.map((p) => ({
      x: this.cx + (p.dx ?? 0) * s,
      y: p.y * s,
      z: this.cz + (p.dz ?? 0) * s,
      rx: Math.max(0.88, p.rx * s),
      ry: Math.max(0.88, p.ry * s),
      rz: Math.max(0.88, p.rz * s),
      color: p.color !== undefined ? this.tint(p.color, 0) : undefined,
    }));
    this.grid.sculptTaperedSpine(leftPts, {
      matKey: this.matKey(matIdx),
      stepsPerSeg,
      colorFn: colorFn || makeNearestPointColorFn(leftPts, defCol),
      color: defCol,
    });
    this.grid.sculptTaperedSpine(rightPts, {
      matKey: this.matKey(matIdx),
      stepsPerSeg,
      colorFn: colorFn || makeNearestPointColorFn(rightPts, defCol),
      color: defCol,
    });
  }

  centerMembrane(pA, pB, pC, {
    color = 0x888888,
    edgeColor = null,
    matIdx = 0,
    thickness = 1,
    steps = 34,
    colorFn = null,
  } = {}) {
    const s = this.s;
    const toAbs = (p) => ({
      x: this.cx + (p.dx ?? 0) * s,
      y: p.y * s,
      z: this.cz + (p.dz ?? 0) * s,
    });
    this.grid.sculptThinMembrane(toAbs(pA), toAbs(pB), toAbs(pC), {
      color: this.tint(color, 0),
      edgeColor: edgeColor !== null ? this.tint(edgeColor, 0) : this.tint(color, -0.14),
      matKey: this.matKey(matIdx),
      thickness,
      steps: Math.max(steps, 56),
      colorFn,
    });
  }

  symMembrane(pA, pB, pC, {
    color = 0x888888,
    edgeColor = null,
    matIdx = 0,
    thickness = 1,
    steps = 34,
    colorFn = null,
  } = {}) {
    const s = this.s;
    const toLeft = (p) => ({
      x: this.cx - (p.dx ?? 0) * s,
      y: p.y * s,
      z: this.cz + (p.dz ?? 0) * s,
    });
    const toRight = (p) => ({
      x: this.cx + (p.dx ?? 0) * s,
      y: p.y * s,
      z: this.cz + (p.dz ?? 0) * s,
    });
    const opts = {
      color: this.tint(color, 0),
      edgeColor: edgeColor !== null ? this.tint(edgeColor, 0) : this.tint(color, -0.14),
      matKey: this.matKey(matIdx),
      thickness,
      steps: Math.max(steps, 56),
      colorFn,
    };
    this.grid.sculptThinMembrane(toLeft(pA), toLeft(pB), toLeft(pC), opts);
    this.grid.sculptThinMembrane(toRight(pA), toRight(pB), toRight(pC), opts);
  }

  sculptQuadrupedLimbs({
    dxFront = 3.5,
    dxHind = 3.8,
    shoulderY = 20,
    shoulderDz = 8.5,
    kneeY = 10,
    kneeDz = 9.5,
    frontFetlockY = 3,
    frontHoofDz = 8.6,
    hipY = 21,
    hipDz = -9.5,
    hockY = 10,
    hockDz = -12.2,
    hindFetlockY = 3,
    hindHoofDz = -10.0,
    upperR = 2.3,
    midR = 1.45,
    lowerR = 1.15,
    hoofR = 1.45,
    upperHex,
    lowerHex,
    jointHex,
    hoofHex,
    shoeHex = null,
    isPaw = false,
  }) {
    this.symSpine([
      { dx: dxFront - 0.4, y: shoulderY, dz: shoulderDz, rx: upperR, ry: upperR * 1.15, rz: upperR * 1.1, color: upperHex },
      { dx: dxFront, y: kneeY, dz: kneeDz, rx: midR, ry: midR, rz: midR * 1.05, color: jointHex },
      { dx: dxFront, y: frontFetlockY, dz: frontHoofDz - 0.2, rx: lowerR, ry: lowerR, rz: lowerR, color: lowerHex },
      { dx: dxFront, y: 1.0, dz: frontHoofDz, rx: hoofR, ry: 1.2, rz: hoofR * (isPaw ? 1.2 : 1.05), color: hoofHex },
    ], { matIdx: 0, stepsPerSeg: 16 });

    this.symSpine([
      { dx: dxHind - 0.4, y: hipY, dz: hipDz, rx: upperR * 1.1, ry: upperR * 1.2, rz: upperR * 1.2, color: upperHex },
      { dx: dxHind, y: hockY, dz: hockDz, rx: midR * 1.05, ry: midR * 1.05, rz: midR * 1.05, color: jointHex },
      { dx: dxHind, y: hindFetlockY, dz: hindHoofDz - 0.2, rx: lowerR, ry: lowerR, rz: lowerR, color: lowerHex },
      { dx: dxHind, y: 1.0, dz: hindHoofDz, rx: hoofR, ry: 1.2, rz: hoofR * (isPaw ? 1.2 : 1.05), color: hoofHex },
    ], { matIdx: 0, stepsPerSeg: 16 });

    const s = this.s;
    const padHalf = Math.max(1, Math.floor(hoofR * s));
    const fz = Math.round(frontHoofDz * s);
    const hz = Math.round(hindHoofDz * s);
    const fx = Math.round(dxFront * s);
    const hx = Math.round(dxHind * s);
    this._symBoxRaw(fx - padHalf + 1, 0, fz - padHalf + 1, fx + padHalf, 1, fz + padHalf, hoofHex, 0);
    this._symBoxRaw(hx - padHalf + 1, 0, hz - padHalf + 1, hx + padHalf, 1, hz + padHalf, hoofHex, 0);

    if (shoeHex !== null && !isPaw) {
      this._symBoxRaw(fx - padHalf + 1, 0, fz + padHalf, fx + padHalf, 0, fz + padHalf, shoeHex, 1);
      this._symBoxRaw(hx - padHalf + 1, 0, hz + padHalf, hx + padHalf, 0, hz + padHalf, shoeHex, 1);
    } else if (isPaw && shoeHex !== null) {
      this._setSymRaw(fx, 0, fz + padHalf, shoeHex, 1);
      this._setSymRaw(hx, 0, hz + padHalf, shoeHex, 1);
    }
  }

  sculptPointedEars({
    dxBase = 2.0,
    yBase = 28,
    dzBase = 11,
    height = 4,
    splayDx = 1.0,
    tiltDz = 0.5,
    outerHex,
    innerHex,
    tipHex,
  }) {
    const s = this.s;
    const h = Math.max(3, Math.round(height * Math.max(0.8, s)));
    const bx = dxBase * s;
    const by = Math.round(yBase * s);
    const bz = dzBase * s;
    const sx = splayDx * s;
    const sz = tiltDz * s;

    let prevDx = Math.round(bx);
    let prevDz = Math.round(bz);
    this._symBoxRaw(Math.max(0, prevDx - 1), by - 2, prevDz - 1, prevDx, by - 1, prevDz, outerHex, 0);

    for (let i = 0; i <= h; i += 1) {
      const t = i / h;
      const dx = Math.round(bx + sx * t);
      const y = by + i;
      const dz = Math.round(bz + sz * t);
      const col = i === h ? tipHex : outerHex;

      if (i > 0 && (dx !== prevDx || dz !== prevDz)) {
        this._setSymRaw(prevDx, y, prevDz, outerHex, 0);
        if (dx !== prevDx && dz !== prevDz) {
          this._setSymRaw(dx, y, prevDz, outerHex, 0);
        }
      }

      this._setSymRaw(dx, y, dz, col, 0);
      if (i < h - 1) {
        this._setSymRaw(dx, y, dz - 1, outerHex, 0);
        this._setSymRaw(dx, y, dz + 1, innerHex, 0);
      }
      prevDx = dx;
      prevDz = dz;
    }
  }

  sculptDualToneEyes({
    dx = 2.0,
    y = 26,
    dz = 14,
    scleraHex = 0xf0eadc,
    pupilHex = 0x161920,
    browHex = null,
    forwardGaze = false,
  }) {
    const s = this.s;
    const ex = Math.max(1, Math.round(dx * s));
    const ey = Math.round(y * s);
    const ez = Math.round(dz * s);
    if (forwardGaze) {
      this._setSymRaw(ex, ey, ez - 1, pupilHex, 1);
      this._setSymRaw(ex, ey, ez, pupilHex, 1);
      this._setSymRaw(Math.max(0, ex - 1), ey, ez, scleraHex, 0);
      if (browHex !== null) {
        this._symBoxRaw(Math.max(0, ex - 1), ey + 1, ez - 1, ex, ey + 1, ez, browHex, 0);
      }
    } else {
      this._setSymRaw(Math.max(0, ex - 1), ey, ez, scleraHex, 0);
      this._setSymRaw(ex, ey, ez - 1, scleraHex, 0);
      this._setSymRaw(ex, ey, ez, pupilHex, 1);
      if (browHex !== null) {
        this._symBoxRaw(Math.max(0, ex - 1), ey + 1, ez - 1, ex, ey + 1, ez, browHex, 0);
      }
    }
  }

  sculptFittedSaddle({
    yBack = 25,
    dzCenter = 0,
    barrelRx = 5,
    halfLen = 5,
    girthBottomY = 15,
    blanketHex = 0x7c2d26,
    trimHex = 0xd6ae58,
    leatherHex = 0x5c3822,
    seatHex = 0x452817,
    metalHex = 0xb99c5b,
    stirrupDrop = 8,
  }) {
    const s = this.s;
    const yb = Math.round(yBack * s);
    const zc = Math.round(dzCenter * s);
    const hl = Math.max(2, Math.round(halfLen * s));
    const wPad = Math.max(2, Math.round(barrelRx * s));
    const z0 = zc - hl;
    const z1 = zc + hl;

    // 2-tier contoured saddle blanket hugging dorsal back and upper flanks with trim hem
    const topW = Math.max(1, wPad - 1);
    this._boxRaw(-topW, yb - 1, z0 - 1, topW, yb, z1 + 1, blanketHex, 1);
    this._symBoxRaw(topW, yb - 3, z0 - 1, wPad, yb - 1, z1 + 1, blanketHex, 1);
    this._symBoxRaw(wPad, yb - 4, z0 - 1, wPad, yb - 3, z1 + 1, trimHex, 1);
    this._boxRaw(-topW, yb, z0 - 1, topW, yb, z0 - 1, trimHex, 1);
    this._boxRaw(-topW, yb, z1 + 1, topW, yb, z1 + 1, trimHex, 1);

    // Molded leather saddle seat, raised rear cantle, and raised front pommel
    const seatW = Math.max(1, wPad - 1);
    this._boxRaw(-seatW, yb + 1, z0 + 1, seatW, yb + 1, z1 - 1, seatHex, 1);
    this._boxRaw(-seatW, yb + 1, z0, seatW, yb + 3, z0, leatherHex, 1);
    this._setSymRaw(seatW, yb + 3, z0, metalHex, 1);
    this._boxRaw(-Math.max(1, seatW - 1), yb + 1, z1, Math.max(1, seatW - 1), yb + 3, z1, leatherHex, 1);
    this._setRaw(0, yb + 3, z1, metalHex, 1);

    // Continuous girth cinch wrapping underbelly
    const gy0 = Math.round(girthBottomY * s);
    const gz = zc + 1;
    this._symBoxRaw(wPad - 1, gy0, gz, wPad, yb - 2, gz, leatherHex, 1);
    this._boxRaw(-wPad, gy0, gz, wPad, gy0, gz, leatherHex, 1);

    // Hanging stirrup leathers and metal stirrup irons on both flanks
    const sx = wPad + 1;
    const sz = zc + 1;
    const sTop = yb - 2;
    const sBot = Math.max(3, sTop - Math.max(4, Math.round(stirrupDrop * s)));
    this._symBoxRaw(sx - 1, sTop - 1, sz, sx, sTop, sz, leatherHex, 1);
    this._symBoxRaw(sx, sBot + 1, sz, sx, sTop, sz, leatherHex, 1);
    this._symBoxRaw(sx - 1, sBot, sz - 1, sx, sBot + 1, sz + 1, metalHex, 1);
  }

  sculptFittedBridleAndBreastcollar({
    pommelY,
    pommelDz,
    chestY,
    chestDz,
    chestRx,
    girthY,
    girthDz,
    pollY,
    pollDz,
    muzzleY,
    muzzleDz,
    headRx = 2,
    muzzleRx = 1.5,
    strapHex = 0x4f301d,
    metalHex = 0xc8a962,
  }) {
    const s = this.s;
    const py = Math.round(pommelY * s);
    const pz = Math.round(pommelDz * s);
    const cy = Math.round(chestY * s);
    const cz = Math.round(chestDz * s);
    const crx = Math.max(2, Math.round(chestRx * s));
    const gy = Math.round(girthY * s);
    const gz = Math.round(girthDz * s);
    const ply = Math.round(pollY * s);
    const plz = Math.round(pollDz * s);
    const myR = Math.round(muzzleY * s);
    const mzR = Math.round((muzzleDz - 1) * s);
    const hr = Math.max(1, Math.round(headRx * s));
    const mr = Math.max(1, Math.round(muzzleRx * s));

    // Fitted Y-breastcollar wrapping around chest to central brass boss (zero floating shelf)
    this._symBoxRaw(crx, cy, pz, crx, cy + 1, cz - 1, strapHex, 1);
    this._boxRaw(-crx, cy, cz - 1, crx, cy + 1, cz, strapHex, 1);
    this._boxRaw(-1, cy - 1, cz, 1, cy + 1, cz, metalHex, 1);
    this._boxRaw(0, gy, gz, 0, gy + 1, cz - 1, strapHex, 1);
    this._boxRaw(0, gy, cz - 1, 0, cy, cz - 1, strapHex, 1);

    // Muzzle noseband, mouth-corner bit hardware, cheekpieces & crownpiece
    this._boxRaw(-mr, myR - 1, mzR, mr, myR + 1, mzR, strapHex, 1);
    this._setSymRaw(mr, myR, mzR, metalHex, 1);
    this._symLine3DRaw(mr, myR, mzR, hr, ply - 1, plz, strapHex, 1);
    this._boxRaw(-hr, ply - 1, plz, hr, ply, plz, strapHex, 1);

    // Clean draped reins from bit corners back to saddle pommel
    const midY = Math.round((myR + py) * 0.46);
    this._symLine3DRaw(mr, myR - 1, mzR, hr, midY, Math.round((mzR + pz) * 0.5), strapHex, 1);
    this._symLine3DRaw(hr, midY, Math.round((mzR + pz) * 0.5), 1, py, pz, strapHex, 1);
  }

  sculptSpokedWheel({
    dxHub,
    radius = 5,
    dzHub,
    tireHex = 0x3b4048,
    rimHex = 0x6f4a2b,
    spokeHex = 0x8b613c,
    hubHex = 0x4b515b,
  }) {
    const s = this.s;
    const hx = Math.round(dxHub * s);
    const r = Math.max(4, Math.round(radius * s));
    const cy = r;
    const cz = Math.round(dzHub * s);
    const cSpan = Math.max(1, Math.floor(r * 0.45));
    const dSpan = Math.max(2, r - 1);

    // Cross spokes (vertical & horizontal)
    this._symBoxRaw(hx, 1, cz, hx, cy + r - 1, cz, spokeHex, 0);
    this._symBoxRaw(hx, cy, cz - r + 1, hx, cy, cz + r - 1, spokeHex, 0);

    // Stepped octagonal wooden felloe rim + outer iron tire bands
    this._symBoxRaw(hx - 1, 0, cz - cSpan, hx, 0, cz + cSpan, tireHex, 1);
    this._symBoxRaw(hx - 1, 1, cz - dSpan, hx, 1, cz + dSpan, rimHex, 0);
    this._symBoxRaw(hx - 1, cy + r, cz - cSpan, hx, cy + r, cz + cSpan, tireHex, 1);
    this._symBoxRaw(hx - 1, cy + r - 1, cz - dSpan, hx, cy + r - 1, cz + dSpan, rimHex, 0);

    this._symBoxRaw(hx - 1, cy - cSpan, cz - r, hx, cy + cSpan, cz - r, tireHex, 1);
    this._symBoxRaw(hx - 1, cy - dSpan, cz - r + 1, hx, cy + dSpan, cz - r + 1, rimHex, 0);
    this._symBoxRaw(hx - 1, cy - cSpan, cz + r, hx, cy + cSpan, cz + r, tireHex, 1);
    this._symBoxRaw(hx - 1, cy - dSpan, cz + r - 1, hx, cy + dSpan, cz + r - 1, rimHex, 0);

    // Projecting iron-banded axle hub
    this._symBoxRaw(hx - 2, cy - 1, cz - 1, hx + 1, cy + 1, cz + 1, hubHex, 1);
  }
}

export function buildMountCaravanVisualHandle(entry, spec, sculptFn, ctx = {}) {
  const variantSeed = Number.isInteger(ctx?.variantSeed) ? ctx.variantSeed : 0;
  const polityId =
    typeof ctx?.polityId === 'string' && ctx.polityId.length > 0
      ? ctx.polityId
      : 'kingdom_morningstar';
  const prosperityState =
    typeof ctx?.prosperityState === 'string' &&
    Object.prototype.hasOwnProperty.call(PROSPERITY_DELTA, ctx.prosperityState)
      ? ctx.prosperityState
      : 'stable';
  const lodLevel = Number.isInteger(ctx?.lodLevel)
    ? Math.max(0, Math.min(2, ctx.lodLevel))
    : Number.isInteger(ctx?.lod)
      ? Math.max(0, Math.min(2, ctx.lod))
      : 0;

  const sharedMaterials = SHARED_MOUNT_CARAVAN_MATERIALS[spec.category];
  const builder = new MountCraftBuilder(spec, sharedMaterials, prosperityState);
  sculptFn(builder, spec, variantSeed);

  const prunePolicy = spec.floatingPrunePolicy || 'ground';
  const pruneStats = builder.grid.pruneFloatingVoxels({ policy: prunePolicy });

  const baseHandle = buildCraftAssetHandle(entry.id, builder.grid, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.12,
    pivotOrigin: 'feet_bottom_center',
  });

  const lod1Meshed = builder.grid.meshWithBakedAO({
    lodStep: 2,
    aoStrength: 0.92,
    heightGroundShade: 0.12,
    pivotOrigin: 'feet_bottom_center',
  });

  const obj = baseHandle.object3D;
  obj.category = entry.category;
  obj.domain = entry.domain;
  obj.baseClass = entry.baseClass;
  obj.polityId = polityId;
  obj.prosperityState = prosperityState;
  obj.variantSeed = variantSeed;
  obj.isMicroVoxelConstruct = true;
  obj.units = 'meter';
  obj.upAxis = '+Y';
  obj.forwardAxis = '+Z';
  obj.pivot = { x: 0, y: 0, z: 0 };
  obj.castShadow = true;
  obj.receiveShadow = true;
  obj.drawCalls = baseHandle.stats.drawCalls;
  obj.sharedMaterialKeys = [...entry.budget.sharedMaterialKeys];
  obj.prunedFloatingVoxelCount = pruneStats.pruned;
  obj.distinctColorCount = baseHandle.stats.distinctColorCount;
  obj.solidVoxelCount = baseHandle.stats.solidVoxels;
  obj.lodLevels = [
    {
      lod: 0,
      maxDistanceM: 36,
      quadCount: baseHandle.stats.quadCount,
      vertexCount: baseHandle.stats.vertexCount,
      triangleCount: baseHandle.stats.triangleCount,
    },
    {
      lod: 1,
      maxDistanceM: 110,
      quadCount: lod1Meshed.stats.quadCount,
      vertexCount: lod1Meshed.stats.vertexCount,
      triangleCount: lod1Meshed.stats.triangleCount,
    },
  ];

  const mergedStats = Object.freeze({
    ...baseHandle.stats,
    lod1QuadCount: lod1Meshed.stats.quadCount,
    lod1VertexCount: lod1Meshed.stats.vertexCount,
    prunedFloatingVoxelCount: pruneStats.pruned,
  });
  obj.stats = mergedStats;
  obj.userData.stats = mergedStats;

  let scopeHandle = null;
  let cancelCallback = null;
  const origDispose = baseHandle.dispose.bind(baseHandle);

  function disposeWithScope() {
    if (baseHandle.disposed) return;
    origDispose();
    for (let i = 0; i < obj.lodLevels.length; i += 1) {
      obj.lodLevels[i].quadCount = 0;
      obj.lodLevels[i].vertexCount = 0;
      obj.lodLevels[i].triangleCount = 0;
    }
    const sh = scopeHandle;
    scopeHandle = null;
    if (sh && !sh.disposed && typeof sh.dispose === 'function') {
      sh.dispose();
    }
    const cb = cancelCallback;
    cancelCallback = null;
    if (typeof cb === 'function') {
      cb();
    }
  }

  const wrappedHandle = {
    assetId: entry.id,
    craftTier: 'v2_sculpted',
    object3D: obj,
    bounds: baseHandle.bounds,
    stats: mergedStats,
    get disposed() {
      return baseHandle.disposed;
    },
    isDisposed() {
      return baseHandle.isDisposed();
    },
    dispose: disposeWithScope,
  };

  if (ctx?.scope && !ctx.scope.disposed) {
    if (typeof ctx.scope.track === 'function') {
      scopeHandle = ctx.scope.track(wrappedHandle, {
        id: `visual_${entry.id}_${variantSeed}`,
        kind: 'mesh',
        category: 'mount_caravan_visual',
      });
    } else if (typeof ctx.scope.onDispose === 'function') {
      cancelCallback = ctx.scope.onDispose(() => {
        cancelCallback = null;
        disposeWithScope();
      });
    }
  }

  return wrappedHandle;
}
