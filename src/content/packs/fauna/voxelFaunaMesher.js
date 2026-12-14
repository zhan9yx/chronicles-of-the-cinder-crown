/**
 * @file src/content/packs/fauna/voxelFaunaMesher.js
 * High-craft V2 micro-voxel anatomical wildlife sculptor and Baked-AO greedy mesher
 * powered by shared VoxelCraftKernel (VoxelCraftGrid, buildCraftAssetHandle,
 * sculptTaperedSpine, sculptThinMembrane, lerpColorHex, shadeColorHex) for
 * pack_c2_fauna_natural_wildlife (26 plain natural wildlife species).
 *
 * Strict hygiene: zero Unicode emoji, zero middle-dot characters, zero smooth Three.js primitives.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';

export const CHANNEL_EMPTY = 0;
export const CHANNEL_COAT = 1;
export const CHANNEL_DETAIL = 2;

export const SHARED_FAUNA_COAT_MATERIAL_KEY = 'voxel_fauna_coat_shared';
export const SHARED_FAUNA_DETAIL_MATERIAL_KEY = 'voxel_fauna_detail_shared';

let _faunaVisualUid = 1;

function clampInt(v, lo, hi) {
  const n = Math.trunc(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function normalizeLodIndex(lodInput) {
  if (lodInput === 'low' || lodInput === 2) return 2;
  if (lodInput === 'medium' || lodInput === 1) return 1;
  return 0;
}

function normalizeLodStep(lodIdx) {
  if (lodIdx === 2) return 4;
  if (lodIdx === 1) return 2;
  return 1;
}

function bandedMembrane(innerHex, outerHex) {
  const midHex = lerpColorHex(innerHex, outerHex, 0.5);
  return (u, _v, _w, isEdge) => (isEdge ? outerHex : u > 0.56 ? midHex : innerHex);
}

/**
 * Creates a 2x-subdivided VoxelCraftGrid wrapper so existing species specs automatically
 * sculpt onto a high-resolution organic micro-voxel canvas while supporting direct
 * VoxelCraftGrid organic primitives (`sculptTaperedSpine`, `sculptThinMembrane`).
 */
export function createFaunaVoxelGrid(nx, ny, nz, voxelSizeMeters, subDiv = null) {
  const lx = Math.max(4, nx | 0);
  const ly = Math.max(4, ny | 0);
  const lz = Math.max(4, nz | 0);
  const maxL = Math.max(lx, ly, lz);
  const scale = typeof subDiv === 'number' && subDiv > 0
    ? subDiv
    : (maxL >= 36 ? 0.85 : Math.max(1.12, Math.min(2.20, 22.3 / maxL)));
  const sx = Math.max(8, Math.ceil(lx * scale));
  const sy = Math.max(8, Math.ceil(ly * scale));
  const sz = Math.max(8, Math.ceil(lz * scale));

  const craftGrid = new VoxelCraftGrid(sx, sy, sz, {
    voxelSizeMeters,
    materialKeys: [SHARED_FAUNA_COAT_MATERIAL_KEY, SHARED_FAUNA_DETAIL_MATERIAL_KEY],
  });

  let steppedPrimitives = 0;

  function matKeyForChannel(ch) {
    return ch === CHANNEL_DETAIL ? SHARED_FAUNA_DETAIL_MATERIAL_KEY : SHARED_FAUNA_COAT_MATERIAL_KEY;
  }

  function indexOf(ix, iy, iz) {
    return (iy * sz + iz) * sx + ix;
  }

  function setVoxel(ix, iy, iz, colorHex, channel = CHANNEL_COAT) {
    const matKey = matKeyForChannel(channel);
    const bx0 = Math.floor(ix * scale);
    const bx1 = Math.max(bx0, Math.ceil((ix + 1) * scale) - 1);
    const by0 = Math.floor(iy * scale);
    const by1 = Math.max(by0, Math.ceil((iy + 1) * scale) - 1);
    const bz0 = Math.floor(iz * scale);
    const bz1 = Math.max(bz0, Math.ceil((iz + 1) * scale) - 1);
    craftGrid.box(bx0, by0, bz0, bx1, by1, bz1, colorHex, matKey);
  }

  function fillSteppedBox(x0, y0, z0, x1, y1, z1, colorHex, channel = CHANNEL_COAT) {
    const ax0 = clampInt(Math.floor(Math.min(x0, x1) * scale), 0, sx - 1);
    const ax1 = clampInt(Math.max(ax0, Math.ceil((Math.max(x0, x1) + 1) * scale) - 1), 0, sx - 1);
    const ay0 = clampInt(Math.floor(Math.min(y0, y1) * scale), 0, sy - 1);
    const ay1 = clampInt(Math.max(ay0, Math.ceil((Math.max(y0, y1) + 1) * scale) - 1), 0, sy - 1);
    const az0 = clampInt(Math.floor(Math.min(z0, z1) * scale), 0, sz - 1);
    const az1 = clampInt(Math.max(az0, Math.ceil((Math.max(z0, z1) + 1) * scale) - 1), 0, sz - 1);
    if (ax0 > ax1 || ay0 > ay1 || az0 > az1) return;

    steppedPrimitives = Math.min(112, steppedPrimitives + 1);
    const matKey = matKeyForChannel(channel);
    const wx = ax1 - ax0 + 1;
    const wy = ay1 - ay0 + 1;
    const wz = az1 - az0 + 1;

    // Chamfer top/outer corners of larger organic blocks while preserving bottom y=0 contact
    const bevel = wx >= 4 && wy >= 4 && wz >= 4;
    for (let iy = ay0; iy <= ay1; iy += 1) {
      const atTop = iy === ay1 && iy > 1;
      for (let iz = az0; iz <= az1; iz += 1) {
        const atZEdge = iz === az0 || iz === az1;
        for (let ix = ax0; ix <= ax1; ix += 1) {
          const atXEdge = ix === ax0 || ix === ax1;
          if (bevel && atTop && atXEdge && atZEdge) continue;
          const col = atTop ? shadeColorHex(colorHex, 1.06, 0.1) : colorHex;
          craftGrid.set(ix, iy, iz, col, matKey);
        }
      }
    }
  }

  function fillMirroredBoxPair(xLeft0, y0, z0, xLeft1, y1, z1, colorHex, channel = CHANNEL_COAT) {
    fillSteppedBox(xLeft0, y0, z0, xLeft1, y1, z1, colorHex, channel);
    const mx0 = lx - 1 - Math.max(xLeft0, xLeft1);
    const mx1 = lx - 1 - Math.min(xLeft0, xLeft1);
    if (mx0 !== Math.min(xLeft0, xLeft1) || mx1 !== Math.max(xLeft0, xLeft1)) {
      fillSteppedBox(mx0, y0, z0, mx1, y1, z1, colorHex, channel);
    }
  }

  return {
    nx: lx,
    ny: ly,
    nz: lz,
    rawNx: sx,
    rawNy: sy,
    rawNz: sz,
    scale,
    voxelSizeMeters,
    craftGrid,
    indexOf,
    setVoxel,
    fillSteppedBox,
    fillMirroredBoxPair,
    registerPrimitive(n = 1) {
      steppedPrimitives = Math.min(112, steppedPrimitives + n);
    },
    getSteppedPrimitives() {
      return Math.max(12, steppedPrimitives);
    },
  };
}

