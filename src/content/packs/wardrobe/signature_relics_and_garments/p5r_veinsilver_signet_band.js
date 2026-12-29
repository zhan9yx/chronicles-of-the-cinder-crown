/**
 * @file src/content/packs/wardrobe/signature_relics_and_garments/p5r_veinsilver_signet_band.js
 * Phase 5 Wave P5A29 - c9_sig_relic_veinsilver_signet_band (矿脉秘银印戒 / Veinsilver Signet Band).
 * Hard-surface micro-voxel signature subterranean-guild relic sculpted at VS = 0.005m:
 * a chamfered dark-grey basalt plinth inlaid with forged-silver geometric trim grounded firmly
 * at y = 0 (underside relief arches carved via g.clear()), supporting an angled heavy forged
 * mithril-silver signet band (hollowed finger opening via g.clear(), forged_metal) with
 * stepped geometric shoulder ridges and a chamfered squircle intaglio bezel inlaid with fine
 * luminous veinsilver mineral-vein crest filaments (emissive_rune). Zero fluid, cloth, or vegetation.
 */

import {
  MASTER,
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

export const entryId = 'c9_sig_relic_veinsilver_signet_band';
export const id = entryId;

const VS = 0.005;
const DIM_X = 60;
const DIM_Y = 54;
const DIM_Z = 56;

const CX = 30;
const CZ = 28;

const SIZE_M = Object.freeze([0.23, 0.25, 0.22]);

export const spec = Object.freeze({
  id: entryId,
  name: '矿脉秘银印戒',
  nameEn: 'Veinsilver Signet Band',
  category: 'small_prop',
  subCategory: 'signature_relic_jewelry',
  voxelSizeMeters: VS,
  sizeM: SIZE_M,
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['signature_relic', 'jewelry', 'veinsilver_signet_band', 'relic', 'small_prop']),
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
  subcategory: 'veinsilver_signet_band',
  functionalSlotType: 'relic_display_stand',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_veinsilver_signet_inspect',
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
const MAT_FORGED = 'forged_metal';
const MAT_EMISSIVE = 'emissive_rune';

const PAL = Object.freeze({
  // Dark-grey basalt stone plinth & recessed intaglio well
  basaltAbyss: 0x181b24,
  basaltDeep: 0x252a36,
  basaltMid: 0x383f4f,
  basaltLight: 0x525b70,
  slateLiner: 0x1e2433,

  // Heavy forged mithril / veinsilver signet ring (forged_metal)
  pewterDeep: 0x475266,
  silverDark: 0x6b7a94,
  silverMid: 0x9fb0c7,
  silverBright: 0xd0dceb,
  silverSpec: 0xf1f5f9,

  // Luminous veinsilver mineral-vein filaments (emissive_rune)
  veinDeep: 0x38bdf8,
  veinSilverBlue: 0x93c5fd,
  veinIce: 0xe0f2fe,
  veinWhite: 0xf8fafc,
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
 * 1. Grounded dark-grey basalt & silver-inlaid exhibition plinth at y = 0..14
 * with hollowed underside arches (g.clear()) and an angled ring cradle cushion.
 */
function buildBasaltSilverPlinth(g, isLod1, basaltPaint, silverPaint) {
  for (let y = 0; y <= 13; y += 1) {
    const r = y <= 2 ? 21.5 : y <= 5 ? 19.8 : y <= 10 ? 18.2 : 16.5;
    const span = Math.ceil(r + 1);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const od = octDist(dx, dz);
        if (od > r) continue;
        const px = CX + dx;
        const pz = CZ + dz;

        const isSilverBand = (y === 3 || y === 10 || y === 13) && od > r - 1.35;
        const isVeinInlay =
          y >= 6 &&
          y <= 9 &&
          od > r - 1.2 &&
          Math.abs(dx - (y - 7) * 2) <= 1 &&
          dz > 0;

        if (isVeinInlay) {
          setV(g, px, y, pz, y === 7 ? PAL.veinWhite : PAL.veinSilverBlue, MAT_EMISSIVE);
        } else if (isSilverBand) {
          setV(g, px, y, pz, y === 13 ? PAL.silverSpec : silverPaint(px, y, pz), MAT_FORGED);
        } else {
          setV(g, px, y, pz, y === 0 ? PAL.basaltAbyss : basaltPaint(px, y, pz), 'ashlar');
        }
      }
    }
  }

  // Hollow underside arches along X & Z via g.clear() (keeps 4 solid basalt corner feet grounded at y = 0)
  for (let y = 0; y <= 2; y += 1) {
    const hw = 7 - y * 2;
    for (let t = -22; t <= 22; t += 1) {
      for (let w = -hw; w <= hw; w += 1) {
        clearV(g, CX + w, y, CZ + t);
        clearV(g, CX + t, y, CZ + w);
      }
    }
  }

  // Raised dark-slate ring support pillow block on the top deck (y = 13..16) cradling the tilted signet shank
  for (let y = 13; y <= 16; y += 1) {
    for (let dz = -9; dz <= 9; dz += 1) {
      for (let dx = -11; dx <= 11; dx += 1) {
        if (Math.hypot(dx / 11.2, dz / 9.2) > 1.0) continue;
        const isRim = y === 16 && Math.hypot(dx / 11.2, dz / 9.2) > 0.84;
        setV(g, CX + dx, y, CZ + dz, isRim ? PAL.silverBright : PAL.slateLiner, isRim ? MAT_FORGED : 'ashlar');
      }
    }
  }

  // Corner forged-silver vein brackets gripping the plinth shoulders
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      strand(
        g,
        [
          [CX + sx * 16, 0, CZ + sz * 16],
          [CX + sx * 14, 6, CZ + sz * 14],
          [CX + sx * 12, 12, CZ + sz * 12],
        ],
        silverPaint,
        1.1,
        MAT_FORGED,
      );
      if (!isLod1) {
        setV(g, CX + sx * 12, 13, CZ + sz * 12, PAL.veinIce, MAT_EMISSIVE);
      }
    }
  }
}

