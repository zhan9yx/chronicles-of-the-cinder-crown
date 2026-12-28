/**
 * @file src/content/packs/races_classes/standalone/race_steppe_nomad_human.js
 * Official Modular Tier C (0.010 m) Rev C3 playable race showcase module for
 * Golden Tent Steppe Nomad Human (`c2_rc_race_steppe_nomad_human`, ref `c7_face_human`).
 *
 * Upgraded in-place (`WP-AC19` + Batch L2-HeroChar #1) to assemble cleanly from:
 *   - `src/avatar/SteppeNomadBody.js`     (reusable bare/under-tunic 0.010 m modular body)
 *   - `src/avatar/SteppeNomadDeel.js`     (user-approved Plan A: Classic Steppe Deel `steppe_deel_a`)
 *   - `src/avatar/SteppeNomadFalconer.js` (user-approved Plan B: Falconer Light Armor `steppe_falconer_b`)
 *   - `data/characters/steppe_outfits.json`
 *
 * Preserves exact original catalog ID (`c2_rc_race_steppe_nomad_human`), all legacy
 * exports, live Plan A/B/hat-off/bare/mixed switching, symmetric LOD0/LOD1 Option B
 * eyes, wardrobe-safe body proportions, and 100% canonical declared semantic materials
 * (zero `matte_voxel`).
 *
 * ZERO `three` imports. ZERO top-level voxel/mesh build calls. ZERO other races touched.
 */

import steppeOutfitsManifest from '../../../../../data/characters/steppe_outfits.json' with { type: 'json' };
import {
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  HUMANOID_MATERIAL_KEYS,
  PROTECTED_BODY_REGIONS,
  VOXEL_SIZE_METERS as CORE_VOXEL_SIZE_METERS,
  VoxelCraftGrid,
  analyzeConnectivity26,
  buildBodyCage,
  buildCraftAssetHandle,
  createHumanoidContracts,
  createMeterVoxelBrush,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  createPerInstancePaletteChannels,
  normalizeHexNumber,
} from '../../../../avatar/HumanoidBodyCage.js';
import {
  createHumanoid17ExpressionSpec,
} from '../../../../avatar/HeadModule.js';
import {
  STEPPE_NOMAD_RACE_ID,
  attachHeadBoneAnchor,
  buildSteppeNomadBody,
  computeSteppeCanvasLayout,
  resolveSteppeAppearanceRecipe,
  sculptSteppeNomadBody,
} from '../../../../avatar/SteppeNomadBody.js';
import {
  STEPPE_DEEL_OUTFIT_ID,
  STEPPE_DEEL_PIECES,
  assembleSteppeDeelCharacter,
  resolveDeelDyePalette,
  resolveDeelPieceId,
  sculptDeelBoots,
  sculptDeelBracers,
  sculptDeelCoat,
  sculptDeelHat,
  sculptDeelQuiver,
  sculptDeelSash,
} from '../../../../avatar/SteppeNomadDeel.js';
import {
  V7_BODY_PITCH_M,
  V7_HAND_PITCH_M,
  V7_HEAD_PITCH_M,
  V7_STYLE_ID,
  assembleV7PlayableRace,
  createModularRaceContracts,
} from '../modular_parts/_modular_race_runtime.js';
import {
  FALCONER_CLOAK_XPBD_PARTS,
  STEPPE_FALCONER_OUTFIT_ID,
  STEPPE_FALCONER_PIECES,
  assembleSteppeFalconerCharacter,
  resolveFalconerDyePalette,
  resolveFalconerPieceId,
  sculptFalconerBelt,
  sculptFalconerBoots,
  sculptFalconerBrigandine,
  sculptFalconerCloak,
  sculptFalconerGauntlet,
  sculptFalconerHeadband,
} from '../../../../avatar/SteppeNomadFalconer.js';

export const ASSET_ID = 'c2_rc_race_steppe_nomad_human';
export const PACK_ID = 'pack_c2_races_classes_builds';
export const VOXEL_SIZE_METERS = CORE_VOXEL_SIZE_METERS;

// Canonical 32-slot declared semantic material table (eye_cornea=30, eyelid_skin=31, skin_living=32).
const CANONICAL_MATERIAL_KEYS = Object.freeze([
  'fabric',       // 1
  'silk',         // 2
  'leather',      // 3
  'fur',          // 4
  'forged_metal', // 5
  'stone',        // 6
  'fur',          // 7
  'brass',        // 8
  'scale',        // 9
  'timber',       // 10
  'glaze',        // 11
  'fabric',       // 12
  'stone', 'stone', 'stone', 'stone',
  'stone', 'stone', 'stone', 'stone',
  'stone', 'stone', 'stone', 'stone',
  'stone', 'stone', 'stone', 'stone',
  'stone',
  'eye_cornea',   // 30
  'eyelid_skin',  // 31
  'skin_living',  // 32
]);