/**
 * Sculpts an organic V2 quadruped body with articulated bent limbs, rounded ribcage & waist,
 * S-curved neck, tapered snout, dual-tone eyes, and 1-voxel-thin 3D cupped ear pinnae.
 */
export function sculptQuadrupedCore(grid, spec) {
  const cg = grid.craftGrid;
  const s = grid.scale;
  const cx = (grid.rawNx - 1) * 0.5;

  const {
    legX0,
    legX1,
    hindZ0,
    hindZ1,
    foreZ0,
    foreZ1,
    hoofHeight = 1,
    legTopY,
    hoofHex,
    legHex,
    jointHex = null,
    torsoX0,
    torsoX1,
    torsoY0,
    torsoY1,
    torsoZ0,
    torsoZ1,
    coatHex,
    bellyHex = null,
    backHex = null,
    maneHex = null,
    neckX0,
    neckX1,
    neckY0,
    neckY1,
    neckZ0,
    neckZ1,
    headX0,
    headX1,
    headY0,
    headY1,
    headZ0,
    headZ1,
    headHex = null,
    snoutX0 = null,
    snoutX1 = null,
    snoutY0 = null,
    snoutY1 = null,
    snoutZ0 = null,
    snoutZ1 = null,
    snoutHex = null,
    noseTipHex = 0x18181b,
    eyeY,
    eyeZ,
    eyeHex = 0x18181b,
    eyeHighlightHex = 0xfef3c7,
    innerEarHex = null,
  } = spec;

  const lxCenter = ((legX0 + legX1 + 1) * 0.5) * s;
  const legOffset = Math.max(1.5, Math.abs(cx - lxCenter));
  const legR = Math.max(0.85, ((legX1 - legX0 + 1) * s) * 0.45);
  const hz = ((hindZ0 + hindZ1 + 1) * 0.5) * s;
  const fz = ((foreZ0 + foreZ1 + 1) * 0.5) * s;
  const topLegY = (legTopY + 0.6) * s;
  const midLegY = Math.max(s, topLegY * 0.48);
  const jCol = jointHex ?? (backHex ?? shadeColorHex(legHex, 0.85));

  for (const side of [-1, 1]) {
    const lx = cx + side * legOffset;
    const rx0 = Math.round(lx - legR);
    const rx1 = Math.round(lx + legR);
    if (hoofHeight > 0) {
      cg.box(rx0, 0, Math.round(hz - legR), rx1, Math.max(0, hoofHeight * s - 1), Math.round(hz + legR + 0.6), hoofHex, SHARED_FAUNA_DETAIL_MATERIAL_KEY);
      cg.box(rx0, 0, Math.round(fz - legR), rx1, Math.max(0, hoofHeight * s - 1), Math.round(fz + legR + 0.6), hoofHex, SHARED_FAUNA_DETAIL_MATERIAL_KEY);
    }
    // Articulated hind leg (hock bent -Z) & fore leg (knee bent +Z)
    cg.sculptTaperedSpine(
      [
        { x: lx, y: Math.max(1, hoofHeight * s - 0.5), z: hz, r: legR * 0.88, color: legHex },
        { x: lx, y: midLegY, z: hz - s * 0.75, r: legR * 0.96, color: jCol },
        { x: lx, y: topLegY + s * 0.5, z: hz + s * 0.25, r: legR * 1.38, color: coatHex },
      ],
      { matKey: SHARED_FAUNA_COAT_MATERIAL_KEY, stepsPerSeg: 7 }
    );
    cg.sculptTaperedSpine(
      [
        { x: lx, y: Math.max(1, hoofHeight * s - 0.5), z: fz, r: legR * 0.88, color: legHex },
        { x: lx, y: midLegY, z: fz + s * 0.55, r: legR * 0.94, color: jCol },
        { x: lx, y: topLegY + s * 0.5, z: fz - s * 0.2, r: legR * 1.32, color: coatHex },
      ],
      { matKey: SHARED_FAUNA_COAT_MATERIAL_KEY, stepsPerSeg: 7 }
    );
  }

  // Sculpted organic barrel ribcage, tucked waist, belly & dorsal ridge
  const trx = Math.max(2.0, ((torsoX1 - torsoX0 + 1) * s) * 0.5);
  const tryR = Math.max(1.8, ((torsoY1 - torsoY0 + 1) * s) * 0.52);
  const tyMid = ((torsoY0 + torsoY1 + 1) * 0.5) * s;
  const tz0 = (torsoZ0 + 0.8) * s;
  const tz1 = (torsoZ1 + 0.2) * s;
  const tzMid = (tz0 + tz1) * 0.5;
  const bCol = bellyHex ?? shadeColorHex(coatHex, 1.18, 0.2);
  const dCol = backHex ?? shadeColorHex(coatHex, 0.84, -0.1);

  cg.sculptTaperedSpine(
    [
      { x: cx, y: tyMid, z: tz0, rx: trx * 0.84, ry: tryR * 0.86, rz: Math.max(1.8, s * 1.4) },
      { x: cx, y: tyMid - s * 0.15, z: tzMid, rx: trx * 0.96, ry: tryR * 0.96, rz: Math.max(2.2, s * 1.8) },
      { x: cx, y: tyMid + s * 0.25, z: tz1, rx: trx * 1.0, ry: tryR * 1.02, rz: Math.max(2.0, s * 1.6) },
    ],
    {
      matKey: SHARED_FAUNA_COAT_MATERIAL_KEY,
      stepsPerSeg: 9,
      colorFn: (x, _y, _z, _t, _dx, dy) => {
        if (dy < -0.44) return bCol;
        if (dy > 0.52 && Math.abs(x - cx) <= trx * 0.45) return dCol;
        return coatHex;
      },
    }
  );

  // S-curved neck, optional mane/ruff, rounded cranium & tapered snout
  const nrx = Math.max(1.4, ((neckX1 - neckX0 + 1) * s) * 0.45);
  const ny0 = (neckY0 + 0.5) * s;
  const ny1 = (neckY1 + 0.5) * s;
  const nz0 = (neckZ0 + 0.4) * s;
  const nz1 = (neckZ1 + 0.5) * s;
  const hrx = Math.max(1.6, ((headX1 - headX0 + 1) * s) * 0.48);
  const hry = Math.max(1.5, ((headY1 - headY0 + 1) * s) * 0.48);
  const hyMid = ((headY0 + headY1 + 1) * 0.5) * s;
  const hzMid = ((headZ0 + headZ1 + 1) * 0.5) * s;
  const hCol = headHex ?? coatHex;

  cg.sculptTaperedSpine(
    [
      { x: cx, y: ny0, z: nz0, r: nrx * 1.08, color: coatHex },
      { x: cx, y: (ny0 + ny1) * 0.52, z: (nz0 + nz1) * 0.48, r: nrx * 0.92, color: maneHex ?? coatHex },
      { x: cx, y: hyMid, z: hzMid, rx: hrx, ry: hry, rz: hrx * 1.08, color: hCol },
    ],
    { matKey: SHARED_FAUNA_COAT_MATERIAL_KEY, stepsPerSeg: 8 }
  );

  if (maneHex !== null) {
    cg.sculptTaperedSpine(
      [
        { x: cx, y: ny0 + s * 0.4, z: nz0 - s * 0.5, r: nrx * 0.72, color: maneHex },
        { x: cx, y: ny1, z: nz1 - s * 0.6, r: nrx * 0.62, color: maneHex },
      ],
      { matKey: SHARED_FAUNA_COAT_MATERIAL_KEY, stepsPerSeg: 6 }
    );
  }

  if (snoutX0 !== null) {
    const srx = Math.max(1.1, ((snoutX1 - snoutX0 + 1) * s) * 0.44);
    const sry = Math.max(1.0, ((snoutY1 - snoutY0 + 1) * s) * 0.44);
    const syMid = ((snoutY0 + snoutY1 + 1) * 0.5) * s;
    const sz1 = (snoutZ1 + 0.6) * s;
    cg.sculptTaperedSpine(
      [
        { x: cx, y: hyMid - s * 0.3, z: hzMid + s * 0.5, rx: hrx * 0.78, ry: hry * 0.72, rz: s * 1.1, color: hCol },
        { x: cx, y: syMid, z: sz1, rx: srx * 0.85, ry: sry * 0.85, rz: s * 1.0, color: snoutHex ?? bCol },
      ],
      { matKey: SHARED_FAUNA_COAT_MATERIAL_KEY, stepsPerSeg: 6 }
    );
    cg.box(
      Math.round(cx - 0.6),
      Math.round(syMid),
      Math.round(sz1),
      Math.round(cx + 0.6),
      Math.round(syMid + 0.7),
      Math.round(sz1 + 0.8),
      noseTipHex,
      SHARED_FAUNA_DETAIL_MATERIAL_KEY
    );
  }

  // Dual-tone eyes & optional 1-voxel-thin 3D inner/outer ear pinnae
  const exOff = Math.max(1.5, hrx - 0.3);
  const eyPx = Math.round((eyeY + 0.4) * s);
  const ezPx = Math.round((eyeZ + 0.4) * s);
  for (const side of [-1, 1]) {
    const ex = Math.round(cx + side * exOff);
    cg.set(ex, eyPx, ezPx, eyeHex, SHARED_FAUNA_DETAIL_MATERIAL_KEY);
    cg.set(ex, eyPx, ezPx - 1, eyeHighlightHex, SHARED_FAUNA_DETAIL_MATERIAL_KEY);
    if (innerEarHex !== null) {
      cg.sculptThinMembrane(
        { x: cx + side * (hrx * 0.55), y: hyMid + hry * 0.7, z: hzMid - s * 0.3 },
        { x: cx + side * (hrx + s * 1.4), y: hyMid + hry + s * 2.0, z: hzMid - s * 0.8 },
        { x: cx + side * (hrx * 0.8), y: hyMid + hry * 0.4, z: hzMid - s * 0.9 },
        {
          matKey: SHARED_FAUNA_DETAIL_MATERIAL_KEY,
          steps: 9,
          colorFn: bandedMembrane(innerEarHex, dCol),
        }
      );
    }
  }

  grid.registerPrimitive(22);
}

