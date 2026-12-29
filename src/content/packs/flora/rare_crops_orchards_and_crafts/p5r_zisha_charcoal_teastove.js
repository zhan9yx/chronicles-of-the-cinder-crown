/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/p5r_zisha_charcoal_teastove.js
 * Phase 5 Wave P5A27 - c9_har_zisha_charcoal_teastove (紫砂炭火煮茶炉 / Zisha Charcoal Teastove).
 * Hard-surface micro-voxel harvest-craft heirloom sculpted at VS = 0.006m:
 * dual-tone Zhuni and Zini ventilated round clay brazier with genuinely hollowed firebox
 * and draft arches carved via g.clear(), riveted bronze-banded tripod saucer grounded flat
 * at y = 0 (forged_metal), glowing red-hot charcoal ember bed inside the hearth
 * (emissive_glow), three top trivet prongs cradling an elegant Zisha teapot with curved
 * spout, loop handle, and bead-knob lid, accompanied by bamboo-jointed copper-wire charcoal
 * tongs leaning neatly against the stove rim.
 * Pure hard-surface sculpture: zero fluids, cloth, or vegetation.
 */

import {
  MASTER,
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

export const entryId = 'c9_har_zisha_charcoal_teastove';
export const id = entryId;

const VS = 0.006;
const DIM_X = 68;
const DIM_Y = 76;
const DIM_Z = 64;

const CX = 32;
const CZ = 32;

const SIZE_M = Object.freeze([0.40, 0.44, 0.36]);

export const spec = Object.freeze({
  id: entryId,
  name: '紫砂炭火煮茶炉',
  nameEn: 'Zisha Charcoal Teastove',
  category: 'small_prop',
  subCategory: 'harvest_craft_relic',
  voxelSizeMeters: VS,
  sizeM: SIZE_M,
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'harvest_craft',
      'teastove',
      'zisha_teapot',
      'tableware',
      'small_prop',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'harvest_craft_relic',
  subcategory: 'zisha_charcoal_teastove',
  functionalSlotType: 'brew_craft_vessel',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_zisha_teastove_brew',
      kind: 'use',
      role: 'brew_charcoal_tea',
      actionId: 'inspect_or_brew_tea',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.48 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.08, y: 0.28, z: 0.14 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.54 }),
        yawRad: Math.PI,
      }),
    }),
  ]),
});

const MAT_SOLID = 'plaster';
const MAT_FORGED = 'brass';
const MAT_IRON = 'iron';
const MAT_BAMBOO = 'timber';
const MAT_COAL = 'stone';
const MAT_GLOW = 'emissive_rune';

const PAL = Object.freeze({
  // Zini (purple-brown clay) lower stove & teapot accent
  ziniAbyss: 0x36211e,
  ziniDeep: 0x4d302a,
  ziniMid: 0x694239,
  ziniWarm: 0x855549,

  // Zhuni (vermilion-ochre clay) upper stove & teapot body
  zhuniDeep: 0x7d3321,
  zhuniMid: 0xa1462d,
  zhuniBright: 0xc25b3d,
  zhuniSheen: 0xd97555,

  // Forged bronze hoops, tripod feet, lugs, and copper wire (forged_metal)
  bronzeAbyss: 0x3b2814,
  bronzeDeep: 0x634420,
  bronzeMid: 0x946830,
  bronzeBright: 0xc28f44,
  copperWire: 0xc97338,
  ironGrate: 0x2b2a2e,

  // Charred charcoal & glowing hearth embers (matte solid + emissive_glow)
  charcoalDark: 0x1a181a,
  charcoalAsh: 0x3d383c,
  emberCrimson: 0xb91c1c,
  emberOrange: 0xea580c,
  emberAmber: 0xf97316,
  emberGold: 0xfbbf24,
  emberWhite: 0xfef08a,

  // Bamboo-jointed charcoal tongs (matte solid)
  bambooNode: 0x5c4623,
  bambooDeep: 0x8a6d3b,
  bambooMid: 0xb08f51,
  bambooLight: 0xd4b572,
});

function setV(g, x, y, z, colorHex, mat = MAT_SOLID) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const rgb = (Number(colorHex) >>> 0) & 0xffffff;
  if (rgb === 0) return;
  g.set(ix, iy, iz, rgb, mat);
}

