/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/p5p_warding_seal_pillar.js
 * Phase 5 Wave P5A22 - c8_war_warding_seal_pillar (结界封印石柱 / Warding Seal Pillar).
 * Hard-surface micro-voxel warfront sanctuary warding monument sculpted at VS = 0.025m (1/40m):
 * stepped octagonal white-granite plinth grounded solidly on y = 0, entasis-tapered octagonal
 * granite shaft inlaid with four cardinal gilt-bronze kite-shield reliefs (metallic_forged) and
 * recessed vertical sacred-gold rune flutes (carved via g.clear() + emissive_rune), crowned by
 * four articulated curved gilt-bronze eagle talons cradling a towering multi-faceted diamond
 * amber-gold warding prism crystal (translucent_crystal + emissive_rune). Zero fluid, cloth, or vegetation.
 */

import {
  MASTER,
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

export const entryId = 'c8_war_warding_seal_pillar';
export const id = entryId;

const VS = 1 / 40; // 0.025m per voxel
const DIM_X = 56;
const DIM_Y = 104;
const DIM_Z = 56;

const CX = 28;
const CZ = 28;

const SIZE_M = Object.freeze([1.1, 2.5, 1.1]);

export const spec = Object.freeze({
  id: entryId,
  name: '结界封印石柱',
  nameEn: 'Warding Seal Pillar',
  category: 'furnishing',
  subCategory: 'warding_seal_pillar',
  voxelSizeMeters: VS,
  sizeM: SIZE_M,
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'warding_seal_altar_plate',
      kind: 'control',
      socket: 'sock_warding_pillar_front',
      at: Object.freeze([0, 0.55, 0.42]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const furnishingMeta = Object.freeze({
  category: 'warfront_setpiece',
  subcategory: 'warding_seal_pillar',
  functionalSlotType: 'warding_monument',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_warding_pillar_front',
      kind: 'control',
      role: 'activate_warding_seal',
      actionId: 'channel_warding_barrier',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.92 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0.55, z: 0.42 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.98 }),
        yawRad: Math.PI,
      }),
    }),
  ]),
});

const MAT_SOLID = 'ashlar';
const MAT_FORGED = 'brass';
const MAT_CRYSTAL = 'glass';
const MAT_EMISSIVE = 'emissive_rune';

