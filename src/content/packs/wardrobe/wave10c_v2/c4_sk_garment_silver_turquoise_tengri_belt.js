/**
 * @file src/content/packs/wardrobe/wave10c_v2/c4_sk_garment_silver_turquoise_tengri_belt.js
 * Wave-27F Hero Wearable v3 Waist Ornament (G-OPT1, L3): Silver & Turquoise Tengri Belt.
 * Ceremonial steppe belt studded with hammered silver concho plaques, turquoise cabochons,
 * raised sun-disc front clasp, and tapering side plaques on thigh.L / thigh.R.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const STB_ID = 'c4_sk_garment_silver_turquoise_tengri_belt';
const UNIT = 0.01;
const OFFSET = 0.042;
const TENGRI_MATS = Object.freeze(['fabric', 'forged_metal', 'glaze']);
const PRESERVE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: STB_ID,
  entryId: STB_ID,
  label: 'Silver & Turquoise Tengri Belt',
  labelZh: '银饰松石长生天腰带',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlot: 'belt',
  mountSlots: Object.freeze(['belt']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFFSET,
  clearanceM: OFFSET,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: PRESERVE,
  declaredOpenings: Object.freeze(['waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/steppe_naadam_caravan_bazaar/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function tengriColorMap(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const strap = normalizeHexNumber(src.primary, 0x3b2419);
  const silver = normalizeHexNumber(src.metal, 0xd0d7e3);
  const turq = normalizeHexNumber(src.accent, 0x2ec4b6);
  return {
    primary: hexNumberToString(strap),
    secondary: hexNumberToString(turq),
    accent: hexNumberToString(turq),
    metal: hexNumberToString(silver),
    swatch: {
      strapBase: strap,
      strapDark: scaleLinearHex(strap, 0.72),
      strapWarm: scaleLinearHex(strap, 1.24),
      strapEdge: 0x24150e,
      silverBase: silver,
      silverDark: 0x9aa4b5,
      silverBright: 0xedf2f8,
      silverEtch: 0x7b8698,
      turqDeep: 0x198982,
      turqBase: turq,
      turqBright: 0x62e5d9,
      turqMatrix: 0x265c59,
    },
  };
}

function quantizeTone(ax, ay, az, lo, mid, hi) {
  const slot = ((Math.floor(ax / 2) * 11 + Math.floor(ay / 2) * 23 + Math.floor(az / 2) * 7) % 3 + 3) % 3;
  return slot === 0 ? lo : slot === 2 ? hi : mid;
}

function assembleTengriWearable(pal) {
  const w = pal.swatch;
  const cells = new Map();

  const stamp = (x, y, z, color, material, bone, region) => {
    const xi = Math.round(x);
    const yi = Math.round(y) + 4;
    const zi = Math.round(z);
    if (yi < 0) return;
    if (yi < 93 && zi >= 4) return;
    const outBone = yi >= 99 ? 'spine' : 'pelvis';
    const outRegion = outBone === 'spine' ? 'ABDOMEN' : 'PELVIS';
    cells.set(`${xi},${yi},${zi}`, { x: xi, y: yi, z: zi, color, material, bone: outBone, region: outRegion });
  };

  const ox = -0.5;
  const oz = -1.0;

  // Main studded steppe belt band (pelvis y=90..98, spine rim y=99)
  for (let y = 90; y <= 99; y += 1) {
    const bone = y >= 99 ? 'spine' : 'pelvis';
    const region = y >= 99 ? 'ABDOMEN' : 'PELVIS';
    const isRim = y === 90 || y === 99;
    for (let z = -14; z <= 12; z += 1) {
      for (let x = -21; x <= 20; x += 1) {
        const dx = x - ox;
        const dz = z - oz;
        const rOut = (dx / 20.4) ** 2 + (dz / 12.5) ** 2;
        const rIn = y <= 91
          ? (dx / 19.1) ** 2 + (dz / 11.4) ** 2
          : (dx / 18.2) ** 2 + (dz / 10.6) ** 2;
        if (rOut > 1.0 || rIn < 1.0) continue;

        const theta = Math.atan2(dz, dx);
        const wave = Math.cos(theta * 10);
        const isConcho = !isRim && wave > 0.62 && y >= 91 && y <= 98;
        const isGem = !isRim && wave > 0.88 && y >= 93 && y <= 96;
        const isStud = !isRim && (y === 91 || y === 98) && Math.cos(theta * 20) > 0.82;

        if (isGem) {
          const tc = y === 94 || y === 95 ? w.turqBright : w.turqBase;
          stamp(x, y, z, tc, 'glaze', bone, region);
        } else if (isRim) {
          const rc = quantizeTone(x, y, z, w.silverDark, w.silverBase, w.silverBright);
          stamp(x, y, z, rc, 'forged_metal', bone, region);
        } else if (isConcho || isStud) {
          const sc = isStud ? w.silverBright : quantizeTone(x, y, z, w.silverEtch, w.silverBase, w.silverBright);
          stamp(x, y, z, sc, 'forged_metal', bone, region);
        } else {
          const lc = quantizeTone(x, y, z, w.strapDark, w.strapBase, w.strapWarm);
          stamp(x, y, z, lc, 'fabric', bone, region);
        }
      }
    }
  }

  // Prominent circular Tengri sun-disc front clasp (z=11..13, y=89..100)
  for (let y = 89; y <= 100; y += 1) {
    const bone = y >= 99 ? 'spine' : 'pelvis';
    const region = y >= 99 ? 'ABDOMEN' : 'PELVIS';
    for (let x = -6; x <= 5; x += 1) {
      const dist = Math.hypot(x - ox, y - 94.5);
      if (dist > 5.6) continue;
      if (dist <= 2.3) {
        const gemCol = dist <= 1.1 ? w.turqBright : w.turqBase;
        stamp(x, y, 11, w.silverDark, 'forged_metal', bone, region);
        stamp(x, y, 12, gemCol, 'glaze', bone, region);
        if (dist <= 1.8) stamp(x, y, 13, gemCol, 'glaze', bone, region);
      } else if (dist <= 3.6) {
        stamp(x, y, 11, w.silverBase, 'forged_metal', bone, region);
        stamp(x, y, 12, w.silverBright, 'forged_metal', bone, region);
      } else {
        const rayAngle = Math.atan2(y - 94.5, x - ox);
        const isRay = Math.cos(rayAngle * 8) > 0.35;
        const rimCol = isRay ? w.silverBright : w.silverEtch;
        stamp(x, y, 11, rimCol, 'forged_metal', bone, region);
        if (isRay) stamp(x, y, 12, w.silverBase, 'forged_metal', bone, region);
      }
    }
  }

  // Raised rear steppe buckle plate (z=-14..-13)
  for (let y = 91; y <= 98; y += 1) {
    for (let x = -4; x <= 3; x += 1) {
      const rad = Math.hypot(x - ox, y - 94.5);
      if (rad <= 3.8) {
        stamp(x, y, -13, w.silverBase, 'forged_metal', 'pelvis', 'PELVIS');
        if (rad <= 1.5) stamp(x, y, -14, w.turqDeep, 'glaze', 'pelvis', 'PELVIS');
        else if (rad <= 2.8) stamp(x, y, -14, w.silverBright, 'forged_metal', 'pelvis', 'PELVIS');
      }
    }
  }

  // Twin tapering hanging steppe side plaques bound to thigh.L & thigh.R (y=74..90)
  const drops = [
    { side: -1, xCenter: -19, bone: 'thigh.L', region: 'THIGH_L' },
    { side: 1, xCenter: 18, bone: 'thigh.R', region: 'THIGH_R' },
  ];
  for (const d of drops) {
    for (let y = 74; y <= 90; y += 1) {
      const halfZ = y < 78 ? 1 : y < 84 ? 2 : 3;
      const b = y >= 90 ? 'pelvis' : d.bone;
      const r = y >= 90 ? 'PELVIS' : d.region;
      for (let dz = -halfZ; dz <= halfZ; dz += 1) {
        const z = -1 + dz;
        const isInlay = (y === 81 || y === 82 || y === 86) && Math.abs(dz) <= 0;
        const isBorder = Math.abs(dz) === halfZ || y === 74;
        for (let tx = 0; tx <= 1; tx += 1) {
          const x = d.xCenter + d.side * tx;
          if (isInlay && tx === 1) {
            stamp(x, y, z, y === 86 ? w.turqBright : w.turqBase, 'glaze', b, r);
          } else if (isBorder) {
            stamp(x, y, z, w.silverBright, 'forged_metal', b, r);
          } else {
            stamp(x, y, z, tx === 0 ? w.strapEdge : w.silverBase, tx === 0 ? 'fabric' : 'forged_metal', b, r);
          }
        }
      }
      // Small turquoise finial bead at the tip
      if (y === 74) {
        stamp(d.xCenter + d.side, 73, -1, w.turqMatrix, 'glaze', b, r);
      }
    }
  }

  // Group into bone buckets
  const grouped = new Map();
  for (const vx of cells.values()) {
    let list = grouped.get(vx.bone);
    if (!list) {
      list = [];
      grouped.set(vx.bone, list);
    }
    list.push(vx);
  }
  const wearableParts = [];
  for (const bone of ['pelvis', 'spine', 'thigh.L', 'thigh.R']) {
    const list = grouped.get(bone);
    if (list && list.length) wearableParts.push({ bone, voxels: list });
  }

  return {
    id: STB_ID,
    name: STB_ID,
    voxelSizeMeters: UNIT,
    hostSlot: 'waist_ornament',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'belt',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts,
  };
}

function rasterizeTengriGrid(wearable, lod) {
  const lut = new Map(TENGRI_MATS.map((k, i) => [k, i + 1]));
  let x0 = Infinity, y0 = Infinity, z0 = Infinity;
  let x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  const items = [];
  for (const p of wearable.wearableParts) {
    for (const v of p.voxels) {
      items.push(v);
      x0 = Math.min(x0, v.x);
      y0 = Math.min(y0, v.y);
      z0 = Math.min(z0, v.z);
      x1 = Math.max(x1, v.x);
      y1 = Math.max(y1, v.y);
      z1 = Math.max(z1, v.z);
    }
  }
  const step = lod >= 1 ? 2 : 1;
  const gw = Math.ceil((x1 - x0 + 1) / step) + 2;
  const gh = Math.ceil((y1 - y0 + 1) / step) + 2;
  const gd = Math.ceil((z1 - z0 + 1) / step) + 2;
  const grid = new VoxelCraftGrid(gw, gh, gd, { voxelSizeMeters: UNIT * step, materialKeys: TENGRI_MATS });
  for (const v of items) {
    const px = Math.floor((v.x - x0) / step) + 1;
    const py = Math.floor((v.y - y0) / step) + 1;
    const pz = Math.floor((v.z - z0) / step) + 1;
    grid.set(px, py, pz, v.color, lut.get(v.material) || 1);
  }
  return grid;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const palette = tengriColorMap(opts);
  const wearable = assembleTengriWearable(palette);
  if (opts.mode === 'wearable') return wearable;

  const lod = (opts.lodLevel >= 1 || opts.lod >= 1) ? 1 : 0;
  const grid = rasterizeTengriGrid(wearable, lod);
  const handle = buildCraftAssetHandle(STB_ID, grid, {
    lodLevel: lod,
    id: STB_ID,
    entryId: STB_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: OFFSET,
    clearanceM: OFFSET,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  });
  return {
    ...handle,
    stats: {
      ...handle.stats,
      drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? TENGRI_MATS.length,
    },
    wearable,
    grid,
    materialKeys: TENGRI_MATS,
    dyePalette: palette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
