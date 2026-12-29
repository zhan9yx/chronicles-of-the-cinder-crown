/**
 * @file src/content/packs/wardrobe/signature_relics_and_garments/p5r_amber_beetle_band.js
 * Phase 5 Wave P5A27 - c9_sig_relic_amber_beetle_band (琥珀圣甲虫金戒 / Amber Beetle Band).
 * Hard-surface micro-voxel signature heirloom relic sculpted at VS = 0.005m:
 * an octagonal ebony-and-bronze display box with a tufted crimson-velvet cushion grounded firmly
 * on y = 0, cradling an angled wide forged-gold signet band (hollow finger opening and base arches
 * carved via g.clear(), forged_metal) engraved with wheat-ear and geometric inscriptions, and
 * crowned by a high-domed translucent honey-amber cabochon (glass) encasing a
 * micro-sculpted golden scarab beetle with subtle solar-gold luminescence (emissive_rune).
 * Zero fluid, cloth, or vegetation features.
 */

import {
  MASTER,
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

export const entryId = 'c9_sig_relic_amber_beetle_band';
export const id = entryId;

const VS = 0.005;
const DIM_X = 60;
const DIM_Y = 56;
const DIM_Z = 60;

const CX = 30;
const CZ = 30;

const SIZE_M = Object.freeze([0.24, 0.26, 0.24]);

export const spec = Object.freeze({
  id: entryId,
  name: '琥珀圣甲虫金戒',
  nameEn: 'Amber Beetle Band',
  category: 'small_prop',
  subCategory: 'signature_relic_jewelry',
  voxelSizeMeters: VS,
  sizeM: SIZE_M,
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['signature_relic', 'jewelry', 'amber_beetle_band', 'relic', 'small_prop']),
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
  subcategory: 'amber_beetle_band',
  functionalSlotType: 'relic_display_case',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_amber_beetle_band_inspect',
      kind: 'inspect',
      role: 'inspect_signature_relic',
      actionId: 'equip_or_inspect_relic',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.44 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0.14, z: 0.14 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.5 }),
        yawRad: Math.PI,
      }),
    }),
  ]),
});

const MAT_SOLID = 'timber';
const MAT_FORGED = 'brass';
const MAT_CRYSTAL = 'glass';
const MAT_EMISSIVE = 'emissive_rune';

const PAL = Object.freeze({
  // Carved dark ebony display box
  ebonyDeep: 0x141218,
  ebonyMid: 0x221e28,
  ebonyWarm: 0x332c3b,

  // Royal crimson-burgundy velvet cushion
  velvetDeep: 0x4a0d1a,
  velvetMid: 0x73172b,
  velvetBright: 0x99233c,
  velvetSheen: 0xb8354f,

  // Forged antique bronze & imperial gold signet ring (forged_metal)
  bronzeDeep: 0x4a3217,
  bronzeMid: 0x7d5626,
  goldAntique: 0xa67824,
  goldMid: 0xd4a038,
  goldBright: 0xf2c657,
  goldSpec: 0xffe89e,

  // High-domed translucent honey-amber cabochon (glass)
  amberCognac: 0xb45309,
  amberHoney: 0xd97706,
  amberGold: 0xf59e0b,
  amberLight: 0xfcd34d,

  // Solar-gold scarab inner glint & geometric rune accents (emissive_rune)
  solarWarm: 0xf59e0b,
  solarBright: 0xfde047,
  solarCore: 0xfef9c3,
});

function setV(g, x, y, z, colorHex, mat = MAT_SOLID) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, colorHex, mat);
}

function clearV(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.clear(ix, iy, iz);
}

function octDist(dx, dz) {
  return Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.7071);
}

/**
 * 1. Grounded octagonal ebony-and-bronze presentation box with tufted crimson velvet cushion (y = 0..17).
 */
