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
  } = info || {};
  if (!grid) return { floatingAccentParts: [] };

  const vs = grid.voxelSizeMeters || 0.01;
  const cx = Math.floor(grid.dimX / 2);
  const cz = Math.floor(grid.dimZ / 2);
  const headH = Math.max(0.18, lm.headCrownY - lm.chinY);
  const headXZScale = Math.max(0.75, (lm.faceFrontZ ?? 0.100) / 0.100);
  const eyeY = lm.chinY + 0.4583 * headH;

  const skinMatId = grid._matIndexByKey?.get('skin_living') ?? 32;
  const hornMatId = grid._matIndexByKey?.get('bone_horn') ?? 9;
  const clothMatId = grid._matIndexByKey?.get('woven_cloth') ?? 1;
  const eyeMatId = grid._matIndexByKey?.get('eye_cornea') ?? 30;
  const lidMatId = grid._matIndexByKey?.get('eyelid_skin') ?? 31;

  const skinEmberHi = lerpColorHex(skinToneHex, 0xf27d52, 0.34);
  const skinWarm = shadeColorHex(skinToneHex, 0.85, 0.08);
  const skinDeep = shadeColorHex(skinToneHex, 0.64, -0.04);
  const hornRootCol = 0x3b1b1d;
  const hornBase = 0x1e151c;
  const hornRidge = 0x392731;
  const hornEmber = 0xa83c18;
  const hornTip = 0x160f14;
  const emberGlow = 0xff8c2b;

  const findRearSurfaceZ = (ym, xM = 0) => {
    const ix = Math.round(cx + xM / vs);
    const iy = Math.round(ym / vs);
    for (let z = -22; z <= 4; z += 1) {
      const iz = cz + z;
      if (grid.inBounds(ix, iy, iz) && grid.isSolid(ix, iy, iz)) {
        return z * vs;
      }
    }
    return -0.12;
  };

  // 1. Clear stubby default tiefling_swept_horns_01 voxels above brow so we sculpt ONE unified pair
  const hornClearY0 = Math.round((lm.chinY + headH * 0.68) / vs);
  for (let y = hornClearY0; y < grid.dimY; y += 1) {
    for (let z = 0; z < grid.dimZ; z += 1) {
      for (let x = 0; x < grid.dimX; x += 1) {
        if (((grid.get(x, y, z) >>> 24) & 0xff) === hornMatId) {
          grid.clear(x, y, z);
        }
      }
    }
  }

  // 2. Expressive Curved Sweeping Horns Emerging Cleanly from Brow Ridges (ZERO floating gaps!)
  const browRootY = lm.chinY + headH * 0.74;
  const hornSteps = 34;
  for (const sgn of [-1, 1]) {
    // Seamless brow-to-keratin socket collar embedded cleanly into the upper frontal ridge
    for (let k = 0; k < 4; k += 1) {
      const u = k / 3;
      const rx = sgn * (0.048 + u * 0.010) * headXZScale;
      const ry = browRootY - 0.002 + u * 0.014;
      const rz = (0.056 - u * 0.012) * headXZScale;
      const rad = 0.019 - u * 0.001;
      const ri = Math.ceil(rad / vs);
      for (let dx = -ri; dx <= ri; dx += 1) {
        for (let dy = -ri; dy <= ri; dy += 1) {
          for (let dz = -ri; dz <= ri; dz += 1) {
            if (dx * dx + dy * dy + dz * dz > (rad / vs) * (rad / vs) + 0.3) continue;
            const ix = Math.round(cx + rx / vs) + dx;
            const iy = Math.round(ry / vs) + dy;
            const iz = Math.round(cz + rz / vs) + dz;
            if (!grid.inBounds(ix, iy, iz)) continue;
            const prevMat = (grid.get(ix, iy, iz) >>> 24) & 0xff;
            if (prevMat === eyeMatId || prevMat === lidMatId) continue;
            const col = k === 0 ? lerpColorHex(skinToneHex, hornRootCol, 0.55) : hornRootCol;
            const mat = k === 0 ? 'skin_living' : 'bone_horn';
            grid.set(ix, iy, iz, col, mat);
          }
        }
      }
    }

    // Main sweeping lyre-curved tiefling horn arc (stays compact inside headCrownY, flares heroically above crown!)
    for (let k = 0; k <= hornSteps; k += 1) {
      const t = k / hornSteps;
      const flare = Math.pow(t, 1.35);
      const hx = sgn * (0.054 + flare * 0.095 + Math.sin(t * Math.PI * 0.85) * 0.022) * headXZScale;
      const hy = browRootY + 0.010 + t * 0.140 + Math.sin(t * Math.PI * 0.85) * 0.022 - Math.pow(t, 2.2) * 0.024;
      const hz = (0.052 - t * 0.205 + Math.sin(t * Math.PI) * 0.016) * headXZScale;
      const isRing = k >= 3 && k <= 26 && (k % 4 === 0);
      const rad = Math.max(0.0065, (0.021 * (1 - t * 0.68) + (isRing ? 0.0035 : 0)) * headXZScale);
      const col = t > 0.88
        ? hornTip
        : t > 0.72
          ? lerpColorHex(hornRidge, hornEmber, (t - 0.72) / 0.18)
          : isRing
            ? hornRidge
            : hornBase;
      const ri = Math.ceil(rad / vs);
      for (let dx = -ri; dx <= ri; dx += 1) {
        for (let dy = -ri; dy <= ri; dy += 1) {
          for (let dz = -1; dz <= 1; dz += 1) {
            if (dx * dx + dy * dy + dz * dz * 0.7 > (rad / vs) * (rad / vs) + 0.35) continue;
            const ix = Math.round(cx + hx / vs) + dx;
            const iy = Math.round(hy / vs) + dy;
            const iz = Math.round(cz + hz / vs) + dz;
            if (!grid.inBounds(ix, iy, iz)) continue;
            const prevMat = (grid.get(ix, iy, iz) >>> 24) & 0xff;
            if (prevMat === eyeMatId || prevMat === lidMatId) continue;
            grid.set(ix, iy, iz, col, 'bone_horn');
          }
        }
      }
    }
  }

  // 3. Sculpted Pointed Tiefling Ears Coexisting Cleanly Below & Lateral to Horns
  const earX = 0.094 * headXZScale;
  const earY = lm.chinY + 0.425 * headH;
  for (const sgn of [-1, 1]) {
    const earSteps = 14;
    for (let k = 0; k <= earSteps; k += 1) {
      const t = k / earSteps;
      const ex = sgn * (earX - 0.008 * headXZScale + t * 0.052 * headXZScale);
      const ey = earY - 0.002 + t * 0.024 + t * t * 0.006;
      const ez = -0.008 * headXZScale - t * 0.042 * headXZScale;
      const rY = Math.max(0.005, (0.0115 - t * 0.0065) * headXZScale);
      const rZ = Math.max(0.005, (0.010 - t * 0.005) * headXZScale);
      const ix = Math.round(cx + ex / vs);
      const iy0 = Math.floor((ey - rY) / vs);
      const iy1 = Math.ceil((ey + rY) / vs);
      const iz0 = Math.floor(cz + (ez - rZ) / vs);
      const iz1 = Math.ceil(cz + (ez + rZ) / vs);
      for (let iy = iy0; iy <= iy1; iy += 1) {
        const ny = (iy * vs - ey) / Math.max(0.004, rY);
        for (let iz = iz0; iz <= iz1; iz += 1) {
          const nz = ((iz - cz) * vs - ez) / Math.max(0.004, rZ);
          if (ny * ny + nz * nz > 1.05) continue;
          if (!grid.inBounds(ix, iy, iz)) continue;
          const isConcha = t > 0.10 && t < 0.52 && nz > 0.15 && Math.abs(ny) < 0.45;
          const isRim = ny > 0.35;
          const col = isConcha ? skinDeep : isRim ? skinEmberHi : (t > 0.70 ? skinWarm : skinToneHex);
          grid.set(ix, iy, iz, col, 'skin_living');
        }
      }
    }
  }

  // 4. Warm Crimson/Ember Skin Shading Across Face, Neck & Arms (strictly on solid skin_living!)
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
        // Subtle ember warmth on cheekbones, brow center, forearm ridges, and neck hollows
        if (wy >= lm.chinY && wy <= lm.headCrownY) {
          const absGx = Math.abs(x - cx);
          if (z >= cz + fzV - 2 && absGx >= 4 && absGx <= 7 && y >= eyeRowV - 3 && y <= eyeRowV - 1) {
            grid.set(x, y, z, lerpColorHex(v & 0xffffff, skinEmberHi, 0.32), 'skin_living');
          } else if (wy < lm.chinY + 0.022 && wz < 0.04) {
            grid.set(x, y, z, lerpColorHex(v & 0xffffff, skinDeep, 0.28), 'skin_living');
          }
        } else if (wy < lm.clavicleY && Math.abs(wx) > 0.16) {
          // Warm ember highlight on outer forearms / hands, deep crimson shadow inside
          const ridge = wz > 0.01 ? skinEmberHi : skinDeep;
          grid.set(x, y, z, lerpColorHex(v & 0xffffff, ridge, wz > 0.01 ? 0.18 : 0.22), 'skin_living');
        }
      }
    }
  }
  refineSymmetricTieflingEyes(grid, eyeIrisHex, skinToneHex);

  // 5. Articulated Tapering Spade-Tip Tail Anchored Seamlessly at Rear Pelvis
  // Stays cleanly centered inside the rear wardrobe tail-vent corridor near pelvis, dipping smoothly
  // below belt/skirt hems before curving gracefully sideways to the faceted barbed spade tip!
  const baseY = Math.max(0.75, lm.pelvisY + 0.008);
  const pelvisRearZ = findRearSurfaceZ(baseY, 0);
  const startZ = pelvisRearZ - vs;
  const tailSteps = 84;
  const evalTail = (t) => {
    const z = startZ - t * 0.36 - Math.sin(t * Math.PI) * 0.075;
    const y = baseY - Math.sin(t * Math.PI * 0.85) * 0.24 + Math.pow(t, 2.2) * 0.13;
    const x = Math.pow(t, 2.2) * 0.078;
    return [x, y, z];
  };

  for (let i = 0; i <= tailSteps; i += 1) {
    const t = i / tailSteps;
    const [tx, ty, tz] = evalTail(t);
    const rad = Math.max(0.0105, 0.030 * (1 - t * 0.65));
    const ri = Math.ceil(rad / vs);
    for (let dx = -ri; dx <= ri; dx += 1) {
      for (let dy = -ri; dy <= ri; dy += 1) {
        const dxm = dx * vs;
        const dym = dy * vs;
        if (dxm * dxm + dym * dym > rad * rad + 0.00002) continue;
        const ix = Math.round(cx + (tx + dxm) / vs);
        const iy = Math.round((ty + dym) / vs);
        const iz = Math.round(cz + tz / vs);
        if (!grid.inBounds(ix, iy, iz)) continue;
        // Preserve pelvis/trouser surface voxels completely (zero body overwrite!)
        if (t < 0.16 && grid.isSolid(ix, iy, iz)) continue;
        const isDorsalRidge = dym > rad * 0.42 && Math.abs(dxm) <= rad * 0.45;
        const isVentral = dym < -rad * 0.35;
        const segShade = Math.sin(t * Math.PI * 14) > 0.35;
        let col = skinToneHex;
        if (isDorsalRidge) col = segShade ? hornRidge : skinDeep;
        else if (isVentral) col = skinEmberHi;
        else if (t > 0.78) col = lerpColorHex(skinToneHex, skinDeep, (t - 0.78) / 0.22);
        grid.set(ix, iy, iz, col, 'skin_living');
      }
    }
  }

  // Faceted barbed diamond spade-tip aligned seamlessly with tail-end tangent (ZERO kinked hook!)
  const pEnd = evalTail(1.0);
  const pPrev = evalTail(0.92);
  let dirX = pEnd[0] - pPrev[0];
  let dirY = pEnd[1] - pPrev[1];
  let dirZ = pEnd[2] - pPrev[2];
  const dirLen = Math.max(1e-4, Math.hypot(dirX, dirY, dirZ));
  dirX /= dirLen;
  dirY /= dirLen;
  dirZ /= dirLen;
  // Lateral spade wing vector perpendicular to tangent in XZ
  let sideX = -dirZ;
  let sideZ = dirX;
  const sideLen = Math.max(1e-4, Math.hypot(sideX, sideZ));
  sideX /= sideLen;
  sideZ /= sideLen;

  for (let s = -1; s <= 9; s += 1) {
    const u = Math.max(0, s / 9);
    const halfW = s < 3 ? (0.012 + Math.max(0, s) * 0.011) : Math.max(0.004, 0.036 * (1 - (s - 2.5) / 7.0));
    const lenM = s * 0.0085;
    const stepsW = Math.ceil(halfW / (vs * 0.75));
    for (let wi = -stepsW; wi <= stepsW; wi += 1) {
      const wm = (wi / Math.max(1, stepsW)) * halfW;
      const sx = pEnd[0] + dirX * lenM + sideX * wm;
      const sy = pEnd[1] + dirY * lenM;
      const sz = pEnd[2] + dirZ * lenM + sideZ * wm;
      const isCore = Math.abs(wm) < halfW * 0.36 && s >= 2 && s <= 6;
      const isEdge = Math.abs(wm) > halfW * 0.72 || s >= 7;
      const col = isCore ? emberGlow : isEdge ? hornBase : hornEmber;
      const mat = isCore ? 'glaze_gem' : 'bone_horn';
      for (let dy = 0; dy <= 1; dy += 1) {
        const ix = Math.round(cx + sx / vs);
        const iy = Math.round((sy + dy * vs * 0.7) / vs);
        const iz = Math.round(cz + sz / vs);
        if (!grid.inBounds(ix, iy, iz)) continue;
        grid.set(ix, iy, iz, dy === 1 && !isCore ? hornRidge : col, mat);
      }
    }
  }

  // 6. Refined Under-Tunic Cinder-Gold Brooch & V-Collar Polish (dressed mode only, zero envelope expansion)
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

  // 7. Enforce 100% canonical semantic materials (0 matte_voxel, 0 undeclared keys)
  canonicalizeGridMaterials(grid);
  return { floatingAccentParts: [] };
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
