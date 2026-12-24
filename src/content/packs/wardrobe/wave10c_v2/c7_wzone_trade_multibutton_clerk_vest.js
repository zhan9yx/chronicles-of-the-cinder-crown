/**
 * @file src/content/packs/wardrobe/wave10c_v2/c7_wzone_trade_multibutton_clerk_vest.js
 * Wave-27D Hero Wearable v3 (upper_outfit / outer_top, L2): Trade Multibutton Clerk Vest.
 * Tailored sleeveless double-breasted merchant clerk waistcoat with pointed front hem,
 * deep V-neck, satin back panel with rear cinch strap, twin rows of brass buttons, and watch chain.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const VEST_ID = 'c7_wzone_trade_multibutton_clerk_vest';
const VOX_SIZE = 0.01;
const CLEAR_M = 0.022;
const VEST_MATS = Object.freeze(['fabric', 'silk', 'brass']);
const SAFE_MASK = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: VEST_ID,
  entryId: VEST_ID,
  label: 'Trade Multibutton Clerk Vest',
  labelZh: '商会多扣记账员马甲',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: CLEAR_M,
  clearanceM: CLEAR_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX_SIZE,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN']),
  preserveMask: SAFE_MASK,
  occludesBodyRegions: Object.freeze([]),
  declaredOpenings: Object.freeze(['neck_window', 'armhole.L', 'armhole.R', 'waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function pickClerkColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const wool = normalizeHexNumber(s.primary, 0x344c3a);
  const satin = normalizeHexNumber(s.secondary, 0x242828);
  const brass = normalizeHexNumber(s.metal, 0xe0b84e);
  const pipe = normalizeHexNumber(s.accent, 0x6e2c32);
  return {
    primary: hexNumberToString(wool),
    secondary: hexNumberToString(satin),
    accent: hexNumberToString(pipe),
    metal: hexNumberToString(brass),
    front: [scaleLinearHex(wool, 0.72), wool, scaleLinearHex(wool, 1.18), scaleLinearHex(wool, 0.88)],
    back: [scaleLinearHex(satin, 0.75), satin, scaleLinearHex(satin, 1.32)],
    brass: [scaleLinearHex(brass, 0.78), brass, scaleLinearHex(brass, 1.20)],
    pipe: [scaleLinearHex(pipe, 0.80), pipe, scaleLinearHex(pipe, 1.22)],
  };
}

function stripeShade(x, y, z, ramp) {
  const band = Math.floor((x + 64) / 2) % ramp.length;
  const shift = Math.floor((y + z + 128) / 4) % 2;
  return ramp[(band + shift) % ramp.length];
}

function generateVestVoxels(opts) {
  const pal = pickClerkColors(opts);
  const cells = [];
  const seen = new Set();

  const add = (x, y, z, color, material, bone) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const key = `${ix},${iy},${iz}`;
    if (seen.has(key) || iy < 0) return;
    seen.add(key);
    const region = bone === 'pelvis' ? 'PELVIS' : (bone === 'spine' ? 'ABDOMEN' : (iz >= 0 ? 'CHEST' : 'BACK'));
    cells.push({ x: ix, y: iy, z: iz, color, material, bone, region });
  };

  const se = (dx, dz, rx, rz, p = 2.8) => (Math.abs(dx) / Math.max(1, rx)) ** p + (Math.abs(dz) / Math.max(1, rz)) ** p;

  for (let y = 90; y <= 146; y += 1) {
    let rx = 18.6;
    let rz = 11.4;
    let cz = -1.0;
    if (y <= 98) {
      rx = 19.4;
      rz = 11.6;
    } else if (y <= 115) {
      const f = (y - 99) / 16;
      rx = 18.2 + f * 1.4;
      rz = 11.0 + f * 1.0;
    } else if (y <= 126) {
      const f = (y - 116) / 10;
      rx = 19.4 + f * 1.8;
      rz = 11.8 + f * 1.5;
      cz = -0.8 + f * 0.3;
    } else if (y <= 138) {
      const f = (y - 126) / 12;
      rx = 21.2 - f * 1.4;
      rz = 13.3 - f * 0.4;
      cz = -0.5 - f * 0.5;
    } else {
      const f = (y - 138) / 8;
      rx = 20.6 - f * 4.4;
      rz = 13.4 - f * 2.2;
      cz = -1.0 - f * 0.8;
    }

    const bone = y <= 98 ? 'pelvis' : (y <= 115 ? 'spine' : 'chest');
    const wall = 1.6;

    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(-rx - 1); x <= Math.ceil(rx + 1); x += 1) {
        const dx = x + 0.5;
        const dz = z - cz;
        const outer = se(dx, dz, rx, rz, 2.8);
        const inner = se(dx, dz, rx - wall, rz - wall, 2.8);
        if (outer > 1.0 || inner < 1.0) continue;

        // Pointed waistcoat front hem (front drops to y=90, sides/back end at y=96)
        if (y < 96 && dz < 3.5) continue;
        if (y < 95 && Math.abs(dx) > (y - 89) * 2.1) continue;
        // Center notch at very tip of pointed front hem
        if (y <= 92 && dz > 3 && Math.abs(dx) < 1.2) continue;

        // Deep V-neck front opening
        if (dz > 1.5 && y > 122 && Math.abs(dx) < (y - 122) * 0.42) continue;
        // Open rear neck curve at shoulders
        if (y >= 142 && Math.abs(dx) < 6.5) continue;

        // Clean sleeveless armholes leaving inner upperArm and shoulder clear
        if (y >= 120 && y <= 144 && Math.abs(dx) >= (y >= 139 ? 15.0 : 16.5) && z >= -8 && z <= 5) continue;

        const isLapelEdge = dz > 2.5 && y >= 122 && Math.abs(Math.abs(dx) - (y - 122) * 0.42) <= 1.8;
        const isRearCinch = dz < -6.0 && y >= 107 && y <= 109 && Math.abs(dx) <= 9.0;
        const isRearBuckle = isRearCinch && Math.abs(dx) <= 1.5;
        const isSatinBack = dz < -1.5;
        const isBrassBtn = dz > 6.5 && y >= 99 && y <= 121 && (y % 4 === 1) && (Math.abs(Math.abs(dx) - 2.8) <= 0.85);
        const isWeltPocket = dz > 6.0 && y >= 102 && y <= 103 && dx >= 5 && dx <= 11;
        const isWatchChain = dz > 7.0 && y >= 104 && y <= 111 && dx >= 2 && dx <= 9 &&
          Math.abs(y - (108 - Math.sin(((dx - 2) / 7) * Math.PI) * 3.2)) <= 0.85;

        let color;
        let material = 'fabric';
        if (isBrassBtn || isWatchChain || isRearBuckle) {
          color = pal.brass[Math.abs(x + y) % pal.brass.length];
          material = 'brass';
        } else if (isLapelEdge || isWeltPocket) {
          color = pal.pipe[Math.abs(x + y) % pal.pipe.length];
          material = 'silk';
        } else if (isSatinBack) {
          color = isRearCinch
            ? pal.front[Math.abs(x + y) % pal.front.length]
            : stripeShade(x, y, z, pal.back);
          material = 'silk';
        } else {
          color = stripeShade(x, y, z, pal.front);
          material = 'fabric';
        }
        add(x, y, z, color, material, bone);
      }
    }
  }

  // Group into bone buckets
  const grouped = {};
  for (const c of cells) {
    (grouped[c.bone] ||= []).push(c);
  }
  const wearable = {
    id: VEST_ID,
    name: 'Trade Multibutton Clerk Vest',
    voxelSizeMeters: VOX_SIZE,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: (() => {
      const bm = new Map(Object.entries(grouped).filter(([b]) => b !== 'pelvis'));
      appendSleeveCuffs(bm, { upperColor: 0xdcd4c0, cuffColor: 0x3a404a, material: 'fabric', includeUpper: true });
      return [...bm.entries()].map(([bone, voxels]) => ({ bone, voxels }));
    })(),
  };
  return { wearable, pal, cells };
}

function packVestGrid(cells, lodLevel) {
  let x0 = Infinity, y0 = Infinity, z0 = Infinity;
  let x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (const c of cells) {
    if (c.x < x0) x0 = c.x;
    if (c.y < y0) y0 = c.y;
    if (c.z < z0) z0 = c.z;
    if (c.x > x1) x1 = c.x;
    if (c.y > y1) y1 = c.y;
    if (c.z > z1) z1 = c.z;
  }
  const step = lodLevel >= 1 ? 2 : 1;
  const grid = new VoxelCraftGrid(
    Math.max(1, Math.ceil((x1 - x0 + 1) / step) + 2),
    Math.max(1, Math.ceil((y1 - y0 + 1) / step) + 2),
    Math.max(1, Math.ceil((z1 - z0 + 1) / step) + 2),
    { voxelSizeMeters: VOX_SIZE * step, materialKeys: VEST_MATS }
  );
  const idMap = { fabric: 1, silk: 2, brass: 3 };
  for (const c of cells) {
    grid.set(
      Math.floor((c.x - x0) / step) + 1,
      Math.floor((c.y - y0) / step) + 1,
      Math.floor((c.z - z0) / step) + 1,
      c.color,
      idMap[c.material] || 1
    );
  }
  return grid;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, pal, cells } = generateVestVoxels(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const g = packVestGrid(cells, lodLevel);
  const handle = buildCraftAssetHandle(VEST_ID, g, {
    lodLevel,
    id: VEST_ID,
    entryId: VEST_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: CLEAR_M,
    clearanceM: CLEAR_M,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_SIZE },
  });
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? VEST_MATS.length },
    wearable,
    grid: g,
    materialKeys: VEST_MATS,
    dyePalette: { primary: pal.primary, secondary: pal.secondary, accent: pal.accent, metal: pal.metal },
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_SIZE },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_SIZE },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };



function appendSleeveCuffs(buckets, { upperColor, cuffColor, material = 'fabric', includeUpper = true }) {
  const push = (bone, voxels) => {
    if (!buckets.has(bone)) buckets.set(bone, []);
    buckets.get(bone).push(...voxels);
  };
  const occupied = new Set();
  for (const list of buckets.values()) {
    for (const v of list) occupied.add(`${v.x},${v.y},${v.z}`);
  }
  const ringFor = (yMin, yMax, cxFn, czFn, rx, rz, bone, region, colFn, minAbsX = 0) => {
    const out = [];
    for (let y = yMin; y <= yMax; y += 1) {
      const cx = cxFn(y);
      const cz = czFn(y);
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        if (Math.abs(x) < minAbsX) continue;
        for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
          const d = Math.hypot((x - cx) / rx, (z - cz) / rz);
          if (d < 0.88 || d > 1.12) continue;
          const key = `${x},${y},${z}`;
          if (occupied.has(key)) continue;
          occupied.add(key);
          out.push({ x, y, z, color: colFn(x, y, z), material, bone, region });
        }
      }
    }
    return out;
  };
  if (includeUpper) {
    push('upperArm.L', ringFor(116, 134, (y) => -26.5 + (y - 116) * 0.05, () => -2.0, 7.8, 8.6, 'upperArm.L', 'UPPER_ARM_L', (_x, y) => (y <= 117 ? cuffColor : upperColor), 23));
    push('upperArm.R', ringFor(116, 134, (y) => 25.5 - (y - 116) * 0.05, () => -2.0, 7.8, 8.6, 'upperArm.R', 'UPPER_ARM_R', (_x, y) => (y <= 117 ? cuffColor : upperColor), 23));
  }
  push('forearm.L', ringFor(96, 108, () => -28.5, () => 0.0, 7.0, 7.6, 'forearm.L', 'FOREARM_L', (_x, y) => (y <= 98 || y >= 107 ? cuffColor : upperColor), 23));
  push('forearm.R', ringFor(96, 108, () => 27.5, () => 0.0, 7.0, 7.6, 'forearm.R', 'FOREARM_R', (_x, y) => (y <= 98 || y >= 107 ? cuffColor : upperColor), 23));
}
