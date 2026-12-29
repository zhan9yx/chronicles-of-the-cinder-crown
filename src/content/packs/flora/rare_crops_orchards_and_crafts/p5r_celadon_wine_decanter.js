/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/p5r_celadon_wine_decanter.js
 * Phase 5 Wave P5A26 - c9_har_celadon_wine_decanter (青瓷刻花醒酒执壶 / Celadon Wine Decanter).
 * Hard-surface micro-voxel artisan ceramic set sculpted at VS = 0.006m:
 * sky-blue ice-crackle melon-lobed celadon wine ewer with carved lotus-petal shoulder relief,
 * slender hollow neck, sweeping S-curved spout, arched ribbon handle, openwork gilt-gold filigree
 * lid (windows and hollows carved via g.clear(), metallic_forged), paired with a hollowed matching
 * small celadon tasting cup on a carved rosewood scroll-foot stand grounded firmly at y = 0.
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

export const entryId = 'c9_har_celadon_wine_decanter';
export const id = entryId;

const VS = 0.006;
const DIM_X = 68;
const DIM_Y = 64;
const DIM_Z = 48;

const EWER_X = 26;
const CUP_X = 50;
const CZ = 24;

const SIZE_M = Object.freeze([0.36, 0.36, 0.22]);

export const spec = Object.freeze({
  id: entryId,
  name: '青瓷刻花醒酒执壶',
  nameEn: 'Celadon Wine Decanter',
  category: 'small_prop',
  subCategory: 'artisan_ceramic_vessel',
  voxelSizeMeters: VS,
  sizeM: SIZE_M,
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['artisan_craft', 'celadon_ceramic', 'wine_decanter', 'tableware', 'small_prop']),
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
  category: 'artisan_craft',
  subcategory: 'celadon_wine_decanter',
  functionalSlotType: 'tabletop_vessel_set',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_celadon_decanter_pour',
      kind: 'use',
      role: 'pour_celadon_wine',
      actionId: 'pour_wine_cup',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.48 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0.18, z: 0.16 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.54 }),
        yawRad: Math.PI,
      }),
    }),
  ]),
});

const MAT_SOLID = 'timber';
const MAT_GLAZE = 'glaze';
const MAT_FORGED = 'brass';

