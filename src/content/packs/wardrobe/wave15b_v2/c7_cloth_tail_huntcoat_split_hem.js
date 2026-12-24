/**
 * @file src/content/packs/wardrobe/wave15b_v2/c7_cloth_tail_huntcoat_split_hem.js
 * Hero Wearable v3 Lower Outfit (L3, outer_bottom): Huntcoat Split Hem.
 * Waxed forest-pine and bark riding huntcoat skirt with short angled front riding apron,
 * tall squared rear split coat tails, riveted harness belt, and twin hip saddle pouches.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const HUNTCOAT_ID = 'c7_cloth_tail_huntcoat_split_hem';
const UNIT_M = 0.01;
const HUNT_MATS = Object.freeze(['fabric', 'timber', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: HUNTCOAT_ID,
  entryId: HUNTCOAT_ID,
  label: 'Huntcoat Split Hem',
  labelZh: '猎装开衩下摆',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 3,
  layerToken: 'L3',
  voxelSizeMeters: UNIT_M,
  materialId: 'fabric',
  expectedConnectedComponents: 1,
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  occludesBodyRegions: Object.freeze([]),
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function makeCssHex(v) {
  return `#${(v & 0xffffff).toString(16).padStart(6, '0')}`;
}

function tileTone(x, y, z, ramp) {
  const idx = (Math.abs((x >> 1) * 13 + (y >> 1) * 29 + (z >> 1) * 7)) % ramp.length;
  return ramp[idx];
}

function huntPalette(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const bark = normalizeHexNumber(dp.primary, 0x4b3828);
  const pine = normalizeHexNumber(dp.secondary, 0x354d38);
  const tan = normalizeHexNumber(dp.leather, 0x7a5738);
  const brass = normalizeHexNumber(dp.metal ?? dp.accent, 0xcba14a);
  return {
    primary: hexNumberToString(bark),
    secondary: hexNumberToString(pine),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(tan),
    barkRamp: [scaleLinearHex(bark, 0.72), scaleLinearHex(bark, 0.88), bark, scaleLinearHex(bark, 1.15)],
    pineRamp: [scaleLinearHex(pine, 0.74), pine, scaleLinearHex(pine, 1.18)],
    tanRamp: [scaleLinearHex(tan, 0.78), tan, scaleLinearHex(tan, 1.16)],
    brassRamp: [scaleLinearHex(brass, 0.78), brass, scaleLinearHex(brass, 1.16)],
  };
}

function assembleHuntcoat(opts) {
  const pal = huntPalette(opts);
  const cells = new Map();
  const plot = (x, y, z, cInt, mat, bone, _region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    const canonRegion = bone === 'pelvis' ? 'PELVIS'
      : bone === 'thigh.L' ? 'THIGH_L'
      : bone === 'thigh.R' ? 'THIGH_R'
      : bone === 'shin.L' ? 'SHIN_L'
      : 'SHIN_R';
    cells.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: cInt & 0xffffff, material: mat, bone, region: canonRegion });
  };

  // Heavy riveted harness waist belt (pelvis y=88..99)
  for (let y = 88; y <= 99; y += 1) {
    const rx = y >= 94 ? 21.0 : 22.0 + (94 - y) * 0.25;
    const rz = y >= 94 ? 13.0 : 13.4 + (94 - y) * 0.65;
    for (let s = 0; s < 180; s += 1) {
      const a = (s / 180) * Math.PI * 2;
      const dx = Math.cos(a);
      const dz = Math.sin(a);
      for (let t = 0; t < 2; t += 1) {
        const px = -0.5 + dx * (rx - t * 1.0);
        const pz = -1.0 + dz * (rz - t * 1.0);
        const isBuckle = dz > 0.75 && Math.abs(px + 0.5) <= 2.6 && y >= 90 && y <= 97;
        const isRivet = y === 94 && (s % 18 === 0) && t === 0;
        const isTrimLine = y === 88 || y === 99;
        if (isBuckle || isRivet) {
          plot(px, y, pz, tileTone(px, y, pz, pal.brassRamp), 'brass', 'pelvis', 'belt_hardware');
        } else if (isTrimLine) {
          plot(px, y, pz, tileTone(px, y, pz, pal.barkRamp), 'fabric', 'pelvis', 'belt_edge');
        } else {
          plot(px, y, pz, tileTone(px, y, pz, pal.tanRamp), 'timber', 'pelvis', 'harness_belt');
        }
      }
    }
  }

  // Twin buckled hip saddle pouches fused onto outer pelvis sides (y=84..94)
  for (const side of [-1, 1]) {
    for (let y = 84; y <= 94; y += 1) {
      for (let z = -4; z <= 3; z += 1) {
        for (let dx = 0; dx <= 3; dx += 1) {
          const px = (side < 0 ? -21 : 20) + side * dx;
          const isClasp = y === 89 && Math.abs(z) <= 1 && dx === 3;
          const isFlap = y >= 91 && dx >= 1;
          const mat = isClasp ? 'brass' : (isFlap ? 'timber' : 'fabric');
          const ramp = isClasp ? pal.brassRamp : (isFlap ? pal.tanRamp : pal.barkRamp);
          plot(px, y, z, tileTone(px, y, z, ramp), mat, 'pelvis', 'hip_pouch');
        }
      }
    }
  }

  // Short angled pine front riding aprons (thigh.L / thigh.R, y=58..87)
  for (const side of [-1, 1]) {
    const bone = side < 0 ? 'thigh.L' : 'thigh.R';
    const xStart = side < 0 ? -20 : 1;
    const xEnd = side < 0 ? -2 : 19;
    for (let y = 58; y <= 87; y += 1) {
      const f = (87 - y) / 29;
      const zFront = Math.round(11.4 + f * 2.5);
      for (let x = xStart; x <= xEnd; x += 1) {
        // Taper outer corner slightly for diamond huntcoat riding cut
        const edgeDist = side < 0 ? (x - xStart) : (xEnd - x);
        if (y < 68 && edgeDist < (68 - y) * 0.55) continue;
        const isEdge = y <= 60 || (y < 68 && edgeDist < (68 - y) * 0.55 + 2) || (side < 0 ? x >= -3 : x <= 2);
        const isRib = Math.abs(x + 0.5 - side * 9.5) <= 1;
        const mat = isEdge ? 'timber' : 'fabric';
        const ramp = isEdge ? pal.tanRamp : (isRib ? pal.barkRamp : pal.pineRamp);
        plot(x, y, zFront, tileTone(x, y, zFront, ramp), mat, bone, 'front_apron');
        plot(x, y, zFront - 1, tileTone(x, y, zFront - 1, pal.barkRamp), 'fabric', bone, 'front_lining');
      }
    }
  }

  // Tall squared rear split riding coat tails (y=36..87, split between legs)
  for (const side of [-1, 1]) {
    const xMin = side < 0 ? -21 : 1;
    const xMax = side < 0 ? -2 : 20;
    for (let y = 36; y <= 87; y += 1) {
      const drop = (87 - y) / 51;
      const zBack = Math.round(-11.4 - drop * 6.8);
      const bone = y >= 45 ? (side < 0 ? 'thigh.L' : 'thigh.R') : (side < 0 ? 'shin.L' : 'shin.R');
      const widen = Math.round(drop * 3.0);
      const rx0 = side < 0 ? xMin - widen : xMin;
      const rx1 = side < 0 ? xMax : xMax + widen;
      for (let x = rx0; x <= rx1; x += 1) {
        const isTrim = y <= 39 || x === rx0 || x === rx0 + 1 || x === rx1 || x === rx1 - 1;
        const isCenterSeam = Math.abs(x - Math.round((rx0 + rx1) * 0.5)) <= 1;
        const mat = isTrim ? 'timber' : 'fabric';
        const ramp = isTrim ? pal.tanRamp : (isCenterSeam ? pal.pineRamp : pal.barkRamp);
        plot(x, y, zBack, tileTone(x, y, zBack, ramp), mat, bone, 'rear_tail');
        plot(x, y, zBack + 1, tileTone(x, y, zBack + 1, pal.barkRamp), 'fabric', bone, 'rear_lining');
      }
    }
  }

  // Lateral upper hip flaps joining front aprons and rear tails (thigh.L/R y=76..87)
  for (const side of [-1, 1]) {
    const bone = side < 0 ? 'thigh.L' : 'thigh.R';
    const px = side < 0 ? -20 : 19;
    for (let y = 76; y <= 87; y += 1) {
      for (let z = -12; z <= 11; z += 1) {
        const isHem = y <= 78;
        const isRivet = y === 82 && (z === -8 || z === 7);
        const mat = isRivet ? 'brass' : (isHem ? 'timber' : 'fabric');
        const ramp = isRivet ? pal.brassRamp : (isHem ? pal.tanRamp : pal.pineRamp);
        plot(px, y, z, tileTone(px, y, z, ramp), mat, bone, 'side_flap');
        plot(px - side, y, z, tileTone(px - side, y, z, pal.barkRamp), 'fabric', bone, 'side_lining');
      }
    }
  }

  const byBone = new Map();
  for (const v of cells.values()) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const wearable = {
    id: HUNTCOAT_ID,
    name: 'Huntcoat Split Hem',
    voxelSizeMeters: UNIT_M,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_bottom',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: [...byBone.entries()].map(([bone, voxels]) => ({ bone, voxels })),
  };
  return { wearable, pal, voxels: [...cells.values()] };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const { wearable, pal, voxels } = assembleHuntcoat(cfg);
  if (cfg.mode === 'wearable') return wearable;

  const lodLevel = (cfg.lodLevel ?? cfg.lod ?? 0) >= 1 ? 1 : 0;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    minX = Math.min(minX, v.x); maxX = Math.max(maxX, v.x);
    minY = Math.min(minY, v.y); maxY = Math.max(maxY, v.y);
    minZ = Math.min(minZ, v.z); maxZ = Math.max(maxZ, v.z);
  }
  const grid = new VoxelCraftGrid(maxX - minX + 3, maxY - minY + 3, maxZ - minZ + 3, { voxelSizeMeters: UNIT_M, materialKeys: HUNT_MATS });
  for (const v of voxels) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    const matIdx = Math.max(1, HUNT_MATS.indexOf(v.material) + 1);
    grid.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, matIdx);
  }
  const handle = buildCraftAssetHandle(HUNTCOAT_ID, grid, {
    lodLevel,
    id: HUNTCOAT_ID,
    entryId: HUNTCOAT_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 3,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: HUNT_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
