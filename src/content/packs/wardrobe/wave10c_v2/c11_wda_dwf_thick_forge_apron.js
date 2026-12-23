/**
 * @file src/content/packs/wardrobe/wave10c_v2/c11_wda_dwf_thick_forge_apron.js
 * Wave-27B Hero Wearable v3 (lower_outfit / outer_bottom, L3): Dwarf Thick Forge Apron.
 * Heavy waxed-fabric smithing apron with thick studded waist belt, brass buckle,
 * split front thigh-shield panels, left tool pocket, right iron tongs loop, and riveted soot hem.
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

const APRON_KEY = 'c11_wda_dwf_thick_forge_apron';
const MM = 0.01;
const APRON_MATS = Object.freeze(['fabric', 'brass', 'iron']);
const KEEP_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  id: APRON_KEY,
  entryId: APRON_KEY,
  label: 'Dwarf Thick Forge Apron',
  labelZh: '矮人厚革锻炉皮围裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: 0.036,
  clearanceM: 0.036,
  optTier: 'G-OPT1',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: MM,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R']),
  preserveMask: KEEP_ZONES,
  occludesBodyRegions: Object.freeze([]),
  declaredOpenings: Object.freeze(['waist_open', 'hem_open', 'back_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function forgePalette(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const hide = normalizeHexNumber(src.primary, 0x563420);
  const soot = normalizeHexNumber(src.secondary, 0x2a221f);
  const brass = normalizeHexNumber(src.metal, 0xd4a23c);
  const iron = 0x5a616b;
  return {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(soot),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    hide,
    hideLit: scaleLinearHex(hide, 1.24),
    hideMid: scaleLinearHex(hide, 0.88),
    hideDark: scaleLinearHex(hide, 0.68),
    soot,
    sootLit: scaleLinearHex(soot, 1.32),
    sootDark: scaleLinearHex(soot, 0.72),
    brass,
    brassLit: scaleLinearHex(brass, 1.18),
    brassDark: scaleLinearHex(brass, 0.72),
    iron,
    ironLit: scaleLinearHex(iron, 1.28),
    ironDark: scaleLinearHex(iron, 0.72),
  };
}

function smithWeave(pal, x, y) {
  const cell = ((x >> 1) * 5 + (y >> 1) * 3) & 3;
  if (cell === 0) return pal.hideLit;
  if (cell === 1) return pal.hide;
  if (cell === 2) return pal.hideMid;
  return pal.hideDark;
}

function forgeVoxelSet(pal) {
  const store = new Map();
  const cx = -0.5;
  const cz = -1.0;

  const place = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    let b = bone;
    let r = region;
    if (!b) {
      if (iy >= 91) {
        b = 'pelvis';
        r = 'PELVIS';
      } else if (ix < 0) {
        b = 'thigh.L';
        r = 'THIGH_L';
      } else {
        b = 'thigh.R';
        r = 'THIGH_R';
      }
    }
    store.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone: b, region: r });
  };

  // Heavy studded smithing belt (y=91..100) clear of pelvis & posed thighs
  for (let y = 91; y <= 100; y += 1) {
    const bone = y >= 99 ? 'spine' : 'pelvis';
    const region = y >= 99 ? 'SPINE' : 'PELVIS';
    const rx = 21.4;
    const rz = 13.8;
    const segs = 220;
    for (let i = 0; i < segs; i += 1) {
      const a = (i / segs) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const sx = Math.sign(ca) * Math.pow(Math.abs(ca), 0.78);
      const sz = Math.sign(sa) * Math.pow(Math.abs(sa), 0.78);
      const px = cx + sx * rx;
      const pz = cz + sz * rz;
      const isBuckle = sa > 0.88 && Math.abs(ca) < 0.24 && y >= 92 && y <= 98;
      const isRivet = (i % 14 === 0) && (y === 94 || y === 97);
      // Slight belt-guard rise only across front panel for y>=99
      if (y >= 99 && sa < 0.35) continue;

      if (isBuckle) {
        const frame = y === 92 || y === 98 || Math.abs(ca) > 0.16;
        place(px, y, pz, frame ? pal.brassLit : pal.brassDark, 'brass', bone, region);
        place(px, y, pz + 1, frame ? pal.brass : pal.ironDark, frame ? 'brass' : 'iron', bone, region);
      } else if (isRivet) {
        place(px, y, pz, pal.ironLit, 'iron', bone, region);
      } else {
        const tone = (y === 91 || y === 98) ? pal.sootDark : (((Math.round(px) >> 1) & 1) ? pal.soot : pal.sootLit);
        place(px, y, pz, tone, 'fabric', bone, region);
      }
      place(cx + sx * (rx - 1.0), y, cz + sz * (rz - 1.0), pal.sootDark, 'fabric', bone, region);
    }
  }

  // Front split heavy smithing shield panels (y=46..91) curving cleanly around thighs
  for (let y = 46; y <= 91; y += 1) {
    const f = (91 - y) / 45;
    const halfSpan = 16.5 + f * 2.5;
    const isHem = y <= 50;
    const isSeam = y <= 84;
    for (let dx = -Math.ceil(halfSpan); dx <= Math.ceil(halfSpan); dx += 1) {
      const ix = Math.round(cx + dx);
      // Distinct center split between left & right thigh shields so legs never collide
      if (isSeam && (ix === -1 || ix === 0)) continue;

      const norm = dx / halfSpan;
      const zFront = Math.round(cz + 13.4 + f * 1.4 - norm * norm * 5.0);
      for (let t = 0; t < 2; t += 1) {
        const pz = zFront + t;
        const isEdge = Math.abs(dx) >= Math.floor(halfSpan) - 1;
        const isPocketL = dx >= -13 && dx <= -5 && y >= 72 && y <= 82 && t === 1;
        const isPocketBorder = isPocketL && (dx === -13 || dx === -5 || y === 72 || y === 82);
        const isRivet = t === 1 && (
          (y === 48 && Math.abs(dx) % 5 === 0) ||
          (y === 89 && Math.abs(dx) % 6 === 0) ||
          (isPocketBorder && (dx === -13 || dx === -5) && (y === 73 || y === 81))
        );
        const isCornerPlate = t === 1 && y <= 51 && Math.abs(dx) >= Math.floor(halfSpan) - 3;

        let col;
        let mat = 'fabric';
        if (isRivet) {
          col = pal.brassLit;
          mat = 'brass';
        } else if (isCornerPlate) {
          col = (y & 1) ? pal.brass : pal.brassDark;
          mat = 'brass';
        } else if (isPocketBorder) {
          col = pal.sootDark;
          mat = 'fabric';
        } else if (isPocketL) {
          col = ((dx >> 1) & 1) ? pal.sootLit : pal.soot;
          mat = 'fabric';
        } else if (isHem || isEdge) {
          col = pal.sootDark;
          mat = 'fabric';
        } else {
          col = smithWeave(pal, ix, y);
          mat = 'fabric';
        }
        place(ix, y, pz, col, mat);
      }
    }
  }

  // Right-hip forged iron tongs/hammer loop anchored into right belt (y=80..92)
  for (let y = 80; y <= 92; y += 1) {
    place(19, y, 1, pal.iron, 'iron', y >= 89 ? 'pelvis' : 'thigh.R', y >= 89 ? 'PELVIS' : 'THIGH_R');
    place(20, y, 1, (y & 1) ? pal.ironLit : pal.ironDark, 'iron', y >= 89 ? 'pelvis' : 'thigh.R', y >= 89 ? 'PELVIS' : 'THIGH_R');
    if (y === 80 || y === 81) {
      place(19, y, 2, pal.ironLit, 'iron', 'thigh.R', 'THIGH_R');
      place(19, y, 0, pal.ironLit, 'iron', 'thigh.R', 'THIGH_R');
    }
  }

  // Short rear belt-tie tails hanging down at the back center (pelvis/thigh connected at y=91..92)
  for (const sgn of [-1, 1]) {
    for (let y = 76; y <= 92; y += 1) {
      const sway = (92 - y) * 0.14;
      const tx = cx + sgn * (2.5 + sway);
      const tz = cz - 12.6 - sway * 0.25;
      place(tx, y, tz, y === 76 ? pal.brass : pal.sootDark, y === 76 ? 'brass' : 'fabric');
      place(tx, y, tz + 1, pal.soot, 'fabric');
    }
  }

  return [...store.values()];
}

function buildWearableSpec(opts) {
  const pal = forgePalette(opts);
  const vox = forgeVoxelSet(pal);
  const groups = new Map();
  for (const v of vox) {
    if (!groups.has(v.bone)) groups.set(v.bone, []);
    groups.get(v.bone).push(v);
  }
  return {
    id: APRON_KEY,
    name: 'Dwarf Thick Forge Apron',
    voxelSizeMeters: MM,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_bottom',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: [...groups.entries()].map(([bone, voxels]) => ({ bone, voxels })),
  };
}

function packGrid(vox, lod) {
  let x0 = Infinity, y0 = Infinity, z0 = Infinity;
  let x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (const v of vox) {
    if (v.x < x0) x0 = v.x;
    if (v.y < y0) y0 = v.y;
    if (v.z < z0) z0 = v.z;
    if (v.x > x1) x1 = v.x;
    if (v.y > y1) y1 = v.y;
    if (v.z > z1) z1 = v.z;
  }
  const grid = new VoxelCraftGrid(x1 - x0 + 3, y1 - y0 + 3, z1 - z0 + 3, {
    voxelSizeMeters: MM,
    materialKeys: APRON_MATS,
  });
  for (const v of vox) {
    if (lod >= 1 && (v.y & 1)) continue;
    const m = APRON_MATS.indexOf(v.material) + 1;
    grid.set(v.x - x0 + 1, v.y - y0 + 1, v.z - z0 + 1, v.color, m > 0 ? m : 1);
  }
  return grid;
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const wearable = buildWearableSpec(cfg);
  if (cfg.mode === 'wearable') return wearable;

  const lodLevel = (cfg.lodLevel ?? cfg.lod ?? 0) >= 1 ? 1 : 0;
  const all = [];
  for (const p of wearable.wearableParts) all.push(...p.voxels);
  const grid = packGrid(all, lodLevel);
  const pal = forgePalette(cfg);
  const meta = { ...ASSET_ENTRY, voxelSizeMeters: MM };
  const handle = buildCraftAssetHandle(APRON_KEY, grid, {
    lodLevel,
    id: APRON_KEY,
    entryId: APRON_KEY,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 3,
    shellOffsetMeters: 0.036,
    clearanceM: 0.036,
    optTier: 'G-OPT1',
    hasSplitSkirt: true,
    materialId: 'fabric',
    garmentMeta: meta,
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: APRON_MATS,
    dyePalette: pal,
    garmentMeta: meta,
    meta,
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
