/**
 * @file src/content/packs/wardrobe/wave10c_v2/c5_wrd_waist_alchemist_vial_scroll_utility_belt.js
 * Wave-27F Hero Wearable v3 Waist Ornament (G-OPT1, L3): Alchemist Vial & Scroll Utility Belt.
 * Wide studded utility belt carrying a 3-vial glowing reagent rack on the left hip
 * and a rolled parchment scroll tube with brass endcaps on the right hip.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const AVB_ID = 'c5_wrd_waist_alchemist_vial_scroll_utility_belt';
const VOX = 0.01;
const CLEAR = 0.044;
const ALCH_MATS = Object.freeze(['fabric', 'brass', 'glass', 'silk']);
const MASK_SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: AVB_ID,
  entryId: AVB_ID,
  label: 'Alchemist Vial & Scroll Utility Belt',
  labelZh: '炼金药瓶卷轴工具腰带',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlot: 'belt',
  mountSlots: Object.freeze(['belt']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: CLEAR,
  clearanceM: CLEAR,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: MASK_SAFE,
  declaredOpenings: Object.freeze(['waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/c5AdventurerGarments.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function buildAlchemistPalette(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const belt = normalizeHexNumber(d.primary, 0x4f3220);
  const brass = normalizeHexNumber(d.metal, 0xd8a842);
  const elixir = normalizeHexNumber(d.accent, 0x4be098);
  const parchment = 0xd9ccb2;
  return {
    primary: hexNumberToString(belt),
    secondary: hexNumberToString(parchment),
    accent: hexNumberToString(elixir),
    metal: hexNumberToString(brass),
    tones: {
      beltMain: belt,
      beltDark: scaleLinearHex(belt, 0.72),
      beltLight: scaleLinearHex(belt, 1.22),
      beltStitch: 0x331f14,
      brassMain: brass,
      brassDark: 0x9c7426,
      brassBright: 0xf0c96e,
      parchMain: parchment,
      parchShadow: 0xb5a689,
      parchEdge: 0xefe6d1,
      emerald: elixir,
      emeraldDeep: 0x269964,
      amber: 0xe69f35,
      cyan: 0x4cc9e6,
      cork: 0x8f6b48,
    },
  };
}

function hashTint(x, y, z, a, b, c) {
  const k = Math.abs(Math.floor(x / 2) * 17 + Math.floor(y / 2) * 29 + Math.floor(z / 2) * 5) & 3;
  if (k === 0) return a;
  if (k === 3) return c;
  return b;
}

function createAlchemistWearable(pal) {
  const t = pal.tones;
  const buckets = new Map();

  function add(x, y, z, color, material, bone, region) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const rz = Math.round(z);
    if (ry < 0) return;
    buckets.set(`${rx},${ry},${rz}`, { x: rx, y: ry, z: rz, color, material, bone, region });
  }

  const midX = -0.5;
  const midZ = -1.0;

  // Wide studded utility belt ring (y=95..100) clearing thigh swing
  for (let y = 95; y <= 100; y += 1) {
    const bone = y >= 99 ? 'spine' : 'pelvis';
    const region = y >= 99 ? 'ABDOMEN' : 'PELVIS';
    for (let z = -14; z <= 12; z += 1) {
      for (let x = -21; x <= 20; x += 1) {
        const dx = x - midX;
        const dz = z - midZ;
        const rIn = y <= 91
          ? (dx / 19.0) ** 2 + (dz / 11.3) ** 2
          : (dx / 18.2) ** 2 + (dz / 10.6) ** 2;
        if ((dx / 20.2) ** 2 + (dz / 12.4) ** 2 > 1.0) continue;
        if (rIn < 1.0) continue;

        const isBuckleFrame = dz > 10.2 && Math.abs(dx) <= 3.2 && y >= 92 && y <= 99;
        const isBuckleHole = dz > 10.2 && Math.abs(dx) <= 1.2 && y >= 94 && y <= 97;
        const isStud = (y === 92 || y === 99) && (Math.abs(Math.round(dx)) % 4 === 0);
        const isPiping = y === 91 || y === 100;

        if (isBuckleFrame && !isBuckleHole) {
          add(x, y, z, (y === 92 || y === 99) ? t.brassBright : t.brassMain, 'brass', bone, region);
        } else if (isStud) {
          add(x, y, z, t.brassBright, 'brass', bone, region);
        } else if (isPiping) {
          add(x, y, z, t.beltStitch, 'fabric', bone, region);
        } else {
          add(x, y, z, hashTint(x, y, z, t.beltDark, t.beltMain, t.beltLight), 'fabric', bone, region);
        }
      }
    }
  }

  // Front double-prong frame buckle relief (z=12)
  for (let y = 92; y <= 99; y += 1) {
    for (let x = -3; x <= 2; x += 1) {
      const bone = y >= 99 ? 'spine' : 'pelvis';
      const region = y >= 99 ? 'ABDOMEN' : 'PELVIS';
      const edge = y === 92 || y === 99 || x === -3 || x === 2;
      if (edge) {
        add(x, y, 12, x === 2 || y === 99 ? t.brassBright : t.brassMain, 'brass', bone, region);
      } else if (x === 0 && y >= 94 && y <= 97) {
        add(x, y, 12, t.brassDark, 'brass', bone, region);
      }
    }
  }

  // Left hip (-X) welded 3-vial glowing reagent rack (x=-22..-19, y=87..99, z=-6..4)
  // Using distinct reagent liquids: emerald, amber, cyan
  const vials = [
    { zc: -4, liquid: t.emerald, deep: t.emeraldDeep },
    { zc: -1, liquid: t.amber, deep: t.brassDark },
    { zc: 2, liquid: t.cyan, deep: t.emeraldDeep },
  ];
  // Leather/fabric mounting backing plate joined solidly to the belt ring
  for (let y = 90; y <= 98; y += 1) {
    for (let z = -6; z <= 4; z += 1) {
      add(-19, y, z, t.beltDark, 'fabric', 'pelvis', 'PELVIS');
      add(-20, y, z, y === 94 || y === 95 ? t.brassMain : t.beltMain, y === 94 || y === 95 ? 'brass' : 'fabric', 'pelvis', 'PELVIS');
    }
  }
  for (const vc of vials) {
    for (let y = 87; y <= 99; y += 1) {
      const bone = y >= 99 ? 'spine' : 'pelvis';
      const region = y >= 99 ? 'ABDOMEN' : 'PELVIS';
      for (let dz = -1; dz <= 1; dz += 1) {
        const z = vc.zc + dz;
        const isCork = y === 99 && dz === 0;
        const isNeck = y === 98;
        const isBand = y === 93 || y === 96;
        const isBase = y === 87;
        for (const x of [-21, -22]) {
          if (x === -22 && Math.abs(dz) === 1) continue; // rounded bottle front
          if (isCork) add(x, y, z, t.cork, 'fabric', bone, region);
          else if (isNeck) add(x, y, z, t.brassBright, 'brass', bone, region);
          else if (isBand) add(x, y, z, t.brassMain, 'brass', bone, region);
          else if (isBase) add(x, y, z, vc.deep, 'glass', bone, region);
          else add(x, y, z, y <= 89 ? vc.deep : vc.liquid, 'glass', bone, region);
        }
      }
    }
  }

  // Hanging small utility strap tab below left vial rack (bound to thigh.L, y=79..89)
  for (let y = 79; y <= 89; y += 1) {
    for (let z = -3; z <= 1; z += 1) {
      const x = -19;
      if (y < 82 && Math.abs(z + 1) > 1) continue;
      const isBuck = y === 84 && z === -1;
      add(x, y, z, isBuck ? t.brassBright : (z === -3 || z === 1 ? t.beltStitch : t.beltMain), isBuck ? 'brass' : 'fabric', 'pelvis', 'PELVIS');
      if (y >= 86 || y === 84) {
        add(x - 1, y, z, isBuck ? t.brassMain : t.beltDark, isBuck ? 'brass' : 'fabric', 'pelvis', 'PELVIS');
      }
    }
  }

  // Right hip (+X) vertical parchment scroll tube with brass endcaps (x=18..21, y=88..102)
  for (let y = 88; y <= 102; y += 1) {
    const bone = y >= 99 ? 'spine' : 'pelvis';
    const region = y >= 99 ? 'ABDOMEN' : 'PELVIS';
    const isCap = y <= 90 || y >= 100;
    const isRim = y === 91 || y === 99;
    const isStrap = y === 95;
    for (let dz = -2; dz <= 2; dz += 1) {
      const z = midZ + dz;
      for (let x = 18; x <= 21; x += 1) {
        if (x === 21 && Math.abs(dz) === 2) continue; // chamfered cylinder look
        if (isCap || isRim) {
          add(x, y, z, y === 102 || y === 91 ? t.brassBright : t.brassMain, 'brass', bone, region);
        } else if (isStrap) {
          add(x, y, z, t.beltStitch, 'fabric', bone, region);
        } else {
          const col = dz === 2 ? t.parchShadow : dz === -2 ? t.parchEdge : hashTint(x, y, z, t.parchShadow, t.parchMain, t.parchEdge);
          add(x, y, z, col, 'silk', bone, region);
        }
      }
    }
  }

  // Rear brass tool ring & small pouch (z=-14..-12)
  for (let y = 93; y <= 98; y += 1) {
    for (let x = -3; x <= 2; x += 1) {
      add(x, y, -12, t.beltDark, 'fabric', 'pelvis', 'PELVIS');
      if (y >= 94 && y <= 97 && x >= -2 && x <= 1) {
        const ring = (x === -2 || x === 1 || y === 94 || y === 97);
        add(x, y, -13, ring ? t.brassMain : t.beltMain, ring ? 'brass' : 'fabric', 'pelvis', 'PELVIS');
      }
    }
  }

  const perBone = new Map();
  for (const v of buckets.values()) {
    if (!perBone.has(v.bone)) perBone.set(v.bone, []);
    perBone.get(v.bone).push(v);
  }
  const wearableParts = [];
  for (const b of ['pelvis', 'spine', 'thigh.L', 'thigh.R']) {
    const arr = perBone.get(b);
    if (arr && arr.length > 0) wearableParts.push({ bone: b, voxels: arr });
  }

  return {
    id: AVB_ID,
    name: AVB_ID,
    voxelSizeMeters: VOX,
    hostSlot: 'waist_ornament',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'belt',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts,
  };
}

function packAlchemistGrid(wearable, lodLevel) {
  const matLut = new Map(ALCH_MATS.map((m, idx) => [m, idx + 1]));
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  const all = [];
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      all.push(v);
      if (v.x < minX) minX = v.x;
      if (v.y < minY) minY = v.y;
      if (v.z < minZ) minZ = v.z;
      if (v.x > maxX) maxX = v.x;
      if (v.y > maxY) maxY = v.y;
      if (v.z > maxZ) maxZ = v.z;
    }
  }
  const stride = lodLevel >= 1 ? 2 : 1;
  const dx = Math.ceil((maxX - minX + 1) / stride) + 2;
  const dy = Math.ceil((maxY - minY + 1) / stride) + 2;
  const dz = Math.ceil((maxZ - minZ + 1) / stride) + 2;
  const grid = new VoxelCraftGrid(dx, dy, dz, { voxelSizeMeters: VOX * stride, materialKeys: ALCH_MATS });
  for (const v of all) {
    grid.set(
      Math.floor((v.x - minX) / stride) + 1,
      Math.floor((v.y - minY) / stride) + 1,
      Math.floor((v.z - minZ) / stride) + 1,
      v.color,
      matLut.get(v.material) || 1,
    );
  }
  return grid;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = buildAlchemistPalette(o);
  const wearable = createAlchemistWearable(pal);
  if (o.mode === 'wearable') return wearable;

  const lod = (o.lodLevel >= 1 || o.lod >= 1) ? 1 : 0;
  const g = packAlchemistGrid(wearable, lod);
  const handle = buildCraftAssetHandle(AVB_ID, g, {
    lodLevel: lod,
    id: AVB_ID,
    entryId: AVB_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: CLEAR,
    clearanceM: CLEAR,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  });
  return {
    ...handle,
    stats: {
      ...handle.stats,
      drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? ALCH_MATS.length,
    },
    wearable,
    grid: g,
    materialKeys: ALCH_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