const MATERIAL_CANONICAL_REMAP = Object.freeze({
  woven_cloth: 'fabric',
  linen_cloth: 'fabric',
  silk_trim: 'silk',
  tanned_leather: 'leather',
  hair_strand: 'fur',
  forged_metal: 'forged_metal',
  fur: 'fur',
  brass_metal: 'brass',
  bone_horn: 'scale',
  wood_bow: 'timber',
  glaze_gem: 'glaze',
  eye_cornea: 'eye_cornea',
  eyelid_skin: 'eyelid_skin',
  skin_living: 'skin_living',
});

export const SPECIES_TAXONOMY = Object.freeze({
  clade: 'humanoid',
  archetype: 'agile_biped',
  intelligenceTier: 'High',
  dignityTier: 'MischievousSocial',
});

export const ASSET_META = Object.freeze({
  id: ASSET_ID,
  packId: PACK_ID,
  refId: 'c7_face_human',
  name: 'Golden Tent Steppe Nomad Human',
  tier: 'C',
  revision: 'v7 Option 3',
  styleId: V7_STYLE_ID,
  voxelSizeMeters: V7_HEAD_PITCH_M,
  bodyPitchMeters: V7_BODY_PITCH_M,
  handPitchMeters: V7_HAND_PITCH_M,
  headPitchMeters: V7_HEAD_PITCH_M,
  statureMeters: 1.714,
  footPlaneY: 0,
  fittedUnderTunic: true,
  hasWeldedGear: false,
  defaultOutfitId: 'starter_steppe_nomad_wrap',
  modularOutfits: Object.freeze(['starter_steppe_nomad_wrap', STEPPE_DEEL_OUTFIT_ID, STEPPE_FALCONER_OUTFIT_ID]),
  materialChannelRefs: Object.freeze({
    eyeCornea: 30,
    eyelidSkin: 31,
    skinLiving: 32,
  }),
  speciesTaxonomy: SPECIES_TAXONOMY,
  tags: Object.freeze(['race', 'human', 'steppe_nomad', 'tier_c', 'v7_option3', 'standalone', 'modular_wearables']),
});

// Pure-data canonical v7 + Option-3 contracts (zero top-level voxel grid / mesh allocation)
const _DEFAULT_BODY_CAGE = buildBodyCage({ raceId: STEPPE_NOMAD_RACE_ID, heightScale: 1.0 });
const _V7_STEPPE_CONTRACTS = createModularRaceContracts({
  assetId: ASSET_ID,
  facePresetId: 'steppe_heroic_01',
  statureMeters: 1.714,
  irisHex: '#b8762a',
  eyelidHex: '#a46f48',
  pupilStyle: 'round',
  archetype: 'agile_biped',
});

export const EYE_SOCKETS = _V7_STEPPE_CONTRACTS.eyeSockets;

export const EXPRESSION_SPEC = _V7_STEPPE_CONTRACTS.expressionSpec;

export const BONES = _V7_STEPPE_CONTRACTS.bones;
export const BONES_27 = _V7_STEPPE_CONTRACTS.bones27;
export const SKIRT_BONES = _V7_STEPPE_CONTRACTS.skirtBones;
export const RACIAL_ANCHORS = _V7_STEPPE_CONTRACTS.racialAnchors;
export const SOCKETS = _DEFAULT_BODY_CAGE.sockets;
export const EXTENSION_ANCHORS = _DEFAULT_BODY_CAGE.extensionAnchors;
export const BODY_MASK = _DEFAULT_BODY_CAGE.bodyMask;

export const MOTION_FIT = _V7_STEPPE_CONTRACTS.motionFit;

export const OUTFITS_MANIFEST = steppeOutfitsManifest;

const MIXED_PIECE_REGISTRY = Object.freeze({
  steppe_deel_coat_a: Object.freeze({ plan: 'A', desc: STEPPE_DEEL_PIECES.steppe_deel_coat_a, sculpt: sculptDeelCoat }),
  steppe_deel_sash_a: Object.freeze({ plan: 'A', desc: STEPPE_DEEL_PIECES.steppe_deel_sash_a, sculpt: sculptDeelSash }),
  steppe_deel_hat_a: Object.freeze({ plan: 'A', desc: STEPPE_DEEL_PIECES.steppe_deel_hat_a, sculpt: sculptDeelHat }),
  steppe_deel_boots_a: Object.freeze({ plan: 'A', desc: STEPPE_DEEL_PIECES.steppe_deel_boots_a, sculpt: sculptDeelBoots }),
  steppe_deel_bracers_a: Object.freeze({ plan: 'A', desc: STEPPE_DEEL_PIECES.steppe_deel_bracers_a, sculpt: sculptDeelBracers }),
  steppe_deel_quiver_a: Object.freeze({ plan: 'A', desc: STEPPE_DEEL_PIECES.steppe_deel_quiver_a, sculpt: sculptDeelQuiver }),
  steppe_falconer_brigandine_b: Object.freeze({ plan: 'B', desc: STEPPE_FALCONER_PIECES.steppe_falconer_brigandine_b, sculpt: sculptFalconerBrigandine }),
  steppe_falconer_cloak_b: Object.freeze({ plan: 'B', desc: STEPPE_FALCONER_PIECES.steppe_falconer_cloak_b, sculpt: sculptFalconerCloak }),
  steppe_falconer_gauntlet_b: Object.freeze({ plan: 'B', desc: STEPPE_FALCONER_PIECES.steppe_falconer_gauntlet_b, sculpt: sculptFalconerGauntlet }),
  steppe_falconer_headband_b: Object.freeze({ plan: 'B', desc: STEPPE_FALCONER_PIECES.steppe_falconer_headband_b, sculpt: sculptFalconerHeadband }),
  steppe_falconer_boots_b: Object.freeze({ plan: 'B', desc: STEPPE_FALCONER_PIECES.steppe_falconer_boots_b, sculpt: sculptFalconerBoots }),
  steppe_falconer_belt_b: Object.freeze({ plan: 'B', desc: STEPPE_FALCONER_PIECES.steppe_falconer_belt_b, sculpt: sculptFalconerBelt }),
});