function clearV(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.clear(ix, iy, iz);
}

function stampEllipsoid(g, cx, cy, cz, rx, ry, rz, colorEval, mat = MAT_SOLID) {
  const x0 = Math.max(0, Math.floor(cx - rx));
  const x1 = Math.min(g.dimX - 1, Math.ceil(cx + rx));
  const y0 = Math.max(0, Math.floor(cy - ry));
  const y1 = Math.min(g.dimY - 1, Math.ceil(cy + ry));
  const z0 = Math.max(0, Math.floor(cz - rz));
  const z1 = Math.min(g.dimZ - 1, Math.ceil(cz + rz));
  const irx = 1 / Math.max(0.25, rx);
  const iry = 1 / Math.max(0.25, ry);
  const irz = 1 / Math.max(0.25, rz);
  for (let y = y0; y <= y1; y += 1) {
    const dy = (y - cy) * iry;
    const dy2 = dy * dy;
    for (let z = z0; z <= z1; z += 1) {
      const dz = (z - cz) * irz;
      const dyz2 = dy2 + dz * dz;
      if (dyz2 > 1) continue;
      for (let x = x0; x <= x1; x += 1) {
        const dx = (x - cx) * irx;
        if (dx * dx + dyz2 <= 1) {
          const hex = typeof colorEval === 'function' ? colorEval(x, y, z) : colorEval;
          setV(g, x, y, z, hex, mat);
        }
      }
    }
  }
}

function carveEllipsoid(g, cx, cy, cz, rx, ry, rz) {
  const x0 = Math.max(0, Math.floor(cx - rx));
  const x1 = Math.min(g.dimX - 1, Math.ceil(cx + rx));
  const y0 = Math.max(0, Math.floor(cy - ry));
  const y1 = Math.min(g.dimY - 1, Math.ceil(cy + ry));
  const z0 = Math.max(0, Math.floor(cz - rz));
  const z1 = Math.min(g.dimZ - 1, Math.ceil(cz + rz));
  const irx = 1 / Math.max(0.25, rx);
  const iry = 1 / Math.max(0.25, ry);
  const irz = 1 / Math.max(0.25, rz);
  for (let y = y0; y <= y1; y += 1) {
    const dy = (y - cy) * iry;
    const dy2 = dy * dy;
    for (let z = z0; z <= z1; z += 1) {
      const dz = (z - cz) * irz;
      const dyz2 = dy2 + dz * dz;
      if (dyz2 > 1) continue;
      for (let x = x0; x <= x1; x += 1) {
        const dx = (x - cx) * irx;
        if (dx * dx + dyz2 <= 1) {
          clearV(g, x, y, z);
        }
      }
    }
  }
}

/**
 * Builds the bronze-banded tripod ash saucer grounded flat at y = 0, the dual-tone
 * Zini/Zhuni round ventilated stove body hollowed via g.clear(), bronze hoops,
 * side lugs, and three curved top trivet prongs.
 */
