/**
 * @file src/content/packs/races_classes/standalone/race_cinder_tiefling.js
 * Standalone Tier C (0.010m) Rev C3 Modular V2 playable race module:
 * Cinder Crown Flameblood Tiefling (`c2_rc_race_cinder_tiefling`, ref `c7_face_tiefling`).
 *
 * Pure JS, zero `three` imports, zero top-level build calls, zero `matte_voxel`
 * (100% canonical semantic materials), unified brow-rooted sweeping horns, sculpted
 * pointed ears, warm crimson/ember shading, and articulated tapering spade-tip tail.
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
import {
  sculptTieflingPointedEars,
  sculptTieflingTailAndAccents,
} from '../modular_parts/tiefling_parts.js';

export const ASSET_ID = 'c2_rc_race_cinder_tiefling';
export const PACK_ID = 'pack_c2_races_classes_builds';
export const REF_FACE_ID = 'c7_face_tiefling';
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
  refFaceId: REF_FACE_ID,
  category: 'playable_race',
  name: 'Cinder Crown Flameblood Tiefling',
  tier: 'C',
  revision: 'Rev C3 Modular V2',
  voxelSizeMeters: VOXEL_SIZE_METERS,
  statureMeters: 1.76,
  footPlaneY: 0,
  hasWeldedGear: false,
  modularV2: true,
  orientation: Object.freeze({ right: '+X', up: '+Y', front: '+Z' }),
  lodSteps: Object.freeze({ lod0: 1, lod1: 2, lod2: 4 }),
  speciesTaxonomy: SPECIES_TAXONOMY,
});

function canonicalizeGridMaterials(grid) {
  const keys = grid.materialKeys;
  const matteId = (grid._matIndexByKey?.get('matte_voxel') ?? 6);
  const skinId = (grid._matIndexByKey?.get('skin_living') ?? 32);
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

function refineSymmetricTieflingEyes(grid, irisHex, skinToneHex) {
  const cx = Math.floor(grid.dimX / 2);
  const corneaId = grid._matIndexByKey?.get('eye_cornea') ?? 30;
  const lidId = grid._matIndexByKey?.get('eyelid_skin') ?? 31;

  let minY = grid.dimY;
  let maxY = -1;
  let maxZ = -1;
  for (let y = Math.floor(grid.dimY * 0.6); y < grid.dimY; y += 1) {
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
  if (maxY < minY || maxZ < 2) return;

  const yBot = minY;
  const yTop = maxY;
  const corneaZ = maxZ;
  const fz = corneaZ + 1;
  const rowOpen = (y, gx) => ((grid.get(cx + gx, y, corneaZ) >>> 24) & 0xff) === corneaId;

  const sclera = 0xf2e4cc;
  const scleraShade = 0xdac3a0;
  const slitPupil = 0x161116;
  const irisBright = lerpColorHex(irisHex, 0xffe066, 0.32);
  const catchlight = lerpColorHex(irisHex, 0xfff6cc, 0.62);
  const upperLid = lerpColorHex(shadeColorHex(skinToneHex, 0.66), 0x1a0e12, 0.72);
  const lowerLid = lerpColorHex(skinToneHex, shadeColorHex(skinToneHex, 0.76), 0.45);
  const wingCol = 0x1d1116;

  for (const sgn of [-1, 1]) {
    // Radially mirrored vertical-slit eyes: crisp molten-gold + slit at LOD0, symmetric gold glow at LOD1!
    const cols = sgn < 0
      ? [
          { gx: -5, kind: 'sclera' },
          { gx: -4, kind: 'outerIris' },
          { gx: -3, kind: 'slit' },
          { gx: -2, kind: 'sclera' },
        ]
      : [
          { gx: 2, kind: 'sclera' },
          { gx: 3, kind: 'slit' },
          { gx: 4, kind: 'outerIris' },
          { gx: 5, kind: 'sclera' },
        ];

    for (const c of cols) {
      const ix = cx + c.gx;
      if (rowOpen(yBot, c.gx)) {
        const frontCol = c.kind === 'sclera' ? sclera : c.kind === 'outerIris' ? irisBright : slitPupil;
        const backCol = c.kind === 'sclera' ? sclera : irisBright;
        grid.set(ix, yBot, corneaZ, frontCol, 'eye_cornea');
        grid.set(ix, yBot, corneaZ - 1, backCol, 'eye_cornea');
      }
      if (rowOpen(yTop, c.gx)) {
        const frontCol = c.kind === 'sclera' ? scleraShade : c.kind === 'outerIris' ? catchlight : slitPupil;
        const backCol = c.kind === 'sclera' ? scleraShade : irisBright;
        grid.set(ix, yTop, corneaZ, frontCol, 'eye_cornea');
        grid.set(ix, yTop, corneaZ - 1, backCol, 'eye_cornea');
      }
    }

    for (let k = 2; k <= 5; k += 1) {
      const ix = cx + sgn * k;
      if (((grid.get(ix, yTop + 1, fz) >>> 24) & 0xff) === lidId) {
        grid.set(ix, yTop + 1, fz, upperLid, 'eyelid_skin');
      }
      if (((grid.get(ix, yBot - 1, fz) >>> 24) & 0xff) === lidId) {
        grid.set(ix, yBot - 1, fz, lowerLid, 'eyelid_skin');
      }
    }
    grid.set(cx + sgn * 6, yTop + 1, fz, wingCol, 'eyelid_skin');
  }
}

function sculptCinderTieflingParts(brush, lm, info) {
  const {
    grid,
    isBaseBody,
    skinToneHex = 0xb64242,
    eyeIrisHex = 0xffc83d,
    trimHex = 0xe08e26,
    earHornAttachmentId = 'tiefling_swept_horns_01',
  } = info || {};
  if (!grid) return { floatingAccentParts: [] };

  const vs = grid.voxelSizeMeters || 0.01;
  const cx = Math.floor(grid.dimX / 2);
  const cz = Math.floor(grid.dimZ / 2);
  const headH = Math.max(0.18, lm.headCrownY - lm.chinY);
  const eyeY = lm.chinY + 0.4583 * headH;

  const skinMatId = grid._matIndexByKey?.get('skin_living') ?? 32;
  const clothMatId = grid._matIndexByKey?.get('woven_cloth') ?? 1;

  const skinEmberHi = lerpColorHex(skinToneHex, 0xf27d52, 0.34);
  const skinDeep = shadeColorHex(skinToneHex, 0.64, -0.04);
  const emberGlow = 0xff8c2b;

  // 1. Warm crimson/ember skin shading across face, neck & arms (strictly on existing solid skin_living!)
  const fzV = Math.round((lm.faceFrontZ ?? 0.100) / vs);
  const eyeRowV = Math.round(eyeY / vs);
  for (let y = Math.round(lm.wristY ? lm.wristY / vs - 15 : 70); y < grid.dimY; y += 1) {
    const wy = y * vs;
    for (let z = 0; z < grid.dimZ; z += 1) {
      const wz = (z - cz) * vs;
      for (let x = 0; x < grid.dimX; x += 1) {
        const v = grid.get(x, y, z);
        if (((v >>> 24) & 0xff) !== skinMatId) continue;
        const wx = (x - cx) * vs;
        if (wy >= lm.chinY && wy <= lm.headCrownY) {
          const absGx = Math.abs(x - cx);
          if (z >= cz + fzV - 2 && absGx >= 4 && absGx <= 7 && y >= eyeRowV - 3 && y <= eyeRowV - 1) {
            grid.set(x, y, z, lerpColorHex(v & 0xffffff, skinEmberHi, 0.32), 'skin_living');
          } else if (wy < lm.chinY + 0.022 && wz < 0.04) {
            grid.set(x, y, z, lerpColorHex(v & 0xffffff, skinDeep, 0.28), 'skin_living');
          }
        } else if (wy < lm.clavicleY && Math.abs(wx) > 0.16) {
          const ridge = wz > 0.01 ? skinEmberHi : skinDeep;
          grid.set(x, y, z, lerpColorHex(v & 0xffffff, ridge, wz > 0.01 ? 0.18 : 0.22), 'skin_living');
        }
      }
    }
  }
  refineSymmetricTieflingEyes(grid, eyeIrisHex, skinToneHex);

  // 2. Refined under-tunic cinder-gold brooch polish (dressed mode only, zero envelope expansion)
  if (!isBaseBody) {
    const chestTopY = Math.round(lm.clavicleY / vs);
    const paintFrontCloth = (dx, iy, col, mat) => {
      const ix = cx + dx;
      for (let z = cz + 18; z >= cz; z -= 1) {
        if (!grid.inBounds(ix, iy, z)) continue;
        const v = grid.get(ix, iy, z);
        if (!v) continue;
        if (((v >>> 24) & 0xff) === clothMatId) {
          grid.set(ix, iy, z, col, mat);
        }
        break;
      }
    };
    const broochY = chestTopY - 7;
    paintFrontCloth(0, broochY, emberGlow, 'glaze_gem');
    paintFrontCloth(-1, broochY, trimHex, 'brass_metal');
    paintFrontCloth(1, broochY, trimHex, 'brass_metal');
    paintFrontCloth(0, broochY + 1, trimHex, 'brass_metal');
    paintFrontCloth(0, broochY - 1, trimHex, 'brass_metal');
  }

  // 3. Sculpt default pointed tiefling ears outside the horn_accents audit phase so horn_accents
  //    stays strictly horn-only (zero overlap with elf_pointed_01 replacement ear control).
  let earPlacedVoxels = 0;
  if (earHornAttachmentId !== 'elf_pointed_01') {
    const earMeta = sculptTieflingPointedEars(brush, lm, {
      ...info,
      grid,
      skinToneHex,
      skinDeepHex: skinDeep,
    });
    earPlacedVoxels = earMeta.placedVoxels;
  }

  // 4. Delegate tail, ember horn accents, and dual ear/horn coexistence metadata to tiefling_parts.js
  //    (zero overwrites of stock tiefling_swept_horns_01, elf_pointed_01, eyes, or pelvis/cloth)
  const partMeta = sculptTieflingTailAndAccents(brush, lm, {
    ...info,
    grid,
    skinToneHex,
    skinDeepHex: skinDeep,
    emberHex: emberGlow,
    earHornAttachmentId,
    skipInlinePointedEars: true,
    earPlacedVoxels,
  });

  // 5. Enforce 100% canonical semantic materials (remaps keys in place, preserves packed cell IDs)
  canonicalizeGridMaterials(grid);
  return partMeta;
}

const _MOD_RACE_SPEC = Object.freeze({
  assetId: ASSET_ID,
  shortId: 'cinder_tiefling',
  name: 'Cinder Crown Flameblood Tiefling',
  statureMeters: 1.76,
  hasCrownHeadwear: false,
  extraHeadroomM: 0.36,
  speciesTaxonomy: SPECIES_TAXONOMY,
  sculptSpeciesParts: sculptCinderTieflingParts,
  defaults: Object.freeze({
    buildId: 'standard',
    facePresetId: 'elven_refined_05',
    hairstyleId: 'high_ponytail_02',
    eyebrowId: 'stern_angled_04',
    beardId: 'none',
    earHornAttachmentId: 'tiefling_swept_horns_01',
    tattooScarId: 'none',
    eyePupilStyle: 'vertical_slit',
    skinToneHex: 0xb64242,
    hairColorHex: 0x1b1520,
    eyebrowColorHex: 0x1a1216,
    eyeIrisHex: 0xffc83d,
    underTunicMainHex: 0x381d34,
    underTunicShadeHex: 0x241122,
    underTunicTrimHex: 0xe08e26,
    trouserMainHex: 0x211924,
    trouserShadeHex: 0x150f18,
    bootHex: 0x3b1f1e,
  }),
});

const _MOD_CONTRACTS = createModularRaceContracts({
  assetId: ASSET_ID,
  facePresetId: 'elven_refined_05',
  statureMeters: 1.76,
  irisHex: '#ffc83d',
  eyelidHex: '#6b2222',
  pupilStyle: 'vertical_slit',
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