function resolveAnySteppePieceId(idOrAlias) {
  return resolveDeelPieceId(idOrAlias) || resolveFalconerPieceId(idOrAlias);
}

function normalizeCanonicalGridMaterials(grid) {
  if (!grid || !Array.isArray(grid.materialKeys)) return;
  const oldKeys = grid.materialKeys;
  const remapId = new Uint8Array(oldKeys.length + 1);
  const newKeys = new Array(oldKeys.length);
  const canonicalSlotByKey = new Map();

  for (let i = 0; i < oldKeys.length; i += 1) {
    const raw = oldKeys[i];
    const slotId = i + 1;
    if (slotId === 30) {
      newKeys[i] = 'eye_cornea';
      canonicalSlotByKey.set('eye_cornea', 30);
      remapId[slotId] = 30;
    } else if (slotId === 31) {
      newKeys[i] = 'eyelid_skin';
      canonicalSlotByKey.set('eyelid_skin', 31);
      remapId[slotId] = 31;
    } else if (slotId === 32) {
      newKeys[i] = 'skin_living';
      canonicalSlotByKey.set('skin_living', 32);
      remapId[slotId] = 32;
    } else {
      const mapped = MATERIAL_CANONICAL_REMAP[raw] || (slotId === 6 ? 'fabric' : 'stone');
      newKeys[i] = mapped;
    }
  }

  for (let i = 0; i < oldKeys.length; i += 1) {
    const slotId = i + 1;
    if (slotId >= 30 && slotId <= 32) continue;
    const key = newKeys[i];
    if (!canonicalSlotByKey.has(key)) {
      canonicalSlotByKey.set(key, slotId);
    }
    remapId[slotId] = canonicalSlotByKey.get(key);
  }

  const cells = grid.cells;
  for (let idx = 0; idx < cells.length; idx += 1) {
    const packed = cells[idx];
    if (!packed) continue;
    const oldId = (packed >>> 24) & 0xff;
    const targetId = remapId[oldId] || 1;
    if (targetId !== oldId) {
      cells[idx] = ((targetId << 24) | (packed & 0x00ffffff)) >>> 0;
    }
  }

  for (let i = 0; i < newKeys.length; i += 1) {
    grid.materialKeys[i] = newKeys[i];
  }
  if (grid._matIndexByKey instanceof Map) {
    grid._matIndexByKey.clear();
    for (const [k, id] of canonicalSlotByKey.entries()) {
      grid._matIndexByKey.set(k, id);
    }
  }
}

function findFrontSurfaceZ(grid, x, y, zStart, zEnd) {
  for (let z = Math.min(grid.dimZ - 2, zStart); z >= Math.max(1, zEnd); z -= 1) {
    if (grid.isSolid(x, y, z)) return z;
  }
  return -1;
}

function findEyeSocketMetrics(grid, cx) {
  const corneaId = grid.materialKeys.indexOf('eye_cornea') + 1;
  if (corneaId <= 0) return null;
  const plane = grid.dimX * grid.dimZ;
  let minY = Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  let minLX = Infinity;
  let maxLX = -Infinity;
  let minRX = Infinity;
  let maxRX = -Infinity;
  for (let i = 0; i < grid.cells.length; i += 1) {
    const v = grid.cells[i];
    if (!v || ((v >>> 24) & 0xff) !== corneaId) continue;
    const y = Math.floor(i / plane);
    const rem = i % plane;
    const z = Math.floor(rem / grid.dimX);
    const x = rem % grid.dimX;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z > maxZ) maxZ = z;
    if (x < cx) {
      if (x < minLX) minLX = x;
      if (x > maxLX) maxLX = x;
    } else if (x > cx) {
      if (x < minRX) minRX = x;
      if (x > maxRX) maxRX = x;
    }
  }
  if (!Number.isFinite(minY) || !Number.isFinite(minLX) || !Number.isFinite(minRX)) return null;
  return { yBot: minY, yTop: maxY, corneaZ: maxZ, fz: maxZ + 1, lx0: minLX, lx1: maxLX, rx0: minRX, rx1: maxRX };
}

/**
 * Elevates Steppe Nomad facial craft, symmetric LOD0/LOD1 Option B eyes, brow
 * LOD1 survival, clean 1-vox lip separation, base-body shoulder taper, and
 * canonical semantic materials without disturbing wardrobe collision envelopes.
 */
