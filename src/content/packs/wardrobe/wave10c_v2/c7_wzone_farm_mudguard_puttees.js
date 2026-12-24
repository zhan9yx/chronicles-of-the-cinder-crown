/**
 * @file src/content/packs/wardrobe/wave10c_v2/c7_wzone_farm_mudguard_puttees.js
 * Hero Wearable v3 Lower Outfit (L2, outer_bottom): Farm Mudguard Puttees.
 * Earth-brown linen work trousers with belted hip yoke, separated fitted leg tubes,
 * spiral-wrapped knee-to-ankle mudguard puttees, and flared calf mudguard cuffs.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const PUTTEE_ID = 'c7_wzone_farm_mudguard_puttees';
const STEP_M = 0.01;
const PUTTEE_MATS = Object.freeze(['fabric', 'timber']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: PUTTEE_ID,
  entryId: PUTTEE_ID,
  label: 'Farm Mudguard Puttees',
  labelZh: '农夫防泥绑腿裤',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  voxelSizeMeters: STEP_M,
  materialId: 'fabric',
  expectedConnectedComponents: 1,
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  occludesBodyRegions: Object.freeze([]),
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function toHexString(val) {
  return '#' + (val & 0xffffff).toString(16).padStart(6, '0');
}

function weaveShade(x, y, z, palette) {
  const hash = Math.abs((x >> 1) * 31 + (y >> 1) * 19 + (z >> 1) * 23);
  return palette[hash % palette.length];
}

function farmSwatches(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const cloth = normalizeHexNumber(d.primary, 0x5c4f3b);
  const puttee = normalizeHexNumber(d.leather, 0x6b563a);
  const mud = scaleLinearHex(cloth, 0.62);
  const cord = scaleLinearHex(puttee, 0.64);
  return {
    primary: hexNumberToString(cloth),
    secondary: hexNumberToString(puttee),
    accent: hexNumberToString(mud),
    metal: hexNumberToString(0x7c7568),
    leather: hexNumberToString(puttee),
    cloth: [scaleLinearHex(cloth, 0.78), scaleLinearHex(cloth, 0.90), cloth, scaleLinearHex(cloth, 1.14)],
    mud: [scaleLinearHex(mud, 0.80), mud, scaleLinearHex(mud, 1.18)],
    puttee: [scaleLinearHex(puttee, 0.80), puttee, scaleLinearHex(puttee, 1.16)],
    cord: [scaleLinearHex(cord, 0.80), cord, scaleLinearHex(cord, 1.18)],
  };
}

function legProfile(y, side) {
  if (y >= 45) {
    const f = (y - 45) / 44;
    return {
      cx: side < 0 ? (-11.5 + f * 2.5) : (10.5 - f * 2.5),
      cz: 1.0 - f * 1.5,
      rx: 5.5 + f * 3.8,
      rz: 6.4 + f * 3.6,
    };
  }
  const f = (y - 12) / 32;
  return {
    cx: side < 0 ? (-12.0 + f * 0.5) : (11.0 - f * 0.5),
    cz: -3.5 + f * 3.5,
    rx: 4.8 + Math.sin(f * Math.PI) * 1.6,
    rz: 5.0 + f * 1.6,
  };
}

function buildPutteeWearable(opts) {
  const pal = farmSwatches(opts);
  const map = new Map();
  const regionByBone = {
    pelvis: 'PELVIS',
    'thigh.L': 'THIGH_L',
    'thigh.R': 'THIGH_R',
    'shin.L': 'SHIN_L',
    'shin.R': 'SHIN_R',
  };
  const add = (x, y, z, color, mat, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    map.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material: mat, bone, region: regionByBone[bone] || region });
  };

  // Pelvis work-trouser hip yoke & woven waist belt (y=88..99)
  for (let y = 88; y <= 99; y += 1) {
    const rx = y >= 94 ? 20.8 : 22.0 + (94 - y) * 0.25;
    const rz = y >= 94 ? 12.8 : 13.4 + (94 - y) * 0.65;
    for (let i = 0; i < 180; i += 1) {
      const a = (i / 180) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      for (let w = 0; w < 2; w += 1) {
        const px = -0.5 + ca * (rx - w * 1.0);
        const pz = -0.9 + sa * (rz - w * 1.0);
        const isBelt = y >= 95 && y <= 98;
        const mat = isBelt ? 'timber' : 'fabric';
        const ramp = isBelt ? pal.cord : pal.cloth;
        add(px, y, pz, weaveShade(px, y, pz, ramp), mat, 'pelvis', isBelt ? 'work_belt' : 'hip_yoke');
      }
    }
  }

  // Dual fitted trouser legs & spiral-wrapped mudguard puttees (y=19..87)
  for (const side of [-1, 1]) {
    const isL = side < 0;
    for (let y = 19; y <= 86; y += 1) {
      const prof = legProfile(y, side);
      const inPuttee = y <= 46;
      const cuffFlare = (y >= 38 && y <= 48) ? (1 - Math.abs(y - 43) / 5) * 1.6 : 0;
      const radX = prof.rx + 3.4 + cuffFlare;
      const radZ = prof.rz + 3.6 + cuffFlare;
      const bone = y >= 45 ? (isL ? 'thigh.L' : 'thigh.R') : (isL ? 'shin.L' : 'shin.R');
      const steps = 80;
      for (let i = 0; i < steps; i += 1) {
        const a = (i / steps) * Math.PI * 2;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        for (let w = 0; w < 2; w += 1) {
          const px = Math.round(prof.cx + ca * (radX - w * 0.9));
          const pz = Math.round(prof.cz + sa * (radZ - w * 0.9));
          if (isL && px > -1) continue;
          if (!isL && px < 0) continue;
          if (y <= 78 && Math.abs(px + 0.5) < 1.2) continue;

          if (inPuttee) {
            const spiralTie = (y + Math.round(a * 1.8)) % 5 === 0;
            const mudSplash = y <= 24 || (y >= 39 && y <= 44);
            const mat = spiralTie ? 'timber' : (mudSplash ? 'fabric' : 'timber');
            const ramp = spiralTie ? pal.cord : (mudSplash ? pal.mud : pal.puttee);
            add(px, y, pz, weaveShade(px, y, pz, ramp), mat, bone, 'mudguard_puttee');
          } else {
            const kneeMud = y <= 54;
            const ramp = kneeMud ? pal.mud : pal.cloth;
            add(px, y, pz, weaveShade(px, y, pz, ramp), 'fabric', bone, 'work_trouser');
          }
        }
      }
    }
  }

  const byBone = new Map();
  for (const v of map.values()) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const wearable = {
    id: PUTTEE_ID,
    name: 'Farm Mudguard Puttees',
    voxelSizeMeters: STEP_M,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_bottom',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [...byBone.entries()].map(([bone, voxels]) => ({ bone, voxels })),
  };
  return { wearable, pal, voxels: [...map.values()] };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, pal, voxels } = buildPutteeWearable(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x; if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y; if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z; if (v.z > maxZ) maxZ = v.z;
  }
  const grid = new VoxelCraftGrid(maxX - minX + 3, maxY - minY + 3, maxZ - minZ + 3, { voxelSizeMeters: STEP_M, materialKeys: PUTTEE_MATS });
  for (const v of voxels) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    const mi = Math.max(1, PUTTEE_MATS.indexOf(v.material) + 1);
    grid.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, mi);
  }
  const handle = buildCraftAssetHandle(PUTTEE_ID, grid, {
    lodLevel,
    id: PUTTEE_ID,
    entryId: PUTTEE_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: PUTTEE_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