function buildZishaStoveBody(g, ziniPaint, zhuniPaint, bronzePaint, isLod1) {
  // 1. Grounded flat bronze-rimmed ash saucer at y = 0..2
  for (let py = 0; py <= 2; py += 1) {
    const r = py === 0 ? 17.5 : py === 1 ? 18.0 : 18.4;
    const span = Math.ceil(r) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        const px = CX + dx;
        const pz = CZ + dz;
        if (py === 2 && d < 15.8) continue; // shallow recessed saucer dish
        const isRim = d > r - 1.6;
        if (isRim || py === 0) {
          const bCol = d > r - 1.0 ? PAL.bronzeBright : bronzePaint(px, py, pz);
          setV(g, px, py, pz, bCol, MAT_FORGED);
        } else {
          setV(g, px, py, pz, ziniPaint(px, py, pz), MAT_SOLID);
        }
      }
    }
  }

  // 2. Three curved forged-bronze tripod feet rising from the saucer (y = 0..8)
  for (let k = 0; k < 3; k += 1) {
    const a = (k / 3) * Math.PI * 2 + Math.PI / 6;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    strand(
      g,
      [
        [CX + ca * 15.5, 0, CZ + sa * 15.5],
        [CX + ca * 15.2, 3.5, CZ + sa * 15.2],
        [CX + ca * 13.8, 7.5, CZ + sa * 13.8],
      ],
      PAL.bronzeMid,
      1.75,
      MAT_FORGED
    );
    stampEllipsoid(g, CX + ca * 16.0, 1.0, CZ + sa * 16.0, 2.2, 1.1, 2.2, PAL.bronzeDeep, MAT_FORGED);
  }

  // 3. Dual-tone Zini (lower) & Zhuni (upper) barrel-profile round stove body (y = 5..33)
  const stoveRadius = (y) => {
    const u = (y - 5) / 28;
    return 13.2 + 2.2 * Math.sin(u * Math.PI * 0.92) + (y === 33 ? 0.5 : 0);
  };

  for (let py = 5; py <= 33; py += 1) {
    const rOut = stoveRadius(py);
    const rIn = rOut - 2.6;
    const span = Math.ceil(rOut) + 1;
    const isBronzeHoop = py === 7 || py === 8 || py === 16 || py === 30 || py === 31;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rOut) continue;
        // Hollow interior above floor (y >= 7)
        if (py >= 7 && d < rIn) continue;
        const px = CX + dx;
        const pz = CZ + dz;
        if (isBronzeHoop && d >= rOut - 1.3) {
          const bCol = py === 8 || py === 31 ? PAL.bronzeBright : bronzePaint(px, py, pz);
          setV(g, px, py, pz, bCol, MAT_FORGED);
        } else if (py < 16) {
          setV(g, px, py, pz, ziniPaint(px, py, pz), MAT_SOLID);
        } else {
          const clayCol = py === 33 ? PAL.zhuniSheen : zhuniPaint(px, py, pz);
          setV(g, px, py, pz, clayCol, MAT_SOLID);
        }
      }
    }
  }

  // Fine copper rivets along both bronze stove hoops (LOD0 only)
  if (!isLod1) {
    for (const ry of [7.5, 30.5]) {
      const rHoop = stoveRadius(Math.round(ry)) + 0.3;
      for (let i = 0; i < 16; i += 1) {
        const a = (i / 16) * Math.PI * 2;
        setV(g, CX + Math.cos(a) * rHoop, ry, CZ + Math.sin(a) * rHoop, PAL.copperWire, MAT_FORGED);
      }
    }
  }

  // 4. Genuinely carve front arched ash/draft door (+Z, y = 9..19) via g.clear()
  for (let py = 9; py <= 19; py += 1) {
    const halfW = py <= 15 ? 4.4 : Math.sqrt(Math.max(0, 1 - Math.pow((py - 15) / 4.2, 2))) * 4.4;
    for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx += 1) {
      if (Math.abs(dx) > halfW) continue;
      for (let z = CZ + 9; z <= CZ + 17; z += 1) {
        clearV(g, CX + dx, py, z);
      }
    }
  }

  // Forged-bronze arched frame around the front draft door
  for (let a = 0; a <= 18; a += 1) {
    const ang = (a / 18) * Math.PI;
    const fx = CX + Math.cos(ang) * 5.0;
    const fy = 15 + Math.sin(ang) * 4.8;
    const fz = CZ + Math.sqrt(Math.max(1, stoveRadius(Math.round(fy)) ** 2 - (fx - CX) ** 2)) + 0.2;
    setV(g, fx, fy, fz, PAL.bronzeBright, MAT_FORGED);
  }
  for (const side of [-1, 1]) {
    for (let py = 9; py <= 15; py += 1) {
      const fx = CX + side * 5.0;
      const fz = CZ + Math.sqrt(Math.max(1, stoveRadius(py) ** 2 - 25)) + 0.2;
      setV(g, fx, py, fz, PAL.bronzeMid, MAT_FORGED);
    }
  }

  // 5. Carve four symmetrical upper ventilation window cutouts (y = 20..27) via g.clear()
  const ventAngles = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5];
  for (const va of ventAngles) {
    const ca = Math.cos(va);
    const sa = Math.sin(va);
    for (let py = 20; py <= 27; py += 1) {
      const wSpan = 3.0 * Math.sin(((py - 19.5) / 8.0) * Math.PI);
      for (let t = -3; t <= 3; t += 1) {
        if (Math.abs(t) > wSpan) continue;
        for (let r = 10; r <= 17; r += 1) {
          const vx = CX + ca * r - sa * t;
          const vz = CZ + sa * r + ca * t;
          clearV(g, vx, py, vz);
        }
      }
    }
  }

  // 6. Twin forged-bronze side carrying ring lugs at -X and +X (y = 24..29)
  for (const side of [-1, 1]) {
    const lx = CX + side * 15.6;
    stampEllipsoid(g, lx, 27.5, CZ, 1.5, 1.6, 2.0, PAL.bronzeMid, MAT_FORGED);
    if (!isLod1) {
      // Hanging bronze ring below each lug (LOD0 only)
      for (let i = 0; i < 12; i += 1) {
        const a = (i / 12) * Math.PI * 2;
        setV(g, lx + side * 1.0, 25.0 + Math.sin(a) * 1.9, CZ + Math.cos(a) * 1.9, PAL.bronzeBright, MAT_FORGED);
      }
    }
  }

  // 7. Three sculpted curved trivet prongs cradling the teapot above the firebox (y = 32..38)
  for (let k = 0; k < 3; k += 1) {
    const a = (k / 3) * Math.PI * 2 + Math.PI / 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    strand(
      g,
      [
        [CX + ca * 13.4, 32, CZ + sa * 13.4],
        [CX + ca * 12.2, 35.5, CZ + sa * 12.2],
        [CX + ca * 8.8, 37.2, CZ + sa * 8.8],
      ],
      PAL.ziniMid,
      1.35,
      MAT_SOLID
    );
    // Bronze tip cap cushioning the teapot bottom
    stampEllipsoid(g, CX + ca * 8.6, 37.4, CZ + sa * 8.6, 1.3, 0.9, 1.3, PAL.bronzeBright, MAT_FORGED);
  }
}