function polishSteppeNomadBuilt(built, opts = {}, isBaseBody = false) {
  if (!built?.grid) return built;
  const grid = built.grid;
  const cx = built.cx ?? Math.floor(grid.dimX / 2);
  const cz = built.cz ?? Math.floor(grid.dimZ / 2);
  const vs = built.voxelSizeMeters || 0.01;
  const recipe = built.appearanceRecipe || {};
  const lm = built.landmarks || built.bodyCage?.landmarks;

  const skinHex = normalizeHexNumber(recipe.skinToneHex ?? opts.skinToneHex, 0xdca57c);
  const skinLit = lerpColorHex(skinHex, 0xfff0dc, 0.17);
  const skinWarm = shadeColorHex(skinHex, 0.83);
  const skinCheek = lerpColorHex(skinHex, 0xd4745c, 0.22);
  const browHex = normalizeHexNumber(recipe.eyebrowColorHex ?? recipe.hairColorHex, 0x1e1612);
  const irisHex = normalizeHexNumber(recipe.eyeIrisHex ?? opts.eyeIrisHex, 0xa16220);
  const irisVivid = shadeColorHex(irisHex, 1.36);
  const irisMid = lerpColorHex(irisVivid, shadeColorHex(irisHex, 0.88), 0.18);
  const catchlight = lerpColorHex(irisVivid, 0xfff8e6, 0.72);
  const pupilHex = 0x12151c;
  const scleraBot = 0xe8e2d7;
  const scleraTop = shadeColorHex(scleraBot, 0.87);
  const eyelidHex = shadeColorHex(skinHex, 0.72);
  const lashHex = 0x1a1310;
  const upperLidCol = lerpColorHex(eyelidHex, lashHex, 0.80);
  const lowerLidCol = lerpColorHex(skinHex, skinWarm, 0.36);
  const lipHex = lerpColorHex(skinHex, 0x9b4f41, 0.46);
  const lipCornerHex = lerpColorHex(skinHex, lipHex, 0.50);

  const eyelidId = grid.materialKeys.indexOf('eyelid_skin') + 1;
  const skinId = grid.materialKeys.indexOf('skin_living') + 1;
  const furId = grid.materialKeys.indexOf('fur') + 1;

  // 1. Symmetric mirror-parity Option B 4x2 eyes (eliminates LOD1 asymmetric gold/white eye bug!)
  const eye = findEyeSocketMetrics(grid, cx);
  if (eye) {
    const sides = [
      { sgn: -1, xs: [eye.lx0, eye.lx0 + 1, eye.lx0 + 2, eye.lx0 + 3] }, // outer -> inner
      { sgn: 1, xs: [eye.rx1, eye.rx1 - 1, eye.rx1 - 2, eye.rx1 - 3] },  // outer -> inner
    ];

    for (const { sgn, xs } of sides) {
      const topFront = grid.get(xs[1], eye.yTop, eye.fz);
      const botFront = grid.get(xs[1], eye.yBot, eye.fz);
      const topCornea = grid.get(xs[1], eye.yTop, eye.corneaZ);
      const botCornea = grid.get(xs[1], eye.yBot, eye.corneaZ);
      const topClosed = ((topFront >>> 24) & 0xff) === eyelidId || ((topCornea >>> 24) & 0xff) === eyelidId;
      const botClosed = ((botFront >>> 24) & 0xff) === eyelidId || ((botCornea >>> 24) & 0xff) === eyelidId;

      if (!botClosed) {
        for (let k = 0; k < 4; k += 1) {
          const x = xs[k];
          // Mirror symmetric: k=2 (inner-mid, sampled at LOD1 when cx is even) gets bright amber iris on BOTH eyes!
          const colBot = (k === 0 || k === 3) ? scleraBot : (k === 2 ? irisVivid : irisMid);
          grid.set(x, eye.yBot, eye.corneaZ, colBot, 'eye_cornea');
          grid.set(x, eye.yBot, eye.corneaZ - 1, colBot, 'eye_cornea');
        }
      }
      if (!topClosed) {
        for (let k = 0; k < 4; k += 1) {
          const x = xs[k];
          let colTop = scleraTop;
          if (k === 1) colTop = catchlight;
          else if (k === 2) colTop = pupilHex;
          grid.set(x, eye.yTop, eye.corneaZ, colTop, 'eye_cornea');
          grid.set(x, eye.yTop, eye.corneaZ - 1, colTop, 'eye_cornea');
        }
        for (let k = 0; k < 4; k += 1) {
          grid.set(xs[k], eye.yTop + 1, eye.fz, upperLidCol, 'eyelid_skin');
          grid.set(xs[k], eye.yTop + 1, eye.corneaZ, lerpColorHex(skinWarm, eyelidHex, 0.45), 'eyelid_skin');
        }
        const wingX = xs[0] + sgn;
        grid.set(wingX, eye.yTop + 1, eye.fz, lerpColorHex(skinWarm, lashHex, 0.50), 'eyelid_skin');
      }
      for (let k = 0; k < 4; k += 1) {
        grid.set(xs[k], eye.yBot - 1, eye.fz, lowerLidCol, 'eyelid_skin');
      }

      // Expressive resolute steppe eyebrows surviving LOD1 (even arch row yTop + 3)
      const browY = eye.yTop + 2;
      const archY = browY + 1;
      const browXs = [xs[0] + sgn, xs[0], xs[1], xs[2], xs[3]];
      for (let i = 0; i < browXs.length; i += 1) {
        const bx = browXs[i];
        const bz = findFrontSurfaceZ(grid, bx, browY, eye.fz + 1, eye.corneaZ - 1);
        if (bz > 0 && ((grid.get(bx, browY, bz) >>> 24) & 0xff) !== eyelidId) {
          const bCol = i === 0 ? lerpColorHex(browHex, skinWarm, 0.22) : browHex;
          grid.set(bx, browY, bz, bCol, 'fur');
          grid.set(bx, browY, bz - 1, browHex, 'fur');
        }
        if (i >= 1 && i <= 3) {
          const az = findFrontSurfaceZ(grid, bx, archY, eye.fz + 1, eye.corneaZ - 1);
          // Only paint arch crown on forehead skin (never overwrite fur hat brim!)
          if (az > 0 && ((grid.get(bx, archY, az) >>> 24) & 0xff) === skinId) {
            grid.set(bx, archY, az, lerpColorHex(browHex, skinWarm, 0.14), 'fur');
          }
        }
      }
    }

    // 2. Proud sculpted steppe nose bridge & cheek plane refinement
    for (let y = eye.yBot - 3; y <= eye.yTop; y += 1) {
      const zSurf = findFrontSurfaceZ(grid, cx, y, eye.fz + 2, eye.corneaZ);
      if (zSurf > 0 && ((grid.get(cx, y, zSurf) >>> 24) & 0xff) === skinId) {
        grid.set(cx, y, zSurf, y >= eye.yBot - 1 ? skinLit : lerpColorHex(skinHex, skinLit, 0.60), 'skin_living');
      }
    }
    for (const sgn of [-1, 1]) {
      const zWing = findFrontSurfaceZ(grid, cx + sgn, eye.yBot - 3, eye.fz + 1, eye.corneaZ);
      if (zWing > 0 && ((grid.get(cx + sgn, eye.yBot - 3, zWing) >>> 24) & 0xff) === skinId) {
        grid.set(cx + sgn, eye.yBot - 3, zWing, lerpColorHex(skinHex, skinWarm, 0.34), 'skin_living');
      }
      const zCheek = findFrontSurfaceZ(grid, cx + sgn * 4, eye.yBot - 2, eye.fz + 1, eye.corneaZ - 1);
      if (zCheek > 0 && ((grid.get(cx + sgn * 4, eye.yBot - 2, zCheek) >>> 24) & 0xff) === skinId) {
        grid.set(cx + sgn * 4, eye.yBot - 2, zCheek, skinCheek, 'skin_living');
      }
    }

    // 3. Clean 1-vox lip separation at ODD Y row (preserves non-neutral open/teeth expressions!)
    const rawMouthY = eye.yBot - 6;
    const mouthY = rawMouthY % 2 === 0 ? rawMouthY + 1 : rawMouthY;
    const midMouth = grid.get(cx, rawMouthY, eye.fz);
    const isNeutralClosed = midMouth !== 0 && ((midMouth >>> 24) & 0xff) === skinId;
    if (isNeutralClosed && (!opts.expression || opts.expression === 'neutral')) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const zBelow = findFrontSurfaceZ(grid, cx + dx, mouthY - 1, eye.fz + 1, eye.corneaZ);
        if (zBelow > 0 && ((grid.get(cx + dx, mouthY - 1, zBelow) >>> 24) & 0xff) === skinId) {
          grid.set(cx + dx, mouthY - 1, zBelow, Math.abs(dx) <= 1 ? lerpColorHex(skinHex, skinWarm, 0.25) : skinHex, 'skin_living');
        }
        const zLip = findFrontSurfaceZ(grid, cx + dx, mouthY, eye.fz + 1, eye.corneaZ);
        if (zLip > 0 && ((grid.get(cx + dx, mouthY, zLip) >>> 24) & 0xff) === skinId) {
          grid.set(cx + dx, mouthY, zLip, Math.abs(dx) === 2 ? lipCornerHex : lipHex, 'skin_living');
        }
      }
    }
  }

  // 4. Smooth athletic shoulder slope on base_body (strictly trims excess cap bulge, never bloats!)
  if (isBaseBody && lm) {
    const clavY = Math.round((lm.clavicleY ?? 1.434) / vs);
    const shX = Math.round((lm.arm?.shoulder?.[0] ?? 0.198) / vs);
    const zCenter = Math.round((lm.arm?.shoulder?.[2] ?? -0.01) / vs);
    const scanTop = clavY + 4;
    const scanBot = clavY - 18;
    for (const sgn of [-1, 1]) {
      for (let dx = 8; dx <= shX + 6; dx += 1) {
        const ix = cx + sgn * dx;
        if (ix < 0 || ix >= grid.dimX) continue;
        for (let dz = -9; dz <= 9; dz += 1) {
          const iz = cz + dz;
          if (iz < 0 || iz >= grid.dimZ) continue;
          let topY = -1;
          for (let y = scanTop; y >= scanBot; y -= 1) {
            if (grid.isSolid(ix, y, iz)) { topY = y; break; }
          }
          if (topY < scanBot + 1 || topY > clavY + 1) continue;
          const zOff = dz - zCenter;
          const zDrop = 0.055 * zOff * zOff;
          let targetY;
          if (dx <= 16) {
            targetY = (clavY - 0.6) - 0.34 * (dx - 8);
          } else {
            const d = dx - 16;
            targetY = (clavY - 3.32) - 0.42 * d - 0.075 * d * d;
          }
          const maxY = Math.round(targetY - zDrop);
          if (topY > maxY) {
            for (let y = maxY + 1; y <= topY; y += 1) {
              const mid = (grid.get(ix, y, iz) >>> 24) & 0xff;
              if (y >= clavY - 1 && (mid === skinId || mid === furId)) continue;
              grid.clear(ix, y, iz);
            }
          }
        }
      }
    }
  }

  // 5. Canonical declared semantic material normalization (0 matte_voxel, 0 undeclared keys)
  normalizeCanonicalGridMaterials(grid);
  const connectivity26 = analyzeConnectivity26(grid);
  built.connectivity26 = connectivity26;

  // Wrap toAssetHandle so connectivity26 is attached consistently onto handles
  if (typeof built.toAssetHandle === 'function') {
    const origToHandle = built.toAssetHandle.bind(built);
    built.toAssetHandle = (handleOpts = {}) => {
      const h = origToHandle(handleOpts);
      if (h && typeof h === 'object' && Object.isExtensible(h)) {
        h.connectivity26 = connectivity26;
      }
      return h;
    };
  }
  return built;
}

