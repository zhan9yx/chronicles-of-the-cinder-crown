/**
 * @file src/content/packs/cultures/morningstar_harvest_tourney/p3w_wep_blunted_coronet_tourney_lance.js
 * Phase 3 Wave P3A35 (Part B Royal Tourney Portable Weapon - AtomicSpec v1 item):
 * `c4_ms_wep_blunted_coronet_tourney_lance` (钝冠比武骑枪 / Blunted Coronet Tourney Lance).
 *
 * High-detail Skill 06 & 13 craft (0.009m voxel scale, <= 0.009m tourney lance standard):
 * - Long conical wooden jousting shaft painted in crisp red, white, and gilded-gold spiral
 *   tournament stripes (`timber` + `forged_metal`).
 * - Authentic blunted three-pronged royal coronet safety tip (coronel) with hollow center
 *   between the 3 flaring blunt crown prongs (`forged_metal`, LOD1 safe).
 * - Flared gilded filigree trumpet-shaped vamplate handguard with hollow lower bell skirt (`g.clear`).
 * - Recessed crimson-leather grip neck and balanced fluted tourney butt counterweight resting at y = 0.
 * - Zero heavy pedestal or stand; groundOffsetY = 0, bufMinY = 0.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c4_ms_wep_blunted_coronet_tourney_lance';
export const ITEM_ID = id;
export const entryId = id;

const VOXEL_SIZE = 0.009; // <= 0.009m royal tourney lance detail scale
const DIM_X = 36;
const DIM_Y = 236;
const DIM_Z = 36;
const CX = 18;
const CZ = 18;

const TIP_Y = 226;

// Positive bounding box matching built LOD0 geometry (w, h, d in meters)
const SIZE_M = Object.freeze([0.243, 2.043, 0.243]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'lance',
      'tourney',
      'morningstar',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'cargo',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

const PAL = Object.freeze({
  tourneyDeepRed: 0x73121c,
  tourneyCrimson: 0xa81b29,
  tourneyScarlet: 0xd42c37,
  tourneyWhite: 0xf7f3e8,
  tourneyCream: 0xded6c1,
  leatherDeep: 0x4a161b,
  leatherCrimson: 0x752128,
  woodDark: 0x54311c,
  goldDeep: 0x8f661c,
  goldMid: 0xc99630,
  goldBright: 0xebbf50,
  goldHighlight: 0xfce083,
  steelDark: 0x525b69,
  steelMid: 0x8c97a8,
  steelBright: 0xcbd5e3,
  steelEdge: 0xedf4fc,
});

function setSafe(g, x, y, z, col, mat = 'timber') {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
  g.set(ix, iy, iz, col, mat);
}

function buildCounterweightAndGripNeck(g) {
  // 1. Balanced fluted tourney rear counterweight resting cleanly flat at y = 0 (bufMinY === 0)
  for (let y = 0; y <= 28; y++) {
    let r;
    if (y <= 1) r = 3.2;
    else if (y <= 14) r = 3.2 + ((y - 1) / 13) * 2.5; // swells smoothly to 5.7
    else if (y <= 19) r = 5.7;
    else r = 5.7 - ((y - 19) / 9) * 3.1; // tapers cleanly to 2.6 grip neck

    const rad = Math.ceil(r);
    for (let dz = -rad; dz <= rad; dz++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const dist = Math.hypot(dx, dz);
        if (dist > r) continue;
        const ang = Math.atan2(dz, dx);
        const isGoldCap = y <= 2 || y === 17 || y === 18 || y === 27 || y === 28;
        const isGoldFlute = dist >= r - 1.1 && Math.abs(Math.sin(ang * 4)) < 0.22;

        if (isGoldCap || isGoldFlute) {
          const col = y === 17 || isGoldFlute ? PAL.goldHighlight : (y <= 1 ? PAL.goldDeep : PAL.goldMid);
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        } else {
          const stripe = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 8) % 2;
          const col = stripe === 0
            ? (y % 3 === 0 ? PAL.tourneyScarlet : PAL.tourneyCrimson)
            : (y % 3 === 0 ? PAL.tourneyCream : PAL.tourneyWhite);
          setSafe(g, CX + dx, y, CZ + dz, col, 'timber');
        }
      }
    }
  }

  // 2. Recessed crimson-leather & gold-cord knight's grip neck + lance-rest graper collar (y = 29..58)
  for (let y = 29; y <= 58; y++) {
    const isGraper = y >= 29 && y <= 31;
    let r = 2.6;
    if (isGraper) r = 3.4;
    else if (y >= 50) r = 2.6 + ((y - 50) / 8) * 1.9; // bolster swells smoothly inside vamplate

    const rad = Math.ceil(r);
    for (let dz = -rad; dz <= rad; dz++) {
      for (let dx = -rad; dx <= rad; dx++) {
        if (Math.hypot(dx, dz) > r) continue;
        if (isGraper) {
          const col = y === 30 ? PAL.goldHighlight : PAL.goldMid;
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        } else {
          const wrapA = ((y + dx + dz) % 4 + 4) % 4;
          const wrapB = ((y - dx + dz) % 4 + 4) % 4;
          if ((wrapA === 0 || wrapB === 0) && Math.hypot(dx, dz) > r - 0.85) {
            setSafe(g, CX + dx, y, CZ + dz, PAL.goldBright, 'forged_metal');
          } else {
            const col = wrapA === 2 ? PAL.leatherCrimson : PAL.leatherDeep;
            setSafe(g, CX + dx, y, CZ + dz, col, 'fur');
          }
        }
      }
    }
  }
}

function buildGildedTrumpetVamplate(g) {
  // Sweeping gilded filigree trumpet-shaped handguard bell (y = 52..82)
  for (let y = 52; y <= 82; y++) {
    const t = (y - 52) / 30; // 0 at wide trumpet bell rim -> 1 at upper shaft throat
    // Graceful concave trumpet bell flare: steep flare near lower rim, narrowing smoothly up
    const outerR = 5.4 + Math.pow(1 - t, 1.55) * 7.8; // 13.2 -> 5.4
    const innerR = y <= 67 ? outerR - 2.2 : 0;

    const rad = Math.ceil(outerR);
    for (let dz = -rad; dz <= rad; dz++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const dist = Math.hypot(dx, dz);
        if (dist > outerR) continue;
        if (innerR > 0 && dist < innerR) {
          if (dist > 4.2) g.clear(CX + dx, y, CZ + dz);
          continue;
        }

        const ang = Math.atan2(dz, dx);
        const isLowerRim = y <= 54;
        const isUpperCollar = y >= 80;
        const isSunRay = Math.abs(Math.sin(ang * 4)) < 0.16;
        const isEnamelMedallion = (y >= 62 && y <= 69) && Math.abs(Math.cos(ang * 2)) < 0.25 && dist >= outerR - 1.5;

        if (isEnamelMedallion) {
          const col = y === 65 || y === 66 ? PAL.tourneyScarlet : PAL.tourneyDeepRed;
          setSafe(g, CX + dx, y, CZ + dz, col, 'glaze');
        } else if (isLowerRim || isUpperCollar) {
          const isBead = Math.abs(Math.sin(ang * 8)) < 0.25 && y === 53;
          const col = isBead || y === 52 || y === 82 ? PAL.goldHighlight : PAL.goldBright;
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        } else if (isSunRay) {
          const col = dist > outerR - 1.4 ? PAL.goldHighlight : PAL.goldBright;
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        } else {
          // Polished tourney-steel bell panels framed by golden filigree rays
          const col = dist > outerR - 1.3
            ? ((y % 4 === 0) ? PAL.goldMid : PAL.steelBright)
            : PAL.steelMid;
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        }
      }
    }
  }
}

function buildSpiralPaintedConicalShaft(g) {
  // Long conical ash-wood tourney shaft painted in crisp red-white-gold barber-pole spirals (y = 83..210)
  for (let y = 83; y <= 210; y++) {
    const t = (y - 83) / (210 - 83); // 0 -> 1
    // Smooth conical taper from r = 5.4 down to r = 2.25 (guarantees solid >= 4x4 at coronet neck)
    const r = 5.4 - t * 3.15;
    const rad = Math.ceil(r);
    const twist = (y - 83) * 0.11;

    for (let dz = -rad; dz <= rad; dz++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const dist = Math.hypot(dx, dz);
        if (dist > r) continue;

        if (dist < r - 1.35) {
          setSafe(g, CX + dx, y, CZ + dz, PAL.woodDark, 'timber');
          continue;
        }

        const ang = Math.atan2(dz, dx);
        // Normalized helical stripe phase in [0..1) with 2 full red/white spirals around circumference
        const phase = (((ang * 2 + twist) / (Math.PI * 2)) % 1 + 1) % 1;

        // Crisp gilded-gold border ribbon separating every red & white spiral stripe
        const isGoldBorder = phase < 0.09 || (phase >= 0.46 && phase < 0.55) || phase >= 0.96;
        if (isGoldBorder) {
          const col = (y % 4 === 0) ? PAL.goldHighlight : PAL.goldBright;
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        } else if (phase < 0.46) {
          // Royal tournament crimson spiral stripe
          const col = (phase > 0.22 && phase < 0.34) ? PAL.tourneyScarlet : (phase < 0.16 ? PAL.tourneyDeepRed : PAL.tourneyCrimson);
          setSafe(g, CX + dx, y, CZ + dz, col, 'timber');
        } else {
          // Heraldic ivory-white spiral stripe
          const col = (phase > 0.68 && phase < 0.82) ? PAL.tourneyWhite : PAL.tourneyCream;
          setSafe(g, CX + dx, y, CZ + dz, col, 'timber');
        }
      }
    }
  }
}

function buildBluntedCoronetSafetyTip(g) {
  // 1. Forged steel & gilded-gold coronel socket collar (y = 208..217)
  for (let y = 208; y <= 217; y++) {
    const isRing = y === 209 || y === 213 || y === 217;
    const r = isRing ? 3.2 : (y >= 214 ? 2.85 : 2.6);
    const rad = Math.ceil(r);
    for (let dz = -rad; dz <= rad; dz++) {
      for (let dx = -rad; dx <= rad; dx++) {
        if (Math.hypot(dx, dz) > r) continue;
        const col = isRing
          ? PAL.goldHighlight
          : (y >= 215 ? PAL.steelBright : PAL.steelMid);
        setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
      }
    }
  }

  // 2. Three outward-flaring blunted royal coronet safety prongs (120 deg apart, y = 218..TIP_Y)
  const prongAngles = [
    Math.PI * 0.5,
    Math.PI * 0.5 + (Math.PI * 2) / 3,
    Math.PI * 0.5 + (Math.PI * 4) / 3,
  ];

  // Clear hollow center between the 3 safety prongs above y = 218
  for (let y = 218; y <= TIP_Y; y++) {
    const t = (y - 218) / (TIP_Y - 218); // 0 -> 1
    const flareR = 1.6 + Math.pow(t, 1.15) * 2.4; // flares cleanly outward from 1.6 to 4.0
    const isBluntPad = y >= TIP_Y - 2;

    for (const ang of prongAngles) {
      const px = CX + Math.cos(ang) * flareR;
      const pz = CZ + Math.sin(ang) * flareR;
      const prongR = isBluntPad ? 1.55 : 1.25;
      for (let dz = -2; dz <= 2; dz++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.hypot(dx, dz) > prongR) continue;
          // Blunt flat-topped crown pad gilded in gold/bright steel so it's unmistakably a safe coronel
          const col = isBluntPad
            ? (y === TIP_Y ? PAL.goldHighlight : PAL.steelEdge)
            : (y % 2 === 0 ? PAL.steelBright : PAL.steelMid);
          setSafe(g, px + dx, y, pz + dz, col, 'forged_metal');
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  });

  buildCounterweightAndGripNeck(g);
  buildGildedTrumpetVamplate(g);
  buildSpiralPaintedConicalShaft(g);
  buildBluntedCoronetSafetyTip(g);

  return finish(assetId, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export const spec = Object.freeze({
  id,
  name: '钝冠比武骑枪',
  nameZh: '钝冠比武骑枪',
  nameEn: 'Blunted Coronet Tourney Lance',
  category: 'weapon',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
