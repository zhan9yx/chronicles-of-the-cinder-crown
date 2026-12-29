/**
 * @file src/content/packs/wardrobe/signature_relics_and_garments/p5r_silvermirror_moonstone.js
 * Phase 5 Wave P5A29 - c9_sig_relic_silvermirror_moonstone (银镜月光石坠 / Silvermirror Moonstone).
 * Hard-surface micro-voxel signature heirloom sculpted at VS = 0.005m:
 * carved forged-silver oval jewelry tray grounded flat at y = 0 with a sloped deep
 * plum-black velvet display cushion and rear easel brace, cradling a tilted oval
 * forged-mithril mirror-frame pendant pierced with openwork filigree eyelets via g.clear()
 * (metallic_forged), set with a high-domed milky-blue opalescent moonstone cabochon
 * (translucent_crystal) radiating a soft silvery-blue adularescence glow (emissive_glow),
 * crowned by a forged crescent moon, scrollwork rim tendrils, and a draped fine silver chain.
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

export const entryId = 'c9_sig_relic_silvermirror_moonstone';
export const id = entryId;

const VS = 0.005;
const DIM_X = 60;
const DIM_Y = 72;
const DIM_Z = 52;

const CX = 30;
const CZ = 26;

const SIZE_M = Object.freeze([0.28, 0.35, 0.24]);

export const spec = Object.freeze({
  id: entryId,
  name: '银镜月光石坠',
  nameEn: 'Silvermirror Moonstone',
  category: 'small_prop',
  subCategory: 'signature_relic',
  voxelSizeMeters: VS,
  sizeM: SIZE_M,
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'signature_relic',
      'moonstone_pendant',
      'silvermirror',
      'heirloom',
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
  category: 'signature_relic',
  subcategory: 'silvermirror_moonstone',
  functionalSlotType: 'relic_ornament',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_silvermirror_moonstone_inspect',
      kind: 'inspect',
      role: 'inspect_signature_relic',
      actionId: 'inspect_or_equip_relic',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.42 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0.18, z: 0.12 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.48 }),
        yawRad: Math.PI,
      }),
    }),
  ]),
});

const MAT_SOLID = 'fabric';
const MAT_FORGED = 'forged_metal';
const MAT_CRYSTAL = 'glass';
const MAT_GLOW = 'emissive_rune';

const PAL = Object.freeze({
  // Deep plum-black velvet display cushion (matte solid)
  velvetAbyss: 0x160e1f,
  velvetDeep: 0x241633,
  velvetMid: 0x34204a,
  velvetPlum: 0x482d66,
  velvetPiping: 0x7c8ca6,

  // Forged mithril mirror frame, crescent crown, filigree scrollwork & fine chain (metallic_forged)
  silverAbyss: 0x434d5e,
  silverDeep: 0x6b788f,
  silverMid: 0x99a9c2,
  silverBright: 0xc9d7eb,
  silverMirror: 0xeef5ff,

  // Milky-blue opalescent moonstone cabochon (translucent_crystal)
  moonEdge: 0x6281b8,
  moonMid: 0x93c0f5,
  moonMilky: 0xc2defa,
  moonPale: 0xe3f2ff,

  // Silvery-blue adularescence inner glow & star-pearl (emissive_glow)
  glowIndigo: 0xa5b4fc,
  glowIce: 0xbae6fd,
  glowSilver: 0xe0f2fe,
  glowCore: 0xf8fcff,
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

/**
 * Builds the carved-silver oval pedestal tray grounded flat at y = 0, the sloped
 * deep plum-black velvet display cushion, and the rear forged-silver easel prop.
 */