/**
 * Builds the perforated forged-iron charcoal grate and the heaped glowing
 * red-hot binchotan charcoal ember core inside the hollowed firebox.
 */
function buildCharcoalHearthCore(g, isLod1) {
  // Perforated dark-iron charcoal grate anchored into the stove inner wall & floor
  for (let dz = -13; dz <= 13; dz += 1) {
    for (let dx = -13; dx <= 13; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d > 13.4) continue;
      if ((dx & 1) === 0 || d > 11.2) {
        setV(g, CX + dx, 15, CZ + dz, PAL.ironGrate, MAT_IRON);
      }
    }
  }
  // Four internal iron grate support legs connecting solidly to the stove floor (y = 6..15)
  for (const [ox, oz] of [[-7, -7], [7, -7], [-7, 7], [7, 7]]) {
    for (let py = 6; py <= 15; py += 1) {
      setV(g, CX + ox, py, CZ + oz, PAL.ironGrate, MAT_IRON);
    }
  }

  // Heaped glowing red-hot charcoal ember dome (y = 16..27)
  for (let py = 16; py <= 27; py += 1) {
    const u = (py - 16) / 11;
    const rMax = 10.6 * (1 - u * 0.52);
    const span = Math.ceil(rMax);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const d = Math.hypot(dx, dz);
        const crag = 0.8 * Math.sin(dx * 1.1 + dz * 0.9);
        if (d > rMax + crag) continue;
        const hash = ((dx * 17 + py * 31 + dz * 13) & 15);
        const px = CX + dx;
        const pz = CZ + dz;
        if (d < rMax * 0.45 && py >= 20 && py <= 25 && hash < 7) {
          setV(g, px, py, pz, hash < 3 ? PAL.emberWhite : PAL.emberGold, MAT_GLOW);
        } else if (hash < 8) {
          const glowCol = hash < 3 ? PAL.emberAmber : hash < 6 ? PAL.emberOrange : PAL.emberCrimson;
          setV(g, px, py, pz, glowCol, MAT_GLOW);
        } else {
          const coalCol = hash === 15 ? PAL.charcoalAsh : PAL.charcoalDark;
          setV(g, px, py, pz, coalCol, MAT_COAL);
        }
      }
    }
  }

  // Distinct angled charred charcoal billets poking up across the glowing bed (LOD0 detail)
  const billets = isLod1
    ? [
        [[CX - 5, 22, CZ - 2], [CX + 3, 26, CZ + 2]],
        [[CX + 4, 21, CZ - 4], [CX - 2, 26, CZ + 3]],
      ]
    : [
        [[CX - 6, 21, CZ - 2], [CX + 3, 27, CZ + 2]],
        [[CX + 5, 21, CZ - 4], [CX - 2, 27, CZ + 3]],
        [[CX - 3, 22, CZ + 5], [CX + 4, 26, CZ - 1]],
        [[CX + 1, 20, CZ + 6], [CX - 4, 25, CZ - 3]],
      ];
  for (let i = 0; i < billets.length; i += 1) {
    const [p0, p1] = billets[i];
    strand(g, [p0, p1], i % 2 === 0 ? PAL.charcoalDark : PAL.emberCrimson, 1.1, i % 2 === 0 ? MAT_COAL : MAT_GLOW);
  }
}

