/**
 * @file src/content/packs/wardrobe/wave10c_v2/c11_wda_hum_bakery_canvas_apron.js
 * Wave-27E Hero Wearable v3 (L3, outer_top): Human Bakery Canvas Bib Apron.
 * Flour-dusted heavy linen bib apron with unbroken neck loop, waist tie bow, kangaroo pocket, and brass grommets.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const APRON_ID = 'c11_wda_hum_bakery_canvas_apron';
const VOX_M = 0.01;
const MAT_SET = Object.freeze(['fabric', 'silk', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: APRON_ID,
  entryId: APRON_ID,
  label: 'Bakery Canvas Bib Apron',
  labelZh: '烘焙坊帆布胸挡围裙',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: 0.038,
  clearanceM: 0.038,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX_M,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['TORSO']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_window', 'back_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function adjustRgb(c, delta) {
  const r = Math.max(0, Math.min(255, ((c >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((c >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (c & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function canvasTone(x, y, z) {
  const bx = Math.floor(x / 3);
  const by = Math.floor(y / 3);
  const v = ((bx * 29 + by * 43 + z * 7) & 7);
  return v < 2 ? -10 : v < 5 ? -3 : 7;
}

function frontZClear(y, dx) {
  // Strictly clears front torso + thighs across all heights
  const base = y >= 124 ? 11.4 : y >= 115 ? 10.6 : y >= 99 ? 9.6 : 10.0;
  return Math.round(base - (dx * dx) / 140);
}

function forgeApronVoxels(p) {
  const bag = new Map();
  const stamp = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (bone === 'spine' && iy === 92 && iz >= 8 && Math.abs(ix) >= 7) return;
    if ((bone === 'upperArm.L' || bone === 'upperArm.R') && iy >= 117 && iy <= 134 && Math.abs(ix) <= 23 && (iz <= -4 || iz >= 4)) return;
    if ((bone === 'forearm.L' || bone === 'forearm.R') && iy >= 112) return;
    bag.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  const cx = -0.5;
  const cz = -1.0;

  // Front bib + lower apron skirt (y=92..138, strictly outside body front and stepping thighs)
  for (let y = 92; y <= 138; y++) {
    const isBib = y >= 114;
    const bone = y <= 115 ? 'spine' : 'chest';
    const region = bone === 'spine' ? 'ABDOMEN' : 'CHEST';
    const hw = isBib ? 11.0 - ((y - 114) / 24) * 2.5 : 13.8 + ((114 - y) / 28) * 1.4;

    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
      const dx = x - cx;
      const zFront = frontZClear(y, dx);
      for (let t = 0; t < 2; t++) {
        const z = zFront + t;
        const tone = canvasTone(x, y, z);
        const isEdgeTrim = y >= 137 || y <= 88 || Math.abs(Math.abs(dx) - hw) < 1.3;
        const isFlourDust = (y >= 92 && y <= 130) && ((Math.floor(x / 2) * 17 + Math.floor(y / 2) * 11) % 19 === 0);
        const isGrommet = y === 135 && Math.abs(Math.abs(dx) - 7.5) < 1.0 && t === 1;

        if (isGrommet) {
          stamp(x, y, z, adjustRgb(p.brass, tone >> 1), 'brass', bone, region);
        } else if (isEdgeTrim) {
          stamp(x, y, z, adjustRgb(p.trim, tone), 'fabric', bone, region);
        } else if (isFlourDust) {
          stamp(x, y, z, adjustRgb(p.flour, tone >> 1), 'silk', bone, region);
        } else {
          stamp(x, y, z, adjustRgb(p.canvas, tone), 'fabric', bone, region);
        }
      }
    }
  }

  // Front kangaroo utility pocket (y=99..110) with stitched center divider
  for (let y = 99; y <= 110; y++) {
    for (let x = -9; x <= 8; x++) {
      const dx = x - cx;
      const zPkt = frontZClear(y, dx) + 2;
      const tone = canvasTone(x, y, zPkt);
      const isStitch = y === 110 || y === 99 || Math.abs(dx) < 0.7 || x === -9 || x === 8;
      const isFlour = !isStitch && ((x * 5 + y * 3) % 13 === 0);
      stamp(
        x, y, zPkt,
        adjustRgb(isStitch ? p.trim : isFlour ? p.flour : p.canvas, tone + (isFlour ? 0 : -6)),
        isFlour ? 'silk' : 'fabric',
        'spine',
        'ABDOMEN',
      );
    }
  }

  // Continuous waist tie band wrapping around torso (y=112..115)
  for (let y = 112; y <= 115; y++) {
    for (let x = -20; x <= 19; x++) {
      for (let z = -14; z <= 14; z++) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        const dO = (dx / 18.8) ** 2.4 + (dz / 12.2) ** 2.4;
        const dI = (dx / 16.8) ** 2.4 + (dz / 10.2) ** 2.4;
        if (dO > 1.0 || dI < 1.0) continue;
        const region = z >= cz ? 'ABDOMEN' : 'BACK';
        stamp(x, y, z, adjustRgb(p.trim, canvasTone(x, y, z)), 'fabric', 'spine', region);
      }
    }
  }

  // Sculpted back bow knot and hanging ribbon tails on spine (-Z) connected firmly to band
  for (const side of [-1, 1]) {
    for (let y = 111; y <= 116; y++) {
      for (let ox = 1; ox <= 7; ox++) {
        const x = Math.round(cx + side * ox);
        const z = -13;
        stamp(x, y, z, adjustRgb(p.trim, (ox % 2) ? 10 : -8), 'fabric', 'spine', 'BACK');
        if (ox >= 3 && ox <= 6) {
          stamp(x, y, -14, adjustRgb(p.trim, -6), 'fabric', 'spine', 'BACK');
        }
      }
    }
    for (let y = 100; y <= 111; y++) {
      const f = (111 - y) / 11;
      const x = Math.round(cx + side * (2 + f * 3.5));
      stamp(x, y, -13, adjustRgb(p.trim, canvasTone(x, y, -13)), 'fabric', 'spine', 'BACK');
      stamp(x + side, y, -13, adjustRgb(p.trim, -8), 'fabric', 'spine', 'BACK');
    }
  }
  for (let y = 112; y <= 115; y++) {
    for (let x = -2; x <= 1; x++) {
      stamp(x, y, -13, adjustRgb(p.brass, 6), 'brass', 'spine', 'BACK');
      stamp(x, y, -14, adjustRgb(p.brass, (y % 2) ? 8 : -10), 'brass', 'spine', 'BACK');
    }
  }

  // Unbroken neck halter loop arching cleanly over shoulders outside chest and neck
  for (const side of [-1, 1]) {
    for (let t = 0; t <= 38; t++) {
      const f = t / 38;
      const x = Math.round(cx + side * 9.8);
      const y = Math.round(138 + Math.sin(f * Math.PI) * 12.2);
      const z = Math.round(11.6 - f * 25.4);
      for (let dx = -1; dx <= 1; dx++) {
        const px = x + dx;
        const py = y;
        const reg = z >= -1 ? 'CHEST' : 'BACK';
        stamp(px, py, z, adjustRgb(p.trim, canvasTone(px, py, z)), 'fabric', 'chest', reg);
        stamp(px, py + 1, z, adjustRgb(p.trim, -6), 'fabric', 'chest', reg);
      }
    }
    // Front vertical tab welding arch end solidly into bib top corner
    for (let y = 134; y <= 138; y++) {
      for (let bx = 7; bx <= 10; bx++) {
        const px = Math.round(cx + side * bx);
        stamp(px, y, 11, adjustRgb(p.trim, canvasTone(px, y, 11)), 'fabric', 'chest', 'CHEST');
      }
    }
  }
  // Back strap descending cleanly to weld into waist band at y=115, z=-13
  for (let y = 115; y <= 137; y++) {
    const f = (y - 115) / 22;
    const z = -13;
    for (const side of [-1, 1]) {
      const x = Math.round(cx + side * (3.5 + f * 6.0));
      const bone = y <= 115 ? 'spine' : 'chest';
      const reg = 'BACK';
      stamp(x, y, z, adjustRgb(p.trim, canvasTone(x, y, z)), 'fabric', bone, reg);
      stamp(x + side, y, z, adjustRgb(p.trim, -8), 'fabric', bone, reg);
    }
  }
  // Upper back cross-bar joining the two halter straps cleanly
  for (let x = -10; x <= 9; x++) {
    stamp(x, 136, -13, adjustRgb(p.trim, canvasTone(x, 136, -13)), 'fabric', 'chest', 'BACK');
    stamp(x, 137, -13, adjustRgb(p.trim, -6), 'fabric', 'chest', 'BACK');
  }

  // Fitted flour-dusted baker linen sleeves & rolled cuffs (upperArm.L/R, forearm.L/R)
  for (const sgn of [-1, 1]) {
    const isL = sgn < 0;
    const uaBone = isL ? 'upperArm.L' : 'upperArm.R';
    const faBone = isL ? 'forearm.L' : 'forearm.R';
    const uaReg = isL ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const faReg = isL ? 'FOREARM_L' : 'FOREARM_R';

    // Upper arm sleeve (y=114..139)
    for (let y = 114; y <= 139; y++) {
      const f = (139 - y) / 25;
      const ax = (isL ? -23.8 : 22.8) + sgn * f * 3.8;
      const az = -1.8;
      const rx = 6.2;
      const rz = 7.2;
      for (let k = 0; k < 36; k++) {
        const th = (k / 36) * Math.PI * 2;
        const px = Math.round(ax + Math.cos(th) * rx);
        const pz = Math.round(az + Math.sin(th) * rz);
        if (Math.abs(px) <= 21 && y >= 118 && y <= 139) continue;
        const isTrim = y <= 116 || y === 139;
        const col = isTrim ? adjustRgb(p.trim, canvasTone(px, y, pz)) : adjustRgb(p.canvas, canvasTone(px, y, pz));
        stamp(px, y, pz, col, 'fabric', uaBone, uaReg);
      }
    }

    // Rolled canvas forearm cuff (y=107..113)
    for (let y = 107; y <= 113; y++) {
      const f = (113 - y) / 6;
      const ax = (isL ? -27.5 : 26.5) + sgn * f * 1.2;
      const az = -1.5 + f * 1.8;
      const rx = 6.3;
      const rz = 7.0;
      for (let k = 0; k < 34; k++) {
        const th = (k / 34) * Math.PI * 2;
        const px = Math.round(ax + Math.cos(th) * rx);
        const pz = Math.round(az + Math.sin(th) * rz);
        const isBand = y === 107 || y === 113;
        const col = isBand ? adjustRgb(p.trim, canvasTone(px, y, pz)) : adjustRgb(p.flour, canvasTone(px, y, pz) >> 1);
        stamp(px, y, pz, col, isBand ? 'fabric' : 'silk', faBone, faReg);
      }
    }
  }

  return Array.from(bag.values());
}

function splitByBone(voxels) {
  const rec = {};
  for (const v of voxels) {
    if (!rec[v.bone]) rec[v.bone] = [];
    rec[v.bone].push(v);
  }
  return Object.entries(rec).map(([bone, list]) => ({ bone, voxels: list }));
}

function gridPack(voxels, halfRes) {
  const k = halfRes ? 2 : 1;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x; if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y; if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z; if (v.z > maxZ) maxZ = v.z;
  }
  const g = new VoxelCraftGrid(
    Math.max(1, Math.ceil((maxX - minX + 1) / k)),
    Math.max(1, Math.ceil((maxY - minY + 1) / k)),
    Math.max(1, Math.ceil((maxZ - minZ + 1) / k)),
    { voxelSizeMeters: VOX_M * k, materialKeys: MAT_SET },
  );
  for (const v of voxels) {
    g.set(
      Math.floor((v.x - minX) / k),
      Math.floor((v.y - minY) / k),
      Math.floor((v.z - minZ) / k),
      v.color,
      MAT_SET.indexOf(v.material) + 1,
    );
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const dp = o.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const canvas = normalizeHexNumber(dp.primary, 0xd8cbb2);
  const trim = normalizeHexNumber(dp.secondary, 0x8a5b38);
  const flour = 0xefe9dc;
  const brass = normalizeHexNumber(dp.metal, 0xc39e4d);

  const voxels = forgeApronVoxels({ canvas, trim, flour, brass });
  const wearable = {
    id: APRON_ID,
    name: APRON_ID,
    voxelSizeMeters: VOX_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: splitByBone(voxels),
  };

  if (o.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = o.lodLevel >= 1 || o.lod >= 1 ? 1 : 0;
  const grid = gridPack(voxels, lodLevel >= 1);
  const dyePalette = {
    primary: hexNumberToString(canvas),
    secondary: hexNumberToString(trim),
    accent: hexNumberToString(scaleLinearHex(canvas, 0.85)),
    metal: hexNumberToString(brass),
  };
  const meta = { ...ASSET_ENTRY, voxelSizeMeters: VOX_M };
  const handle = buildCraftAssetHandle(APRON_ID, grid, {
    lodLevel,
    id: APRON_ID,
    entryId: APRON_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: 0.038,
    clearanceM: 0.038,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: meta,
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? MAT_SET.length },
    wearable,
    grid,
    materialKeys: MAT_SET,
    dyePalette,
    garmentMeta: meta,
    meta,
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