function buildEbonyVelvetBox(g, isLod1, ebonyPaint, velvetPaint, bronzePaint, goldPaint) {
  // Stepped octagonal ebony box grounded firmly at y = 0..13
  for (let y = 0; y <= 13; y += 1) {
    const r = y <= 2 ? 22.0 : y <= 4 ? 20.4 : y <= 11 ? 19.6 : 20.6;
    const span = Math.ceil(r + 1);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const od = octDist(dx, dz);
        if (od > r) continue;
        const px = CX + dx;
        const pz = CZ + dz;

        const isGoldMolding = (y === 3 || y === 12 || y === 13) && od > r - 1.4;
        const isBronzeFoot = y <= 2 && od > r - 1.5;
        const isCornerClasp = Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1 && od > r - 1.8 && y <= 12;

        if (isGoldMolding) {
          setV(g, px, y, pz, y === 13 ? PAL.goldBright : goldPaint(px, y, pz), MAT_FORGED);
        } else if (isBronzeFoot || isCornerClasp) {
          setV(g, px, y, pz, bronzePaint(px, y, pz), MAT_FORGED);
        } else {
          setV(g, px, y, pz, y === 0 ? PAL.ebonyDeep : ebonyPaint(px, y, pz), MAT_SOLID);
        }
      }
    }
  }

  // Hollow subtle underside relief arches along cardinal axes via g.clear() (leaving 4 sturdy octagonal corner feet at y = 0)
  for (let y = 0; y <= 2; y += 1) {
    const hw = 7 - y * 2;
    for (let t = -22; t <= 22; t += 1) {
      for (let w = -hw; w <= hw; w += 1) {
        clearV(g, CX + w, y, CZ + t);
        clearV(g, CX + t, y, CZ + w);
      }
    }
  }

  // Hollow the recessed octagonal velvet well inside the top of the box via g.clear() (y = 10..13)
  for (let y = 10; y <= 13; y += 1) {
    for (let dz = -17; dz <= 17; dz += 1) {
      for (let dx = -17; dx <= 17; dx += 1) {
        if (octDist(dx, dz) <= 16.5) {
          clearV(g, CX + dx, y, CZ + dz);
        }
      }
    }
  }

  // Plump domed royal crimson-velvet cushion seated inside the octagonal well (y = 10..17)
  for (let dz = -16; dz <= 16; dz += 1) {
    for (let dx = -16; dx <= 16; dx += 1) {
      const od = octDist(dx, dz);
      if (od > 16.2) continue;
      const dome = Math.cos((od / 16.5) * Math.PI * 0.48);
      const topY = Math.round(11.5 + dome * 5.2);
      for (let y = 10; y <= topY; y += 1) {
        const isSeam = y === topY && Math.abs(dz) <= 1 && Math.abs(dx) <= 11;
        const px = CX + dx;
        const pz = CZ + dz;
        setV(g, px, y, pz, isSeam ? PAL.velvetDeep : velvetPaint(px, y, pz), 'silk');
      }
    }
  }

  // Front forged-gold clasp escutcheon on the +Z face of the ebony box
  for (let y = 6; y <= 11; y += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const isGem = Math.abs(dx) <= 1 && y >= 8 && y <= 9;
      setV(g, CX + dx, y, CZ + 20, isGem ? PAL.solarBright : goldPaint(CX + dx, y, CZ + 20), isGem ? MAT_EMISSIVE : MAT_FORGED);
    }
  }
  if (!isLod1) {
    // Corner gilt studs along the upper box bezel
    for (const sx of [-14, 14]) {
      for (const sz of [-14, 14]) {
        setV(g, CX + sx, 14, CZ + sz, PAL.goldSpec, MAT_FORGED);
      }
    }
  }
}

/**
 * 2. Tilted wide forged-gold signet ring band with wheat-ear & geometric engravings,
 * genuinely hollowed circular finger aperture (g.clear()), clawed bezel gallery,
 * high-domed translucent honey-amber cabochon, and embedded micro-sculpted golden scarab beetle.
 */
