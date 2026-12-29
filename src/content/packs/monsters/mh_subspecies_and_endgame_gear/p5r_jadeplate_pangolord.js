/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/p5r_jadeplate_pangolord.js
 * Phase 5 Wave P5A19 - c8_end_part_jadeplate_pangolord (玉甲穿山王碧玉重鳞盾素材 / Jadeplate Pangolord Part).
 * Hard-surface micro-voxel endgame monster material trophy sculpted at VS = 0.008m:
 * imbricated arched tiers of heavy imperial-jade carapace shield scales grounded firmly on y = 0,
 * each sculpted with bevelled gilt-gold filigree rims (metallic_forged), raised central keel
 * spines, inlaid glowing jade spirit rune channels (emissive_rune), hollowed rear carapace
 * arch and forged-gold retaining buckle rings (carved via g.clear()). Zero fluid, cloth, or vegetation.
 */

import {
  MASTER,
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

export const entryId = 'c8_end_part_jadeplate_pangolord';
export const id = entryId;

const VS = 0.008;
const DIM_X = 68;
const DIM_Y = 52;
const DIM_Z = 62;

const CX = 34;
const CZ = 31;

const SIZE_M = Object.freeze([0.5, 0.38, 0.46]);

export const spec = Object.freeze({
  id: entryId,
  name: '玉甲穿山王碧玉重鳞盾素材',
  nameEn: 'Jadeplate Pangolord Part',
  category: 'small_prop',
  subCategory: 'endgame_monster_part',
  voxelSizeMeters: VS,
  sizeM: SIZE_M,
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['monster_part', 'endgame_material', 'trophy', 'jadeplate_pangolord', 'small_prop']),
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
  category: 'endgame_monster_part',
  subcategory: 'jadeplate_pangolord_part',
  functionalSlotType: 'trophy_material',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_pangolord_part_inspect',
      kind: 'inspect',
      role: 'inspect_monster_material',
      actionId: 'collect_or_inspect_part',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.6 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0.18, z: 0.24 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.66 }),
        yawRad: Math.PI,
      }),
    }),
  ]),
});

const MAT_SOLID = 'scale';
const MAT_FORGED = 'brass';
const MAT_EMISSIVE = 'emissive_rune';