/**
 * Resolves a requested outfit or showcase variant token to a canonical build mode.
 */
export function resolveSteppeOutfitMode(ctx = {}) {
  const safe = ctx && typeof ctx === 'object' ? ctx : {};
  const raw = String(safe.outfitId ?? safe.styleVariant ?? safe.variant ?? STEPPE_DEEL_OUTFIT_ID).trim().toLowerCase();
  if (raw === 'base_body' || raw === 'bare' || raw === 'base' || raw === 'anatomy') {
    return { mode: 'base_body', showHat: false, headwearMode: null };
  }
  if (raw === 'steppe_falconer_b_cap' || raw === 'plan_b_cap') {
    return {
      mode: STEPPE_FALCONER_OUTFIT_ID,
      showHat: safe.showHat !== false,
      headwearMode: safe.headwearMode ?? 'fur_cap',
    };
  }
  if (raw === 'steppe_falconer_b' || raw === 'plan_b' || raw === 'falconer') {
    return {
      mode: STEPPE_FALCONER_OUTFIT_ID,
      showHat: safe.showHat !== false,
      headwearMode: safe.headwearMode ?? 'headband',
    };
  }
  if (raw === 'steppe_deel_a_hat_off' || raw === 'plan_a_hat_off') {
    return {
      mode: STEPPE_DEEL_OUTFIT_ID,
      showHat: false,
      headwearMode: null,
    };
  }
  return {
    mode: STEPPE_DEEL_OUTFIT_ID,
    showHat: safe.showHat !== false,
    headwearMode: safe.headwearMode ?? null,
  };
}