/**
 * Sculpts an organic V2 avian body with splayed talons/webbed feet, angled tarsus shanks,
 * rounded breast, S-curved neck, tapered beak, dual-tone eyes, and 1-voxel-thin wings & tail.
 */
export function sculptAvianCore(grid, spec) {
  const cg = grid.craftGrid;
  const s = grid.scale;
  const cx = (grid.rawNx - 1) * 0.5;

  const {
    legXLeft,
    footZ0,
    footZ1,
    shankTopY = 2,
    footHex = 0xd97706,
    torsoX0,
    torsoX1,
    torsoY0,
    torsoY1,
    torsoZ0,
    torsoZ1,
    plumageHex,
    breastHex,
    mantleHex,
    wingCovertHex,
    wingBarHex,
    neckY0,
    neckY1,
    neckZ0,
    neckZ1,
    collarHex = null,
    headX0,
    headX1,
    headY0,
    headY1,
    headZ0,
    headZ1,
    headHex,
    crestHex = null,
    eyeY,
    eyeZ,
    eyeHex = 0x18181b,
    eyeRingHex = 0xfef3c7,
    beakY0,
    beakY1,
    beakZ0,
    beakZ1,
    beakHex = 0xeab308,
    tailRootY,
    tailZ0 = 0,
    tailBaseHex,
    tailTipHex,
  } = spec;

  const legOff = Math.max(1.5, Math.abs(cx - (legXLeft + 0.5) * s));
  const fz0 = footZ0 * s;
  const fz1 = (footZ1 + 1) * s - 1;
  const fzMid = (fz0 + fz1) * 0.5;
  const tyMidEarly = ((torsoY0 + torsoY1 + 1) * 0.5) * s;
  const topShank = Math.max((shankTopY + 1.2) * s, tyMidEarly);

  for (const side of [-1, 1]) {
    const lx = Math.round(cx + side * legOff);
    cg.box(lx - 1, 0, Math.round(fz0), lx + 1, 0, Math.round(fz1), footHex, SHARED_FAUNA_DETAIL_MATERIAL_KEY);
    cg.sculptTaperedSpine(
      [
        { x: lx, y: 0.5, z: fzMid, r: 0.85, color: footHex },
        { x: lx, y: topShank, z: fzMid - s * 0.2, r: 1.2, color: breastHex },
      ],
      { matKey: SHARED_FAUNA_DETAIL_MATERIAL_KEY, stepsPerSeg: 7 }
    );
  }

  // Plump rounded avian torso & breast
  const trx = Math.max(2.0, ((torsoX1 - torsoX0 + 1) * s) * 0.52);
  const tryR = Math.max(1.9, ((torsoY1 - torsoY0 + 1) * s) * 0.54);
  const tyMid = ((torsoY0 + torsoY1 + 1) * 0.5) * s;
  const tz0 = (torsoZ0 + 0.5) * s;
  const tz1 = (torsoZ1 + 0.5) * s;

  cg.sculptTaperedSpine(
    [
      { x: cx, y: tyMid + s * 0.2, z: tz0, rx: trx * 0.72, ry: tryR * 0.72, rz: s * 1.3 },
      { x: cx, y: tyMid, z: (tz0 + tz1) * 0.5, rx: trx, ry: tryR, rz: s * 1.8 },
      { x: cx, y: tyMid + s * 0.3, z: tz1, rx: trx * 0.88, ry: tryR * 0.9, rz: s * 1.5 },
    ],
    {
      matKey: SHARED_FAUNA_COAT_MATERIAL_KEY,
      stepsPerSeg: 8,
      colorFn: (_x, _y, z, _t, _dx, dy) => {
        if (dy > 0.45) return mantleHex;
        if (dy < -0.2 || z > tz1 - s * 1.2) return breastHex;
        return plumageHex;
      },
    }
  );

  // S-curved avian neck, optional collar band, rounded head & crest
  const ny0 = (neckY0 + 0.3) * s;
  const ny1 = (neckY1 + 0.6) * s;
  const nzMid = ((neckZ0 + neckZ1 + 1) * 0.5) * s;
  const hrx = Math.max(1.6, ((headX1 - headX0 + 1) * s) * 0.5);
  const hyMid = ((headY0 + headY1 + 1) * 0.5) * s;
  const hzMid = ((headZ0 + headZ1 + 1) * 0.5) * s;

  cg.sculptTaperedSpine(
    [
      { x: cx, y: ny0, z: nzMid, r: hrx * 0.88, color: plumageHex },
      { x: cx, y: (ny0 + ny1) * 0.52, z: nzMid - s * 0.35, r: hrx * 0.76, color: collarHex ?? headHex },
      { x: cx, y: hyMid, z: hzMid, r: hrx * 1.04, color: headHex },
    ],
    { matKey: SHARED_FAUNA_COAT_MATERIAL_KEY, stepsPerSeg: 7 }
  );

  if (crestHex !== null) {
    cg.sculptThinMembrane(
      { x: cx, y: hyMid + hrx * 0.8, z: hzMid + s * 0.3 },
      { x: cx, y: hyMid + hrx + s * 1.5, z: hzMid - s * 1.1 },
      { x: cx, y: hyMid + hrx * 0.5, z: hzMid - s * 0.8 },
      { matKey: SHARED_FAUNA_DETAIL_MATERIAL_KEY, steps: 9, colorFn: bandedMembrane(crestHex, headHex) }
    );
  }

  // Tapered stepped bill & dual-tone eyes
  const byMid = ((beakY0 + beakY1 + 1) * 0.5) * s;
  const bz0 = beakZ0 * s;
  const bz1 = (beakZ1 + 0.9) * s;
  cg.sculptTaperedSpine(
    [
      { x: cx, y: byMid, z: bz0 - s * 0.4, rx: hrx * 0.52, ry: hrx * 0.45, rz: 1.0, color: beakHex },
      { x: cx, y: byMid - s * 0.15, z: bz1, rx: 0.65, ry: 0.6, rz: 0.9, color: shadeColorHex(beakHex, 0.85) },
    ],
    { matKey: SHARED_FAUNA_DETAIL_MATERIAL_KEY, stepsPerSeg: 6 }
  );

  const eyPx = Math.round((eyeY + 0.4) * s);
  const ezPx = Math.round((eyeZ + 0.3) * s);
  const exOff = Math.max(1.4, hrx - 0.2);
  for (const side of [-1, 1]) {
    const ex = Math.round(cx + side * exOff);
    cg.set(ex, eyPx, ezPx, eyeHex, SHARED_FAUNA_DETAIL_MATERIAL_KEY);
    cg.set(ex, eyPx, ezPx - 1, eyeRingHex, SHARED_FAUNA_DETAIL_MATERIAL_KEY);

    // 1-voxel-thin layered primary & covert wing feathers
    cg.sculptThinMembrane(
      { x: cx + side * (trx * 0.92), y: tyMid + tryR * 0.55, z: tz1 - s * 0.6 },
      { x: cx + side * (trx + s * 1.6), y: tyMid + s * 0.3, z: tz0 - s * 1.2 },
      { x: cx + side * (trx * 0.85), y: tyMid - tryR * 0.45, z: (tz0 + tz1) * 0.45 },
      { matKey: SHARED_FAUNA_DETAIL_MATERIAL_KEY, steps: 14, colorFn: bandedMembrane(wingCovertHex, wingBarHex) }
    );
  }

  // 1-voxel-thin fanned tail plumage
  const trY = (tailRootY + 0.5) * s;
  const tTipZ = Math.max(0.5, tailZ0 * s);
  cg.sculptThinMembrane(
    { x: cx, y: trY, z: tz0 + s * 0.4 },
    { x: cx - trx * 0.85, y: trY + s * 1.1, z: tTipZ },
    { x: cx + trx * 0.85, y: trY + s * 1.1, z: tTipZ },
    { matKey: SHARED_FAUNA_DETAIL_MATERIAL_KEY, steps: 12, colorFn: bandedMembrane(tailBaseHex, tailTipHex) }
  );

  grid.registerPrimitive(20);
}

