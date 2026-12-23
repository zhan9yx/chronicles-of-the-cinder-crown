/**
 * @file src/content/packs/wardrobe/wave10c_v2/c4_cw_garment_oilcloth_gear_pocket_coat.js
 * Hero Wearable v3 Cape (L4): Clockwork Oilcloth Gear-Pocket Coat.
 * Structured oiled-canvas greatcoat mantle with high storm-collar, riveted epaulettes,
 * dorsal spoked brass cogwheel harness, boxy hip cargo pockets, and vented straight tail.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CWC_ID = 'c4_cw_garment_oilcloth_gear_pocket_coat';
const V = 0.01;
const CW_MATS = Object.freeze(['fabric', 'brass', 'iron', 'forged_metal']);
const KEEP_MASK = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const COAT_DRAPE = Object.freeze([
  Object.freeze({
    id: 'clockwork_oilcloth_tail',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['chest']),
    anchorOffset: Object.freeze([0, -0.05, -0.15]),
    widthM: 0.44,
    heightM: 0.94,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 11]),
    thicknessM: 0.008,
    minClearanceM: 0.025,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['neck', 'chest', 'spine', 'pelvis']),
    stiffness: 0.80,
    damping: 0.25,
    windDrag: 0.32,
    materialId: 'fabric',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CWC_ID,
  entryId: CWC_ID,
  label: 'Oilcloth Gear-Pocket Coat',
  labelZh: '发条油布齿轮袋大衣披肩',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: 0.03,
  clearanceM: 0.025,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: V,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP_MASK,
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: COAT_DRAPE,
  sourceRefPath: 'src/content/packs/cultures/clockwork_grand_orrery_foundry/attireToolsDishesAndQuest.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveCoatColors(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const oil = normalizeHexNumber(src.primary, 0x3d3027) & 0xffffff;
  const slate = normalizeHexNumber(src.secondary, 0x5c5347) & 0xffffff;
  const brass = normalizeHexNumber(src.metal ?? src.accent, 0xd9a13b) & 0xffffff;
  const sw = {
    oilMain: oil,
    oilLit: scaleLinearHex(oil, 1.24) & 0xffffff,
    oilMid: scaleLinearHex(oil, 0.82) & 0xffffff,
    oilDark: scaleLinearHex(oil, 0.62) & 0xffffff,
    slateMain: slate,
    slateLit: scaleLinearHex(slate, 1.18) & 0xffffff,
    slateDark: scaleLinearHex(slate, 0.76) & 0xffffff,
    brassMain: brass,
    brassLit: scaleLinearHex(brass, 1.18) & 0xffffff,
    brassDark: scaleLinearHex(brass, 0.72) & 0xffffff,
    ironDark: 0x43474d,
    ironMid: 0x585e66,
    steelPin: 0x9ba2ab,
  };
  return {
    sw,
    dyePalette: {
      primary: hexNumberToString(oil),
      secondary: hexNumberToString(slate),
      accent: hexNumberToString(brass),
      metal: hexNumberToString(brass),
    },
  };
}

function generateOilclothGeometry(sw) {
  const cells = new Map();
  const plot = (x, y, z, color, material, region, cloth) => {
    const px = Math.round(x);
    const py = Math.round(y);
    const pz = Math.round(z);
    if (py < 128 && pz > -6) return;
    if (cloth && pz > -14) return;
    const rec = { x: px, y: py, z: pz, color: color & 0xffffff, material, bone: 'chest', region };
    if (cloth) rec.cloth = true;
    cells.set(`${px},${py},${pz}`, rec);
  };

  const quilt = (x, y) => {
    const q = (Math.floor((x + 40) / 4) + Math.floor(y / 4)) % 3;
    return q === 0 ? sw.oilLit : (q === 1 ? sw.oilMain : sw.oilMid);
  };

  // High squared storm-collar around rear & sides of neck (y=147..154)
  for (let y = 147; y <= 154; y += 1) {
    for (let x = -10; x <= 9; x += 1) {
      const zBack = -9 - (y >= 152 ? 1 : 0);
      const isTrim = y === 154 || Math.abs(x) >= 9;
      plot(x, y, zBack, isTrim ? sw.slateLit : sw.oilDark, 'fabric', 'BACK', false);
      plot(x, y, zBack - 1, isTrim ? sw.brassDark : sw.oilMain, isTrim ? 'brass' : 'fabric', 'BACK', false);
    }
    for (const sx of [-11, 10]) {
      for (let z = -9; z <= 3; z += 1) {
        plot(sx, y, z, y === 154 ? sw.brassMain : sw.oilMid, y === 154 ? 'brass' : 'fabric', 'BACK', false);
      }
    }
  }

  // Squared epaulette shoulder rig (y=145..148)
  for (const dir of [-1, 1]) {
    for (let ax = 6; ax <= 19; ax += 1) {
      const x = dir * ax;
      for (let z = -14; z <= 9; z += 1) {
        if (ax <= 12 && z >= -8 && z <= 5) continue;
        const onOuter = ax === 19 || ax === 18;
        const isStrap = ax >= 10 && ax <= 13 && z >= -10 && z <= 6;
        const isRivet = (ax === 17 && (z === -11 || z === 6));
        const col = isRivet ? sw.brassLit : (onOuter ? sw.brassMain : (isStrap ? sw.ironDark : sw.oilMain));
        const mat = (isRivet || onOuter) ? 'brass' : (isStrap ? 'iron' : 'fabric');
        plot(x, 146, z, col, mat, 'BACK', z <= -14);
        if (ax >= 12 && ax <= 18 && z >= -12 && z <= 4) {
          plot(x, 147, z, isRivet ? sw.brassLit : sw.slateMain, isRivet ? 'brass' : 'fabric', 'BACK', false);
        }
      }
    }
  }

  // Front iron chest harness & forged_metal twin-buckle clasp (y=136..145, z=10..11)
  for (let x = -9; x <= 9; x += 1) {
    const inBuckle = Math.abs(x) <= 2;
    const isPin = x === 0;
    plot(x, 140, 11, isPin ? sw.steelPin : (inBuckle ? sw.brassLit : sw.ironDark),
      isPin ? 'forged_metal' : (inBuckle ? 'brass' : 'iron'), 'CHEST', false);
    plot(x, 141, 11, isPin ? sw.steelPin : (inBuckle ? sw.brassMain : sw.ironMid),
      isPin ? 'forged_metal' : (inBuckle ? 'brass' : 'iron'), 'CHEST', false);
  }
  for (const bx of [-8, 8]) {
    for (let y = 141; y <= 145; y += 1) {
      plot(bx, y, 10, sw.ironDark, 'iron', 'CHEST', false);
      plot(bx, y, 11, y === 143 ? sw.brassMain : sw.ironMid, y === 143 ? 'brass' : 'iron', 'CHEST', false);
    }
  }

  // Main straight-cut rectangular oilcloth greatcoat back (y=52..145, z<=-14)
  for (let y = 52; y <= 145; y += 1) {
    const flare = y < 100 ? Math.floor((100 - y) / 14) : 0;
    const halfW = 16 + flare;
    const zPlane = -14 - Math.floor((145 - y) / 11);
    const isVent = y <= 76 && Math.abs(0) <= 0;
    const isBelt = y >= 99 && y <= 104;
    const isHem = y <= 55;

    for (let x = -halfW; x <= halfW; x += 1) {
      if (isVent && Math.abs(x) <= 1) continue;
      const isEdge = Math.abs(x) >= halfW - 1;
      let col = quilt(x, y);
      let mat = 'fabric';
      if (isBelt) {
        col = (y === 101 || y === 102) ? sw.ironDark : sw.ironMid;
        mat = 'iron';
        if (Math.abs(x) <= 2) {
          col = sw.brassLit;
          mat = 'brass';
        }
      } else if (isHem) {
        col = (x & 3) === 0 ? sw.slateLit : sw.slateDark;
      } else if (isEdge) {
        col = sw.slateMain;
      } else if (y > 140) {
        col = sw.oilDark;
      }
      plot(x, y, zPlane, col, mat, 'BACK', true);
      plot(x, y, Math.min(-14, zPlane + 1), isBelt ? sw.ironDark : sw.oilDark, isBelt ? 'iron' : 'fabric', 'BACK', true);
    }
  }

  // Dorsal spoked brass cogwheel mounted cleanly at upper back (y=114..134, z=-16..-15)
  const gx = 0;
  const gy = 124;
  for (let dy = -10; dy <= 10; dy += 1) {
    for (let dx = -10; dx <= 10; dx += 1) {
      const dist = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const isTooth = dist > 7.8 && dist <= 9.8 && Math.cos(ang * 8) > 0.35;
      const isRing = dist >= 5.6 && dist <= 8.0;
      const isHub = dist <= 2.4;
      const isSpoke = dist > 2.4 && dist < 5.6 && (Math.abs(dx) <= 1 || Math.abs(dy) <= 1);
      if (isTooth || isRing || isHub || isSpoke) {
        const zCog = -16;
        const c = isHub ? sw.steelPin : (isTooth ? sw.brassLit : sw.brassMain);
        const m = isHub ? 'forged_metal' : 'brass';
        plot(gx + dx, gy + dy, zCog, c, m, 'BACK', true);
        plot(gx + dx, gy + dy, zCog - 1, isHub ? sw.brassDark : sw.brassMain, 'brass', 'BACK', true);
      }
    }
  }

  // Twin boxy riveted gear cargo pockets on lower flanks (y=78..95, x=±7..±15)
  for (const side of [-1, 1]) {
    for (let y = 78; y <= 95; y += 1) {
      const zCoat = -14 - Math.floor((145 - y) / 11);
      for (let xa = 7; xa <= 15; xa += 1) {
        const x = side * xa;
        const isFlap = y >= 91;
        const isRivet = (y === 92 && (xa === 8 || xa === 14)) || (y === 80 && (xa === 8 || xa === 14));
        const col = isRivet ? sw.brassLit : (isFlap ? sw.oilDark : sw.slateMain);
        const mat = isRivet ? 'brass' : 'fabric';
        plot(x, y, zCoat - 1, col, mat, 'BACK', true);
        plot(x, y, zCoat - 2, isRivet ? sw.brassMain : (isFlap ? sw.oilLit : sw.slateDark), mat, 'BACK', true);
      }
    }
  }

  return Array.from(cells.values());
}

function toGrid(voxels, lodLevel) {
  const matId = { fabric: 1, brass: 2, iron: 3, forged_metal: 4 };
  const stride = lodLevel >= 1 ? 2 : 1;
  let mnX = Infinity, mxX = -Infinity;
  let mnY = Infinity, mxY = -Infinity;
  let mnZ = Infinity, mxZ = -Infinity;
  for (const p of voxels) {
    const x = Math.floor(p.x / stride);
    const y = Math.floor(p.y / stride);
    const z = Math.floor(p.z / stride);
    if (x < mnX) mnX = x; if (x > mxX) mxX = x;
    if (y < mnY) mnY = y; if (y > mxY) mxY = y;
    if (z < mnZ) mnZ = z; if (z > mxZ) mxZ = z;
  }
  const grid = new VoxelCraftGrid((mxX - mnX) + 3, (mxY - mnY) + 3, (mxZ - mnZ) + 3, {
    voxelSizeMeters: V * stride,
    materialKeys: CW_MATS,
  });
  for (const p of voxels) {
    grid.set(
      Math.floor(p.x / stride) - mnX + 1,
      Math.floor(p.y / stride) - mnY + 1,
      Math.floor(p.z / stride) - mnZ + 1,
      p.color,
      matId[p.material] || 1,
    );
  }
  return grid;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { sw, dyePalette } = resolveCoatColors(o.dyePalette);
  const voxels = generateOilclothGeometry(sw);

  const wearable = {
    id: CWC_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: V,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'chest', voxels }],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
  };

  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const g = toGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(CWC_ID, g, {
    lodLevel,
    id: CWC_ID,
    entryId: CWC_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.03,
    clearanceM: 0.025,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: COAT_DRAPE,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? CW_MATS.length },
    wearable,
    grid: g,
    materialKeys: CW_MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: V },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