function buildSilverTrayAndVelvetCushion(g, silverPaint, velvetPaint, isLod1) {
  // 1. Grounded carved-silver oval tray base (y = 0..4)
  const trayTiers = [
    { y: 0, rx: 18.0, rz: 14.5, scallop: 0.03 },
    { y: 1, rx: 18.6, rz: 15.0, scallop: 0.03 },
    { y: 2, rx: 17.6, rz: 14.0, scallop: 0.02 },
    { y: 3, rx: 19.2, rz: 15.6, scallop: 0.035 },
    { y: 4, rx: 19.6, rz: 16.0, scallop: 0.04 },
  ];
  for (const tier of trayTiers) {
    const xSpan = Math.ceil(tier.rx * 1.06) + 1;
    const zSpan = Math.ceil(tier.rz * 1.06) + 1;
    for (let dz = -zSpan; dz <= zSpan; dz += 1) {
      for (let dx = -xSpan; dx <= xSpan; dx += 1) {
        const ang = Math.atan2(dz / tier.rz, dx / tier.rx);
        const mod = 1 + tier.scallop * Math.cos(12 * ang);
        const erx = tier.rx * mod;
        const erz = tier.rz * mod;
        const r2 = (dx * dx) / (erx * erx) + (dz * dz) / (erz * erz);
        if (r2 > 1) continue;
        // Hollow interior tray lip above y = 2 so the velvet cushion seats cleanly inside
        if (tier.y >= 3 && r2 < 0.72) continue;
        const px = CX + dx;
        const pz = CZ + dz;
        const isOuter = r2 > 0.85;
        let col = silverPaint(px, tier.y, pz);
        if (tier.y === 2 && isOuter) {
          col = PAL.silverAbyss;
        } else if (tier.y === 4 && isOuter) {
          col = PAL.silverMirror;
        }
        setV(g, px, tier.y, pz, col, MAT_FORGED);
      }
    }
  }

  // Four petite scrolled silver claw feet anchored at y = 0
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const fx = CX + sx * 15.0;
      const fz = CZ + sz * 11.8;
      stampEllipsoid(g, fx, 0.8, fz, 2.2, 1.0, 2.2, PAL.silverDeep, MAT_FORGED);
      setV(g, fx + sx, 0, fz + sz, PAL.silverAbyss, MAT_FORGED);
    }
  }

  // Fine silver beading along the scalloped tray rim (LOD0 only)
  if (!isLod1) {
    for (let i = 0; i < 40; i += 1) {
      const a = (i / 40) * Math.PI * 2;
      const mod = 1 + 0.04 * Math.cos(12 * a);
      const bx = CX + Math.cos(a) * 19.5 * mod;
      const bz = CZ + Math.sin(a) * 15.8 * mod;
      setV(g, bx, 5, bz, i % 2 === 0 ? PAL.silverMirror : PAL.silverBright, MAT_FORGED);
    }
  }

  // 2. Plump sloped deep plum-black velvet display cushion (y = 2..14)
  for (let dz = -13; dz <= 13; dz += 1) {
    for (let dx = -16; dx <= 16; dx += 1) {
      const r2 = (dx * dx) / (16.0 * 16.0) + (dz * dz) / (12.8 * 12.8);
      if (r2 > 1) continue;
      // Slopes upward toward -Z and domes softly in the middle
      const dome = Math.sqrt(Math.max(0, 1 - r2)) * 5.6;
      const slope = Math.max(0, (-dz + 8) * 0.28);
      const topY = Math.round(4.5 + dome + slope);
      const px = CX + dx;
      const pz = CZ + dz;
      for (let py = 2; py <= topY; py += 1) {
        const isSeam = r2 > 0.86 && py === 5;
        if (isSeam) {
          setV(g, px, py, pz, PAL.velvetPiping, MAT_FORGED);
        } else {
          const vCol = py === topY && r2 < 0.45 ? PAL.velvetPlum : velvetPaint(px, py, pz);
          setV(g, px, py, pz, vCol, MAT_SOLID);
        }
      }
    }
  }

  // 3. Rear forged-silver easel brace rising cleanly behind the tilted pendant (y = 4..39)
  for (const side of [-1, 1]) {
    strand(
      g,
      [
        [CX + side * 7.0, 4, CZ - 11.5],
        [CX + side * 5.2, 18, CZ - 8.5],
        [CX + side * 3.8, 33, CZ - 5.2],
        [CX, 38, CZ - 3.6],
      ],
      PAL.silverMid,
      1.05,
      MAT_FORGED
    );
  }
  // Horizontal silver easel crossbar & front velvet rest-lip cradling the pendant base
  strand(
    g,
    [
      [CX - 5.0, 20, CZ - 8.0],
      [CX + 5.0, 20, CZ - 8.0],
    ],
    PAL.silverBright,
    0.75,
    MAT_FORGED
  );
  strand(
    g,
    [
      [CX - 6.0, 9.5, CZ + 6.8],
      [CX, 9.0, CZ + 8.0],
      [CX + 6.0, 9.5, CZ + 6.8],
    ],
    PAL.silverBright,
    0.85,
    MAT_FORGED
  );
}

/**
 * Sculpts the tilted oval forged-mithril mirror-frame pendant resting on the
 * cushion, pierces openwork filigree eyelets via g.clear(), sets the domed
 * milky-blue moonstone cabochon with soft silvery-blue inner glow, and adds
 * the crescent-moon crown, scroll-vine bezel filigree, and draped fine chain.
 */
