/**
 * @file src/content/packs/races_classes/standalone/race_morningstar_human.js
 * Standalone Tier C (0.010 m) Rev C3 Modular V2 playable race module for
 * Morningstar Crown Human (`c2_rc_race_morningstar_human`, ref `c7_face_human`).
 *
 * Pure-JS micro-voxel sculptor with zero `three` imports, zero top-level build
 * calls, 100% canonical declared semantic materials (zero `matte_voxel`),
 * wardrobe-safe anatomical proportions, and symmetric LOD0/LOD1 Option B eyes.
 */

import {
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import {
  VOXEL_SIZE_METERS as _MOD_VOXEL_SIZE_METERS,
  assembleModularRace,
  createModularRaceContracts,
  createStyleVariants,
} from '../modular_parts/_modular_race_runtime.js';

export const ASSET_ID = 'c2_rc_race_morningstar_human';
export const PACK_ID = 'pack_c2_races_classes_builds';
export const VOXEL_SIZE_METERS = _MOD_VOXEL_SIZE_METERS;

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
  name: 'Morningstar Crown Human',
  tier: 'C',
  revision: 'Rev C3 Modular V2',
  voxelSizeMeters: VOXEL_SIZE_METERS,
  statureMeters: 1.76,
  footPlaneY: 0,
  fittedUnderTunic: true,
  hasWeldedGear: false,
  modularV2: true,
  materialChannelRefs: Object.freeze({
    eyeCornea: 30,
    eyelidSkin: 31,
    skinLiving: 32,
  }),
  speciesTaxonomy: SPECIES_TAXONOMY,
  tags: Object.freeze(['race', 'human', 'morningstar', 'tier_c', 'rev_c3', 'standalone']),
});

