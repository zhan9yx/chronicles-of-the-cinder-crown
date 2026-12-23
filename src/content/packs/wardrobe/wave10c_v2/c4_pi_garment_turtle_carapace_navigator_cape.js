/**
 * @file src/content/packs/wardrobe/wave10c_v2/c4_pi_garment_turtle_carapace_navigator_cape.js
 * Hero Wearable v3 Cape (L4): Turtle-Carapace Navigator Cape.
 * Pelagic sea-navigator cape crowned by a curved ribbed turtle carapace dome,
 * cream-coral glazed collar & clasp, brass compass studs, and billowing swept drape.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const TNC_ID = 'c4_pi_garment_turtle_carapace_navigator_cape';
const PX = 0.01;
const T_MATS = Object.freeze(['scale', 'fabric', 'brass', 'glaze']);
const KEEP_Z = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const NAV_PANEL = Object.freeze([
  Object.freeze({
    id: 'carapace_navigator_cape_drape',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['chest']),
    anchorOffset: Object.freeze([0, 0.01, -0.16]),
    widthM: 0.48,
    heightM: 0.86,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 12]),
    thicknessM: 0.008,
    minClearanceM: 0.025,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['neck', 'chest', 'spine', 'pelvis']),
    stiffness: 0.72,
    damping: 0.22,
    windDrag: 0.40,
    materialId: 'fabric',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: TNC_ID,
  entryId: TNC_ID,
  label: 'Turtle-Carapace Navigator Cape',
  labelZh: '龟甲航海长披肩',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: 0.032,
  clearanceM: 0.025,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: PX,
  materialId: 'scale',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP_Z,
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: NAV_PANEL,
  sourceRefPath: 'src/content/packs/cultures/pelagic_coral_sanctuary_regatta/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function pelagicColors(raw) {
  const s = raw && typeof raw === 'object' ? raw : {};
  const shell = normalizeHexNumber(s.primary, 0x2f5e52) & 0xffffff;
  const cloth = normalizeHexNumber(s.secondary, 0x1d4e6b) & 0xffffff;
  const coral = normalizeHexNumber(s.accent, 0xe8e0cb) & 0xffffff;
  const brass = normalizeHexNumber(s.metal, 0xc79a42) & 0xffffff;

  return {
    c: {
      sh0: shell,
      sh1: scaleLinearHex(shell, 1.24) & 0xffffff,
      sh2: scaleLinearHex(shell, 0.72) & 0xffffff,
      sh3: scaleLinearHex(shell, 0.50) & 0xffffff,
      cl0: cloth,
      cl1: scaleLinearHex(cloth, 1.24) & 0xffffff,
      cl2: scaleLinearHex(cloth, 0.76) & 0xffffff,
      cl3: 0x337ea8,
      cr0: coral,
      cr1: scaleLinearHex(coral, 1.08) & 0xffffff,
      cr2: scaleLinearHex(coral, 0.85) & 0xffffff,
      br0: brass,
      br1: scaleLinearHex(brass, 1.18) & 0xffffff,
    },
    dyePalette: {
      primary: hexNumberToString(shell),
      secondary: hexNumberToString(cloth),
      accent: hexNumberToString(coral),
      metal: hexNumberToString(brass),
    },
  };
}

function sculptCarapaceCape(c) {
  const vmap = new Map();
  const putVoxel = (x, y, z, color, material, region, cloth) => {
    const gx = Math.round(x);
    const gy = Math.round(y);
    const gz = Math.round(z);
    if (gy < 128 && gz > -6) return;
    if (cloth && gz > -14) return;
    const rec = { x: gx, y: gy, z: gz, color: color & 0xffffff, material, bone: 'chest', region };
    if (cloth) rec.cloth = true;
    vmap.set(`${gx},${gy},${gz}`, rec);
  };

  // Cream-coral glazed shoulder yoke & scalloped collar (y=145..150)
  for (let side = -1; side <= 1; side += 2) {
    for (let xa = 5; xa <= 18; xa += 1) {
      const x = side * xa;
      for (let z = -15; z <= 9; z += 1) {
        if (xa <= 12 && z >= -8 && z <= 5) continue;
        const isRim = xa === 18 || z === 9;
        const col = isRim ? c.cr1 : (xa % 3 === 0 ? c.sh2 : c.sh0);
        putVoxel(x, 146, z, col, isRim ? 'glaze' : 'scale', 'BACK', z <= -14);
        if (z <= -8 && xa <= 14) {
          putVoxel(x, 147, z, z === -8 ? c.cr0 : c.sh1, z === -8 ? 'glaze' : 'scale', 'BACK', false);
        }
      }
    }
  }
  for (let y = 148; y <= 151; y += 1) {
    for (let x = -8; x <= 7; x += 1) {
      putVoxel(x, y, -9, y === 151 ? c.cr1 : c.cl0, y === 151 ? 'glaze' : 'fabric', 'BACK', false);
      putVoxel(x, y, -10, y === 151 ? c.br0 : c.cl2, y === 151 ? 'brass' : 'fabric', 'BACK', false);
    }
  }

  // Front shell-disc toggle clasp & cord straps (y=139..145, z=10..11)
  for (let y = 139; y <= 144; y += 1) {
    for (let x = -3; x <= 3; x += 1) {
      const r = Math.hypot(x, y - 141.5);
      if (r <= 2.9) {
        putVoxel(x, y, 11, r < 1.2 ? c.br1 : (r < 2.2 ? c.sh1 : c.cr0), r < 1.2 ? 'brass' : (r < 2.2 ? 'scale' : 'glaze'), 'CHEST', false);
      }
    }
  }
  for (const sx of [-6, 6]) {
    for (let y = 142; y <= 145; y += 1) {
      putVoxel(sx, y, 10, c.cr2, 'glaze', 'CHEST', false);
      putVoxel(sx, y, 11, c.cr0, 'glaze', 'CHEST', false);
    }
  }
  for (let x = -5; x <= 5; x += 1) {
    putVoxel(x, 142, 11, Math.abs(x) <= 2 ? c.br0 : c.cr2, Math.abs(x) <= 2 ? 'brass' : 'glaze', 'CHEST', false);
  }

  // Curved ribbed turtle carapace dome mounted on upper back (y=106..145, z<=-14)
  for (let y = 106; y <= 145; y += 1) {
    const ny = (y - 125.5) / 19.5;
    const wMax = Math.round(18.5 * Math.sqrt(Math.max(0.08, 1 - ny * ny * 0.72)));
    for (let x = -wMax; x <= wMax; x += 1) {
      const nx = x / Math.max(1, wMax);
      const bulge = Math.sqrt(Math.max(0, 1 - nx * nx * 0.65 - ny * ny * 0.65)) * 7.2;
      const zShell = Math.min(-14, Math.round(-14 - bulge));

      // Polygonal scute groove pattern
      const isEdge = y <= 108 || Math.abs(x) >= wMax - 1;
      const scuteLine = (Math.abs(x) === 5 || Math.abs(x) === 12) || (Math.abs(y - 118) <= 0 || Math.abs(y - 131) <= 0);
      const brassStud = isEdge && (Math.abs(x) === wMax - 1 && (y === 112 || y === 126 || y === 138));

      let col;
      let mat = 'scale';
      if (brassStud) {
        col = c.br1;
        mat = 'brass';
      } else if (isEdge) {
        col = (x + y) & 1 ? c.cr0 : c.cr2;
        mat = 'glaze';
      } else if (scuteLine) {
        col = c.sh3;
      } else {
        const tile = ((Math.floor((x + 20) / 6) + Math.floor(y / 6)) & 1);
        col = bulge > 5.0 ? (tile ? c.sh1 : c.sh0) : (tile ? c.sh0 : c.sh2);
      }

      putVoxel(x, y, zShell, col, mat, 'BACK', true);
      // Solid inner backing plate tying dome flush to z=-14
      for (let zf = zShell + 1; zf <= -14; zf += 1) {
        if (zf === -14 || zf === zShell + 1) {
          putVoxel(x, y, zf, isEdge ? c.cr2 : c.sh3, isEdge ? 'glaze' : 'scale', 'BACK', true);
        }
      }
    }
  }

  // Asymmetric billowing ocean-weave cape sweeping slightly to the right (y=56..112, z<=-14)
  for (let y = 56; y <= 112; y += 1) {
    const u = (112 - y) / 56;
    const sway = u * 4.5;
    const leftEdge = -16 - u * 4 + sway;
    const rightEdge = 16 + u * 7 + sway;
    const zBase = -14.8 - u * 8.5;

    for (let x = Math.round(leftEdge); x <= Math.round(rightEdge); x += 1) {
      const waveY = Math.round(Math.sin((x - sway) * 0.45) * 2.2);
      if (y < 58 + waveY) continue;

      const t = (x - leftEdge) / Math.max(1, rightEdge - leftEdge);
      const zFold = Math.min(-14, Math.round(zBase + Math.sin(t * Math.PI * 5) * 1.1));
      const isTrim = y <= 61 + waveY || x <= Math.round(leftEdge) + 1 || x >= Math.round(rightEdge) - 1;
      const isCompassStripe = y >= 70 && y <= 72 && !isTrim;

      let col;
      let mat = 'fabric';
      if (isTrim) {
        col = ((x + y) & 1) === 0 ? c.cr0 : c.cr2;
        mat = 'glaze';
      } else if (isCompassStripe) {
        col = (x & 3) === 0 ? c.br1 : c.br0;
        mat = 'brass';
      } else {
        const stripe = ((Math.floor((x + 30) / 4)) % 3);
        col = stripe === 0 ? c.cl3 : (stripe === 1 ? c.cl1 : c.cl0);
        if (u > 0.65 && stripe === 2) col = c.cl2;
      }

      putVoxel(x, y, zFold, col, mat, 'BACK', true);
      const zIn = Math.min(-14, zFold + 1);
      if (zIn !== zFold) {
        putVoxel(x, y, zIn, c.cl2, 'fabric', 'BACK', true);
      }
    }
  }

  return Array.from(vmap.values());
}

function buildGrid(voxels, lodLevel) {
  const matOrder = { scale: 1, fabric: 2, brass: 3, glaze: 4 };
  const st = lodLevel >= 1 ? 2 : 1;
  let ax = 1e6, bx = -1e6, ay = 1e6, by = -1e6, az = 1e6, bz = -1e6;
  for (const v of voxels) {
    const x = Math.floor(v.x / st), y = Math.floor(v.y / st), z = Math.floor(v.z / st);
    if (x < ax) ax = x; if (x > bx) bx = x;
    if (y < ay) ay = y; if (y > by) by = y;
    if (z < az) az = z; if (z > bz) bz = z;
  }
  const grid = new VoxelCraftGrid((bx - ax) + 3, (by - ay) + 3, (bz - az) + 3, {
    voxelSizeMeters: PX * st,
    materialKeys: T_MATS,
  });
  for (const v of voxels) {
    grid.set(
      Math.floor(v.x / st) - ax + 1,
      Math.floor(v.y / st) - ay + 1,
      Math.floor(v.z / st) - az + 1,
      v.color,
      matOrder[v.material] || 1,
    );
  }
  return grid;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { c, dyePalette } = pelagicColors(o.dyePalette);
  const voxels = sculptCarapaceCape(c);

  const wearable = {
    id: TNC_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: PX,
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
  const g = buildGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(TNC_ID, g, {
    lodLevel,
    id: TNC_ID,
    entryId: TNC_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.032,
    clearanceM: 0.025,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: NAV_PANEL,
    materialId: 'scale',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: PX },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? T_MATS.length },
    wearable,
    grid: g,
    materialKeys: T_MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: PX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: PX },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