/**
 * Assembles a Steppe Nomad Human character with arbitrary modular piece lists
 * (Plan A, Plan B, mixed Plan A + Plan B pieces, or bare customizable base body).
 */
export function assembleModularSteppeNomad(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const explicitPieces = Array.isArray(opts.pieces)
    ? opts.pieces
    : Array.isArray(opts.equippedPieces)
      ? opts.equippedPieces
      : null;

  // Custom mixed Plan A + Plan B modular assembly path
  if (explicitPieces) {
    const resolvedIds = [...new Set(explicitPieces.map(resolveAnySteppePieceId).filter(Boolean))];
    const filteredIds = opts.showHat === false
      ? resolvedIds.filter((id) => MIXED_PIECE_REGISTRY[id].desc.hostSlot !== 'headwear_hat')
      : resolvedIds;
    filteredIds.sort((a, b) => MIXED_PIECE_REGISTRY[a].desc.layer - MIXED_PIECE_REGISTRY[b].desc.layer);

    if (filteredIds.length === 0) {
      return polishSteppeNomadBuilt(
        buildSteppeNomadBody({ ...opts, actorId: opts.actorId || ASSET_ID }),
        opts,
        true
      );
    }

    const activeHeadId = filteredIds.find((id) => MIXED_PIECE_REGISTRY[id].desc.hostSlot === 'headwear_hat') || null;
    const isDeelHat = activeHeadId === 'steppe_deel_hat_a';
    const isWinterCap = activeHeadId === 'steppe_falconer_headband_b' && opts.headwearMode === 'fur_cap';
    const needsUnderHat = isDeelHat || isWinterCap;
    const headwearMountSlot = !activeHeadId ? null : needsUnderHat ? 'hat' : 'crown';
    const hasBoots = filteredIds.some((id) => MIXED_PIECE_REGISTRY[id].desc.hostSlot === 'footwear_shoes');
    const hasCloak = filteredIds.includes('steppe_falconer_cloak_b');

    const recipe = resolveSteppeAppearanceRecipe({
      ...opts,
      headwearMountSlot,
      activeHeadwearItemId: activeHeadId,
    });
    const bodyProfile = recipe.bodyProfile;
    const bodyCage = buildBodyCage(bodyProfile);
    const lm = bodyCage.landmarks;
    const layout = computeSteppeCanvasLayout(bodyProfile, opts);

    const grid = new VoxelCraftGrid(layout.dimX, layout.dimY, layout.dimZ, {
      voxelSizeMeters: layout.voxelSizeMeters,
      materialKeys: [...HUMANOID_MATERIAL_KEYS],
    });
    const brush = createMeterVoxelBrush(grid, layout.cx, layout.cz, layout.voxelSizeMeters);

    const headH = Math.max(0.18, lm.headCrownY - lm.chinY);
    const body = sculptSteppeNomadBody(brush, {
      ...opts,
      bodyProfile,
      bodyCage,
      attireMode: 'under_layer',
      hideBaseBoots: hasBoots,
      headwearMountSlot,
      activeHeadwearItemId: activeHeadId,
      underHat: needsUnderHat,
      hatBrimY: lm.chinY + 0.725 * headH,
    });

    const dyeA = resolveDeelDyePalette(opts);
    const dyeB = resolveFalconerDyePalette(opts);
    const equippedDescriptors = [];
    for (const id of filteredIds) {
      const rec = MIXED_PIECE_REGISTRY[id];
      rec.sculpt(brush, {
        ...opts,
        fillInnerSeam: true,
        bodyProfile,
        bodyCage,
        landmarks: lm,
        resolvedDye: rec.plan === 'A' ? dyeA : dyeB,
      });
      equippedDescriptors.push(rec.desc);
    }

    const entryId = opts.actorId || opts.entryId || ASSET_ID;
    const clothParts = hasCloak ? FALCONER_CLOAK_XPBD_PARTS : Object.freeze([]);
    const paletteChannels = createPerInstancePaletteChannels({
      skinToneHex: recipe.skinToneHex,
      hairColorHex: recipe.hairColorHex,
      eyeIrisHex: recipe.eyeIrisHex,
      eyebrowColorHex: recipe.eyebrowColorHex,
      beardColorHex: recipe.beardColorHex,
      fabricPrimaryHex: dyeA.primary,
      fabricTrimHex: dyeA.accent,
      leatherHex: dyeB.leather,
      metalHex: dyeB.metal,
    });

    const mixedBuilt = {
      entryId,
      outfitId: 'steppe_mixed_modular',
      grid,
      cx: layout.cx,
      cz: layout.cz,
      voxelSizeMeters: layout.voxelSizeMeters,
      appearanceRecipe: recipe,
      bodyProfile,
      bodyCage,
      landmarks: lm,
      body,
      equippedPieces: Object.freeze(filteredIds),
      equippedDescriptors: Object.freeze(equippedDescriptors),
      hairCoexistence: body.hairCoexistence,
      connectivity26: null,
      clothParts,
      contracts: null,
      toAssetHandle(handleOpts = {}) {
        const lod = Math.max(0, Math.min(2, Number(handleOpts.lod ?? handleOpts.lodLevel ?? 0) | 0));
        const handle = buildCraftAssetHandle(entryId, grid, {
          lodLevel: lod,
          aoStrength: handleOpts.aoStrength ?? 0.90,
          heightGroundShade: handleOpts.heightGroundShade ?? 0.06,
          pivotOrigin: 'feet_bottom_center',
        });
        if (handle && typeof handle === 'object' && Object.isExtensible(handle)) {
          handle.eyeSockets = body.eyeSockets;
          handle.expressionSpec = body.headMeta.expressionSpec;
          handle.bodyMask = bodyCage.bodyMask;
          handle.bones = bodyCage.skeletonBind;
          handle.sockets = bodyCage.sockets;
          handle.extensionAnchors = bodyCage.extensionAnchors;
          handle.clothParts = clothParts;
          handle.outfitId = 'steppe_mixed_modular';
          handle.equippedPieces = Object.freeze(filteredIds);
          handle.hairCoexistence = body.hairCoexistence;
        }
        attachHeadBoneAnchor(handle, lm, body.eyeSockets);
        return handle;
      },
    };

    polishSteppeNomadBuilt(mixedBuilt, opts, false);
    mixedBuilt.contracts = createHumanoidContracts(entryId, body.eyeSockets, body.palette, {
      voxelSizeMeters: layout.voxelSizeMeters,
      bodyProfile,
      bodyCage,
      expressionSpec: body.headMeta.expressionSpec,
      paletteChannels,
      preserveMustache: Boolean(body.components.beard),
      components: body.components,
      hairCoexistence: body.hairCoexistence,
      expressionCollision: body.expressionCollision,
      connectivity26: mixedBuilt.connectivity26,
      outfitId: 'steppe_mixed_modular',
      equippedPieces: Object.freeze(filteredIds),
      clothParts,
      protectedRegions: PROTECTED_BODY_REGIONS,
    });
    return mixedBuilt;
  }

  const resolved = resolveSteppeOutfitMode(opts);
  if (resolved.mode === 'base_body') {
    const built = buildSteppeNomadBody({
      ...opts,
      actorId: opts.actorId || ASSET_ID,
    });
    return polishSteppeNomadBuilt(built, opts, true);
  }
  if (resolved.mode === STEPPE_FALCONER_OUTFIT_ID) {
    const built = assembleSteppeFalconerCharacter({
      ...opts,
      actorId: opts.actorId || ASSET_ID,
      showHat: resolved.showHat,
      headwearMode: resolved.headwearMode,
    });
    return polishSteppeNomadBuilt(built, opts, false);
  }
  const built = assembleSteppeDeelCharacter({
    ...opts,
    actorId: opts.actorId || ASSET_ID,
    showHat: resolved.showHat,
  });
  return polishSteppeNomadBuilt(built, opts, false);
}