function normalizeCanonicalGridMaterials(grid) {
  if (!grid || !Array.isArray(grid.materialKeys)) return;
  const oldKeys = grid.materialKeys;
  const remapId = new Uint8Array(oldKeys.length + 1);
  const newKeys = new Array(oldKeys.length);
  const canonicalSlotByKey = new Map();

  // Preserve slots 30, 31, 32 strictly for eye_cornea, eyelid_skin, skin_living.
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

function findEyeSocketMetrics(grid, cx, cz) {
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
  return {
    yBot: minY,
    yTop: maxY,
    corneaZ: maxZ,
    fz: maxZ + 1,
    lx0: minLX,
    lx1: maxLX,
    rx0: minRX,
    rx1: maxRX,
    corneaId,
  };
}

function refineMorningstarFaceAndEyes(grid, cx, cz, info) {
  const eye = findEyeSocketMetrics(grid, cx, cz);
  if (!eye) return;

  const skinHex = info.skinToneHex ?? 0xdfb18b;
  const skinLit = lerpColorHex(skinHex, 0xfff2e4, 0.18);
  const skinWarm = shadeColorHex(skinHex, 0.84);
  const skinCheek = lerpColorHex(skinHex, 0xd87c68, 0.22);
  const browHex = shadeColorHex(info.hairColorHex ?? 0x4a3322, 0.78);
  const lipHex = lerpColorHex(skinHex, 0xa8584a, 0.44);
  const lipCornerHex = lerpColorHex(skinHex, lipHex, 0.52);
  const irisHex = info.eyeIrisHex ?? 0x2b6cb0;
  const irisVivid = shadeColorHex(irisHex, 1.32);
  const irisMid = lerpColorHex(irisVivid, shadeColorHex(irisHex, 0.82), 0.22);
  const catchlight = lerpColorHex(irisVivid, 0xf8fbff, 0.70);
  const pupilHex = 0x111622;
  const scleraBot = 0xe8e2d7;
  const scleraTop = shadeColorHex(scleraBot, 0.88);
  const eyelidHex = shadeColorHex(skinHex, 0.74);
  const lashHex = 0x231a15;
  const upperLidCol = lerpColorHex(eyelidHex, lashHex, 0.78);
  const lowerLidCol = lerpColorHex(skinHex, skinWarm, 0.34);

  const eyelidId = grid.materialKeys.indexOf('eyelid_skin') + 1;
  const skinId = grid.materialKeys.indexOf('skin_living') + 1;

  // 1. Symmetric mirror-parity Option B 4x2 eyes (2 voxels deep in Z, EVEN yBot so LOD1 shows vivid blue iris!)
  let yBot = eye.yBot;
  let yTop = eye.yTop;
  const corneaZ = eye.corneaZ;
  const fz = eye.fz;

  const sides = [
    { sgn: -1, xs: [eye.lx0, eye.lx0 + 1, eye.lx0 + 2, eye.lx0 + 3] }, // outer -> inner
    { sgn: 1, xs: [eye.rx1, eye.rx1 - 1, eye.rx1 - 2, eye.rx1 - 3] },  // outer -> inner
  ];

  const sideStates = sides.map(({ sgn, xs }) => {
    const topFront = grid.get(xs[1], yTop, fz);
    const botFront = grid.get(xs[1], yBot, fz);
    const topCorneaCell = grid.get(xs[1], yTop, corneaZ);
    const botCorneaCell = grid.get(xs[1], yBot, corneaZ);
    return {
      sgn,
      xs,
      topClosed: ((topFront >>> 24) & 0xff) === eyelidId || ((topCorneaCell >>> 24) & 0xff) === eyelidId,
      botClosed: ((botFront >>> 24) & 0xff) === eyelidId || ((botCorneaCell >>> 24) & 0xff) === eyelidId,
    };
  });

  if (yBot % 2 === 1) {
    const oldYBot = yBot;
    const oldYTop = yTop;
    yBot = oldYBot + 1;
    yTop = oldYTop + 1;
    for (const { sgn, xs } of sideStates) {
      const wingX = xs[0] + sgn;
      for (let k = 0; k < 4; k += 1) {
        const x = xs[k];
        grid.set(x, oldYBot - 1, fz, skinHex, 'skin_living');
        grid.set(x, oldYBot - 1, corneaZ, skinHex, 'skin_living');
        grid.set(x, oldYBot, fz, lowerLidCol, 'eyelid_skin');
        grid.set(x, oldYBot, corneaZ, lowerLidCol, 'eyelid_skin');
        grid.set(x, oldYBot, corneaZ - 1, skinWarm, 'skin_living');
        grid.set(x, yBot, corneaZ - 2, 0x1b1513, 'skin_living');
        grid.set(x, yTop, corneaZ - 2, 0x1b1513, 'skin_living');
        grid.clear(x, yBot, fz);
        grid.clear(x, yBot, fz + 1);
        grid.clear(x, yTop, fz);
        grid.clear(x, yTop, fz + 1);
      }
      grid.set(wingX, oldYTop + 1, fz, skinHex, 'skin_living');
      grid.set(wingX, yBot, fz, skinHex, 'skin_living');
      grid.set(wingX, yTop, fz, skinHex, 'skin_living');
      grid.set(xs[3] - sgn, yBot, fz, skinHex, 'skin_living');
      grid.set(xs[3] - sgn, yTop, fz, skinHex, 'skin_living');
    }
  }

  for (const { sgn, xs, topClosed, botClosed } of sideStates) {
    if (!botClosed) {
      for (let k = 0; k < 4; k += 1) {
        const x = xs[k];
        const colBot = (k === 0 || k === 3) ? scleraBot : (k === 2 ? irisVivid : irisMid);
        grid.set(x, yBot, corneaZ, colBot, 'eye_cornea');
        grid.set(x, yBot, corneaZ - 1, colBot, 'eye_cornea');
      }
    } else {
      for (let k = 0; k < 4; k += 1) {
        grid.set(xs[k], yBot, corneaZ, lashHex, 'eyelid_skin');
        grid.set(xs[k], yBot, fz, lashHex, 'eyelid_skin');
      }
    }
    if (!topClosed) {
      for (let k = 0; k < 4; k += 1) {
        const x = xs[k];
        let colTop = scleraTop;
        if (k === 1) colTop = catchlight;
        else if (k === 2) colTop = pupilHex;
        grid.set(x, yTop, corneaZ, colTop, 'eye_cornea');
        grid.set(x, yTop, corneaZ - 1, colTop, 'eye_cornea');
      }
      for (let k = 0; k < 4; k += 1) {
        grid.set(xs[k], yTop + 1, fz, upperLidCol, 'eyelid_skin');
        grid.set(xs[k], yTop + 1, corneaZ, lerpColorHex(skinWarm, eyelidHex, 0.45), 'eyelid_skin');
      }
      const wingX = xs[0] + sgn;
      grid.set(wingX, yTop + 1, fz, lerpColorHex(skinWarm, lashHex, 0.52), 'eyelid_skin');
    } else {
      for (let k = 0; k < 4; k += 1) {
        grid.set(xs[k], yTop, corneaZ, upperLidCol, 'eyelid_skin');
        grid.set(xs[k], yTop, fz, upperLidCol, 'eyelid_skin');
      }
    }
    for (let k = 0; k < 4; k += 1) {
      grid.set(xs[k], yBot - 1, fz, lowerLidCol, 'eyelid_skin');
    }

    // 2. Sculpted noble eyebrows with LOD1 survival arch (even Y = yTop + 3) and |dy| <= 1 connectivity
    const browY = yTop + 2;
    const archY = browY + 1;
    const browXs = [xs[0] + sgn, xs[0], xs[1], xs[2], xs[3]];
    for (let i = 0; i < browXs.length; i += 1) {
      const bx = browXs[i];
      const bz = findFrontSurfaceZ(grid, bx, browY, fz + 1, corneaZ - 1);
      if (bz > 0) {
        const bCol = i === 0 || i === 4 ? lerpColorHex(browHex, skinWarm, 0.25) : browHex;
        grid.set(bx, browY, bz, bCol, 'fur');
        grid.set(bx, browY, bz - 1, browHex, 'fur');
      }
      if (i >= 1 && i <= 3) {
        const az = findFrontSurfaceZ(grid, bx, archY, fz + 1, corneaZ - 1);
        if (az > 0 && ((grid.get(bx, archY, az) >>> 24) & 0xff) === skinId) {
          grid.set(bx, archY, az, lerpColorHex(browHex, skinWarm, 0.16), 'fur');
        }
      }
    }
  }

  // 3. Refined noble nose bridge (lit dorsal ridge, soft warm alae, zero black holes)
  for (let y = yBot - 3; y <= yTop; y += 1) {
    const zSurf = findFrontSurfaceZ(grid, cx, y, fz + 2, corneaZ);
    if (zSurf > 0) {
      const col = y >= yBot - 1 ? skinLit : lerpColorHex(skinHex, skinLit, 0.65);
      grid.set(cx, y, zSurf, col, 'skin_living');
    }
  }
  const noseTipY = yBot - 3;
  for (const sgn of [-1, 1]) {
    const zWing = findFrontSurfaceZ(grid, cx + sgn, noseTipY, fz + 1, corneaZ);
    if (zWing > 0) grid.set(cx + sgn, noseTipY, zWing, lerpColorHex(skinHex, skinWarm, 0.35), 'skin_living');
    const zCheek = findFrontSurfaceZ(grid, cx + sgn * 4, yBot - 2, fz + 1, corneaZ - 1);
    if (zCheek > 0) grid.set(cx + sgn * 4, yBot - 2, zCheek, skinCheek, 'skin_living');
  }

  // 4. Clean 1-vox lip separation at ODD Y row (prevents LOD1 red chin bleed!)
  const rawMouthY = eye.yBot - 6;
  const mouthY = rawMouthY % 2 === 0 ? rawMouthY + 1 : rawMouthY;
  const midMouth = grid.get(cx, rawMouthY, fz);
  const isNeutralClosed = midMouth !== 0 && ((midMouth >>> 24) & 0xff) === skinId;
  if (isNeutralClosed) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const zBelow = findFrontSurfaceZ(grid, cx + dx, mouthY - 1, fz + 1, corneaZ);
      if (zBelow > 0) {
        const chinCol = Math.abs(dx) <= 1 ? lerpColorHex(skinHex, skinWarm, 0.24) : skinHex;
        grid.set(cx + dx, mouthY - 1, zBelow, chinCol, 'skin_living');
      }
      const zChin = findFrontSurfaceZ(grid, cx + dx, mouthY - 2, fz + 1, corneaZ);
      if (zChin > 0 && Math.abs(dx) <= 1) {
        grid.set(cx + dx, mouthY - 2, zChin, skinLit, 'skin_living');
      }
    }
    for (let dx = -2; dx <= 2; dx += 1) {
      const zLip = findFrontSurfaceZ(grid, cx + dx, mouthY, fz + 1, corneaZ);
      if (zLip > 0) {
        const lCol = Math.abs(dx) === 2 ? lipCornerHex : lipHex;
        grid.set(cx + dx, mouthY, zLip, lCol, 'skin_living');
      }
    }
  }
}