/**
 * Sculpts the classic rounded Zisha teapot seated on the three stove trivet prongs,
 * with curved pouring spout, ear-loop handle, and domed bead-knob lid.
 */
function buildZishaTeapot(g, zhuniPaint, ziniPaint, isLod1) {
  const potCY = 49.0;

  // 1. Plump rounded Xishi/Shuiping teapot belly (y = 37..61)
  stampEllipsoid(
    g,
    CX,
    potCY,
    CZ,
    11.6,
    10.4,
    11.6,
    (x, y, z) => {
      if (y < 41) return ziniPaint(x, y, z);
      if (y > 56 && z > CZ + 2) return PAL.zhuniSheen;
      return zhuniPaint(x, y, z);
    },
    MAT_SOLID
  );

  // Subtle recessed clay shoulder groove & flat bottom foot ring at y = 37..38
  for (let dz = -8; dz <= 8; dz += 1) {
    for (let dx = -8; dx <= 8; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= 7.8) {
        setV(g, CX + dx, 37, CZ + dz, PAL.ziniAbyss, MAT_SOLID);
        setV(g, CX + dx, 38, CZ + dz, PAL.ziniDeep, MAT_SOLID);
      }
    }
  }

  // Hollow upper teapot neck interior slightly via g.clear() before seating the lid
  carveEllipsoid(g, CX, 59.5, CZ, 5.2, 2.2, 5.2);

  // 2. Fitted domed Zisha teapot lid (y = 59..64) & round bead knob (y = 65..68)
  for (let py = 59; py <= 64; py += 1) {
    const u = (py - 59) / 5;
    const r = 6.6 * Math.cos(u * Math.PI * 0.44);
    const span = Math.ceil(r) + 1;
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        const col = py === 59 && d > r - 1.1 ? PAL.ziniDeep : zhuniPaint(CX + dx, py, CZ + dz);
        setV(g, CX + dx, py, CZ + dz, col, MAT_SOLID);
      }
    }
  }
  // Fine bronze rim fillet & bead-knob finial on the lid
  stampEllipsoid(g, CX, 66.2, CZ, 2.1, 1.8, 2.1, PAL.zhuniBright, MAT_SOLID);
  setV(g, CX, 68, CZ, PAL.zhuniSheen, MAT_SOLID);
  if (!isLod1) {
    setV(g, CX + 1, 65, CZ, PAL.bronzeBright, MAT_FORGED);
  }

  // 3. Graceful S-curved pouring spout projecting toward -X (x = 12..22, y = 47..59)
  const spoutPts = [
    [CX - 9.5, 48.0, CZ, 2.6],
    [CX - 13.0, 50.0, CZ, 2.2],
    [CX - 16.0, 54.0, CZ, 1.8],
    [CX - 18.8, 57.5, CZ, 1.5],
    [CX - 20.5, 59.0, CZ, 1.3],
  ];
  for (let i = 0; i < spoutPts.length - 1; i += 1) {
    const a = spoutPts[i];
    const b = spoutPts[i + 1];
    const steps = 6;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const sx = a[0] + (b[0] - a[0]) * t;
      const sy = a[1] + (b[1] - a[1]) * t;
      const sz = a[2] + (b[2] - a[2]) * t;
      const sr = a[3] + (b[3] - a[3]) * t;
      stampEllipsoid(g, sx, sy, sz, sr, sr, sr, zhuniPaint, MAT_SOLID);
    }
  }
  // Genuine small hollow bore at the spout tip via g.clear()
  clearV(g, CX - 21, 59, CZ);
  clearV(g, CX - 20, 59, CZ);

  // 4. Classic sculpted C-loop ear handle on +X (x = 42..50, y = 44..57)
  strand(
    g,
    [
      [CX + 9.8, 55.5, CZ],
      [CX + 15.2, 56.5, CZ],
      [CX + 17.8, 52.5, CZ],
      [CX + 16.5, 46.8, CZ],
      [CX + 10.5, 44.8, CZ],
    ],
    PAL.zhuniMid,
    1.25,
    MAT_SOLID
  );
  if (!isLod1) {
    // Subtle thumb-rest button at top of handle loop
    setV(g, CX + 14.5, 57.8, CZ, PAL.zhuniSheen, MAT_SOLID);
  }
}