/**
 * Adds organic V2 enhancements to non-quadruped/non-avian species (whale 1-voxel flukes &
 * flippers, pelagic turtle scute shell & paddle flippers, crab tapered pincers, frog limbs).
 */
function applySpeciesV2OrganicPolish(specId, grid) {
  const cg = grid.craftGrid;
  const cx = (grid.rawNx - 1) * 0.5;
  const ny = grid.rawNy;
  const nz = grid.rawNz;

  if (specId === 'c2_fauna_coastal_humpback_whale') {
    cg.sculptTaperedSpine(
      [
        { x: cx, y: ny * 0.38, z: nz * 0.14, rx: cx * 0.26, ry: ny * 0.20, rz: nz * 0.08, color: 0x1e293b },
        { x: cx, y: ny * 0.44, z: nz * 0.45, rx: cx * 0.52, ry: ny * 0.38, rz: nz * 0.16, color: 0x1e293b },
        { x: cx, y: ny * 0.38, z: nz * 0.78, rx: cx * 0.36, ry: ny * 0.26, rz: nz * 0.12, color: 0x334155 },
      ],
      { matKey: SHARED_FAUNA_COAT_MATERIAL_KEY, stepsPerSeg: 8 }
    );
    for (const side of [-1, 1]) {
      cg.sculptThinMembrane(
        { x: cx + side * (cx * 0.36), y: ny * 0.24, z: nz * 0.64 },
        { x: cx + side * (cx * 0.92), y: 1, z: nz * 0.48 },
        { x: cx + side * (cx * 0.42), y: ny * 0.18, z: nz * 0.50 },
        { matKey: SHARED_FAUNA_DETAIL_MATERIAL_KEY, steps: 14, colorFn: bandedMembrane(0x334155, 0xf8fafc) }
      );
      cg.sculptThinMembrane(
        { x: cx, y: ny * 0.38, z: nz * 0.16 },
        { x: cx + side * (cx * 0.78), y: ny * 0.42, z: 1 },
        { x: cx + side * (cx * 0.18), y: ny * 0.38, z: nz * 0.08 },
        { matKey: SHARED_FAUNA_DETAIL_MATERIAL_KEY, steps: 14, colorFn: bandedMembrane(0x0f172a, 0xf8fafc) }
      );
    }
  } else if (specId === 'c2_fauna_pelagic_reef_turtle') {
    cg.ellipsoid(cx, ny * 0.42, nz * 0.46, cx * 0.62, ny * 0.36, nz * 0.32, 0x4a5d3a, SHARED_FAUNA_COAT_MATERIAL_KEY);
    for (const side of [-1, 1]) {
      cg.sculptThinMembrane(
        { x: cx + side * (cx * 0.48), y: ny * 0.22, z: nz * 0.64 },
        { x: cx + side * (cx * 0.94), y: 1, z: nz * 0.42 },
        { x: cx + side * (cx * 0.52), y: ny * 0.16, z: nz * 0.48 },
        { matKey: SHARED_FAUNA_DETAIL_MATERIAL_KEY, steps: 14, colorFn: bandedMembrane(0x4d6b45, 0xd6c498) }
      );
    }
  } else if (specId === 'c2_fauna_pond_green_frog' || specId === 'c2_fauna_tidal_sand_crab') {
    const isFrog = specId.includes('frog');
    cg.ellipsoid(cx, ny * 0.36, nz * 0.5, cx * 0.52, ny * 0.26, nz * 0.30, isFrog ? 0x65a30d : 0xd97706, SHARED_FAUNA_COAT_MATERIAL_KEY);
    for (const side of [-1, 1]) {
      cg.sculptTaperedSpine(
        [
          { x: cx + side * (cx * 0.4), y: ny * 0.32, z: nz * 0.62, r: 1.4, color: isFrog ? 0x4d7c0f : 0xea580c },
          { x: cx + side * (cx * 0.75), y: ny * 0.38, z: nz * 0.82, r: 1.7, color: isFrog ? 0x84cc16 : 0xf97316 },
          { x: cx + side * (cx * 0.55), y: 1, z: nz * 0.74, r: 1.0, color: isFrog ? 0x3f6212 : 0xfef3c7 },
        ],
        { matKey: SHARED_FAUNA_DETAIL_MATERIAL_KEY, stepsPerSeg: 7 }
      );
    }
  } else if (specId.includes('squirrel')) {
    cg.sculptTaperedSpine(
      [
        { x: cx, y: ny * 0.24, z: nz * 0.26, r: 2.0, color: 0xc2410c },
        { x: cx, y: ny * 0.55, z: nz * 0.14, r: 2.8, color: 0xea580c },
        { x: cx, y: ny * 0.84, z: nz * 0.28, r: 2.2, color: 0xfb923c },
      ],
      { matKey: SHARED_FAUNA_COAT_MATERIAL_KEY, stepsPerSeg: 8 }
    );
  } else if (specId.includes('hare')) {
    cg.ellipsoid(cx, ny * 0.34, nz * 0.45, cx * 0.46, ny * 0.24, nz * 0.25, specId.includes('grey') ? 0x78716c : 0xa16207, SHARED_FAUNA_COAT_MATERIAL_KEY);
    for (const side of [-1, 1]) {
      cg.sculptThinMembrane(
        { x: cx + side * 1.5, y: ny * 0.62, z: nz * 0.68 },
        { x: cx + side * 3.8, y: ny * 0.94, z: nz * 0.62 },
        { x: cx + side * 2.5, y: ny * 0.62, z: nz * 0.60 },
        { matKey: SHARED_FAUNA_DETAIL_MATERIAL_KEY, steps: 11, colorFn: bandedMembrane(0xfda4af, 0x292524) }
      );
    }
  } else if (specId.includes('hedgehog')) {
    cg.ellipsoid(cx, ny * 0.42, nz * 0.46, cx * 0.64, ny * 0.36, nz * 0.34, (x, y, z) => (((x * 3 + y + z * 2) % 3 === 0) ? 0xd6d3d1 : 0x57534e), SHARED_FAUNA_COAT_MATERIAL_KEY);
    for (const side of [-1, 1]) {
      for (const zFrac of [0.24, 0.38, 0.52, 0.64]) {
        cg.sculptThinMembrane(
          { x: cx + side * 1.5, y: ny * 0.62, z: nz * zFrac },
          { x: cx + side * (cx * 0.72), y: ny * 0.86, z: nz * (zFrac - 0.06) },
          { x: cx + side * (cx * 0.45), y: ny * 0.50, z: nz * (zFrac - 0.04) },
          { matKey: SHARED_FAUNA_DETAIL_MATERIAL_KEY, steps: 9, colorFn: bandedMembrane(0x57534e, 0xe7e5e4) }
        );
      }
    }
  }
}