const PAL = Object.freeze({
  // Carved dark-red rosewood stand
  rosewoodDeep: 0x2b0e0b,
  rosewoodMid: 0x4f1c16,
  rosewoodWarm: 0x732d23,
  rosewoodSheen: 0x913f31,

  // Unglazed stoneware foot-ring clay
  clayFoot: 0xa69b8a,

  // Sky-blue celadon porcelain & ice-crackle glaze
  celadonShadow: 0x4b7d75,
  celadonMid: 0x77b3a8,
  celadonSky: 0x97cfc4,
  celadonMist: 0xbce3db,
  celadonLotus: 0xd9f2ec,
  crackleSilver: 0x5c6e6a,
  crackleGold: 0x8f7c58,

  // Openwork gilt-gold filigree lid, collars & rim trim (metallic_forged)
  bronzeDeep: 0x573b18,
  goldMid: 0xc79538,
  goldBright: 0xebb94f,
  goldSpec: 0xffe494,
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

/**
 * 1. Carved rosewood scroll-foot stand (y = 0..7) with hollowed apron arches (g.clear())
 * and recessed circular seats for both the decanter and small celadon cup.
 */
function buildCarvedRosewoodStand(g, isLod1, rosewoodPaint, goldPaint) {
  const xMin = 12;
  const xMax = 59;
  const zMin = 11;
  const zMax = 37;

  // Main rounded-rectangle carved rosewood platform & skirt (y = 0..7)
  for (let y = 0; y <= 7; y += 1) {
    const inset = y === 7 ? 1 : y <= 1 ? 0 : y <= 4 ? 1 : 0;
    for (let z = zMin + inset; z <= zMax - inset; z += 1) {
      for (let x = xMin + inset; x <= xMax - inset; x += 1) {
        // Chamfer all 4 corners gracefully
        const dxEdge = Math.min(x - (xMin + inset), (xMax - inset) - x);
        const dzEdge = Math.min(z - (zMin + inset), (zMax - inset) - z);
        if (dxEdge + dzEdge < 4) continue;

        const isOuterRim = dxEdge === 0 || dzEdge === 0 || dxEdge + dzEdge === 4;
        const isTopLip = y === 7 && isOuterRim;
        const isSeatRing =
          y === 7 &&
          (Math.abs(Math.hypot(x - EWER_X, z - CZ) - 9.5) < 0.75 ||
            Math.abs(Math.hypot(x - CUP_X, z - CZ) - 5.2) < 0.75);

        if (isSeatRing) {
          setV(g, x, y, z, goldPaint(x, y, z), MAT_FORGED);
        } else if (isTopLip) {
          setV(g, x, y, z, PAL.rosewoodSheen, MAT_SOLID);
        } else {
          setV(g, x, y, z, y === 0 ? PAL.rosewoodDeep : rosewoodPaint(x, y, z), MAT_SOLID);
        }
      }
    }
  }

  // Carve genuine hollowed Chinese-scroll apron arches beneath all 4 sides via g.clear() (leaving 4 corner feet at y = 0)
  for (let y = 0; y <= 4; y += 1) {
    // Front & back long arches along X
    const archSpanX = 16 - y * 2;
    for (let x = 35 - archSpanX; x <= 35 + archSpanX; x += 1) {
      for (let z = zMin; z <= zMax; z += 1) {
        clearV(g, x, y, z);
      }
    }
    // Left & right side arches along Z
    const archSpanZ = 6 - y;
    for (let z = CZ - archSpanZ; z <= CZ + archSpanZ; z += 1) {
      for (let x = xMin; x <= xMax; x += 1) {
        clearV(g, x, y, z);
      }
    }
  }

  // Carved gilt-bronze lotus-bead corner inlays along the rosewood apron (LOD0 micro-detail)
  if (!isLod1) {
    for (const bx of [15, 56]) {
      for (const bz of [14, 34]) {
        setV(g, bx, 5, bz, PAL.goldBright, MAT_FORGED);
      }
    }
  }
}

/**
 * 2. Sky-blue ice-crackle melon-lobed celadon decanter with lotus-petal shoulder relief,
 * hollow neck, S-curved spout, arched ribbon handle, and openwork gilt-gold filigree lid.
 */
function buildCeladonDecanter(g, isLod1, celadonPaint, goldPaint) {
  // Decanter radial profile from stoneware foot (y=7) -> melon belly (y=19) -> lotus shoulder (y=30) -> slender neck (y=48)
  function ewerRadius(y) {
    if (y <= 9) return 7.4 + (y - 7) * 0.45;
    if (y <= 21) {
      const u = (y - 9) / 12;
      return 8.3 + Math.sin(u * Math.PI * 0.62) * 3.1;
    }
    if (y <= 35) {
      const u = (y - 21) / 14;
      return 11.2 * (1 - u * 0.65) + Math.sin(u * Math.PI) * 0.9;
    }
    if (y <= 45) {
      const u = (y - 35) / 10;
      return 3.9 - Math.sin(u * Math.PI) * 0.35;
    }
    // Gently flared mouth lip (y = 46..48)
    return 3.9 + (y - 45) * 0.35;
  }

  // Sculpt the melon-lobed celadon body, lotus-petal shoulder, and slender neck (y = 7..48)
  for (let y = 7; y <= 48; y += 1) {
    const baseR = ewerRadius(y);
    const span = Math.ceil(baseR + 2);
    const isMelonZone = y >= 11 && y <= 31;
    const isLotusShoulder = y >= 26 && y <= 34;

    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);

        // 10-lobe melon fluting across the belly
        const melonMod = isMelonZone ? 1 + 0.055 * Math.cos(ang * 10) : 1.0;
        // 8-petal carved lotus relief around the tapered shoulder
        const lotusWave = isLotusShoulder ? Math.abs(Math.cos(ang * 4)) : 0;
        const lotusMod = isLotusShoulder ? 1 + 0.065 * lotusWave * Math.sin(((y - 26) / 8) * Math.PI) : 1.0;

        const rOuter = baseR * melonMod * lotusMod;
        if (d > rOuter) continue;

        const px = EWER_X + dx;
        const pz = CZ + dz;
        const isSurface = d > rOuter - 1.25;

        if (y === 7 || y === 8) {
          // Unglazed warm stoneware foot-ring seating cleanly on the rosewood stand
          setV(g, px, y, pz, y === 7 ? PAL.clayFoot : PAL.celadonShadow, y === 7 ? MAT_SOLID : MAT_GLAZE);
        } else if (y === 35 || y === 48) {
          // Forged gilt-gold neck & mouth-rim accent bands
          setV(g, px, y, pz, isSurface ? goldPaint(px, y, pz) : PAL.celadonSky, isSurface ? MAT_FORGED : MAT_GLAZE);
        } else if (isSurface) {
          // Ice-crackle crazing network (冰裂纹) across the sky-blue celadon glaze
          const crackleA = Math.abs(Math.sin(dx * 0.55 + y * 0.42 + Math.cos(dz * 0.4) * 1.4));
          const crackleB = Math.abs(Math.sin(dz * 0.52 - y * 0.37 + Math.sin(dx * 0.35) * 1.3));
          const isCrackle = !isLod1 && (crackleA < 0.08 || crackleB < 0.075);

          if (isCrackle) {
            setV(g, px, y, pz, crackleA < 0.04 ? PAL.crackleGold : PAL.crackleSilver, MAT_GLAZE);
          } else if (isLotusShoulder && lotusWave > 0.72) {
            setV(g, px, y, pz, PAL.celadonLotus, MAT_GLAZE);
          } else if (isMelonZone && Math.cos(ang * 10) < -0.75) {
            setV(g, px, y, pz, PAL.celadonShadow, MAT_GLAZE);
          } else if (y >= 36) {
            setV(g, px, y, pz, PAL.celadonMist, MAT_GLAZE);
          } else {
            setV(g, px, y, pz, celadonPaint(px, y, pz), MAT_GLAZE);
          }
        } else {
          setV(g, px, y, pz, PAL.celadonShadow, MAT_GLAZE);
        }
      }
    }
  }

  // Hollow out the slender decanter neck & upper throat via g.clear() (y = 32..48)
  for (let y = 32; y <= 48; y += 1) {
    const rHole = y >= 45 ? 2.4 : 2.1;
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (Math.hypot(dx, dz) <= rHole) {
          clearV(g, EWER_X + dx, y, CZ + dz);
        }
      }
    }
  }

  // Sweeping S-curved celadon pouring spout on the -X side (x = 16 -> 6, y = 20 -> 45)
  const spoutSteps = 34;
  for (let i = 0; i <= spoutSteps; i += 1) {
    const u = i / spoutSteps;
    const sx = EWER_X - 9.2 - u * 10.2 - Math.sin(u * Math.PI) * 2.4;
    const sy = 19.5 + u * 25.5 - Math.sin(u * Math.PI) * 2.2;
    const r = Math.max(1.25, 2.55 * (1 - u * 0.48));
    const span = Math.ceil(r);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dy = -span; dy <= span; dy += 1) {
        for (let dx = -span; dx <= span; dx += 1) {
          if (Math.hypot(dx, dy, dz) > r) continue;
          const isTipGold = u > 0.92;
          setV(g, sx + dx, sy + dy, CZ + dz, isTipGold ? PAL.goldBright : celadonPaint(sx + dx, sy + dy, CZ + dz), isTipGold ? MAT_FORGED : MAT_GLAZE);
        }
      }
    }
  }
  // Hollow out the spout tip orifice via g.clear()
  clearV(g, EWER_X - 19, 45, CZ);
  clearV(g, EWER_X - 18, 44, CZ);

  // Ornate forged gilt-gold scroll strut bridging the upper spout to the slender neck
  strand(
    g,
    [
      [EWER_X - 15, 39, CZ],
      [EWER_X - 10, 41, CZ],
      [EWER_X - 4, 40, CZ],
    ],
    goldPaint,
    0.75,
    MAT_FORGED,
  );

  // Graceful arched celadon ribbon handle on the +X side (x = 34 -> 42, y = 21 -> 44)
  strand(
    g,
    [
      [EWER_X + 4, 43, CZ],
      [EWER_X + 11, 45, CZ],
      [EWER_X + 15, 40, CZ],
      [EWER_X + 16, 31, CZ],
      [EWER_X + 13, 23, CZ],
      [EWER_X + 9, 19, CZ],
    ],
    celadonPaint,
    1.35,
    MAT_GLAZE,
  );
  // Gilt-gold handle clasp collars where the handle meets the neck and belly
  setV(g, EWER_X + 5, 43, CZ + 1, PAL.goldBright, MAT_FORGED);
  setV(g, EWER_X + 5, 43, CZ - 1, PAL.goldBright, MAT_FORGED);
  setV(g, EWER_X + 10, 20, CZ + 1, PAL.goldBright, MAT_FORGED);
  setV(g, EWER_X + 10, 20, CZ - 1, PAL.goldBright, MAT_FORGED);

  // Openwork domed gilt-gold filigree lid seated at y = 48..55 with lotus-bud finial (y = 55..59)
  for (let y = 48; y <= 55; y += 1) {
    const u = (y - 48) / 7;
    const r = Math.max(1.2, 4.9 * Math.cos(u * Math.PI * 0.45));
    const span = Math.ceil(r + 1);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        const isShell = d > r - 1.2 || y >= 54;
        if (!isShell && y >= 49 && y <= 53) {
          clearV(g, EWER_X + dx, y, CZ + dz);
          continue;
        }
        setV(g, EWER_X + dx, y, CZ + dz, y === 55 ? PAL.goldSpec : goldPaint(EWER_X + dx, y, CZ + dz), MAT_FORGED);
      }
    }
  }

  // Carve 4 genuine openwork filigree apertures around the gilt-gold lid dome via g.clear()
  for (let y = 50; y <= 52; y += 1) {
    for (const [ux, uz] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      for (let rad = 2; rad <= 5; rad += 1) {
        clearV(g, EWER_X + ux * rad, y, CZ + uz * rad);
      }
    }
  }

  // Sculpted lotus-bud gilt-gold & celadon lid finial (y = 55..59)
  strand(
    g,
    [
      [EWER_X, 55, CZ],
      [EWER_X, 59, CZ],
    ],
    PAL.goldBright,
    1.05,
    MAT_FORGED,
  );
  setV(g, EWER_X, 59, CZ, PAL.goldSpec, MAT_FORGED);
  if (!isLod1) {
    setV(g, EWER_X, 57, CZ + 1, PAL.celadonLotus, MAT_GLAZE);
    setV(g, EWER_X, 57, CZ - 1, PAL.celadonLotus, MAT_GLAZE);
  }
}

