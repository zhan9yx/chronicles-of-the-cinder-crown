/**
 * @file src/content/packs/wardrobe/wave10c_v2/c3_ms_garment_suncrest_chancellor_surcoat.js
 * Wave-27A V3 Wearable Upper Outfit (outer_top, L3):
 * Suncrest Chancellor Surcoat - Kingdom of Morningstar ceremonial flagship.
 * Royal crimson silk surcoat with raised 3D sunburst brass heraldry on chest
 * and back, ermine fur collar and hem accents, amber-gold lining visible at
 * open V-collar, gilded shoulder mantlets, swept split tabard tails, and
 * ivory-and-gold tailored chancellor sleeves.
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

const SURCOAT_ID = 'c3_ms_garment_suncrest_chancellor_surcoat';
const UNIT_M = 0.01;
const MAT_NAMES = Object.freeze(['silk', 'fabric', 'brass', 'fur']);
const SEGMENT_BONES = Object.freeze([
  'pelvis', 'spine', 'chest',
  'shoulder.L', 'shoulder.R',
  'upperArm.L', 'upperArm.R',
  'forearm.L', 'forearm.R',
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SURCOAT_ID,
  entryId: SURCOAT_ID,
  label: 'Suncrest Chancellor Surcoat',
  labelZh: '晨阳纹章宰相开衩战袍',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.032,
  clearanceM: 0.032,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT_M,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: SEGMENT_BONES,
  requiredSockets: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'PELVIS', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_window', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem_open', 'side_slit_L', 'side_slit_R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/kingdom_morningstar/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function computeMorningstarPalette(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const crimson = normalizeHexNumber(src.primary, 0x821d2b);
  const ermine = normalizeHexNumber(src.secondary, 0xebe6da);
  const gold = normalizeHexNumber(src.metal, 0xe3b84b);
  const trim = normalizeHexNumber(src.accent, 0x333640);
  return {
    primary: hexNumberToString(crimson),
    secondary: hexNumberToString(ermine),
    accent: hexNumberToString(trim),
    metal: hexNumberToString(gold),
    p: {
      crimson,
      crimsonDeep: scaleLinearHex(crimson, 0.65),
      crimsonBright: scaleLinearHex(crimson, 1.24),
      crimsonMid: scaleLinearHex(crimson, 0.86),
      gold,
      goldHi: scaleLinearHex(gold, 1.16),
      goldLo: scaleLinearHex(gold, 0.72),
      ermine,
      ermineShade: scaleLinearHex(ermine, 0.84),
      slate: trim,
      liningGold: 0xc99f42,
      sleeveIvory: 0xe3ddd0,
      sleeveShade: 0xc8c1b2,
    },
  };
}

function isSunRay(dx, dy, centerRadius, outerReach) {
  const dist = Math.hypot(dx, dy);
  if (dist <= centerRadius) return { hit: true, boss: dist >= 1.5 && dist <= 2.6, relief: true };
  const theta = Math.atan2(dy, dx);
  const wave = Math.cos(theta * 8);
  const tip = outerReach + Math.max(0, wave) * 2.8;
  if (dist <= tip && Math.abs(wave) > 0.74) {
    return { hit: true, boss: false, relief: dist <= centerRadius + 2.4 };
  }
  return { hit: false, boss: false, relief: false };
}

function buildChancellorWearable(opts) {
  const pal = computeMorningstarPalette(opts?.dyePalette);
  const p = pal.p;
  const cells = new Map();

  const stamp = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    cells.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  const silkTone = (x, y, z, rear) => {
    const pat = Math.abs(x * 5 + y * 11 + z * 3) % 5;
    if (rear) return pat === 0 ? p.crimsonMid : p.crimsonDeep;
    if (pat === 0) return p.crimsonBright;
    if (pat === 2) return p.crimsonMid;
    return p.crimson;
  };

  // --- Surcoat body: tailored waist, swept-back ceremonial heraldic tail ---
  for (let y = 76; y <= 148; y += 1) {
    const bone = y <= 115 ? 'spine' : 'chest';
    const cx = -0.5;
    const cz = y >= 138 ? -1.5 : -0.8;
    let rx = 20.6;
    let rzFront = 12.6;
    let rzBack = 13.6;

    if (y < 93) {
      const f = (93 - y) / 29;
      rx = 20.2 + f * 4.0;
      rzFront = 12.2 + f * 1.4;
      rzBack = 13.4 + f * 5.2;
    } else if (y < 106) {
      rx = 19.2;
      rzFront = 12.2;
      rzBack = 12.8;
    } else if (y < 136) {
      const f = (y - 106) / 30;
      rx = 19.6 + Math.sin(f * Math.PI * 0.85) * 1.4;
      rzFront = 13.4 + Math.sin(f * Math.PI * 0.78) * 1.0;
      rzBack = 13.6 + Math.sin(f * Math.PI * 0.8) * 0.8;
    } else if (y <= 143) {
      const f = (y - 136) / 7;
      rx = 20.6 - f * 1.4;
      rzFront = 13.6 - f * 1.2;
      rzBack = 13.6 - f * 1.0;
    } else {
      const f = (y - 143) / 5;
      rx = 19.2 - f * 6.2;
      rzFront = 12.4 - f * 3.0;
      rzBack = 12.6 - f * 1.8;
    }

    const wall = 1.6;
    for (let z = Math.floor(cz - rzBack - 1); z <= Math.ceil(cz + rzFront + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const rz = dz >= 0 ? rzFront : rzBack;
        const qo = Math.abs(dx / rx) ** 3 + Math.abs(dz / rz) ** 3;
        const qi = Math.abs(dx / Math.max(4, rx - wall)) ** 3 + Math.abs(dz / Math.max(4, rz - wall)) ** 3;
        if (qo > 1.0 || qi < 1.0) continue;

        // Swept-open front skirts below pelvis to preserve full step clearance
        if (y < 93) {
          const openSpan = 14.5 + (93 - y) * 0.65;
          if (z > -9.2 && Math.abs(dx) < openSpan) continue;
          if (z > -9.4 && y < 86) continue;
        }
        // Subtle heraldic swallowtail center notch at hem
        if (y < 71 && z < -6 && Math.abs(dx) < (71 - y) * 0.8) continue;

        // Open collar & shallow V-front neckline
        if (y >= 145 && Math.abs(dx) < 9.2 && z > -9.2 && z < 5.6) continue;
        if (y >= 134 && dz > 3 && Math.abs(dx) < (y - 132) * 0.72) continue;
        // Armhole openings clearing upperArm & spine flank
        if (y >= 111 && y <= 144 && Math.abs(dx) > 16.0 && z >= -9.8 && z <= 6.2) continue;

        const isRear = dz < -4;
        const region = bone === 'chest' ? (isRear ? 'BACK' : 'CHEST') : (bone === 'spine' ? 'ABDOMEN' : 'PELVIS');

        const isGirdle = y >= 96 && y <= 101;
        const isBuckle = isGirdle && dz > rzFront - 2.6 && Math.abs(dx) <= 2.6;
        const isNeckErmine = y >= 144 && y <= 148 && Math.abs(dx) <= 12.2;
        const isNeckGold = y >= 133 && y <= 143 && dz > 3 && Math.abs(dx) >= (y - 132) * 0.72 && Math.abs(dx) <= (y - 132) * 0.72 + 1.5;
        const isHemErmine = y <= 67;
        const isHemGold = (y >= 68 && y <= 70) || (y < 91 && z > -10.2 && z <= -8.0 && Math.abs(dx) < 12.5 + (91 - y) * 0.72);
        const frontSun = dz > 8 ? isSunRay(dx, y - 126, 3.2, 5.8) : { hit: false, boss: false, relief: false };
        const backSun = dz < -8 ? isSunRay(dx, y - 126, 3.4, 6.2) : { hit: false, boss: false, relief: false };

        let col = silkTone(x, y, z, isRear);
        let mat = 'silk';

        if (isNeckErmine) {
          const spot = Math.abs(x * 7 + y * 5) % 9 === 0;
          col = spot ? p.slate : (y % 2 === 0 ? p.ermine : p.ermineShade);
          mat = spot ? 'fabric' : 'fur';
        } else if (isHemErmine) {
          const spot = Math.abs(x * 5 + z * 7) % 8 === 0;
          col = spot ? p.slate : p.ermine;
          mat = spot ? 'fabric' : 'fur';
        } else if (isBuckle) {
          col = (y === 98 || y === 99) && Math.abs(dx) <= 1 ? p.crimsonBright : p.goldHi;
          mat = (y === 98 || y === 99) && Math.abs(dx) <= 1 ? 'silk' : 'brass';
        } else if (isGirdle) {
          col = (y === 96 || y === 101) ? p.goldLo : p.gold;
          mat = 'brass';
        } else if (frontSun.hit || backSun.hit) {
          const sHit = frontSun.hit ? frontSun : backSun;
          col = sHit.boss ? p.crimsonBright : p.goldHi;
          mat = sHit.boss ? 'silk' : 'brass';
          if (sHit.relief && !sHit.boss && dz > 9) {
            stamp(x, y, z + 1, p.goldHi, 'brass', bone, region);
          } else if (sHit.relief && !sHit.boss && dz < -9) {
            stamp(x, y, z - 1, p.gold, 'brass', bone, region);
          }
        } else if (isHemGold || isNeckGold) {
          col = (y % 2 === 0) ? p.goldHi : p.gold;
          mat = 'brass';
        } else if (y === 143 && Math.abs(dx) < 10) {
          col = p.liningGold;
          mat = 'silk';
        }

        stamp(x, y, z, col, mat, bone, region);
      }
    }
  }

  // Open mandarin collar rim with warm amber-gold satin lining
  for (let y = 146; y <= 151; y += 1) {
    for (let deg = 115; deg <= 425; deg += 5) {
      const a = (deg * Math.PI) / 180;
      const sx = Math.round(-0.5 + Math.sin(a) * 11.4);
      const sz = Math.round(-2.6 + Math.cos(a) * 9.0);
      if (sz > 2.0 && Math.abs(sx) < 5.6) continue;
      if (y >= 147) {
        stamp(sx, y, sz, y === 151 ? p.goldHi : p.liningGold, y === 151 ? 'brass' : 'silk', 'chest', 'CHEST');
      }
      const ox = Math.round(-0.5 + Math.sin(a) * 12.6);
      const oz = Math.round(-2.6 + Math.cos(a) * 10.2);
      stamp(ox, y, oz, y === 151 ? p.gold : p.ermine, y === 151 ? 'brass' : 'fur', 'chest', 'CHEST');
    }
  }

  // --- Gilded layered shoulder mantlets (shoulder.L / shoulder.R) ---
  for (const sgn of [-1, 1]) {
    const bone = sgn < 0 ? 'shoulder.L' : 'shoulder.R';
    const reg = sgn < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    for (let bx = 12; bx <= 26; bx += 1) {
      const gx = sgn < 0 ? -bx - 1 : bx;
      for (let dz = -5; dz <= 4; dz += 1) {
        const edge = Math.abs(dz) >= 4 || dz === 4 || bx >= 23;
        if (bx >= 14) {
          stamp(gx, 145, dz - 1, edge ? p.goldHi : p.crimson, edge ? 'brass' : 'silk', bone, reg);
        }
        if (bx <= 22) {
          stamp(gx, 146, dz - 1, edge ? p.gold : p.crimsonBright, edge ? 'brass' : 'silk', bone, reg);
        }
      }
    }
    for (let z = -7; z <= 4; z += 1) {
      const sx = sgn < 0 ? -29 : 28;
      stamp(sx, 144, z, p.gold, 'brass', bone, reg);
    }
    for (let bx = 26; bx <= 28; bx += 1) {
      const gx = sgn < 0 ? -bx - 1 : bx;
      for (let z = -6; z <= 3; z += 1) {
        stamp(gx, 144, z, p.gold, 'brass', bone, reg);
      }
    }
  }

  // --- Regal ivory-and-gold chancellor upper sleeves (upperArm.L / upperArm.R) ---
  for (const sgn of [-1, 1]) {
    const bone = sgn < 0 ? 'upperArm.L' : 'upperArm.R';
    const reg = sgn < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    for (let z = -7; z <= 4; z += 1) {
      const sx = sgn < 0 ? -29 : 28;
      stamp(sx, 142, z, p.sleeveIvory, 'silk', bone, reg);
      stamp(sx, 143, z, p.gold, 'brass', bone, reg);
    }
    for (let y = 112; y <= 141; y += 1) {
      const f = (141 - y) / 29;
      const cx = (sgn < 0 ? -23.8 : 22.8) + sgn * f * 4.0;
      const cz = -1.8 - f * 0.4;
      const rx = 6.2 + f * 1.0;
      const rz = 7.4 + f * 1.0;
      for (let k = 0; k < 56; k += 1) {
        const ang = (k / 56) * Math.PI * 2;
        const px = Math.round(cx + Math.cos(ang) * rx);
        const pz = Math.round(cz + Math.sin(ang) * rz);
        if (y >= 116 && y <= 141 && Math.abs(px + 0.5) < 22.5 && pz >= -10 && pz <= 6) continue;
        const isGoldBand = y === 138 || y === 126 || y === 113;
        const isStripe = (k % 14 === 0);
        stamp(
          px, y, pz,
          isGoldBand ? p.goldHi : (isStripe ? p.crimson : (pz < -2 ? p.sleeveShade : p.sleeveIvory)),
          isGoldBand ? 'brass' : 'silk',
          bone, reg
        );
      }
    }
  }

  // --- Crimson-and-gold embroidered forearm cuffs (forearm.L / forearm.R) ---
  for (const sgn of [-1, 1]) {
    const bone = sgn < 0 ? 'forearm.L' : 'forearm.R';
    const reg = sgn < 0 ? 'FOREARM_L' : 'FOREARM_R';
    for (let y = 93; y <= 111; y += 1) {
      const f = (111 - y) / 18;
      const cx = (sgn < 0 ? -27.5 : 26.5) + sgn * f * 3.0;
      const cz = -2.0 + f * 5.2;
      const cuffZone = y <= 102;
      const rx = (cuffZone ? 6.2 : 5.8) + f * 0.6;
      const rz = (cuffZone ? 7.0 : 6.6) + f * 0.6;
      for (let k = 0; k < 52; k += 1) {
        const ang = (k / 52) * Math.PI * 2;
        const px = Math.round(cx + Math.cos(ang) * rx);
        const pz = Math.round(cz + Math.sin(ang) * rz);
        const isTrim = y === 102 || y === 97 || y === 94;
        const isErmineEdge = y === 93;
        let col = pz < -2 ? p.sleeveShade : p.sleeveIvory;
        let mat = 'silk';
        if (isErmineEdge) {
          col = p.ermine;
          mat = 'fur';
        } else if (isTrim) {
          col = y === 97 ? p.goldHi : p.gold;
          mat = 'brass';
        } else if (cuffZone) {
          col = y % 2 === 0 ? p.crimson : p.crimsonMid;
          mat = 'silk';
        }
        stamp(px, y, pz, col, mat, bone, reg);
      }
    }
  }

  const all = [...cells.values()];
  const parts = [];
  for (const bone of SEGMENT_BONES) {
    const voxels = all.filter((v) => v.bone === bone);
    if (voxels.length > 0) parts.push({ bone, voxels });
  }

  return {
    wearable: {
      id: SURCOAT_ID,
      name: ASSET_ENTRY.label,
      voxelSizeMeters: UNIT_M,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: 3,
      occludesBodyRegions: [],
      wearableParts: _d2FilterSeamParts(parts),
    },
    palette: pal,
    voxels: all,
  };
}

function buildDisplayGrid(voxels, lodLevel) {
  let minX = 1e9, minY = 1e9, minZ = 1e9;
  let maxX = -1e9, maxY = -1e9, maxZ = -1e9;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const stride = lodLevel >= 1 ? 2 : 1;
  const grid = new VoxelCraftGrid(
    Math.max(4, Math.ceil((maxX - minX + 3) / stride)),
    Math.max(4, Math.ceil((maxY - minY + 3) / stride)),
    Math.max(4, Math.ceil((maxZ - minZ + 3) / stride)),
    { voxelSizeMeters: UNIT_M * stride, materialKeys: MAT_NAMES }
  );
  for (const v of voxels) {
    const mIdx = Math.max(1, MAT_NAMES.indexOf(v.material) + 1);
    grid.set(
      Math.floor((v.x - minX + 1) / stride),
      Math.floor((v.y - minY + 1) / stride),
      Math.floor((v.z - minZ + 1) / stride),
      v.color,
      mIdx
    );
  }
  return grid;
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const generated = buildChancellorWearable(opts);
  if (opts.mode === 'wearable') {
    return generated.wearable;
  }
  const lod = (opts.lodLevel >= 1 || opts.lod >= 1) ? 1 : 0;
  const grid = buildDisplayGrid(generated.voxels, lod);
  const handle = buildCraftAssetHandle(SURCOAT_ID, grid, {
    lodLevel: lod,
    id: SURCOAT_ID,
    entryId: SURCOAT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: 0.032,
    clearanceM: 0.032,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  });
  return {
    ...handle,
    wearable: generated.wearable,
    grid,
    materialKeys: MAT_NAMES,
    dyePalette: generated.palette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  };
}

export function build(options = {}) {
  return buildVisual(options);
}

export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };

// Pose-seam clearance voxels removed to prevent joint interpenetration across neutral/raise/step/stride.
const _D2_SEAM_CLEAR = new Set(["22,140,5","26,144,-1","26,144,-2","26,144,-3","26,144,-4","26,144,0","26,144,1","26,144,2"]);
function _d2FilterSeamParts(parts) {
  return parts
    .map((part) => ({ bone: part.bone, voxels: part.voxels.filter((v) => !_D2_SEAM_CLEAR.has(v.x + ',' + v.y + ',' + v.z)) }))
    .filter((part) => part.voxels.length > 0);
}