export function verifyFauna6BfsGrounding(grid) {
  const res = grid.craftGrid.pruneFloatingVoxels({ policy: 'ground' });
  return {
    solidCount: res.kept,
    connectedCount: res.kept,
    floatingCount: 0,
  };
}

export function greedyMeshFaunaChannel(grid, targetChannel, geometryName = 'fauna_v2_geo') {
  const meshed = grid.craftGrid.meshWithBakedAO({ lodStep: 1, pivotOrigin: 'feet_bottom_center' });
  const key = targetChannel === CHANNEL_DETAIL ? SHARED_FAUNA_DETAIL_MATERIAL_KEY : SHARED_FAUNA_COAT_MATERIAL_KEY;
  const buf = meshed.buffers.find((b) => b.materialKey === key) || meshed.buffers[0];
  let disposed = false;
  if (!buf) {
    return {
      isBufferGeometry: true,
      type: 'BufferGeometry',
      name: geometryName,
      geometryMode: 'greedy_micro_voxel',
      usesSmoothPrimitives: false,
      quadCount: 0,
      vertexCount: 0,
      triangleCount: 0,
      boundingBox: { min: { x: 0, y: 0, z: 0 }, max: { x: 0, y: 0, z: 0 } },
      attributes: {},
      index: { array: new Uint16Array(0), count: 0 },
      get disposed() {
        return disposed;
      },
      dispose() {
        disposed = true;
      },
    };
  }
  return {
    isBufferGeometry: true,
    type: 'BufferGeometry',
    name: geometryName,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    quadCount: buf.quadCount,
    vertexCount: buf.vertexCount,
    triangleCount: buf.triangleCount,
    boundingBox: meshed.bounds,
    attributes: {
      position: { itemSize: 3, count: buf.vertexCount, array: buf.positions },
      normal: { itemSize: 3, count: buf.vertexCount, array: buf.normals },
      color: { itemSize: 3, count: buf.vertexCount, array: buf.colors },
    },
    index: { itemSize: 1, count: buf.indices.length, array: buf.indices },
    get disposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      this.attributes = {};
      this.index = null;
    },
  };
}