function sculptMorningstarShouldersAndDetails(brush, lm, info) {
  const { grid, isBaseBody, showHat, skinToneHex, hairColorHex, eyeIrisHex, tunicHex, trimHex, bootHex } = info || {};
  if (!grid) return;

  const cx = Math.floor(grid.dimX / 2);
  const cz = Math.floor(grid.dimZ / 2);
  const vs = grid.voxelSizeMeters || 0.01;
  const tunicMat = isBaseBody ? 'woven_cloth' : 'woven_cloth';
  const baseCol = tunicHex ?? 0x1e3a8a;
  const shadeCol = shadeColorHex(baseCol, 0.80);
  const hiCol = lerpColorHex(baseCol, 0xffffff, 0.10);
  const trimCol = trimHex ?? 0xd9a441;
  const skinHex = skinToneHex ?? 0xdfb18b;
  const skinWarm = shadeColorHex(skinHex, 0.84);
  const skinLit = lerpColorHex(skinHex, 0xfff2e4, 0.16);
  const hairBase = hairColorHex ?? 0x4a3322;
  const hairHi = lerpColorHex(hairBase, 0x9c6e46, 0.30);
  const hairDark = shadeColorHex(hairBase, 0.72);

  // 1. Smooth athletic trapezius-clavicle-deltoid shoulder taper (both base_body & dressed, strictly <= outer envelope!)
  const clavY = Math.round((lm?.clavicleY ?? 1.45) / vs);
  const shX = Math.round((lm?.arm?.shoulder?.[0] ?? 0.194) / vs);
  const zCenter = Math.round((lm?.arm?.shoulder?.[2] ?? -0.01) / vs);
  const scanTop = clavY + 4;
  const scanBot = clavY - 18;
  const skinId = grid.materialKeys.indexOf('skin_living') + 1;
  const furId = grid.materialKeys.indexOf('fur') + 1;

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
        // Continuous athletic slope: trapezius (dx=8) -> acromion (dx=16) -> deltoid curve (dx=20..25)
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
            const packed = grid.get(ix, y, iz);
            const mid = (packed >>> 24) & 0xff;
            if (y >= clavY - 1 && (mid === skinId || mid === furId)) continue;
            grid.clear(ix, y, iz);
          }
        } else if (!isBaseBody && topY < maxY && dx >= 10 && dx <= shX - 1 && Math.abs(zOff) <= 4 && topY >= clavY - 8) {
          // Fill concave shoulder saddle ONLY on dressed showcase (keeps base_body cape/cloak envelope 100% wardrobe-safe!)
          const sample = grid.get(ix, topY, iz) & 0xffffff;
          const fillCol = sample ? lerpColorHex(sample, baseCol, 0.25) : ((dx + dz) % 3 === 0 ? hiCol : baseCol);
          for (let y = topY + 1; y <= maxY; y += 1) {
            if (!grid.isSolid(ix, y, iz)) {
              grid.set(ix, y, iz, y === maxY ? shadeCol : fillCol, tunicMat);
            }
          }
        }
      }
    }
  }

  // 2. Clean clavicle hollow & suprasternal notch shading at base of neck
  const neckCollarY = clavY;
  for (let dx = -5; dx <= 5; dx += 1) {
    const zF = findFrontSurfaceZ(grid, cx + dx, neckCollarY, cz + 12, cz);
    if (zF > 0 && ((grid.get(cx + dx, neckCollarY, zF) >>> 24) & 0xff) === skinId) {
      const col = Math.abs(dx) <= 1 ? skinWarm : (Math.abs(dx) >= 3 ? skinLit : skinHex);
      grid.set(cx + dx, neckCollarY, zF, col, 'skin_living');
    }
  }

  // 3. Dressed showcase refinements (strictly skipped on bare `base_body` to guarantee zero wardrobe envelope drift!)
  if (!isBaseBody) {
    // 3a. Clean angled sleeve cuff perpendicular to the A-stance bicep (no flat horizontal shelf!)
    const shY = Math.round((lm?.arm?.shoulder?.[1] ?? 1.354) / vs);
    const midUY = Math.round((lm?.arm?.midUpper?.[1] ?? 1.23) / vs);
    const cuffY = Math.round(shY + (midUY - shY) * 0.78);
    const clothId = grid.materialKeys.indexOf('woven_cloth') + 1;
    for (const sgn of [-1, 1]) {
      const xLo = Math.min(cx + sgn * 18, cx + sgn * 32);
      const xHi = Math.max(cx + sgn * 18, cx + sgn * 32);
      for (let x = Math.max(1, xLo); x <= Math.min(grid.dimX - 2, xHi); x += 1) {
        const dxArm = Math.abs(x - cx) - shX;
        const localCuffY = cuffY - Math.round(dxArm * 0.28);
        for (let z = cz - 10; z <= cz + 10; z += 1) {
          for (let y = localCuffY - 4; y <= localCuffY + 3; y += 1) {
            const v = grid.get(x, y, z);
            if (!v) continue;
            const mid = (v >>> 24) & 0xff;
            if (mid !== clothId && mid !== skinId) continue;
            if (y < localCuffY) {
              if (mid === clothId) grid.set(x, y, z, skinHex, 'skin_living');
            } else if (y === localCuffY) {
              const isOuterFace = dxArm >= 1 && (!grid.isSolid(x + sgn, y, z) || !grid.isSolid(x, y, z + 1) || !grid.isSolid(x, y, z - 1));
              grid.set(x, y, z, isOuterFace ? trimCol : shadeCol, isOuterFace ? 'silk_trim' : 'woven_cloth');
            } else if (y === localCuffY + 1 && mid === skinId) {
              grid.set(x, y, z, shadeCol, 'woven_cloth');
            }
          }
        }
      }
    }

    // 3b. Crisp tailored gold-piped V-neck & subtle heraldic center placket + waist belt
    const vBotY = clavY - 6;
    for (let y = vBotY; y <= clavY; y += 1) {
      const frac = (y - vBotY) / Math.max(1, clavY - vBotY);
      const vHalf = Math.round(frac * 4);
      for (let dx = -(vHalf + 1); dx <= vHalf + 1; dx += 1) {
        const zF = findFrontSurfaceZ(grid, cx + dx, y, cz + 18, cz + 2);
        if (zF <= 0) continue;
        const ax = Math.abs(dx);
        if (ax <= vHalf && y > vBotY) {
          grid.set(cx + dx, y, zF, ax === 0 && y < clavY - 2 ? skinWarm : skinHex, 'skin_living');
        } else if (ax === vHalf + 1 || (y === vBotY && ax <= 1)) {
          grid.set(cx + dx, y, zF, trimCol, 'silk_trim');
        }
      }
    }

    // Subtle flush waist leather sash & small royal brass buckle on surface
    const waistY = Math.round((lm?.waistY ?? 1.04) / vs) - 1;
    for (let y = waistY - 2; y <= waistY + 1; y += 1) {
      for (let x = cx - 19; x <= cx + 19; x += 1) {
        for (let z = cz - 14; z <= cz + 14; z += 1) {
          if (!grid.isSolid(x, y, z)) continue;
          const isSurface = !grid.isSolid(x + 1, y, z) || !grid.isSolid(x - 1, y, z)
            || !grid.isSolid(x, y, z + 1) || !grid.isSolid(x, y, z - 1);
          if (!isSurface) continue;
          if (Math.abs(x - cx) <= 2 && z > cz + 6 && y >= waistY - 1 && y <= waistY) {
            grid.set(x, y, z, trimCol, 'brass_metal');
          } else {
            const bCol = y === waistY + 1 || y === waistY - 2
              ? shadeColorHex(bootHex ?? 0x4b2f1c, 0.78)
              : (bootHex ?? 0x4b2f1c);
            grid.set(x, y, z, bCol, 'tanned_leather');
          }
        }
      }
    }

    // 3c. Layered temple hair polish filling boxy short_crop temple steps cleanly above brows
    const eye = findEyeSocketMetrics(grid, cx, cz);
    if (eye) {
      const browClearY = eye.yTop + 4;
      for (const sgn of [-1, 1]) {
        for (let y = eye.yBot; y <= browClearY + 6; y += 1) {
          for (let dx = 8; dx <= 11; dx += 1) {
            const ix = cx + sgn * dx;
            for (let dz = -6; dz <= 4; dz += 1) {
              const iz = cz + dz;
              if (!grid.isSolid(ix, y, iz)) continue;
              if (((grid.get(ix, y, iz) >>> 24) & 0xff) === furId) {
                const wave = Math.sin(y * 0.45 + dz * 0.35);
                const col = wave > 0.55 ? hairHi : (wave < -0.55 ? hairDark : hairBase);
                grid.set(ix, y, iz, col, 'fur');
              }
            }
          }
        }
      }

      // 3d. Sleek skull-hugging Morningstar golden coronet (replaces chunky protruding generic circlet!)
      if (showHat) {
        const bandY = eye.yTop + 6;
        for (let dx = -11; dx <= 11; dx += 1) {
          const ix = cx + dx;
          // Front arc strictly hugging scanned hair/forehead contour
          const zFront = findFrontSurfaceZ(grid, ix, bandY, cz + 14, cz - 12);
          if (zFront >= cz - 1) {
            const isCrest = Math.abs(dx) <= 2 && zFront >= cz + 6;
            grid.set(ix, bandY, zFront, trimCol, 'brass_metal');
            if (Math.abs(dx) <= 7 && zFront >= cz + 4) {
              grid.set(ix, bandY, zFront + 1, shadeColorHex(trimCol, 1.08), 'brass_metal');
            }
            if (isCrest) {
              const isGem = dx === 0;
              grid.set(ix, bandY + 1, zFront + 1, isGem ? (eyeIrisHex ?? 0x3b82f6) : trimCol, isGem ? 'glaze_gem' : 'brass_metal');
              if (dx === 0) grid.set(ix, bandY + 2, zFront + 1, shadeColorHex(trimCol, 1.12), 'brass_metal');
            }
          }
        }
        // Side/back thin flush band completing the circlet continuously
        for (const sgn of [-1, 1]) {
          for (let dz = -10; dz <= 4; dz += 1) {
            const iz = cz + dz;
            let outerX = -1;
            for (let dx = 12; dx >= 4; dx -= 1) {
              if (grid.isSolid(cx + sgn * dx, bandY, iz)) { outerX = cx + sgn * dx; break; }
            }
            if (outerX > 0) grid.set(outerX, bandY, iz, shadeColorHex(trimCol, 0.92), 'brass_metal');
          }
        }
      }
    }
  }

  // 4. Rev C3 + Option B symmetric facial & LOD1 survival craft pass (both base_body & dressed)
  refineMorningstarFaceAndEyes(grid, cx, cz, info);

  // 5. Final canonical declared semantic material normalization (0 matte_voxel, 0 undeclared keys)
  normalizeCanonicalGridMaterials(grid);
}