/**
 * Lazy showcase entry builder preserving `c2_rc_race_steppe_nomad_human` catalog contract.
 * Default builds the locked v7 Teardown 3.125 cm Body + 1.5625 cm C-Grip Hands +
 * Option-3 1.25 cm Head with Steppe Nomad wrap vest, sash, and riding boots
 * (plus clean `outfitMode: 'underlayer'` / `'bare'` toggle).
 * Explicit legacy Plan A/B modular piece loadouts (`steppe_deel_a`, `steppe_falconer_b`,
 * `pieces: [...]`) continue routing to `assembleModularSteppeNomad`.
 */
export function buildVisual(ctx = {}) {
  const safeCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const explicitKey = String(safeCtx.outfitId ?? safeCtx.styleVariant ?? safeCtx.variant ?? '').trim().toLowerCase();
  const isLegacyWardrobeRequest = Boolean(
    safeCtx.legacy10mm === true ||
    Array.isArray(safeCtx.pieces) ||
    explicitKey === STEPPE_DEEL_OUTFIT_ID ||
    explicitKey === STEPPE_FALCONER_OUTFIT_ID ||
    explicitKey === 'steppe_deel_a_hat_off' ||
    explicitKey === 'steppe_falconer_b_cap'
  );
  if (isLegacyWardrobeRequest) {
    const built = assembleModularSteppeNomad(safeCtx);
    safeCtx?.inspectGrid?.(built.grid, 'root');
    return built.toAssetHandle(safeCtx);
  }
  return assembleV7PlayableRace({ assetId: ASSET_ID, speciesTaxonomy: SPECIES_TAXONOMY }, safeCtx);
}

