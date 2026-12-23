/**
 * @file src/content/packs/wardrobe/wave15b_v2/c2_ward_waist_mistfen_apothecary_vial_girdle.js
 * Wave-27F Hero Wearable v3 Belt (waist_ornament, L3): Mistfen Apothecary Vial Girdle.
 * Double-strapped peat-fabric apothecary utility girdle ringed with 6 glowing glass alchemy vials,
 * a right-hip herb satchel clearing the forearm channel, and a rear botanical scroll case.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';

const APOTHECARY_ID = 'c2_ward_waist_mistfen_apothecary_vial_girdle';
const CELL = 0.01;
const GAP_M = 0.036;
const VIAL_MATS = Object.freeze(['fabric', 'brass', 'glass', 'emissive_rune']);
const GUARD_LIST = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: APOTHECARY_ID,
  entryId: APOTHECARY_ID,
  label: 'Mistfen Apothecary Vial Girdle',
  labelZh: '雾沼百草琉璃药瓶皮腰带',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlot: 'belt',
  mountSlots: Object.freeze(['belt']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: GAP_M,
  clearanceM: GAP_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: GUARD_LIST,
  occludesBodyRegions: Object.freeze([]),
  declaredOpenings: Object.freeze(['waist_interior']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/wave15b_v2/c2_ward_waist_mistfen_apothecary_vial_girdle.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function decodeColor(input, fallback) {
  if (typeof input === 'number' && Number.isFinite(input)) return (input >>> 0) & 0xffffff;
  if (typeof input === 'string') {
    const val = parseInt(input.replace(/^#/, ''), 16);
    if (Number.isFinite(val)) return (val >>> 0) & 0xffffff;
  }
  return fallback;
}

function shade(rgb, k) {
  const r = Math.min(255, Math.max(0, Math.round(((rgb >> 16) & 255) * k)));
  const g = Math.min(255, Math.max(0, Math.round(((rgb >> 8) & 255) * k)));
  const b = Math.min(255, Math.max(0, Math.round((rgb & 255) * k)));
  return (r << 16) | (g << 8) | b;
}

function cssHex(rgb) {
  return '#' + rgb.toString(16).padStart(6, '0');
}

function assembleApothecaryVoxels(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const peat = decodeColor(dp.primary, 0x453224);
  const elixir = decodeColor(dp.accent, 0x3ec98c);
  const amber = decodeColor(dp.secondary, 0xd99b38);
  const brass = decodeColor(dp.metal, 0xc9a350);

  const dyePalette = {
    primary: cssHex(peat),
    secondary: cssHex(amber),
    accent: cssHex(elixir),
    metal: cssHex(brass),
  };

  const pDark = shade(peat, 0.56);
  const pMain = peat;
  const pLight = shade(peat, 1.25);
  const mossCloth = 0x3d5b46;
  const mossLight = 0x567a5f;
  const corkTone = 0xb38a5b;
  const bDark = shade(brass, 0.65);
  const bMain = brass;
  const bShine = 0xf2d580;
  const gTint = 0xaad6c9;
  const eEmerald = elixir;
  const eAmber = amber;
  const eViolet = 0x9b62d4;
  const eMintGlow = 0x7ef2be;
  const eGoldGlow = 0xffca66;
  const eIrisGlow = 0xc593f2;

  const map = new Map();
  const plot = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    map.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone: 'pelvis', region: 'PELVIS' });
  };

  const cx = -0.5;
  const cz = -1.0;
  const rx = 18.6;
  const rz = 11.2;

  // Double-layer stitched peat-fabric girdle band (y=90..97)
  for (let y = 90; y <= 97; y += 1) {
    for (let z = -14; z <= 13; z += 1) {
      for (let x = -21; x <= 20; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const outD = (Math.abs(dx) / 19.6) ** 2.6 + (Math.abs(dz) / 12.2) ** 2.6;
        const inD = (Math.abs(dx) / 18.2) ** 2.6 + (Math.abs(dz) / 10.9) ** 2.6;
        if (outD > 1.0 || inD < 1.0) continue;
        const isTrim = y === 90 || y === 97;
        const isFrontBuckle = dz > 9.5 && Math.abs(dx) < 4.0;
        if (isFrontBuckle) {
          plot(x, y, z, y === 90 || y === 97 ? bDark : bMain, 'brass');
        } else if (isTrim) {
          plot(x, y, z, ((x + z) % 6 < 3) ? pDark : pLight, 'fabric');
        } else {
          plot(x, y, z, ((x + y) % 5 === 0) ? pDark : pMain, 'fabric');
        }
      }
    }
  }

  // Front raised brass frame buckle
  for (let y = 90; y <= 97; y += 1) {
    for (let x = -4; x <= 3; x += 1) {
      const border = y === 90 || y === 97 || x === -4 || x === 3;
      const pin = x === 0 && y >= 92 && y <= 95;
      plot(x, y, 11, border ? bShine : (pin ? bMain : pDark), border || pin ? 'brass' : 'fabric');
    }
  }

  // 6 compact glass alchemy vials mounted in brass loops across front-left and front-right arcs
  const vialSpecs = [
    { ang: 0.48, glow: eEmerald, bright: eMintGlow },
    { ang: 0.82, glow: eAmber, bright: eGoldGlow },
    { ang: 1.16, glow: eViolet, bright: eIrisGlow },
    { ang: Math.PI - 1.16, glow: eEmerald, bright: eMintGlow },
    { ang: Math.PI - 0.82, glow: eViolet, bright: eIrisGlow },
    { ang: Math.PI - 0.48, glow: eAmber, bright: eGoldGlow },
  ];

  for (const spec of vialSpecs) {
    const ca = Math.cos(spec.ang);
    const sa = Math.sin(spec.ang);
    const vx = Math.round(cx + ca * (rx + 2.4));
    const vz = Math.round(cz + sa * (rz + 2.4));

    // Brass mounting bracket connecting vial firmly to the girdle band
    for (let y = 91; y <= 96; y += 1) {
      plot(Math.round(cx + ca * (rx + 1.0)), y, Math.round(cz + sa * (rz + 1.0)), y === 94 ? bShine : bMain, 'brass');
      plot(Math.round(cx + ca * (rx + 1.6)), y, Math.round(cz + sa * (rz + 1.6)), bMain, 'brass');
    }

    // Stopper (y=96..97), brass collar (y=95), glass neck (y=94), bulbous liquid flask (y=88..93)
    for (let y = 88; y <= 97; y += 1) {
      const rad = y >= 94 ? 1.0 : (y <= 92 ? 1.5 : 1.2);
      const ir = Math.ceil(rad);
      for (let ox = -ir; ox <= ir; ox += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          if (ox * ox + oz * oz > rad * rad + 0.1) continue;
          if (y >= 96) {
            plot(vx + ox, y, vz + oz, corkTone, 'fabric');
          } else if (y === 95) {
            plot(vx + ox, y, vz + oz, bMain, 'brass');
          } else if (y === 94) {
            plot(vx + ox, y, vz + oz, gTint, 'glass');
          } else if (y >= 92) {
            plot(vx + ox, y, vz + oz, (ox === 0 && oz === 0) ? spec.bright : gTint, 'glass');
          } else {
            plot(vx + ox, y, vz + oz, (y === 90 && ox === 0) ? spec.bright : spec.glow, 'emissive_rune');
          }
        }
      }
    }
  }

  // Compact herb-forager satchel pouch on right hip (x=18..22, y=86..96, z=-4..3)
  // Cleanly inside forearm.R (minX=23) and hand.R (minX=28)
  for (let y = 86; y <= 96; y += 1) {
    for (let z = -4; z <= 3; z += 1) {
      for (let x = 18; x <= 22; x += 1) {
        if (y === 86 && (z === -4 || z === 3 || x === 22)) continue;
        const isFlap = y >= 92 && y <= 95 && x >= 21;
        const isClasp = y === 92 && z >= -1 && z <= 0 && x === 22;
        const isStrap = y >= 94 && x <= 19;
        if (isClasp) {
          plot(x, y, z, bShine, 'brass');
        } else if (isFlap) {
          plot(x, y, z, (y === 95 || z === -4 || z === 3) ? mossCloth : mossLight, 'fabric');
        } else if (isStrap) {
          plot(x, y, z, pDark, 'fabric');
        } else {
          plot(x, y, z, ((y + z) % 3 === 0) ? pDark : pMain, 'fabric');
        }
      }
    }
  }

  // Horizontal rolled botanical scroll case across rear lower back (x=-9..8, y=90..95, z=-15..-11)
  for (let x = -9; x <= 8; x += 1) {
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        if (dy * dy + dz * dz > 5) continue;
        const py = 93 + dy;
        const pz = -13 + dz;
        const isCap = x <= -8 || x >= 7;
        const isBand = x === -4 || x === 3;
        if (isCap) {
          plot(x, py, pz, (x === -9 || x === 8) ? bShine : bDark, 'brass');
        } else if (isBand) {
          plot(x, py, pz, bMain, 'brass');
        } else {
          plot(x, py, pz, dy > 0 ? mossLight : mossCloth, 'fabric');
        }
      }
    }
  }
  // Welded bridge straps connecting scroll case to girdle ring
  for (const sx of [-4, 3]) {
    for (let y = 91; y <= 96; y += 1) {
      plot(sx, y, -11, bDark, 'brass');
    }
  }

  return { voxels: Array.from(map.values()), dyePalette };
}

function makeGridAndHandle(voxels, lodLevel) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.z > maxZ) maxZ = v.z;
  }

  const stride = lodLevel >= 1 ? 2 : 1;
  const matLookup = new Map(VIAL_MATS.map((m, i) => [m, i + 1]));
  const grid = new VoxelCraftGrid(
    Math.ceil((maxX - minX + 1) / stride) + 2,
    Math.ceil((maxY - minY + 1) / stride) + 2,
    Math.ceil((zDelta(maxZ, minZ) + 1) / stride) + 2,
    { voxelSizeMeters: CELL * stride, materialKeys: VIAL_MATS },
  );

  for (const v of voxels) {
    grid.set(
      Math.floor((v.x - minX) / stride) + 1,
      Math.floor((v.y - minY) / stride) + 1,
      Math.floor((v.z - minZ) / stride) + 1,
      v.color,
      matLookup.get(v.material) || 1,
    );
  }

  const handle = buildCraftAssetHandle(APOTHECARY_ID, grid, {
    lodLevel: lodLevel >= 1 ? 1 : 0,
    id: APOTHECARY_ID,
    entryId: APOTHECARY_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: GAP_M,
    clearanceM: GAP_M,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  });

  return { grid, handle };
}

function zDelta(hi, lo) {
  return hi - lo;
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { voxels, dyePalette } = assembleApothecaryVoxels(opts);
  const wearable = {
    id: APOTHECARY_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: CELL,
    hostSlot: 'waist_ornament',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'belt',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'pelvis', voxels }],
  };

  if (opts.mode === 'wearable') return wearable;

  const lodLevel = Number.isFinite(opts.lodLevel) ? opts.lodLevel : (opts.lod === 1 ? 1 : 0);
  const { grid, handle } = makeGridAndHandle(voxels, lodLevel);
  return {
    ...handle,
    stats: { ...(handle.stats || {}), drawBatches: handle.stats?.drawCalls ?? VIAL_MATS.length },
    wearable,
    grid,
    materialKeys: VIAL_MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
