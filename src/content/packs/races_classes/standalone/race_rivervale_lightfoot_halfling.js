/**
 * @file src/content/packs/races_classes/standalone/race_rivervale_lightfoot_halfling.js
 * Standalone Tier C (0.010 m) Rev C3 Modular V2 playable race module for
 * Rivervale Lightfoot Halfling (`c2_rc_race_rivervale_lightfoot_halfling`, ref `c7_face_halfling`).
 *
 * Pure-JS micro-voxel sculptor with zero `three` imports, zero top-level build
 * calls, 100% canonical declared semantic materials (zero untagged fallback cells),
 * sunlit rosy halfling cheeks, twin chestnut braids with woven wheat-gold ties,
 * wardrobe-safe petite proportions, and symmetric LOD0/LOD1 Option B eyes.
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

export const ASSET_ID = 'c2_rc_race_rivervale_lightfoot_halfling';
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
  name: 'Rivervale Lightfoot Halfling',
  nameZh: '金穗河谷轻足半身人',
  category: 'creature',
  subCategory: 'playable_race',
  faceRefId: 'c7_face_halfling',
  craftTier: 'C',
  revision: 'Rev C3 Modular V2',
  voxelSizeMeters: VOXEL_SIZE_METERS,
  sizeTier: 'small',
  statureMeters: 1.05,
  footPlaneY: 0,
  fittedUnderTunic: true,
  hasWeldedGear: false,
  modularV2: true,
  swappableGarmentBase: true,
  materialChannelRefs: Object.freeze({
    eyeCornea: 30,
    eyelidSkin: 31,
    skinLiving: 32,
  }),
  speciesTaxonomy: SPECIES_TAXONOMY,
  tags: Object.freeze(['race', 'halfling', 'lightfoot_halfling', 'small', 'rev_c3', 'tier_c']),
});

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

function sculptHalflingRivervaleCraft(brush, lm, info) {
  const { grid, isBaseBody, skinToneHex, hairColorHex, eyeIrisHex, tunicHex, trimHex, bootHex } = info || {};
  if (!grid) return;

  const cx = Math.floor(grid.dimX / 2);
  const cz = Math.floor(grid.dimZ / 2);
  const vs = grid.voxelSizeMeters || 0.01;
  const skinHex = skinToneHex ?? 0xedd1b0;
  const skinLit = lerpColorHex(skinHex, 0xfff8ee, 0.22);
  const skinWarm = shadeColorHex(skinHex, 0.85);
  const skinCheek = lerpColorHex(skinHex, 0xe0836e, 0.26);
  const hairBase = hairColorHex ?? 0x854d0e;
  const hairHi = lerpColorHex(hairBase, 0xc78b36, 0.40);
  const hairDark = shadeColorHex(hairBase, 0.68);
  const browHex = shadeColorHex(hairBase, 0.74);
  const irisHex = eyeIrisHex ?? 0x16a34a;
  const irisVivid = shadeColorHex(irisHex, 1.30);
  const irisMid = lerpColorHex(irisVivid, shadeColorHex(irisHex, 0.80), 0.20);
  const catchlight = lerpColorHex(irisVivid, 0xf2fff8, 0.74);
  const pupilHex = 0x101815;
  const scleraBot = 0xe9e5dc;
  const scleraTop = shadeColorHex(scleraBot, 0.88);
  const eyelidHex = shadeColorHex(skinHex, 0.78);
  const lashHex = 0x382314;
  const upperLidCol = lerpColorHex(eyelidHex, lashHex, 0.72);
  const lowerLidCol = lerpColorHex(skinHex, skinWarm, 0.30);
  const lipHex = lerpColorHex(skinHex, 0xc47362, 0.42);
  const lipCornerHex = lerpColorHex(skinHex, lipHex, 0.48);

  const baseCol = tunicHex ?? 0x4d7c0f;
  const shadeCol = shadeColorHex(baseCol, 0.78);
  const hiCol = lerpColorHex(baseCol, 0x8bc34a, 0.16);
  const trimCol = trimHex ?? 0xfef08a;
  const brassCol = 0xd9a438;

  const skinId = grid.materialKeys.indexOf('skin_living') + 1;
  const eyelidId = grid.materialKeys.indexOf('eyelid_skin') + 1;
  const furId = grid.materialKeys.indexOf('fur') + 1;
  const clothId = grid.materialKeys.indexOf('woven_cloth') + 1;

  // 1. Petite halfling shoulder slope: trim boxy upper shoulder corners on BOTH base_body & dressed,
  //    add gentle clavicle/trap fill strictly on dressed showcase (!isBaseBody) for 0 wardrobe regression!
  const clavY = Math.round((lm?.clavicleY ?? 0.790) / vs);
  const shX = Math.round((lm?.arm?.shoulder?.[0] ?? 0.125) / vs);
  const zCenter = Math.round((lm?.arm?.shoulder?.[2] ?? -0.007) / vs);
  const scanTop = clavY + 4;
  const scanBot = clavY - 12;

  for (const sgn of [-1, 1]) {
    for (let dx = Math.max(8, shX - 4); dx <= shX + 6; dx += 1) {
      const ix = cx + sgn * dx;
      if (ix < 0 || ix >= grid.dimX) continue;
      for (let dz = -8; dz <= 8; dz += 1) {
        const iz = cz + dz;
        if (iz < 0 || iz >= grid.dimZ) continue;
        let topY = -1;
        for (let y = scanTop; y >= scanBot; y -= 1) {
          if (grid.isSolid(ix, y, iz)) { topY = y; break; }
        }
        if (topY < scanBot + 1 || topY > clavY + 1) continue;

        const zOff = dz - zCenter;
        const zDrop = 0.058 * zOff * zOff;
        let targetY;
        if (dx <= shX - 2) {
          targetY = (clavY - 0.5) - 0.28 * (dx - Math.max(8, shX - 4));
        } else if (dx <= shX + 1) {
          const d = dx - (shX - 2);
          targetY = (clavY - 1.0) - 0.56 * d - 0.12 * d * d;
        } else {
          const d = dx - (shX + 1);
          targetY = (clavY - 3.8) - 1.25 * d - 0.22 * d * d;
        }
        const maxY = Math.round(targetY - zDrop);

        if (topY > maxY) {
          for (let y = maxY + 1; y <= topY; y += 1) {
            const mid = (grid.get(ix, y, iz) >>> 24) & 0xff;
            if (y >= clavY && (mid === skinId || mid === furId) && !isBaseBody) continue;
            grid.clear(ix, y, iz);
          }
        } else if (!isBaseBody && topY < maxY && dx >= shX - 3 && dx <= shX && Math.abs(zOff) <= 4 && topY >= clavY - 6) {
          const sample = grid.get(ix, topY, iz) & 0xffffff;
          const fillCol = sample ? lerpColorHex(sample, baseCol, 0.25) : ((dx + dz) % 3 === 0 ? hiCol : baseCol);
          for (let y = topY + 1; y <= maxY; y += 1) {
            if (!grid.isSolid(ix, y, iz)) {
              grid.set(ix, y, iz, y === maxY ? shadeCol : fillCol, 'woven_cloth');
            }
          }
        }
      }
    }
  }

  // Smooth sharp rear pelvis shelf strictly on dressed showcase (preserve bare base_body cage!)
  const pelvisY = Math.round((lm?.pelvisY ?? 0.496) / vs);
  if (!isBaseBody) {
    for (let y = pelvisY - 3; y <= pelvisY + 2; y += 1) {
      const t = (y - (pelvisY - 3)) / 5;
      const rearCapZ = cz - Math.round(8 + Math.sin(t * Math.PI) * 1.2);
      for (let x = cx - 12; x <= cx + 12; x += 1) {
        for (let z = rearCapZ - 4; z < rearCapZ; z += 1) {
          if (z >= 1 && grid.isSolid(x, y, z) && ((grid.get(x, y, z) >>> 24) & 0xff) === clothId) {
            grid.clear(x, y, z);
          }
        }
      }
    }
  }

  // 2. Eye & Facial Craft Refinement:
  //    EVEN cx (58), EVEN corneaZ (66), EVEN yBot (92) -> 100% symmetric vivid emerald eyes at LOD0 & LOD1!
  const eye = findEyeSocketMetrics(grid, cx);
  if (eye) {
    let yBot = eye.yBot;
    let yTop = eye.yTop;
    const corneaZ = eye.corneaZ;
    const fz = eye.fz;

    const sides = [
      { sgn: -1, xs: [eye.lx0, eye.lx0 + 1, eye.lx0 + 2, eye.lx0 + 3] },
      { sgn: 1, xs: [eye.rx1, eye.rx1 - 1, eye.rx1 - 2, eye.rx1 - 3] },
    ];

    const sideStates = sides.map(({ sgn, xs }) => {
      const topFront = grid.get(xs[1], yTop, fz);
      const botFront = grid.get(xs[1], yBot, fz);
      const topCornea = grid.get(xs[1], yTop, corneaZ);
      const botCornea = grid.get(xs[1], yBot, corneaZ);
      return {
        sgn,
        xs,
        topClosed: ((topFront >>> 24) & 0xff) === eyelidId || ((topCornea >>> 24) & 0xff) === eyelidId,
        botClosed: ((botFront >>> 24) & 0xff) === eyelidId || ((botCornea >>> 24) & 0xff) === eyelidId,
      };
    });

    if (yBot % 2 === 1) {
      // Shift eye socket -1 vox (93..94 -> 92..93) so yBot is EVEN & gives generous forehead room below bangs!
      const oldYTop = yTop;
      yBot -= 1;
      yTop -= 1;
      for (const { sgn, xs } of sideStates) {
        const wingX = xs[0] + sgn;
        for (let k = 0; k < 4; k += 1) {
          const x = xs[k];
          grid.set(x, oldYTop, corneaZ - 1, skinWarm, 'skin_living');
          grid.set(x, oldYTop + 1, fz, skinLit, 'skin_living');
          grid.set(x, oldYTop + 1, corneaZ, skinLit, 'skin_living');
          grid.set(x, oldYTop + 2, fz, skinLit, 'skin_living');
          grid.set(x, oldYTop + 3, fz, skinLit, 'skin_living');
          grid.clear(x, oldYTop + 2, fz + 1);
          grid.clear(x, oldYTop + 3, fz + 1);
          grid.set(x, yBot, corneaZ - 2, 0x1a1512, 'skin_living');
          grid.set(x, yTop, corneaZ - 2, 0x1a1512, 'skin_living');
          grid.clear(x, yBot, fz);
          grid.clear(x, yBot, fz + 1);
          grid.clear(x, yTop, fz);
          grid.clear(x, yTop, fz + 1);
        }
        grid.set(wingX, oldYTop + 1, fz, skinHex, 'skin_living');
        grid.set(wingX, oldYTop + 2, fz, skinLit, 'skin_living');
        grid.clear(wingX, oldYTop + 2, fz + 1);
        grid.set(wingX, oldYTop + 3, fz, skinLit, 'skin_living');
        grid.clear(wingX, oldYTop + 3, fz + 1);
        grid.set(wingX, yBot, fz, skinHex, 'skin_living');
        grid.set(wingX, yTop, fz, skinHex, 'skin_living');
        grid.set(xs[3] - sgn, yBot, fz, skinHex, 'skin_living');
        grid.set(xs[3] - sgn, yTop, fz, skinHex, 'skin_living');
      }
      // Clear any leftover pre-shift brow voxels across the forehead band before re-sculpting arched brows
      for (let dx = -7; dx <= 7; dx += 1) {
        const ix = cx + dx;
        for (const by of [yTop + 2, yTop + 3]) {
          for (let z = fz + 1; z >= corneaZ; z -= 1) {
            if (grid.isSolid(ix, by, z) && ((grid.get(ix, by, z) >>> 24) & 0xff) === furId) {
              if (z > fz) grid.clear(ix, by, z);
              else grid.set(ix, by, z, skinLit, 'skin_living');
            }
          }
        }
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
          grid.set(xs[k], yTop + 1, corneaZ, lerpColorHex(skinWarm, eyelidHex, 0.44), 'eyelid_skin');
        }
        const wingX = xs[0] + sgn;
        grid.set(wingX, yTop + 1, fz, lerpColorHex(skinWarm, lashHex, 0.50), 'eyelid_skin');
      } else {
        for (let k = 0; k < 4; k += 1) {
          grid.set(xs[k], yTop, corneaZ, upperLidCol, 'eyelid_skin');
          grid.set(xs[k], yTop, fz, upperLidCol, 'eyelid_skin');
        }
      }
      for (let k = 0; k < 4; k += 1) {
        grid.set(xs[k], yBot - 1, fz, lowerLidCol, 'eyelid_skin');
      }

      // Soft arched halfling eyebrows: crown on EVEN row yTop + 3 (96) survives LOD1 cleanly!
      const browY = yTop + 2;
      const browXs = [xs[0] + sgn, xs[0], xs[1], xs[2], xs[3]];
      for (let i = 0; i < browXs.length; i += 1) {
        const bx = browXs[i];
        const dyArch = (i === 1 || i === 2) ? 1 : 0;
        const gy = browY + dyArch;
        const bz = findFrontSurfaceZ(grid, bx, gy, fz + 1, corneaZ - 1);
        if (bz > 0) {
          if (dyArch === 1) {
            const zUnder = findFrontSurfaceZ(grid, bx, browY, fz + 1, corneaZ);
            if (zUnder > 0 && ((grid.get(bx, browY, zUnder) >>> 24) & 0xff) === furId) {
              grid.set(bx, browY, zUnder, skinLit, 'skin_living');
            }
          }
          const bCol = i === 0 || i === 4 ? lerpColorHex(browHex, skinWarm, 0.36) : browHex;
          grid.set(bx, gy, bz, bCol, 'fur');
        }
      }
    }

    // Warm sunlit halfling button nose & rosy apple cheeks
    for (let y = yBot - 2; y <= yTop; y += 1) {
      const zSurf = findFrontSurfaceZ(grid, cx, y, fz + 2, corneaZ);
      if (zSurf > 0 && ((grid.get(cx, y, zSurf) >>> 24) & 0xff) === skinId) {
        grid.set(cx, y, zSurf, skinLit, 'skin_living');
      }
    }
    for (const sgn of [-1, 1]) {
      const zWing = findFrontSurfaceZ(grid, cx + sgn, yBot - 2, fz + 1, corneaZ);
      if (zWing > 0) grid.set(cx + sgn, yBot - 2, zWing, lerpColorHex(skinHex, skinWarm, 0.24), 'skin_living');
      for (const cdx of [3, 4]) {
        const zCheek = findFrontSurfaceZ(grid, cx + sgn * cdx, yBot - 2, fz + 1, corneaZ - 1);
        if (zCheek > 0 && ((grid.get(cx + sgn * cdx, yBot - 2, zCheek) >>> 24) & 0xff) === skinId) {
          grid.set(cx + sgn * cdx, yBot - 2, zCheek, skinCheek, 'skin_living');
        }
      }
    }

    // Clean 1-vox warm lip STRICTLY on ODD Y row (zero LOD1 pink chin block!)
    const rawMouthY = eye.yBot - 5;
    const mouthY = rawMouthY % 2 === 0 ? rawMouthY - 1 : rawMouthY; // 87 (ODD)
    const midMouth = grid.get(cx, mouthY, fz) || grid.get(cx, rawMouthY, fz);
    const isNeutralClosed = midMouth !== 0 && ((midMouth >>> 24) & 0xff) === skinId;
    if (isNeutralClosed) {
      for (let dx = -2; dx <= 2; dx += 1) {
        for (const cy of [mouthY + 1, mouthY, mouthY - 1, mouthY - 2]) {
          const zS = findFrontSurfaceZ(grid, cx + dx, cy, fz + 1, corneaZ);
          if (zS > 0 && ((grid.get(cx + dx, cy, zS) >>> 24) & 0xff) === skinId) {
            const cCol = cy === mouthY - 1 && Math.abs(dx) <= 1
              ? lerpColorHex(skinHex, skinWarm, 0.20)
              : (cy === mouthY - 2 && Math.abs(dx) <= 1 ? skinLit : skinHex);
            grid.set(cx + dx, cy, zS, cCol, 'skin_living');
          }
        }
      }
      for (let dx = -2; dx <= 2; dx += 1) {
        const zLip = findFrontSurfaceZ(grid, cx + dx, mouthY, fz + 1, corneaZ);
        if (zLip > 0) {
          grid.set(cx + dx, mouthY, zLip, Math.abs(dx) === 2 ? lipCornerHex : lipHex, 'skin_living');
        }
      }
    }

    // 3. Dressed showcase craft: clean brow-to-hairline clearance, flush hairline, braid ribbons & pastoral tunic!
    if (!isBaseBody) {
      // 3a. Clean 2-vox forehead clearance above brows (yTop + 4..5), then seal frontal hairline FLUSH (0 +Z bulge!)
      const foreheadMinY = yTop + 4;
      const hairLineY = yTop + 6;
      for (let y = foreheadMinY; y < hairLineY; y += 1) {
        for (let dx = -6; dx <= 6; dx += 1) {
          const ix = cx + dx;
          for (let z = fz + 2; z >= corneaZ; z -= 1) {
            if (!grid.isSolid(ix, y, z)) continue;
            if (((grid.get(ix, y, z) >>> 24) & 0xff) === furId) {
              if (z > fz) grid.clear(ix, y, z);
              else grid.set(ix, y, z, skinLit, 'skin_living');
            }
          }
        }
      }
      const crownMaxY = Math.min(grid.dimY - 3, yTop + 13);
      for (let y = hairLineY; y <= crownMaxY; y += 1) {
        for (let dx = -9; dx <= 9; dx += 1) {
          const ix = cx + dx;
          if (y === hairLineY && Math.abs(dx) <= 3) continue;
          const zF = findFrontSurfaceZ(grid, ix, y, cz + 11, cz + 1);
          if (zF > 0) {
            const mid = (grid.get(ix, y, zF) >>> 24) & 0xff;
            if (mid === skinId || mid === furId) {
              const wave = Math.sin(dx * 0.52 + y * 0.36);
              const hCol = wave > 0.42 ? hairHi : (wave < -0.45 ? hairDark : hairBase);
              grid.set(ix, y, zF, hCol, 'fur');
            }
          }
        }
      }

      // Enrich twin rear braids with honey-chestnut helical highlights & wheat-gold ribbon ties (flush on existing braid voxels!)
      for (let y = clavY - 12; y <= yBot - 2; y += 1) {
        for (let x = cx - 9; x <= cx + 9; x += 1) {
          if (Math.abs(x - cx) < 2) continue;
          for (let z = cz - 14; z <= cz - 4; z += 1) {
            if (!grid.isSolid(x, y, z)) continue;
            if (((grid.get(x, y, z) >>> 24) & 0xff) !== furId) continue;
            if (y === clavY - 4 || y === clavY - 9) {
              grid.set(x, y, z, y === clavY - 4 ? trimCol : brassCol, y === clavY - 4 ? 'silk_trim' : 'brass_metal');
            } else {
              const plait = ((x + y) & 1) === 0;
              grid.set(x, y, z, plait ? hairHi : (y % 3 === 0 ? hairDark : hairBase), 'fur');
            }
          }
        }
      }

      // 3b. Clean angled wheat-gold sleeve cuffs perpendicular to petite A-stance arm
      const shY = Math.round((lm?.arm?.shoulder?.[1] ?? 0.737) / vs);
      const midUY = Math.round((lm?.arm?.midUpper?.[1] ?? 0.665) / vs);
      const cuffY = Math.round(shY + (midUY - shY) * 0.76);
      for (const sgn of [-1, 1]) {
        const xLo = Math.min(cx + sgn * 11, cx + sgn * 22);
        const xHi = Math.max(cx + sgn * 11, cx + sgn * 22);
        for (let x = Math.max(1, xLo); x <= Math.min(grid.dimX - 2, xHi); x += 1) {
          const dxArm = Math.abs(x - cx) - shX;
          const localCuffY = cuffY - Math.round(dxArm * 0.28);
          for (let z = cz - 7; z <= cz + 7; z += 1) {
            for (let y = localCuffY - 4; y <= localCuffY + 3; y += 1) {
              const v = grid.get(x, y, z);
              if (!v) continue;
              const mid = (v >>> 24) & 0xff;
              if (mid !== clothId && mid !== skinId) continue;
              if (y < localCuffY) {
                if (mid === clothId) grid.set(x, y, z, skinHex, 'skin_living');
              } else if (y === localCuffY) {
                const isOuter = dxArm >= 1 && (!grid.isSolid(x + sgn, y, z) || !grid.isSolid(x, y, z + 1) || !grid.isSolid(x, y, z - 1));
                grid.set(x, y, z, isOuter ? trimCol : shadeCol, isOuter ? 'silk_trim' : 'woven_cloth');
              } else if (y <= localCuffY + 2 && mid === skinId) {
                grid.set(x, y, z, shadeCol, 'woven_cloth');
              }
            }
          }
        }
      }

      // 3c. Pastoral Rivervale laced V-collar with wheat-gold embroidery
      const vBotY = clavY - 4;
      for (let y = vBotY; y <= clavY; y += 1) {
        const frac = (y - vBotY) / Math.max(1, clavY - vBotY);
        const vHalf = Math.round(frac * 2.8);
        for (let dx = -(vHalf + 1); dx <= vHalf + 1; dx += 1) {
          const zF = findFrontSurfaceZ(grid, cx + dx, y, cz + 12, cz + 2);
          if (zF <= 0) continue;
          const ax = Math.abs(dx);
          if (ax <= vHalf && y > vBotY) {
            grid.set(cx + dx, y, zF, ax === 0 && y < clavY - 1 ? skinWarm : skinHex, 'skin_living');
          } else if (ax === vHalf + 1 || (y === vBotY && ax <= 1)) {
            grid.set(cx + dx, y, zF, y % 2 === 0 ? trimCol : brassCol, 'silk_trim');
          }
        }
      }

      // 3d. Supple chestnut leather waist belt with bright brass buckle flush on waist
      const waistY = Math.round((lm?.waistY ?? 0.565) / vs) - 1;
      for (let y = waistY - 1; y <= waistY + 1; y += 1) {
        for (let x = cx - 14; x <= cx + 14; x += 1) {
          for (let z = cz - 11; z <= cz + 11; z += 1) {
            if (!grid.isSolid(x, y, z)) continue;
            const isSurface = !grid.isSolid(x + 1, y, z) || !grid.isSolid(x - 1, y, z)
              || !grid.isSolid(x, y, z + 1) || !grid.isSolid(x, y, z - 1);
            if (!isSurface) continue;
            if (Math.abs(x - cx) <= 1 && z > cz + 4 && y === waistY) {
              grid.set(x, y, z, brassCol, 'brass_metal');
            } else {
              const bCol = y === waistY + 1 ? shadeColorHex(bootHex ?? 0x5c3c24, 0.84) : (bootHex ?? 0x5c3c24);
              grid.set(x, y, z, bCol, 'tanned_leather');
            }
          }
        }
      }
    }
  }

  // 4. Canonical declared semantic material normalization (0 untagged cells, 0 undeclared keys)
  normalizeCanonicalGridMaterials(grid);
}

const _MOD_RACE_SPEC = Object.freeze({
  assetId: ASSET_ID,
  shortId: 'rivervale_lightfoot_halfling',
  name: 'Rivervale Lightfoot Halfling',
  statureMeters: 1.05,
  hasCrownHeadwear: false,
  extraHeadroomM: 0.34,
  extraHalfXM: 0.28, // Even cx (58) for mirror-symmetric LOD1 eyes!
  extraHalfZM: 0.56, // Even corneaZ (66) & odd fz (67) so vivid emerald eyes survive LOD1!
  speciesTaxonomy: SPECIES_TAXONOMY,
  sculptSpeciesParts: sculptHalflingRivervaleCraft,
  defaults: Object.freeze({
    buildId: 'petite',
    facePresetId: 'steppe_heroic_01',
    hairstyleId: 'twin_braids_06',
    eyebrowId: 'soft_slender_05',
    beardId: 'none',
    earHornAttachmentId: 'human_default',
    tattooScarId: 'none',
    eyePupilStyle: 'round',
    skinToneHex: 0xedd1b0,
    hairColorHex: 0x854d0e,
    eyeIrisHex: 0x16a34a,
    underTunicMainHex: 0x4d7c0f,
    underTunicShadeHex: 0x3f6212,
    underTunicTrimHex: 0xfef08a,
    trouserMainHex: 0x713f12,
    trouserShadeHex: 0x422006,
    bootHex: 0x5c3c24,
  }),
});

const _MOD_CONTRACTS = createModularRaceContracts({
  assetId: ASSET_ID,
  facePresetId: 'steppe_heroic_01',
  statureMeters: 1.05,
  irisHex: '#16a34a',
  eyelidHex: '#c4a47e',
  pupilStyle: 'round',
  archetype: 'agile_biped',
});

const _EYE_LOCAL_Y = Number((0.4583 * (_MOD_CONTRACTS.bodyCage.landmarks.headCrownY - _MOD_CONTRACTS.bodyCage.landmarks.chinY) + 0.008).toFixed(4));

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
    irisHex: '#16a34a',
    eyelidHex: '#c4a47e',
    center: Object.freeze([-0.03, _EYE_LOCAL_Y, 0.09]),
    bounds: Object.freeze({
      min: Object.freeze([-0.05, Number((_EYE_LOCAL_Y - 0.01).toFixed(4)), 0.08]),
      max: Object.freeze([-0.01, Number((_EYE_LOCAL_Y + 0.01).toFixed(4)), 0.10]),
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
    irisHex: '#16a34a',
    eyelidHex: '#c4a47e',
    center: Object.freeze([0.04, _EYE_LOCAL_Y, 0.09]),
    bounds: Object.freeze({
      min: Object.freeze([0.02, Number((_EYE_LOCAL_Y - 0.01).toFixed(4)), 0.08]),
      max: Object.freeze([0.06, Number((_EYE_LOCAL_Y + 0.01).toFixed(4)), 0.10]),
    }),
  }),
]);

export const EXPRESSION_SPEC = _MOD_CONTRACTS.expressionSpec;
export const BONES = _MOD_CONTRACTS.bones;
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
  sockets: SOCKETS,
  extensionAnchors: EXTENSION_ANCHORS,
  styleVariants: STYLE_VARIANTS,
  materialKeys: CANONICAL_MATERIAL_KEYS,
  buildVisual,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