const _MOD_RACE_SPEC = Object.freeze({
  assetId: ASSET_ID,
  shortId: 'morningstar_human',
  name: 'Morningstar Crown Human',
  statureMeters: 1.76,
  hasCrownHeadwear: false, // Replaced with sleek skull-hugging Morningstar coronet in sculptSpeciesParts
  extraHeadroomM: 0.34,
  extraHalfXM: 0.29, // Guarantees even cx so LOD1 eye pooling is 100% mirror-symmetric!
  extraHalfZM: 0.56, // Guarantees even corneaZ (68) & odd fz (69) for LOD1 eye survival!
  speciesTaxonomy: SPECIES_TAXONOMY,
  sculptSpeciesParts: sculptMorningstarShouldersAndDetails,
  defaults: Object.freeze({
    buildId: 'standard',
    facePresetId: 'heartland_oval_03',
    hairstyleId: 'short_crop_01',
    eyebrowId: 'straight_02',
    beardId: 'none',
    earHornAttachmentId: 'human_default',
    tattooScarId: 'none',
    eyePupilStyle: 'round',
    skinToneHex: 0xdfb18b,
    hairColorHex: 0x4a3322,
    eyeIrisHex: 0x2b6cb0,
    underTunicMainHex: 0x1e3a8a,
    underTunicShadeHex: 0x152960,
    underTunicTrimHex: 0xd9a441,
    trouserMainHex: 0x3b495e,
    trouserShadeHex: 0x283242,
    bootHex: 0x4e321e,
  }),
});