function buildAmberScarabRing(g, isLod1, goldPaint, bronzePaint) {
  // Ring center & forward display tilt (pitching top bezel slightly toward +Z for dramatic presentation)
  const ringCy = 27.5;
  const ringCz = CZ - 1.5;
  const tiltRad = 0.36; // ~20.6 degrees forward tilt around X axis
  const cosT = Math.cos(tiltRad);
  const sinT = Math.sin(tiltRad);

  // Local ring coords (lx, ly, lz) -> world (wx, wy, wz)
  // Ring hoop lies in the local XY plane; band thickness/width extends along local Z.
  const toWorld = (lx, ly, lz) => [
    CX + lx,
    ringCy + ly * cosT - lz * sinT,
    ringCz + ly * sinT + lz * cosT,
  ];

  // 1. Wide forged-gold signet hoop (outer radius 14.5..16.2, inner radius 10.6, width flares at top signet shoulders)
  const rInner = 10.6;
  for (let lz = -7; lz <= 7; lz += 1) {
    for (let ly = -17; ly <= 17; ly += 1) {
      for (let lx = -17; lx <= 17; lx += 1) {
        const r = Math.hypot(lx, ly);
        // Signet shoulder flare: widest & thickest near top (ly > 0) where the bezel sits
        const topFactor = Math.max(0, ly / 16.0);
        const rOut = 14.2 + topFactor * 2.2;
        const halfWidth = 3.2 + topFactor * 3.1;
        if (r < rInner || r > rOut || Math.abs(lz) > halfWidth) continue;

        // Soft chamfer on the outer hoop edges
        const edgeDist = Math.min(rOut - r, halfWidth - Math.abs(lz));
        if (edgeDist < 0.45 && Math.abs(lz) > halfWidth - 0.9 && r > rOut - 0.9) continue;

        const [wx, wy, wz] = toWorld(lx, ly, lz);
        if (wy < 11) continue;

        const ang = Math.atan2(ly, lx);
        const isOuterSurf = r > rOut - 1.15;
        const isEdgeBead = Math.abs(Math.abs(lz) - halfWidth) < 1.0 && isOuterSurf;
        // Engraved herringbone wheat-ear chevron pattern along both shoulders (|lx| > 5, ly > -4)
        const wheatWave = Math.sin(ang * 14 + Math.abs(lz) * 1.15);
        const isWheatCarve = !isLod1 && isOuterSurf && !isEdgeBead && Math.abs(lx) > 5 && ly > -5 && wheatWave > 0.72;
        // Recessed geometric solar-gold inscription ticks along the mid-band
        const isRuneTick = isOuterSurf && Math.abs(lz) <= 1 && Math.abs(lx) > 9 && (Math.round(ang * 10) % 3 === 0);

        if (isRuneTick) {
          setV(g, wx, wy, wz, PAL.solarWarm, MAT_EMISSIVE);
        } else if (isEdgeBead) {
          setV(g, wx, wy, wz, PAL.goldSpec, MAT_FORGED);
        } else if (isWheatCarve) {
          setV(g, wx, wy, wz, PAL.goldAntique, MAT_FORGED);
        } else if (r < rInner + 1.0) {
          setV(g, wx, wy, wz, PAL.goldBright, MAT_FORGED);
        } else {
          setV(g, wx, wy, wz, goldPaint(wx, wy, wz), MAT_FORGED);
        }
      }
    }
  }

  // Explicitly clear the circular finger opening inside the ring hoop via g.clear() so it is genuinely hollow!
  for (let lz = -7; lz <= 7; lz += 1) {
    for (let ly = -10; ly <= 10; ly += 1) {
      for (let lx = -10; lx <= 10; lx += 1) {
        if (Math.hypot(lx, ly) <= rInner - 0.6) {
          const [wx, wy, wz] = toWorld(lx, ly, lz);
          if (wy >= 16.5) {
            clearV(g, wx, wy, wz);
          }
        }
      }
    }
  }

  // 2. Sculpted oval forged-gold signet bezel collar & 8 curved gripping prongs atop the ring (local ly = 14..18)
  const bezelBaseY = 14.5;
  for (let dy = 0; dy <= 3; dy += 1) {
    const rx = 8.4 + dy * 0.25;
    const rz = 6.8 + dy * 0.2;
    for (let lz = -8; lz <= 8; lz += 1) {
      for (let lx = -9; lx <= 9; lx += 1) {
        const d = Math.hypot(lx / rx, lz / rz);
        if (d > 1.0) continue;
        const [wx, wy, wz] = toWorld(lx, bezelBaseY + dy, lz);
        if (d > 0.80 || dy === 0) {
          const col = dy === 3 ? PAL.goldSpec : dy === 0 ? bronzePaint(wx, wy, wz) : goldPaint(wx, wy, wz);
          setV(g, wx, wy, wz, col, MAT_FORGED);
        }
      }
    }
  }

  // 8 curved gold bezel claws embracing the high-domed amber cabochon
  for (let k = 0; k < 8; k += 1) {
    const a = (k / 8) * Math.PI * 2;
    const p0 = toWorld(Math.cos(a) * 8.4, bezelBaseY + 2, Math.sin(a) * 6.8);
    const p1 = toWorld(Math.cos(a) * 8.8, bezelBaseY + 5.2, Math.sin(a) * 7.1);
    const p2 = toWorld(Math.cos(a) * 7.2, bezelBaseY + 7.2, Math.sin(a) * 5.8);
    strand(g, [p0, p1, p2], PAL.goldBright, 0.7, MAT_FORGED);
  }

  // 3. High-domed translucent honey-amber cabochon gemstone (glass)
  // encasing a micro-sculpted golden scarab beetle (forged_metal + emissive_rune)!
  const domeBaseY = bezelBaseY + 2.2;
  const rxDome = 7.9;
  const rzDome = 6.4;
  const ryDome = 7.8;

  for (let dy = 0; dy <= 8; dy += 1) {
    for (let lz = -7; lz <= 7; lz += 1) {
      for (let lx = -8; lx <= 8; lx += 1) {
        const nx = lx / rxDome;
        const nz = lz / rzDome;
        const ny = dy / ryDome;
        const d2 = nx * nx + ny * ny + nz * nz;
        if (d2 > 1.0) continue;

        const [wx, wy, wz] = toWorld(lx, domeBaseY + dy, lz);

        // Micro-sculpted golden scarab beetle embedded cleanly inside the honey-amber dome (dy = 1..5)
        const inScarabBody = dy >= 1 && dy <= 4 && (lx / 4.2) ** 2 + (lz / 2.9) ** 2 <= 1.0;
        const inScarabHead = dy >= 1 && dy <= 3 && ((lx - 4.4) / 1.8) ** 2 + (lz / 1.6) ** 2 <= 1.0;
        const inScarabLegs =
          !isLod1 &&
          dy === 2 &&
          Math.abs(lz) >= 2.6 &&
          Math.abs(lz) <= 4.6 &&
          (Math.abs(lx + 2) <= 0.6 || Math.abs(lx) <= 0.6 || Math.abs(lx - 2) <= 0.6);

        if (inScarabBody || inScarabHead) {
          const isElytraSeam = inScarabBody && Math.abs(lz) < 0.6 && lx < 1.5 && dy >= 3;
          const isPronotumArc = inScarabBody && Math.abs(lx - 1.6) < 0.7 && dy >= 3;
          if (isElytraSeam || isPronotumArc) {
            setV(g, wx, wy, wz, PAL.solarCore, MAT_EMISSIVE);
          } else {
            setV(g, wx, wy, wz, dy >= 3 ? PAL.goldSpec : PAL.goldMid, MAT_FORGED);
          }
        } else if (inScarabLegs) {
          setV(g, wx, wy, wz, PAL.goldBright, MAT_FORGED);
        } else {
          // Layered translucent honey-amber gemstone dome
          let aCol = PAL.amberHoney;
          if (dy >= 6) aCol = PAL.amberLight;
          else if (dy >= 4) aCol = PAL.amberGold;
          else if (d2 > 0.75) aCol = PAL.amberCognac;
          setV(g, wx, wy, wz, aCol, MAT_CRYSTAL);
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx || {};
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const ebonyPaint = paint('timber', PAL.ebonyMid);
  const velvetPaint = paint('silk', PAL.velvetMid);
  const bronzePaint = paint('metal', PAL.bronzeMid);
  const goldPaint = paint('metal', PAL.goldMid);

  buildEbonyVelvetBox(g, isLod1, ebonyPaint, velvetPaint, bronzePaint, goldPaint);
  buildAmberScarabRing(g, isLod1, goldPaint, bronzePaint);

  g.pruneFloatingVoxels({ policy: 'ground' });
  typeof ctx.inspectGrid === "function" && ctx.inspectGrid(g, 'root');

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
