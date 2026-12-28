/**
 * @file src/content/packs/races_classes/standalone/race_frostspine_goliath.js
 * Standalone Tier C (0.010m) Rev C3 Modular V2 playable race module:
 * Frostspine Peak Goliath (`c2_rc_race_frostspine_goliath`, ref `c7_face_ridgeborn`).
 *
 * Pure JS, zero `three` imports, zero top-level build calls, 100% canonical semantic materials,
 * strong `nordic_square_04` brow/jaw, bald stone-domed cranium with crisp continuous carved
 * lithoderm frost-blue & basalt tribal stone markings (zero checkerboard noise), smooth
 * trapezius/shoulder silhouette without protruding knobs, mirror-symmetric LOD0/LOD1 glacial
 * eyes, and grounded heavy treaded highland boots.
 */

import {
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  HUMANOID_MATERIAL_KEYS as _MOD_MATERIAL_KEYS,
  VOXEL_SIZE_METERS as _MOD_VOXEL_SIZE_METERS,
  assembleModularRace,
  createModularRaceContracts,
  createStyleVariants,
  resolveModularRaceMode,
} from '../modular_parts/_modular_race_runtime.js';
import {
  GOLIATH_LITHIC_MARK_ID,
} from '../modular_parts/goliath_parts.js';

export const ASSET_ID = 'c2_rc_race_frostspine_goliath';
export const PACK_ID = 'pack_c2_races_classes_builds';
export const REF_FACE_ID = 'c7_face_ridgeborn';
export const VOXEL_SIZE_METERS = _MOD_VOXEL_SIZE_METERS;

const CANONICAL_MATERIAL_REMAP = Object.freeze({
  woven_cloth: 'fabric',
  silk_trim: 'silk',
  tanned_leather: 'leather',
  hair_strand: 'fur',
  forged_metal: 'forged_metal',
  matte_voxel: 'stone',
  fur: 'fur',
  brass_metal: 'brass',
  bone_horn: 'scale',
  wood_bow: 'timber',
  glaze_gem: 'glaze',
  linen_cloth: 'fabric',
});

const CANONICAL_MATERIAL_KEYS = Object.freeze(
  _MOD_MATERIAL_KEYS.map((k) => CANONICAL_MATERIAL_REMAP[k] ?? k)
);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'humanoid',
  archetype: 'heavy_biped',
  intelligenceTier: 'High',
  dignityTier: 'MischievousSocial',
});

export const ASSET_META = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  refFaceId: REF_FACE_ID,
  category: 'playable_race',
  name: 'Frostspine Peak Goliath',
  tier: 'C',
  revision: 'Rev C3 Modular V2',
  voxelSizeMeters: VOXEL_SIZE_METERS,
  statureMeters: 2.15,
  footPlaneY: 0,
  hasWeldedGear: false,
  modularV2: true,
  speciesTaxonomy: SPECIES_TAXONOMY,
  orientation: Object.freeze({ right: '+X', up: '+Y', front: '+Z' }),
  lodSteps: Object.freeze({ lod0: 1, lod1: 2, lod2: 4 }),
});

function registerExtraMaterialSlots(grid, extras) {
  let slot = 12; // 0-based index 12 -> 1-based slot 13
  for (const key of extras) {
    if (grid._matIndexByKey?.has(key)) continue;
    while (slot < 29 && !String(grid.materialKeys[slot] || '').startsWith('mat_slot_')) {
      slot += 1;
    }
    if (slot >= 29) break;
    grid.materialKeys[slot] = key;
    grid._matIndexByKey?.set(key, slot + 1);
    slot += 1;
  }
}