const PAL = Object.freeze({
  // Carved white granite & pale sandstone ashlar
  graniteShadow: 0x8f8c84,
  graniteMid: 0xbcb8ae,
  graniteLight: 0xd9d5cc,
  graniteBright: 0xeeeae0,

  // Forged cast bronze & gilt-gold collars, shields, and eagle talons (metallic_forged)
  bronzeDeep: 0x4a3316,
  bronzeMid: 0x7d5724,
  goldMid: 0xc29032,
  goldBright: 0xe8b94d,
  goldSpec: 0xffe48f,

  // Faceted amber-gold diamond prism crystal (translucent_crystal)
  prismDeep: 0xb45309,
  prismAmber: 0xd97706,
  prismGold: 0xf59e0b,
  prismLight: 0xfcd34d,

  // Sacred-gold warding rune glow (emissive_rune)
  runeWarm: 0xf59e0b,
  runeBright: 0xfde047,
  runeWhite: 0xfefce8,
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
 * 1. Stepped octagonal white-granite warding plinth firmly grounded at y = 0..18.
 */
function buildOctagonalGranitePlinth(g, isLod1, granitePaint, goldPaint, bronzePaint) {
  for (let y = 0; y <= 18; y += 1) {
    let r = 13.5;
    if (y <= 4) r = 21.0;
    else if (y <= 10) r = 17.8;
    else if (y <= 15) r = 15.0;
    else r = 13.2;

    const span = Math.ceil(r + 1);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const od = octDist(dx, dz);
        if (od > r) continue;
        const px = CX + dx;
        const pz = CZ + dz;

        const isStepRim = (y === 4 || y === 10 || y === 15) && od > r - 1.3;
        const isBaseTrim = y === 0 && od > r - 1.4;
        const isWardingRing = y === 10 && Math.abs(od - 16.0) < 0.75;

        if (isWardingRing) {
          setV(g, px, y, pz, ((dx + dz) & 1) === 0 ? PAL.runeBright : PAL.runeWarm, MAT_EMISSIVE);
        } else if (isStepRim) {
          setV(g, px, y, pz, goldPaint(px, y, pz), MAT_FORGED);
        } else if (isBaseTrim) {
          setV(g, px, y, pz, PAL.bronzeDeep, MAT_FORGED);
        } else {
          setV(g, px, y, pz, granitePaint(px, y, pz), MAT_SOLID);
        }
      }
    }
  }

  // Four cardinal stepped bronze-and-granite corner anchor buttresses gripping the plinth to y = 0
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  for (const [ux, uz] of dirs) {
    const pxDir = -uz;
    const pzDir = ux;
    for (let y = 0; y <= 14; y += 1) {
      const reach = y <= 4 ? 22 : y <= 9 ? 19 : 16;
      const hw = y <= 4 ? 4 : 3;
      for (let w = -hw; w <= hw; w += 1) {
        const bx = CX + ux * reach + pxDir * w;
        const bz = CZ + uz * reach + pzDir * w;
        const isEdge = Math.abs(w) === hw || y === 14;
        setV(g, bx, y, bz, isEdge ? bronzePaint(bx, y, bz) : granitePaint(bx, y, bz), isEdge ? MAT_FORGED : MAT_SOLID);
      }
    }
    if (!isLod1) {
      // Glowing seal pip embedded at the nose of each buttress
      setV(g, CX + ux * 22, 3, CZ + uz * 22, PAL.runeBright, MAT_EMISSIVE);
    }
  }

  // Front (+Z) gilded seal activation tablet on the plinth face (matching sock_warding_pillar_front)
  for (let y = 16; y <= 24; y += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const isFrame = Math.abs(dx) === 3 || y === 16 || y === 24;
      const isCross = !isFrame && (dx === 0 || y === 20);
      const px = CX + dx;
      const pz = CZ + 14;
      if (isFrame) {
        setV(g, px, y, pz, goldPaint(px, y, pz), MAT_FORGED);
      } else if (isCross) {
        setV(g, px, y, pz, dx === 0 && y === 20 ? PAL.runeWhite : PAL.runeBright, MAT_EMISSIVE);
      } else {
        setV(g, px, y, pz, PAL.bronzeDeep, MAT_FORGED);
      }
    }
  }
}

/**
 * 2. Octagonal granite pillar shaft (y = 18..68) with recessed vertical sacred-gold rune flutes
 * (g.clear() + emissive_rune), gilt-bronze collars, and four cardinal kite-shield reliefs.
 */