const _MOD_CONTRACTS = createModularRaceContracts({
  assetId: ASSET_ID,
  facePresetId: 'heartland_oval_03',
  statureMeters: 1.76,
  irisHex: '#2b6cb0',
  eyelidHex: '#b48763',
  pupilStyle: 'round',
  archetype: 'agile_biped',
});

// Sync exported EYE_SOCKETS to head-local coordinates matching runtime HeadModule output
const _HEAD_PIVOT_Y = Number(((_MOD_CONTRACTS.bodyCage.landmarks.chinY ?? 1.51633) - 0.008).toFixed(4));
const _EYE_LOCAL_Y = Number((0.4583 * 0.98 * (_MOD_CONTRACTS.bodyCage.landmarks.headCrownY - _MOD_CONTRACTS.bodyCage.landmarks.chinY) + 0.008).toFixed(4));

export const EYE_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'eye_L',
    side: 'L',
    bone: 'head',
    facing: Object.freeze([0, 0, 1]),
    recessDepthV: 1,
    eyeWidthV: 4,
    eyeHeightV: 2,
    pupilStyle: 'round',
    irisHex: '#2b6cb0',
    eyelidHex: '#b48763',
    center: Object.freeze([-0.03, _EYE_LOCAL_Y, 0.10]),
    bounds: Object.freeze({
      min: Object.freeze([-0.05, Number((_EYE_LOCAL_Y - 0.01).toFixed(4)), 0.09]),
      max: Object.freeze([-0.01, Number((_EYE_LOCAL_Y + 0.01).toFixed(4)), 0.11]),
    }),
  }),
  Object.freeze({
    id: 'eye_R',
    side: 'R',
    bone: 'head',
    facing: Object.freeze([0, 0, 1]),
    recessDepthV: 1,
    eyeWidthV: 4,
    eyeHeightV: 2,
    pupilStyle: 'round',
    irisHex: '#2b6cb0',
    eyelidHex: '#b48763',
    center: Object.freeze([0.04, _EYE_LOCAL_Y, 0.10]),
    bounds: Object.freeze({
      min: Object.freeze([0.02, Number((_EYE_LOCAL_Y - 0.01).toFixed(4)), 0.09]),
      max: Object.freeze([0.06, Number((_EYE_LOCAL_Y + 0.01).toFixed(4)), 0.11]),
    }),
  }),
]);
void _HEAD_PIVOT_Y;