function canonicalizeGridMaterials(grid) {
  const keys = grid.materialKeys;
  const matteId = grid._matIndexByKey?.get('matte_voxel') ?? 6;
  const skinId = grid._matIndexByKey?.get('skin_living') ?? 32;
  const cells = grid.cells;
  for (let i = 0; i < cells.length; i += 1) {
    const v = cells[i];
    if (v === 0) continue;
    const mid = v >>> 24;
    if (mid === 0 || mid === matteId) {
      cells[i] = ((skinId << 24) | (v & 0x00ffffff)) >>> 0;
    }
  }
  for (let i = 0; i < keys.length; i += 1) {
    const next = CANONICAL_MATERIAL_REMAP[keys[i]];
    if (next) keys[i] = next;
  }
  if (grid._matIndexByKey instanceof Map) {
    grid._matIndexByKey.clear();
    for (let i = 0; i < keys.length; i += 1) {
      if (!grid._matIndexByKey.has(keys[i])) {
        grid._matIndexByKey.set(keys[i], i + 1);
      }
    }
  }
}

function findEyeMetrics(grid, cx) {
  const corneaId = grid._matIndexByKey?.get('eye_cornea') ?? 30;
  let minY = grid.dimY;
  let maxY = -1;
  let maxZ = -1;
  for (let y = Math.floor(grid.dimY * 0.65); y < grid.dimY; y += 1) {
    for (let z = Math.floor(grid.dimZ * 0.5); z < grid.dimZ; z += 1) {
      for (let x = cx - 8; x <= cx + 8; x += 1) {
        if (((grid.get(x, y, z) >>> 24) & 0xff) === corneaId) {
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  if (maxY < minY || maxZ < 2) return null;
  return { yBot: minY, yTop: maxY, corneaZ: maxZ, fz: maxZ + 1 };
}

function refineGoliathFaceAndEyes(grid, lm, irisHex, skinToneHex) {
  const cx = Math.floor(grid.dimX / 2);
  const cz = Math.floor(grid.dimZ / 2);
  const vs = VOXEL_SIZE_METERS;
  const corneaId = grid._matIndexByKey?.get('eye_cornea') ?? 30;
  const lidId = grid._matIndexByKey?.get('eyelid_skin') ?? 31;
  const skinId = grid._matIndexByKey?.get('skin_living') ?? 32;

  const em = findEyeMetrics(grid, cx);
  if (!em) return null;
  const { yBot, yTop, corneaZ, fz } = em;

  // 1. Replace warm orange cheek blush & orange lip tint with weathered granite-slate skin shading
  const graniteBase = skinToneHex; // 0x94a3b8
  const graniteHi = 0xb4c2d4;      // pale weathered granite brow & cheek plane
  const graniteShadow = 0x738299;  // carved slate jaw & under-cheek shadow
  const chinY = Math.round(lm.chinY / vs);
  const crownY = Math.round((lm.headCrownY + 0.03) / vs);

  for (let y = chinY; y <= crownY; y += 1) {
    for (let z = cz - 14; z <= fz + 3; z += 1) {
      for (let x = cx - 14; x <= cx + 14; x += 1) {
        if (!grid.inBounds(x, y, z)) continue;
        const v = grid.get(x, y, z);
        if (!v || ((v >>> 24) & 0xff) !== skinId) continue;
        const col = v & 0xffffff;
        const r = (col >>> 16) & 0xff;
        const b = col & 0xff;
        // Neutralize any salmon/orange-shifted cheek/lip voxels on cool granite-slate skin
        if (r > b - 2) {
          const dx = Math.abs(x - cx);
          const isCheekPlane = dx >= 4 && dx <= 7 && y >= yBot - 3 && y <= yBot - 1 && z >= fz - 2;
          const isJawUnder = y <= chinY + 2;
          const tone = isCheekPlane ? graniteHi : isJawUnder ? graniteShadow : graniteBase;
          grid.set(x, y, z, tone, 'skin_living');
        }
      }
    }
  }

  // Crisp neutral weathered-slate lips strictly on ODD Y (zero LOD1 chin bleed)
  const rawMouthY = yBot - 6;
  const mouthY = rawMouthY % 2 === 0 ? rawMouthY + 1 : rawMouthY;
  const lipCol = 0x627185;
  const lipCorner = 0x728196;
  for (let gx = -2; gx <= 2; gx += 1) {
    if (mouthY !== rawMouthY && ((grid.get(cx + gx, rawMouthY, fz) >>> 24) & 0xff) === skinId) {
      grid.set(cx + gx, rawMouthY, fz, graniteShadow, 'skin_living');
    }
    if (((grid.get(cx + gx, mouthY, fz) >>> 24) & 0xff) === skinId) {
      grid.set(cx + gx, mouthY, fz, Math.abs(gx) <= 1 ? lipCol : lipCorner, 'skin_living');
    }
  }

  // 2. Mirror-symmetric LOD0 & LOD1 Option B glacial frost-cyan eyes (blink-safe!)
  const rowOpen = (y, gx) => ((grid.get(cx + gx, y, corneaZ) >>> 24) & 0xff) === corneaId;
  const sclera = 0xe8edf2;
  const scleraShade = 0xcad4de;
  const pupil = 0x111a2b;
  const irisVivid = 0x38bdf8;
  const irisBright = 0x7dd3fc;
  const irisDeep = 0x0284c7;
  const catchlight = 0xe6f8ff;
  const upperLid = 0x364357;
  const lowerLid = 0x6e7d94;
  const wingCol = 0x455369;
  const yBotEven = yBot % 2 === 0;

  for (const sgn of [-1, 1]) {
    const cols = sgn < 0
      ? [
          { gx: -5, kind: 'sclera' },
          { gx: -4, kind: 'outerIris' },
          { gx: -3, kind: 'innerIris' },
          { gx: -2, kind: 'sclera' },
        ]
      : [
          { gx: 2, kind: 'sclera' },
          { gx: 3, kind: 'innerIris' },
          { gx: 4, kind: 'outerIris' },
          { gx: 5, kind: 'sclera' },
        ];

    for (const c of cols) {
      const ix = cx + c.gx;
      if (rowOpen(yTop, c.gx)) {
        // Put vivid ice-blue on whichever even-Y row downsample(2) picks at gx = +/-3!
        const frontTop = c.kind === 'sclera'
          ? scleraShade
          : yBotEven
            ? (c.kind === 'outerIris' ? catchlight : pupil)
            : (c.kind === 'outerIris' ? pupil : irisBright);
        const backTop = c.kind === 'sclera' ? sclera : irisBright;
        grid.set(ix, yTop, corneaZ, frontTop, 'eye_cornea');
        grid.set(ix, yTop, corneaZ - 1, backTop, 'eye_cornea');
      }
      if (rowOpen(yBot, c.gx)) {
        const frontBot = c.kind === 'sclera'
          ? sclera
          : yBotEven
            ? (c.kind === 'outerIris' ? irisDeep : irisVivid)
            : (c.kind === 'outerIris' ? catchlight : irisVivid);
        const backBot = c.kind === 'sclera' ? sclera : irisBright;
        grid.set(ix, yBot, corneaZ, frontBot, 'eye_cornea');
        grid.set(ix, yBot, corneaZ - 1, backBot, 'eye_cornea');
      }
      if (((grid.get(ix, yTop + 1, fz) >>> 24) & 0xff) === lidId) {
        grid.set(ix, yTop + 1, fz, upperLid, 'eyelid_skin');
      }
      if (((grid.get(ix, yBot - 1, fz) >>> 24) & 0xff) === lidId) {
        grid.set(ix, yBot - 1, fz, lowerLid, 'eyelid_skin');
      }
    }
    const wingX = cx + (sgn < 0 ? -6 : 6);
    if (((grid.get(wingX, yTop + 1, fz) >>> 24) & 0xff) === lidId) {
      grid.set(wingX, yTop + 1, fz, wingCol, 'eyelid_skin');
    }
  }

  return em;
}

function paintCarvedLithodermMarkings(grid, lm, em) {
  const cx = Math.floor(grid.dimX / 2);
  const cz = Math.floor(grid.dimZ / 2);
  const vs = VOXEL_SIZE_METERS;
  const skinId = grid._matIndexByKey?.get('skin_living') ?? 32;
  const eyeId = grid._matIndexByKey?.get('eye_cornea') ?? 30;
  const lidId = grid._matIndexByKey?.get('eyelid_skin') ?? 31;

  const lithicBasalt = 0x3b495e;   // carved dark slate-basalt tribal lithoderm band
  const lithicGranite = 0xcbd8e6;  // crisp pale-granite raised lithoderm edge
  const lithicFrost = 0x7dd3fc;    // subtle glacial-blue frost mineral vein

  const isSkin = (x, y, z) => {
    if (!grid.inBounds(x, y, z)) return false;
    const mid = (grid.get(x, y, z) >>> 24) & 0xff;
    return mid === skinId && mid !== eyeId && mid !== lidId;
  };
  const isExposed = (x, y, z) => (
    !grid.isSolid(x + 1, y, z) ||
    !grid.isSolid(x - 1, y, z) ||
    !grid.isSolid(x, y, z + 1) ||
    !grid.isSolid(x, y, z - 1) ||
    !grid.isSolid(x, y + 1, z)
  );

  // 1. Bald granite cranium & forehead: continuous sweeping tribal lithoderm bands (ZERO noisy speckles!)
  const chinY = Math.round(lm.chinY / vs);
  const crownY = Math.round((lm.headCrownY + 0.04) / vs);
  const eyeY = em ? em.yTop : Math.round((lm.chinY + (lm.headCrownY - lm.chinY) * 0.48) / vs);

  for (let y = chinY; y <= crownY; y += 1) {
    for (let z = cz - 14; z <= cz + 15; z += 1) {
      for (let x = cx - 14; x <= cx + 14; x += 1) {
        if (!isSkin(x, y, z) || !isExposed(x, y, z)) continue;
        const dx = x - cx;
        const adx = Math.abs(dx);
        const dz = z - cz;

        // Forehead peak-chevron lithoderm crest cleanly above brows (y >= eyeY + 4)
        if (dz >= 6 && y >= eyeY + 4 && y <= eyeY + 9 && adx <= 4) {
          const vDist = (y - (eyeY + 4)) - adx;
          if (vDist >= 1 && vDist <= 2) {
            const isCore = adx === 0 && vDist === 2;
            grid.set(x, y, z, isCore ? lithicFrost : lithicBasalt, isCore ? 'ice' : 'stone');
            continue;
          }
          if (vDist === 3 && adx <= 2) {
            grid.set(x, y, z, lithicGranite, 'ashlar');
            continue;
          }
        }

        // Sweeping twin cranial basalt bands arching smoothly over bald skull from temples to occiput
        if (y >= eyeY + 4) {
          // Smooth parabolic curve in (adx, z) space: adx centered along 4.5 + slight arch back
          const targetAdx = 4.6 - Math.max(0, (y - (eyeY + 8)) * 0.14);
          const bandDist = Math.abs(adx - targetAdx);
          if (bandDist <= 1.15 && (dz <= 7 || y >= eyeY + 6)) {
            const isFrostSeam = bandDist <= 0.38 && y >= eyeY + 8 && dz >= -2 && dz <= 4;
            grid.set(x, y, z, isFrostSeam ? lithicFrost : lithicBasalt, isFrostSeam ? 'ice' : 'stone');
            continue;
          }
          if (bandDist > 1.15 && bandDist <= 2.0 && adx > targetAdx && dz >= -6 && dz <= 6) {
            grid.set(x, y, z, lithicGranite, 'ashlar');
            continue;
          }
        }

        // Sleek swept cheekbone-to-jaw lithoderm band (continuous 2-vox angular line, zero dots)
        if (y >= eyeY - 7 && y <= eyeY - 2 && adx >= 5 && dz >= -2 && dz <= 7) {
          const lineY = (eyeY - 2) - Math.round((7 - dz) * 0.55);
          if (y === lineY || y === lineY - 1) {
            grid.set(x, y, z, y === lineY ? lithicBasalt : lithicGranite, y === lineY ? 'stone' : 'ashlar');
          }
        }
      }
    }
  }

  // 2. Neck lateral lithoderm column bands (flush on exposed skin_living)
  const neckBotY = Math.round((lm.clavicleY - 0.02) / vs);
  for (let y = neckBotY; y < chinY; y += 1) {
    for (let z = cz - 10; z <= cz + 10; z += 1) {
      for (let x = cx - 10; x <= cx + 10; x += 1) {
        if (!isSkin(x, y, z) || !isExposed(x, y, z)) continue;
        const adx = Math.abs(x - cx);
        const dz = z - cz;
        if (adx >= 4 && adx <= 7 && dz >= -3 && dz <= 4) {
          const ridge = (y - neckBotY) + dz;
          if (ridge % 6 === 0 || ridge % 6 === 1) {
            grid.set(x, y, z, ridge % 6 === 0 ? lithicBasalt : lithicGranite, ridge % 6 === 0 ? 'stone' : 'ashlar');
          }
        }
      }
    }
  }

  // 3. Forearm carved lithoderm chevrons (flush on exposed skin_living forearms ONLY — zero sleeve noise!)
  if (lm.arm?.elbow && lm.arm?.wrist) {
    const elbowY = Math.round(lm.arm.elbow[1] / vs);
    const wristY = Math.round(lm.arm.wrist[1] / vs);
    for (let y = wristY + 3; y <= elbowY - 2; y += 1) {
      const t = (y - wristY) / Math.max(1, elbowY - wristY);
      const armX = lm.arm.wrist[0] + (lm.arm.elbow[0] - lm.arm.wrist[0]) * t;
      const armZ = lm.arm.wrist[2] + (lm.arm.elbow[2] - lm.arm.wrist[2]) * t;
      for (const sgn of [-1, 1]) {
        const acx = Math.round(cx + (sgn * armX) / vs);
        const acz = Math.round(cz + armZ / vs);
        for (let dz = -7; dz <= 7; dz += 1) {
          for (let dx = -7; dx <= 7; dx += 1) {
            const gx = acx + dx;
            const gz = acz + dz;
            if (Math.abs(gx - cx) < 22) continue;
            if (!isSkin(gx, y, gz) || !isExposed(gx, y, gz)) continue;
            // Clean continuous wrap-around peak chevron bands at mid-forearm & upper-forearm
            const ang = Math.atan2(dz, sgn * dx);
            const chevronShift = Math.round(Math.cos(ang) * 2.5);
            const bandY = y + chevronShift;
            const bandA = Math.abs(bandY - Math.round(wristY + (elbowY - wristY) * 0.34));
            const bandB = Math.abs(bandY - Math.round(wristY + (elbowY - wristY) * 0.70));
            const minD = Math.min(bandA, bandB);
            if (minD <= 1) {
              const isPeak = minD === 0 && Math.cos(ang) > 0.55;
              grid.set(gx, y, gz, isPeak ? lithicFrost : lithicBasalt, isPeak ? 'ice' : 'stone');
            } else if (minD === 2) {
              grid.set(gx, y, gz, lithicGranite, 'ashlar');
            }
          }
        }
      }
    }
  }
}

function sculptSmoothGoliathShouldersAndAttire(grid, lm, opts) {
  const cx = Math.floor(grid.dimX / 2);
  const cz = Math.floor(grid.dimZ / 2);
  const vs = VOXEL_SIZE_METERS;
  const clothId = grid._matIndexByKey?.get('woven_cloth') ?? 1;
  const leatherId = grid._matIndexByKey?.get('tanned_leather') ?? 3;
  const skinId = grid._matIndexByKey?.get('skin_living') ?? 32;

  // 1. Trim harsh protruding stout outer shoulder-cap lump (dx = 25..34 rose +2v above collar slope!)
  // Strictly trim-only on ALL modes -> smoother athletic silhouette AND strictly better wardrobe clearance!
  if (lm.arm?.shoulder) {
    const shY = Math.round(lm.arm.shoulder[1] / vs);
    const shX = Math.round(Math.abs(lm.arm.shoulder[0]) / vs);
    for (const sgn of [-1, 1]) {
      for (let ox = 22; ox <= shX + 12; ox += 1) {
        // Smooth downward deltoid slope from collarbone (y=171 at ox=22 -> y=167 at ox=34)
        const maxTopY = Math.round((shY + 4) - (ox - 22) * 0.36);
        const gx = cx + sgn * ox;
        for (let y = maxTopY + 1; y <= shY + 10; y += 1) {
          for (let z = cz - 14; z <= cz + 14; z += 1) {
            if (!grid.inBounds(gx, y, z)) continue;
            const v = grid.get(gx, y, z);
            if (!v) continue;
            const mid = (v >>> 24) & 0xff;
            if (mid === clothId || mid === skinId) {
              grid.clear(gx, y, z);
            }
          }
        }
      }
    }
  }

  if (opts.isBaseBody) return;

  // 2. Smooth sculpted trapezius-to-neck slope (strictly on dressed showcase !isBaseBody)
  const clavY = Math.round(lm.clavicleY / vs);
  const neckBaseY = Math.round((lm.clavicleY + 0.05) / vs);
  const trapCol = shadeColorHex(opts.skinToneHex ?? 0x94a3b8, 0.88, -0.02);
  for (let y = clavY; y <= neckBaseY; y += 1) {
    const t = (y - clavY) / Math.max(1, neckBaseY - clavY);
    const rx = 16.5 - t * 8.2;
    const rz = 7.6 - t * 1.8;
    for (let dz = -9; dz <= 9; dz += 1) {
      for (let dx = -17; dx <= 17; dx += 1) {
        if ((dx / rx) ** 2 + (dz / rz) ** 2 <= 1.0) {
          const gx = cx + dx;
          const gz = cz + dz;
          if (grid.inBounds(gx, y, gz) && !grid.isSolid(gx, y, gz)) {
            grid.set(gx, y, gz, y <= clavY + 1 ? 0x2d3a4b : trapCol, y <= clavY + 1 ? 'woven_cloth' : 'skin_living');
          }
        }
      }
    }
  }

  // 3. Dignified tailored alpine-slate highland tunic (crisp woven seams + frost-ivory V-placket + iron belt clasp)
  const waistY = Math.round(lm.waistY / vs);
  const chestTopY = Math.round((lm.clavicleY - 0.01) / vs);
  const hemY = Math.round((lm.pelvisY - 0.02) / vs);
  const slateDeep = 0x222c3c;
  const frostIvory = 0xe2e8f0;
  const frostBlue = 0x7dd3fc;
  const ironMetal = 0x94a3b8;
  const ironBright = 0xcbd5e1;

  const paintFrontCloth = (dx, iy, col, mat) => {
    const ix = cx + dx;
    for (let z = grid.dimZ - 2; z >= cz; z -= 1) {
      const v = grid.get(ix, iy, z);
      if (!v) continue;
      if (((v >>> 24) & 0xff) === clothId) {
        grid.set(ix, iy, z, col, mat);
      }
      break;
    }
  };
  const paintBackCloth = (dx, iy, col, mat) => {
    const ix = cx + dx;
    for (let z = 1; z <= cz; z += 1) {
      const v = grid.get(ix, iy, z);
      if (!v) continue;
      if (((v >>> 24) & 0xff) === clothId) {
        grid.set(ix, iy, z, col, mat);
      }
      break;
    }
  };

  for (let iy = hemY; iy <= chestTopY; iy += 1) {
    for (let dx = -22; dx <= 22; dx += 1) {
      const adx = Math.abs(dx);
      if (iy >= waistY - 1 && iy <= waistY + 2) {
        const isBuckle = adx <= 3;
        const isBuckleCore = adx <= 1 && (iy === waistY || iy === waistY + 1);
        paintFrontCloth(
          dx,
          iy,
          isBuckleCore ? ironBright : isBuckle ? ironMetal : (iy === waistY + 2 ? frostIvory : 0x1c2533),
          isBuckle ? 'forged_metal' : (iy === waistY + 2 ? 'silk_trim' : 'tanned_leather')
        );
        paintBackCloth(dx, iy, iy === waistY + 2 ? frostIvory : 0x1c2533, iy === waistY + 2 ? 'silk_trim' : 'tanned_leather');
      } else if (adx === 6 || adx === 13) {
        paintFrontCloth(dx, iy, slateDeep, 'woven_cloth');
        paintBackCloth(dx, iy, slateDeep, 'woven_cloth');
      }
    }
  }

  // Crisp highland V-collar lapel & mountain-peak sternum clasp
  const emblemY = chestTopY - 10;
  for (let k = 0; k <= 8; k += 1) {
    const col = k === 0 ? frostBlue : k % 3 === 0 ? ironBright : frostIvory;
    const mat = k === 0 ? 'ice' : k % 3 === 0 ? 'forged_metal' : 'silk_trim';
    paintFrontCloth(-k, emblemY + k, col, mat);
    paintFrontCloth(k, emblemY + k, col, mat);
    if (k >= 1 && k <= 6) {
      paintFrontCloth(-k - 1, emblemY + k, slateDeep, 'woven_cloth');
      paintFrontCloth(k + 1, emblemY + k, slateDeep, 'woven_cloth');
    }
  }
  // Back peak-totem diamond cleanly between shoulder blades
  for (let dy = -3; dy <= 3; dy += 1) {
    const w = 3 - Math.abs(dy);
    for (let dx = -w; dx <= w; dx += 1) {
      const isEdge = Math.abs(dx) === w;
      const isCore = dx === 0 && dy === 0;
      paintBackCloth(dx, emblemY + 4 + dy, isCore ? frostBlue : isEdge ? frostIvory : slateDeep, isCore ? 'ice' : isEdge ? 'silk_trim' : 'woven_cloth');
    }
  }

  // 4. Heavy grounded treaded alpine-charcoal boots (eliminates brown vamp leak, flush minY === 0!)
  const footTopY = Math.round(Math.min(lm.kneeY - 0.06, Math.max(0.08, lm.ankleY + 0.09)) / vs);
  const bootUpper = 0x263140;
  const bootReinforce = 0x1a222e;
  const bootTread = 0x111720;
  for (let y = 0; y <= footTopY; y += 1) {
    for (let z = 0; z < grid.dimZ; z += 1) {
      for (let x = 0; x < grid.dimX; x += 1) {
        const v = grid.get(x, y, z);
        if (!v || ((v >>> 24) & 0xff) !== leatherId) continue;
        if (y <= 1) {
          // Grounded heavy lugged tread sole at y = 0..1
          grid.set(x, y, z, (z % 2 === 0) ? bootTread : bootReinforce, 'tanned_leather');
        } else if (y >= footTopY - 2) {
          // Frost-fur lined highland boot collar
          grid.set(x, y, z, y === footTopY - 1 ? frostIvory : 0xcbd5e1, 'fur');
        } else if (y === 5 && Math.abs(x - cx) >= 14) {
          grid.set(x, y, z, ironMetal, 'forged_metal');
        } else {
          grid.set(x, y, z, (z - cz) >= 9 && y <= 4 ? bootReinforce : bootUpper, 'tanned_leather');
        }
      }
    }
  }
}

function sculptFrostspineGoliathParts(_brush, lm, opts = {}) {
  const grid = opts.grid;
  if (!grid) return { floatingAccentParts: [] };

  // Register canonical mineral/stone/ice material slots before sculpting
  registerExtraMaterialSlots(grid, ['stone', 'ashlar', 'ice']);

  // 1. Granite-slate skin, neutral slate lips, mirror-symmetric LOD0/LOD1 glacial eyes
  const em = refineGoliathFaceAndEyes(grid, lm, opts.eyeIrisHex ?? 0x38bdf8, opts.skinToneHex ?? 0x94a3b8);

  // 2. Crisp continuous carved lithoderm tribal stone markings flush on skull, neck & forearms
  paintCarvedLithodermMarkings(grid, lm, em);

  // 3. Smooth shoulder-knob trim + trapezius + tailored highland tunic + grounded heavy treaded boots
  sculptSmoothGoliathShouldersAndAttire(grid, lm, opts);

  // 4. 100% canonical semantic materials (0 matte_voxel, 0 undeclared keys)
  canonicalizeGridMaterials(grid);
  return { floatingAccentParts: [] };
}

const _MOD_RACE_SPEC = Object.freeze({
  assetId: ASSET_ID,
  shortId: 'frostspine_goliath',
  name: 'Frostspine Peak Goliath',
  statureMeters: 2.15,
  hasCrownHeadwear: false,
  extraHeadroomM: 0.34,
  extraHalfXM: 0.28, // even cx = 62 -> mirror-exact LOD1 eyes
  extraHalfZM: 0.57, // shifts cz to 64 -> even corneaZ = 74 (fz = 75 ODD) -> cures LOD1 vanished eyes!
  speciesTaxonomy: SPECIES_TAXONOMY,
  sculptSpeciesParts: sculptFrostspineGoliathParts,
  defaults: Object.freeze({
    buildId: 'stout',
    facePresetId: 'nordic_square_04',
    hairstyleId: '', // authentic bald granite-slate lithoderm cranium (zero bowl-cut wig!)
    eyebrowId: 'stern_angled_04',
    beardId: 'none',
    earHornAttachmentId: 'dwarf_sturdy_01',
    tattooScarId: GOLIATH_LITHIC_MARK_ID,
    eyePupilStyle: 'round',
    skinToneHex: 0x94a3b8,
    hairColorHex: 0x3b495e,
    eyebrowColorHex: 0x3b495e,
    eyeIrisHex: 0x38bdf8,
    underTunicMainHex: 0x2d3a4b,
    underTunicShadeHex: 0x1e2836,
    underTunicTrimHex: 0xe2e8f0,
    trouserMainHex: 0x3b485c,
    trouserShadeHex: 0x273242,
    bootHex: 0x263140,
  }),
});

const _MOD_CONTRACTS = createModularRaceContracts({
  assetId: ASSET_ID,
  facePresetId: 'nordic_square_04',
  statureMeters: 2.15,
  irisHex: '#38bdf8',
  eyelidHex: '#64748b',
  pupilStyle: 'round',
  archetype: 'heavy_biped',
});

export const EYE_SOCKETS = _MOD_CONTRACTS.eyeSockets;
export const EXPRESSION_SPEC = _MOD_CONTRACTS.expressionSpec;
export const BONES = _MOD_CONTRACTS.bones;
export const BONES_27 = _MOD_CONTRACTS.bones27;
export const SKIRT_BONES = _MOD_CONTRACTS.skirtBones;
export const RACIAL_ANCHORS = _MOD_CONTRACTS.racialAnchors;
export const SOCKETS = _MOD_CONTRACTS.sockets;
export const EXTENSION_ANCHORS = _MOD_CONTRACTS.extensionAnchors;
export const BODY_MASK = _MOD_CONTRACTS.bodyMask;
export const MOTION_FIT = _MOD_CONTRACTS.motionFit;

export function buildVisual(ctx = {}) {
  const mode = resolveModularRaceMode(ctx);
  if (mode.mode === 'modular_v2_base_body') {
    // Keep bare base_body cage head preset on steppe_heroic_01 to guarantee zero wardrobe head-height regressions.
    const safeCtx = {
      ...ctx,
      appearanceRecipe: {
        ...(ctx.appearanceRecipe || {}),
        facePresetId: ctx.appearanceRecipe?.facePresetId ?? 'steppe_heroic_01',
      },
    };
    return assembleModularRace(_MOD_RACE_SPEC, null, safeCtx);
  }
  return assembleModularRace(_MOD_RACE_SPEC, null, ctx);
}

export const STYLE_VARIANTS = createStyleVariants(_MOD_RACE_SPEC, buildVisual);

export const ASSET_ENTRY = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  meta: ASSET_META,
  eyeSockets: EYE_SOCKETS,
  expressionSpec: EXPRESSION_SPEC,
  motionFit: MOTION_FIT,
  speciesTaxonomy: SPECIES_TAXONOMY,
  bodyMask: BODY_MASK,
  bones: BONES,
  bones27: BONES_27,
  skirtBones: SKIRT_BONES,
  racialAnchors: RACIAL_ANCHORS,
  sockets: SOCKETS,
  extensionAnchors: EXTENSION_ANCHORS,
  styleVariants: STYLE_VARIANTS,
  materialKeys: CANONICAL_MATERIAL_KEYS,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