/**
 * 2. Angled heavy forged veinsilver signet ring (y = 12..47) with hollowed circular finger opening
 * (g.clear()), stepped geometric shoulder ridges, and chamfered squircle intaglio mineral-vein crest.
 */
function buildVeinsilverSignetRing(g, isLod1, silverPaint) {
  const ringCy = 28.5;
  const ringCz = CZ - 1.0;
  const tiltRad = 0.42; // ~24 degrees forward tilt so the intaglio signet table faces the viewer clearly
  const cosT = Math.cos(tiltRad);
  const sinT = Math.sin(tiltRad);

  const toWorld = (lx, ly, lz) => [
    CX + lx,
    ringCy + ly * cosT - lz * sinT,
    ringCz + ly * sinT + lz * cosT,
  ];

  const rInner = 10.4;

  // 1. Heavy forged mithril-silver wide signet band with stepped geometric shoulder ridges
  for (let lz = -8; lz <= 8; lz += 1) {
    for (let ly = -16; ly <= 17; ly += 1) {
      for (let lx = -17; lx <= 17; lx += 1) {
        const r = Math.hypot(lx, ly);
        const topFactor = Math.max(0, ly / 16.0);
        // Thickens and broadens smoothly into architectural stepped signet shoulders
        const stepTier = Math.abs(lx) > 6 && ly > -2 ? Math.floor((Math.abs(lz) / 7) * 3) * 0.42 : 0;
        const rOut = 14.0 + topFactor * 2.6 - stepTier;
        const halfWidth = 3.2 + topFactor * 4.0;
        if (r < rInner || r > rOut || Math.abs(lz) > halfWidth) continue;

        const [wx, wy, wz] = toWorld(lx, ly, lz);
        if (wy < 12) continue;

        const isOuterSurf = r > rOut - 1.15;
        const isShoulderZone = Math.abs(lx) > 6 && ly > -3;
        // Stepped geometric shoulder terrace ridges (阶梯几何棱纹)
        const isStepRidge = isOuterSurf && isShoulderZone && (Math.abs(lz) === 2 || Math.abs(lz) === 5);
        const isStepVein =
          !isLod1 &&
          isOuterSurf &&
          isShoulderZone &&
          Math.abs(lz) === 0 &&
          (Math.round(ly) % 3 === 0);
        const isOuterBevel = Math.abs(Math.abs(lz) - halfWidth) < 0.9 && isOuterSurf;

        if (isStepVein) {
          setV(g, wx, wy, wz, PAL.veinIce, MAT_EMISSIVE);
        } else if (isOuterBevel || isStepRidge) {
          setV(g, wx, wy, wz, PAL.silverSpec, MAT_FORGED);
        } else if (isOuterSurf && isShoulderZone && (Math.abs(lz) === 3 || Math.abs(lz) === 4)) {
          setV(g, wx, wy, wz, PAL.pewterDeep, MAT_FORGED);
        } else if (r < rInner + 1.0) {
          setV(g, wx, wy, wz, PAL.silverBright, MAT_FORGED);
        } else {
          setV(g, wx, wy, wz, silverPaint(wx, wy, wz), MAT_FORGED);
        }
      }
    }
  }

  // Explicitly clear the circular finger opening inside the ring hoop via g.clear()
  for (let lz = -8; lz <= 8; lz += 1) {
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

  // 2. Chamfered squircle (方圆切角) signet table atop the ring (local ly = 14..18, lx = -8..8, lz = -7..7)
  const tableBaseY = 14.2;
  for (let dy = 0; dy <= 4; dy += 1) {
    const hwX = 8.4 - dy * 0.18;
    const hwZ = 7.4 - dy * 0.16;
    const chamfer = 3.2;

    for (let lz = -8; lz <= 8; lz += 1) {
      for (let lx = -9; lx <= 9; lx += 1) {
        const ax = Math.abs(lx);
        const az = Math.abs(lz);
        if (ax > hwX || az > hwZ || ax + az > hwX + hwZ - chamfer) continue;

        const [wx, wy, wz] = toWorld(lx, tableBaseY + dy, lz);
        const onRimBorder = ax >= hwX - 1.15 || az >= hwZ - 1.15 || ax + az >= hwX + hwZ - chamfer - 1.15;

        if (dy === 4) {
          // Top intaglio signet face: raised mirror-silver squircle rim framing a recessed dark-basalt intaglio well
          if (onRimBorder) {
            setV(g, wx, wy, wz, PAL.silverSpec, MAT_FORGED);
          } else {
            // Carve recessed intaglio well surface 1 voxel deep via g.clear()
            clearV(g, wx, wy, wz);
          }
        } else if (dy === 3 && !onRimBorder) {
          // Sunken intaglio signet bed with branching luminous veinsilver mineral-vein crest (阴刻矿脉纹章 + 发光秘银丝)
          const onCentralSpine = ax <= 0.6 && az <= 5.0;
          const onUpperBranch = Math.abs(ax - (az + 1.0)) <= 0.7 && az >= 0 && az <= 4;
          const onLowerBranch = Math.abs(ax - (-az + 1.0)) <= 0.7 && az <= 0 && az >= -4;
          const onDiamondNode = ax + az <= 2.2;
          const onMidFlank = Math.abs(az) <= 0.6 && ax >= 3 && ax <= 5;

          if (onDiamondNode) {
            setV(g, wx, wy, wz, (ax === 0 && az === 0) ? PAL.veinWhite : PAL.veinIce, MAT_EMISSIVE);
          } else if (onCentralSpine || onUpperBranch || onLowerBranch || (!isLod1 && onMidFlank)) {
            setV(g, wx, wy, wz, (ax + az) % 2 === 0 ? PAL.veinSilverBlue : PAL.veinDeep, MAT_EMISSIVE);
          } else {
            setV(g, wx, wy, wz, PAL.basaltDeep, 'ashlar');
          }
        } else {
          setV(g, wx, wy, wz, onRimBorder ? silverPaint(wx, wy, wz) : PAL.pewterDeep, MAT_FORGED);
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
  g.materialKeys = ['forged_metal'];
  g._matIndexByKey = new Map([['forged_metal', 1]]);

  const basaltPaint = paint('ashlar', PAL.basaltMid);
  const silverPaint = paint('metal', PAL.silverMid);

  buildBasaltSilverPlinth(g, isLod1, basaltPaint, silverPaint);
  buildVeinsilverSignetRing(g, isLod1, silverPaint);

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