const PAL = Object.freeze({
  // Sub-dermal dark carapace hide & obsidian stone rim
  hideDeep: 0x16211e,
  hideMid: 0x22332d,
  hideLight: 0x324a42,

  // Imperial jade & celadon heavy armor scales
  jadeDeep: 0x0e4736,
  jadeDark: 0x14664d,
  jadeMid: 0x1e8f6b,
  jadeBright: 0x2eb888,
  jadeCeladon: 0x6ee0b4,

  // Forged gilt-gold scale filigree, keel caps & retaining buckle rings (metallic_forged)
  bronzeDeep: 0x4a3418,
  goldDark: 0x8c6323,
  goldMid: 0xc49337,
  goldBright: 0xebb952,
  goldSpec: 0xffe494,

  // Jade spirit-vein internal luminescence (emissive_rune)
  runeDeep: 0x059669,
  runeBright: 0x34d399,
  runeCore: 0xbefae0,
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
 * Sculpt a single imbricated arched jade scale plate oriented along yawDeg and pitched upward,
 * complete with gilt-gold rim filigree, raised central keel spine, and glowing jade rune chevrons.
 */
function stampJadeScalePlate(g, cfg, isLod1, jadePaint, goldPaint) {
  const {
    cx,
    cy,
    cz,
    yawRad,
    pitchRad,
    halfW,
    length,
    thickness,
    spineHeight,
  } = cfg;

  const cosY = Math.cos(yawRad);
  const sinY = Math.sin(yawRad);
  const cosP = Math.cos(pitchRad);
  const sinP = Math.sin(pitchRad);

  // Sample densely in local plate space (u = width, v = length from root 0 to pointed tip 1, w = normal thickness)
  const uSteps = Math.ceil(halfW * 2.4);
  const vSteps = Math.ceil(length * 2.2);

  for (let vi = 0; vi <= vSteps; vi += 1) {
    const vNorm = vi / vSteps; // 0 = buried root, 1 = pointed overlapping lip
    // Spade/shield contour: widens gently from root, peaks near v=0.45, tapers cleanly to an armored chevron tip
    const contour = vNorm < 0.45
      ? 0.72 + (vNorm / 0.45) * 0.28
      : Math.pow(Math.max(0.02, 1 - (vNorm - 0.45) / 0.55), 0.72);
    const localHalfW = halfW * contour;

    for (let ui = -uSteps; ui <= uSteps; ui += 1) {
      const u = (ui / uSteps) * halfW;
      const absU = Math.abs(u);
      if (absU > localHalfW) continue;

      const uNorm = localHalfW > 0.01 ? absU / localHalfW : 0;
      const vLocal = (vNorm - 0.35) * length;
      // Convex dome arch across width and subtle curl along length
      const archH = (1 - uNorm * uNorm) * 2.1 + Math.sin(vNorm * Math.PI) * 1.4;
      const isRim = uNorm > 0.84 || vNorm > 0.88;
      const isKeel = absU <= 1.05 && vNorm >= 0.14 && vNorm <= 0.94;
      const isRuneChevron =
        !isRim &&
        !isKeel &&
        vNorm >= 0.25 &&
        vNorm <= 0.76 &&
        Math.abs(absU - (0.36 + (0.76 - vNorm) * 0.42) * halfW * 0.65) < 0.75;

      const topH = archH + (isKeel ? spineHeight * Math.sin(vNorm * Math.PI) : 0);
      const wStart = -Math.ceil(thickness * 0.45);
      const wEnd = Math.ceil(topH);

      for (let wi = wStart; wi <= wEnd; wi += 1) {
        // Transform local (u, wi, vLocal) -> world (x, y, z)
        const pyLocal = wi * cosP + vLocal * sinP;
        const pzLocal = -wi * sinP + vLocal * cosP;
        const wx = cx + u * cosY + pzLocal * sinY;
        const wy = cy + pyLocal;
        const wz = cz - u * sinY + pzLocal * cosY;

        if (wy < 0) continue;

        const isTopLayer = wi >= wEnd - 1;
        if (isRim && wi >= 0) {
          const rimCol = vNorm > 0.91 ? PAL.goldSpec : goldPaint(wx, wy, wz);
          setV(g, wx, wy, wz, rimCol, MAT_FORGED);
        } else if (isKeel && isTopLayer) {
          const keelCol = vNorm > 0.72 ? PAL.goldBright : PAL.jadeCeladon;
          setV(g, wx, wy, wz, keelCol, vNorm > 0.72 ? MAT_FORGED : MAT_SOLID);
        } else if (isRuneChevron && isTopLayer) {
          setV(g, wx, wy, wz, vNorm > 0.55 ? PAL.runeCore : PAL.runeBright, MAT_EMISSIVE);
        } else if (wi < 0) {
          setV(g, wx, wy, wz, PAL.jadeDeep, MAT_SOLID);
        } else {
          setV(g, wx, wy, wz, jadePaint(wx, wy, wz), MAT_SOLID);
        }
      }
    }
  }

  // Prominent upturned central dorsal keel spur near the pointed lip of each shield scale
  const spurV = 0.78 * length - 0.35 * length;
  const spurBaseH = 2.6 + spineHeight;
  const spurPts = [];
  for (let s = 0; s <= 4; s += 1) {
    const f = s / 4;
    const wi = spurBaseH + f * (isLod1 ? 2.2 : 3.4);
    const vl = spurV + f * 2.8;
    const pyL = wi * cosP + vl * sinP;
    const pzL = -wi * sinP + vl * cosP;
    spurPts.push([cx + pzL * sinY, Math.max(0, cy + pyL), cz + pzL * cosY]);
  }
  strand(g, spurPts, PAL.goldBright, 0.75, MAT_FORGED);
  if (!isLod1) {
    const tip = spurPts[spurPts.length - 1];
    setV(g, tip[0], tip[1], tip[2], PAL.goldSpec, MAT_FORGED);
  }
}

function buildGroundedCarapaceCoreAndHollow(g, isLod1, hidePaint, goldPaint) {
  // Vaulted dark sub-dermal pangolin carapace cushion supporting the overlapping jade scale tiers (y = 0..24)
  for (let y = 0; y <= 24; y += 1) {
    const yNorm = y / 24;
    const rx = 24.5 * Math.cos(yNorm * Math.PI * 0.44);
    const rz = 21.5 * Math.cos(yNorm * Math.PI * 0.44);
    const zShift = -yNorm * 4.5;

    const x0 = Math.floor(CX - rx);
    const x1 = Math.ceil(CX + rx);
    const z0 = Math.floor(CZ + zShift - rz);
    const z1 = Math.ceil(CZ + zShift + rz);

    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const dx = (x - CX) / Math.max(1, rx);
        const dz = (z - (CZ + zShift)) / Math.max(1, rz);
        const d2 = dx * dx + dz * dz;
        if (d2 > 1.0) continue;

        const isBaseRim = y <= 2 && d2 > 0.80;
        if (isBaseRim) {
          setV(g, x, y, z, y === 0 ? PAL.bronzeDeep : goldPaint(x, y, z), MAT_FORGED);
        } else {
          setV(g, x, y, z, hidePaint(x, y, z), MAT_SOLID);
        }
      }
    }
  }

  // Hollow out the recessed rear-underside inner carapace arch using g.clear() so it reads as a harvested shell shield
  for (let y = 0; y <= 11; y += 1) {
    const hrX = 11.5 - y * 0.65;
    const hrZ = 9.0 - y * 0.45;
    if (hrX <= 1.5 || hrZ <= 1.5) continue;
    for (let dz = -Math.ceil(hrZ); dz <= Math.ceil(hrZ); dz += 1) {
      for (let dx = -Math.ceil(hrX); dx <= Math.ceil(hrX); dx += 1) {
        const nx = dx / hrX;
        const nz = dz / hrZ;
        if (nx * nx + nz * nz <= 1.0) {
          clearV(g, CX + dx, y, CZ - 10 + dz);
        }
      }
    }
  }

  // Glowing inner-arch jade spirit veins lining the hollow rim edge
  for (let a = 0; a <= 24; a += 1) {
    const th = (a / 24) * Math.PI;
    const rx = CX + Math.cos(th) * 12.2;
    const ry = Math.sin(th) * 11.5;
    setV(g, rx, ry, CZ - 17, a % 2 === 0 ? PAL.runeBright : PAL.runeDeep, MAT_EMISSIVE);
  }

  // Twin heavy forged-gold retaining buckle rings & specimen clamp feet flanking the carapace (left & right, y = 0..14)
  for (const side of [-1, 1]) {
    const ringX = CX + side * 24;
    const ringY = 8;
    const ringZ = CZ + 3;

    // Grounded bronze clamp foot anchoring the side strap to y = 0
    for (let y = 0; y <= 6; y += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          const px = ringX - side * 2 + dx;
          const pz = ringZ + dz;
          setV(g, px, y, pz, y === 0 ? PAL.bronzeDeep : goldPaint(px, y, pz), MAT_FORGED);
        }
      }
    }

    // Circular forged-gold buckle ring with hollowed center carved via g.clear()
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dy = -5; dy <= 5; dy += 1) {
        const r = Math.hypot(dy, dz);
        if (r <= 4.8 && r >= 2.6) {
          for (let dx = -1; dx <= 1; dx += 1) {
            const px = ringX + dx;
            const py = ringY + dy;
            const pz = ringZ + dz;
            if (py >= 0) {
              setV(g, px, py, pz, r > 3.9 ? PAL.goldBright : goldPaint(px, py, pz), MAT_FORGED);
            }
          }
        } else if (r < 2.4) {
          for (let dx = -2; dx <= 2; dx += 1) {
            clearV(g, ringX + dx, ringY + dy, ringZ + dz);
          }
        }
      }
    }

    if (!isLod1) {
      // Decorative jade-rune rivet stud on the ring hinge
      setV(g, ringX + side, ringY + 5, ringZ, PAL.runeCore, MAT_EMISSIVE);
    }
  }

  // Front-bottom forged-gold specimen buckle clasp securing the lower shield apron at y = 0..8
  for (let y = 0; y <= 7; y += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const isCenterGem = Math.abs(dx) <= 1 && y >= 2 && y <= 5;
      const px = CX + dx;
      const pz = CZ + 22;
      setV(g, px, y, pz, isCenterGem ? PAL.runeCore : goldPaint(px, y, pz), isCenterGem ? MAT_EMISSIVE : MAT_FORGED);
      setV(g, px, y, pz - 1, goldPaint(px, y, pz - 1), MAT_FORGED);
    }
  }
}