/**
 * Sculpts a pair of bamboo-jointed copper-wire charcoal tongs leaning cleanly
 * against the +X/+Z flank of the stove, grounded firmly on the base saucer at y = 0.
 */
function buildBambooCopperTongs(g, bambooPaint, isLod1) {
  // Two slender bamboo-jointed arms anchored at y = 0 on the saucer rim and leaning up to y = 34
  for (const armIdx of [0, 1]) {
    const zOff = armIdx === 0 ? -1.4 : 1.4;
    const xTip = CX + 16.8 + armIdx * 0.6;
    const xTop = CX + 13.6 + armIdx * 0.4;
    const steps = 36;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const tx = xTip + (xTop - xTip) * t + (t < 0.25 ? 0.8 * Math.sin(t * Math.PI * 2) : 0);
      const ty = t * 34.0;
      const tz = CZ + 7.5 + zOff * (1 - t * 0.55);
      // Lower pincer tips (y < 7) are forged copper-bronze; upper shafts are jointed bamboo
      if (ty < 7) {
        setV(g, tx, ty, tz, ty < 2 ? PAL.bronzeAbyss : PAL.copperWire, MAT_FORGED);
        setV(g, tx + 1, ty, tz, PAL.bronzeMid, MAT_FORGED);
      } else {
        const isNode = Math.round(ty) % 6 === 0;
        const col = isNode ? PAL.bambooNode : bambooPaint(Math.round(tx), Math.round(ty), Math.round(tz));
        setV(g, tx, ty, tz, col, MAT_BAMBOO);
        setV(g, tx + 1, ty, tz, isNode ? PAL.bambooDeep : PAL.bambooLight, MAT_BAMBOO);
        if (isNode && !isLod1) {
          setV(g, tx, ty, tz + (armIdx === 0 ? -1 : 1), PAL.bambooNode, MAT_BAMBOO);
        }
      }
    }
  }

  // Coiled copper-wire pivot binding uniting both bamboo arms at y = 26..30
  for (let py = 26; py <= 30; py += 1) {
    const u = py / 34.0;
    const bx = CX + 16.8 + (13.6 - 16.8) * u;
    const col = py % 2 === 0 ? PAL.copperWire : PAL.bronzeBright;
    for (let dz = -2; dz <= 2; dz += 1) {
      setV(g, bx, py, CZ + 7.5 + dz, col, MAT_FORGED);
      setV(g, bx + 1, py, CZ + 7.5 + dz, PAL.bronzeMid, MAT_FORGED);
    }
  }
  // Curved copper-wire hanging loop at top of tongs (y = 34..37)
  strand(
    g,
    [
      [CX + 13.6, 34, CZ + 6.8],
      [CX + 13.2, 36.5, CZ + 7.5],
      [CX + 14.0, 34, CZ + 8.2],
    ],
    PAL.copperWire,
    0,
    MAT_FORGED
  );
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx || {};
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['plaster'];
  g._matIndexByKey = new Map([['plaster', 1]]);

  const ziniPaint = paint('plaster', PAL.ziniMid);
  const zhuniPaint = paint('plaster', PAL.zhuniMid);
  const bronzePaint = paint('metal', PAL.bronzeMid);
  const bambooPaint = paint('timber', PAL.bambooMid);

  buildZishaStoveBody(g, ziniPaint, zhuniPaint, bronzePaint, isLod1);
  buildCharcoalHearthCore(g, isLod1);
  buildZishaTeapot(g, zhuniPaint, ziniPaint, isLod1);
  buildBambooCopperTongs(g, bambooPaint, isLod1);

  g.pruneFloatingVoxels({ policy: 'ground' });

  return finish(resolvedId, g, ctx, {
    spec,
    atomicSpec,
    furnishingMeta,
    kineticParts,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
});
