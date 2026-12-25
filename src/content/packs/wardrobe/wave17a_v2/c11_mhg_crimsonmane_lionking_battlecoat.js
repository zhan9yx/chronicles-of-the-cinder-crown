/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_mhg_crimsonmane_lionking_battlecoat.js
 * Hero Wearable v3 Upper Outfit (outer_top, L3): Crimsonmane Crag-Lion Battlecoat.
 * Tailored anatomically to `body_cage_8head_v1` superellipse torso (p=2.40) and arm
 * (p=2.25) contours with zero `shoulder.L/R` voxel bricks for zero-push multi-race fit:
 * flared slate-grey battlecoat with 4-way stride/tail vents, crag-brass hem embroidery,
 * studded leather war-belt & lion-crest clasp, gold-piped lapels, forged-metal chest
 * gorget, layered crimson-and-ember lionmane fur mantle, articulated battlecoat sleeves
 * with crimson fur shoulder caps, and fluted forged-iron & brass war-bracer cuffs.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const COAT_ID = 'c11_mhg_crimsonmane_lionking_battlecoat';
const CELL_M = 0.01;
const COAT_MATS = Object.freeze(['fur', 'fabric', 'forged_metal', 'brass']);
const UNCOVERED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const RIG_BONES = Object.freeze([
  'spine', 'chest',
  'upperArm.L', 'upperArm.R',
  'forearm.L', 'forearm.R',
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: COAT_ID,
  entryId: COAT_ID,
  label: 'Crimsonmane Crag-Lion Battlecoat',
  labelZh: '赤鬃狮王战袍',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  mountSlot: 'outer_top',
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: 0.025,
  clearanceM: 0.025,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL_M,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'fur',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: RIG_BONES,
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: UNCOVERED,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'trim']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

// Exact `body_cage_8head_v1` HeroBody torso/pelvis/neck profiles (cm):
// [y, cx, cz, halfW, frontDepth, backDepth]
const HERO_TORSO_RINGS = Object.freeze([
  [85, 0, 0.1, 16.4, 8.5, 9.6],
  [89, 0, 0.0, 15.9, 8.4, 9.7],
  [94, 0, -0.1, 17.1, 8.9, 10.0],
  [99, 0, -0.5, 15.4, 9.0, 8.7],
  [104, 0, -0.6, 14.1, 8.6, 7.8],
  [110, 0, -1.0, 14.7, 9.4, 8.1],
  [117, 0, -1.3, 16.5, 10.4, 8.5],
  [126, 0, -1.4, 18.7, 12.1, 9.5],
  [134, 0, -1.5, 19.2, 12.0, 10.0],
  [140, 0, -1.2, 18.6, 10.7, 9.1],
  [144, 0, -1.3, 16.05, 8.8, 7.9],
  [147, 0, -1.5, 10.3, 6.9, 6.0],
  [150, 0, -1.8, 6.05, 4.8, 5.0],
]);

// Right-side (+X) exact HeroBody arm curves (cm), mirrored cleanly for left (-X)
const HERO_ARM_RINGS = Object.freeze([
  [93, 30.5, 3.6, 2.7, 3.2, 3.1],
  [97, 29.8, 2.9, 2.8, 3.3, 3.2],
  [103, 28.9, 1.4, 3.4, 3.8, 3.7],
  [108, 27.7, -0.3, 4.2, 5.0, 4.4],
  [112, 26.7, -1.4, 4.1, 4.7, 4.7],
  [120, 25.0, -2.1, 4.5, 5.1, 5.3],
  [129, 23.1, -1.9, 5.1, 6.7, 5.5],
  [136, 20.9, -1.3, 5.9, 6.5, 6.3],
  [141, 19.5, -1.1, 5.2, 5.9, 5.6],
  [143, 18.4, -1.5, 3.35, 3.9, 3.9],
]);

function sampleRings(rings, y) {
  const cy = y + 0.5;
  if (cy <= rings[0][0]) return rings[0];
  if (cy >= rings[rings.length - 1][0]) return rings[rings.length - 1];
  let idx = 0;
  while (idx < rings.length - 2 && cy > rings[idx + 1][0]) idx += 1;
  const a = rings[idx];
  const b = rings[idx + 1];
  const t = (cy - a[0]) / Math.max(1e-6, b[0] - a[0]);
  return [
    cy,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
    a[3] + (b[3] - a[3]) * t,
    a[4] + (b[4] - a[4]) * t,
    a[5] + (b[5] - a[5]) * t,
  ];
}

function buildCoatPalette(cfg) {
  const src = cfg?.dyePalette && typeof cfg.dyePalette === 'object' ? cfg.dyePalette : {};
  const coat = normalizeHexNumber(src.primary, 0x484b52);
  const mane = normalizeHexNumber(src.secondary, 0xb22a20);
  const brass = normalizeHexNumber(src.accent, 0xd19f42);
  const metal = normalizeHexNumber(src.metal, 0x2d323a);
  const sash = normalizeHexNumber(src.trim, 0x5c3624);
  return {
    primary: hexNumberToString(coat),
    secondary: hexNumberToString(mane),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(metal),
    trim: hexNumberToString(sash),
    hex: {
      coat,
      coatDark: scaleLinearHex(coat, 0.72),
      coatLit: scaleLinearHex(coat, 1.22),
      mane,
      maneFlare: scaleLinearHex(mane, 1.32),
      maneEmber: 0xe66a2e,
      maneDeep: scaleLinearHex(mane, 0.62),
      brass,
      brassBright: scaleLinearHex(brass, 1.22),
      brassDeep: scaleLinearHex(brass, 0.70),
      metal,
      ironEdge: scaleLinearHex(metal, 1.65),
      ironDark: scaleLinearHex(metal, 0.72),
      sash,
      sashDark: scaleLinearHex(sash, 0.72),
      lining: 0x7c1f1a,
    },
  };
}

function craftTone(hex, x, y, z, phase = 0) {
  const warp = ((x * 3 + z) & 3) === 0 ? 0.96 : 1.03;
  const weft = (y & 3) === 0 ? 0.96 : 1.02;
  const grain = 1 + 0.055 * Math.sin(x * 0.45 + y * 0.28 + phase);
  const block = ((((Math.floor(x / 2) * 92837111) ^ (Math.floor(y / 2) * 689287499) ^ (Math.floor(z / 2) * 283923481)) >>> 0) % 5 - 2) * 0.016;
  return scaleLinearHex(hex, warp * weft * grain + block) & 0xffffff;
}

function coatTorsoEnvelope(y, ax) {
  const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
  const isSkirt = y <= 98;
  const isBelt = y >= 99 && y <= 104;
  let clearX = 1.12;
  let clearF = 1.3;
  let clearB = 1.35;
  let wall = 1.1;

  if (isSkirt) {
    // Tailored split battlecoat skirt tails hugging front/sides tightly while clearing rear-lateral hips
    const drop = (98 - y) / 11;
    clearX = 1.72 + drop * 0.45;
    clearF = 1.18 + drop * 0.15;
    clearB = 1.88 + drop * 0.55;
    wall = 1.04;
  } else if (isBelt) {
    clearX = 1.38;
    clearF = 1.45;
    clearB = 1.48;
    wall = 1.24;
  } else if (y <= 115) {
    clearX = 1.48;
    clearF = 1.42;
    clearB = 1.48;
    wall = 1.1;
  } else if (y <= 128) {
    clearX = 1.08;
    clearF = 1.38;
    clearB = 1.42;
  } else if (y <= 139) {
    clearX = 0.98;
    clearF = 1.06;
    clearB = 1.14;
  } else {
    clearX = 0.98;
    clearF = 1.02;
    clearB = 1.08;
    wall = 1.04;
  }

  const spineW = Math.max(0, 1 - (ax / 19.0) ** 2);
  const chestW = Math.max(0, 1 - (ax / 16.0) ** 2);
  const bellyBoostF = y <= 115
    ? (y <= 97 ? 2.55 : y <= 107 ? 3.55 : 2.35) * spineW
    : (y <= 124 ? 1.55 * chestW : 0);
  const hipBackW = Math.max(0, 1 - (ax / 24.0) ** 2);
  const backBoostB = y <= 115
    ? (y <= 95 ? 5.1 * hipBackW : y <= 104 ? 3.25 * spineW : 2.45 * spineW)
    : (y <= 139 ? 1.85 * chestW : 0.65 * chestW);

  const inRx = bodyRx + clearX;
  const inFront = bodyFront + clearF + bellyBoostF;
  const inBack = bodyBack + clearB + backBoostB;
  return {
    cz,
    bodyRx,
    bodyFront,
    bodyBack,
    inRx,
    inFront,
    inBack,
    outRx: inRx + wall,
    outFront: inFront + wall,
    outBack: inBack + wall,
  };
}

class LionBattlecoatComposer {
  constructor(palette) {
    this.hex = palette.hex;
    this.cells = new Map();
  }

  plot(x, y, z, color, material, bone, region) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 85 || iy > 152 || Math.abs(ix) > 40 || Math.abs(iz) > 22) return;
    this.cells.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone,
      region,
    });
  }

  sculptBodyShell() {
    const torsoPow = 2.4;
    for (let y = 87; y <= 145; y += 1) {
      const env0 = coatTorsoEnvelope(y, 0);
      const isSkirt = y <= 98;
      const isBelt = y >= 99 && y <= 104;
      const bone = y <= 115 ? 'spine' : 'chest';

      const zLo = Math.floor(env0.cz - env0.outBack - 2);
      const zHi = Math.ceil(env0.cz + env0.outFront + 2);
      const xLo = Math.floor(-env0.outRx - 2);
      const xHi = Math.ceil(env0.outRx + 2);

      for (let z = zLo; z <= zHi; z += 1) {
        const dz = z + 0.5 - env0.cz;
        for (let x = xLo; x <= xHi; x += 1) {
          const dx = x + 0.5;
          const ax = Math.abs(dx);
          const env = coatTorsoEnvelope(y, ax);

          const rOutZ = dz >= 0 ? env.outFront : env.outBack;
          const rInZ = dz >= 0 ? env.inFront : env.inBack;
          const nzO = Math.abs(dz) / rOutZ;
          if (nzO > 1.0) continue;
          const nzI = Math.abs(dz) / rInZ;
          const qO = (ax / env.outRx) ** torsoPow + nzO ** torsoPow;
          if (qO > 1.0) continue;
          const qI = (ax / env.inRx) ** torsoPow + nzI ** torsoPow;
          if (qI < 1.0) continue;

          // 4-way split equestrian battlecoat tails clearing thighs, hanging hands, & tiefling tail
          if (isSkirt && y <= 96 && ax > 15.2 && dz > -6.8 && dz < 5.0) continue; // side stride vents
          if (isSkirt && y <= 95 && dz > 3.5 && ax < 4.6 + (95 - y) * 0.28) continue; // front riding V-split
          if (isSkirt && y <= 96 && dz < -4.0 && ax < 4.6 + (96 - y) * 0.14) continue; // rear tail vent

          // Open V-neck front collar opening so throat/collarbone stay crisp
          if (y >= 137 && dz > 2.0 && ax < 1.6 + (y - 137) * 0.65) continue;
          if (y >= 144 && (dz > 1.0 || (ax < 6.4 && dz > -5.5))) continue;

          // Clean curved armhole & lower ribcage arm-channel openings matching Pilot A
          if (y >= 116 && y <= 145) {
            const armArch = Math.max(0, 1 - Math.abs(y - 132) / 15);
            const zLoArm = -6.8 - armArch * 1.4;
            const zHiArm = 5.4 + armArch * 1.4;
            const maxSideX = y <= 122 ? 15.8 : (y >= 143 ? 13.8 : env.bodyRx - 2.6);
            if (ax > maxSideX && dz > zLoArm && dz < zHiArm) continue;
          }
          if (y >= 96 && y <= 115 && ax > 14.8 && dz > -8.6 && dz < 4.5) continue;

          const region = bone === 'spine' ? 'ABDOMEN' : (dz < -1 ? 'BACK' : 'CHEST');

          // Studded leather war-belt with gilded brass lion-crest clasp (y = 99..104)
          if (isBelt) {
            const isBuckleFrame = dz > 5.0 && ax <= 3.4 && (y === 99 || y === 104 || ax >= 2.2);
            const isBuckleCore = dz > 5.0 && ax < 1.6 && y >= 100 && y <= 103;
            const isBeltLoop = dz > 3.0 && ax >= 5.2 && ax <= 6.6;
            if (isBuckleFrame) {
              this.plot(x, y, z, craftTone(this.hex.brassBright, x, y, z, 0.3), 'brass', bone, region);
            } else if (isBuckleCore) {
              const isCrest = ((Math.round(ax) + y) & 1) === 0;
              this.plot(x, y, z, craftTone(isCrest ? this.hex.maneFlare : this.hex.brass, x, y, z, 0.2), isCrest ? 'fur' : 'brass', bone, region);
            } else if (isBeltLoop) {
              this.plot(x, y, z, craftTone(this.hex.ironEdge, x, y, z, 0.1), 'forged_metal', bone, region);
            } else {
              const stud = y === 101 && Math.abs(x) % 5 === 0 && dz > -4;
              this.plot(
                x,
                y,
                z,
                craftTone(stud ? this.hex.brass : (y === 99 || y === 104 ? this.hex.sashDark : this.hex.sash), x, y, z, 0),
                stud ? 'brass' : 'fur',
                bone,
                region,
              );
            }
            continue;
          }

          // Cracked-rock crag-brass hem embroidery border along lower split coat tails (y = 87..91)
          if (isSkirt && y <= 91) {
            const phi = Math.atan2(dz, dx);
            const crack = Math.sin(phi * 14 + y * 0.85) > 0.05 || y === 87;
            const col = crack ? (y === 87 ? this.hex.brassBright : this.hex.brass) : this.hex.coatDark;
            this.plot(x, y, z, craftTone(col, x, y, z, 0.2), crack ? 'brass' : 'fabric', bone, region);
            continue;
          }

          // Crimson lining peek along skirt slit edges & upper lapel edges
          const nearFrontSlit = isSkirt && y <= 95 && dz > 3.5 && ax < 6.0 + (95 - y) * 0.28;
          const nearRearSlit = isSkirt && y <= 96 && dz < -4.0 && ax < 5.8 + (96 - y) * 0.14;
          if (nearFrontSlit || nearRearSlit) {
            this.plot(x, y, z, craftTone(y % 2 === 0 ? this.hex.brass : this.hex.lining, x, y, z, 0.4), y % 2 === 0 ? 'brass' : 'fabric', bone, region);
            continue;
          }

          // Gold-piped vertical battlecoat lapels & crimson center storm placket (y = 105..137)
          if (!isSkirt && dz > 5.0 && y <= 137) {
            if (Math.abs(ax - 3.8) <= 0.95) {
              this.plot(x, y, z, craftTone(this.hex.brassBright, x, y, z, 0.3), 'brass', bone, region);
              continue;
            }
            if (ax < 2.2) {
              const isStud = (y % 4 === 1) && ax < 1.1;
              this.plot(x, y, z, craftTone(isStud ? this.hex.brass : this.hex.lining, x, y, z, 0.1), isStud ? 'brass' : 'fabric', bone, region);
              continue;
            }
          }

          // Subtle woven slate-grey battlecoat panels with dorsal seam & pleat shading
          const isBackSeam = dz < -5 && (ax < 1.0 || Math.abs(ax - 7.5) < 0.8);
          const baseCol = isBackSeam
            ? this.hex.coatDark
            : dz < -2
              ? this.hex.coatDark
              : ((x + y) % 7 === 0 ? this.hex.coatLit : this.hex.coat);
          this.plot(x, y, z, craftTone(baseCol, x, y, z, y <= 105 ? 0.5 : 0), 'fabric', bone, region);
        }
      }
    }
  }

  forgeGorget() {
    // Conformal forged-metal chest gorget seated directly onto the upper chest superellipse (y = 127..138)
    const torsoPow = 2.4;
    for (let y = 127; y <= 138; y += 1) {
      for (let x = -9; x <= 8; x += 1) {
        const dx = x + 0.5;
        const ax = Math.abs(dx);
        // Arched neckline cutout at top center
        if (y >= 134 && ax <= 2.2 + (y - 134) * 0.72) continue;
        // Tapered chevron bottom edge
        if (y === 127 && ax > 5.5) continue;
        if (y === 128 && ax > 7.2) continue;

        const env = coatTorsoEnvelope(y, ax);
        const u = Math.min(0.95, ax / env.outRx);
        const zSurf = Math.min(13, Math.round(env.cz + env.outFront * Math.pow(Math.max(0, 1 - u ** torsoPow), 1 / torsoPow)));
        const isBorder = y === 127 || y === 138 || ax >= 7.6 || (y === 134 && ax <= 3.6);
        const isRidge = y === 132 || (Math.abs(ax - 4.2) < 0.8 && y <= 134);
        const col = isBorder
          ? this.hex.brassBright
          : isRidge
            ? this.hex.ironEdge
            : this.hex.metal;
        const mat = isBorder ? 'brass' : 'forged_metal';
        this.plot(x, y, zSurf, craftTone(col, x, y, zSurf, 0.2), mat, 'chest', 'CHEST');
        if (isBorder || (ax <= 4.5 && y >= 129 && y <= 133)) {
          this.plot(x, y, Math.min(14, zSurf + 1), craftTone(isBorder ? this.hex.brass : this.hex.ironEdge, x, y, zSurf + 1, 0.4), isBorder ? 'brass' : 'forged_metal', 'chest', 'CHEST');
        }
      }
    }
  }

  weaveManeRuff() {
    // Regal snug crimson-and-ember lionmane fur mantle hugging the real upper torso/neck taper (y = 133..148, chest)
    // Zero shoulder.L/R bricks, zero hovering red donut gap!
    const torsoPow = 2.35;
    for (let y = 133; y <= 147; y += 1) {
      const [, , cz, bodyRx, bodyFront, bodyBack] = sampleRings(HERO_TORSO_RINGS, y);
      const f = (y - 133) / 14;
      const inRx = bodyRx + 0.96;
      const inFront = bodyFront + 1.0;
      const inBack = bodyBack + 1.08 + (y <= 140 ? 0.9 : 0);
      const baseThick = y >= 145 ? 1.25 : (y >= 139 ? 1.55 : 1.4);

      const xLo = Math.floor(-(inRx + baseThick + 3));
      const xHi = Math.ceil(inRx + baseThick + 3);
      const zLo = Math.floor(cz - (inBack + baseThick + 3));
      const zHi = Math.ceil(cz + (inFront + baseThick + 2));

      for (let z = zLo; z <= zHi; z += 1) {
        const dz = z + 0.5 - cz;
        for (let x = xLo; x <= xHi; x += 1) {
          const dx = x + 0.5;
          const ax = Math.abs(dx);
          const angle = Math.atan2(dz, dx);
          // Keep front chest/gorget & throat open so forged gorget reads cleanly
          if (dz > 3.2 && y >= 136) continue;
          if (dz > 1.2 && ax < 7.0) continue;
          if (y >= 146 && dz > -1.5) continue;

          // Clear lateral armhole / shoulder sweep cleanly so sleeves move freely on arms_raise
          if (y <= 144 && ax > 13.8 && dz > -7.0 && dz < 6.0) continue;
          if (y <= 139 && ax > 15.6 && dz > -8.0) continue;

          // Layered organic lionmane tuft locks (jagged shaggy lower drape + flared crimson collar locks)
          const tuft = Math.sin(angle * 11 + y * 0.55) * 0.72 + Math.cos(angle * 7 - y * 0.35) * 0.42;
          if (y <= 136 && tuft < -0.15) continue;
          const lockThick = Math.max(1.05, baseThick + tuft * 0.55);

          const outRx = inRx + lockThick;
          const outFront = inFront + lockThick * 0.75;
          const outBack = inBack + lockThick;
          const rOutZ = dz >= 0 ? outFront : outBack;
          const rInZ = dz >= 0 ? inFront : inBack;

          const qO = (ax / outRx) ** torsoPow + (Math.abs(dz) / rOutZ) ** torsoPow;
          if (qO > 1.0) continue;
          const qI = (ax / inRx) ** torsoPow + (Math.abs(dz) / rInZ) ** torsoPow;
          if (qI < 1.0) continue;

          // Keep rear bounding box strictly within baseline Z budget (z >= -18)
          if (z < -18) continue;

          const col = tuft > 0.75
            ? this.hex.maneEmber
            : tuft > 0.25
              ? this.hex.maneFlare
              : (dz < -10 && f < 0.5 ? this.hex.maneDeep : this.hex.mane);
          this.plot(x, y, z, craftTone(col, x, y, z, angle), 'fur', 'chest', dz < -1 ? 'BACK' : 'CHEST');
        }
      }
    }
  }

  buildArmsAndCuffs() {
    const armPow = 2.25;
    const torsoPow = 2.4;

    for (const sgn of [-1, 1]) {
      const side = sgn < 0 ? 'L' : 'R';
      const uaBone = `upperArm.${side}`;
      const faBone = `forearm.${side}`;
      const uaReg = `UPPER_ARM_${side}`;
      const faReg = `FOREARM_${side}`;

      // 1. Tailored upper-arm battlecoat sleeve + crimson fur shoulder cap (y = 113..140)
      for (let y = 113; y <= 140; y += 1) {
        const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
        const [, , torsoCz, torsoRx, torsoFront, torsoBack] = sampleRings(HERO_TORSO_RINGS, y);
        const cx = armCxR * sgn;
        const cz = armCz;

        const isFurCap = y >= 135;
        const elbowEase = y <= 122 ? (123 - y) * 0.14 : 0;
        const inRxLatBase = armRx + 1.82 + elbowEase * 0.35;
        const inRxLatRear = armRx + 2.22 + elbowEase;
        const inRxMed = armRx + 1.0;
        const inFront = armFront + 0.88;
        const inBackBase = armBack + 1.62;
        const inBackOuter = armBack + 1.98 + elbowEase * 0.45;
        const wall = isFurCap ? 1.12 : 1.02;

        const maxX = Math.max(inRxLatRear, inRxMed) + wall;
        const maxB = inBackOuter + wall;
        const xLo = Math.floor(cx - maxX - 1);
        const xHi = Math.ceil(cx + maxX + 1);
        const zLo = Math.floor(cz - maxB - 1);
        const zHi = Math.ceil(cz + inFront + wall + 1);

        for (let z = zLo; z <= zHi; z += 1) {
          const dz = z + 0.5 - cz;
          const isRear = dz < 0;
          for (let x = xLo; x <= xHi; x += 1) {
            const dx = x + 0.5 - cx;
            const isOuter = dx * sgn >= 0;
            const rInX = isOuter ? (isRear ? inRxLatRear : inRxLatBase) : inRxMed;
            const rOutX = rInX + wall;
            const rInZ = isRear ? (isOuter ? inBackOuter : inBackBase) : inFront;
            const rOutZ = rInZ + wall;
            const nzO = Math.abs(dz) / rOutZ;
            if (nzO > 1.0) continue;
            const nzI = Math.abs(dz) / rInZ;
            const qO = (Math.abs(dx) / rOutX) ** armPow + nzO ** armPow;
            if (qO > 1.0) continue;
            const qI = (Math.abs(dx) / rInX) ** armPow + nzI ** armPow;
            if (qI < 1.0) continue;

            // Strictly clear torso ribcage & medial axilla across narrow/compact races
            const worldAbsX = Math.abs(x + 0.5);
            const torsoDz = z + 0.5 - torsoCz;
            const torsoRz = torsoDz >= 0 ? torsoFront : torsoBack;
            if ((worldAbsX / (torsoRx + 2.5)) ** torsoPow + (Math.abs(torsoDz) / (torsoRz + 2.3)) ** torsoPow < 1.0) continue;
            if (dx * sgn < -armRx * 0.4 && worldAbsX < 21.8) continue;
            if (worldAbsX < torsoRx + 2.2 && Math.abs(torsoDz) < torsoRz + 1.5) continue;

            if (isFurCap) {
              const tuft = Math.sin(y * 0.9 + dz * 0.7) + Math.cos(dx * 0.6);
              const isTrimBand = y === 135;
              const col = isTrimBand
                ? this.hex.brass
                : tuft > 0.65
                  ? this.hex.maneFlare
                  : tuft < -0.55
                    ? this.hex.maneDeep
                    : this.hex.mane;
              this.plot(x, y, z, craftTone(col, x, y, z, sgn * 0.3), isTrimBand ? 'brass' : 'fur', uaBone, uaReg);
            } else {
              const isOuterSeam = isOuter && Math.abs(dz) < 1.3;
              const isElbowGuard = y >= 114 && y <= 120 && dz < 0.2 && dx * sgn > -1.0;
              const col = isOuterSeam
                ? this.hex.brass
                : isElbowGuard
                  ? this.hex.metal
                  : (y % 4 === 0 ? this.hex.coatLit : this.hex.coat);
              const mat = isOuterSeam ? 'brass' : (isElbowGuard ? 'forged_metal' : 'fabric');
              this.plot(x, y, z, craftTone(col, x, y, z, sgn * 0.5), mat, uaBone, uaReg);
            }
          }
        }
      }

      // 2. Heavy fluted forged-iron & gilded-brass war-bracer cuff (y = 104..112, forearm.L/R)
      // Tracks the shared HeroBody + standalone NPC forearm contour so all 12 races hit [0,0,0] push
      // with snug green sleeve clearance (<= 35mm p90) and crisp wrist articulation!
      for (let y = 104; y <= 112; y += 1) {
        const [, armCxR, armCz, armRx, armFront, armBack] = sampleRings(HERO_ARM_RINGS, y);
        const cx = armCxR * sgn;
        const cz = armCz;
        const tLow = (112 - y) / 8; // 0 at elbow (y=112) -> 1 at cuff rim (y=104)

        const isRim = y <= 105 || y >= 111;
        const isFlaredLip = y === 104 || y === 112;
        const npcAntSweep = tLow * tLow * 1.1 + tLow * 0.9;
        const inRxLatBase = armRx + (isFlaredLip ? 1.92 : 1.78) + (y >= 109 ? 0.45 : 0);
        const inRxLatRear = armRx + (isFlaredLip ? 2.1 : 1.96) + (y >= 109 ? 0.42 : 0);
        const inRxMed = armRx + 1.06;
        const inFront = armFront + (y >= 109 ? 2.05 : 1.22) + npcAntSweep;
        const inBackBase = armBack + 1.65;
        const inBackOuter = armBack + (y >= 109 ? 2.15 : 1.92);
        const wall = isRim ? 1.18 : 1.04;

        const maxX = Math.max(inRxLatRear, inRxMed) + wall;
        const maxB = inBackOuter + wall;
        const xLo = Math.floor(cx - maxX - 1);
        const xHi = Math.ceil(cx + maxX + 1);
        const zLo = Math.floor(cz - maxB - 1);
        const zHi = Math.ceil(cz + inFront + wall + 1);

        for (let z = zLo; z <= zHi; z += 1) {
          const dz = z + 0.5 - cz;
          const isRear = dz < 0;
          for (let x = xLo; x <= xHi; x += 1) {
            const dx = x + 0.5 - cx;
            const isOuter = dx * sgn >= 0;
            const rInX = isOuter ? (isRear ? inRxLatRear : inRxLatBase) : inRxMed;
            const rOutX = rInX + wall;
            const rInZ = isRear ? (isOuter ? inBackOuter : inBackBase) : inFront;
            const rOutZ = rInZ + wall;
            const nzO = Math.abs(dz) / rOutZ;
            if (nzO > 1.0) continue;
            const nzI = Math.abs(dz) / rInZ;
            const qO = (Math.abs(dx) / rOutX) ** armPow + nzO ** armPow;
            if (qO > 1.0) continue;
            const qI = (Math.abs(dx) / rInX) ** armPow + nzI ** armPow;
            if (qI < 1.0) continue;

            // Keep medial forearm clear of hips/waist on compact races (halfling/gnome)
            if (Math.abs(x + 0.5) < 23.0 && dx * sgn < -armRx * 0.25) continue;

            const isOuterFlute = isOuter && Math.abs(dz) < 1.2;
            const isMidBand = y === 107;
            const col = isRim || isOuterFlute
              ? (y === 102 || y === 111 ? this.hex.brassBright : this.hex.brass)
              : isMidBand
                ? this.hex.ironEdge
                : (y % 3 === 0 ? this.hex.ironEdge : this.hex.metal);
            const mat = isRim || isOuterFlute ? 'brass' : 'forged_metal';
            this.plot(x, y, z, craftTone(col, x, y, z, sgn * 0.7), mat, faBone, faReg);
          }
        }
      }
    }
  }

  finalize() {
    const groups = new Map();
    for (const v of this.cells.values()) {
      let arr = groups.get(v.bone);
      if (!arr) {
        arr = [];
        groups.set(v.bone, arr);
      }
      arr.push(v);
    }
    const wearableParts = [];
    for (const bone of RIG_BONES) {
      const voxels = groups.get(bone);
      if (voxels && voxels.length > 0) wearableParts.push({ bone, voxels });
    }
    return {
      id: COAT_ID,
      name: ASSET_ENTRY.label,
      voxelSizeMeters: CELL_M,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: 3,
      occludesBodyRegions: [],
      wearableParts,
    };
  }
}

