/**
 * @file src/content/packs/races_classes/standalone/race_sporelight_myconid_kin.js
 * Standalone Tier C (0.010m) Rev C3 Modular V2 playable race module for
 * Sporelight Under-River Myconid Kin (`c2_rc_race_sporelight_myconid_kin`, ref `c7_face_woodland_giant`).
 *
 * Pure JS, zero `three` imports, zero top-level build calls, 100% canonical semantic materials
 * (`emissive_rune`, `foliage`, `timber`, `ashlar`, `fabric`, `silk`, `leather`, `skin_living`),
 * zero human hair wig (`hairstyleId: ''`), multi-layered spotted bioluminescent mushroom cap
 * crown with radial under-cap gills, mirror-symmetric LOD0/LOD1 glowing bioluminescent eyes,
 * fibrous mycelial bark/moss neck & limb shading, and grounded fibrous root-feet (`minY === 0`).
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
} from '../modular_parts/_modular_race_runtime.js';
import { sculptMyconidGillCapParts } from '../modular_parts/myconid_kin_parts.js';

export const ASSET_ID = 'c2_rc_race_sporelight_myconid_kin';
export const PACK_ID = 'pack_c2_races_classes_builds';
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
  glaze_gem: 'emissive_rune',
  linen_cloth: 'fabric',
});

const CANONICAL_MATERIAL_KEYS = Object.freeze(
  _MOD_MATERIAL_KEYS.map((k) => CANONICAL_MATERIAL_REMAP[k] ?? k)
);

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'humanoid',
  archetype: 'agile_biped',
  intelligenceTier: 'High',
  dignityTier: 'MischievousSocial',
});

export const ASSET_META = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  name: 'Sporelight Under-River Myconid Kin',
  nameZh: '暗河微光蕈人共生裔',
  category: 'creature',
  subCategory: 'playable_race',
  faceRefId: 'c7_face_woodland_giant',
  craftTier: 'C',
  revision: 'Rev C3 Modular V2',
  voxelSizeMeters: VOXEL_SIZE_METERS,
  sizeTier: 'medium',
  statureMeters: 1.7,
  footPlaneY: 0,
  swappableGarmentBase: true,
  hasWeldedGear: false,
  modularV2: true,
  speciesTaxonomy: SPECIES_TAXONOMY,
  tags: Object.freeze(['race', 'myconid_kin', 'sporelight', 'under_river', 'rev_c3', 'tier_c']),
});

function registerExtraMaterialSlots(grid, extras) {
  let slot = 12;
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
  for (let y = Math.floor(grid.dimY * 0.60); y < grid.dimY; y += 1) {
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

function refineMyconidFaceAndBiolumEyes(grid, lm, irisHex, skinToneHex) {
  const cx = Math.floor(grid.dimX / 2);
  const cz = Math.floor(grid.dimZ / 2);
  const vs = VOXEL_SIZE_METERS;
  const corneaId = grid._matIndexByKey?.get('eye_cornea') ?? 30;
  const lidId = grid._matIndexByKey?.get('eyelid_skin') ?? 31;
  const skinId = grid._matIndexByKey?.get('skin_living') ?? 32;

  const em = findEyeMetrics(grid, cx);
  if (!em) return null;
  const { yBot, yTop, corneaZ, fz } = em;

  // 1. Authentic pale mycelial-lavender & birch-spore facial shading (zero human orange lipstick or pink cheeks!)
  const chinY = Math.round(lm.chinY / vs);
  const crownY = Math.round(lm.headCrownY / vs);
  const mycelialBase = skinToneHex; // 0xc6bde0
  const mycelialHi = 0xded9ef;      // pale spore-ivory highlight
  const mycelialShade = 0x9b90ba;   // soft twilight-violet fiber shadow
  const mycelialMoss = lerpColorHex(mycelialBase, 0x7aa398, 0.36); // soft muted lichen undertone near temples

  for (let y = chinY; y <= crownY; y += 1) {
    for (let z = cz - 12; z <= fz + 2; z += 1) {
      for (let x = cx - 12; x <= cx + 12; x += 1) {
        if (!grid.inBounds(x, y, z)) continue;
        const v = grid.get(x, y, z);
        if (!v) continue;
        const mid = (v >>> 24) & 0xff;
        // Convert human 'fur' eyebrows into organic mossy-teal fungal brow ridges
        if (mid === (grid._matIndexByKey?.get('fur') ?? 7)) {
          grid.set(x, y, z, 0x2c6e63, 'foliage');
          continue;
        }
        if (mid !== skinId) continue;
        const col = v & 0xffffff;
        const r = (col >>> 16) & 0xff;
        const g = (col >>> 8) & 0xff;
        const b = col & 0xff;
        const dx = x - cx;
        const adx = Math.abs(dx);
        const fiberWave = Math.sin(dx * 0.85 + y * 0.25);
        // Strip warm human peach/orange blush/lip artifacts and impart delicate fibrous stalk texture
        if (r > b - 2 || (g < r - 8 && r > 140)) {
          const isCheek = adx >= 4 && adx <= 7 && y >= yBot - 3 && y <= yBot - 1 && z >= fz - 2;
          const tone = isCheek ? mycelialHi : y <= chinY + 2 ? mycelialShade : mycelialBase;
          grid.set(x, y, z, tone, 'skin_living');
        } else if (adx >= 8 && y >= yBot - 2 && y <= yTop + 2 && fiberWave > 0.72) {
          grid.set(x, y, z, mycelialMoss, 'skin_living');
        } else if (z >= fz - 1 && y >= yBot - 4 && y <= yBot - 1 && fiberWave > 0.72) {
          grid.set(x, y, z, mycelialHi, 'skin_living');
        }
      }
    }
  }

  // Serene muted mycelial-violet mouth on ODD Y (yBot = 157 -> mouthY = 151 ODD!)
  const rawMouthY = yBot - 6;
  const mouthY = rawMouthY % 2 === 0 ? rawMouthY + 1 : rawMouthY;
  const lipCol = 0x877ba6;
  const lipCorner = 0xa398bf;
  for (let gx = -2; gx <= 2; gx += 1) {
    if (((grid.get(cx + gx, mouthY, fz) >>> 24) & 0xff) === skinId) {
      grid.set(cx + gx, mouthY, fz, Math.abs(gx) <= 1 ? lipCol : lipCorner, 'skin_living');
    }
  }

  // 2. Mirror-symmetric LOD0 & LOD1 Option B expressive bioluminescent spore-teal eyes (blink-safe!)
  const rowOpen = (y, gx) => ((grid.get(cx + gx, y, corneaZ) >>> 24) & 0xff) === corneaId;
  const sclera = 0xe8ece6;
  const scleraShade = 0xcad6cf;
  const irisCore = irisHex; // 0x2dd4bf
  const irisBright = 0x67f8df;
  const irisDeep = 0x0f766e;
  const catchlight = 0xe6fff9;
  const upperLid = 0x453568;
  const lowerLid = 0x998eb8;
  const wingCol = 0x57447d;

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
        const frontTop = c.kind === 'sclera'
          ? scleraShade
          : c.kind === 'outerIris'
            ? catchlight
            : irisBright;
        const backTop = c.kind === 'sclera' ? sclera : irisBright;
        grid.set(ix, yTop, corneaZ, frontTop, 'eye_cornea');
        grid.set(ix, yTop, corneaZ - 1, backTop, 'eye_cornea');
      }
      if (rowOpen(yBot, c.gx)) {
        const frontBot = c.kind === 'sclera'
          ? sclera
          : c.kind === 'outerIris'
            ? irisDeep
            : irisCore;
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

function refineMycelialLimbsTunicAndRootFeet(grid, lm, opts) {
  const cx = Math.floor(grid.dimX / 2);
  const cz = Math.floor(grid.dimZ / 2);
  const vs = VOXEL_SIZE_METERS;
  const skinId = grid._matIndexByKey?.get('skin_living') ?? 32;
  const clothId = grid._matIndexByKey?.get('woven_cloth') ?? 1;
  const leatherId = grid._matIndexByKey?.get('tanned_leather') ?? 3;

  const isExposed = (x, y, z) => (
    !grid.isSolid(x + 1, y, z) ||
    !grid.isSolid(x - 1, y, z) ||
    !grid.isSolid(x, y, z + 1) ||
    !grid.isSolid(x, y, z - 1)
  );

  // 1. Soft fibrous mycelial bark/moss shading on neck & exposed forearms (strictly flush on skin_living!)
  const neckBotY = Math.round((lm.clavicleY - 0.02) / vs);
  const chinY = Math.round(lm.chinY / vs);
  const fiberPale = 0xd9d4ec;
  const fiberDeep = 0x998eb8;
  const mossTint = 0x4f7a6c;
  const sporeGlow = 0x2dd4bf;

  for (let y = neckBotY; y <= chinY; y += 1) {
    for (let z = cz - 8; z <= cz + 8; z += 1) {
      for (let x = cx - 8; x <= cx + 8; x += 1) {
        if (!grid.inBounds(x, y, z) || ((grid.get(x, y, z) >>> 24) & 0xff) !== skinId) continue;
        if (!isExposed(x, y, z)) continue;
        const ang = Math.atan2(z - cz, x - cx);
        const wave = Math.sin(ang * 6.0 + y * 0.22);
        if (y <= neckBotY + 2 && wave > 0.35) {
          grid.set(x, y, z, mossTint, 'foliage');
        } else if (wave > 0.6) {
          grid.set(x, y, z, fiberPale, 'skin_living');
        } else if (wave < -0.6) {
          grid.set(x, y, z, fiberDeep, 'skin_living');
        }
      }
    }
  }

  if (lm.arm?.elbow && lm.arm?.wrist) {
    const elbowY = Math.round(lm.arm.elbow[1] / vs);
    const wristY = Math.round(lm.arm.wrist[1] / vs);
    for (let y = wristY; y <= elbowY; y += 1) {
      for (let z = cz - 10; z <= cz + 10; z += 1) {
        for (let x = 1; x < grid.dimX - 1; x += 1) {
          if (Math.abs(x - cx) < 16) continue;
          if (((grid.get(x, y, z) >>> 24) & 0xff) !== skinId || !isExposed(x, y, z)) continue;
          const helix = Math.sin((x - cx) * 0.65 + y * 0.30 + (z - cz) * 0.55);
          if (helix > 0.72) {
            grid.set(x, y, z, mossTint, 'foliage');
          } else if (helix < -0.65) {
            grid.set(x, y, z, fiberDeep, 'skin_living');
          } else if (Math.abs(helix) < 0.14 && y % 6 === 0) {
            grid.set(x, y, z, sporeGlow, 'glaze_gem');
          }
        }
      }
    }
  }

  if (opts.isBaseBody) return;

  // 2. Botanical under-river moss-woven tunic with bioluminescent spore-vein embroidery
  const waistY = Math.round(lm.waistY / vs);
  const chestTopY = Math.round((lm.clavicleY - 0.01) / vs);
  const hemY = Math.round((lm.pelvisY - 0.01) / vs);
  const mossTrim = 0x2b5e4e;
  const barkBelt = 0x3b2c24;
  const sporeAmber = 0xf5b942;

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
    for (let dx = -15; dx <= 15; dx += 1) {
      const adx = Math.abs(dx);
      if (iy === waistY || iy === waistY + 1) {
        const isClasp = adx <= 1;
        paintFrontCloth(
          dx,
          iy,
          isClasp ? sporeGlow : (iy === waistY + 1 ? mossTrim : barkBelt),
          isClasp ? 'glaze_gem' : (iy === waistY + 1 ? 'foliage' : 'timber')
        );
        paintBackCloth(dx, iy, iy === waistY + 1 ? mossTrim : barkBelt, iy === waistY + 1 ? 'foliage' : 'timber');
      } else if (iy >= chestTopY - 4 && adx <= 12) {
        // Soft mossy shoulder-collar drape flush on upper chest
        const wave = Math.round(Math.sin(dx * 0.55) * 1.5);
        if (iy >= chestTopY - 3 + wave) {
          paintFrontCloth(dx, iy, (adx % 4 === 0 && iy === chestTopY - 2) ? sporeGlow : mossTrim, (adx % 4 === 0 && iy === chestTopY - 2) ? 'glaze_gem' : 'foliage');
          paintBackCloth(dx, iy, mossTrim, 'foliage');
        }
      }
    }
    // Delicate glowing mycelial center vine
    if (iy > waistY + 2 && iy <= chestTopY - 5) {
      const sx = Math.round(Math.sin(iy * 0.45));
      paintFrontCloth(sx, iy, iy % 4 === 0 ? sporeGlow : mossTrim, iy % 4 === 0 ? 'glaze_gem' : 'foliage');
    }
  }
  // Sternum glowing amber-teal spore blossom
  const emblemY = chestTopY - 7;
  paintFrontCloth(0, emblemY, sporeAmber, 'glaze_gem');
  paintFrontCloth(-1, emblemY, sporeGlow, 'glaze_gem');
  paintFrontCloth(1, emblemY, sporeGlow, 'glaze_gem');
  paintFrontCloth(0, emblemY + 1, mossTrim, 'foliage');
  paintFrontCloth(0, emblemY - 1, mossTrim, 'foliage');

  // 3. Grounded fibrous bark/root feet & peat-moss wraps (eliminates brown shoes, flush minY === 0!)
  const footTopY = Math.round(Math.min(lm.kneeY - 0.06, Math.max(0.06, lm.ankleY + 0.08)) / vs);
  const rootDark = 0x261f1d;
  const rootBark = 0x3b2e2a;
  const rootFiber = 0x4f3d36;
  const rootMoss = 0x2f5e4e;
  for (let y = 0; y <= footTopY; y += 1) {
    for (let z = 0; z < grid.dimZ; z += 1) {
      for (let x = 0; x < grid.dimX; x += 1) {
        const v = grid.get(x, y, z);
        if (!v || ((v >>> 24) & 0xff) !== leatherId) continue;
        if (y <= 1) {
          // Grounded fibrous peat-root sole flush at y = 0..1
          grid.set(x, y, z, (x + z) % 3 === 0 ? rootBark : rootDark, 'timber');
        } else if (y >= footTopY - 2) {
          // Living moss & bioluminescent spore cuff wrap
          const isSpore = (x + z) % 5 === 0 && y === footTopY - 1;
          grid.set(x, y, z, isSpore ? sporeGlow : rootMoss, isSpore ? 'glaze_gem' : 'foliage');
        } else {
          const vein = Math.sin(x * 0.8 + y * 0.5 + z * 0.4);
          grid.set(x, y, z, vein > 0.5 ? rootFiber : vein < -0.5 ? rootMoss : rootBark, vein < -0.5 ? 'foliage' : 'timber');
        }
      }
    }
  }
}

function sculptSporelightMyconidSpeciesParts(brush, lm, opts = {}) {
  const grid = opts.grid;
  if (!grid) return sculptMyconidGillCapParts(brush, lm, opts);

  // Register canonical organic fungal/botanical material slots BEFORE modular cap/frill/spore sculpt
  registerExtraMaterialSlots(grid, ['foliage', 'timber', 'ashlar']);

  // 1. Authentic mycelial face shading + mirror-symmetric LOD0/LOD1 bioluminescent eyes
  refineMyconidFaceAndBiolumEyes(grid, lm, opts.eyeIrisHex ?? 0x2dd4bf, opts.skinToneHex ?? 0xc6bde0);

  // 2. Fibrous mycelial bark/moss neck & limbs + botanical tunic + grounded root-feet (minY === 0)
  refineMycelialLimbsTunicAndRootFeet(grid, lm, opts);

  // 3. Delegate multi-layered mushroom gill cap, ear frills & shoulder spores directly to myconid_kin_parts.js
  //    (zero subsequent clearing or recoloring!)
  const baseMeta = sculptMyconidGillCapParts(brush, lm, { ...opts, grid });

  // 4. 100% canonical semantic materials (remaps keys in place, preserves packed cell IDs)
  canonicalizeGridMaterials(grid);
  return { ...baseMeta, floatingAccentParts: [] };
}

const _MOD_RACE_SPEC = Object.freeze({
  assetId: ASSET_ID,
  shortId: 'sporelight_myconid_kin',
  name: 'Sporelight Under-River Myconid Kin',
  statureMeters: 1.7,
  hasCrownHeadwear: false,
  extraHeadroomM: 0.4,
  extraHalfXM: 0.29, // even cx = 60 -> mirror-exact LOD1 eyes
  extraHalfZM: 0.58, // shifts dimZ to 120, cz = 60 EVEN -> even corneaZ = 70 (fz = 71 ODD) -> cures LOD1 vanished eyes!
  speciesTaxonomy: SPECIES_TAXONOMY,
  sculptSpeciesParts: sculptSporelightMyconidSpeciesParts,
  defaults: Object.freeze({
    buildId: 'standard',
    facePresetId: 'steppe_heroic_01',
    hairstyleId: '', // authentic fungal humanoid: zero human hair wig!
    eyebrowId: 'soft_slender_05',
    beardId: 'none',
    earHornAttachmentId: 'human_default',
    tattooScarId: 'none',
    eyePupilStyle: 'glowing_core',
    skinToneHex: 0xc6bde0,
    hairColorHex: 0x3b2d75,
    eyebrowColorHex: 0x2c6e63,
    eyeIrisHex: 0x2dd4bf,
    underTunicMainHex: 0x283059,
    underTunicShadeHex: 0x1b203d,
    underTunicTrimHex: 0x2dd4bf,
    trouserMainHex: 0x322b4a,
    trouserShadeHex: 0x211c33,
    bootHex: 0x3b2e2a,
  }),
});

const _MOD_CONTRACTS = createModularRaceContracts({
  assetId: ASSET_ID,
  facePresetId: 'steppe_heroic_01',
  statureMeters: 1.7,
  irisHex: '#2dd4bf',
  eyelidHex: '#5e4b8a',
  pupilStyle: 'glowing_core',
  archetype: 'agile_biped',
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
