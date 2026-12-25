/**
 * @file src/content/packs/races_classes/standalone/race_clockwork_rock_gnome.js
 * Standalone Tier C (0.010 m) Rev C3 Modular V2 playable race module for
 * Clockwork Expedition Rock Gnome (`c2_rc_race_clockwork_rock_gnome`, ref `c7_face_gnome`).
 *
 * Pure-JS micro-voxel sculptor with zero `three` imports, zero top-level build
 * calls, 100% canonical declared semantic materials (zero untagged fallback cells),
 * brass clockwork brow diadem + temple cog medallions, sculpted gnomish ears,
 * LOD1-surviving expressive auburn brows, wardrobe-safe petite cage, and
 * symmetric LOD0/LOD1 Option B eyes.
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

export const PACK_ID = 'pack_c2_races_classes_builds';
export const ASSET_ID = 'c2_rc_race_clockwork_rock_gnome';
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
  name: 'Clockwork Expedition Rock Gnome',
  nameZh: '考工发条岩侏儒',
  referenceFaceId: 'c7_face_gnome',
  tier: 'C',
  revision: 'Rev C3 Modular V2',
  voxelSizeMeters: VOXEL_SIZE_METERS,
  sizeTier: 'small',
  statureMeters: 1.06,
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
  tags: Object.freeze(['race', 'gnome', 'rock_gnome', 'small', 'standalone', 'rev_c3']),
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

function sculptGnomeClockworkCraft(brush, lm, info) {
  const { grid, isBaseBody, showHat, skinToneHex, hairColorHex, eyeIrisHex, tunicHex, trimHex, bootHex } = info || {};
  if (!grid) return;

  const cx = Math.floor(grid.dimX / 2);
  const cz = Math.floor(grid.dimZ / 2);
  const vs = grid.voxelSizeMeters || 0.01;
  const matSet = new Set(grid.materialKeys || []);
  const clothMat = matSet.has('woven_cloth') ? 'woven_cloth' : 'fabric';

  const skinHex = skinToneHex ?? 0xe6c7a8;
  const skinLit = lerpColorHex(skinHex, 0xfff5e8, 0.20);
  const skinWarm = shadeColorHex(skinHex, 0.84);
  const skinShadow = shadeColorHex(skinHex, 0.72);
  const skinCheek = lerpColorHex(skinHex, 0xdd856e, 0.22);
  const hairBase = hairColorHex ?? 0x9a3412;
  const hairHi = lerpColorHex(hairBase, 0xea8c28, 0.44);
  const hairDark = shadeColorHex(hairBase, 0.68);
  const browHex = shadeColorHex(hairBase, 0.76);
  const irisHex = eyeIrisHex ?? 0x0ea5e9;
  const irisVivid = lerpColorHex(shadeColorHex(irisHex, 1.24), 0x38bdf8, 0.35);
  const irisMid = lerpColorHex(irisVivid, shadeColorHex(irisHex, 0.78), 0.20);
  const catchlight = lerpColorHex(irisVivid, 0xf0fbff, 0.76);
  const pupilHex = 0x101824;
  const scleraBot = 0xe9e5dc;
  const scleraTop = shadeColorHex(scleraBot, 0.88);
  const eyelidHex = shadeColorHex(skinHex, 0.76);
  const lashHex = 0x2c1b12;
  const upperLidCol = lerpColorHex(eyelidHex, lashHex, 0.74);
  const lowerLidCol = lerpColorHex(skinHex, skinWarm, 0.32);

  const baseCol = tunicHex ?? 0x334155;
  const shadeCol = shadeColorHex(baseCol, 0.80);
  const hiCol = lerpColorHex(baseCol, 0xffffff, 0.09);
  const trimCol = trimHex ?? 0xf59e0b;

  const skinId = grid.materialKeys.indexOf('skin_living') + 1;
  const eyelidId = grid.materialKeys.indexOf('eyelid_skin') + 1;
  const furId = grid.materialKeys.indexOf('fur') + 1;
  const clothId = grid.materialKeys.indexOf('woven_cloth') + 1;

  // 1. Petite trapezius-to-deltoid slope: TRIM-ONLY on base_body; gentle saddle fill strictly on !isBaseBody!
  const clavY = Math.round((lm?.clavicleY ?? 0.80) / vs);
  const shX = Math.round((lm?.arm?.shoulder?.[0] ?? 0.13) / vs);
  const zCenter = Math.round((lm?.arm?.shoulder?.[2] ?? -0.008) / vs);
  const scanTop = clavY + 4;
  const scanBot = clavY - 12;

  for (const sgn of [-1, 1]) {
    for (let dx = Math.max(9, shX - 4); dx <= shX + 7; dx += 1) {
      const ix = cx + sgn * dx;
      if (ix < 0 || ix >= grid.dimX) continue;
      for (let dz = -9; dz <= 8; dz += 1) {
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
        if (dx <= shX - 2) {
          targetY = clavY - 0.5 - 0.25 * (dx - (shX - 4));
        } else if (dx <= shX + 1) {
          const d = dx - (shX - 2);
          targetY = clavY - 1.0 - 0.58 * d - 0.14 * d * d;
        } else {
          const d = dx - (shX + 1);
          targetY = clavY - 4.0 - 1.35 * d - 0.24 * d * d;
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
              grid.set(ix, y, iz, y === maxY ? shadeCol : fillCol, clothMat);
            }
          }
        }
      }
    }
  }

  // Smooth sharp rear pelvis shelf strictly on dressed showcase (preserve bare base_body cage!)
  const pelvisY = Math.round((lm?.pelvisY ?? 0.506) / vs);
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
  //    EVEN cx (58), EVEN corneaZ (66), EVEN yBot (94) -> 100% symmetric vivid sky-aether eyes & LOD1 brows!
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
      const oldYTop = yTop;
      yBot -= 1;
      yTop -= 1;
      for (const { sgn, xs } of sideStates) {
        const wingX = xs[0] + sgn;
        for (let k = 0; k < 4; k += 1) {
          const x = xs[k];
          grid.set(x, oldYTop + 1, fz, skinLit, 'skin_living');
          grid.set(x, oldYTop + 1, corneaZ, skinLit, 'skin_living');
          grid.set(x, oldYTop + 2, fz, skinLit, 'skin_living');
          grid.set(x, yBot, corneaZ - 2, 0x1a1512, 'skin_living');
          grid.set(x, yTop, corneaZ - 2, 0x1a1512, 'skin_living');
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
        grid.set(wingX, yTop + 1, fz, lerpColorHex(skinWarm, lashHex, 0.54), 'eyelid_skin');
      } else {
        for (let k = 0; k < 4; k += 1) {
          grid.set(xs[k], yTop, corneaZ, upperLidCol, 'eyelid_skin');
          grid.set(xs[k], yTop, fz, upperLidCol, 'eyelid_skin');
        }
      }
      for (let k = 0; k < 4; k += 1) {
        grid.set(xs[k], yBot - 1, fz, lowerLidCol, 'eyelid_skin');
      }

      // Expressive inquisitive auburn rock-gnome brows with arch crown on EVEN row yTop + 3 (98)
      // so brows survive LOD1 downsample(2) cleanly instead of vanishing!
      const browY = yTop + 2;
      const browXs = [xs[0] + sgn, xs[0], xs[1], xs[2], xs[3]];
      for (let i = 0; i < browXs.length; i += 1) {
        const bx = browXs[i];
        const dyArch = (i >= 1 && i <= 3) ? 1 : 0;
        const gy = browY + dyArch;
        const bz = findFrontSurfaceZ(grid, bx, gy, fz + 1, corneaZ - 1);
        if (bz > 0) {
          if (dyArch === 1) {
            const zUnder = findFrontSurfaceZ(grid, bx, browY, fz + 1, corneaZ);
            if (zUnder > 0 && ((grid.get(bx, browY, zUnder) >>> 24) & 0xff) === furId) {
              grid.set(bx, browY, zUnder, skinLit, 'skin_living');
            }
          }
          const bCol = i === 2 ? hairHi : (i === 0 || i === 4 ? hairDark : browHex);
          grid.set(bx, gy, bz, bCol, 'fur');
        }
      }
    }

    // Prominent warm rock-gnome nose bridge & cheerful ruddy cheeks (protruding tip gated to !isBaseBody)
    for (let y = yBot - 2; y <= yTop; y += 1) {
      const zSurf = findFrontSurfaceZ(grid, cx, y, fz + 2, corneaZ);
      if (zSurf > 0 && ((grid.get(cx, y, zSurf) >>> 24) & 0xff) === skinId) {
        grid.set(cx, y, zSurf, skinLit, 'skin_living');
        if (!isBaseBody && y === yBot - 2) {
          grid.set(cx, y, Math.min(fz + 1, zSurf + 1), skinHex, 'skin_living');
        }
      }
    }
    for (const sgn of [-1, 1]) {
      const zWing = findFrontSurfaceZ(grid, cx + sgn, yBot - 2, fz + 1, corneaZ);
      if (zWing > 0 && ((grid.get(cx + sgn, yBot - 2, zWing) >>> 24) & 0xff) === skinId) {
        grid.set(cx + sgn, yBot - 2, zWing, skinWarm, 'skin_living');
      }
      const zCheek = findFrontSurfaceZ(grid, cx + sgn * 4, yBot - 2, fz + 1, corneaZ - 1);
      if (zCheek > 0 && ((grid.get(cx + sgn * 4, yBot - 2, zCheek) >>> 24) & 0xff) === skinId) {
        grid.set(cx + sgn * 4, yBot - 2, zCheek, skinCheek, 'skin_living');
      }
    }

    // 3. Expressive pointed gnomish ears (fuller lower concha & crisp upward tip within elf_pointed_01 cage)
    const earBaseY = yBot - 1;
    const earReach = isBaseBody ? 4 : 5;
    for (const sgn of [-1, 1]) {
      let attachX = cx + sgn * 9;
      for (let dx = 11; dx >= 7; dx -= 1) {
        if (grid.isSolid(cx + sgn * dx, earBaseY, cz - 1)) {
          attachX = cx + sgn * dx;
          break;
        }
      }
      for (let i = 0; i <= earReach; i += 1) {
        const ex = attachX + sgn * i;
        const ey = earBaseY + Math.round(i * 0.52);
        const ez = cz - 1 - Math.round(i * 0.42);
        grid.set(ex, ey, ez, i >= earReach - 1 ? skinLit : skinHex, 'skin_living');
        if (i < earReach - 1) {
          grid.set(ex, ey + 1, ez, skinLit, 'skin_living');
          grid.set(ex, ey, ez - 1, skinWarm, 'skin_living');
        }
        if (i < earReach - 2) {
          grid.set(ex, ey - 1, ez, i <= 1 ? skinShadow : skinWarm, 'skin_living');
          grid.set(ex, ey, ez + 1, i === 1 ? skinShadow : skinWarm, 'skin_living');
        }
      }
    }

    // 4. Dressed showcase craft: flush hairline/forehead reveal, auburn goatee highlights, sleeves, belt & clockwork diadem!
    if (!isBaseBody) {
      // 4a. Clean forehead reveal above brow crown (yTop + 4 = 99), flush hairline shading (0 +Z bulge for hat_off!)
      const foreheadY = yTop + 4;
      for (let dx = -6; dx <= 6; dx += 1) {
        const ix = cx + dx;
        for (let z = fz + 2; z >= corneaZ; z -= 1) {
          if (!grid.isSolid(ix, foreheadY, z)) continue;
          if (((grid.get(ix, foreheadY, z) >>> 24) & 0xff) === furId) {
            if (z > fz) grid.clear(ix, foreheadY, z);
            else grid.set(ix, foreheadY, z, skinLit, 'skin_living');
          }
        }
      }
      const crownMaxY = Math.min(grid.dimY - 3, yTop + 13);
      for (let y = foreheadY + 1; y <= crownMaxY; y += 1) {
        for (let dx = -9; dx <= 9; dx += 1) {
          const ix = cx + dx;
          if (y === foreheadY + 1 && Math.abs(dx) <= 3) continue;
          const zF = findFrontSurfaceZ(grid, ix, y, cz + 11, cz + 1);
          if (zF > 0) {
            const mid = (grid.get(ix, y, zF) >>> 24) & 0xff;
            if (mid === skinId || mid === furId) {
              const wave = Math.sin(dx * 0.55 + y * 0.38);
              const hCol = wave > 0.42 ? hairHi : (wave < -0.45 ? hairDark : hairBase);
              grid.set(ix, y, zF, hCol, 'fur');
            }
          }
        }
      }

      // Enrich tinkerer goatee & mustache with tonal copper-auburn strand texture (flush on existing fur voxels)
      for (let y = yBot - 11; y <= yBot - 3; y += 1) {
        for (let dx = -5; dx <= 5; dx += 1) {
          const ix = cx + dx;
          for (let z = corneaZ; z <= fz + 2; z += 1) {
            if (!grid.isSolid(ix, y, z)) continue;
            if (((grid.get(ix, y, z) >>> 24) & 0xff) !== furId) continue;
            const strand = ((dx + y) & 1) === 0;
            grid.set(ix, y, z, strand ? hairHi : (y % 3 === 0 ? hairDark : hairBase), 'fur');
          }
        }
      }

      // 4b. Clean angled brass-piped workshop sleeve cuffs perpendicular to petite A-stance arm
      const shY = Math.round((lm?.arm?.shoulder?.[1] ?? 0.747) / vs);
      const midUY = Math.round((lm?.arm?.midUpper?.[1] ?? 0.673) / vs);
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
                grid.set(x, y, z, isOuter ? trimCol : shadeCol, isOuter ? 'silk_trim' : clothMat);
              } else if (y <= localCuffY + 2 && mid === skinId) {
                grid.set(x, y, z, shadeCol, clothMat);
              }
            }
          }
        }
      }

      // 4c. Expedition slate-blue artificer V-collar with amber-brass trim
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
            grid.set(cx + dx, y, zF, y % 2 === 0 ? trimCol : shadeColorHex(trimCol, 0.80), 'brass_metal');
          }
        }
      }

      // 4d. Fitted leather artificer waist belt with brass buckle flush on waist
      const waistY = Math.round((lm?.waistY ?? 0.575) / vs) - 1;
      for (let y = waistY - 1; y <= waistY + 1; y += 1) {
        for (let x = cx - 14; x <= cx + 14; x += 1) {
          for (let z = cz - 11; z <= cz + 11; z += 1) {
            if (!grid.isSolid(x, y, z)) continue;
            const isSurface = !grid.isSolid(x + 1, y, z) || !grid.isSolid(x - 1, y, z)
              || !grid.isSolid(x, y, z + 1) || !grid.isSolid(x, y, z - 1);
            if (!isSurface) continue;
            if (Math.abs(x - cx) <= 2 && z > cz + 4 && y === waistY) {
              grid.set(x, y, z, Math.abs(x - cx) === 2 ? shadeColorHex(trimCol, 0.82) : trimCol, 'brass_metal');
            } else {
              const bCol = y === waistY + 1 ? shadeColorHex(bootHex ?? 0x5c3c24, 0.84) : (bootHex ?? 0x5c3c24);
              grid.set(x, y, z, bCol, 'tanned_leather');
            }
          }
        }
      }

      // 4e. Iconic brass/clockwork brow diadem + cyan aether-lens + temple cog medallions (showHat only!)
      if (showHat) {
        const brassCol = trimHex ?? 0xf59e0b;
        const brassLit = lerpColorHex(brassCol, 0xfef08a, 0.36);
        const bronzeDark = shadeColorHex(brassCol, 0.56);
        const gemCore = eyeIrisHex ?? 0x38bdf8;
        const gemGlint = lerpColorHex(gemCore, 0xe0f2fe, 0.66);
        const brassMat = matSet.has('brass_metal') ? 'brass_metal' : 'brass';
        const gemMat = matSet.has('glaze_gem') ? 'glaze_gem' : 'glaze';

        // Seat cleanly above the EVEN brow crown (yTop + 3 = 98) with a 2-vox forehead reveal (browY = yTop + 5 = 100)!
        const browY = Math.max(yTop + 5, Math.round(((lm?.chinY ?? 0.856) + Math.max(0.18, (lm?.headCrownY ?? 1.064) - (lm?.chinY ?? 0.856)) * 0.74) / vs));

        const findFrontZ = (dx, y) => {
          const ix = cx + dx;
          for (let z = grid.dimZ - 2; z >= cz; z -= 1) {
            if (grid.isSolid(ix, y, z)) return z;
          }
          return cz + 10;
        };

        for (let dx = -10; dx <= 10; dx += 1) {
          const ax = Math.abs(dx);
          const surfZ = findFrontZ(dx, browY);
          const proudZ = surfZ + (ax <= 5 ? 1 : 0);
          const col = ax % 4 === 0 ? bronzeDark : (ax <= 2 ? brassLit : brassCol);
          grid.set(cx + dx, browY, proudZ, col, brassMat);
          grid.set(cx + dx, browY + 1, proudZ, ax <= 4 ? brassLit : brassCol, brassMat);
          for (let z = surfZ; z < proudZ; z += 1) {
            grid.set(cx + dx, browY, z, brassCol, brassMat);
            grid.set(cx + dx, browY + 1, z, brassCol, brassMat);
          }
          if (ax >= 3 && ax <= 6) {
            const wingZ = findFrontZ(dx, browY + 2);
            const targetZ = Math.max(wingZ, proudZ - (ax >= 5 ? 1 : 0));
            grid.set(cx + dx, browY + 2, targetZ, ax === 3 || ax === 5 ? brassLit : bronzeDark, brassMat);
            for (let z = wingZ; z < targetZ; z += 1) {
              grid.set(cx + dx, browY + 2, z, brassCol, brassMat);
            }
          }
        }

        // Raised central clockwork crest + luminous cyan aether-lens
        const midZ = findFrontZ(0, browY + 1) + 1;
        for (let dy = 0; dy <= 3; dy += 1) {
          const halfW = dy === 0 ? 3 : dy === 1 ? 3 : dy === 2 ? 2 : 1;
          for (let dx = -halfW; dx <= halfW; dx += 1) {
            const isGem = Math.abs(dx) <= 1 && (dy === 1 || dy === 2);
            const isGlint = dx === 0 && dy === 2;
            const c = isGlint ? gemGlint : isGem ? gemCore : (dy === 3 || Math.abs(dx) === halfW ? brassLit : bronzeDark);
            const m = isGem ? gemMat : brassMat;
            grid.set(cx + dx, browY + dy, midZ, c, m);
            if (!grid.isSolid(cx + dx, browY + dy, midZ - 1)) {
              grid.set(cx + dx, browY + dy, midZ - 1, brassCol, brassMat);
            }
          }
        }
        grid.set(cx, browY + 4, midZ - 1, brassLit, brassMat);

        // Temple clockwork cog medallions anchored firmly to head/band
        for (const sgn of [-1, 1]) {
          let sideX = cx + sgn * 10;
          for (let x = sgn > 0 ? grid.dimX - 2 : 1; sgn > 0 ? x >= cx : x <= cx; x -= sgn) {
            if (grid.isSolid(x, browY + 1, cz + 1)) { sideX = x; break; }
          }
          const gearX = sideX + sgn;
          const gearZ = cz + 2;
          const gearY = browY + 1;
          grid.set(sideX, gearY, gearZ, bronzeDark, brassMat);
          grid.set(gearX, gearY, gearZ, bronzeDark, brassMat);
          for (const [dy, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            grid.set(gearX, gearY + dy, gearZ + dz, brassLit, brassMat);
            if (!grid.isSolid(sideX, gearY + dy, gearZ + dz)) {
              grid.set(sideX, gearY + dy, gearZ + dz, brassCol, brassMat);
            }
          }
          for (const [dy, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
            grid.set(gearX, gearY + dy, gearZ + dz, brassCol, brassMat);
          }
        }
      }
    }
  }

  // 5. Canonical declared semantic material normalization (0 untagged cells, 0 undeclared keys)
  normalizeCanonicalGridMaterials(grid);
}

const _MOD_RACE_SPEC = Object.freeze({
  assetId: ASSET_ID,
  shortId: 'clockwork_rock_gnome',
  name: 'Clockwork Expedition Rock Gnome',
  statureMeters: 1.06,
  hasCrownHeadwear: true,
  extraHeadroomM: 0.34,
  extraHalfXM: 0.28, // Even cx (58) for mirror-symmetric LOD1 eyes!
  extraHalfZM: 0.56, // Even corneaZ (66) & odd fz (67) so vivid cyan eyes survive LOD1!
  speciesTaxonomy: SPECIES_TAXONOMY,
  sculptSpeciesParts: sculptGnomeClockworkCraft,
  defaults: Object.freeze({
    buildId: 'petite',
    facePresetId: 'steppe_heroic_01',
    hairstyleId: 'short_crop_01',
    eyebrowId: 'straight_02',
    beardId: 'steppe_mustache_goatee_02',
    earHornAttachmentId: 'elf_pointed_01',
    tattooScarId: 'none',
    eyePupilStyle: 'round',
    skinToneHex: 0xe6c7a8,
    hairColorHex: 0x9a3412,
    eyeIrisHex: 0x0ea5e9,
    underTunicMainHex: 0x334155,
    underTunicShadeHex: 0x1e293b,
    underTunicTrimHex: 0xf59e0b,
    trouserMainHex: 0x44403c,
    trouserShadeHex: 0x292524,
    bootHex: 0x5c3c24,
  }),
});

const _MOD_CONTRACTS = createModularRaceContracts({
  assetId: ASSET_ID,
  facePresetId: 'steppe_heroic_01',
  statureMeters: 1.06,
  irisHex: '#0ea5e9',
  eyelidHex: '#be9d7c',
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
    irisHex: '#0ea5e9',
    eyelidHex: '#be9d7c',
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
    irisHex: '#0ea5e9',
    eyelidHex: '#be9d7c',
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