function buildDisplayGrid(wearable, lodLevel) {
  const all = wearable.wearableParts.flatMap((p) => p.voxels);
  let loX = Infinity;
  let loY = Infinity;
  let loZ = Infinity;
  let hiX = -Infinity;
  let hiY = -Infinity;
  let hiZ = -Infinity;
  const s = lodLevel >= 1 ? 2 : 1;
  const dedup = new Map();
  for (const v of all) {
    const x = s > 1 ? Math.floor(v.x / s) : v.x;
    const y = s > 1 ? Math.floor(v.y / s) : v.y;
    const z = s > 1 ? Math.floor(v.z / s) : v.z;
    const key = `${x},${y},${z}`;
    if (dedup.has(key)) continue;
    dedup.set(key, { x, y, z, color: v.color, material: v.material });
    if (x < loX) loX = x;
    if (y < loY) loY = y;
    if (z < loZ) loZ = z;
    if (x > hiX) hiX = x;
    if (y > hiY) hiY = y;
    if (z > hiZ) hiZ = z;
  }
  const lut = new Map();
  COAT_MATS.forEach((key, idx) => lut.set(key, idx + 1));
  const g = new VoxelCraftGrid(
    Math.max(4, hiX - loX + 3),
    Math.max(4, hiY - loY + 3),
    Math.max(4, hiZ - loZ + 3),
    { voxelSizeMeters: CELL_M * s, materialKeys: COAT_MATS },
  );
  for (const v of dedup.values()) {
    g.set(v.x - loX + 1, v.y - loY + 1, v.z - loZ + 1, v.color, lut.get(v.material) || 1);
  }
  return g;
}

export function buildVisual(opts = {}) {
  const options = opts && typeof opts === 'object' ? opts : {};
  const palette = buildCoatPalette(options);
  const composer = new LionBattlecoatComposer(palette);
  composer.sculptBodyShell();
  composer.forgeGorget();
  composer.weaveManeRuff();
  composer.buildArmsAndCuffs();
  const wearable = composer.finalize();

  if (options.mode === 'wearable') return wearable;

  const lodLevel = options.lodLevel >= 1 || options.lod >= 1 ? 1 : 0;
  const grid = buildDisplayGrid(wearable, lodLevel);
  const handle = buildCraftAssetHandle(COAT_ID, grid, {
    lodLevel,
    id: COAT_ID,
    entryId: COAT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: 0.025,
    clearanceM: 0.025,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'fur',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  });
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? COAT_MATS.length },
    wearable,
    grid,
    materialKeys: COAT_MATS,
    dyePalette: palette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