function buildPillarShaftAndShields(g, isLod1, granitePaint, goldPaint, bronzePaint) {
  for (let y = 18; y <= 68; y += 1) {
    const u = (y - 18) / 50;
    const r = 11.4 - u * 1.6 + Math.sin(u * Math.PI) * 0.4;
    const isCollar = (y >= 21 && y <= 23) || (y >= 42 && y <= 44) || (y >= 64 && y <= 66);
    const effR = isCollar ? r + 0.9 : r;
    const span = Math.ceil(effR + 1);

    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const od = octDist(dx, dz);
        if (od > effR) continue;
        const px = CX + dx;
        const pz = CZ + dz;

        if (isCollar && od > r - 0.5) {
          const isRimLine = y === 22 || y === 43 || y === 65;
          setV(g, px, y, pz, isRimLine ? PAL.goldSpec : goldPaint(px, y, pz), MAT_FORGED);
        } else {
          setV(g, px, y, pz, granitePaint(px, y, pz), MAT_SOLID);
        }
      }
    }

    // Carve recessed vertical rune flutes on the 4 diagonal bevels via g.clear(), then inlay glowing sacred-gold runes
    if (!isCollar && y >= 24 && y <= 63) {
      const diagDist = Math.round(r * 0.7071);
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const gx = CX + sx * diagDist;
          const gz = CZ + sz * diagDist;
          clearV(g, gx, y, gz);
          const runeCol = y % 5 === 0 ? PAL.runeWhite : y % 2 === 0 ? PAL.runeBright : PAL.runeWarm;
          setV(g, gx - sx, y, gz - sz, runeCol, MAT_EMISSIVE);
        }
      }
    }
  }

  // Four cardinal gilt-bronze heraldic warding kite-shield reliefs mounted on +/-X and +/-Z (y = 30..56)
  const cardinalDirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  for (const [ux, uz] of cardinalDirs) {
    const pxDir = -uz;
    const pzDir = ux;

    for (let dy = -12; dy <= 12; dy += 1) {
      const y = 43 + dy;
      // Classic heraldic kite-shield contour: wide rounded top (dy > 0), tapering smoothly to pointed bottom tip (dy = -12)
      const normY = (dy + 12) / 24; // 0 = bottom point, 1 = top edge
      const halfW = normY > 0.65
        ? 5.2 * Math.cos(((normY - 0.65) / 0.35) * Math.PI * 0.32)
        : 5.2 * Math.pow(normY / 0.65, 0.72);
      const iw = Math.floor(halfW);

      for (let w = -iw; w <= iw; w += 1) {
        const isBorder = Math.abs(w) >= iw - 0.5 || dy >= 11 || dy <= -11;
        const isSunCross = !isBorder && (Math.abs(w) === 0 || Math.abs(dy - 2) <= 0.5);
        const depthOff = isBorder ? 12 : 11;
        const sx = CX + ux * depthOff + pxDir * w;
        const sz = CZ + uz * depthOff + pzDir * w;

        if (isSunCross) {
          setV(g, sx, y, sz, (w === 0 && dy === 2) ? PAL.runeWhite : PAL.runeBright, MAT_EMISSIVE);
        } else if (isBorder) {
          setV(g, sx, y, sz, PAL.goldBright, MAT_FORGED);
        } else {
          setV(g, sx, y, sz, bronzePaint(sx, y, sz), MAT_FORGED);
        }
        // Solid backing connecting shield relief cleanly into the granite shaft
        setV(g, CX + ux * 10 + pxDir * w, y, CZ + uz * 10 + pzDir * w, PAL.bronzeDeep, MAT_FORGED);
      }
    }

    if (!isLod1) {
      // Corner gilt rivets framing the top corners of each shield
      for (const rw of [-4, 4]) {
        setV(g, CX + ux * 12 + pxDir * rw, 53, CZ + uz * 12 + pzDir * rw, PAL.goldSpec, MAT_FORGED);
      }
    }
  }
}

/**
 * 3. Corbelled capital, four curved gilt-bronze eagle talons, and multi-faceted diamond amber-gold prism (y = 67..99).
 */