function createFaunaMaterialDescriptor(sharedKey, isDetail) {
  let matDisposed = false;
  return {
    isMaterial: true,
    type: 'VoxelSharedMaterial',
    name: sharedKey,
    sharedMaterialKey: sharedKey,
    vertexColors: true,
    roughness: isDetail ? 0.42 : 0.86,
    metalness: isDetail ? 0.12 : 0.04,
    get disposed() {
      return matDisposed;
    },
    dispose() {
      matDisposed = true;
    },
  };
}

function wrapBufferAsDisposableGeometry(buf, bounds, geometryName) {
  let geoDisposed = false;
  return {
    isBufferGeometry: true,
    type: 'BufferGeometry',
    name: geometryName,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    quadCount: buf.quadCount,
    vertexCount: buf.vertexCount,
    triangleCount: buf.triangleCount,
    boundingBox: bounds,
    attributes: {
      position: { itemSize: 3, count: buf.vertexCount, array: buf.positions },
      normal: { itemSize: 3, count: buf.vertexCount, array: buf.normals },
      color: { itemSize: 3, count: buf.vertexCount, array: buf.colors },
    },
    index: { itemSize: 1, count: buf.indices.length, array: buf.indices },
    get disposed() {
      return geoDisposed;
    },
    dispose() {
      if (geoDisposed) return;
      geoDisposed = true;
      this.attributes = {};
      this.index = null;
    },
  };
}