function buildImbricatedJadeScaleTiers(g, isLod1, jadePaint, goldPaint) {
  // Tier 1 (bottom apron: 5 wide overlapping jade plates radiating around the front/flanks)
  const tier1 = [
    { cx: CX - 17, cy: 5, cz: CZ + 9, yawRad: -0.68, pitchRad: 0.42, halfW: 6.5, length: 13.5, thickness: 2.8, spineHeight: 2.2 },
    { cx: CX - 9, cy: 5, cz: CZ + 15, yawRad: -0.32, pitchRad: 0.36, halfW: 6.8, length: 14.0, thickness: 3.0, spineHeight: 2.4 },
    { cx: CX, cy: 5, cz: CZ + 17, yawRad: 0, pitchRad: 0.34, halfW: 7.4, length: 15.0, thickness: 3.2, spineHeight: 2.6 },
    { cx: CX + 9, cy: 5, cz: CZ + 15, yawRad: 0.32, pitchRad: 0.36, halfW: 6.8, length: 14.0, thickness: 3.0, spineHeight: 2.4 },
    { cx: CX + 17, cy: 5, cz: CZ + 9, yawRad: 0.68, pitchRad: 0.42, halfW: 6.5, length: 13.5, thickness: 2.8, spineHeight: 2.2 },
  ];

  // Tier 2 (lower-mid arched row: 4 heavy overlapping jade shields)
  const tier2 = [
    { cx: CX - 16, cy: 13, cz: CZ + 1, yawRad: -0.62, pitchRad: 0.48, halfW: 7.0, length: 14.5, thickness: 3.0, spineHeight: 2.6 },
    { cx: CX - 6, cy: 14, cz: CZ + 8, yawRad: -0.22, pitchRad: 0.44, halfW: 7.5, length: 15.5, thickness: 3.2, spineHeight: 2.8 },
    { cx: CX + 6, cy: 14, cz: CZ + 8, yawRad: 0.22, pitchRad: 0.44, halfW: 7.5, length: 15.5, thickness: 3.2, spineHeight: 2.8 },
    { cx: CX + 16, cy: 13, cz: CZ + 1, yawRad: 0.62, pitchRad: 0.48, halfW: 7.0, length: 14.5, thickness: 3.0, spineHeight: 2.6 },
  ];

  // Tier 3 (upper-mid vaulted row: 3 monumental shields)
  const tier3 = [
    { cx: CX - 11, cy: 21, cz: CZ - 5, yawRad: -0.42, pitchRad: 0.56, halfW: 7.4, length: 15.0, thickness: 3.2, spineHeight: 3.0 },
    { cx: CX, cy: 23, cz: CZ - 1, yawRad: 0, pitchRad: 0.52, halfW: 8.6, length: 16.5, thickness: 3.5, spineHeight: 3.4 },
    { cx: CX + 11, cy: 21, cz: CZ - 5, yawRad: 0.42, pitchRad: 0.56, halfW: 7.4, length: 15.0, thickness: 3.2, spineHeight: 3.0 },
  ];

  // Tier 4 (imperial apex crown plate rising prominently at the crest)
  const tier4 = [
    { cx: CX, cy: 30, cz: CZ - 8, yawRad: 0, pitchRad: 0.62, halfW: 8.2, length: 16.0, thickness: 3.4, spineHeight: 3.8 },
  ];

  for (const plate of [...tier1, ...tier2, ...tier3, ...tier4]) {
    stampJadeScalePlate(g, plate, isLod1, jadePaint, goldPaint);
  }

  // Swept gilt-gold binding ribs linking the apex crown down to the rear carapace edge (LOD0 detail)
  if (!isLod1) {
    for (const side of [-1, 1]) {
      strand(
        g,
        [
          [CX + side * 6, 33, CZ - 12],
          [CX + side * 14, 22, CZ - 14],
          [CX + side * 19, 10, CZ - 12],
          [CX + side * 21, 1, CZ - 6],
        ],
        goldPaint,
        0.9,
        MAT_FORGED,
      );
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx || {};
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['scale'];
  g._matIndexByKey = new Map([['scale', 1]]);

  const hidePaint = paint('scale', PAL.hideMid);
  const jadePaint = paint('glaze', PAL.jadeMid);
  const goldPaint = paint('metal', PAL.goldMid);

  buildGroundedCarapaceCoreAndHollow(g, isLod1, hidePaint, goldPaint);
  buildImbricatedJadeScaleTiers(g, isLod1, jadePaint, goldPaint);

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