function buildCapitalTalonsAndPrism(g, isLod1, granitePaint, goldPaint, bronzePaint) {
  // Flared octagonal granite & gilt-bronze cornice capital (y = 67..74)
  for (let y = 67; y <= 74; y += 1) {
    const u = (y - 67) / 7;
    const r = 10.2 + u * 5.2;
    const span = Math.ceil(r + 1);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        const od = octDist(dx, dz);
        if (od > r) continue;
        const px = CX + dx;
        const pz = CZ + dz;
        const isGoldBand = y === 73 || y === 74 || (y === 68 && od > r - 1.2);
        setV(g, px, y, pz, isGoldBand ? goldPaint(px, y, pz) : granitePaint(px, y, pz), isGoldBand ? MAT_FORGED : MAT_SOLID);
      }
    }
  }

  // Hollow a recessed circular bowl cavity in the top of the capital via g.clear() before mounting the prism base
  for (let y = 73; y <= 74; y += 1) {
    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r <= 6.2 && r >= 2.8) {
          clearV(g, CX + dx, y, CZ + dz);
        }
      }
    }
  }

  // Central gilt-bronze prism pedestal socket keeping the diamond crystal 6-connected to the capital
  for (let y = 73; y <= 76; y += 1) {
    const r = 3.2 - (y - 73) * 0.4;
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          setV(g, CX + dx, y, CZ + dz, y === 76 ? PAL.runeWarm : PAL.goldMid, y === 76 ? MAT_EMISSIVE : MAT_FORGED);
        }
      }
    }
  }

  // Four articulated curved gilt-bronze eagle talons rising from the 4 diagonal capital corners to cradle the prism
  const diagDirs = [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ];
  for (const [sx, sz] of diagDirs) {
    // Primary curved talon knuckle & grasping claw arching out then hooking sharply inward toward the crystal waist
    strand(
      g,
      [
        [CX + sx * 9.5, 73, CZ + sz * 9.5],
        [CX + sx * 12.2, 79, CZ + sz * 12.2],
        [CX + sx * 11.2, 86, CZ + sz * 11.2],
        [CX + sx * 7.8, 91, CZ + sz * 7.8],
        [CX + sx * 5.2, 92, CZ + sz * 5.2],
      ],
      goldPaint,
      1.35,
      MAT_FORGED,
    );
    // Razor-sharp curved gilded talon tip
    setV(g, CX + sx * 4.5, 91.5, CZ + sz * 4.5, PAL.goldSpec, MAT_FORGED);

    // Secondary splayed lateral eagle toes gripping the lower facets of the crystal
    if (!isLod1) {
      strand(
        g,
        [
          [CX + sx * 11.5, 78, CZ + sz * 11.5],
          [CX + sx * 10.5, 83, CZ + sz * 7.2],
          [CX + sx * 7.5, 85, CZ + sz * 4.8],
        ],
        bronzePaint,
        0.85,
        MAT_FORGED,
      );
      strand(
        g,
        [
          [CX + sx * 11.5, 78, CZ + sz * 11.5],
          [CX + sx * 7.2, 83, CZ + sz * 10.5],
          [CX + sx * 4.8, 85, CZ + sz * 7.5],
        ],
        bronzePaint,
        0.85,
        MAT_FORGED,
      );
    }
  }

  // Towering multi-faceted diamond amber-gold warding prism crystal (y = 75..99, peak radius 7.6 at y = 87)
  const prismMidY = 87;
  const prismHalfH = 12;
  for (let y = prismMidY - prismHalfH; y <= prismMidY + prismHalfH; y += 1) {
    const dyNorm = Math.abs(y - prismMidY) / prismHalfH; // 0 at equator, 1 at top/bottom apex
    const r = Math.max(0.7, 7.6 * (1 - dyNorm));
    const span = Math.ceil(r + 1);

    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        // Sharp octagonal-diamond prism facet cross-section
        const dOct = octDist(dx, dz);
        if (dOct > r) continue;

        const px = CX + dx;
        const pz = CZ + dz;
        const isInnerCore = dOct < r * 0.45 && dyNorm < 0.72;
        const isEquatorialRune = Math.abs(y - prismMidY) <= 1 && dOct > r - 1.1;
        const isFacetRidge = Math.abs(Math.abs(dx) - Math.abs(dz)) <= 0.6 && dOct > r - 1.0;

        if (isInnerCore) {
          setV(g, px, y, pz, dyNorm < 0.3 ? PAL.runeWhite : PAL.runeBright, MAT_EMISSIVE);
        } else if (isEquatorialRune) {
          setV(g, px, y, pz, y === prismMidY ? PAL.runeWhite : PAL.runeBright, MAT_EMISSIVE);
        } else if (isFacetRidge) {
          setV(g, px, y, pz, PAL.runeWarm, MAT_EMISSIVE);
        } else {
          // Crisp alternating amber-gold crystal facets
          const facetSide = (dx >= 0 ? 1 : 0) + (dz >= 0 ? 2 : 0);
          let cCol = PAL.prismGold;
          if (dyNorm > 0.72) cCol = PAL.prismLight;
          else if (facetSide === 0 || facetSide === 3) cCol = PAL.prismAmber;
          else if (y < prismMidY) cCol = PAL.prismDeep;
          setV(g, px, y, pz, cCol, MAT_CRYSTAL);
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
  g.materialKeys = [MAT_SOLID];
  g._matIndexByKey = new Map([[MAT_SOLID, 1]]);

  const granitePaint = paint('ashlar', PAL.graniteLight);
  const bronzePaint = paint('metal', PAL.bronzeMid);
  const goldPaint = paint('metal', PAL.goldMid);

  buildOctagonalGranitePlinth(g, isLod1, granitePaint, goldPaint, bronzePaint);
  buildPillarShaftAndShields(g, isLod1, granitePaint, goldPaint, bronzePaint);
  buildCapitalTalonsAndPrism(g, isLod1, granitePaint, goldPaint, bronzePaint);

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
