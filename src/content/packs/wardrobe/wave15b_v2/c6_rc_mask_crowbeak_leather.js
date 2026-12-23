/**
 * @file src/content/packs/wardrobe/wave15b_v2/c6_rc_mask_crowbeak_leather.js
 * Wave-27C Hero Wearable v3 (L3, face_accessory/mask): Crowbeak Plague Mask.
 * Raven-black stitched faceplate with long hooked crow beak, brass vent eyelets,
 * twin brass-rimmed amber glass goggles, temple harness, and over-crown strap.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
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

const CROW_ID = 'c6_rc_mask_crowbeak_leather';
const V_STEP = 0.01;
const CLEAR_OFF = 0.032;
const CROW_MATS = Object.freeze(['fabric', 'brass', 'glass', 'iron']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CROW_ID,
  entryId: CROW_ID,
  label: 'Crowbeak Leather Mask',
  labelZh: '鸦喙面具',
  hostSlot: 'face_accessory',
  slot: 'face_accessory',
  mountSlot: 'mask',
  mountSlots: Object.freeze(['mask']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: CLEAR_OFF,
  clearanceM: CLEAR_OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: V_STEP,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['head_interior']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function buildCrowColors(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const raven = normalizeHexNumber(dp.primary, 0x2c2f36);
  const tan = normalizeHexNumber(dp.secondary, 0x6f5339);
  const amber = normalizeHexNumber(dp.accent, 0xd8a238);
  const brass = normalizeHexNumber(dp.metal, 0xbc8e42);
  const iron = 0x525862;
  return {
    primary: hexNumberToString(raven),
    secondary: hexNumberToString(tan),
    accent: hexNumberToString(amber),
    metal: hexNumberToString(brass),
    t: {
      ravenHi: scaleLinearHex(raven, 1.38),
      ravenMid: raven,
      ravenDk: scaleLinearHex(raven, 0.68),
      ravenSeam: scaleLinearHex(raven, 1.65),
      tanHi: scaleLinearHex(tan, 1.18),
      tanMid: tan,
      tanDk: scaleLinearHex(tan, 0.72),
      brassHi: scaleLinearHex(brass, 1.24),
      brassMid: brass,
      brassDk: scaleLinearHex(brass, 0.70),
      amberHi: scaleLinearHex(amber, 1.26),
      amberMid: amber,
      amberDk: scaleLinearHex(amber, 0.68),
      ironHi: scaleLinearHex(iron, 1.24),
      ironDk: scaleLinearHex(iron, 0.78),
    },
  };
}

function buildCrowVoxels(t) {
  const gridMap = new Map();
  const write = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    gridMap.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone: 'head', region: 'HEAD' });
  };

  const cx = -0.5;
  const cz = -1.0;

  // 1. Rear horizontal temple strap encircling head cleanly outside HeroBody
  const ringSteps = 220;
  for (let i = 0; i < ringSteps; i += 1) {
    const th = (i / ringSteps) * Math.PI * 2;
    const rx = 12.1;
    const rz = 13.8;
    const px = cx + Math.sin(th) * rx;
    const pz = cz + Math.cos(th) * rz;
    for (let dy = -1; dy <= 1; dy += 1) {
      const py = 169 + dy;
      const isRivet = dy === 0 && (i % 18 === 0);
      const isEdge = Math.abs(dy) === 1;
      const isBuckleBack = Math.cos(th) < -0.94 && Math.abs(px - cx) <= 2.2;
      if (isBuckleBack) {
        write(px, py, pz, dy === 0 ? t.ironHi : t.ironDk, 'iron');
      } else if (isRivet) {
        write(px, py, pz, t.brassHi, 'brass');
      } else {
        write(px, py, pz, isEdge ? t.tanDk : t.tanMid, 'fabric');
      }
    }
  }

  // 2. Vertical over-crown strap linking front brow crest to rear nape strap
  const crownSteps = 140;
  for (let s = 0; s <= crownSteps; s += 1) {
    const a = (s / crownSteps) * Math.PI; // 0 = front (+Z), PI = back (-Z)
    const pz = cz + Math.cos(a) * 15.2;
    const py = 169 + Math.sin(a) * 17.4;
    for (let dx = -1; dx <= 0; dx += 1) {
      const px = Math.round(dx);
      const isStud = s % 15 === 0 && dx === 0;
      write(px, py, pz, isStud ? t.brassMid : (dx === 0 ? t.tanHi : t.tanMid), isStud ? 'brass' : 'fabric');
    }
  }
  // Short horizontal anchor tab linking over-crown strap smoothly into brow faceplate and rear strap
  for (let dx = -1; dx <= 0; dx += 1) {
    write(dx, 169, 13, t.tanHi, 'fabric');
    write(dx, 169, 14, t.tanMid, 'fabric');
    write(dx, 169, -15, t.ironHi, 'iron');
    write(dx, 169, -16, t.tanMid, 'fabric');
  }

  // 3. Sculpted raven faceplate wrapping front cheeks, nose, brow, and upper chin
  for (let y = 161; y <= 176; y += 1) {
    const normY = (y - 168.5) / 8.0;
    const halfSpan = Math.round(11.6 - Math.max(0, Math.abs(normY) - 0.35) * 2.8);
    for (let x = -halfSpan; x <= halfSpan; x += 1) {
      const nx = x / 11.8;
      // Front arc curve clearing HeroBody maxZ=11 safely including forehead bump
      const foreClear = y >= 174 ? 14.8 : 13.7;
      const archZ = cz + Math.sqrt(Math.max(0.08, 1 - nx * nx)) * foreClear;
      const pz = Math.round(archZ);
      const isCenterSeam = Math.abs(x + 0.5) < 0.7;
      const isEdge = Math.abs(x) >= halfSpan - 1 || y === 161 || y === 176;
      const isBrowRidge = y === 174 && Math.abs(x) <= 8;

      if (isBrowRidge) {
        write(x, y, pz, x % 3 === 0 ? t.brassMid : t.ravenHi, x % 3 === 0 ? 'brass' : 'fabric');
        write(x, y, pz + 1, t.ravenSeam, 'fabric');
      } else if (isCenterSeam) {
        write(x, y, pz, (y % 2 === 0) ? t.tanHi : t.ravenDk, 'fabric');
      } else if (isEdge) {
        write(x, y, pz, ((x + y) % 2 === 0) ? t.tanDk : t.ravenDk, 'fabric');
      } else {
        const panelShade = ((x * 5 + y * 7) % 4 === 0) ? t.ravenHi : t.ravenMid;
        write(x, y, pz, panelShade, 'fabric');
      }
      // Subtle thickness around lower cheek wings to connect solidly with horizontal strap
      if (Math.abs(x) >= 9 && y >= 166 && y <= 171) {
        write(x, y, pz - 1, t.ravenDk, 'fabric');
      }
    }
  }

  // 4. Long curved hooked crow beak extending from z=12 out to z=27
  const beakLen = 30;
  for (let s = 0; s <= beakLen; s += 1) {
    const f = s / beakLen;
    const bz = 11.8 + f * 14.5;
    const by = 166.8 - Math.pow(f, 1.55) * 6.8;
    const bw = 4.6 * (1 - f * 0.84);
    const bh = 4.1 * (1 - f * 0.82);
    const segs = Math.max(12, Math.ceil((Math.PI * 2 * Math.max(bw, bh)) * 1.4));
    for (let a = 0; a < segs; a += 1) {
      const ang = (a / segs) * Math.PI * 2;
      const sinA = Math.sin(ang);
      const cosA = Math.cos(ang);
      const px = cx + cosA * bw;
      const py = by + sinA * bh;
      const isTopRidge = sinA > 0.78 && Math.abs(cosA) < 0.35;
      const isUnder = sinA < -0.55;
      const isVent = f > 0.36 && f < 0.70 && Math.abs(sinA) < 0.25 && (s % 5 === 0);
      const isTip = f > 0.88;
      if (isTip) {
        write(px, py, bz, t.ironHi, 'iron');
      } else if (isVent) {
        write(px, py, bz, t.brassHi, 'brass');
      } else if (isTopRidge) {
        write(px, py, bz, (s % 2 === 0) ? t.tanHi : t.ravenSeam, 'fabric');
      } else if (isUnder) {
        write(px, py, bz, t.ravenDk, 'fabric');
      } else {
        write(px, py, bz, ((s + a) % 3 === 0) ? t.ravenHi : t.ravenMid, 'fabric');
      }
    }
  }

  // 5. Oversized twin brass-rimmed amber glass apothecary goggles
  for (const side of [-1, 1]) {
    const gx = Math.round(cx + side * 4.6);
    const gy = 171;
    const gz = 12;
    for (let dy = -3; dy <= 3; dy += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const d = Math.hypot(dx, dy);
        if (d > 3.25) continue;
        if (d >= 2.05) {
          const rimCol = (dy > 0) ? t.brassHi : ((dy < -1) ? t.brassDk : t.brassMid);
          write(gx + dx, gy + dy, gz, rimCol, 'brass');
          write(gx + dx, gy + dy, gz + 1, rimCol, 'brass');
        } else {
          // Slightly domed amber glass lens
          const lensZ = gz + (d < 1.0 ? 2 : 1);
          const glint = (dx === -1 && dy === 1) ? t.amberHi : (d < 1.2 ? t.amberMid : t.amberDk);
          write(gx + dx, gy + dy, gz, t.amberDk, 'glass');
          write(gx + dx, gy + dy, lensZ, glint, 'glass');
        }
      }
    }
  }

  return [...gridMap.values()];
}

function buildMeshGrid(voxels, decimate) {
  let loX = Infinity, loY = Infinity, loZ = Infinity;
  let hiX = -Infinity, hiY = -Infinity, hiZ = -Infinity;
  for (const v of voxels) {
    loX = Math.min(loX, v.x); hiX = Math.max(hiX, v.x);
    loY = Math.min(loY, v.y); hiY = Math.max(hiY, v.y);
    loZ = Math.min(loZ, v.z); hiZ = Math.max(hiZ, v.z);
  }
  const g = new VoxelCraftGrid(hiX - loX + 3, hiY - loY + 3, hiZ - loZ + 3, {
    voxelSizeMeters: V_STEP,
    materialKeys: CROW_MATS,
  });
  for (const v of voxels) {
    if (decimate && ((v.x + v.y * 3 + v.z) & 1) === 0) continue;
    const matIndex = CROW_MATS.indexOf(v.material) + 1;
    g.set(v.x - loX + 1, v.y - loY + 1, v.z - loZ + 1, v.color, matIndex > 0 ? matIndex : 1);
  }
  return g;
}

export function buildVisual(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = buildCrowColors(cfg);
  const voxels = buildCrowVoxels(pal.t);

  const wearable = {
    id: CROW_ID,
    name: CROW_ID,
    voxelSizeMeters: V_STEP,
    hostSlot: 'face_accessory',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'mask',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };

  if (cfg.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = cfg.lodLevel ?? cfg.lod ?? 0;
  const grid = buildMeshGrid(voxels, lodLevel >= 1);
  const handle = buildCraftAssetHandle(CROW_ID, grid, {
    lodLevel,
    id: CROW_ID,
    entryId: CROW_ID,
    slot: 'face_accessory',
    hostSlot: 'face_accessory',
    mountSlots: ['mask'],
    layer: 3,
    shellOffsetMeters: CLEAR_OFF,
    clearanceM: CLEAR_OFF,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_STEP },
  });

  return {
    ...handle,
    wearable,
    grid,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: CROW_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_STEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: V_STEP },
  };
}

export function build(options = {}) {
  return buildVisual(options);
}

export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
