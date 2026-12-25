/**
 * @file src/content/packs/wardrobe/wave9c_v2/c4_it_garment_tattered_marchwarden_fur_cloak.js
 * Hero Wearable v3 Cape (L4): Tattered Marchwarden Fur Cloak.
 * Asymmetric wolf-pelt shoulder ruff, sagging iron chain-clasp & shoulder bosses,
 * directional fur lock ridges, frost-tipped lower tufts, and jagged torn hem.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const FUR_CLOAK_ID = 'c4_it_garment_tattered_marchwarden_fur_cloak';
const RES = 0.01;
const F_MATS = Object.freeze(['fur', 'iron', 'fabric', 'forged_metal']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const CLOTH_PARTS = Object.freeze([
  Object.freeze({
    id: 'marchwarden_fur_cloak_panel',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['chest']),
    anchorOffset: Object.freeze([0, -0.02, -0.15]),
    widthM: 0.50,
    heightM: 0.94,
    pinnedEdge: 'top',
    gridSize: Object.freeze([9, 12]),
    thicknessM: 0.009,
    minClearanceM: 0.025,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['head', 'neck', 'chest', 'spine', 'pelvis']),
    stiffness: 0.80,
    damping: 0.24,
    windDrag: 0.34,
    materialId: 'fur',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: FUR_CLOAK_ID,
  entryId: FUR_CLOAK_ID,
  label: 'Tattered Marchwarden Fur Cloak',
  labelZh: '残破戍边狼皮披风',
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
  voxelSizeMeters: RES,
  materialId: 'fur',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: CLOTH_PARTS,
  sourceRefPath: 'src/content/packs/cultures/ironthorn_frostpass_garrison/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function createFurPalette(dp) {
  const s = dp && typeof dp === 'object' ? dp : {};
  const pelt = normalizeHexNumber(s.primary, 0x62676b) & 0xffffff;
  const tips = normalizeHexNumber(s.secondary, 0xa8aeb2) & 0xffffff;
  const iron = normalizeHexNumber(s.metal, 0x4f565c) & 0xffffff;
  const wool = normalizeHexNumber(s.accent, 0x3b2a20) & 0xffffff;

  return {
    hex: {
      p0: pelt,
      p1: scaleLinearHex(pelt, 1.18) & 0xffffff,
      p2: scaleLinearHex(pelt, 0.78) & 0xffffff,
      p3: scaleLinearHex(pelt, 0.56) & 0xffffff,
      f0: tips,
      f1: scaleLinearHex(tips, 1.12) & 0xffffff,
      f2: scaleLinearHex(tips, 0.84) & 0xffffff,
      i0: iron,
      i1: scaleLinearHex(iron, 1.25) & 0xffffff,
      link: 0x8e959c,
      w0: wool,
      w1: scaleLinearHex(wool, 1.26) & 0xffffff,
      w2: scaleLinearHex(wool, 0.75) & 0xffffff,
    },
    dyePalette: {
      primary: hexNumberToString(pelt),
      secondary: hexNumberToString(tips),
      accent: hexNumberToString(wool),
      metal: hexNumberToString(iron),
    },
  };
}

function assembleWardenCloak(hex) {
  const map = new Map();
  const add = (x, y, z, color, material, region, cloth) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 128 && iz > -6) return;
    if (cloth && iz > -14) return;
    const node = { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone: 'chest', region };
    if (cloth) node.cloth = true;
    map.set(`${ix},${iy},${iz}`, node);
  };

  // Asymmetric sculpted wolf-pelt shoulder ruff sloping gently from nape to front chest clasp
  for (let z = -15; z <= 10; z += 1) {
    const zt = (z + 15) / 25;
    const baseTop = 152 - Math.pow(zt, 1.35) * 6.5;
    const baseBot = Math.round(145 - Math.pow(zt, 1.35) * 2.5);
    const halfW = Math.round(18.5 - zt * 6.5);
    for (let x = -halfW; x <= halfW; x += 1) {
      if (z >= -8 && z <= 6 && Math.abs(x) <= 9) continue;
      if (z > 6 && Math.abs(x) > 12) continue;
      const leftLift = x < 0 && z < -4 ? 2.5 : 0;
      const yTop = Math.round(baseTop + leftLift);
      for (let y = baseBot; y <= yTop; y += 1) {
        if (y >= yTop && Math.sin(x * 0.9 + y * 1.1) < -0.15) continue;
        const shag = Math.sin(x * 0.9 + y * 1.1) + Math.cos(z * 0.8);
        const frost = y >= 149 && shag > 0.65;
        const col = frost ? hex.f0 : (shag > 0.25 ? hex.p1 : (shag > -0.35 ? hex.p0 : hex.p2));
        add(x, y, z, col, 'fur', z < -2 ? 'BACK' : 'CHEST', z <= -14);
      }
    }
  }

  // Shoulder boss rings & sagging iron chain-clasp across upper sternum (y=137..145)
  for (const side of [-1, 1]) {
    const bx = side * 8;
    const by = 142;
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const d = Math.hypot(dx, dy);
        if (d <= 2.4) {
          add(bx + dx, by + dy, 11, d < 1.1 ? hex.link : hex.i0, d < 1.1 ? 'forged_metal' : 'iron', 'CHEST', false);
        }
      }
    }
    // Bridge boss up over collar line
    for (let y = 143; y <= 145; y += 1) {
      add(bx, y, 10, hex.i1, 'iron', 'CHEST', false);
      add(bx, y, 9, hex.p2, 'fur', 'CHEST', false);
    }
  }
  for (let dx = -7; dx <= 7; dx += 1) {
    const sag = Math.round((1 - (dx / 7) ** 2) * -3);
    const cy = 141 + sag;
    const isBright = (dx & 1) === 0;
    add(dx, cy, 11, isBright ? hex.link : hex.i0, isBright ? 'forged_metal' : 'iron', 'CHEST', false);
    add(dx, cy - 1, 11, hex.i0, 'iron', 'CHEST', false);
  }

  // Broad tattered wolf-pelt rear drape (y=48..145, z<=-14)
  for (let y = 48; y <= 145; y += 1) {
    const drop = (145 - y) / 97;
    const widthL = 17 + drop * 8;
    const widthR = 16 + drop * 5;
    const zBase = -14.5 - drop * 9.5;

    for (let x = -Math.ceil(widthL); x <= Math.ceil(widthR); x += 1) {
      // Asymmetric torn bottom edge: left side hangs to y=48, right side torn shorter ~y=64
      const tearWave = Math.sin(x * 0.45) * 6.5 + Math.cos(x * 1.1) * 3.0;
      const minEdgeY = 54 + (x > 0 ? x * 0.65 : 0) + tearWave;
      if (y < minEdgeY) continue;

      const furRidge = Math.sin(x * 0.6 + y * 0.25) * 1.1;
      const zSurf = Math.min(-14, Math.round(zBase + furRidge * 0.7));
      const isTatteredTip = y < minEdgeY + 8;
      const isInnerWool = y < 126 && Math.abs(x) < 10 && y > minEdgeY + 12;

      let col;
      if (isTatteredTip) {
        col = (x & 1) === 0 ? hex.f1 : hex.f2;
      } else if (furRidge > 0.45) {
        col = hex.p1;
      } else if (furRidge > -0.25) {
        col = hex.p0;
      } else {
        col = hex.p3;
      }
      add(x, y, zSurf, col, 'fur', 'BACK', true);

      const zBack = Math.min(-14, zSurf + 1);
      if (zBack !== zSurf) {
        add(x, y, zBack, isInnerWool ? ((x + y) & 2 ? hex.w0 : hex.w1) : hex.p2,
          isInnerWool ? 'fabric' : 'fur', 'BACK', true);
      }
    }
  }

  const all = Array.from(map.values());
  const byKey = new Map();
  all.forEach((v, i) => byKey.set(`${v.x},${v.y},${v.z}`, i));
  const seen = new Uint8Array(all.length);
  let best = [];
  for (let i = 0; i < all.length; i += 1) {
    if (seen[i]) continue;
    const q = [i];
    seen[i] = 1;
    for (let h = 0; h < q.length; h += 1) {
      const c = all[q[h]];
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          for (let dx = -1; dx <= 1; dx += 1) {
            if (!dx && !dy && !dz) continue;
            const ni = byKey.get(`${c.x + dx},${c.y + dy},${c.z + dz}`);
            if (ni !== undefined && !seen[ni]) {
              seen[ni] = 1;
              q.push(ni);
            }
          }
        }
      }
    }
    if (q.length > best.length) best = q;
  }
  return best.map((idx) => all[idx]);
}

function bakeVoxelGrid(voxels, lodLevel) {
  const idx = { fur: 1, iron: 2, fabric: 3, forged_metal: 4 };
  const s = lodLevel >= 1 ? 2 : 1;
  let loX = 1e5, hiX = -1e5, loY = 1e5, hiY = -1e5, loZ = 1e5, hiZ = -1e5;
  for (const v of voxels) {
    const a = Math.floor(v.x / s);
    const b = Math.floor(v.y / s);
    const c = Math.floor(v.z / s);
    if (a < loX) loX = a; if (a > hiX) hiX = a;
    if (b < loY) loY = b; if (b > hiY) hiY = b;
    if (c < loZ) loZ = c; if (c > hiZ) hiZ = c;
  }
  const g = new VoxelCraftGrid((hiX - loX) + 3, (hiY - loY) + 3, (hiZ - loZ) + 3, {
    voxelSizeMeters: RES * s,
    materialKeys: F_MATS,
  });
  for (const v of voxels) {
    g.set(
      Math.floor(v.x / s) - loX + 1,
      Math.floor(v.y / s) - loY + 1,
      Math.floor(v.z / s) - loZ + 1,
      v.color,
      idx[v.material] || 1,
    );
  }
  g.pruneFloatingVoxels?.({ policy: 'largest_component' });
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { hex, dyePalette } = createFurPalette(o.dyePalette);
  const voxels = assembleWardenCloak(hex);

  const wearable = {
    id: FUR_CLOAK_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: RES,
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
  const g = bakeVoxelGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(FUR_CLOAK_ID, g, {
    lodLevel,
    id: FUR_CLOAK_ID,
    entryId: FUR_CLOAK_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.032,
    clearanceM: 0.025,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: CLOTH_PARTS,
    materialId: 'fur',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? F_MATS.length },
    wearable,
    grid: g,
    materialKeys: F_MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
