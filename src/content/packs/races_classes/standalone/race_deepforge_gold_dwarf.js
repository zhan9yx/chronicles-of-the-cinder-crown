/**
 * @file src/content/packs/races_classes/standalone/race_deepforge_gold_dwarf.js
 * Standalone Tier C (0.010 m) Rev C3 Modular V2 playable race module for
 * Deepforge Geothermal Gold Dwarf (`c2_rc_race_deepforge_gold_dwarf`, ref `c7_face_dwarf`).
 *
 * Pure-JS micro-voxel sculptor with zero `three` imports, zero top-level build
 * calls, 100% canonical declared semantic materials (zero untagged fallback cells),
 * broad dwarven shoulder slope (zero bulbous knobs), sculpted forge-braided
 * beard with molten-gold clasps, wardrobe-safe stout cage, and resurrected
 * symmetric LOD0/LOD1 molten-amber Option B eyes.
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

export const ASSET_ID = 'c2_rc_race_deepforge_gold_dwarf';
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
  name: 'Deepforge Geothermal Gold Dwarf',
  nameZh: '深炉地热金矮人',
  category: 'creature',
  subCategory: 'playable_race',
  faceRefId: 'c7_face_dwarf',
  craftTier: 'C',
  revision: 'Rev C3 Modular V2',
  voxelSizeMeters: VOXEL_SIZE_METERS,
  sizeTier: 'medium',
  statureMeters: 1.4,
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
  tags: Object.freeze(['race', 'dwarf', 'gold_dwarf', 'deepforge', 'rev_c3', 'tier_c']),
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

function sculptGoldDwarfAnatomyAndCraft(brush, lm, info) {
  const { grid, isBaseBody, skinToneHex, hairColorHex, eyeIrisHex, tunicHex, trimHex, bootHex } = info || {};
  if (!grid) return;

  const cx = Math.floor(grid.dimX / 2);
  const cz = Math.floor(grid.dimZ / 2);
  const vs = grid.voxelSizeMeters || 0.01;
  const matSet = new Set(grid.materialKeys || []);
  const clothMat = matSet.has('woven_cloth') ? 'woven_cloth' : 'fabric';

  const baseCol = tunicHex ?? 0x7f1d1d;
  const shadeCol = shadeColorHex(baseCol, 0.76);
  const hiCol = lerpColorHex(baseCol, 0xc84b31, 0.18);
  const trimCol = trimHex ?? 0xfbbf24;
  const goldLit = lerpColorHex(trimCol, 0xfff5c0, 0.34);
  const skinHex = skinToneHex ?? 0xd4a373;
  const skinLit = lerpColorHex(skinHex, 0xffeed6, 0.18);
  const skinWarm = shadeColorHex(skinHex, 0.82);
  const skinCheek = lerpColorHex(skinHex, 0xd47a5e, 0.22);
  const hairBase = hairColorHex ?? 0x451a03;
  const hairHi = lerpColorHex(hairBase, 0x8c441c, 0.44);
  const hairDark = shadeColorHex(hairBase, 0.62);
  const irisHex = eyeIrisHex ?? 0xfbbf24;
  const irisVivid = lerpColorHex(shadeColorHex(irisHex, 1.15), 0xfde047, 0.25);
  const irisMid = lerpColorHex(irisVivid, shadeColorHex(irisHex, 0.82), 0.22);
  const catchlight = lerpColorHex(irisVivid, 0xfffbeb, 0.76);
  const pupilHex = 0x141210;
  const scleraBot = 0xe9e3d8;
  const scleraTop = shadeColorHex(scleraBot, 0.88);
  const eyelidHex = shadeColorHex(skinHex, 0.74);
  const lashHex = 0x24140a;
  const upperLidCol = lerpColorHex(eyelidHex, lashHex, 0.76);
  const lowerLidCol = lerpColorHex(skinHex, skinWarm, 0.36);

  const skinId = grid.materialKeys.indexOf('skin_living') + 1;
  const eyelidId = grid.materialKeys.indexOf('eyelid_skin') + 1;
  const furId = grid.materialKeys.indexOf('fur') + 1;
  const clothId = grid.materialKeys.indexOf('woven_cloth') + 1;

  // 1. Broad, stately Deepforge trapezius-to-deltoid slope:
  //    TRIM-ONLY on base_body (eliminates huge bulbous outer shoulder knobs with 0 wardrobe regression!),
  //    gentle clavicle/trap fill strictly on dressed showcase (!isBaseBody)!
  const clavY = Math.round((lm?.clavicleY ?? 1.064) / vs);
  const shX = Math.round((lm?.arm?.shoulder?.[0] ?? 0.250) / vs);
  const zCenter = Math.round((lm?.arm?.shoulder?.[2] ?? -0.013) / vs);
  const scanTop = clavY + 4;
  const scanBot = clavY - 18;

  for (const sgn of [-1, 1]) {
    for (let dx = 12; dx <= shX + 7; dx += 1) {
      const ix = cx + sgn * dx;
      if (ix < 0 || ix >= grid.dimX) continue;
      for (let dz = -10; dz <= 10; dz += 1) {
        const iz = cz + dz;
        if (iz < 0 || iz >= grid.dimZ) continue;
        let topY = -1;
        for (let y = scanTop; y >= scanBot; y -= 1) {
          if (grid.isSolid(ix, y, iz)) { topY = y; break; }
        }
        if (topY < scanBot + 1 || topY > clavY + 1) continue;

        const zOff = dz - zCenter;
        const zDrop = 0.045 * zOff * zOff;
        let targetY;
        if (dx <= 20) {
          targetY = (clavY - 1.5) - 0.26 * (dx - 12);
        } else {
          const d = dx - 20;
          targetY = (clavY - 3.58) - 0.35 * d - 0.068 * d * d;
        }
        const maxY = Math.round(targetY - zDrop);

        if (topY > maxY) {
          for (let y = maxY + 1; y <= topY; y += 1) {
            const packed = grid.get(ix, y, iz);
            const mid = (packed >>> 24) & 0xff;
            if (y >= clavY && (mid === skinId || mid === furId) && !isBaseBody) continue;
            grid.clear(ix, y, iz);
          }
        } else if (!isBaseBody && topY < maxY && dx >= 13 && dx <= 23 && Math.abs(zOff) <= 5 && topY >= clavY - 8) {
          const sample = grid.get(ix, topY, iz) & 0xffffff;
          const fillCol = sample ? lerpColorHex(sample, baseCol, 0.24) : ((dx + dz) % 3 === 0 ? hiCol : baseCol);
          for (let y = topY + 1; y <= maxY; y += 1) {
            if (!grid.isSolid(ix, y, iz)) {
              grid.set(ix, y, iz, y === maxY ? shadeCol : fillCol, clothMat);
            }
          }
        }
      }
    }
  }

  // 2. Smooth the sharp rear pelvis/buttock shelf strictly on dressed showcase
  //    (keeps bare base_body pelvis envelope untouched for 0 wardrobe regression!)
  const pelvisY = Math.round((lm?.pelvisY ?? 0.637) / vs);
  const waistY = Math.round((lm?.waistY ?? 0.737) / vs);
  if (!isBaseBody) {
    for (let y = pelvisY - 5; y <= pelvisY + 3; y += 1) {
      const t = (y - (pelvisY - 5)) / 8;
      const rearCapZ = cz - Math.round(13 + Math.sin(t * Math.PI) * 1.5);
      for (let x = cx - 16; x <= cx + 16; x += 1) {
        for (let z = rearCapZ - 5; z < rearCapZ; z += 1) {
          if (z >= 1 && grid.isSolid(x, y, z) && ((grid.get(x, y, z) >>> 24) & 0xff) === clothId) {
            grid.clear(x, y, z);
          }
        }
      }
    }
  }

  // 3. CRITICAL LOD1 EYE RESURRECTION + Symmetric Rev C3 Gold-Dwarf Facial Craft!
  //    EVEN cx (62), EVEN corneaZ (72 via extraHalfZM: 0.57), EVEN yBot (122) -> vivid molten-gold LOD1 eyes!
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
          grid.clear(x, oldYTop + 2, fz + 1);
          grid.clear(x, oldYTop + 3, fz + 1);
          grid.set(x, yTop + 1, fz, upperLidCol, 'eyelid_skin');
          grid.set(x, yTop + 1, corneaZ, lerpColorHex(skinWarm, eyelidHex, 0.45), 'eyelid_skin');
          grid.set(x, yBot, corneaZ - 2, 0x1b1513, 'skin_living');
          grid.set(x, yTop, corneaZ - 2, 0x1b1513, 'skin_living');
          grid.clear(x, yBot, fz);
          grid.clear(x, yBot, fz + 1);
          grid.clear(x, yTop, fz);
          grid.clear(x, yTop, fz + 1);
        }
        grid.clear(wingX, oldYTop + 2, fz + 1);
        grid.clear(wingX, oldYTop + 3, fz + 1);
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
        grid.set(xs[0] + sgn, yTop + 1, fz, lerpColorHex(skinWarm, lashHex, 0.56), 'eyelid_skin');
      } else {
        for (let k = 0; k < 4; k += 1) {
          grid.set(xs[k], yTop, corneaZ, upperLidCol, 'eyelid_skin');
          grid.set(xs[k], yTop, fz, upperLidCol, 'eyelid_skin');
        }
      }
      for (let k = 0; k < 4; k += 1) {
        grid.set(xs[k], yBot - 1, fz, lowerLidCol, 'eyelid_skin');
      }

      // Expressive thick Deepforge brows seated cleanly at yTop + 2..3 (EVEN row yTop + 3 survives LOD1!)
      // Keep clean glabella skin gap between left & right brows (zero unibrow bridge!)
      const browY0 = yTop + 2;
      const browY1 = yTop + 3;
      const browXs = [xs[0] + sgn, xs[0], xs[1], xs[2], xs[3]];
      for (let i = 0; i < browXs.length; i += 1) {
        const bx = browXs[i];
        const bz = findFrontSurfaceZ(grid, bx, browY0, fz + 1, corneaZ - 1);
        if (bz > 0) {
          const bCol = i === 2 ? hairHi : (i === 4 ? hairDark : hairBase);
          grid.set(bx, browY0, bz, bCol, 'fur');
          grid.set(bx, browY0, bz - 1, hairDark, 'fur');
          if (i >= 1 && i <= 3) {
            grid.set(bx, browY1, bz, hairBase, 'fur');
            grid.set(bx, browY1, bz - 1, hairDark, 'fur');
            if (i === 1 || i === 2) grid.set(bx, browY0, Math.min(fz, bz + 1), bCol, 'fur');
          }
        }
      }
    }

    // Clear glabella bridge between eyebrows (dx = -1..+1 at yTop + 2..3) so thick brows stay cleanly separated!
    for (let dx = -1; dx <= 1; dx += 1) {
      for (const by of [yTop + 2, yTop + 3]) {
        for (let z = fz + 2; z >= corneaZ; z -= 1) {
          if (grid.isSolid(cx + dx, by, z) && ((grid.get(cx + dx, by, z) >>> 24) & 0xff) === furId) {
            if (z > fz) grid.clear(cx + dx, by, z);
            else grid.set(cx + dx, by, z, skinLit, 'skin_living');
          }
        }
      }
    }

    // Broad noble gold-dwarf nose bridge & warm furnace-lit cheeks (+1 tip gated strictly to !isBaseBody!)
    for (let y = yBot - 3; y <= yTop; y += 1) {
      const zSurf = findFrontSurfaceZ(grid, cx, y, fz + 2, corneaZ);
      if (zSurf > 0) {
        grid.set(cx, y, zSurf, skinLit, 'skin_living');
        if (!isBaseBody && y <= yBot - 1) {
          grid.set(cx, y, Math.min(fz + 1, zSurf + 1), skinHex, 'skin_living');
        }
      }
    }
    for (const sgn of [-1, 1]) {
      for (let y = yBot - 3; y <= yBot - 2; y += 1) {
        const zWing = findFrontSurfaceZ(grid, cx + sgn, y, fz + 1, corneaZ);
        if (zWing > 0) grid.set(cx + sgn, y, zWing, y === yBot - 3 ? skinWarm : skinHex, 'skin_living');
      }
      const zCheek = findFrontSurfaceZ(grid, cx + sgn * 5, yBot - 2, fz + 1, corneaZ - 1);
      if (zCheek > 0) grid.set(cx + sgn * 5, yBot - 2, zCheek, skinCheek, 'skin_living');
    }

    // 4. Dressed showcase craft: clean brow-to-hairline forehead reveal, gold-clasped forge beard & guild tunic!
    if (!isBaseBody) {
      // 4a. Raise frontal hairline cleanly 2 voxels above thick brows (flush, 0 outward +Z bulge for hat_off!)
      const foreheadMinY = yTop + 4;
      const hairLineY = yTop + 6;
      for (let y = foreheadMinY; y < hairLineY; y += 1) {
        for (let dx = -7; dx <= 7; dx += 1) {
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
      // Keep hairline uniform across center forehead (seal any low center bang dip cleanly flush!)
      const crownMaxY = Math.min(grid.dimY - 3, hairLineY + 9);
      for (let y = hairLineY; y <= crownMaxY; y += 1) {
        for (let dx = -9; dx <= 9; dx += 1) {
          const ix = cx + dx;
          const zF = findFrontSurfaceZ(grid, ix, y, cz + 14, cz + 2);
          if (zF > 0) {
            const mid = (grid.get(ix, y, zF) >>> 24) & 0xff;
            if (mid === furId || mid === skinId) {
              const wave = Math.sin(dx * 0.44 + y * 0.30);
              const hCol = wave > 0.44 ? hairHi : (wave < -0.48 ? hairDark : hairBase);
              grid.set(ix, y, zF, hCol, 'fur');
            }
          }
        }
      }

      // 4b. Sculpted Deepforge horseshoe mustache & twin gold-clasped braided beard plaits (preserving mouth!)
      const mouthY = yBot - 6;
      for (let dx = -5; dx <= 5; dx += 1) {
        const ax = Math.abs(dx);
        const drop = ax >= 4 ? -1 : 0;
        const my = mouthY + 1 + drop;
        const mz = findFrontSurfaceZ(grid, cx + dx, my, fz + 2, corneaZ - 2);
        if (mz > 0) {
          const mCol = ax % 2 === 0 ? hairHi : hairBase;
          grid.set(cx + dx, my, mz, mCol, 'fur');
          if (ax <= 4) grid.set(cx + dx, my, Math.min(fz + 1, mz + 1), mCol, 'fur');
          if (ax >= 3) {
            grid.set(cx + dx, my - 1, mz, hairBase, 'fur');
            grid.set(cx + dx, my - 2, mz, hairDark, 'fur');
          }
        }
      }
      const chinY = Math.round((lm?.chinY ?? 1.120) / vs);
      const braidTopY = chinY - 1;
      const braidBotY = chinY - 8;
      for (const sgn of [-1, 1]) {
        const bxCenter = cx + sgn * 3;
        for (let y = braidBotY; y <= braidTopY; y += 1) {
          const t = (y - braidBotY) / Math.max(1, braidTopY - braidBotY);
          const isClasp = y === braidBotY + 2 || y === braidBotY + 5;
          const hw = t > 0.3 ? 2 : 1;
          const bz = fz - 1 + (t < 0.5 ? 1 : 0);
          for (let dx = -hw; dx <= hw; dx += 1) {
            for (let dz = -1; dz <= 1; dz += 1) {
              if (Math.abs(dx) === hw && Math.abs(dz) === 1) continue;
              if (isClasp) {
                const cCol = dz === 1 ? goldLit : trimCol;
                grid.set(bxCenter + dx, y, bz + dz, cCol, 'brass_metal');
              } else {
                const plait = ((dx + y * sgn) & 1) === 0;
                const bCol = plait ? (dz === 1 ? hairHi : hairBase) : hairDark;
                grid.set(bxCenter + dx, y, bz + dz, bCol, 'fur');
              }
            }
          }
        }
      }

      // 4c. Clean angled crimson & gold-piped sleeve cuffs perpendicular to stout A-stance bicep
      const shY = Math.round((lm?.arm?.shoulder?.[1] ?? 0.987) / vs);
      const midUY = Math.round((lm?.arm?.midUpper?.[1] ?? 0.890) / vs);
      const cuffY = Math.round(shY + (midUY - shY) * 0.74);
      for (const sgn of [-1, 1]) {
        const xLo = Math.min(cx + sgn * 22, cx + sgn * 36);
        const xHi = Math.max(cx + sgn * 22, cx + sgn * 36);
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
                const isOuter = dxArm >= 2 && (!grid.isSolid(x + sgn, y, z) || !grid.isSolid(x, y, z + 1));
                grid.set(x, y, z, isOuter ? trimCol : shadeCol, isOuter ? 'silk_trim' : clothMat);
              } else if (y === localCuffY + 1 && mid === skinId) {
                grid.set(x, y, z, shadeCol, clothMat);
              }
            }
          }
        }
      }

      // 4d. Deepforge guildmaster leather waist belt + hammered gold geothermal anvil buckle flush on waist
      for (let y = waistY - 2; y <= waistY + 1; y += 1) {
        for (let x = cx - 22; x <= cx + 22; x += 1) {
          for (let z = cz - 16; z <= cz + 16; z += 1) {
            if (!grid.isSolid(x, y, z)) continue;
            const isSurface = !grid.isSolid(x + 1, y, z) || !grid.isSolid(x - 1, y, z)
              || !grid.isSolid(x, y, z + 1) || !grid.isSolid(x, y, z - 1);
            if (!isSurface) continue;
            if (Math.abs(x - cx) <= 3 && z > cz + 6 && y >= waistY - 1 && y <= waistY) {
              const isStud = Math.abs(x - cx) === 3;
              grid.set(x, y, z, isStud ? shadeColorHex(trimCol, 0.84) : goldLit, 'brass_metal');
            } else {
              const bCol = y === waistY + 1 || y === waistY - 2
                ? shadeColorHex(bootHex ?? 0x451a03, 0.78)
                : (bootHex ?? 0x451a03);
              grid.set(x, y, z, bCol, 'tanned_leather');
            }
          }
        }
      }
    }
  }

  // 5. Final canonical declared semantic material normalization (0 untagged cells, 0 undeclared keys)
  normalizeCanonicalGridMaterials(grid);
}

const _MOD_RACE_SPEC = Object.freeze({
  assetId: ASSET_ID,
  shortId: 'deepforge_gold_dwarf',
  name: 'Deepforge Geothermal Gold Dwarf',
  statureMeters: 1.4,
  hasCrownHeadwear: false,
  extraHeadroomM: 0.34,
  extraHalfXM: 0.28, // Even cx (62) for mirror-symmetric LOD1 eyes!
  extraHalfZM: 0.57, // Shifts cz to 64 -> EVEN corneaZ (72) & ODD fz (73) so LOD1 eyes survive!
  speciesTaxonomy: SPECIES_TAXONOMY,
  sculptSpeciesParts: sculptGoldDwarfAnatomyAndCraft,
  defaults: Object.freeze({
    buildId: 'stout',
    facePresetId: 'hearth_broad_06',
    hairstyleId: 'short_crop_01',
    eyebrowId: 'thick_veteran_03',
    beardId: 'dwarf_braided_beard_01',
    earHornAttachmentId: 'dwarf_sturdy_01',
    tattooScarId: 'none',
    eyePupilStyle: 'round',
    skinToneHex: 0xd4a373,
    hairColorHex: 0x451a03,
    eyeIrisHex: 0xfbbf24,
    underTunicMainHex: 0x7f1d1d,
    underTunicShadeHex: 0x450a0a,
    underTunicTrimHex: 0xfbbf24,
    trouserMainHex: 0x292524,
    trouserShadeHex: 0x1c1917,
    bootHex: 0x451a03,
  }),
});

const _MOD_CONTRACTS = createModularRaceContracts({
  assetId: ASSET_ID,
  facePresetId: 'hearth_broad_06',
  statureMeters: 1.4,
  irisHex: '#fbbf24',
  eyelidHex: '#a6794d',
  pupilStyle: 'round',
  archetype: 'heavy_biped',
});

const _EYE_LOCAL_Y = Number((0.4583 * 0.96 * (_MOD_CONTRACTS.bodyCage.landmarks.headCrownY - _MOD_CONTRACTS.bodyCage.landmarks.chinY) + 0.018).toFixed(4));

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
    irisHex: '#fbbf24',
    eyelidHex: '#a6794d',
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
    irisHex: '#fbbf24',
    eyelidHex: '#a6794d',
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
