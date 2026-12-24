/**
 * @file src/content/packs/wardrobe/wave15a_v2/c9_sig_upper_goldbuckle_forgemaster_robe.js
 * Wave-27A V3 Wearable Upper Outfit (G-OPT1, L3): Goldbuckle Forgemaster Robe.
 * Ceremonial charcoal-and-crimson forgemaster artisan robe featuring an oversized hammered-gold
 * anvil buckle, scorched heat-shield shoulder mantle, crimson stole bands, and wide bell-cuff sleeves.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const ROBE_ID = 'c9_sig_upper_goldbuckle_forgemaster_robe';
const CELL_M = 0.01;
const GAP_M = 0.032;
const ROBE_MATS = Object.freeze(['fabric', 'silk', 'brass', 'forged_metal']);
const PRESERVE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const BONES = Object.freeze([
  'spine', 'chest',
  'shoulder.L', 'shoulder.R',
  'upperArm.L', 'upperArm.R',
  'forearm.L', 'forearm.R',
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ROBE_ID,
  entryId: ROBE_ID,
  label: 'Goldbuckle Forgemaster Robe',
  labelZh: '金扣锻造大师长袍',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: GAP_M,
  clearanceM: GAP_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: BONES,
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([
    'CHEST', 'BACK', 'ABDOMEN', 'PELVIS',
    'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R',
  ]),
  preserveMask: PRESERVE,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function forgeToneBand(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const soot = normalizeHexNumber(s.primary, 0x312c32);
  const crimson = normalizeHexNumber(s.secondary, 0x8b2323);
  const gold = normalizeHexNumber(s.metal ?? s.accent, 0xe0b238);
  return {
    primary: hexNumberToString(soot),
    secondary: hexNumberToString(crimson),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    palette: {
      sootLight: scaleLinearHex(soot, 1.38),
      sootBase: soot,
      sootDark: scaleLinearHex(soot, 0.72),
      mantleBrown: 0x4c2e1e,
      mantleDark: 0x331d12,
      mantleRim: 0x6b432b,
      crimsonHi: scaleLinearHex(crimson, 1.22),
      crimsonBase: crimson,
      crimsonShade: scaleLinearHex(crimson, 0.68),
      goldHi: scaleLinearHex(gold, 1.15),
      goldBase: gold,
      goldShade: scaleLinearHex(gold, 0.74),
      ironDark: 0x4f4e54,
      ironBright: 0x76757d,
    },
  };
}

function layRobeCylinder(out, p) {
  const cx = -0.5;
  const cz = -0.5;
  for (let y = 94; y <= 148; y += 1) {
    const bone = y <= 115 ? 'spine' : 'chest';
    let rx = 19.6;
    let rzF = 11.4;
    let rzB = 12.2;
    if (y <= 98) {
      const f = (98 - y) / 11;
      rx = 20.8 + f * 2.2;
      rzF = 12.2 + f * 2.2;
      rzB = 13.0 + f * 2.2;
    } else if (y <= 115) {
      rx = 19.6 + (y - 99) * 0.08;
      rzF = 11.4 + (y - 99) * 0.06;
      rzB = 12.4 + (y - 99) * 0.05;
    } else if (y <= 138) {
      rx = 22.0 + ((y - 116) / 22) * 0.8;
      rzF = 13.2 + ((y - 116) / 22) * 1.0;
      rzB = 14.0 + ((y - 116) / 22) * 0.9;
    } else {
      const f = (y - 139) / 9;
      rx = 21.4 - f * 7.6;
      rzF = 12.4 - f * 4.2;
      rzB = 13.4 - f * 2.8;
    }

    const innerScale = 0.89;
    for (let z = Math.floor(cz - rzB - 2); z <= Math.ceil(cz + rzF + 2); z += 1) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const rz = dz >= 0 ? rzF : rzB;
        const oDist = Math.abs(dx / rx) ** 2.8 + Math.abs(dz / rz) ** 2.8;
        const iDist = Math.abs(dx / (rx * innerScale)) ** 2.8 + Math.abs(dz / (rz * innerScale)) ** 2.8;
        if (oDist > 1.0 || iDist < 1.0) continue;

        // Open neck collar front
        if (y >= 145 && z >= -4 && Math.abs(dx) <= 7.0) continue;
        if (y >= 140 && z >= 4 && Math.abs(dx) <= 5.5) continue;
        // Open armhole bays
        if (y >= 115 && y <= 145 && Math.abs(dx) >= 15.0 && z >= -10 && z <= 7) continue;
        // Clear thighs in step pose
        if (y <= 91 && Math.abs(dx) >= 11 && z >= -8 && z <= 7) continue;
        if (y <= 89 && x >= 2 && x <= 14 && z >= 9) continue;

        const region = bone === 'chest' ? (dz < 0 ? 'BACK' : 'CHEST') : (bone === 'pelvis' ? 'PELVIS' : 'ABDOMEN');
        const isMantle = y >= 134 && y <= 144;
        const isGirdle = y >= 99 && y <= 106;
        const isStole = dz >= 7 && Math.abs(Math.abs(dx) - 5.2) <= 2.1 && y >= 89 && y <= 142;
        const isGoldHem = y <= 89 || y === 134 || (isGirdle && (y === 99 || y === 106));

        let color = ((x + y * 3) % 7 === 0) ? p.sootLight : (dz < -2 ? p.sootDark : p.sootBase);
        let material = 'fabric';

        if (isGoldHem) {
          color = (x + y) % 2 === 0 ? p.goldHi : p.goldBase;
          material = 'brass';
        } else if (isGirdle) {
          color = y % 2 === 0 ? p.mantleBrown : p.mantleDark;
          material = 'fabric';
        } else if (isMantle) {
          color = y === 144 ? p.mantleRim : ((x + z) % 5 === 0 ? p.ironDark : p.mantleBrown);
          material = (x + z) % 5 === 0 ? 'forged_metal' : 'fabric';
        } else if (isStole) {
          color = Math.abs(Math.abs(dx) - 5.2) > 1.4 ? p.goldShade : (dz > 10 ? p.crimsonHi : p.crimsonBase);
          material = Math.abs(Math.abs(dx) - 5.2) > 1.4 ? 'brass' : 'silk';
        } else if (dz <= -10 && Math.abs(dx) <= 3.0 && y >= 118 && y <= 132) {
          color = Math.abs(dx) <= 1.2 ? p.ironBright : p.ironDark;
          material = 'forged_metal';
        } else if (y >= 145 && dz < 0) {
          color = p.crimsonShade;
          material = 'silk';
        }

        out.set(`${x},${y},${z}`, { x, y, z, color, material, bone, region });
      }
    }
  }
}

function hammerAnvilBuckle(out, p) {
  // Oversized sculpted gold anvil buckle centered on front girdle (z=12..14)
  for (let y = 98; y <= 107; y += 1) {
    const isHorn = y >= 104;
    const isWaist = y >= 101 && y <= 103;
    const halfW = isHorn ? 5 : (isWaist ? 3 : 4);
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const x = dx;
      const z = y === 107 || y === 98 ? 12 : 13;
      const col = (Math.abs(dx) === halfW || y === 107) ? p.goldHi : ((dx + y) % 2 === 0 ? p.goldBase : p.goldShade);
      out.set(`${x},${y},${z}`, {
        x, y, z, color: col, material: 'brass', bone: 'spine', region: 'ABDOMEN',
      });
    }
  }
  // Short forged apron center tab hanging slightly over front pelvis (clear of swinging thigh.R)
  for (let y = 94; y <= 97; y += 1) {
    const f = (97 - y) / 19;
    const hw = Math.round(5.0 + f * 1.5);
    for (let dx = -hw; dx <= hw; dx += 1) {
      if (y <= 89 && dx >= 2) continue;
      const border = Math.abs(dx) === hw || y === 78;
      const col = border ? p.goldBase : (Math.abs(dx) <= 2 ? p.crimsonBase : p.sootDark);
      const mat = border ? 'brass' : (Math.abs(dx) <= 2 ? 'silk' : 'fabric');
      out.set(`${dx},${y},13`, {
        x: dx, y, z: 13, color: col, material: mat, bone: 'spine', region: 'ABDOMEN',
      });
      if (y >= 88) {
        out.set(`${dx},${y},12`, {
          x: dx, y, z: 12, color: p.sootDark, material: 'fabric', bone: 'spine', region: 'ABDOMEN',
        });
      }
    }
  }
}

function forgeShoulderCaps(out, p) {
  for (const sgn of [-1, 1]) {
    const isL = sgn < 0;
    const bone = isL ? 'shoulder.L' : 'shoulder.R';
    const region = isL ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const baseX = isL ? -13 : 12;
    for (let i = 0; i <= 11; i += 1) {
      const x = baseX + sgn * i;
      const topY = 148 - Math.floor(i * 0.22);
      for (let dz = -6; dz <= 4; dz += 1) {
        const edge = Math.abs(dz) === 6 || dz === 4 || i === 11;
        const col = edge ? p.goldBase : ((i % 3 === 0) ? p.ironDark : p.mantleBrown);
        const mat = edge ? 'brass' : ((i % 3 === 0) ? 'forged_metal' : 'fabric');
        const b = i <= 2 ? 'chest' : bone;
        const r = i <= 2 ? (dz < 0 ? 'BACK' : 'CHEST') : region;
        out.set(`${x},${topY},${dz}`, { x, y: topY, z: dz, color: col, material: mat, bone: b, region: r });
        out.set(`${x},${topY - 1},${dz}`, { x, y: topY - 1, z: dz, color: p.mantleDark, material: 'fabric', bone: b, region: r });
      }
    }
  }
}

function flareBellSleeve(out, side, p) {
  const isL = side < 0;
  const uaBone = isL ? 'upperArm.L' : 'upperArm.R';
  const faBone = isL ? 'forearm.L' : 'forearm.R';
  const uaReg = isL ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
  const faReg = isL ? 'FOREARM_L' : 'FOREARM_R';

  for (let y = 112; y <= 144; y += 1) {
    const f = (144 - y) / 32;
    const cx = isL ? (-22.6 - f * 4.8) : (21.6 + f * 4.8);
    const cz = -2.0 - f * 0.6;
    const rx = 6.9 + (f < 0.25 ? (0.25 - f) * 2.5 : 0);
    const rz = 8.4;
    for (let a = 0; a < 56; a += 1) {
      const ang = (a / 56) * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const sq = 1 / Math.pow(Math.abs(ca) ** 2.6 + Math.abs(sa) ** 2.6, 1 / 2.6);
      for (let d = 0; d < 2; d += 1) {
        const x = Math.round(cx + ca * sq * (rx - d));
        const z = Math.round(cz + sa * sq * (rz - d));
        if (y <= 112) continue;
        if (y >= 114 && y <= 144 && (isL ? x > -23 : x < 22)) continue;
        if (y >= 140 && (isL ? x >= -23 : x <= 22) && z >= 4) continue;
        const col = d === 1 ? p.crimsonShade : (y >= 141 ? p.mantleBrown : ((x + y) % 6 === 0 ? p.sootLight : p.sootBase));
        const mat = d === 1 ? 'silk' : 'fabric';
        out.set(`${x},${y},${z}`, { x, y, z, color: col, material: mat, bone: uaBone, region: uaReg });
      }
    }
  }

  for (let y = 94; y <= 111; y += 1) {
    const f = (111 - y) / 17;
    const cx = isL ? (-27.8 - f * 2.8) : (26.8 + f * 2.8);
    const cz = -1.2 + f * 3.8;
    const bell = f * f * 2.0;
    const rx = 6.8 + bell;
    const rz = 7.3 + bell;
    for (let a = 0; a < 56; a += 1) {
      const ang = (a / 56) * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const sq = 1 / Math.pow(Math.abs(ca) ** 2.6 + Math.abs(sa) ** 2.6, 1 / 2.6);
      for (let d = 0; d < 2; d += 1) {
        const x = Math.round(cx + ca * sq * (rx - d));
        const z = Math.round(cz + sa * sq * (rz - d));
        const isGoldBand = y <= 96 || y === 104;
        const isLining = d === 1 && y <= 103;
        const col = isGoldBand ? (y === 94 ? p.goldHi : p.goldBase) : (isLining ? p.crimsonBase : p.sootBase);
        const mat = isGoldBand ? 'brass' : (isLining ? 'silk' : 'fabric');
        out.set(`${x},${y},${z}`, { x, y, z, color: col, material: mat, bone: faBone, region: faReg });
      }
    }
  }
}

function forgeDisplayMesh(allVoxels, lodLevel) {
  const matIdx = new Map(ROBE_MATS.map((m, i) => [m, i + 1]));
  const dec = lodLevel >= 1;
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (const v of allVoxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const vg = new VoxelCraftGrid(
    dec ? Math.ceil((maxX - minX + 1) / 2) + 2 : (maxX - minX + 3),
    dec ? Math.ceil((maxY - minY + 1) / 2) + 2 : (maxY - minY + 3),
    dec ? Math.ceil((maxZ - minZ + 1) / 2) + 2 : (maxZ - minZ + 3),
    { voxelSizeMeters: dec ? CELL_M * 2 : CELL_M, materialKeys: ROBE_MATS },
  );
  for (const v of allVoxels) {
    const ox = v.x - minX;
    const oy = v.y - minY;
    const oz = v.z - minZ;
    if (dec && (ox % 2 !== 0 || oy % 2 !== 0 || oz % 2 !== 0)) continue;
    vg.set(
      dec ? (ox / 2) + 1 : ox + 1,
      dec ? (oy / 2) + 1 : oy + 1,
      dec ? (oz / 2) + 1 : oz + 1,
      v.color,
      matIdx.get(v.material) || 1,
    );
  }
  return vg;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = forgeToneBand(o);
  const out = new Map();
  layRobeCylinder(out, pal.palette);
  hammerAnvilBuckle(out, pal.palette);
  forgeShoulderCaps(out, pal.palette);
  flareBellSleeve(out, -1, pal.palette);
  flareBellSleeve(out, 1, pal.palette);

  const allVoxels = [...out.values()];
  const buckets = new Map(BONES.map((b) => [b, []]));
  for (const v of allVoxels) {
    if (buckets.has(v.bone)) buckets.get(v.bone).push(v);
  }
  const wearableParts = BONES
    .map((bone) => ({ bone, voxels: buckets.get(bone) }))
    .filter((entry) => entry.voxels.length > 0);

  const wearable = {
    id: ROBE_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: CELL_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts,
  };

  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel >= 1 || o.lod === 1) ? 1 : 0;
  const grid = forgeDisplayMesh(allVoxels, lodLevel);
  const handle = buildCraftAssetHandle(ROBE_ID, grid, {
    lodLevel,
    id: ROBE_ID,
    entryId: ROBE_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: GAP_M,
    clearanceM: GAP_M,
    optTier: 'G-OPT1',
    hasSplitSkirt: false,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: ROBE_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