function buildMoonstonePendantAndChain(g, silverPaint, isLod1) {
  // Pendant local coordinate transform: tilted backward ~18 deg around X axis
  const tiltRad = -0.30;
  const cosT = Math.cos(tiltRad);
  const sinT = Math.sin(tiltRad);
  const pCenterY = 30.5;
  const pCenterZ = CZ + 1.2;

  const toWorld = (lx, ly, lz) => [
    CX + lx,
    pCenterY + ly * cosT - lz * sinT,
    pCenterZ + ly * sinT + lz * cosT,
  ];

  // 1. Solid oval forged-mithril mirror-frame body & stepped bezel (rx = 14.2, ry = 18.6)
  for (let ly = -19; ly <= 19; ly += 1) {
    for (let lx = -15; lx <= 15; lx += 1) {
      const rOut = (lx * lx) / (14.2 * 14.2) + (ly * ly) / (18.6 * 18.6);
      if (rOut > 1) continue;
      const rIn = (lx * lx) / (9.6 * 9.6) + (ly * ly) / (13.4 * 13.4);
      const isBezelLip = rIn >= 0.88 && rIn <= 1.14;
      const isOuterBorder = rOut >= 0.84;

      const zBack = -2;
      const zFront = isBezelLip ? 3 : isOuterBorder ? 2 : 1;
      for (let lz = zBack; lz <= zFront; lz += 1) {
        const [wx, wy, wz] = toWorld(lx, ly, lz);
        let col = silverPaint(Math.round(wx), Math.round(wy), Math.round(wz));
        if (lz === zFront && (isBezelLip || isOuterBorder)) {
          col = PAL.silverMirror;
        } else if (lz === zBack) {
          col = PAL.silverDeep;
        } else if (rIn > 1.14 && rOut < 0.84 && lz === zFront) {
          col = PAL.silverAbyss; // recessed dark oxidized filigree channel
        }
        setV(g, wx, wy, wz, col, MAT_FORGED);
      }
    }
  }

  // 2. Genuinely pierce 6 symmetrical openwork filigree eyelets around the oval frame via g.clear()
  const eyeletAngles = [0.52, 1.05, 2.09, 2.62, 3.66, 4.19, 5.24, 5.76];
  for (const ang of eyeletAngles) {
    const ex = Math.cos(ang) * 11.8;
    const ey = Math.sin(ang) * 15.8;
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (Math.abs(dx) + Math.abs(dy) > 1) continue;
        for (let lz = -3; lz <= 3; lz += 1) {
          const [wx, wy, wz] = toWorld(ex + dx, ey + dy, lz);
          clearV(g, wx, wy, wz);
        }
      }
    }
  }

  // 3. High-domed milky-blue moonstone cabochon (translucent_crystal) + silvery inner glow
  for (let ly = -14; ly <= 14; ly += 1) {
    for (let lx = -10; lx <= 10; lx += 1) {
      const r2 = (lx * lx) / (9.5 * 9.5) + (ly * ly) / (13.3 * 13.3);
      if (r2 > 1) continue;
      const domeH = Math.sqrt(Math.max(0, 1 - r2)) * 5.8;
      const zMax = Math.max(1, Math.round(1.5 + domeH));
      // Adularescence curved schiller glow band across upper-left cabochon dome
      const schillerDist = Math.hypot((lx + 2.4) / 5.2, (ly - 4.0) / 6.8);
      for (let lz = 1; lz <= zMax; lz += 1) {
        const [wx, wy, wz] = toWorld(lx, ly, lz);
        const isSurface = lz >= zMax - 1;
        if (isSurface && schillerDist < 0.62) {
          const gCol = schillerDist < 0.28 ? PAL.glowCore : schillerDist < 0.48 ? PAL.glowSilver : PAL.glowIce;
          setV(g, wx, wy, wz, gCol, MAT_GLOW);
        } else if (lz === 1 && r2 > 0.72) {
          // Soft silvery-indigo inner rim halo glowing beneath the bezel edge
          setV(g, wx, wy, wz, PAL.glowIndigo, MAT_GLOW);
        } else {
          let mCol = PAL.moonMilky;
          if (r2 > 0.72) {
            mCol = PAL.moonEdge;
          } else if (schillerDist < 0.95) {
            mCol = PAL.moonPale;
          } else if (ly < -3) {
            mCol = PAL.moonMid;
          }
          setV(g, wx, wy, wz, mCol, MAT_CRYSTAL);
        }
      }
    }
  }

  // 4. Hammered-mithril crescent moon crown & glowing star-pearl atop the pendant
  const crownCenterY = 22.8;
  for (let a = -2.25; a <= 2.25; a += 0.14) {
    // Upward-opening crescent arc
    const cxLocal = Math.sin(a) * 6.4;
    const cyLocal = crownCenterY - Math.cos(a) * 4.8;
    const thickness = 1.45 * Math.cos(a * 0.62);
    const [wx, wy, wz] = toWorld(cxLocal, cyLocal, 1.5);
    stampEllipsoid(
      g,
      wx,
      wy,
      wz,
      Math.max(0.65, thickness),
      Math.max(0.65, thickness),
      1.2,
      Math.abs(a) < 0.8 ? PAL.silverMirror : PAL.silverBright,
      MAT_FORGED
    );
  }
  // Luminous star-pearl nestled cleanly inside the crescent moon horns
  const [px, py, pz] = toWorld(0, crownCenterY + 0.6, 1.8);
  stampEllipsoid(g, px, py, pz, 1.8, 1.8, 1.8, PAL.glowCore, MAT_GLOW);
  // Thin silver star-setting stem anchoring the star-pearl to the crescent belly
  strand(
    g,
    [toWorld(0, crownCenterY - 4.2, 1.5), [px, py, pz]],
    PAL.silverBright,
    0.55,
    MAT_FORGED
  );

  // 5. Stylized carved-silver scroll-vine filigree tendrils curling along both frame flanks
  for (const side of [-1, 1]) {
    // Upper curled vine scroll embracing the shoulder of the oval bezel
    strand(
      g,
      [
        toWorld(side * 12.2, 11.5, 2.2),
        toWorld(side * 15.8, 13.5, 2.4),
        toWorld(side * 16.5, 9.0, 2.2),
        toWorld(side * 14.5, 4.5, 2.4),
        toWorld(side * 12.0, 6.2, 2.5),
      ],
      PAL.silverBright,
      0.65,
      MAT_FORGED
    );
    // Lower curled vine scroll wrapping the bottom cheek of the oval bezel
    strand(
      g,
      [
        toWorld(side * 12.6, -7.0, 2.2),
        toWorld(side * 16.0, -10.0, 2.4),
        toWorld(side * 13.5, -14.8, 2.2),
        toWorld(side * 8.2, -16.8, 2.2),
      ],
      PAL.silverMid,
      0.65,
      MAT_FORGED
    );

    // Fine sculpted silver filigree leaf-scroll buds & micro-pearls along the rim (LOD0 only)
    if (!isLod1) {
      const buds = [
        [side * 16.4, 11.2, 2.8],
        [side * 15.4, -2.0, 2.8],
        [side * 15.8, -11.5, 2.8],
        [side * 10.5, -17.4, 2.6],
      ];
      for (let b = 0; b < buds.length; b += 1) {
        const [bx, by, bz] = toWorld(buds[b][0], buds[b][1], buds[b][2]);
        setV(g, bx, by, bz, b % 2 === 0 ? PAL.silverMirror : PAL.glowIce, b % 2 === 0 ? MAT_FORGED : MAT_GLOW);
      }
    }
  }

  // Bottom teardrop silver finial hanging from the lower tip of the mirror frame
  const [fx0, fy0, fz0] = toWorld(0, -18.8, 1.2);
  const [fx1, fy1, fz1] = toWorld(0, -21.2, 1.5);
  strand(g, [[fx0, fy0, fz0], [fx1, fy1, fz1]], PAL.silverBright, 0.9, MAT_FORGED);
  setV(g, fx1, fy1, fz1 + 1, PAL.glowSilver, MAT_GLOW);

  // 6. Fine draped silver necklace chain looping from the crown bail down onto the velvet cushion
  for (const side of [-1, 1]) {
    const chainPts = [
      toWorld(side * 4.5, crownCenterY - 2.0, 0.5),
      toWorld(side * 13.5, 16.0, -1.5),
      [CX + side * 17.0, 26.0, CZ - 1.0],
      [CX + side * 15.8, 14.0, CZ + 3.5],
      [CX + side * 12.2, 8.5, CZ + 8.5],
      [CX + side * 6.5, 6.2, CZ + 11.8],
      [CX + side * 11.0, 5.2, CZ + 13.2],
    ];
    strand(g, chainPts, PAL.silverBright, 0, MAT_FORGED);

    // Individual gleaming silver chain link beads along the draped coil (LOD0 only)
    if (!isLod1) {
      for (let i = 1; i < chainPts.length; i += 1) {
        const [cx1, cy1, cz1] = chainPts[i];
        setV(g, cx1, cy1 + 1, cz1, PAL.silverMirror, MAT_FORGED);
        setV(g, cx1 + side, cy1, cz1, PAL.silverDeep, MAT_FORGED);
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx || {};
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['fabric'];
  g._matIndexByKey = new Map([['fabric', 1]]);

  const silverPaint = paint('metal', PAL.silverMid);
  const velvetPaint = paint('silk', PAL.velvetMid);

  buildSilverTrayAndVelvetCushion(g, silverPaint, velvetPaint, isLod1);
  buildMoonstonePendantAndChain(g, silverPaint, isLod1);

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