export const EXPRESSION_SPEC = _MOD_CONTRACTS.expressionSpec;
export const BONES = _MOD_CONTRACTS.bones;
export const SOCKETS = _MOD_CONTRACTS.sockets;
export const EXTENSION_ANCHORS = _MOD_CONTRACTS.extensionAnchors;
export const BODY_MASK = _MOD_CONTRACTS.bodyMask;
export const MOTION_FIT = _MOD_CONTRACTS.motionFit;

export function buildVisual(ctx = {}) {
  const safe = ctx && typeof ctx === 'object' ? ctx : {};
  const rawMode = String(safe.styleVariant ?? safe.outfitId ?? safe.variant ?? '').trim().toLowerCase();
  const isBareCage = rawMode === 'base_body' || rawMode === 'modular_v2_base_body' || rawMode === 'bare' || rawMode === 'anatomy';
  if (isBareCage && !safe.appearanceRecipe?.facePresetId && !safe.facePresetId) {
    return assembleModularRace(_MOD_RACE_SPEC, null, {
      ...safe,
      appearanceRecipe: { ...(safe.appearanceRecipe || {}), facePresetId: 'steppe_heroic_01' },
    });
  }
  return assembleModularRace(_MOD_RACE_SPEC, null, safe);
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
  sockets: SOCKETS,
  extensionAnchors: EXTENSION_ANCHORS,
  styleVariants: STYLE_VARIANTS,
  materialKeys: CANONICAL_MATERIAL_KEYS,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