export const STYLE_VARIANTS = Object.freeze({
  steppe_deel_a: Object.freeze({
    id: STEPPE_DEEL_OUTFIT_ID,
    label: 'Plan A: Classic Steppe Deel',
    labelZh: '方案A 经典金帐游牧袍',
    isDefault: true,
    buildVisual: (ctx = {}) => buildVisual({ ...ctx, outfitId: STEPPE_DEEL_OUTFIT_ID }),
  }),
  steppe_falconer_b: Object.freeze({
    id: STEPPE_FALCONER_OUTFIT_ID,
    label: 'Plan B: Falconer Light Armor',
    labelZh: '方案B 猎鹰骑手轻甲',
    isDefault: false,
    buildVisual: (ctx = {}) => buildVisual({ ...ctx, outfitId: STEPPE_FALCONER_OUTFIT_ID }),
  }),
  steppe_falconer_b_cap: Object.freeze({
    id: 'steppe_falconer_b_cap',
    label: 'Plan B: Falconer Fur Cap',
    labelZh: '方案B 雕花皮帽猎鹰甲',
    isDefault: false,
    buildVisual: (ctx = {}) => buildVisual({ ...ctx, outfitId: STEPPE_FALCONER_OUTFIT_ID, headwearMode: 'fur_cap' }),
  }),
  steppe_deel_a_hat_off: Object.freeze({
    id: 'steppe_deel_a_hat_off',
    label: 'Plan A: Hat Off (Hair Restored)',
    labelZh: '方案A 脱帽全发还原',
    isDefault: false,
    buildVisual: (ctx = {}) => buildVisual({ ...ctx, outfitId: STEPPE_DEEL_OUTFIT_ID, showHat: false }),
  }),
  base_body: Object.freeze({
    id: 'base_body',
    label: 'Base Modular Anatomy Body',
    labelZh: '通用模块化素模基体',
    isDefault: false,
    buildVisual: (ctx = {}) => buildVisual({ ...ctx, outfitId: 'base_body' }),
  }),
});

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
  outfitsManifest: OUTFITS_MANIFEST,
  materialKeys: CANONICAL_MATERIAL_KEYS,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);

export default ASSET_ENTRY;
