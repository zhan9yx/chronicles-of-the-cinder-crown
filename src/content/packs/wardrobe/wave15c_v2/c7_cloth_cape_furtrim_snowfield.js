/**
 * @file src/content/packs/wardrobe/wave15c_v2/c7_cloth_cape_furtrim_snowfield.js
 * Wave-27D Hero Wearable v3 Cloak (G-OPT13, L4): Snowfield Fur-Trimmed Cape.
 * Arctic glacier-blue expedition cloak with broad snow-fox fur shoulder cowl,
 * three forged-metal frog-clasp closures, frost chevron border, and plush fur hem.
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

const SNOW_ID = 'c7_cloth_cape_furtrim_snowfield';
const VOX = 0.01;
const GAP = 0.064;
const MATS = Object.freeze(['fabric', 'fur', 'forged_metal']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const SNOW_CLOTH = Object.freeze([
  Object.freeze({
    id: 'snowfield_furtrim_cape_panel',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
    anchorOffset: Object.freeze([0, 0.01, -0.14]),
    widthM: 0.58,
    heightM: 1.04,
    pinnedEdge: 'top',
    gridSize: Object.freeze([9, 12]),
    thicknessM: 0.02,
    minClearanceM: 0.025,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['head', 'neck', 'chest', 'spine', 'pelvis']),
    stiffness: 0.74,
    damping: 0.25,
    windDrag: 0.34,
    materialId: 'fur',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SNOW_ID,
  entryId: SNOW_ID,
  label: 'Snowfield Fur-Trimmed Cape',
  labelZh: '雪原毛边御寒披风',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VOX,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: SNOW_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function arcticPalette(dp) {
  const s = dp && typeof dp === 'object' ? dp : {};
  const glacier = normalizeHexNumber(s.primary, 0x345b7c);
  const snowFur = normalizeHexNumber(s.secondary, 0xe8eef2);
  const frost = normalizeHexNumber(s.accent, 0x90c2dc);
  const iron = normalizeHexNumber(s.metal, 0xb8c6d2);
  return {
    primary: hexNumberToString(glacier),
    secondary: hexNumberToString(snowFur),
    accent: hexNumberToString(frost),
    metal: hexNumberToString(iron),
    woolShades: [
      scaleLinearHex(glacier, 0.56),
      scaleLinearHex(glacier, 0.74),
      glacier,
      scaleLinearHex(glacier, 1.18),
      frost,
    ],
    furShades: [
      scaleLinearHex(snowFur, 0.74),
      scaleLinearHex(snowFur, 0.86),
      scaleLinearHex(snowFur, 0.94),
      snowFur,
      0xf6f9fb,
    ],
    metalShades: [
      scaleLinearHex(iron, 0.65),
      scaleLinearHex(iron, 0.84),
      iron,
      scaleLinearHex(iron, 1.16),
    ],
  };
}

function sculptSnowfieldCape(pal) {
  const store = new Map();
  const add = (x, y, z, color, material, region, isCloth) => {
    const ix = Math.round(x), iy = Math.round(y), iz = Math.round(z);
    if (iy < 0) return;
    if (iy < 128 && iz > -6) return;
    if (isCloth && iz > -14) return;
    const node = {
      x: ix,
      y: iy,
      z: iz,
      color: color >>> 0,
      material,
      bone: 'chest',
      region,
    };
    if (isCloth) node.cloth = true;
    store.set(`${ix},${iy},${iz}`, node);
  };

  // Rear-only snow-fox fur nape ruff (y=141..146, strictly z <= -11 to clear head/upperArm.R)
  for (let y = 141; y <= 146; y += 1) {
    const radX = 14.5 - (y - 141) * 0.6;
    const radZ = 12.2 - (y - 141) * 0.3;
    for (let x = -Math.ceil(radX) - 1; x <= Math.ceil(radX) + 1; x += 1) {
      for (let z = -Math.ceil(radZ) - 5; z <= -11; z += 1) {
        const qOuter = ((x + 0.5) / radX) ** 2 + ((z + 4.5) / radZ) ** 2;
        if (qOuter > 1.05) continue;
        const qInner = ((x + 0.5) / Math.max(3, radX - 3.2)) ** 2 + ((z + 4.5) / Math.max(3, radZ - 3.0)) ** 2;
        if (qInner < 0.85 && z > -13) continue;

        const tuft = Math.abs((x * 7 + y * 5 + z * 3) % 5);
        const fIdx = tuft === 0 ? 0 : (tuft <= 2 ? 2 : (y >= 145 ? 4 : 3));
        add(x, y, z, pal.furShades[fIdx], 'fur', 'BACK', false);
      }
    }
  }

  // Rear shoulder bridge ensuring solid 26-connectivity to the cloth drape at z<=-16
  for (let x = -13; x <= 12; x += 1) {
    for (let y = 141; y <= 144; y += 1) {
      for (let z = -17; z <= -13; z += 1) {
        const edge = Math.abs(x) >= 11 || y >= 144;
        const idx = (Math.abs(x) + y + Math.abs(z)) % 3;
        add(
          x, y, z,
          edge ? pal.furShades[idx === 0 ? 2 : 3] : pal.woolShades[idx],
          edge ? 'fur' : 'fabric',
          'BACK',
          false
        );
      }
    }
  }

  // Slim front fur lapels (y=135..143, z=9..10) clear of arm sweep
  for (let y = 135; y <= 143; y += 1) {
    for (const side of [-1, 1]) {
      const lapelCenter = side * 9.0;
      for (let dx = -1; dx <= 1; dx += 1) {
        const px = Math.round(lapelCenter + dx);
        const isTrim = dx === side;
        const shade = ((Math.abs(px) + y) % 3 === 0) ? 1 : 3;
        add(
          px, y, 9,
          isTrim ? pal.furShades[shade] : pal.woolShades[2],
          isTrim ? 'fur' : 'fabric',
          'CHEST',
          false
        );
      }
    }
  }
  // Slender over-shoulder fur strap bridges connecting lapels solidly to rear ruff (|x|=9..10, y=144)
  for (const side of [-1, 1]) {
    for (const x of [side * 9, side * 10]) {
      for (let z = -14; z <= 9; z += 1) {
        const edge = Math.abs(x) === 10;
        add(x, 144, z, pal.furShades[edge ? 2 : 3], 'fur', z > 0 ? 'CHEST' : 'BACK', false);
      }
      add(x, 143, 9, pal.furShades[3], 'fur', 'CHEST', false);
    }
  }

  // Three slim forged-metal frog-clasp closures flush at z=9..10
  for (const fy of [136, 139, 142]) {
    for (let x = -8; x <= 8; x += 1) {
      const isKnot = Math.abs(x) <= 1 || Math.abs(x) === 5 || Math.abs(x) === 6;
      const mIdx = Math.abs(x) === 0 ? 3 : (Math.abs(x) === 5 ? 2 : 1);
      add(
        x, fy, 9,
        isKnot ? pal.metalShades[mIdx] : pal.woolShades[4],
        isKnot ? 'forged_metal' : 'fabric',
        'CHEST',
        false
      );
      if (Math.abs(x) <= 1) {
        add(x, fy, 10, pal.metalShades[mIdx], 'forged_metal', 'CHEST', false);
      }
    }
  }

  // Wide flared A-line arctic winter cloak rear drape (y=44..143, cloth: true, strictly z <= -17)
  for (let y = 44; y <= 143; y += 1) {
    const progress = (143 - y) / 99;
    const halfSpan = 16.5 + Math.pow(progress, 0.92) * 14.5;
    const zCurve = -18.0 - progress * 12.0;
    const isFurHem = y <= 53;
    const isFrostBand = y >= 57 && y <= 66;

    for (let x = -Math.ceil(halfSpan); x <= Math.ceil(halfSpan); x += 1) {
      const nx = x / halfSpan; // -1..1
      const arch = (nx * nx) * (1.2 + progress * 1.4);
      const wave = Math.sin(nx * Math.PI * 3.5) * (0.4 + progress * 1.1);
      const outerZ = Math.min(-18, Math.round(zCurve + arch + wave - 1));
      const innerZ = Math.min(-17, outerZ + 1);

      const isSideFur = Math.abs(x) >= halfSpan - 3.6;
      const tuftCut = isFurHem && y <= 46 && ((Math.abs(x) % 3) === 1);
      if (tuftCut) continue;

      const isFur = isFurHem || isSideFur;
      const blkX = Math.floor(x / 3);
      const blkY = Math.floor(y / 3);
      const cellHash = (Math.abs(blkX * 5 + blkY * 3)) % 4;

      // Crisp frost chevron band above the plush fur hem
      const chevPhase = (Math.abs(x) + (y - 56)) % 8;
      const isChev = isFrostBand && (chevPhase <= 1 || chevPhase === 7);

      let outColor;
      let mat;
      if (isFur) {
        mat = 'fur';
        outColor = pal.furShades[y <= 45 || cellHash === 0 ? 0 : (cellHash === 3 ? 4 : 2)];
      } else if (isChev) {
        mat = 'fabric';
        outColor = pal.woolShades[4];
      } else {
        mat = 'fabric';
        const wIdx = wave > 0.4 ? 3 : (wave < -0.4 ? 1 : 2);
        outColor = pal.woolShades[Math.min(3, Math.max(0, wIdx + (cellHash === 0 ? -1 : 0)))];
      }

      add(x, y, outerZ, outColor, mat, 'BACK', true);
      if (innerZ !== outerZ) {
        add(
          x, y, innerZ,
          isFur ? pal.furShades[1] : pal.woolShades[0],
          isFur ? 'fur' : 'fabric',
          'BACK',
          true
        );
      }
      // Extra plush thickness on fur trim border
      if (isFur && outerZ - 1 >= -26) {
        add(x, y, outerZ - 1, pal.furShades[cellHash === 3 ? 4 : 3], 'fur', 'BACK', true);
      }
    }
  }

  return Array.from(store.values());
}

function packCraftGrid(voxels, lodLevel) {
  const factor = lodLevel >= 1 ? 2 : 1;
  let loX = Infinity, loY = Infinity, loZ = Infinity;
  let hiX = -Infinity, hiY = -Infinity, hiZ = -Infinity;
  const lookup = { fabric: 1, fur: 2, forged_metal: 3 };

  for (let i = 0; i < voxels.length; i += 1) {
    const vx = Math.floor(voxels[i].x / factor);
    const vy = Math.floor(voxels[i].y / factor);
    const vz = Math.floor(voxels[i].z / factor);
    if (vx < loX) loX = vx;
    if (vy < loY) loY = vy;
    if (vz < loZ) loZ = vz;
    if (vx > hiX) hiX = vx;
    if (vy > hiY) hiY = vy;
    if (vz > hiZ) hiZ = vz;
  }

  const grid = new VoxelCraftGrid(
    Math.max(1, hiX - loX + 1),
    Math.max(1, hiY - loY + 1),
    Math.max(1, hiZ - loZ + 1),
    { voxelSizeMeters: VOX * factor, materialKeys: MATS }
  );

  for (let i = 0; i < voxels.length; i += 1) {
    const v = voxels[i];
    grid.set(
      Math.floor(v.x / factor) - loX,
      Math.floor(v.y / factor) - loY,
      Math.floor(v.z / factor) - loZ,
      v.color,
      lookup[v.material] || 1
    );
  }
  return grid;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = arcticPalette(o.dyePalette);
  const voxels = sculptSnowfieldCape(pal);

  const wearable = {
    id: SNOW_ID,
    name: SNOW_ID,
    voxelSizeMeters: VOX,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'chest', voxels }],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
  };

  if (o.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = o.lodLevel ?? o.lod ?? 0;
  const g = packCraftGrid(voxels, lodLevel);

  const handle = buildCraftAssetHandle(SNOW_ID, g, {
    lodLevel,
    id: SNOW_ID,
    entryId: SNOW_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: SNOW_CLOTH,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? MATS.length },
    wearable,
    grid: g,
    clothParts: SNOW_CLOTH,
    materialKeys: MATS,
    dyePalette: {
      primary: pal.primary,
      secondary: pal.secondary,
      accent: pal.accent,
      metal: pal.metal,
    },
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