/**
 * 3. Matching small hollowed sky-blue celadon wine cup resting on the right seat of the stand (y = 7..20).
 */
function buildMatchingCeladonCup(g, isLod1, celadonPaint, goldPaint) {
  for (let y = 7; y <= 20; y += 1) {
    const u = (y - 7) / 13;
    const r = y <= 8 ? 3.4 : 3.6 + Math.pow(u, 0.72) * 3.2;
    const span = Math.ceil(r + 1);

    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const petalMod = y >= 10 && y <= 17 ? 1 + 0.05 * Math.cos(ang * 8) : 1.0;
        const rOuter = r * petalMod;
        if (d > rOuter) continue;

        const px = CUP_X + dx;
        const pz = CZ + dz;
        if (y === 7) {
          setV(g, px, y, pz, PAL.clayFoot, MAT_SOLID);
        } else if (y === 20 && d > rOuter - 1.1) {
          setV(g, px, y, pz, goldPaint(px, y, pz), MAT_FORGED);
        } else {
          const isCrackle = !isLod1 && y >= 10 && d > rOuter - 1.1 && ((dx * 3 + y * 2 + dz) % 9 === 0);
          setV(g, px, y, pz, isCrackle ? PAL.crackleSilver : celadonPaint(px, y, pz), MAT_GLAZE);
        }
      }
    }
  }

  // Hollow out the interior drinking bowl of the small celadon cup via g.clear() (y = 10..20)
  for (let y = 10; y <= 20; y += 1) {
    const u = (y - 10) / 10;
    const rIn = 2.2 + Math.pow(u, 0.75) * 3.2;
    const span = Math.ceil(rIn);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (Math.hypot(dx, dz) <= rIn) {
          clearV(g, CUP_X + dx, y, CZ + dz);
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
  g.materialKeys = ['glaze'];
  g._matIndexByKey = new Map([['glaze', 1]]);

  const rosewoodPaint = paint('timber', PAL.rosewoodMid);
  const celadonPaint = paint('glaze', PAL.celadonSky);
  const goldPaint = paint('metal', PAL.goldMid);

  buildCarvedRosewoodStand(g, isLod1, rosewoodPaint, goldPaint);
  buildCeladonDecanter(g, isLod1, celadonPaint, goldPaint);
  buildMatchingCeladonCup(g, isLod1, celadonPaint, goldPaint);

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