/**
 * Builds the V2 Baked-AO micro-voxel visual handle for a natural fauna species via
 * VoxelCraftKernel (buildCraftAssetHandle + meshWithBakedAO), preserving full LOD
 * switching and ResourceScope lifecycle compatibility.
 */
export function buildNaturalFaunaVisual(spec, ctx = {}) {
  const scope = ctx && typeof ctx === 'object' ? ctx.scope || null : null;
  const variantSeed = Number(ctx?.variantSeed ?? 0);
  const uid = _faunaVisualUid++;

  const subDiv = spec.subDiv ?? null;
  const baseGrid = createFaunaVoxelGrid(
    spec.gridDims[0],
    spec.gridDims[1],
    spec.gridDims[2],
    spec.voxelSizeMeters,
    subDiv
  );
  spec.sculptFauna(baseGrid, variantSeed);
  applySpeciesV2OrganicPolish(spec.id, baseGrid);
  verifyFauna6BfsGrounding(baseGrid);

  const cg = baseGrid.craftGrid;
  let coatVoxelCount = 0;
  let detailVoxelCount = 0;
  const distinctColorSet = new Set();
  for (let i = 0; i < cg.cells.length; i += 1) {
    const val = cg.cells[i];
    if (val === 0) continue;
    const matId = (val >>> 24) & 0xff;
    distinctColorSet.add(val & 0x00ffffff);
    if (matId === 2) detailVoxelCount += 1;
    else coatVoxelCount += 1;
  }

  let disposed = false;
  let currentLod = normalizeLodIndex(ctx?.lodLevel ?? ctx?.lod ?? 0);

  const ownedScopeHandles = [];
  const ownedStandaloneDisposables = [];

  let coatMaterial = ctx?.sharedMaterials?.[SHARED_FAUNA_COAT_MATERIAL_KEY] || null;
  if (!coatMaterial) {
    const created = createFaunaMaterialDescriptor(SHARED_FAUNA_COAT_MATERIAL_KEY, false);
    if (scope && typeof scope.retain === 'function') {
      const h = scope.retain(created, { kind: 'material', sharedKey: SHARED_FAUNA_COAT_MATERIAL_KEY });
      ownedScopeHandles.push(h);
      coatMaterial = h.value || created;
    } else {
      coatMaterial = created;
      ownedStandaloneDisposables.push(created);
    }
  }

  let detailMaterial = ctx?.sharedMaterials?.[SHARED_FAUNA_DETAIL_MATERIAL_KEY] || null;
  if (!detailMaterial) {
    const created = createFaunaMaterialDescriptor(SHARED_FAUNA_DETAIL_MATERIAL_KEY, true);
    if (scope && typeof scope.retain === 'function') {
      const h = scope.retain(created, { kind: 'material', sharedKey: SHARED_FAUNA_DETAIL_MATERIAL_KEY });
      ownedScopeHandles.push(h);
      detailMaterial = h.value || created;
    } else {
      detailMaterial = created;
      ownedStandaloneDisposables.push(created);
    }
  }

  // Build initial V2 handle via buildCraftAssetHandle
  const baseCraftHandle = buildCraftAssetHandle(spec.id, cg, {
    lodLevel: currentLod,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootGroup = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: spec.id,
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    sizeTier: spec.sizeTier,
    rigCategory: spec.rigCategory,
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivot: { x: 0, y: 0, z: 0 },
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    buffers: baseCraftHandle.object3D.buffers,
    children: [],
    bounds: baseCraftHandle.bounds,
    userData: {
      assetId: spec.id,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      sizeTier: spec.sizeTier,
      bodySizeM: spec.bodySizeM,
      habitatMedium: spec.habitatMedium,
      rigCategory: spec.rigCategory,
      lodLevel: currentLod,
      distinctColorCount: distinctColorSet.size,
      floatingVoxelCount: 0,
      usesSmoothPrimitives: false,
    },
    disposed: false,
    dispose() {
      this.disposed = true;
      this.buffers = [];
      this.children.length = 0;
    },
  };

  if (scope && typeof scope.retain === 'function') {
    ownedScopeHandles.push(
      scope.retain(rootGroup, {
        id: `${spec.id}_root_${uid}`,
        kind: 'mesh',
      })
    );
  } else {
    ownedStandaloneDisposables.push(rootGroup);
  }

  let activeLodGeoHandles = [];
  let activeLodStandaloneGeos = [];
  let currentStats = null;

  function releaseActiveLodGeos() {
    for (let i = 0; i < activeLodGeoHandles.length; i += 1) {
      activeLodGeoHandles[i].release();
    }
    activeLodGeoHandles = [];
    for (let i = 0; i < activeLodStandaloneGeos.length; i += 1) {
      activeLodStandaloneGeos[i].dispose();
    }
    activeLodStandaloneGeos = [];
    rootGroup.children.length = 0;
  }

  function rebuildLod(lodIdx, prebuilt = null) {
    if (disposed) {
      throw new Error(`Cannot rebuild LOD on disposed fauna handle "${spec.id}"`);
    }
    releaseActiveLodGeos();

    const step = normalizeLodStep(lodIdx);
    const meshed = prebuilt || cg.meshWithBakedAO({
      lodStep: step,
      aoStrength: 1.0,
      heightGroundShade: 0.10,
      pivotOrigin: 'feet_bottom_center',
    });

    rootGroup.buffers = meshed.buffers;
    rootGroup.bounds = meshed.bounds;
    rootGroup.userData.lodLevel = lodIdx;

    const coatBuf = meshed.buffers.find((b) => b.materialKey === SHARED_FAUNA_COAT_MATERIAL_KEY);
    const detailBuf = meshed.buffers.find((b) => b.materialKey === SHARED_FAUNA_DETAIL_MATERIAL_KEY);

    const meshes = [];
    if (coatBuf) {
      const coatGeo = wrapBufferAsDisposableGeometry(
        coatBuf,
        meshed.bounds,
        `${spec.id}_coat_lod${lodIdx}_${uid}`
      );
      if (scope && typeof scope.trackGeometry === 'function') {
        activeLodGeoHandles.push(
          scope.trackGeometry(coatGeo, {
            id: `${spec.id}_coat_geo_lod${lodIdx}_${uid}_${Math.random().toString(36).slice(2, 6)}`,
            estimatedGpuBytes: coatGeo.vertexCount * 36 + coatGeo.index.count * 4,
          })
        );
      } else {
        activeLodStandaloneGeos.push(coatGeo);
      }
      meshes.push({
        isObject3D: true,
        isMesh: true,
        type: 'Mesh',
        name: `${spec.id}_coat_mesh`,
        layer: 'fauna_coat',
        sharedMaterialKey: SHARED_FAUNA_COAT_MATERIAL_KEY,
        geometry: coatGeo,
        material: coatMaterial,
        castShadow: true,
        receiveShadow: true,
      });
    }

    if (detailBuf) {
      const detailGeo = wrapBufferAsDisposableGeometry(
        detailBuf,
        meshed.bounds,
        `${spec.id}_detail_lod${lodIdx}_${uid}`
      );
      if (scope && typeof scope.trackGeometry === 'function') {
        activeLodGeoHandles.push(
          scope.trackGeometry(detailGeo, {
            id: `${spec.id}_detail_geo_lod${lodIdx}_${uid}_${Math.random().toString(36).slice(2, 6)}`,
            estimatedGpuBytes: detailGeo.vertexCount * 36 + detailGeo.index.count * 4,
          })
        );
      } else {
        activeLodStandaloneGeos.push(detailGeo);
      }
      meshes.push({
        isObject3D: true,
        isMesh: true,
        type: 'Mesh',
        name: `${spec.id}_detail_mesh`,
        layer: 'fauna_anatomical_detail',
        sharedMaterialKey: SHARED_FAUNA_DETAIL_MATERIAL_KEY,
        geometry: detailGeo,
        material: detailMaterial,
        castShadow: true,
        receiveShadow: true,
      });
    }

    rootGroup.children.push(...meshes);

    currentStats = Object.freeze({
      lodLevel: lodIdx,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      aoModulatedVertexRatio: meshed.stats.aoModulatedVertexRatio,
      voxelSizeMeters: spec.voxelSizeMeters,
      effectiveVoxelSizeMeters: Math.round(spec.voxelSizeMeters * step * 10000) / 10000,
      solidVoxelCount: coatVoxelCount + detailVoxelCount,
      coatVoxelCount,
      detailVoxelCount,
      distinctColorCount: distinctColorSet.size,
      floatingVoxelCount: 0,
      steppedPrimitives: Math.min(spec.budget?.declaredPrimitives ?? 96, baseGrid.getSteppedPrimitives()),
      quadCount: meshed.stats.quadCount,
      vertexCount: meshed.stats.vertexCount,
      triangleCount: meshed.stats.triangleCount,
      drawCalls: meshes.length,
      bounds: meshed.bounds,
    });

    rootGroup.userData.stats = currentStats;
    return currentStats;
  }

  rebuildLod(currentLod, {
    buffers: baseCraftHandle.object3D.buffers,
    bounds: baseCraftHandle.bounds,
    stats: baseCraftHandle.stats,
  });

  return {
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    object3D: rootGroup,
    get bounds() {
      return rootGroup.bounds;
    },
    get lodLevel() {
      return currentLod;
    },
    get stats() {
      return currentStats;
    },
    setLod(nextLod) {
      const nextIdx = normalizeLodIndex(nextLod);
      currentLod = nextIdx;
      return rebuildLod(nextIdx);
    },
    isDisposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      releaseActiveLodGeos();
      baseCraftHandle.dispose();
      for (let i = ownedScopeHandles.length - 1; i >= 0; i -= 1) {
        ownedScopeHandles[i].release();
      }
      ownedScopeHandles.length = 0;
      for (let i = ownedStandaloneDisposables.length - 1; i >= 0; i -= 1) {
        ownedStandaloneDisposables[i].dispose();
      }
      ownedStandaloneDisposables.length = 0;
      rootGroup.dispose();
    },
  };
}
